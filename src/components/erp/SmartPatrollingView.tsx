import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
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
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  generateDocId,
  type PatrolCheckpointRecord,
  type PatrolScanRecord,
  type SiteRecord,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface SmartPatrollingViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  currentUserId: string;
  displayName: string;
}

/** Deterministic SVG QR-style matrix generated from a checkpoint code string. */
function CheckpointQrSvg({ value, size = 112 }: { value: string; size?: number }) {
  const n = 21;
  let seed = 0;
  for (let i = 0; i < value.length; i++) {
    seed = (seed * 31 + value.charCodeAt(i)) >>> 0;
  }
  const cells: { x: number; y: number }[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (isFinder(r, c)) {
        const lr = r >= n - 7 ? r - (n - 7) : r;
        const lc = c >= n - 7 ? c - (n - 7) : c;
        const on =
          lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        if (on) cells.push({ x: c, y: r });
      } else {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        if ((seed & 0xff) > 125) cells.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${n} ${n}`}
      className="bg-white p-1.5 border border-[#e4e8f0] rounded-lg"
      role="img"
      aria-label={`QR checkpoint code ${value}`}
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={1}
          height={1}
          fill="#021540"
        />
      ))}
    </svg>
  );
}

export function SmartPatrollingView({
  tenant,
  role,
  currentUserId,
  displayName,
}: SmartPatrollingViewProps) {
  const [checkpoints, setCheckpoints] = useState<PatrolCheckpointRecord[]>([]);
  const [scans, setScans] = useState<PatrolScanRecord[]>([]);
  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stickerCheckpoint, setStickerCheckpoint] = useState<PatrolCheckpointRecord | null>(null);
  const [alertDraft, setAlertDraft] = useState<{ cpId: string; note: string } | null>(null);

  // Add checkpoint form
  const [label, setLabel] = useState('');
  const [zone, setZone] = useState('');
  const [siteId, setSiteId] = useState('');

  const canManage =
    role === 'admin' || role === 'hr' || role === 'supervisor' || role === 'super_admin';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cpSnap, siteSnap, scanSnap] = await Promise.all([
        getDocs(
          query(collection(db, 'tenants', tenant.tenantId, 'patrolCheckpoints'), limit(100))
        ),
        getDocs(query(collection(db, 'tenants', tenant.tenantId, 'sites'), limit(50))),
        getDocs(
          role === 'employee'
            ? query(
                collection(db, 'tenants', tenant.tenantId, 'patrolScans'),
                where('guardUid', '==', currentUserId),
                limit(60)
              )
            : query(collection(db, 'tenants', tenant.tenantId, 'patrolScans'), limit(100))
        ),
      ]);
      setCheckpoints(cpSnap.docs.map((d) => d.data() as PatrolCheckpointRecord));
      const loadedSites = siteSnap.docs.map((d) => d.data() as SiteRecord);
      setSites(loadedSites);
      if (!siteId && loadedSites.length > 0) setSiteId(loadedSites[0].siteId);
      setScans(
        scanSnap.docs
          .map((d) => d.data() as PatrolScanRecord)
          .sort((a, b) => `${b.date} ${b.scanTime}`.localeCompare(`${a.date} ${a.scanTime}`))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}/patrolCheckpoints`);
    } finally {
      setLoading(false);
    }
  }, [currentUserId, role, siteId, tenant.tenantId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAddCheckpoint = async (e: FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setError(null);
    setNotice(null);
    const checkpointId = generateDocId('cp');
    const site = sites.find((s) => s.siteId === siteId);
    const qrCodeValue = `QF-QR-${checkpointId.slice(-8).toUpperCase()}`;

    try {
      const payload = {
        checkpointId,
        tenantId: tenant.tenantId,
        siteId: site?.siteId || '',
        siteName: site?.name || 'General Site',
        label: label.trim().slice(0, 100),
        zone: zone.trim().slice(0, 80),
        qrCodeValue,
        status: 'active' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(
        doc(db, 'tenants', tenant.tenantId, 'patrolCheckpoints', checkpointId),
        payload
      );
      setCheckpoints((prev) => [{ ...payload, createdAt: undefined, updatedAt: undefined }, ...prev]);
      setLabel('');
      setZone('');
      setNotice(`QR Checkpoint "${payload.label}" created (${qrCodeValue}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create checkpoint.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/patrolCheckpoints/${checkpointId}`
      );
    }
  };

  const handleScan = async (
    cp: PatrolCheckpointRecord,
    status: 'ok' | 'alert',
    alertNote?: string
  ) => {
    setError(null);
    setNotice(null);
    const scanId = generateDocId('scn');
    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const scanTime = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const lastScannedAt = `${date} ${scanTime}`;

    try {
      const scanPayload = {
        scanId,
        tenantId: tenant.tenantId,
        checkpointId: cp.checkpointId,
        checkpointLabel: cp.label.slice(0, 100),
        siteName: (cp.siteName || 'General Site').slice(0, 120),
        guardUid: currentUserId,
        guardName: displayName.slice(0, 100),
        date,
        scanTime,
        status,
        alertNote: (alertNote || '').trim().slice(0, 240),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'tenants', tenant.tenantId, 'patrolScans', scanId), scanPayload);
      await updateDoc(
        doc(db, 'tenants', tenant.tenantId, 'patrolCheckpoints', cp.checkpointId),
        {
          lastScannedAt,
          updatedAt: serverTimestamp(),
        }
      );
      setScans((prev) => [{ ...scanPayload, createdAt: undefined, updatedAt: undefined }, ...prev]);
      setCheckpoints((prev) =>
        prev.map((item) =>
          item.checkpointId === cp.checkpointId ? { ...item, lastScannedAt } : item
        )
      );
      setAlertDraft(null);
      setNotice(
        status === 'alert'
          ? `Incident alert raised at ${cp.label}.`
          : `QR checkpoint "${cp.label}" verified at ${scanTime}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan recording failed.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/patrolScans/${scanId}`
      );
    }
  };

  const handleResolveAlert = async (scan: PatrolScanRecord) => {
    if (!canManage) return;
    try {
      await updateDoc(doc(db, 'tenants', tenant.tenantId, 'patrolScans', scan.scanId), {
        status: 'ok',
        alertNote: `${scan.alertNote ? `${scan.alertNote} ` : ''}[Resolved]`.slice(0, 240),
        updatedAt: serverTimestamp(),
      });
      setScans((prev) =>
        prev.map((s) =>
          s.scanId === scan.scanId
            ? {
                ...s,
                status: 'ok',
                alertNote: `${s.alertNote ? `${s.alertNote} ` : ''}[Resolved]`,
              }
            : s
        )
      );
      setNotice(`Alert at ${scan.checkpointLabel} marked resolved.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${tenant.tenantId}/patrolScans/${scan.scanId}`
      );
    }
  };

  const handleDeleteCheckpoint = async (cp: PatrolCheckpointRecord) => {
    try {
      await deleteDoc(doc(db, 'tenants', tenant.tenantId, 'patrolCheckpoints', cp.checkpointId));
      setCheckpoints((prev) => prev.filter((item) => item.checkpointId !== cp.checkpointId));
      setNotice(`Deleted checkpoint "${cp.label}".`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `tenants/${tenant.tenantId}/patrolCheckpoints/${cp.checkpointId}`
      );
    }
  };

  const alertCount = scans.filter((s) => s.status === 'alert').length;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-[24px] font-extrabold text-[#032162]">
          Smart Patrolling
        </h1>
        <p className="text-[13.5px] text-[#5a677e]">
          Generate printable QR patrol checkpoints, log guard scans, and manage live incident alerts across sites.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 print:hidden">
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">QR Checkpoints</div>
          <div className="text-[24px] font-extrabold text-[#032162] mt-1 tabular-nums">
            {checkpoints.length}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Recorded Scans</div>
          <div className="text-[24px] font-extrabold text-[#128c4b] mt-1 tabular-nums">
            {scans.length}
          </div>
        </div>
        <div className="bg-white border border-[#e4e8f0] rounded-xl p-4 col-span-2 lg:col-span-1">
          <div className="text-[11px] font-bold uppercase text-[#5a677e]">Open Alerts</div>
          <div className="text-[24px] font-extrabold text-[#96051E] mt-1 tabular-nums">
            {alertCount}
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

      {/* Create QR Checkpoint */}
      {canManage && (
        <form
          onSubmit={handleAddCheckpoint}
          className="bg-white border border-[#e4e8f0] rounded-xl p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end print:hidden"
        >
          <label>
            <span className="text-[11.5px] font-semibold text-[#35435d]">
              Checkpoint Label *
            </span>
            <input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Main Gate / Basement B2"
              maxLength={100}
              className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
            />
          </label>
          <label>
            <span className="text-[11.5px] font-semibold text-[#35435d]">Zone / Tower</span>
            <input
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              placeholder="North Perimeter"
              maxLength={80}
              className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px]"
            />
          </label>
          <label>
            <span className="text-[11.5px] font-semibold text-[#35435d]">Assigned Site</span>
            <select
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              className="mt-1 w-full border border-[#d6dce8] rounded-lg px-3 py-2 text-[13px] bg-white"
            >
              {sites.length === 0 && <option value="">General Site</option>}
              {sites.map((s) => (
                <option key={s.siteId} value={s.siteId}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-bold px-4 py-2 rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create QR Point
          </button>
        </form>
      )}

      {/* Checkpoints Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 print:hidden">
        {loading ? (
          <div className="md:col-span-2 xl:col-span-3 bg-white border border-[#e4e8f0] rounded-xl p-8 text-center text-[13.5px] text-[#5a677e]">
            Loading checkpoints…
          </div>
        ) : checkpoints.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 bg-white border border-[#e4e8f0] rounded-xl p-8 text-center text-[13.5px] text-[#5a677e]">
            No QR checkpoints created yet. Add one above to begin smart patrolling.
          </div>
        ) : (
          checkpoints.map((cp) => (
            <div
              key={cp.checkpointId}
              className="bg-white border border-[#e4e8f0] rounded-xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-start gap-3">
                <CheckpointQrSvg value={cp.qrCodeValue} size={76} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-[14.5px] text-[#032162] truncate">
                      {cp.label}
                    </h3>
                    {canManage && role !== 'supervisor' && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteCheckpoint(cp)}
                        aria-label={`Delete ${cp.label}`}
                        className="text-[#5a677e] hover:text-[#96051E] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-[11.5px] text-[#5a677e] truncate">
                    {cp.siteName || 'General Site'} {cp.zone ? `· ${cp.zone}` : ''}
                  </div>
                  <div className="text-[11px] font-bold text-[#032162] mt-1 tabular-nums">
                    {cp.qrCodeValue}
                  </div>
                  <div className="text-[10.5px] text-[#5a677e] mt-0.5">
                    Last scan: {cp.lastScannedAt || 'Never scanned'}
                  </div>
                </div>
              </div>

              {alertDraft?.cpId === cp.checkpointId ? (
                <div className="space-y-2 pt-2 border-t border-[#e4e8f0]">
                  <input
                    autoFocus
                    value={alertDraft.note}
                    onChange={(e) =>
                      setAlertDraft({ cpId: cp.checkpointId, note: e.target.value })
                    }
                    placeholder="Describe incident (unlocked gate, light fault, etc.)"
                    maxLength={240}
                    className="w-full border border-[#96051E]/40 rounded-lg px-2.5 py-1.5 text-[12px]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleScan(cp, 'alert', alertDraft.note)}
                      className="flex-1 bg-[#96051E] text-white text-[12px] font-bold py-1.5 rounded-lg cursor-pointer"
                    >
                      Submit Alert
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlertDraft(null)}
                      className="px-3 border border-[#d6dce8] text-[12px] font-semibold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-2 border-t border-[#e4e8f0]">
                  <button
                    type="button"
                    onClick={() => void handleScan(cp, 'ok')}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-[#128c4b] hover:bg-[#0f6b3a] text-white text-[12px] font-bold py-1.5 rounded-lg cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" /> Scan OK
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlertDraft({ cpId: cp.checkpointId, note: '' })}
                    className="inline-flex items-center gap-1 bg-[#96051E]/10 hover:bg-[#96051E]/20 text-[#96051E] text-[12px] font-bold px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Alert
                  </button>
                  <button
                    type="button"
                    onClick={() => setStickerCheckpoint(cp)}
                    title="Print QR Sticker"
                    className="p-1.5 border border-[#d6dce8] hover:bg-[#f4f6fa] rounded-lg cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#032162]" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Scan & Alert Log */}
      <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-x-auto print:hidden">
        <div className="px-5 py-3.5 border-b border-[#e4e8f0] font-extrabold text-[15px] text-[#032162] inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#128c4b]" />
          <span>Patrol Scans &amp; Alerts Log ({scans.length})</span>
        </div>
        {scans.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#5a677e]">
            No scans recorded yet. Tap <strong>Scan OK</strong> or <strong>Alert</strong> on any checkpoint.
          </div>
        ) : (
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3 font-bold">Date / Time</th>
                <th className="px-4 py-3 font-bold">Checkpoint / Site</th>
                <th className="px-4 py-3 font-bold">Guard</th>
                <th className="px-4 py-3 font-bold">Status / Note</th>
                <th className="px-4 py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e8f0]">
              {scans.map((s) => (
                <tr key={s.scanId} className="hover:bg-[#f9fafc]">
                  <td className="px-4 py-3 tabular-nums">
                    <div className="font-semibold text-[#0a1a3a]">{s.date}</div>
                    <div className="text-[11px] text-[#5a677e]">{s.scanTime}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#032162]">{s.checkpointLabel || s.checkpointId}</div>
                    <div className="text-[11px] text-[#5a677e]">{s.siteName || '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-[#35435d]">{s.guardName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase ${
                        s.status === 'alert'
                          ? 'bg-[#96051E]/15 text-[#96051E]'
                          : 'bg-[#128c4b]/12 text-[#0f6b3a]'
                      }`}
                    >
                      {s.status === 'alert' ? 'Alert' : 'OK'}
                    </span>
                    {s.alertNote && (
                      <div className="text-[11px] text-[#5a677e] mt-1">{s.alertNote}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {s.status === 'alert' && canManage ? (
                      <button
                        type="button"
                        onClick={() => void handleResolveAlert(s)}
                        className="bg-[#032162] hover:bg-[#021540] text-white text-[11px] font-bold px-2.5 py-1 rounded-md cursor-pointer"
                      >
                        Resolve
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

      {/* Printable QR Sticker Modal */}
      {stickerCheckpoint && (
        <div className="fixed inset-0 z-50 bg-[#021540]/75 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="bg-white w-full max-w-sm rounded-xl p-6 text-center shadow-2xl border-4 border-[#032162]">
            <div className="flex justify-end print:hidden">
              <button
                type="button"
                onClick={() => setStickerCheckpoint(null)}
                className="p-1 text-[#5a677e] cursor-pointer"
                aria-label="Close sticker preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#96051E]">
              Smart Patrol Checkpoint
            </div>
            <h3 className="text-[20px] font-extrabold text-[#032162] mt-1">
              {stickerCheckpoint.label}
            </h3>
            <p className="text-[12.5px] text-[#5a677e]">
              {stickerCheckpoint.siteName} {stickerCheckpoint.zone ? `· ${stickerCheckpoint.zone}` : ''}
            </p>
            <div className="my-5 flex justify-center">
              <CheckpointQrSvg value={stickerCheckpoint.qrCodeValue} size={180} />
            </div>
            <div className="text-[13px] font-extrabold text-[#021540] tracking-wider tabular-nums">
              {stickerCheckpoint.qrCodeValue}
            </div>
            <div className="text-[11px] text-[#5a677e] mt-1">{tenant.companyName}</div>
            <button
              type="button"
              onClick={() => window.print()}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-[#032162] hover:bg-[#021540] text-white py-2.5 rounded-lg text-[13px] font-bold cursor-pointer print:hidden"
            >
              <Printer className="w-4 h-4" /> Print QR Sticker
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
