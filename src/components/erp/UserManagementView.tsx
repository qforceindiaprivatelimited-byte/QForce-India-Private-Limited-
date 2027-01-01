import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  MailPlus,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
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
  generateDocId,
  type EmployeeRecord,
  type TenantInvite,
  type TenantRecord,
  type TenantRole,
  type UserProfile,
} from '../../types/erp';

interface UserManagementViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  currentUserId: string;
}

const ROLE_OPTIONS: { value: TenantRole; label: string; desc: string }[] = [
  { value: 'admin', label: 'Company Admin', desc: 'Full tenant control & user roles' },
  { value: 'hr', label: 'HR Manager', desc: 'Staff, KYC, leaves, exits & invites' },
  { value: 'accountant', label: 'Accountant', desc: 'Billing, payroll, ledgers & P&L' },
  { value: 'supervisor', label: 'Supervisor', desc: 'Sites, attendance & smart patrolling' },
  { value: 'employee', label: 'Employee', desc: 'Mobile GPS attendance & salary slips' },
];

export function UserManagementView({
  tenant,
  role,
  currentUserId,
}: UserManagementViewProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invites, setInvites] = useState<TenantInvite[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TenantRole>('employee');
  const [inviteEmployeeId, setInviteEmployeeId] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingUid, setSavingUid] = useState<string | null>(null);

  const canEditRoles = role === 'admin' || role === 'super_admin';
  const canManageInvites = role === 'admin' || role === 'hr' || role === 'super_admin';

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const usersSnap = await getDocs(
        query(
          collection(db, 'users'),
          where('tenantId', '==', tenant.tenantId),
          limit(100)
        )
      );
      setUsers(
        usersSnap.docs
          .map((d) => d.data() as UserProfile)
          .sort((a, b) => a.displayName.localeCompare(b.displayName))
      );

      if (canManageInvites) {
        const [invSnap, empSnap] = await Promise.all([
          getDocs(query(collection(db, 'tenants', tenant.tenantId, 'invites'), limit(100))),
          getDocs(query(collection(db, 'tenants', tenant.tenantId, 'employees'), limit(150))),
        ]);
        setInvites(invSnap.docs.map((d) => d.data() as TenantInvite));
        setEmployees(empSnap.docs.map((d) => d.data() as EmployeeRecord));
      }
    } catch (err) {
      setError('Could not load user directory for this tenant.');
      handleFirestoreError(err, OperationType.LIST, `users?tenantId=${tenant.tenantId}`);
    } finally {
      setLoading(false);
    }
  }, [canManageInvites, tenant.tenantId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRoleChange = async (target: UserProfile, nextRole: TenantRole) => {
    if (!canEditRoles || target.uid === currentUserId) return;
    setSavingUid(target.uid);
    setNotice(null);
    setError(null);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, role: nextRole } : u))
      );
      setNotice(`Updated ${target.displayName}'s role to ${nextRole.toUpperCase()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role update failed.');
      handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
    } finally {
      setSavingUid(null);
    }
  };

  const handleToggleStatus = async (target: UserProfile) => {
    if (!canEditRoles || target.uid === currentUserId) return;
    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
    setSavingUid(target.uid);
    setNotice(null);
    setError(null);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, status: nextStatus } : u))
      );
      setNotice(
        `${target.displayName} is now ${nextStatus === 'active' ? 'active' : 'suspended'}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
      handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
    } finally {
      setSavingUid(null);
    }
  };

  const handleCreateInvite = async (e: FormEvent) => {
    e.preventDefault();
    if (!canManageInvites) return;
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
        `Login invite created for ${String(payload.email)}. Ask them to sign in with Google at #/erp.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create invite.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/invites/${inviteId}`
      );
    }
  };

  const handleRevokeInvite = async (inv: TenantInvite) => {
    try {
      await deleteDoc(doc(db, 'tenants', tenant.tenantId, 'invites', inv.inviteId));
      setInvites((prev) => prev.filter((item) => item.inviteId !== inv.inviteId));
      setNotice(`Removed invite for ${inv.email}.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `tenants/${tenant.tenantId}/invites/${inv.inviteId}`
      );
    }
  };

  const activeCount = users.filter((u) => u.status === 'active').length;
  const pendingInvites = invites.filter((i) => i.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#032162]">
            User Management
          </h1>
          <p className="text-[13.5px] text-[#5a677e]">
            Control company logins, assign role-based permissions, and invite employees to the ERP portal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center gap-1.5 border border-[#d6dce8] bg-white hover:bg-[#f4f6fa] px-3.5 py-2 text-[12.5px] font-semibold text-[#0a1a3a] rounded-lg cursor-pointer self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Role Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#5a677e]">
            Registered Users
          </div>
          <div className="text-[24px] font-extrabold text-[#032162] mt-1 tabular-nums">
            {users.length}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#5a677e]">
            Active Logins
          </div>
          <div className="text-[24px] font-extrabold text-[#128c4b] mt-1 tabular-nums">
            {activeCount}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#5a677e]">
            Pending Invites
          </div>
          <div className="text-[24px] font-extrabold text-[#d97706] mt-1 tabular-nums">
            {pendingInvites}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#5a677e]">
            RBAC Levels
          </div>
          <div className="text-[24px] font-extrabold text-[#032162] mt-1 tabular-nums">
            5 Roles
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-[#128c4b]/10 border border-[#128c4b]/30 text-[#0f6b3a] text-[13px] px-4 py-2.5 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-4 py-2.5 rounded-lg">
          {error}
        </div>
      )}

      {/* Invite Employee / Staff Login */}
      {canManageInvites && (
        <form
          onSubmit={handleCreateInvite}
          className="bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-4"
        >
          <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
            <MailPlus className="w-4 h-4 text-[#96051E]" />
            <span>Invite Staff or Employee Login</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Google Email *
              </span>
              <input
                required
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@company.com"
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Assign Role *
              </span>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TenantRole)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Link Employee Record
              </span>
              <select
                value={inviteEmployeeId}
                onChange={(e) => setInviteEmployeeId(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
              >
                <option value="">— Optional —</option>
                {employees.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.empCode} — {emp.fullName}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="bg-[#96051E] hover:bg-[#96051E] text-white text-[13px] font-bold px-4 py-2 rounded-lg cursor-pointer"
            >
              Send Role Invite
            </button>
          </div>
        </form>
      )}

      {/* User Directory Table */}
      <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-[#e4e8f0] flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold text-[#032162] inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-[#032162]" />
            <span>Active Workspace Users ({users.length})</span>
          </h2>
          {!canEditRoles && (
            <span className="text-[11.5px] text-[#5a677e]">
              Role edits require Company Admin access
            </span>
          )}
        </div>
        {loading ? (
          <div className="p-8 text-center text-[13.5px] text-[#5a677e]">
            Loading user directory…
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-[13.5px] text-[#5a677e]">
            No registered users found for this tenant.
          </div>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#f4f6fa] text-[#5a677e] text-[11px] uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3 font-bold">User</th>
                <th className="px-4 py-3 font-bold">Linked Emp ID</th>
                <th className="px-4 py-3 font-bold">Assigned Role</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e8f0]">
              {users.map((u) => {
                const isSelf = u.uid === currentUserId;
                return (
                  <tr key={u.uid} className="hover:bg-[#f9fafc]">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0a1a3a]">
                        {u.displayName}{' '}
                        {isSelf && (
                          <span className="text-[10.5px] font-bold text-[#032162] ml-1">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-[#5a677e]">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#35435d] tabular-nums">
                      {u.employeeId || '—'}
                    </td>
                    <td className="px-4 py-3">
                      {canEditRoles && !isSelf ? (
                        <select
                          disabled={savingUid === u.uid}
                          value={u.role}
                          onChange={(e) =>
                            void handleRoleChange(u, e.target.value as TenantRole)
                          }
                          className="border border-[#d6dce8] rounded-md px-2.5 py-1.5 text-[12px] font-semibold bg-white text-[#032162]"
                        >
                          {ROLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-bold uppercase text-[#032162]">
                          <Shield className="w-3.5 h-3.5" />
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase ${
                          u.status === 'active'
                            ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                            : 'bg-[#96051E]/12 text-[#700416]'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEditRoles && !isSelf ? (
                        <button
                          type="button"
                          disabled={savingUid === u.uid}
                          onClick={() => void handleToggleStatus(u)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11.5px] font-semibold cursor-pointer ${
                            u.status === 'active'
                              ? 'border border-[#96051E]/30 text-[#96051E] hover:bg-[#96051E]/8'
                              : 'bg-[#128c4b] text-white hover:bg-[#0f6b3a]'
                          }`}
                        >
                          {u.status === 'active' ? (
                            <>
                              <UserX className="w-3.5 h-3.5" /> Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5" /> Reactivate
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-[11.5px] text-[#5a677e]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pending / Past Invites */}
      {canManageInvites && (
        <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e4e8f0]">
            <h2 className="text-[15px] font-extrabold text-[#032162]">
              Role Invitations ({invites.length})
            </h2>
          </div>
          {invites.length === 0 ? (
            <p className="p-6 text-[13px] text-[#5a677e]">
              No invitations created yet.
            </p>
          ) : (
            <div className="divide-y divide-[#e4e8f0]">
              {invites.map((inv) => (
                <div
                  key={inv.inviteId}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
                >
                  <div>
                    <div className="font-bold text-[#0a1a3a]">{inv.email}</div>
                    <div className="text-[11.5px] text-[#5a677e]">
                      Role: <strong className="uppercase text-[#032162]">{inv.role}</strong>
                      {inv.employeeId ? ` · Emp: ${inv.employeeId}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase ${
                        inv.status === 'accepted'
                          ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                          : inv.status === 'revoked'
                            ? 'bg-[#96051E]/12 text-[#700416]'
                            : 'bg-[#d97706]/15 text-[#92400e]'
                      }`}
                    >
                      {inv.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleRevokeInvite(inv)}
                      aria-label={`Delete invite for ${inv.email}`}
                      className="p-1.5 text-[#5a677e] hover:text-[#96051E] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Role Permissions Reference */}
      <div className="bg-white border border-[#e4e8f0] rounded-xl p-5">
        <h3 className="text-[14px] font-extrabold text-[#032162] mb-3">
          Access Permission Matrix
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ROLE_OPTIONS.map((opt) => (
            <div
              key={opt.value}
              className="bg-[#f4f6fa] border border-[#e4e8f0] rounded-lg p-3"
            >
              <div className="text-[12.5px] font-extrabold text-[#032162]">
                {opt.label}
              </div>
              <p className="text-[11.5px] text-[#5a677e] mt-1 leading-snug">
                {opt.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
