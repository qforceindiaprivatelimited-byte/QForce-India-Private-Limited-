import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  RefreshCw,
} from 'lucide-react';
import {
  collection,
  getDocs,
  limit,
  query,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import {
  downloadCsv,
  formatINR,
  type AttendanceRecord,
  type BillingDocRecord,
  type EmployeeEnrollmentRecord,
  type EmployeeRecord,
  type FinanceEntryRecord,
  type PatrolScanRecord,
  type SalarySlipRecord,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface ReportsAnalyticsViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
}

export function ReportsAnalyticsView({ tenant, role }: ReportsAnalyticsViewProps) {
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [enrollments, setEnrollments] = useState<EmployeeEnrollmentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [slips, setSlips] = useState<SalarySlipRecord[]>([]);
  const [billingDocs, setBillingDocs] = useState<BillingDocRecord[]>([]);
  const [financeEntries, setFinanceEntries] = useState<FinanceEntryRecord[]>([]);
  const [patrolScans, setPatrolScans] = useState<PatrolScanRecord[]>([]);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    const base = `tenants/${tenant.tenantId}`;
    const safeGet = async <T,>(colName: string, maxRows = 300): Promise<T[]> => {
      try {
        const snap = await getDocs(query(collection(db, base, colName), limit(maxRows)));
        return snap.docs.map((d) => d.data() as T);
      } catch {
        return [];
      }
    };

    const [emp, enr, att, slp, bil, fin, scn] = await Promise.all([
      safeGet<EmployeeRecord>('employees', 300),
      role === 'admin' || role === 'hr' || role === 'super_admin'
        ? safeGet<EmployeeEnrollmentRecord>('enrollments', 300)
        : Promise.resolve([]),
      safeGet<AttendanceRecord>('attendance', 500),
      safeGet<SalarySlipRecord>('salarySlips', 500),
      safeGet<BillingDocRecord>('billingDocs', 300),
      role === 'admin' || role === 'accountant' || role === 'super_admin'
        ? safeGet<FinanceEntryRecord>('financeEntries', 300)
        : Promise.resolve([]),
      safeGet<PatrolScanRecord>('patrolScans', 300),
    ]);

    setEmployees(emp);
    setEnrollments(enr);
    setAttendance(att);
    setSlips(slp);
    setBillingDocs(bil);
    setFinanceEntries(fin);
    setPatrolScans(scn);
    setLoading(false);
  }, [role, tenant.tenantId]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const totalPayrollNet = slips.reduce((s, x) => s + (x.netPay || 0), 0);
  const totalInvoiced = billingDocs
    .filter((d) => d.type === 'invoice')
    .reduce((s, x) => s + (x.totalAmount || 0), 0);
  const totalIncome = financeEntries
    .filter((f) => f.category === 'income')
    .reduce((s, x) => s + (x.amount || 0), 0);
  const totalExpense = financeEntries
    .filter((f) => f.category === 'expense')
    .reduce((s, x) => s + (x.amount || 0), 0);

  const exportPayrollCsv = () => {
    downloadCsv(
      `${tenant.tenantId}_payroll_audit.csv`,
      [
        'Month',
        'Emp Code',
        'Employee Name',
        'Site',
        'Days Present',
        'OT Hours',
        'Reliever Shifts',
        'Gross Earnings',
        'PF Employee',
        'PF Employer',
        'ESI Employee',
        'ESI Employer',
        'PT',
        'Net Pay',
        'Status',
      ],
      slips.map((s) => [
        s.month,
        s.empCode,
        s.employeeName,
        s.siteName,
        s.daysPresent,
        s.overtimeHours,
        s.relieverShifts,
        s.grossEarnings,
        s.pfEmployee,
        s.pfEmployer,
        s.esiEmployee,
        s.esiEmployer,
        s.ptDeduction,
        s.netPay,
        s.status,
      ])
    );
  };

  const exportAttendanceCsv = () => {
    downloadCsv(
      `${tenant.tenantId}_attendance_gps.csv`,
      ['Date', 'Shift', 'Employee', 'Site', 'Check In', 'Check Out', 'Lat', 'Lng', 'OT Hours', 'Reliever', 'Status'],
      attendance.map((a) => [
        a.date,
        a.shift,
        a.employeeName,
        a.siteName,
        a.checkInTime,
        a.checkOutTime,
        a.checkInLat,
        a.checkInLng,
        a.overtimeHours,
        a.isReliever ? 'Yes' : 'No',
        a.status,
      ])
    );
  };

  const exportBillingCsv = () => {
    downloadCsv(
      `${tenant.tenantId}_gst_billing.csv`,
      ['Doc Number', 'Type', 'Client', 'GSTIN', 'Site', 'Issue Date', 'Due Date', 'Subtotal', 'GST Rate %', 'GST Amount', 'Total', 'Recurring', 'Status'],
      billingDocs.map((d) => [
        d.docNumber,
        d.type,
        d.clientName,
        d.clientGstin,
        d.siteName,
        d.issueDate,
        d.dueDate,
        d.subtotal,
        d.gstRate,
        d.gstAmount,
        d.totalAmount,
        d.recurring ? 'Yes' : 'No',
        d.status,
      ])
    );
  };

  const exportFinanceCsv = () => {
    downloadCsv(
      `${tenant.tenantId}_finance_ledger.csv`,
      ['Date', 'Category', 'Account Head', 'Payment Mode', 'Amount', 'Reference', 'Description'],
      financeEntries.map((f) => [
        f.date,
        f.category,
        f.accountHead,
        f.paymentMode,
        f.amount,
        f.reference,
        f.description,
      ])
    );
  };

  const exportKycCsv = () => {
    downloadCsv(
      `${tenant.tenantId}_employee_kyc_audit.csv`,
      ['Unique Card ID', 'Emp Code', 'Name', 'Designation', 'Department', 'Site', 'Monthly Gross', 'UAN', 'ESIC', 'Terms Signed', 'KYC Uploaded'],
      employees.map((e) => {
        const enr = enrollments.find((x) => x.employeeId === e.employeeId);
        return [
          e.uniqueCardId || e.empCode,
          e.empCode,
          e.fullName,
          e.designation,
          e.department,
          e.siteName,
          e.monthlyBasic + e.monthlyHra + e.monthlyOtherAllowance,
          e.uanNumber || enr?.uanNumber,
          e.esiNumber || enr?.esicNumber,
          enr?.termsAccepted ? 'Yes' : 'No',
          enr?.hasAadhaarFront ? 'Yes' : 'Pending',
        ];
      })
    );
  };

  const exportPatrolCsv = () => {
    downloadCsv(
      `${tenant.tenantId}_patrol_scans.csv`,
      ['Date', 'Time', 'Checkpoint', 'Site', 'Guard', 'Status', 'Alert Note'],
      patrolScans.map((p) => [
        p.date,
        p.scanTime,
        p.checkpointLabel || p.checkpointId,
        p.siteName,
        p.guardName,
        p.status,
        p.alertNote,
      ])
    );
  };

  const exportsList = [
    {
      title: 'Payroll & Statutory Audit CSV',
      desc: 'PF, ESIC, PT, overtime, reliever payouts, and net take-home per employee.',
      count: `${slips.length} salary slips`,
      action: exportPayrollCsv,
    },
    {
      title: 'Attendance & GPS Logs CSV',
      desc: 'Daily check-in/out timestamps, GPS coordinates, OT hours, and reliever flags.',
      count: `${attendance.length} logs`,
      action: exportAttendanceCsv,
    },
    {
      title: 'GST Billing & Quotations CSV',
      desc: 'Tax invoices, quotations, credit/debit notes, GSTIN, CGST/SGST totals.',
      count: `${billingDocs.length} documents`,
      action: exportBillingCsv,
    },
    {
      title: 'Finance Ledger & P&L CSV',
      desc: 'Income, expenses, assets, liabilities, payment modes, and voucher references.',
      count: `${financeEntries.length} entries`,
      action: exportFinanceCsv,
    },
    {
      title: 'Employee KYC & Compliance CSV',
      desc: 'Roster, Unique Card IDs, UAN/ESIC codes, and signed Terms & Conditions status.',
      count: `${employees.length} staff`,
      action: exportKycCsv,
    },
    {
      title: 'Smart Patrolling Scans CSV',
      desc: 'QR checkpoint scan history, guard details, and incident alerts.',
      count: `${patrolScans.length} scans`,
      action: exportPatrolCsv,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#032162]">
            Reports &amp; Analytics
          </h1>
          <p className="text-[13.5px] text-[#5a677e]">
            Live financial metrics and one-click audit-ready CSV exports across every ERP module.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSnapshot()}
          className="inline-flex items-center gap-1.5 border border-[#d6dce8] bg-white hover:bg-[#f4f6fa] px-3.5 py-2 rounded-lg text-[12.5px] font-semibold cursor-pointer self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
        </button>
      </div>

      {/* Live Cross-Module KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4 tabular-nums">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Cumulative Payroll</div>
          <div className="text-[22px] font-extrabold text-[#032162] mt-1">
            {formatINR(totalPayrollNet)}
          </div>
          <div className="text-[11px] text-[#5a677e]">{slips.length} slips issued</div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4 tabular-nums">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Tax Invoices Total</div>
          <div className="text-[22px] font-extrabold text-[#032162] mt-1">
            {formatINR(totalInvoiced)}
          </div>
          <div className="text-[11px] text-[#5a677e]">{billingDocs.length} billing docs</div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4 tabular-nums">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Net Finance Surplus</div>
          <div
            className={`text-[22px] font-extrabold mt-1 ${
              totalIncome - totalExpense >= 0 ? 'text-[#128c4b]' : 'text-[#96051E]'
            }`}
          >
            {formatINR(totalIncome - totalExpense)}
          </div>
          <div className="text-[11px] text-[#5a677e]">Income − Expenses</div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4 tabular-nums">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Operations Volume</div>
          <div className="text-[22px] font-extrabold text-[#032162] mt-1">
            {attendance.length + patrolScans.length}
          </div>
          <div className="text-[11px] text-[#5a677e]">
            {attendance.length} punches · {patrolScans.length} scans
          </div>
        </div>
      </div>

      {/* CSV Export Cards */}
      <div className="bg-white border border-[#e4e8f0] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-[#96051E]" />
          <h2 className="text-[16px] font-extrabold text-[#032162]">
            Download Financial &amp; Compliance Audit CSVs
          </h2>
        </div>
        {loading ? (
          <div className="py-10 text-center text-[13.5px] text-[#5a677e]">
            Aggregating tenant records…
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exportsList.map((exp) => (
              <div
                key={exp.title}
                className="border border-[#e4e8f0] rounded-xl p-4 flex flex-col justify-between gap-3 bg-[#f9fafc]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-[#128c4b] shrink-0" />
                    <span className="text-[11px] font-bold text-[#032162] bg-white border border-[#e4e8f0] rounded-md px-2 py-0.5 tabular-nums">
                      {exp.count}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-extrabold text-[#032162] mt-2">
                    {exp.title}
                  </h3>
                  <p className="text-[12px] text-[#5a677e] mt-1 leading-snug">
                    {exp.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exp.action}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[12.5px] font-bold py-2 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download CSV
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
