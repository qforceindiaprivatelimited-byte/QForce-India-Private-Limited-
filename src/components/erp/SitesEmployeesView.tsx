import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Building2,
  CalendarOff,
  FileText,
  IdCard,
  MailPlus,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  deleteEnrollmentMedia,
  getEnrollmentMedia,
  type EnrollmentMedia,
} from '../../lib/enrollmentStorage';
import {
  formatINR,
  generateDocId,
  type EmployeeEnrollmentRecord,
  type EmployeeRecord,
  type LeaveRequestRecord,
  type SiteRecord,
  type TenantInvite,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';
import { EmployeeEnrollmentForm } from './EmployeeEnrollmentForm';
import { EmployeeEnrollmentCardModal } from './EmployeeEnrollmentCardModal';

interface SitesEmployeesViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  currentUserId: string;
}

export function SitesEmployeesView({
  tenant,
  role,
  currentUserId,
}: SitesEmployeesViewProps) {
  const [subTab, setSubTab] = useState<'employees' | 'sites' | 'leaves' | 'invites'>(
    role === 'employee' ? 'leaves' : 'employees'
  );
  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [invites, setInvites] = useState<TenantInvite[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Generated ID Card / Enrollment Form modal state
  const [cardModal, setCardModal] = useState<{
    employee: EmployeeRecord;
    enrollment: EmployeeEnrollmentRecord | null;
    media: EnrollmentMedia | null;
    initialTab: 'id_card' | 'enrollment_form';
  } | null>(null);

  const canManageStaff = role === 'admin' || role === 'hr' || role === 'super_admin';
  const canManageSites =
    role === 'admin' || role === 'hr' || role === 'supervisor' || role === 'super_admin';

  // Site form
  const [siteName, setSiteName] = useState('');
  const [clientName, setClientName] = useState('');
  const [siteCity, setSiteCity] = useState(tenant.city || 'Bengaluru');
  const [shiftPattern, setShiftPattern] = useState('12h Day/Night (2-Shift)');
  const [headcount, setHeadcount] = useState(6);

  // Invite form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TenantRole>('employee');
  const [inviteEmployeeId, setInviteEmployeeId] = useState('');

  // Leave / Exit form
  const [leaveType, setLeaveType] = useState<'leave' | 'exit'>('leave');
  const [leaveEmpId, setLeaveEmpId] = useState('');
  const [leaveFromDate, setLeaveFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [leaveToDate, setLeaveToDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [noticeDays, setNoticeDays] = useState(30);
  const [settlementNote, setSettlementNote] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const siteSnap = await getDocs(
        query(collection(db, 'tenants', tenant.tenantId, 'sites'), limit(100))
      );
      setSites(siteSnap.docs.map((d) => d.data() as SiteRecord));

      if (role !== 'employee') {
        const empSnap = await getDocs(
          query(collection(db, 'tenants', tenant.tenantId, 'employees'), limit(200))
        );
        const loadedEmps = empSnap.docs.map((d) => d.data() as EmployeeRecord);
        setEmployees(loadedEmps);
        if (!leaveEmpId && loadedEmps.length > 0) setLeaveEmpId(loadedEmps[0].employeeId);
      }

      if (canManageStaff) {
        const invSnap = await getDocs(
          query(collection(db, 'tenants', tenant.tenantId, 'invites'), limit(100))
        );
        setInvites(invSnap.docs.map((d) => d.data() as TenantInvite));
      }

      try {
        const lvQ =
          role === 'employee'
            ? query(
                collection(db, 'tenants', tenant.tenantId, 'leaveRequests'),
                where('requestedByUid', '==', currentUserId),
                limit(60)
              )
            : query(
                collection(db, 'tenants', tenant.tenantId, 'leaveRequests'),
                limit(120)
              );
        const lvSnap = await getDocs(lvQ);
        setLeaves(
          lvSnap.docs
            .map((d) => d.data() as LeaveRequestRecord)
            .sort((a, b) => b.fromDate.localeCompare(a.fromDate))
        );
      } catch {
        // Role-restricted
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}`);
    } finally {
      setLoading(false);
    }
  }, [canManageStaff, currentUserId, leaveEmpId, role, tenant.tenantId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleAddSite = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const siteId = generateDocId('site');
    try {
      const payload = {
        siteId,
        tenantId: tenant.tenantId,
        name: siteName.trim().slice(0, 120),
        clientName: clientName.trim().slice(0, 120),
        city: siteCity.trim().slice(0, 80),
        shiftPattern: shiftPattern.trim().slice(0, 60),
        headcount: Math.max(0, Number(headcount) || 0),
        status: 'active' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'tenants', tenant.tenantId, 'sites', siteId), payload);
      setSites((prev) => [{ ...payload, createdAt: undefined, updatedAt: undefined }, ...prev]);
      setSiteName('');
      setClientName('');
      setNotice('Client site added successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add site.');
      handleFirestoreError(err, OperationType.CREATE, `tenants/${tenant.tenantId}/sites/${siteId}`);
    }
  };

  const handleEnrolled = (
    employee: EmployeeRecord,
    enrollment: EmployeeEnrollmentRecord,
    media: EnrollmentMedia
  ) => {
    setEmployees((prev) => [employee, ...prev]);
    setNotice(
      `${employee.fullName} onboarded! Unique ID Card (${enrollment.uniqueCardId}) and Enrollment Form generated.`
    );
    setCardModal({
      employee,
      enrollment,
      media,
      initialTab: 'id_card',
    });
  };

  const handleOpenEmployeeModal = async (
    emp: EmployeeRecord,
    initialTab: 'id_card' | 'enrollment_form'
  ) => {
    let enrollment: EmployeeEnrollmentRecord | null = null;
    if (canManageStaff) {
      try {
        const snap = await getDoc(
          doc(db, 'tenants', tenant.tenantId, 'enrollments', emp.employeeId)
        );
        if (snap.exists()) {
          enrollment = snap.data() as EmployeeEnrollmentRecord;
        }
      } catch {
        // Fallback to employee record fields
      }
    }
    const media = await getEnrollmentMedia(tenant.tenantId, emp.employeeId);
    setCardModal({ employee: emp, enrollment, media, initialTab });
  };

  const handleDeleteEmployee = async (emp: EmployeeRecord) => {
    try {
      await deleteDoc(doc(db, 'tenants', tenant.tenantId, 'employees', emp.employeeId));
      try {
        await deleteDoc(doc(db, 'tenants', tenant.tenantId, 'enrollments', emp.employeeId));
      } catch {
        // Enrollment doc may not exist for legacy rows
      }
      await deleteEnrollmentMedia(tenant.tenantId, emp.employeeId);
      setEmployees((prev) => prev.filter((e) => e.employeeId !== emp.employeeId));
      setNotice(`Removed ${emp.fullName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `tenants/${tenant.tenantId}/employees/${emp.employeeId}`);
    }
  };

  const handleSendInvite = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const inviteId = generateDocId('inv');
    try {
      const payload: Record<string, unknown> = {
        inviteId,
        tenantId: tenant.tenantId,
        companyName: tenant.companyName,
        email: inviteEmail.trim().toLowerCase().slice(0, 160),
        role: inviteRole,
        status: 'pending',
        invitedByUid: currentUserId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (inviteEmployeeId) payload.employeeId = inviteEmployeeId;

      await setDoc(doc(db, 'tenants', tenant.tenantId, 'invites', inviteId), payload);
      setInvites((prev) => [payload as unknown as TenantInvite, ...prev]);
      setInviteEmail('');
      setInviteEmployeeId('');
      setNotice(
        `Invite created for ${String(payload.email)}. Ask them to sign in with Google at #/erp to accept.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send invite.');
      handleFirestoreError(err, OperationType.CREATE, `tenants/${tenant.tenantId}/invites/${inviteId}`);
    }
  };

  const handleSubmitLeaveOrExit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const leaveId = generateDocId(leaveType === 'exit' ? 'exit' : 'lve');
    const chosen = employees.find((emp) => emp.employeeId === leaveEmpId);
    const employeeId = chosen?.employeeId || `emp_${currentUserId.slice(0, 10)}`;
    const employeeName = chosen?.fullName || 'Employee Request';
    try {
      const payload: Record<string, unknown> = {
        leaveId,
        tenantId: tenant.tenantId,
        type: leaveType,
        employeeId,
        employeeName: employeeName.slice(0, 100),
        fromDate: leaveFromDate,
        toDate: leaveToDate || '',
        reason: leaveReason.trim().slice(0, 260),
        status: 'pending',
        requestedByUid: currentUserId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (leaveType === 'exit') {
        payload.noticeServedDays = Math.max(0, Math.min(365, Number(noticeDays) || 0));
        payload.settlementNote = settlementNote.trim().slice(0, 240);
      }
      await setDoc(doc(db, 'tenants', tenant.tenantId, 'leaveRequests', leaveId), payload);
      setLeaves((prev) => [payload as unknown as LeaveRequestRecord, ...prev]);
      setLeaveReason('');
      setLeaveToDate('');
      setSettlementNote('');
      setNotice(
        `${leaveType === 'exit' ? 'Exit / Resignation' : 'Leave'} request submitted for ${employeeName}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/leaveRequests/${leaveId}`
      );
    }
  };

  const handleUpdateLeaveStatus = async (
    req: LeaveRequestRecord,
    nextStatus: LeaveRequestRecord['status']
  ) => {
    if (!canManageStaff) return;
    try {
      await updateDoc(doc(db, 'tenants', tenant.tenantId, 'leaveRequests', req.leaveId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setLeaves((prev) =>
        prev.map((l) => (l.leaveId === req.leaveId ? { ...l, status: nextStatus } : l))
      );
      setNotice(`${req.employeeName}'s ${req.type} marked ${nextStatus.toUpperCase()}.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${tenant.tenantId}/leaveRequests/${req.leaveId}`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-[24px] font-extrabold text-[#032162]">
          HR Management
        </h1>
        <p className="text-[13.5px] text-[#5a677e]">
          Manage staff onboarding, KYC enrollment, Unique ID Cards, client sites, leaves, and exit settlements.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-[#e4e8f0] print:hidden">
        {role !== 'employee' && (
          <button
            type="button"
            onClick={() => setSubTab('employees')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-[13px] font-semibold border-b-2 cursor-pointer ${
              subTab === 'employees'
                ? 'border-[#96051E] text-[#032162]'
                : 'border-transparent text-[#5a677e]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Staff &amp; KYC ({employees.length})</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setSubTab('leaves')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-[13px] font-semibold border-b-2 cursor-pointer ${
            subTab === 'leaves'
              ? 'border-[#96051E] text-[#032162]'
              : 'border-transparent text-[#5a677e]'
          }`}
        >
          <CalendarOff className="w-4 h-4" />
          <span>Leaves &amp; Exits ({leaves.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('sites')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-[13px] font-semibold border-b-2 cursor-pointer ${
            subTab === 'sites'
              ? 'border-[#96051E] text-[#032162]'
              : 'border-transparent text-[#5a677e]'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Sites ({sites.length})</span>
        </button>
        {canManageStaff && (
          <button
            type="button"
            onClick={() => setSubTab('invites')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-[13px] font-semibold border-b-2 cursor-pointer ${
              subTab === 'invites'
                ? 'border-[#96051E] text-[#032162]'
                : 'border-transparent text-[#5a677e]'
            }`}
          >
            <MailPlus className="w-4 h-4" />
            <span>Team Invites ({invites.length})</span>
          </button>
        )}
      </div>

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

      {loading ? (
        <div className="bg-white border border-[#e4e8f0] p-10 text-center text-[14px] text-[#5a677e] print:hidden">
          Loading workspace records…
        </div>
      ) : subTab === 'sites' ? (
        <div className="space-y-5 print:hidden">
          {canManageSites && (
            <form
              onSubmit={handleAddSite}
              className="bg-white border border-[#e4e8f0] p-5 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <label className="lg:col-span-2">
                <span className="text-[11.5px] font-semibold text-[#35435d]">Site Name *</span>
                <input
                  required
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="Prestige Whitefield Block A"
                  className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
                />
              </label>
              <label>
                <span className="text-[11.5px] font-semibold text-[#35435d]">Client Name *</span>
                <input
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="RWA / Tech Park"
                  className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
                />
              </label>
              <label>
                <span className="text-[11.5px] font-semibold text-[#35435d]">City *</span>
                <input
                  required
                  value={siteCity}
                  onChange={(e) => setSiteCity(e.target.value)}
                  className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
                />
              </label>
              <label>
                <span className="text-[11.5px] font-semibold text-[#35435d]">Headcount</span>
                <input
                  type="number"
                  min={0}
                  value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-4 py-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Site</span>
              </button>
              <label className="sm:col-span-2 lg:col-span-3">
                <span className="text-[11.5px] font-semibold text-[#35435d]">Shift Pattern</span>
                <input
                  value={shiftPattern}
                  onChange={(e) => setShiftPattern(e.target.value)}
                  className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
                />
              </label>
            </form>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sites.map((s) => (
              <div key={s.siteId} className="bg-white border border-[#e4e8f0] p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[15px] text-[#032162]">{s.name}</h3>
                    <p className="text-[12.5px] text-[#5a677e] inline-flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{s.clientName}</span>
                    </p>
                  </div>
                  <span className="text-[11px] font-bold uppercase text-[#128c4b]">
                    {s.status}
                  </span>
                </div>
                <div className="mt-3 pt-3 border-t border-[#e4e8f0] flex items-center justify-between text-[12px] text-[#35435d]">
                  <span>{s.city}</span>
                  <span className="font-semibold">{s.headcount} posts</span>
                </div>
                <p className="mt-1 text-[11.5px] text-[#5a677e]">{s.shiftPattern}</p>
              </div>
            ))}
          </div>
        </div>
      ) : subTab === 'leaves' ? (
        <div className="space-y-5 print:hidden">
          <form
            onSubmit={handleSubmitLeaveOrExit}
            className="bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-4"
          >
            <h2 className="text-[16px] font-extrabold text-[#032162]">
              Log Leave Request or Employee Exit / Resignation
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label>
                <span className="text-[11.5px] font-semibold text-[#35435d]">Request Type *</span>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as 'leave' | 'exit')}
                  className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
                >
                  <option value="leave">Leave Request</option>
                  <option value="exit">Exit / Resignation (F&amp;F)</option>
                </select>
              </label>
              {employees.length > 0 && (
                <label>
                  <span className="text-[11.5px] font-semibold text-[#35435d]">Employee *</span>
                  <select
                    value={leaveEmpId}
                    onChange={(e) => setLeaveEmpId(e.target.value)}
                    className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
                  >
                    {employees.map((emp) => (
                      <option key={emp.employeeId} value={emp.employeeId}>
                        {emp.empCode} — {emp.fullName}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                <span className="text-[11.5px] font-semibold text-[#35435d]">
                  {leaveType === 'exit' ? 'Resignation Date *' : 'From Date *'}
                </span>
                <input
                  type="date"
                  required
                  value={leaveFromDate}
                  onChange={(e) => setLeaveFromDate(e.target.value)}
                  className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
                />
              </label>
              <label>
                <span className="text-[11.5px] font-semibold text-[#35435d]">
                  {leaveType === 'exit' ? 'Last Working Day' : 'To Date'}
                </span>
                <input
                  type="date"
                  value={leaveToDate}
                  onChange={(e) => setLeaveToDate(e.target.value)}
                  className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
                />
              </label>
              {leaveType === 'exit' && (
                <>
                  <label>
                    <span className="text-[11.5px] font-semibold text-[#35435d]">
                      Notice Served (Days / 30d Policy)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={365}
                      value={noticeDays}
                      onChange={(e) => setNoticeDays(Number(e.target.value))}
                      className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
                    />
                  </label>
                  <label className="sm:col-span-2 lg:col-span-3">
                    <span className="text-[11.5px] font-semibold text-[#35435d]">
                      Settlement / Uniform Return Note
                    </span>
                    <input
                      value={settlementNote}
                      onChange={(e) => setSettlementNote(e.target.value)}
                      placeholder="ID card & uniform returned; notice shortfall adjustment if <30 days"
                      maxLength={240}
                      className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
                    />
                  </label>
                </>
              )}
              <label className="sm:col-span-2 lg:col-span-3">
                <span className="text-[11.5px] font-semibold text-[#35435d]">Reason *</span>
                <input
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Medical leave / Personal / Relocating"
                  maxLength={260}
                  className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-[#96051E] hover:bg-[#96051E] text-white text-[13px] font-bold py-2 rounded-lg cursor-pointer"
                >
                  Submit {leaveType === 'exit' ? 'Exit Record' : 'Leave Request'}
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-x-auto">
            {leaves.length === 0 ? (
              <p className="p-8 text-center text-[13px] text-[#5a677e]">
                No leave or exit records submitted yet.
              </p>
            ) : (
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
                  <tr>
                    <th className="px-4 py-3 font-bold">Employee</th>
                    <th className="px-4 py-3 font-bold">Type</th>
                    <th className="px-4 py-3 font-bold">Dates</th>
                    <th className="px-4 py-3 font-bold">Reason / Notice</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold text-right">HR Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e8f0]">
                  {leaves.map((lv) => (
                    <tr key={lv.leaveId} className="hover:bg-[#f9fafc]">
                      <td className="px-4 py-3 font-bold text-[#0a1a3a]">{lv.employeeName}</td>
                      <td className="px-4 py-3 uppercase text-[11px] font-bold text-[#032162]">
                        {lv.type}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#35435d]">
                        {lv.fromDate} {lv.toDate ? `→ ${lv.toDate}` : ''}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[#35435d]">{lv.reason}</div>
                        {lv.type === 'exit' && (
                          <div className="text-[11px] text-[#96051E] font-semibold mt-0.5">
                            Notice served: {lv.noticeServedDays ?? 0}/30 days
                            {lv.settlementNote ? ` · ${lv.settlementNote}` : ''}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase ${
                            lv.status === 'approved' || lv.status === 'completed'
                              ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                              : lv.status === 'rejected'
                                ? 'bg-[#96051E]/12 text-[#700416]'
                                : 'bg-[#d97706]/15 text-[#92400e]'
                          }`}
                        >
                          {lv.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                        {canManageStaff && lv.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleUpdateLeaveStatus(lv, 'approved')}
                              className="bg-[#128c4b] text-white text-[11px] font-bold px-2.5 py-1 rounded-md cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleUpdateLeaveStatus(lv, 'rejected')}
                              className="border border-[#96051E]/30 text-[#96051E] text-[11px] font-bold px-2.5 py-1 rounded-md cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        ) : canManageStaff && lv.type === 'exit' && lv.status === 'approved' ? (
                          <button
                            type="button"
                            onClick={() => void handleUpdateLeaveStatus(lv, 'completed')}
                            className="bg-[#032162] text-white text-[11px] font-bold px-2.5 py-1 rounded-md cursor-pointer"
                          >
                            Complete F&amp;F
                          </button>
                        ) : (
                          <span className="text-[11.5px] text-[#5a677e]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : subTab === 'invites' ? (
        <div className="space-y-5 print:hidden">
          <form
            onSubmit={handleSendInvite}
            className="bg-white border border-[#e4e8f0] p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
          >
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Google Email *</span>
              <input
                required
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="staff@company.com"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Access Role *</span>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TenantRole)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px] bg-white"
              >
                <option value="employee">Employee (Mobile Attendance)</option>
                <option value="supervisor">Supervisor (Site &amp; Relievers)</option>
                <option value="hr">HR Manager (Staff &amp; Invites)</option>
                <option value="accountant">Accountant (Payroll &amp; Billing)</option>
                <option value="admin">Company Admin (Full Tenant)</option>
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Link Employee (optional)</span>
              <select
                value={inviteEmployeeId}
                onChange={(e) => setInviteEmployeeId(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px] bg-white"
              >
                <option value="">— None —</option>
                {employees.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.empCode} — {emp.fullName}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-4 py-2 cursor-pointer"
            >
              Create Role Invite
            </button>
          </form>

          <div className="bg-white border border-[#e4e8f0] divide-y divide-[#e4e8f0]">
            {invites.length === 0 ? (
              <p className="p-6 text-[13px] text-[#5a677e]">No invites created yet.</p>
            ) : (
              invites.map((inv) => (
                <div
                  key={inv.inviteId}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
                >
                  <div>
                    <div className="font-bold text-[#0a1a3a]">{inv.email}</div>
                    <div className="text-[12px] text-[#5a677e]">
                      Role: <strong className="uppercase text-[#032162]">{inv.role}</strong>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold uppercase self-start sm:self-center ${
                      inv.status === 'accepted'
                        ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                        : 'bg-[#d97706]/12 text-[#92400e]'
                    }`}
                  >
                    {inv.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6 print:hidden">
          {canManageStaff && (
            <EmployeeEnrollmentForm
              tenant={tenant}
              sites={sites}
              currentEmployeeCount={employees.length}
              onEnrolled={handleEnrolled}
            />
          )}

          <div className="bg-white border border-[#e4e8f0] overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-[#e4e8f0] flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#032162]">
                Onboarded Employees ({employees.length})
              </h2>
            </div>
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#f4f6fa] text-[#5a677e] text-[11px] uppercase tracking-[0.08em]">
                <tr>
                  <th className="px-4 py-3 font-bold">Employee</th>
                  <th className="px-4 py-3 font-bold">Unique Card ID</th>
                  <th className="px-4 py-3 font-bold">Dept / Site</th>
                  <th className="px-4 py-3 font-bold">Monthly Salary</th>
                  <th className="px-4 py-3 font-bold">Statutory</th>
                  <th className="px-4 py-3 font-bold text-right">ID Card &amp; Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e8f0]">
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#5a677e]">
                      No employees onboarded yet. Complete the Add Employee form above to generate an ID Card &amp; Enrollment Form.
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => {
                    const gross =
                      emp.monthlyBasic + emp.monthlyHra + emp.monthlyOtherAllowance;
                    return (
                      <tr key={emp.employeeId} className="hover:bg-[#f9fafc]">
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#0a1a3a]">{emp.fullName}</div>
                          <div className="text-[11.5px] text-[#5a677e]">
                            {emp.empCode} · {emp.designation}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-bold text-[#032162] tabular-nums text-[12px]">
                          {emp.uniqueCardId || emp.empCode}
                        </td>
                        <td className="px-4 py-3 text-[#35435d]">
                          <div>{emp.department}</div>
                          <div className="text-[11.5px] text-[#5a677e]">
                            {emp.siteName || 'Unassigned'}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-bold text-[#128c4b] tabular-nums">
                          {formatINR(gross)}
                        </td>
                        <td className="px-4 py-3 text-[11.5px] text-[#35435d]">
                          {[
                            emp.pfApplicable ? 'PF' : null,
                            emp.esiApplicable ? 'ESI' : null,
                            emp.ptApplicable ? 'PT' : null,
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Exempt'}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEmployeeModal(emp, 'id_card')}
                            className="inline-flex items-center gap-1 bg-[#032162] hover:bg-[#021540] text-white text-[11.5px] font-semibold px-2.5 py-1.5 cursor-pointer"
                          >
                            <IdCard className="w-3.5 h-3.5" />
                            <span>ID Card</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEmployeeModal(emp, 'enrollment_form')}
                            className="inline-flex items-center gap-1 border border-[#d6dce8] hover:bg-[#f4f6fa] text-[#0a1a3a] text-[11.5px] font-semibold px-2.5 py-1.5 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Form</span>
                          </button>
                          {canManageStaff && (
                            <button
                              type="button"
                              onClick={() => handleDeleteEmployee(emp)}
                              aria-label={`Remove ${emp.fullName}`}
                              className="p-1.5 text-[#5a677e] hover:text-[#96051E] cursor-pointer align-middle"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {cardModal && (
        <EmployeeEnrollmentCardModal
          tenant={tenant}
          employee={cardModal.employee}
          enrollment={cardModal.enrollment}
          media={cardModal.media}
          initialTab={cardModal.initialTab}
          onClose={() => setCardModal(null)}
        />
      )}
    </div>
  );
}
