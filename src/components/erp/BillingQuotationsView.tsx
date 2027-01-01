import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileText,
  Plus,
  Printer,
  Repeat,
  Trash2,
  X,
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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { COMPANY_INFO } from '../../data/siteData';
import {
  AUTHORISED_SEAL_IMAGE,
  formatINR,
  generateDocId,
  type BillingDocRecord,
  type BillingDocStatus,
  type BillingDocType,
  type SiteRecord,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface BillingQuotationsViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  currentUserId: string;
}

const DOC_TYPE_LABELS: Record<BillingDocType, string> = {
  quotation: 'Quotation',
  invoice: 'Tax Invoice',
  credit_note: 'Credit Note',
  debit_note: 'Debit Note',
};

const DOC_TYPE_PREFIX: Record<BillingDocType, string> = {
  quotation: 'QTN',
  invoice: 'INV',
  credit_note: 'CN',
  debit_note: 'DN',
};

export function BillingQuotationsView({
  tenant,
  role,
  currentUserId,
}: BillingQuotationsViewProps) {
  const [docs, setDocs] = useState<BillingDocRecord[]>([]);
  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [filterType, setFilterType] = useState<'all' | BillingDocType>('all');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<BillingDocRecord | null>(null);

  // Create form state
  const [type, setType] = useState<BillingDocType>('quotation');
  const [clientName, setClientName] = useState('');
  const [clientGstin, setClientGstin] = useState('');
  const [siteName, setSiteName] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [subtotal, setSubtotal] = useState(50000);
  const [gstRate, setGstRate] = useState(18);
  const [recurring, setRecurring] = useState(false);
  const [notes, setNotes] = useState('Payment due within 15 days of invoice date.');

  const canWrite =
    role === 'admin' || role === 'accountant' || role === 'super_admin';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [docSnap, siteSnap] = await Promise.all([
        getDocs(query(collection(db, 'tenants', tenant.tenantId, 'billingDocs'), limit(150))),
        getDocs(query(collection(db, 'tenants', tenant.tenantId, 'sites'), limit(50))),
      ]);
      setDocs(
        docSnap.docs
          .map((d) => d.data() as BillingDocRecord)
          .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      );
      setSites(siteSnap.docs.map((d) => d.data() as SiteRecord));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}/billingDocs`);
    } finally {
      setLoading(false);
    }
  }, [tenant.tenantId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const gstAmount = Math.round((Math.max(0, subtotal) * gstRate) / 100);
  const totalAmount = Math.max(0, subtotal) + gstAmount;

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    setError(null);
    setNotice(null);

    const docId = generateDocId('bdoc');
    const year = issueDate.slice(0, 4) || String(new Date().getFullYear());
    const seq = String(docs.length + 1).padStart(4, '0');
    const docNumber = `QF-${DOC_TYPE_PREFIX[type]}-${year}-${seq}`;

    try {
      const payload = {
        docId,
        tenantId: tenant.tenantId,
        type,
        docNumber,
        clientName: clientName.trim().slice(0, 120),
        clientGstin: clientGstin.trim().toUpperCase().slice(0, 24),
        siteName: siteName.trim().slice(0, 120),
        issueDate,
        dueDate: dueDate || '',
        subtotal: Math.round(Math.max(0, Number(subtotal) || 0)),
        gstRate: Math.max(0, Math.min(28, Number(gstRate) || 0)),
        gstAmount,
        totalAmount,
        recurring,
        status: 'draft' as BillingDocStatus,
        notes: notes.trim().slice(0, 300),
        createdByUid: currentUserId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'tenants', tenant.tenantId, 'billingDocs', docId), payload);
      const saved: BillingDocRecord = {
        ...payload,
        createdAt: undefined,
        updatedAt: undefined,
      };
      setDocs((prev) => [saved, ...prev]);
      setClientName('');
      setClientGstin('');
      setSiteName('');
      setRecurring(false);
      setNotice(`${DOC_TYPE_LABELS[type]} ${docNumber} created (${formatINR(totalAmount)} incl. GST).`);
      setPreviewDoc(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create document.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/billingDocs/${docId}`
      );
    }
  };

  const handleStatusChange = async (record: BillingDocRecord, nextStatus: BillingDocStatus) => {
    if (!canWrite) return;
    try {
      await updateDoc(doc(db, 'tenants', tenant.tenantId, 'billingDocs', record.docId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setDocs((prev) =>
        prev.map((d) => (d.docId === record.docId ? { ...d, status: nextStatus } : d))
      );
      setNotice(`${record.docNumber} marked as ${nextStatus.toUpperCase()}.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${tenant.tenantId}/billingDocs/${record.docId}`
      );
    }
  };

  const handleDelete = async (record: BillingDocRecord) => {
    if (!canWrite) return;
    try {
      await deleteDoc(doc(db, 'tenants', tenant.tenantId, 'billingDocs', record.docId));
      setDocs((prev) => prev.filter((d) => d.docId !== record.docId));
      setNotice(`Deleted ${record.docNumber}.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `tenants/${tenant.tenantId}/billingDocs/${record.docId}`
      );
    }
  };

  const filtered = filterType === 'all' ? docs : docs.filter((d) => d.type === filterType);
  const invoicedTotal = docs
    .filter((d) => d.type === 'invoice')
    .reduce((sum, d) => sum + d.totalAmount, 0);
  const collectedTotal = docs
    .filter((d) => d.type === 'invoice' && d.status === 'paid')
    .reduce((sum, d) => sum + d.totalAmount, 0);
  const quotationTotal = docs
    .filter((d) => d.type === 'quotation')
    .reduce((sum, d) => sum + d.totalAmount, 0);
  const recurringCount = docs.filter((d) => d.recurring).length;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-[24px] font-extrabold text-[#032162]">
          Billing &amp; Quotations
        </h1>
        <p className="text-[13.5px] text-[#5a677e]">
          Generate GST quotations, tax invoices, credit/debit notes, recurring billing entries, and printable PDF documents.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Total Invoiced</div>
          <div className="text-[22px] font-extrabold text-[#032162] mt-1 tabular-nums">
            {formatINR(invoicedTotal)}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Collected (Paid)</div>
          <div className="text-[22px] font-extrabold text-[#128c4b] mt-1 tabular-nums">
            {formatINR(collectedTotal)}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Quotations Value</div>
          <div className="text-[22px] font-extrabold text-[#032162] mt-1 tabular-nums">
            {formatINR(quotationTotal)}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Recurring Profiles</div>
          <div className="text-[22px] font-extrabold text-[#032162] mt-1 tabular-nums">
            {recurringCount}
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-[#128c4b]/10 border border-[#128c4b]/30 text-[#0f6b3a] text-[13px] px-4 py-2.5 rounded-lg flex items-center gap-2 print:hidden">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-4 py-2.5 rounded-lg print:hidden">
          {error}
        </div>
      )}

      {/* Creation Form */}
      {canWrite && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-4 print:hidden"
        >
          <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#96051E]" />
            <span>Create GST Document</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Document Type *</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as BillingDocType)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
              >
                <option value="quotation">GST Quotation</option>
                <option value="invoice">Tax Invoice</option>
                <option value="credit_note">Credit Note</option>
                <option value="debit_note">Debit Note</option>
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Client / Company *</span>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Prestige Tech Park"
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Client GSTIN</span>
              <input
                value={clientGstin}
                onChange={(e) => setClientGstin(e.target.value.toUpperCase())}
                placeholder="29ABCDE1234F1Z5"
                maxLength={24}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] uppercase"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Site Reference</span>
              <input
                list="billing-sites-list"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Select or type site"
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
              <datalist id="billing-sites-list">
                {sites.map((s) => (
                  <option key={s.siteId} value={s.name} />
                ))}
              </datalist>
            </label>

            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Issue Date *</span>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Due / Valid Until</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Taxable Subtotal (₹) *</span>
              <input
                type="number"
                min={0}
                required
                value={subtotal}
                onChange={(e) => setSubtotal(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">GST Rate (%)</span>
              <select
                value={gstRate}
                onChange={(e) => setGstRate(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
              >
                <option value={0}>0% (Exempt)</option>
                <option value={5}>5% (CGST 2.5% + SGST 2.5%)</option>
                <option value={12}>12% (CGST 6% + SGST 6%)</option>
                <option value={18}>18% (CGST 9% + SGST 9%)</option>
              </select>
            </label>
          </div>

          <div className="grid lg:grid-cols-12 gap-3 items-center pt-1">
            <label className="lg:col-span-6">
              <span className="text-[11.5px] font-semibold text-[#35435d]">Scope / Terms Note</span>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={300}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label className="lg:col-span-3 inline-flex items-center gap-2 pt-4 text-[13px] font-semibold text-[#35435d] cursor-pointer">
              <input
                type="checkbox"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
              />
              <Repeat className="w-3.5 h-3.5 text-[#032162]" />
              <span>Recurring Monthly</span>
            </label>
            <div className="lg:col-span-3 text-right">
              <div className="text-[11px] text-[#5a677e]">
                CGST {formatINR(gstAmount / 2)} + SGST {formatINR(gstAmount / 2)}
              </div>
              <div className="text-[17px] font-extrabold text-[#128c4b] tabular-nums">
                Total: {formatINR(totalAmount)}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-[#96051E] hover:bg-[#96051E] text-white text-[13.5px] font-bold px-5 py-2.5 rounded-lg cursor-pointer"
            >
              Generate &amp; Preview PDF
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {(['all', 'quotation', 'invoice', 'credit_note', 'debit_note'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-bold border cursor-pointer ${
              filterType === t
                ? 'bg-[#032162] text-white border-[#032162]'
                : 'bg-white text-[#35435d] border-[#e4e8f0] hover:bg-[#f4f6fa]'
            }`}
          >
            {t === 'all' ? `All (${docs.length})` : DOC_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Documents Table */}
      <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-x-auto print:hidden">
        {loading ? (
          <div className="p-8 text-center text-[13.5px] text-[#5a677e]">
            Loading billing documents…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-[13.5px] text-[#5a677e]">
            No billing documents yet. Create a GST quotation or invoice above.
          </div>
        ) : (
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3 font-bold">Doc #</th>
                <th className="px-4 py-3 font-bold">Client / Site</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Subtotal / GST</th>
                <th className="px-4 py-3 font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e8f0] tabular-nums">
              {filtered.map((d) => (
                <tr key={d.docId} className="hover:bg-[#f9fafc]">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#032162] inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{d.docNumber}</span>
                    </div>
                    <div className="text-[11px] text-[#5a677e] flex items-center gap-1.5">
                      <span>{DOC_TYPE_LABELS[d.type]}</span>
                      {d.recurring && (
                        <span className="inline-flex items-center gap-0.5 text-[#032162] font-bold">
                          <Repeat className="w-3 h-3" /> Monthly
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#0a1a3a]">{d.clientName}</div>
                    <div className="text-[11px] text-[#5a677e]">
                      {d.siteName || '—'} {d.clientGstin ? `· GSTIN: ${d.clientGstin}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#35435d]">
                    <div>{d.issueDate}</div>
                    {d.dueDate && <div className="text-[11px] text-[#5a677e]">Due {d.dueDate}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div>{formatINR(d.subtotal)}</div>
                    <div className="text-[11px] text-[#5a677e]">
                      +{d.gstRate}% ({formatINR(d.gstAmount)})
                    </div>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-[#128c4b]">
                    {formatINR(d.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    {canWrite ? (
                      <select
                        value={d.status}
                        onChange={(e) =>
                          void handleStatusChange(d, e.target.value as BillingDocStatus)
                        }
                        className="border border-[#d6dce8] rounded-md px-2 py-1 text-[11px] font-bold uppercase bg-white"
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Sent</option>
                        <option value="paid">Paid</option>
                        <option value="overdue">Overdue</option>
                      </select>
                    ) : (
                      <span className="text-[11px] font-bold uppercase text-[#032162]">
                        {d.status}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(d)}
                      className="inline-flex items-center gap-1 bg-[#032162] hover:bg-[#021540] text-white text-[11.5px] font-semibold px-2.5 py-1.5 rounded-md cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> PDF
                    </button>
                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(d)}
                        aria-label={`Delete ${d.docNumber}`}
                        className="p-1.5 text-[#5a677e] hover:text-[#96051E] cursor-pointer align-middle"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Printable GST Document Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-[#021540]/75 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="bg-white w-full max-w-2xl rounded-xl p-6 md:p-8 shadow-2xl max-h-[92vh] overflow-y-auto print:shadow-none print:max-h-none">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#032162] pb-4">
              <div>
                <img
                  src={COMPANY_INFO.logo}
                  alt={tenant.companyName}
                  className="h-10 object-contain mb-2"
                />
                <h2 className="text-[18px] font-extrabold text-[#032162]">
                  {tenant.companyName}
                </h2>
                <p className="text-[11.5px] text-[#5a677e]">
                  {tenant.address || `${tenant.city}, ${tenant.state}`}
                  {tenant.gstNumber ? ` · GSTIN: ${tenant.gstNumber}` : ''}
                </p>
              </div>
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1 text-[#5a677e] hover:text-[#0a1a3a] mb-2 print:hidden cursor-pointer"
                  aria-label="Close document preview"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="text-[14px] font-extrabold uppercase text-[#96051E]">
                  {DOC_TYPE_LABELS[previewDoc.type]}
                </div>
                <div className="text-[12.5px] font-bold text-[#032162] tabular-nums">
                  {previewDoc.docNumber}
                </div>
                <div className="text-[11.5px] text-[#5a677e]">
                  Date: {previewDoc.issueDate}
                </div>
              </div>
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-4 text-[12.5px] bg-[#f4f6fa] p-4 rounded-lg">
              <div>
                <div className="text-[10.5px] font-bold uppercase text-[#5a677e]">Bill To</div>
                <div className="font-extrabold text-[#0a1a3a] text-[14px] mt-0.5">
                  {previewDoc.clientName}
                </div>
                {previewDoc.clientGstin && (
                  <div className="text-[#35435d]">GSTIN: {previewDoc.clientGstin}</div>
                )}
                {previewDoc.siteName && (
                  <div className="text-[#5a677e]">Site: {previewDoc.siteName}</div>
                )}
              </div>
              <div className="sm:text-right">
                <div className="text-[10.5px] font-bold uppercase text-[#5a677e]">Status</div>
                <div className="font-extrabold uppercase text-[#032162] mt-0.5">
                  {previewDoc.status} {previewDoc.recurring ? '· Recurring Monthly' : ''}
                </div>
                {previewDoc.dueDate && (
                  <div className="text-[#5a677e]">Due Date: {previewDoc.dueDate}</div>
                )}
              </div>
            </div>

            <table className="w-full mt-5 border border-[#e4e8f0] text-[13px] tabular-nums">
              <thead className="bg-[#032162] text-white text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-2.5 text-left">Description</th>
                  <th className="px-4 py-2.5 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e8f0]">
                <tr>
                  <td className="px-4 py-3">
                    Security &amp; Integrated Facility Management Services
                    {previewDoc.siteName ? ` — ${previewDoc.siteName}` : ''}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatINR(previewDoc.subtotal)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#5a677e]">
                    CGST ({previewDoc.gstRate / 2}%)
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {formatINR(previewDoc.gstAmount / 2)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#5a677e]">
                    SGST ({previewDoc.gstRate / 2}%)
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {formatINR(previewDoc.gstAmount / 2)}
                  </td>
                </tr>
                <tr className="bg-[#f4f6fa] font-extrabold text-[#032162] text-[15px]">
                  <td className="px-4 py-3">Grand Total</td>
                  <td className="px-4 py-3 text-right">
                    {formatINR(previewDoc.totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="text-[11.5px] text-[#5a677e] max-w-sm">
                <strong>Terms &amp; Notes:</strong> {previewDoc.notes || 'Standard commercial terms apply.'}
              </p>
              <div className="text-center shrink-0">
                <img
                  src={AUTHORISED_SEAL_IMAGE}
                  alt="Authorised Company Seal and Signature"
                  className="h-20 w-20 object-contain mx-auto"
                />
                <div className="text-[11px] font-bold text-[#032162] mt-1">
                  Authorised Signatory
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="border border-[#d6dce8] px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 bg-[#032162] hover:bg-[#021540] text-white px-4 py-2 rounded-lg text-[13px] font-bold cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
