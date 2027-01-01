import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  DEFAULT_PLANS,
  formatINR,
  type InvoiceRecord,
  type SubscriptionPlan,
  type TenantRecord,
  type TenantStatus,
} from '../../types/erp';

interface SuperAdminPanelProps {
  onSelectTenantWorkspace?: (tenant: TenantRecord) => void;
}

export function SuperAdminPanel({ onSelectTenantWorkspace }: SuperAdminPanelProps) {
  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(DEFAULT_PLANS);
  const [invoicesByTenant, setInvoicesByTenant] = useState<Record<string, InvoiceRecord[]>>({});
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const tenantSnap = await getDocs(query(collection(db, 'tenants'), limit(100)));
      const loadedTenants = tenantSnap.docs.map((d) => d.data() as TenantRecord);
      setTenants(loadedTenants);

      const planSnap = await getDocs(query(collection(db, 'plans'), limit(10)));
      if (!planSnap.empty) {
        setPlans(
          planSnap.docs
            .map((d) => d.data() as SubscriptionPlan)
            .sort((a, b) => a.monthlyPrice - b.monthlyPrice)
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'tenants');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const loadInvoicesForTenant = async (tenantId: string) => {
    setSelectedTenantId(tenantId);
    try {
      const snap = await getDocs(
        query(collection(db, 'tenants', tenantId, 'invoices'), limit(30))
      );
      setInvoicesByTenant((prev) => ({
        ...prev,
        [tenantId]: snap.docs.map((d) => d.data() as InvoiceRecord),
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenantId}/invoices`);
    }
  };

  const handleStatusChange = async (tenant: TenantRecord, nextStatus: TenantStatus) => {
    setBusyId(tenant.tenantId);
    try {
      await updateDoc(doc(db, 'tenants', tenant.tenantId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setTenants((prev) =>
        prev.map((t) =>
          t.tenantId === tenant.tenantId ? { ...t, status: nextStatus } : t
        )
      );
      setNotice(`${tenant.companyName} updated to ${nextStatus.toUpperCase()}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tenants/${tenant.tenantId}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkInvoicePaid = async (inv: InvoiceRecord) => {
    setBusyId(inv.invoiceId);
    try {
      const payRef = `TXN_${Date.now().toString(36).toUpperCase()}`;
      await updateDoc(doc(db, 'tenants', inv.tenantId, 'invoices', inv.invoiceId), {
        status: 'paid',
        paymentRef: payRef,
        updatedAt: serverTimestamp(),
      });
      // Activate tenant subscription until invoice periodEnd
      await updateDoc(doc(db, 'tenants', inv.tenantId), {
        status: 'active',
        planId: inv.planId,
        billingCycle: inv.billingCycle,
        subscriptionEnd: inv.periodEnd,
        updatedAt: serverTimestamp(),
      });
      setInvoicesByTenant((prev) => ({
        ...prev,
        [inv.tenantId]: (prev[inv.tenantId] || []).map((item) =>
          item.invoiceId === inv.invoiceId
            ? { ...item, status: 'paid', paymentRef: payRef }
            : item
        ),
      }));
      setTenants((prev) =>
        prev.map((t) =>
          t.tenantId === inv.tenantId
            ? {
                ...t,
                status: 'active',
                planId: inv.planId,
                billingCycle: inv.billingCycle,
                subscriptionEnd: inv.periodEnd,
              }
            : t
        )
      );
      setNotice(`Invoice ${inv.invoiceId} marked Paid & tenant activated.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${inv.tenantId}/invoices/${inv.invoiceId}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishDefaultPlans = async () => {
    setBusyId('plans_seed');
    try {
      for (const plan of DEFAULT_PLANS) {
        await setDoc(doc(db, 'plans', plan.planId), {
          ...plan,
          updatedAt: serverTimestamp(),
        });
      }
      setPlans(DEFAULT_PLANS);
      setNotice('Global subscription plan catalog synced to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'plans');
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = tenants.filter((t) => t.status === 'active').length;
  const trialCount = tenants.filter((t) => t.status === 'trial').length;
  const estimatedMRR = tenants
    .filter((t) => t.status === 'active')
    .reduce((sum, t) => {
      const plan = plans.find((p) => p.planId === t.planId) || DEFAULT_PLANS[0];
      return (
        sum +
        (t.billingCycle === 'annual'
          ? Math.round(plan.annualPrice / 12)
          : plan.monthlyPrice)
      );
    }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#96051E]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Super Admin</span>
          </div>
          <h1 className="mt-1 text-[24px] font-extrabold text-[#032162]">
            Registered Companies &amp; SaaS Control
          </h1>
          <p className="text-[13.5px] text-[#5a677e]">
            Approve trials, suspend or activate subscriptions, mark invoices paid, and govern pricing plans.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busyId === 'plans_seed'}
            onClick={handlePublishDefaultPlans}
            className="inline-flex items-center gap-1.5 border border-[#032162]/25 bg-white hover:bg-[#f4f6fa] text-[#032162] text-[12.5px] font-semibold px-3.5 py-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sync Plan Catalog</span>
          </button>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[12.5px] font-semibold px-3.5 py-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-[#128c4b]/10 border border-[#128c4b]/30 text-[#0f6b3a] text-[13px] font-medium px-4 py-2.5 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e4e8f0] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5a677e]">
            Total Companies
          </p>
          <p className="mt-2 text-[28px] font-extrabold text-[#032162] tabular-nums">
            {tenants.length}
          </p>
        </div>
        <div className="bg-white border border-[#e4e8f0] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5a677e]">
            Active Subscriptions
          </p>
          <p className="mt-2 text-[28px] font-extrabold text-[#128c4b] tabular-nums">
            {activeCount}
          </p>
        </div>
        <div className="bg-white border border-[#e4e8f0] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5a677e]">
            On Trial
          </p>
          <p className="mt-2 text-[28px] font-extrabold text-[#b45309] tabular-nums">
            {trialCount}
          </p>
        </div>
        <div className="bg-white border border-[#e4e8f0] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5a677e]">
            Estimated MRR
          </p>
          <p className="mt-2 text-[28px] font-extrabold text-[#032162] tabular-nums">
            {formatINR(estimatedMRR)}
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#e4e8f0]">
        <div className="px-5 py-4 border-b border-[#e4e8f0] flex items-center justify-between gap-4">
          <h2 className="text-[16px] font-bold text-[#032162] inline-flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            <span>Tenant Directory</span>
          </h2>
          <span className="text-[12px] text-[#5a677e]">
            Strict Firestore separation enabled
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-[14px] text-[#5a677e]">
            Loading registered companies…
          </div>
        ) : tenants.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-[15px] font-semibold text-[#0a1a3a]">
              No companies registered yet
            </p>
            <p className="text-[13px] text-[#5a677e] mt-1">
              When Q-Force or external security companies complete registration, they will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#f4f6fa] text-[#5a677e] text-[11px] uppercase tracking-[0.08em]">
                <tr>
                  <th className="px-5 py-3 font-bold">Company</th>
                  <th className="px-4 py-3 font-bold">City / State</th>
                  <th className="px-4 py-3 font-bold">Plan</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Renewal / End</th>
                  <th className="px-5 py-3 font-bold text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e8f0]">
                {tenants.map((t) => (
                  <tr key={t.tenantId} className="hover:bg-[#f9fafc]">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#0a1a3a]">{t.companyName}</div>
                      <div className="text-[11.5px] text-[#5a677e]">{t.ownerEmail}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[#35435d]">
                      {t.city}, {t.state}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#032162] uppercase text-[12px]">
                        {t.planId}
                      </div>
                      <div className="text-[11px] text-[#5a677e] capitalize">
                        {t.billingCycle} · max {t.employeeLimit} staff
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                          t.status === 'active'
                            ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                            : t.status === 'trial'
                              ? 'bg-[#d97706]/12 text-[#92400e]'
                              : 'bg-[#96051E]/12 text-[#700416]'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#35435d] tabular-nums">
                      {t.subscriptionEnd || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => loadInvoicesForTenant(t.tenantId)}
                        className="inline-flex items-center gap-1 border border-[#d6dce8] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0a1a3a] hover:bg-[#f4f6fa] cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Invoices</span>
                      </button>
                      {t.status !== 'active' ? (
                        <button
                          type="button"
                          disabled={busyId === t.tenantId}
                          onClick={() => handleStatusChange(t, 'active')}
                          className="inline-flex items-center gap-1 bg-[#128c4b] hover:bg-[#0f743e] text-white px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Activate</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === t.tenantId}
                          onClick={() => handleStatusChange(t, 'suspended')}
                          className="inline-flex items-center gap-1 bg-[#96051E] hover:bg-[#700416] text-white px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>Suspend</span>
                        </button>
                      )}
                      {onSelectTenantWorkspace && (
                        <button
                          type="button"
                          onClick={() => onSelectTenantWorkspace(t)}
                          className="inline-flex items-center gap-1 bg-[#032162] hover:bg-[#021540] text-white px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer"
                        >
                          <span>Open</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedTenantId && (
        <div className="bg-white border border-[#e4e8f0] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-bold text-[#032162]">
              Subscription Invoices —{' '}
              {tenants.find((t) => t.tenantId === selectedTenantId)?.companyName}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedTenantId(null)}
              className="text-[12px] font-semibold text-[#5a677e] hover:text-[#0a1a3a] cursor-pointer"
            >
              Close
            </button>
          </div>
          {(invoicesByTenant[selectedTenantId] || []).length === 0 ? (
            <p className="text-[13px] text-[#5a677e]">
              No invoices recorded for this company yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {(invoicesByTenant[selectedTenantId] || []).map((inv) => (
                <div
                  key={inv.invoiceId}
                  className="border border-[#e4e8f0] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-[13.5px] text-[#0a1a3a]">
                      {inv.planId.toUpperCase()} ({inv.billingCycle}) — {formatINR(inv.amount)}
                    </div>
                    <div className="text-[12px] text-[#5a677e]">
                      {inv.invoiceId} · {inv.periodStart} to {inv.periodEnd}
                      {inv.paymentRef ? ` · Ref: ${inv.paymentRef}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold uppercase ${
                        inv.status === 'paid'
                          ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                          : 'bg-[#d97706]/12 text-[#92400e]'
                      }`}
                    >
                      {inv.status}
                    </span>
                    {inv.status !== 'paid' && (
                      <button
                        type="button"
                        disabled={busyId === inv.invoiceId}
                        onClick={() => handleMarkInvoicePaid(inv)}
                        className="bg-[#128c4b] hover:bg-[#0f743e] text-white text-[12px] font-semibold px-3 py-1.5 cursor-pointer"
                      >
                        Mark Paid &amp; Activate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-[#e4e8f0] p-5">
        <h2 className="text-[16px] font-bold text-[#032162] mb-4">
          Active SaaS Plan Catalog
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {plans.map((p) => (
            <div key={p.planId} className="border border-[#e4e8f0] p-4">
              <div className="font-extrabold text-[16px] text-[#032162]">{p.name}</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-[22px] font-extrabold text-[#0a1a3a] tabular-nums">
                  {formatINR(p.monthlyPrice)}
                </span>
                <span className="text-[12px] text-[#5a677e]">/month</span>
              </div>
              <p className="text-[12px] text-[#128c4b] font-semibold mt-0.5">
                {formatINR(p.annualPrice)} /year
              </p>
              <p className="mt-2 text-[12px] text-[#5a677e]">
                Limit: {p.employeeLimit.toLocaleString('en-IN')} employees · {p.siteLimit} sites
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
