import { useCallback, useEffect, useState } from 'react';
import { Check, Cloud, CreditCard, Globe, ReceiptText } from 'lucide-react';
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
  formatINR,
  generateDocId,
  type BillingCycle,
  type InvoiceRecord,
  type SubscriptionPlan,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface SubscriptionBillingViewProps {
  tenant: TenantRecord;
  plans: SubscriptionPlan[];
  role: TenantRole | 'super_admin';
  onTenantUpdated: (next: TenantRecord) => void;
}

export function SubscriptionBillingView({
  tenant,
  plans,
  role,
  onTenantUpdated,
}: SubscriptionBillingViewProps) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(tenant.billingCycle);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canChangePlan = role === 'admin' || role === 'super_admin';

  const loadInvoices = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(collection(db, 'tenants', tenant.tenantId, 'invoices'), limit(30))
      );
      setInvoices(snap.docs.map((d) => d.data() as InvoiceRecord));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}/invoices`);
    }
  }, [tenant.tenantId]);

  useEffect(() => {
    if (role === 'admin' || role === 'accountant' || role === 'super_admin') {
      void loadInvoices();
    }
  }, [loadInvoices, role]);

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (!canChangePlan) return;
    setBusyPlan(plan.planId);
    setNotice(null);
    try {
      const amount = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
      const start = new Date();
      const end = new Date();
      if (billingCycle === 'annual') {
        end.setFullYear(end.getFullYear() + 1);
      } else {
        end.setMonth(end.getMonth() + 1);
      }
      const invoiceId = generateDocId('inv');

      await setDoc(doc(db, 'tenants', tenant.tenantId, 'invoices', invoiceId), {
        invoiceId,
        tenantId: tenant.tenantId,
        companyName: tenant.companyName,
        planId: plan.planId,
        billingCycle,
        amount,
        currency: 'INR',
        status: 'pending',
        periodStart: start.toISOString().slice(0, 10),
        periodEnd: end.toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'tenants', tenant.tenantId), {
        planId: plan.planId,
        billingCycle,
        updatedAt: serverTimestamp(),
      });

      onTenantUpdated({ ...tenant, planId: plan.planId, billingCycle });
      setNotice(
        `Pending invoice ${invoiceId} created for ${plan.name} (${billingCycle}). Once verified by Super Admin, your subscription is activated.`
      );
      await loadInvoices();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `tenants/${tenant.tenantId}/invoices`);
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#032162]">
            Subscription &amp; Cloud Deployment
          </h1>
          <p className="text-[13.5px] text-[#5a677e]">
            Switch between monthly and annual plans, track invoices, and review custom ERP domain steps.
          </p>
        </div>

        <div className="inline-flex border border-[#d6dce8] bg-white p-1 text-[12.5px] self-start">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3.5 py-1.5 font-semibold cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-[#032162] text-white'
                : 'text-[#5a677e]'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-3.5 py-1.5 font-semibold cursor-pointer ${
              billingCycle === 'annual'
                ? 'bg-[#032162] text-white'
                : 'text-[#5a677e]'
            }`}
          >
            Annual (2 Months Free)
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-[#128c4b]/10 border border-[#128c4b]/30 text-[#0f6b3a] text-[13px] font-medium px-4 py-3">
          {notice}
        </div>
      )}

      <div className="bg-[#021540] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f1a8b7]">
            Current Plan · {tenant.companyName}
          </p>
          <h2 className="mt-1 text-[24px] font-extrabold capitalize">
            {tenant.planId} Plan ({tenant.billingCycle})
          </h2>
          <p className="mt-1 text-[13px] text-[#c8d4ec]">
            Status: <strong className="uppercase text-white">{tenant.status}</strong> · Limit:{' '}
            {tenant.employeeLimit.toLocaleString('en-IN')} employees · Valid till{' '}
            {tenant.subscriptionEnd || '—'}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2.5 text-[12.5px] font-semibold">
          <CreditCard className="w-4 h-4 text-[#f1a8b7]" />
          <span>GST-ready INR invoicing</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const isCurrent =
            tenant.planId === plan.planId && tenant.billingCycle === billingCycle;
          const price =
            billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
          return (
            <div
              key={plan.planId}
              className={`bg-white border p-6 flex flex-col ${
                isCurrent ? 'border-[#032162] ring-1 ring-[#032162]' : 'border-[#e4e8f0]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[19px] font-extrabold text-[#032162]">
                  {plan.name}
                </h3>
                {isCurrent && (
                  <span className="text-[11px] font-bold uppercase bg-[#032162] text-white px-2 py-0.5">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[13px] text-[#5a677e]">{plan.description}</p>

              <div className="mt-5 pb-5 border-b border-[#e4e8f0]">
                <span className="text-[30px] font-extrabold text-[#0a1a3a] tabular-nums">
                  {formatINR(price)}
                </span>
                <span className="text-[13px] text-[#5a677e]">
                  /{billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>

              <ul className="mt-4 space-y-2.5 flex-1 text-[13px] text-[#35435d]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#128c4b] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {canChangePlan && (
                <button
                  type="button"
                  disabled={isCurrent || busyPlan === plan.planId}
                  onClick={() => handleSelectPlan(plan)}
                  className={`mt-6 w-full py-2.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#f4f6fa] text-[#5a677e] cursor-default'
                      : 'bg-[#96051E] hover:bg-[#700416] text-white'
                  }`}
                >
                  {busyPlan === plan.planId
                    ? 'Creating Invoice…'
                    : isCurrent
                      ? 'Active Selection'
                      : `Request ${plan.name} (${billingCycle})`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#e4e8f0] p-5">
          <h3 className="text-[16px] font-bold text-[#032162] inline-flex items-center gap-2 mb-4">
            <ReceiptText className="w-4 h-4" />
            <span>Billing &amp; Invoice History</span>
          </h3>
          {invoices.length === 0 ? (
            <p className="text-[13px] text-[#5a677e]">No invoices generated yet.</p>
          ) : (
            <div className="divide-y divide-[#e4e8f0]">
              {invoices.map((inv) => (
                <div
                  key={inv.invoiceId}
                  className="py-3 flex items-center justify-between gap-4 text-[13px]"
                >
                  <div>
                    <div className="font-bold text-[#0a1a3a]">
                      {inv.planId.toUpperCase()} · {inv.billingCycle}
                    </div>
                    <div className="text-[11.5px] text-[#5a677e]">
                      {inv.periodStart} → {inv.periodEnd}
                      {inv.paymentRef ? ` · ${inv.paymentRef}` : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-[#032162] tabular-nums">
                      {formatINR(inv.amount)}
                    </div>
                    <span
                      className={`text-[10.5px] font-bold uppercase ${
                        inv.status === 'paid' ? 'text-[#128c4b]' : 'text-[#b45309]'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#e4e8f0] p-5">
          <h3 className="text-[16px] font-bold text-[#032162] inline-flex items-center gap-2 mb-3">
            <Cloud className="w-4 h-4" />
            <span>Cloud Hosting &amp; Custom ERP Domain</span>
          </h3>
          <ol className="space-y-3 text-[13px] text-[#35435d] list-decimal list-inside">
            <li>
              Use the workspace <strong>Publish</strong> action to deploy this React + Firestore + PWA build to managed Cloud Run hosting with HTTPS.
            </li>
            <li>
              Point your custom subdomain (e.g., <code className="bg-[#f4f6fa] px-1">erp.q-force.in</code>) via CNAME/DNS mapping in your hosting dashboard.
            </li>
            <li>
              Add your live custom domain inside Firebase Authentication → Authorized Domains so Google Sign-In works seamlessly.
            </li>
            <li>
              Share <code className="bg-[#f4f6fa] px-1">https://erp.q-force.in/#/erp</code> with staff to install the Android &amp; iOS attendance app directly from their browser.
            </li>
          </ol>
          <div className="mt-4 pt-3 border-t border-[#e4e8f0] flex items-center gap-2 text-[12px] text-[#5a677e]">
            <Globe className="w-4 h-4 text-[#032162]" />
            <span>SSL/TLS encryption &amp; Firestore multi-region backup ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
