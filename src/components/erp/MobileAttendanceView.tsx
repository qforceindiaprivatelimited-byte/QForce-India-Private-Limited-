import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  RefreshCw,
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
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  generateDocId,
  type AttendanceRecord,
  type AttendanceStatus,
  type EmployeeRecord,
  type ShiftType,
  type SiteRecord,
  type TenantRecord,
  type TenantRole,
  type UserProfile,
} from '../../types/erp';
import { PWAInstallButton } from '../PWAInstallButton';

interface MobileAttendanceViewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  userId: string;
  profile: UserProfile | null;
  displayName: string;
}

export function MobileAttendanceView({
  tenant,
  role,
  userId,
  profile,
  displayName,
}: MobileAttendanceViewProps) {
  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('Tap Capture GPS before check-in');
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState(profile?.employeeId || '');
  const [shift, setShift] = useState<ShiftType>('Day');
  const [isReliever, setIsReliever] = useState(false);
  const [overtimeHours, setOvertimeHours] = useState(0);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [subTab, setSubTab] = useState<'punch' | 'geofences'>('punch');
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);
  const [editLat, setEditLat] = useState('');
  const [editLng, setEditLng] = useState('');
  const [editRadius, setEditRadius] = useState('150');

  const canMarkOthers =
    role === 'admin' || role === 'hr' || role === 'supervisor' || role === 'super_admin';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const siteSnap = await getDocs(
        query(collection(db, 'tenants', tenant.tenantId, 'sites'), limit(50))
      );
      const loadedSites = siteSnap.docs.map((d) => d.data() as SiteRecord);
      setSites(loadedSites);
      if (!selectedSiteId && loadedSites.length > 0) {
        setSelectedSiteId(loadedSites[0].siteId);
      }

      if (canMarkOthers) {
        const empSnap = await getDocs(
          query(collection(db, 'tenants', tenant.tenantId, 'employees'), limit(150))
        );
        const loadedEmps = empSnap.docs.map((d) => d.data() as EmployeeRecord);
        setEmployees(loadedEmps);
        if (!selectedEmpId && loadedEmps.length > 0) {
          setSelectedEmpId(loadedEmps[0].employeeId);
        }
      }

      const attQ =
        role === 'employee'
          ? query(
              collection(db, 'tenants', tenant.tenantId, 'attendance'),
              where('userId', '==', userId),
              limit(50)
            )
          : query(
              collection(db, 'tenants', tenant.tenantId, 'attendance'),
              limit(100)
            );
      const attSnap = await getDocs(attQ);
      const sorted = attSnap.docs
        .map((d) => d.data() as AttendanceRecord)
        .sort((a, b) => `${b.date} ${b.checkInTime}`.localeCompare(`${a.date} ${a.checkInTime}`));
      setLogs(sorted);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `tenants/${tenant.tenantId}/attendance`);
    } finally {
      setLoading(false);
    }
  }, [canMarkOthers, role, selectedEmpId, selectedSiteId, tenant.tenantId, userId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const captureGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation not supported on this device.');
      return;
    }
    setGpsStatus('Capturing GPS coordinates…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setGps(coords);
        setGpsStatus(`GPS locked: ${coords.lat}, ${coords.lng}`);
      },
      (err) => {
        setGpsStatus(`GPS unavailable (${err.message}). Check-in will still record time.`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCheckIn = async () => {
    setSubmitting(true);
    setError(null);
    setNotice(null);

    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const site = sites.find((s) => s.siteId === selectedSiteId);
    const chosenEmp = employees.find((e) => e.employeeId === selectedEmpId);
    const targetEmpId =
      canMarkOthers && chosenEmp
        ? chosenEmp.employeeId
        : profile?.employeeId || `emp_${userId.slice(0, 10)}`;
    const targetEmpName =
      canMarkOthers && chosenEmp ? chosenEmp.fullName : displayName;
    const attendanceId = generateDocId('att');
    const status: AttendanceStatus = isReliever ? 'reliever' : 'present';

    const payload: Record<string, unknown> = {
      attendanceId,
      tenantId: tenant.tenantId,
      employeeId: targetEmpId,
      employeeName: targetEmpName.slice(0, 100),
      userId: canMarkOthers && chosenEmp?.userId ? chosenEmp.userId : userId,
      siteId: site?.siteId || '',
      siteName: site?.name || 'General Site',
      date: today,
      shift,
      status,
      checkInTime: nowTime,
      overtimeHours: Math.max(0, Number(overtimeHours) || 0),
      isReliever,
      notes: notes.trim().slice(0, 240),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (gps) {
      payload.checkInLat = gps.lat;
      payload.checkInLng = gps.lng;
    }

    try {
      await setDoc(doc(db, 'tenants', tenant.tenantId, 'attendance', attendanceId), payload);
      setNotice(`Check-in recorded for ${targetEmpName} at ${nowTime}.`);
      setNotes('');
      setOvertimeHours(0);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check-in failed.');
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `tenants/${tenant.tenantId}/attendance/${attendanceId}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async (record: AttendanceRecord) => {
    setSubmitting(true);
    setError(null);
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const updatePayload: Record<string, unknown> = {
      checkOutTime: nowTime,
      overtimeHours: Math.max(record.overtimeHours, Number(overtimeHours) || 0),
      notes: (notes.trim() || record.notes || '').slice(0, 240),
      updatedAt: serverTimestamp(),
    };
    if (gps) {
      updatePayload.checkOutLat = gps.lat;
      updatePayload.checkOutLng = gps.lng;
    }

    try {
      await updateDoc(
        doc(db, 'tenants', tenant.tenantId, 'attendance', record.attendanceId),
        updatePayload
      );
      setNotice(`Check-out recorded for ${record.employeeName} at ${nowTime}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check-out failed.');
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${tenant.tenantId}/attendance/${record.attendanceId}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveGeofence = async (site: SiteRecord) => {
    setError(null);
    setNotice(null);
    try {
      const geoLat = Number(editLat);
      const geoLng = Number(editLng);
      const geofenceMeters = Math.max(10, Math.min(50000, Number(editRadius) || 150));
      if (!Number.isFinite(geoLat) || !Number.isFinite(geoLng)) {
        setError('Enter valid latitude and longitude values.');
        return;
      }
      await updateDoc(doc(db, 'tenants', tenant.tenantId, 'sites', site.siteId), {
        geoLat,
        geoLng,
        geofenceMeters,
        updatedAt: serverTimestamp(),
      });
      setSites((prev) =>
        prev.map((s) =>
          s.siteId === site.siteId ? { ...s, geoLat, geoLng, geofenceMeters } : s
        )
      );
      setEditingSiteId(null);
      setNotice(`Geofence updated for ${site.name} (${geofenceMeters}m radius).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save geofence.');
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `tenants/${tenant.tenantId}/sites/${site.siteId}`
      );
    }
  };

  const openShifts = logs.filter((l) => !l.checkOutTime);
  const pinnedLogs = logs.filter((l) => l.checkInLat && l.checkInLng);
  const activeMapSite = sites.find((s) => s.siteId === selectedSiteId);
  const mapTarget =
    activeMapSite?.geoLat && activeMapSite?.geoLng
      ? `${activeMapSite.geoLat},${activeMapSite.geoLng}`
      : pinnedLogs[0]
        ? `${pinnedLogs[0].checkInLat},${pinnedLogs[0].checkInLng}`
        : `${tenant.city || 'Bengaluru'}, ${tenant.state || 'Karnataka'}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#032162]">
            Live GPS Tracking
          </h1>
          <p className="text-[13.5px] text-[#5a677e]">
            Configure site geofences, track guard GPS pins &amp; history, and punch mobile PWA shifts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 border border-[#d6dce8] bg-white hover:bg-[#f4f6fa] px-3 py-2 rounded-lg text-[12px] font-semibold text-[#0a1a3a] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#e4e8f0]">
        <button
          type="button"
          onClick={() => setSubTab('punch')}
          className={`px-4 py-2.5 text-[13px] font-semibold border-b-2 cursor-pointer ${
            subTab === 'punch'
              ? 'border-[#96051E] text-[#032162]'
              : 'border-transparent text-[#5a677e]'
          }`}
        >
          Punch Shift &amp; History ({logs.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('geofences')}
          className={`px-4 py-2.5 text-[13px] font-semibold border-b-2 cursor-pointer ${
            subTab === 'geofences'
              ? 'border-[#96051E] text-[#032162]'
              : 'border-transparent text-[#5a677e]'
          }`}
        >
          Geofences &amp; Site Pins ({sites.length})
        </button>
      </div>

      {notice && (
        <div className="bg-[#128c4b]/10 border border-[#128c4b]/30 text-[#0f6b3a] text-[13px] px-4 py-2.5 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-4 py-2.5">
          {error}
        </div>
      )}

      {subTab === 'geofences' ? (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white border border-[#e4e8f0] rounded-xl p-5 space-y-4">
            <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#96051E]" />
              <span>Site Geofence Configurations</span>
            </h2>
            {sites.length === 0 ? (
              <p className="text-[13px] text-[#5a677e]">
                Add client sites under HR Management to configure GPS geofences.
              </p>
            ) : (
              <div className="space-y-3">
                {sites.map((s) => (
                  <div
                    key={s.siteId}
                    className={`border rounded-xl p-4 ${
                      selectedSiteId === s.siteId
                        ? 'border-[#032162] bg-[#f4f6fa]/60'
                        : 'border-[#e4e8f0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => setSelectedSiteId(s.siteId)}
                          className="font-extrabold text-[14px] text-[#032162] hover:underline text-left cursor-pointer"
                        >
                          {s.name}
                        </button>
                        <div className="text-[11.5px] text-[#5a677e]">
                          {s.clientName} · {s.city}
                        </div>
                        <div className="text-[11.5px] text-[#35435d] tabular-nums mt-1">
                          {s.geoLat && s.geoLng
                            ? `Pin: ${s.geoLat.toFixed(5)}, ${s.geoLng.toFixed(5)} · Radius: ${s.geofenceMeters || 150}m`
                            : 'No geofence coordinates set yet'}
                        </div>
                      </div>
                      {canMarkOthers && editingSiteId !== s.siteId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSiteId(s.siteId);
                            setEditLat(String(s.geoLat ?? gps?.lat ?? '12.9406'));
                            setEditLng(String(s.geoLng ?? gps?.lng ?? '77.7469'));
                            setEditRadius(String(s.geofenceMeters ?? 150));
                          }}
                          className="border border-[#d6dce8] bg-white hover:bg-[#f4f6fa] text-[11.5px] font-bold px-2.5 py-1 rounded-md cursor-pointer"
                        >
                          Edit Pin
                        </button>
                      )}
                    </div>

                    {editingSiteId === s.siteId && (
                      <div className="mt-3 pt-3 border-t border-[#e4e8f0] grid grid-cols-3 gap-2">
                        <input
                          type="number"
                          step="any"
                          value={editLat}
                          onChange={(e) => setEditLat(e.target.value)}
                          placeholder="Latitude"
                          className="border border-[#d6dce8] rounded-md px-2 py-1.5 text-[12px]"
                        />
                        <input
                          type="number"
                          step="any"
                          value={editLng}
                          onChange={(e) => setEditLng(e.target.value)}
                          placeholder="Longitude"
                          className="border border-[#d6dce8] rounded-md px-2 py-1.5 text-[12px]"
                        />
                        <input
                          type="number"
                          min={10}
                          max={50000}
                          value={editRadius}
                          onChange={(e) => setEditRadius(e.target.value)}
                          placeholder="Radius (m)"
                          className="border border-[#d6dce8] rounded-md px-2 py-1.5 text-[12px]"
                        />
                        <div className="col-span-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSaveGeofence(s)}
                            className="bg-[#128c4b] text-white text-[12px] font-bold px-3 py-1.5 rounded-md cursor-pointer"
                          >
                            Save Geofence
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSiteId(null)}
                            className="border border-[#d6dce8] text-[12px] font-semibold px-3 py-1.5 rounded-md cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#e4e8f0] flex items-center justify-between">
                <h2 className="text-[15px] font-extrabold text-[#032162]">
                  Live Site Pin Map
                </h2>
                <span className="text-[11px] font-bold text-[#128c4b]">
                  {pinnedLogs.length} GPS Pins Logged
                </span>
              </div>
              <iframe
                title="Live GPS Geofence Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapTarget)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-[300px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="bg-white border border-[#e4e8f0] rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-[#e4e8f0] font-extrabold text-[14px] text-[#032162]">
                Recent GPS Pin History
              </div>
              {pinnedLogs.length === 0 ? (
                <p className="p-6 text-[12.5px] text-[#5a677e]">
                  No GPS-tagged punches yet. Use <strong>Capture Live GPS Location</strong> when checking in.
                </p>
              ) : (
                <div className="divide-y divide-[#e4e8f0] max-h-[240px] overflow-y-auto text-[12px] tabular-nums">
                  {pinnedLogs.slice(0, 12).map((p) => (
                    <div key={p.attendanceId} className="px-4 py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0a1a3a]">{p.employeeName}</div>
                        <div className="text-[11px] text-[#5a677e]">
                          {p.siteName} · {p.date} {p.checkInTime}
                        </div>
                      </div>
                      <span className="font-semibold text-[#032162]">
                        {p.checkInLat?.toFixed(4)}, {p.checkInLng?.toFixed(4)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-[#e4e8f0] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#032162] inline-flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Punch Duty Shift</span>
            </h2>
            <span className="text-[11.5px] font-semibold text-[#5a677e] tabular-nums">
              {new Date().toISOString().slice(0, 10)}
            </span>
          </div>

          <button
            type="button"
            onClick={captureGPS}
            className={`w-full inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-[13px] font-semibold transition-colors cursor-pointer ${
              gps
                ? 'border-[#128c4b] bg-[#128c4b]/8 text-[#0f6b3a]'
                : 'border-[#032162]/30 bg-[#f4f6fa] text-[#032162] hover:bg-[#e8edf6]'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>{gps ? 'GPS Captured — Refresh' : 'Capture Live GPS Location'}</span>
          </button>
          <p className="text-[11.5px] text-[#5a677e] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{gpsStatus}</span>
          </p>

          {canMarkOthers && employees.length > 0 && (
            <label className="block">
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Employee
              </span>
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px] bg-white"
              >
                {employees.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.empCode} — {emp.fullName}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Site</span>
              <select
                value={selectedSiteId}
                onChange={(e) => setSelectedSiteId(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px] bg-white"
              >
                {sites.length === 0 && <option value="">General Site</option>}
                {sites.map((s) => (
                  <option key={s.siteId} value={s.siteId}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">Shift</span>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as ShiftType)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px] bg-white"
              >
                <option value="Day">Day Shift</option>
                <option value="Night">Night Shift</option>
                <option value="General">General Shift</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Overtime Hours
              </span>
              <input
                type="number"
                min={0}
                max={24}
                step={0.5}
                value={overtimeHours}
                onChange={(e) => setOvertimeHours(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
              />
            </label>
            <label className="inline-flex items-center gap-2 pt-5 text-[13px] font-semibold text-[#35435d] cursor-pointer">
              <input
                type="checkbox"
                checked={isReliever}
                onChange={(e) => setIsReliever(e.target.checked)}
              />
              <span>Reliever Duty</span>
            </label>
          </div>

          <label className="block">
            <span className="text-[11.5px] font-semibold text-[#35435d]">
              Shift Notes / Post Remarks
            </span>
            <input
              maxLength={240}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional handover or reliever remark"
              className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13px]"
            />
          </label>

          <button
            type="button"
            disabled={submitting}
            onClick={handleCheckIn}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#128c4b] hover:bg-[#0f743e] disabled:opacity-60 text-white text-[14px] font-semibold py-3 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{submitting ? 'Saving…' : 'Check In Now'}</span>
          </button>

          {openShifts.length > 0 && (
            <div className="pt-4 border-t border-[#e4e8f0] space-y-2">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#5a677e]">
                Active Open Shifts ({openShifts.length})
              </p>
              {openShifts.slice(0, 4).map((rec) => (
                <div
                  key={rec.attendanceId}
                  className="bg-[#f4f6fa] p-3 flex items-center justify-between gap-2 text-[12.5px]"
                >
                  <div>
                    <div className="font-bold text-[#0a1a3a]">{rec.employeeName}</div>
                    <div className="text-[11px] text-[#5a677e]">
                      {rec.siteName} · In {rec.checkInTime} ({rec.shift})
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleCheckOut(rec)}
                    className="inline-flex items-center gap-1 bg-[#96051E] hover:bg-[#700416] text-white text-[11.5px] font-semibold px-3 py-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Out</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-[#e4e8f0] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#e4e8f0] flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#032162]">
              Recent Attendance Logs
            </h2>
            <span className="text-[12px] text-[#5a677e]">{logs.length} entries</span>
          </div>
          {loading ? (
            <div className="p-10 text-center text-[13.5px] text-[#5a677e]">
              Loading attendance…
            </div>
          ) : logs.length === 0 ? (
            <div className="p-10 text-center text-[13.5px] text-[#5a677e]">
              No attendance logs yet. Tap <strong>Check In Now</strong> to record your first shift.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#f4f6fa] text-[#5a677e] text-[10.5px] uppercase tracking-[0.08em]">
                  <tr>
                    <th className="px-4 py-3 font-bold">Date / Shift</th>
                    <th className="px-4 py-3 font-bold">Staff &amp; Site</th>
                    <th className="px-4 py-3 font-bold">In / Out</th>
                    <th className="px-4 py-3 font-bold">GPS / OT</th>
                    <th className="px-4 py-3 font-bold">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e8f0]">
                  {logs.map((rec) => (
                    <tr key={rec.attendanceId}>
                      <td className="px-4 py-3 tabular-nums">
                        <div className="font-semibold text-[#0a1a3a]">{rec.date}</div>
                        <div className="text-[11px] text-[#5a677e]">{rec.shift}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#0a1a3a]">{rec.employeeName}</div>
                        <div className="text-[11px] text-[#5a677e]">{rec.siteName || '—'}</div>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#35435d]">
                        <div>In: {rec.checkInTime}</div>
                        <div>Out: {rec.checkOutTime || 'Active'}</div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#5a677e] tabular-nums">
                        <div>
                          {rec.checkInLat
                            ? `${rec.checkInLat.toFixed(3)}, ${rec.checkInLng?.toFixed(3)}`
                            : 'No GPS'}
                        </div>
                        {rec.overtimeHours > 0 && (
                          <div className="font-semibold text-[#032162]">
                            +{rec.overtimeHours}h OT
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10.5px] font-bold uppercase ${
                            rec.isReliever
                              ? 'bg-[#d97706]/15 text-[#92400e]'
                              : 'bg-[#128c4b]/12 text-[#0f6b3a]'
                          }`}
                        >
                          {rec.isReliever ? 'Reliever' : rec.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
