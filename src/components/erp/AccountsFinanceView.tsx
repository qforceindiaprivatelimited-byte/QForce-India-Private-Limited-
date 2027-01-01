import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Landmark,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  formatINR,
  generateDocId,
  type FinanceCategory,
  type FinanceEntryRecord,
  type PaymentMode,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface AccountsFinanceViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  currentUserId: string;
}

const CATEGORY_LABELS: Record<FinanceCategory, string> = {
  income: 'Income',
  expense: 'Expense',
  asset: 'Asset',
  liability: 'Liability',
};

export function AccountsFinanceView({
  tenant,
  role,
  currentUserId,
}: AccountsFinanceViewProps) {
  const [entries, setEntries] = useState<FinanceEntryRecord[]>([]);
  const [filterCat, setFilterCat] = useState<'all' | FinanceCategory>('all');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState<FinanceCategory>('income');
  const [accountHead, setAccountHead] = useState('Client Service Billing');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Bank');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState(25000);
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');

  const canWrite =
    role === 'admin' || role === 'accountant' || role === 'super_admin';

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'tenants', tenant.tenantId, 'financeEntries'), limit(200))
      );
      setEntries(
        snap.docs
          .map((d) => d.data() as FinanceEntryRecord)
          .sort((a, b) => b.date.localeCompare(a.date))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}/financeEntries`);
    } finally {
      setLoading(false);
    }
  }, [tenant.tenantId]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    setError(null);
    setNotice(null);
    const entryId = generateDocId('fin');
    try {
      const payload = {
        entryId,
        tenantId: tenant.tenantId,
        category,
        accountHead: accountHead.trim().slice(0, 80),
        paymentMode,
        date,
        amount: Math.round(Math.max(0, Number(amount) || 0)),
        reference: reference.trim().slice(0, 80),
        description: description.trim().slice(0, 240),
        createdByUid: currentUserId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'tenants', tenant.tenantId, 'financeEntries', entryId), payload);
      setEntries((prev) => [{ ...payload, createdAt: undefined, updatedAt: undefined }, ...prev]);
      setReference('');
      setDescription('');
      setNotice(`Recorded ${CATEGORY_LABELS[category]} entry for ${formatINR(payload.amount)}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record entry.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/financeEntries/${entryId}`
      );
    }
  };

  const handleDelete = async (entry: FinanceEntryRecord) => {
    if (!canWrite) return;
    try {
      await deleteDoc(doc(db, 'tenants', tenant.tenantId, 'financeEntries', entry.entryId));
      setEntries((prev) => prev.filter((item) => item.entryId !== entry.entryId));
      setNotice(`Removed ledger entry (${entry.accountHead}).`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `tenants/${tenant.tenantId}/financeEntries/${entry.entryId}`
      );
    }
  };

  const sumBy = (cat: FinanceCategory) =>
    entries.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0);

  const totalIncome = sumBy('income');
  const totalExpense = sumBy('expense');
  const netProfit = totalIncome - totalExpense;
  const totalAssets = sumBy('asset');
  const totalLiabilities = sumBy('liability');
  const equitySurplus = totalAssets - totalLiabilities + netProfit;

  const bankNetByMode = (['Bank', 'Cash', 'UPI', 'Cheque'] as PaymentMode[]).map((mode) => {
    const inflow = entries
      .filter((e) => e.paymentMode === mode && (e.category === 'income' || e.category === 'asset'))
      .reduce((s, e) => s + e.amount, 0);
    const outflow = entries
      .filter((e) => e.paymentMode === mode && (e.category === 'expense' || e.category === 'liability'))
      .reduce((s, e) => s + e.amount, 0);
    return { mode, inflow, outflow, net: inflow - outflow };
  });

  const filtered =
    filterCat === 'all' ? entries : entries.filter((e) => e.category === filterCat);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-extrabold text-[#032162]">
          Accounts &amp; Finance
        </h1>
        <p className="text-[13.5px] text-[#5a677e]">
          Double-view ledgers, bank &amp; cashbook balances, live Profit &amp; Loss (P&amp;L), and Balance Sheet (BS).
        </p>
      </div>

      {/* Live P&L and Balance Sheet Cards */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15.5px] font-extrabold text-[#032162] inline-flex items-center gap-2">
              {netProfit >= 0 ? (
                <TrendingUp className="w-4 h-4 text-[#128c4b]" />
              ) : (
                <TrendingDown className="w-4 h-4 text-[#96051E]" />
              )}
              <span>Profit &amp; Loss Statement (P&amp;L)</span>
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 tabular-nums">
            <div className="bg-[#128c4b]/8 rounded-lg p-3">
              <div className="text-[10.5px] font-bold uppercase text-[#0f6b3a]">Income</div>
              <div className="text-[17px] font-extrabold text-[#0f6b3a] mt-0.5">
                {formatINR(totalIncome)}
              </div>
            </div>
            <div className="bg-[#96051E]/8 rounded-lg p-3">
              <div className="text-[10.5px] font-bold uppercase text-[#700416]">Expenses</div>
              <div className="text-[17px] font-extrabold text-[#700416] mt-0.5">
                {formatINR(totalExpense)}
              </div>
            </div>
            <div className="bg-[#032162] text-white rounded-lg p-3">
              <div className="text-[10.5px] font-bold uppercase text-white/80">
                Net {netProfit >= 0 ? 'Profit' : 'Loss'}
              </div>
              <div className="text-[17px] font-extrabold mt-0.5">
                {formatINR(netProfit)}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-3">
          <h2 className="text-[15.5px] font-extrabold text-[#032162] inline-flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#032162]" />
            <span>Balance Sheet Summary (BS)</span>
          </h2>
          <div className="grid grid-cols-3 gap-3 tabular-nums">
            <div className="bg-[#f4f6fa] border border-[#e4e8f0] rounded-lg p-3">
              <div className="text-[10.5px] font-bold uppercase text-[#5a677e]">Assets</div>
              <div className="text-[17px] font-extrabold text-[#032162] mt-0.5">
                {formatINR(totalAssets)}
              </div>
            </div>
            <div className="bg-[#f4f6fa] border border-[#e4e8f0] rounded-lg p-3">
              <div className="text-[10.5px] font-bold uppercase text-[#5a677e]">Liabilities</div>
              <div className="text-[17px] font-extrabold text-[#96051E] mt-0.5">
                {formatINR(totalLiabilities)}
              </div>
            </div>
            <div className="bg-[#032162]/10 rounded-lg p-3">
              <div className="text-[10.5px] font-bold uppercase text-[#032162]">
                Equity / Surplus
              </div>
              <div className="text-[17px] font-extrabold text-[#032162] mt-0.5">
                {formatINR(equitySurplus)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bank / Cash / UPI Book */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {bankNetByMode.map((b) => (
          <div key={b.mode} className="bg-white border border-[#e4e8f0] rounded-xl p-4 tabular-nums">
            <div className="text-[11px] font-bold uppercase text-[#5a677e]">
              {b.mode} Book
            </div>
            <div
              className={`text-[20px] font-extrabold mt-1 ${
                b.net >= 0 ? 'text-[#128c4b]' : 'text-[#96051E]'
              }`}
            >
              {formatINR(b.net)}
            </div>
            <div className="text-[11px] text-[#5a677e] mt-1">
              In {formatINR(b.inflow)} · Out {formatINR(b.outflow)}
            </div>
          </div>
        ))}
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

      {/* New Ledger Entry Form */}
      {canWrite && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-4"
        >
          <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#96051E]" />
            <span>Post Ledger Entry</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Category *</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FinanceCategory)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
                <option value="asset">Asset</option>
                <option value="liability">Liability</option>
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Account Head *</span>
              <input
                required
                value={accountHead}
                onChange={(e) => setAccountHead(e.target.value)}
                placeholder="Salary Payout / Office Rent / AMC"
                maxLength={80}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Payment Mode *</span>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
              >
                <option value="Bank">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Date *</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Amount (₹) *</span>
              <input
                type="number"
                min={0}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Ref / Voucher #</span>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="UTR / Cheque #"
                maxLength={80}
                className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
              />
            </label>
            <label className="lg:col-span-2">
              <span className="text-[11.5px] font-semibold text-[#35435d]">Narration</span>
              <div className="flex gap-2 mt-1">
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional narration"
                  maxLength={240}
                  className="flex-1 border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-bold px-4 py-2 rounded-lg cursor-pointer shrink-0"
                >
                  Post Entry
                </button>
              </div>
            </label>
          </div>
        </form>
      )}

      {/* Filter & Ledger Table */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'income', 'expense', 'asset', 'liability'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterCat(c)}
            className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-bold border cursor-pointer ${
              filterCat === c
                ? 'bg-[#032162] text-white border-[#032162]'
                : 'bg-white text-[#35435d] border-[#e4e8f0] hover:bg-[#f4f6fa]'
            }`}
          >
            {c === 'all' ? `All (${entries.length})` : CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-[13.5px] text-[#5a677e]">
            Loading ledger entries…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-[13.5px] text-[#5a677e]">
            No finance entries recorded yet.
          </div>
        ) : (
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Account Head</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Mode / Ref</th>
                <th className="px-4 py-3 font-bold text-right">Amount</th>
                <th className="px-4 py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e8f0] tabular-nums">
              {filtered.map((item) => (
                <tr key={item.entryId} className="hover:bg-[#f9fafc]">
                  <td className="px-4 py-3 font-semibold text-[#0a1a3a]">{item.date}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#0a1a3a]">{item.accountHead}</div>
                    {item.description && (
                      <div className="text-[11px] text-[#5a677e]">{item.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase ${
                        item.category === 'income'
                          ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                          : item.category === 'expense'
                            ? 'bg-[#96051E]/12 text-[#700416]'
                            : item.category === 'asset'
                              ? 'bg-[#032162]/12 text-[#032162]'
                              : 'bg-[#d97706]/15 text-[#92400e]'
                      }`}
                    >
                      {item.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#35435d]">
                    <div>{item.paymentMode}</div>
                    {item.reference && (
                      <div className="text-[11px] text-[#5a677e]">{item.reference}</div>
                    )}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-extrabold ${
                      item.category === 'income' || item.category === 'asset'
                        ? 'text-[#128c4b]'
                        : 'text-[#96051E]'
                    }`}
                  >
                    {formatINR(item.amount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canWrite ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        aria-label={`Delete ${item.accountHead}`}
                        className="p-1.5 text-[#5a677e] hover:text-[#96051E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
