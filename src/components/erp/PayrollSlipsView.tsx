import { useCallback, useEffect, useState } from 'react';
import {
  Calculator,
  FileText,
  Lock,
  Printer,
  X,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  computeStatutoryPayroll,
  formatINR,
  type AttendanceRecord,
  type EmployeeRecord,
  type PayrollRunRecord,
  type SalarySlipRecord,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface PayrollSlipsViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  userId: string;
  mode: 'combined' | 'payroll' | 'slips';
}

export function PayrollSlipsView({
  tenant,
  role,
  userId,
  mode,
}: PayrollSlipsViewProps) {
  const [innerTab, setInnerTab] = useState<'payroll' | 'slips'>(
    mode === 'slips' || role === 'employee' ? 'slips' : 'payroll'
  );
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [runs, setRuns] = useState<PayrollRunRecord[]>([]);
  const [slips, setSlips] = useState<SalarySlipRecord[]>([]);
  const [activeSlip, setActiveSlip] = useState<SalarySlipRecord | null>(null);
  const [defaultDays, setDefaultDays] = useState(26);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canRunPayroll =
    role === 'admin' || role === 'accountant' || role === 'super_admin';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (canRunPayroll || role === 'hr') {
        const runSnap = await getDocs(
          query(collection(db, 'tenants', tenant.tenantId, 'payrollRuns'), limit(36))
        );
        setRuns(
          runSnap.docs
            .map((d) => d.data() as PayrollRunRecord)
            .sort((a, b) => b.month.localeCompare(a.month))
        );
      }

      const slipsQ =
        role === 'employee'
          ? query(
              collection(db, 'tenants', tenant.tenantId, 'salarySlips'),
              where('userId', '==', userId),
              limit(36)
            )
          : query(
              collection(db, 'tenants', tenant.tenantId, 'salarySlips'),
              limit(200)
            );
      const slipSnap = await getDocs(slipsQ);
      setSlips(
        slipSnap.docs
          .map((d) => d.data() as SalarySlipRecord)
          .sort((a, b) => b.month.localeCompare(a.month))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}/salarySlips`);
    } finally {
      setLoading(false);
    }
  }, [canRunPayroll, role, tenant.tenantId, userId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleGeneratePayroll = async () => {
    if (!canRunPayroll) return;
    setRunning(true);
    setError(null);
    setNotice(null);

    try {
      const existingRun = runs.find((r) => r.month === month);
      if (existingRun && existingRun.status === 'locked' && role !== 'super_admin') {
        setError(`Payroll for ${month} is locked and cannot be recalculated.`);
        setRunning(false);
        return;
      }

      const empSnap = await getDocs(
        query(collection(db, 'tenants', tenant.tenantId, 'employees'), limit(200))
      );
      const employees = empSnap.docs
        .map((d) => d.data() as EmployeeRecord)
        .filter((e) => e.status === 'active');

      if (employees.length === 0) {
        setError('Add at least one active employee before running payroll.');
        setRunning(false);
        return;
      }

      const attSnap = await getDocs(
        query(
          collection(db, 'tenants', tenant.tenantId, 'attendance'),
          limit(500)
        )
      );
      const monthLogs = attSnap.docs
        .map((d) => d.data() as AttendanceRecord)
        .filter((a) => a.date.startsWith(month));

      const [yr, mo] = month.split('-').map(Number);
      const totalDaysInMonth = new Date(yr, mo, 0).getDate() || 30;
      const runId = `run_${month.replace('-', '_')}`;

      let totalGross = 0;
      let totalEmployeePf = 0;
      let totalEmployerPf = 0;
      let totalEmployeeEsi = 0;
      let totalEmployerEsi = 0;
      let totalPt = 0;
      let totalOvertime = 0;
      let totalRelieverPay = 0;
      let totalNetPay = 0;

      const batch = writeBatch(db);

      for (const emp of employees) {
        const empLogs = monthLogs.filter((l) => l.employeeId === emp.employeeId);
        const loggedDays = empLogs.filter((l) => !l.isReliever && l.status !== 'absent').length;
        const daysPresent = Math.min(
          totalDaysInMonth,
          loggedDays > 0 ? loggedDays : defaultDays
        );
        const overtimeHours = empLogs.reduce((s, l) => s + (Number(l.overtimeHours) || 0), 0);
        const relieverShifts = empLogs.filter((l) => l.isReliever).length;

        const calc = computeStatutoryPayroll({
          monthlyBasic: emp.monthlyBasic,
          monthlyHra: emp.monthlyHra,
          monthlyOtherAllowance: emp.monthlyOtherAllowance,
          daysPresent,
          totalDaysInMonth,
          overtimeHours,
          overtimeHourlyRate: emp.overtimeHourlyRate,
          relieverShifts,
          relieverDailyRate: emp.relieverDailyRate,
          pfApplicable: emp.pfApplicable,
          esiApplicable: emp.esiApplicable,
          ptApplicable: emp.ptApplicable,
        });

        totalGross += calc.grossEarnings;
        totalEmployeePf += calc.pfEmployee;
        totalEmployerPf += calc.pfEmployer;
        totalEmployeeEsi += calc.esiEmployee;
        totalEmployerEsi += calc.esiEmployer;
        totalPt += calc.ptDeduction;
        totalOvertime += calc.overtimePay;
        totalRelieverPay += calc.relieverPay;
        totalNetPay += calc.netPay;

        const slipId = `slip_${month.replace('-', '_')}_${emp.employeeId}`.slice(0, 128);
        batch.set(doc(db, 'tenants', tenant.tenantId, 'salarySlips', slipId), {
          slipId,
          tenantId: tenant.tenantId,
          runId,
          month,
          employeeId: emp.employeeId,
          empCode: emp.empCode,
          employeeName: emp.fullName,
          designation: emp.designation,
          siteName: emp.siteName || '—',
          userId: emp.userId || '',
          daysPresent,
          overtimeHours,
          relieverShifts,
          ...calc,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      batch.set(doc(db, 'tenants', tenant.tenantId, 'payrollRuns', runId), {
        runId,
        tenantId: tenant.tenantId,
        month,
        status: 'processed',
        totalEmployees: employees.length,
        totalGross,
        totalEmployeePf,
        totalEmployerPf,
        totalEmployeeEsi,
        totalEmployerEsi,
        totalPt,
        totalOvertime,
        totalRelieverPay,
        totalNetPay,
        processedByUid: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setNotice(
        `Payroll processed for ${month}: ${employees.length} salary slips generated with PF, ESI, PT, overtime & reliever payouts.`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payroll run failed.');
      handleFirestoreError(err, OperationType.WRITE, `tenants/${tenant.tenantId}/payrollRuns`);
    } finally {
      setRunning(false);
    }
  };

  const handleLockRun = async (run: PayrollRunRecord) => {
    try {
      await updateDoc(doc(db, 'tenants', tenant.tenantId, 'payrollRuns', run.runId), {
        status: 'locked',
        updatedAt: serverTimestamp(),
      });
      setRuns((prev) =>
        prev.map((r) => (r.runId === run.runId ? { ...r, status: 'locked' } : r))
      );
      setNotice(`Payroll ${run.month} locked for statutory compliance audit.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${tenant.tenantId}/payrollRuns/${run.runId}`
      );
    }
  };

  const activeMode: 'payroll' | 'slips' =
    mode === 'combined' ? (role === 'employee' ? 'slips' : innerTab) : mode;

  const visibleSlips =
    activeMode === 'slips' ? slips : slips.filter((s) => s.month === month);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#032162]">
            Payroll Management
          </h1>
          <p className="text-[13.5px] text-[#5a677e]">
            Calendar-day payroll calculation, PF/ESIC/PT statutory deductions, overtime, relievers, and printable salary slips.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 bg-white border border-[#d6dce8] rounded-lg px-3 py-1.5 text-[13px]">
          <span className="font-semibold text-[#5a677e]">Month:</span>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="font-bold text-[#032162] focus:outline-none"
          />
        </label>
      </div>

      {mode === 'combined' && role !== 'employee' && (
        <div className="flex gap-2 border-b border-[#e4e8f0] print:hidden">
          <button
            type="button"
            onClick={() => setInnerTab('payroll')}
            className={`px-4 py-2.5 text-[13px] font-semibold border-b-2 cursor-pointer ${
              activeMode === 'payroll'
                ? 'border-[#96051E] text-[#032162]'
                : 'border-transparent text-[#5a677e]'
            }`}
          >
            Payroll Engine (PF/ESIC/PT)
          </button>
          <button
            type="button"
            onClick={() => setInnerTab('slips')}
            className={`px-4 py-2.5 text-[13px] font-semibold border-b-2 cursor-pointer ${
              activeMode === 'slips'
                ? 'border-[#96051E] text-[#032162]'
                : 'border-transparent text-[#5a677e]'
            }`}
          >
            All Salary Slips ({slips.length})
          </button>
        </div>
      )}

      {notice && (
        <div className="bg-[#128c4b]/10 border border-[#128c4b]/30 text-[#0f6b3a] text-[13px] px-4 py-2.5 print:hidden">
          {notice}
        </div>
      )}
      {error && (
        <div className="bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-4 py-2.5 print:hidden">
          {error}
        </div>
      )}

      {activeMode === 'payroll' && canRunPayroll && (
        <div className="bg-white border border-[#e4e8f0] p-5 flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
          <div className="space-y-1">
            <h2 className="text-[16px] font-bold text-[#032162] inline-flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              <span>Run Statutory Payroll for {month}</span>
            </h2>
            <p className="text-[12.5px] text-[#5a677e]">
              Employees with GPS logs use actual attendance days; others default to the paid-day basis below.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Default Paid Days
              </span>
              <input
                type="number"
                min={1}
                max={31}
                value={defaultDays}
                onChange={(e) => setDefaultDays(Number(e.target.value))}
                className="mt-1 w-24 border border-[#d6dce8] px-3 py-2 text-[13px]"
              />
            </label>
            <button
              type="button"
              disabled={running}
              onClick={handleGeneratePayroll}
              className="bg-[#96051E] hover:bg-[#700416] disabled:opacity-60 text-white text-[13.5px] font-semibold px-5 py-2.5 cursor-pointer"
            >
              {running ? 'Calculating…' : 'Process Payroll & Generate Slips'}
            </button>
          </div>
        </div>
      )}

      {activeMode === 'payroll' && runs.length > 0 && (
        <div className="bg-white border border-[#e4e8f0] overflow-x-auto print:hidden">
          <div className="px-5 py-3.5 border-b border-[#e4e8f0] font-bold text-[15px] text-[#032162]">
            Payroll Run History
          </div>
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3 font-bold">Month</th>
                <th className="px-4 py-3 font-bold">Staff</th>
                <th className="px-4 py-3 font-bold">Gross</th>
                <th className="px-4 py-3 font-bold">PF (Emp/Er)</th>
                <th className="px-4 py-3 font-bold">ESI (Emp/Er)</th>
                <th className="px-4 py-3 font-bold">PT</th>
                <th className="px-4 py-3 font-bold">OT + Reliever</th>
                <th className="px-4 py-3 font-bold">Net Pay</th>
                <th className="px-4 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e8f0] tabular-nums">
              {runs.map((r) => (
                <tr key={r.runId}>
                  <td className="px-4 py-3 font-bold text-[#032162]">{r.month}</td>
                  <td className="px-4 py-3">{r.totalEmployees}</td>
                  <td className="px-4 py-3 font-semibold">{formatINR(r.totalGross)}</td>
                  <td className="px-4 py-3">
                    {formatINR(r.totalEmployeePf)} / {formatINR(r.totalEmployerPf)}
                  </td>
                  <td className="px-4 py-3">
                    {formatINR(r.totalEmployeeEsi)} / {formatINR(r.totalEmployerEsi)}
                  </td>
                  <td className="px-4 py-3">{formatINR(r.totalPt)}</td>
                  <td className="px-4 py-3">
                    {formatINR(r.totalOvertime + r.totalRelieverPay)}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-[#128c4b]">
                    {formatINR(r.totalNetPay)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {r.status === 'locked' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#032162]">
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase text-[#128c4b]">
                          {r.status}
                        </span>
                        {canRunPayroll && (
                          <button
                            type="button"
                            onClick={() => handleLockRun(r)}
                            className="border border-[#d6dce8] px-2 py-0.5 text-[11px] font-semibold hover:bg-[#f4f6fa] cursor-pointer"
                          >
                            Lock
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-white border border-[#e4e8f0] overflow-x-auto print:hidden">
        <div className="px-5 py-3.5 border-b border-[#e4e8f0] flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-[#032162] inline-flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>Salary Slips ({visibleSlips.length})</span>
          </h2>
        </div>
        {loading ? (
          <div className="p-10 text-center text-[13.5px] text-[#5a677e]">
            Loading salary slips…
          </div>
        ) : visibleSlips.length === 0 ? (
          <div className="p-10 text-center text-[13.5px] text-[#5a677e]">
            No salary slips available for this view yet.
          </div>
        ) : (
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3 font-bold">Employee</th>
                <th className="px-4 py-3 font-bold">Month</th>
                <th className="px-4 py-3 font-bold">Days / OT</th>
                <th className="px-4 py-3 font-bold">Gross</th>
                <th className="px-4 py-3 font-bold">Deductions</th>
                <th className="px-4 py-3 font-bold">Net Pay</th>
                <th className="px-4 py-3 font-bold text-right">Slip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e8f0] tabular-nums">
              {visibleSlips.map((s) => (
                <tr key={s.slipId} className="hover:bg-[#f9fafc]">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#0a1a3a]">{s.employeeName}</div>
                    <div className="text-[11px] text-[#5a677e]">
                      {s.empCode} · {s.designation}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold">{s.month}</td>
                  <td className="px-4 py-3">
                    {s.daysPresent}d · {s.overtimeHours}h OT · {s.relieverShifts} rel
                  </td>
                  <td className="px-4 py-3">{formatINR(s.grossEarnings)}</td>
                  <td className="px-4 py-3 text-[#96051E]">
                    -{formatINR(s.totalDeductions)}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-[#128c4b]">
                    {formatINR(s.netPay)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setActiveSlip(s)}
                      className="inline-flex items-center gap-1 bg-[#032162] hover:bg-[#021540] text-white text-[11.5px] font-semibold px-3 py-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>View Slip</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {activeSlip && (
        <div className="fixed inset-0 z-50 bg-[#021540]/70 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="bg-white w-full max-w-2xl border border-[#e4e8f0] p-6 md:p-8 shadow-2xl max-h-[92vh] overflow-y-auto print:shadow-none print:max-h-none">
            <div className="flex items-start justify-between gap-4 border-b border-[#032162] pb-4">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#032162]">
                  {tenant.companyName}
                </h2>
                <p className="text-[12px] text-[#5a677e]">
                  {tenant.address || `${tenant.city}, ${tenant.state}`}
                  {tenant.psaraLicense ? ` · PSARA: ${tenant.psaraLicense}` : ''}
                </p>
                <p className="mt-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[#96051E]">
                  Salary Slip — {activeSlip.month}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlip(null)}
                className="p-1 text-[#5a677e] hover:text-[#0a1a3a] print:hidden cursor-pointer"
                aria-label="Close salary slip"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12.5px] bg-[#f4f6fa] p-4">
              <div>
                <span className="text-[#5a677e] block text-[11px]">Employee Name</span>
                <strong className="text-[#0a1a3a]">{activeSlip.employeeName}</strong>
              </div>
              <div>
                <span className="text-[#5a677e] block text-[11px]">Employee Code</span>
                <strong className="text-[#0a1a3a]">{activeSlip.empCode}</strong>
              </div>
              <div>
                <span className="text-[#5a677e] block text-[11px]">Designation</span>
                <strong className="text-[#0a1a3a]">{activeSlip.designation || '—'}</strong>
              </div>
              <div>
                <span className="text-[#5a677e] block text-[11px]">Site</span>
                <strong className="text-[#0a1a3a]">{activeSlip.siteName || '—'}</strong>
              </div>
              <div>
                <span className="text-[#5a677e] block text-[11px]">Paid Days</span>
                <strong className="text-[#0a1a3a]">{activeSlip.daysPresent}</strong>
              </div>
              <div>
                <span className="text-[#5a677e] block text-[11px]">OT / Reliever Shifts</span>
                <strong className="text-[#0a1a3a]">
                  {activeSlip.overtimeHours}h / {activeSlip.relieverShifts}
                </strong>
              </div>
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-5 text-[13px] tabular-nums">
              <div className="border border-[#e4e8f0]">
                <div className="bg-[#032162] text-white px-3.5 py-2 text-[11.5px] font-bold uppercase tracking-wide">
                  Earnings
                </div>
                <div className="divide-y divide-[#e4e8f0]">
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>Basic + DA</span>
                    <span>{formatINR(activeSlip.basicEarned)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>HRA</span>
                    <span>{formatINR(activeSlip.hraEarned)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>Other Allowance</span>
                    <span>{formatINR(activeSlip.otherAllowance)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>Overtime Pay</span>
                    <span>{formatINR(activeSlip.overtimePay)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>Reliever Duty Pay</span>
                    <span>{formatINR(activeSlip.relieverPay)}</span>
                  </div>
                  <div className="px-3.5 py-2.5 flex justify-between font-extrabold bg-[#f4f6fa] text-[#032162]">
                    <span>Gross Earnings</span>
                    <span>{formatINR(activeSlip.grossEarnings)}</span>
                  </div>
                </div>
              </div>

              <div className="border border-[#e4e8f0]">
                <div className="bg-[#96051E] text-white px-3.5 py-2 text-[11.5px] font-bold uppercase tracking-wide">
                  Statutory Deductions
                </div>
                <div className="divide-y divide-[#e4e8f0]">
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>EPF (Employee 12%)</span>
                    <span>{formatINR(activeSlip.pfEmployee)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>ESIC (Employee 0.75%)</span>
                    <span>{formatINR(activeSlip.esiEmployee)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>Professional Tax (PT)</span>
                    <span>{formatINR(activeSlip.ptDeduction)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between">
                    <span>Other Deductions</span>
                    <span>{formatINR(activeSlip.otherDeductions)}</span>
                  </div>
                  <div className="px-3.5 py-2 flex justify-between text-[11.5px] text-[#5a677e]">
                    <span>Employer PF / ESI (Memo)</span>
                    <span>
                      {formatINR(activeSlip.pfEmployer)} / {formatINR(activeSlip.esiEmployer)}
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 flex justify-between font-extrabold bg-[#f4f6fa] text-[#96051E]">
                    <span>Total Deductions</span>
                    <span>{formatINR(activeSlip.totalDeductions)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 bg-[#021540] text-white px-5 py-4 flex items-center justify-between">
              <span className="text-[13px] font-semibold uppercase tracking-[0.1em]">
                Net Take-Home Pay
              </span>
              <span className="text-[24px] font-extrabold tabular-nums">
                {formatINR(activeSlip.netPay)}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 print:hidden">
              <p className="text-[11.5px] text-[#5a677e]">
                System-generated statutory salary slip from Q-Force Multi-Tenant ERP.
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-4 py-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
