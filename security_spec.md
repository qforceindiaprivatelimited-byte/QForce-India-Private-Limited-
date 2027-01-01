# Q-Force Multi-Tenant SaaS ERP — Security Specification

## 1. Data Invariants
1. **Strict Tenant Isolation:** Every subcollection record (`sites`, `employees`, `attendance`, `payrollRuns`, `salarySlips`, `invoices`, `invites`) MUST live under `/tenants/{tenantId}` and carry `data.tenantId == tenantId`. Access is granted only if the caller's `/users/{request.auth.uid}` document matches `tenantId` (or the caller is a verified Super Admin).
2. **No Self-Assigned Privilege Escalation:** A user cannot create or update `/users/{uid}` to grant `super_admin` or join an existing tenant without an approved email-matched invite. Becoming `'admin'` on creation requires atomically creating a brand-new `/tenants/{tenantId}` with `ownerUid == request.auth.uid` and `status == 'trial'`.
3. **Verified Identity:** All mutating operations require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Keys:** `uid`, `tenantId`, `ownerUid`, `createdAt`, `employeeId`, and `runId` cannot be mutated after creation.
5. **Terminal State Locking:** Once a `payrollRuns` doc reaches `status == 'locked'`, non-super-admins cannot modify it. Accepted/revoked invites cannot be re-accepted.
6. **PII Isolation:** `/users`, `/employees`, and `/salarySlips` restrict reads strictly to authorized tenant roles or the owning `userId` (`request.auth.uid`). Employees cannot list other employees' records or salary slips.
7. **Server Timestamps & Size Bounds:** `createdAt == request.time` on create, `updatedAt == request.time` on update. Every string has an explicit `.size()` cap and every document ID passes `isValidId()`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Cross-Tenant Employee Read:** Authenticated user in `tenant_a` calls `get /tenants/tenant_b/employees/emp_1`.
2. **Shadow Field Injection on Tenant Create:** Creating `/tenants/t1` with extra ghost field `{"isVerified": true, "employeeLimit": 99999}`.
3. **Self-Activate Subscription:** Tenant admin updates `/tenants/t1` setting `{"status": "active"}` from `'trial'`.
4. **Role Escalation on Profile Update:** Employee updates `/users/{uid}` with `{"role": "admin"}`.
5. **Fake Tenant Join Without Invite:** New user creates `/users/{uid}` with `{"tenantId": "existing_tenant", "role": "admin"}` without owning that tenant or having a matching invite.
6. **Unverified Admin Email Spoof:** Request with `email: "qforceindiaprivatelimited@gmail.com"` and `email_verified: false` attempts to list `/tenants`.
7. **Invoice Self-Payment:** Tenant admin updates `/tenants/t1/invoices/inv_1` setting `{"status": "paid"}`.
8. **Locked Payroll Tampering:** Accountant updates `/tenants/t1/payrollRuns/2027-01` after `status == 'locked'`.
9. **Other Employee Attendance Spoof:** Employee creates `/tenants/t1/attendance/att_1` with `{"userId": "other_uid"}`.
10. **Other Employee Salary Slip Read:** Employee calls `get /tenants/t1/salarySlips/slip_of_other_user`.
11. **ID Poisoning:** Creating `/tenants/t1/sites/<1500-char-invalid-id>` with spaces/slashes.
12. **Client Timestamp Forgery:** Creating `/tenants/t1/attendance/att_2` with `createdAt` set to a past date instead of `serverTimestamp()`.
