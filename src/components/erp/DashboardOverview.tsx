import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  IdCard,
  IndianRupee,
  MapPin,
  Shield,
  Smartphone,
  Star,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import {
  formatINR,
  type AttendanceRecord,
  type EmployeeEnrollmentRecord,
  type PayrollRunRecord,
  type TenantRecord,
  type TenantRole,
} from '../../types/erp';

interface DashboardOverviewProps {
  tenant: TenantRecord;
  role: TenantRole | 'super_admin';
  userId: string;
  onJump: (tab: string) => void;
  onOpenPublicRoute?: (route: 'security' | 'facility') => void;
}

const SERVICE_TILES = [
  {
    title: 'Security Services',
    image: '/assets/aistudio/Escort_2b0b1559_0581b950.webp',
    pos: 'object-center',
    route: 'security' as const,
  },
  {
    title: 'Housekeeping',
    image: '/assets/aistudio/Housekeeping_b021c1a2_91c1dd50.webp',
    pos: 'object-top',
    route: 'facility' as const,
  },
  {
    title: 'Facility Management',
    image: '/assets/aistudio/Facility_Manager_6ad5aa95_b26beda3.webp',
    pos: 'object-top',
    route: 'facility' as const,
  },
  {
    title: 'Electrical Services',
    image: '/assets/aistudio/Electrician_fd8d9dad_9d516984.webp',
    pos: 'object-top',
    route: 'facility' as const,
  },
  {
    title: 'Plumbing Services',
    image: '/assets/aistudio/Plumber_1e71697e_2a8a1703.webp',
    pos: 'object-top',
    route: 'facility' as const,
  },
  {
    title: 'Gardening Services',
    image: '/assets/aistudio/Gardner_c3e3357d_bc9be8a5.webp',
    pos: 'object-top',
    route: 'facility' as const,
  },
];

interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: 'green' | 'blue' | 'amber';
}

export function DashboardOverview({
  tenant,
  role,
  userId,
  onJump,
  onOpenPublicRoute,
}: DashboardOverviewProps) {
  const [counts, setCounts] = useState({
    sites: 0,
    employees: 0,
    todayLogs: 0,
    openShifts: 0,
    pendingInvites: 0,
  });
  const [payrollRuns, setPayrollRuns] = useState<PayrollRunRecord[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);
  const [compliance, setCompliance] = useState({
    percent: 100,
    enrolledCount: 0,
    pvcCount: 0,
    kycCount: 0,
    signedCount: 0,
  });

  useEffect(() => {
    let active = true;
    const today = new Date().toISOString().slice(0, 10);

    async function fetchOverview() {
      const nextCounts = {
        sites: 0,
        employees: 0,
        todayLogs: 0,
        openShifts: 0,
        pendingInvites: 0,
      };
      const activities: ActivityItem[] = [];

      try {
        const s = await getCountFromServer(
          collection(db, 'tenants', tenant.tenantId, 'sites')
        );
        nextCounts.sites = s.data().count;
      } catch {
        // Role-restricted
      }

      if (role !== 'employee') {
        try {
          const e = await getCountFromServer(
            collection(db, 'tenants', tenant.tenantId, 'employees')
          );
          nextCounts.employees = e.data().count;
        } catch {
          // Ignore
        }
      }

      try {
        const attQ =
          role === 'employee'
            ? query(
                collection(db, 'tenants', tenant.tenantId, 'attendance'),
                where('userId', '==', userId),
                limit(20)
              )
            : query(
                collection(db, 'tenants', tenant.tenantId, 'attendance'),
                limit(30)
              );
        const attSnap = await getDocs(attQ);
        const logs = attSnap.docs
          .map((d) => d.data() as AttendanceRecord)
          .sort((a, b) =>
            `${b.date} ${b.checkInTime}`.localeCompare(`${a.date} ${a.checkInTime}`)
          );
        nextCounts.todayLogs = logs.filter((l) => l.date === today).length;
        nextCounts.openShifts = logs.filter((l) => !l.checkOutTime).length;

        logs.slice(0, 3).forEach((l) => {
          activities.push({
            id: l.attendanceId,
            title: `${l.employeeName} checked in at ${l.siteName || 'Assigned Site'}`,
            subtitle: `${l.date}, ${l.checkInTime} (${l.shift})`,
            badge: l.isReliever ? 'Reliever' : 'OK',
            tone: l.isReliever ? 'amber' : 'green',
          });
        });
      } catch {
        // Ignore
      }

      if (role === 'admin' || role === 'hr' || role === 'super_admin') {
        try {
          const invQ = query(
            collection(db, 'tenants', tenant.tenantId, 'invites'),
            where('status', '==', 'pending')
          );
          const inv = await getCountFromServer(invQ);
          nextCounts.pendingInvites = inv.data().count;
        } catch {
          // Ignore
        }

        try {
          const enrSnap = await getDocs(
            query(collection(db, 'tenants', tenant.tenantId, 'enrollments'), limit(100))
          );
          const enrolled = enrSnap.docs.map((d) => d.data() as EmployeeEnrollmentRecord);
          const pvcCount = enrolled.filter(
            (e) => Boolean(e.hasPvcPhoto || (e.pvcDetails && e.pvcDetails.trim()))
          ).length;
          const kycCount = enrolled.filter(
            (e) => Boolean(e.aadhaarNumber || e.panNumber || e.hasAadhaarFront)
          ).length;
          const signedCount = enrolled.filter((e) => e.termsAccepted).length;
          const denom = Math.max(1, enrolled.length * 3);
          const pct =
            enrolled.length === 0
              ? 100
              : Math.round(((pvcCount + kycCount + signedCount) / denom) * 100);
          if (active) {
            setCompliance({
              percent: pct,
              enrolledCount: enrolled.length,
              pvcCount,
              kycCount,
              signedCount,
            });
          }
        } catch {
          // Ignore
        }
      }

      if (
        role === 'admin' ||
        role === 'hr' ||
        role === 'accountant' ||
        role === 'super_admin'
      ) {
        try {
          const pSnap = await getDocs(
            query(collection(db, 'tenants', tenant.tenantId, 'payrollRuns'), limit(6))
          );
          const runs = pSnap.docs
            .map((d) => d.data() as PayrollRunRecord)
            .sort((a, b) => a.month.localeCompare(b.month));
          if (active) setPayrollRuns(runs);
          runs.slice(-2).reverse().forEach((r) => {
            activities.push({
              id: r.runId,
              title: `Payroll ${r.status === 'locked' ? 'Locked' : 'Processed'} for ${r.month}`,
              subtitle: `${r.totalEmployees} staff · Net ${formatINR(r.totalNetPay)}`,
              badge: r.status === 'locked' ? 'Locked' : 'Completed',
              tone: 'blue',
            });
          });
        } catch {
          // Ignore
        }
      }

      if (active) {
        setCounts(nextCounts);
        setRecentActivities(activities.slice(0, 5));
      }
    }

    void fetchOverview();
    return () => {
      active = false;
    };
  }, [role, tenant.tenantId, userId]);

  const latestPayrollNet =
    payrollRuns.length > 0 ? payrollRuns[payrollRuns.length - 1].totalNetPay : 0;

  // Chart coordinates computed cleanly from real payroll runs (or smooth empty axis)
  const chartData = useMemo(() => {
    const pts =
      payrollRuns.length > 0
        ? payrollRuns
        : [
            {
              month: 'Start',
              totalGross: 0,
              totalNetPay: 0,
              totalEmployeePf: 0,
              totalEmployerPf: 0,
              totalEmployeeEsi: 0,
              totalEmployerEsi: 0,
              totalPt: 0,
            },
          ];
    const maxVal = Math.max(
      10000,
      ...pts.map((p) => Number(p.totalGross) || 0)
    );
    const width = 420;
    const height = 160;
    const padX = 28;
    const padY = 18;

    const mapPoint = (val: number, idx: number) => {
      const x =
        pts.length === 1
          ? width / 2
          : padX + (idx / (pts.length - 1)) * (width - padX * 2);
      const y = height - padY - (val / maxVal) * (height - padY * 2);
      return { x, y };
    };

    const grossPts = pts.map((p, i) => mapPoint(p.totalGross || 0, i));
    const netPts = pts.map((p, i) => mapPoint(p.totalNetPay || 0, i));
    const statPts = pts.map((p, i) =>
      mapPoint(
        (p.totalEmployeePf || 0) +
          (p.totalEmployerPf || 0) +
          (p.totalEmployeeEsi || 0) +
          (p.totalEmployerEsi || 0) +
          (p.totalPt || 0),
        i
      )
    );

    const toPath = (arr: { x: number; y: number }[]) =>
      arr.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');

    return {
      labels: pts.map((p) => p.month),
      grossPts,
      netPts,
      statPts,
      grossPath: toPath(grossPts),
      netPath: toPath(netPts),
      statPath: toPath(statPts),
      maxVal,
    };
  }, [payrollRuns]);

  const mapQuery = encodeURIComponent(`${tenant.city || 'Bengaluru'}, ${tenant.state || 'Karnataka'}`);
  const ringCircumference = 2 * Math.PI * 44;
  const ringOffset = ringCircumference * (1 - compliance.percent / 100);

  return (
    <div className="space-y-5">
      {/* ROW 1: 5 Gradient KPI Cards matching the reference dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onJump('attendance')}
          className="text-left rounded-xl p-4 text-white bg-gradient-to-br from-[#032162] to-[#021540] shadow-[0_8px_20px_rgba(3,33,98,0.22)] hover:-translate-y-0.5 transition-transform cursor-pointer flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-white/85 truncate">
              On Duty Today
            </div>
            <div className="text-[26px] font-extrabold leading-tight tabular-nums">
              {counts.todayLogs}
            </div>
            <div className="text-[11px] text-white/80">GPS Checked-In</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onJump('sites')}
          className="text-left rounded-xl p-4 text-white bg-gradient-to-br from-[#b50a28] to-[#96051E] shadow-[0_8px_20px_rgba(150,5,30,0.22)] hover:-translate-y-0.5 transition-transform cursor-pointer flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-white/85 truncate">
              Site Locations
            </div>
            <div className="text-[26px] font-extrabold leading-tight tabular-nums">
              {counts.sites}
            </div>
            <div className="text-[11px] text-white/80 truncate">
              Across {tenant.city || 'India'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onJump(role === 'employee' ? 'slips' : 'sites')}
          className="text-left rounded-xl p-4 text-white bg-gradient-to-br from-[#0a3080] to-[#021540] shadow-[0_8px_20px_rgba(3,33,98,0.25)] hover:-translate-y-0.5 transition-transform cursor-pointer flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-white/85 truncate">
              Employees
            </div>
            <div className="text-[26px] font-extrabold leading-tight tabular-nums">
              {counts.employees}
            </div>
            <div className="text-[11px] text-white/80">Total Staff Roster</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            onJump(role === 'employee' ? 'slips' : 'payroll')
          }
          className="text-left rounded-xl p-4 text-white bg-gradient-to-br from-[#96051E] to-[#700416] shadow-[0_8px_20px_rgba(150,5,30,0.22)] hover:-translate-y-0.5 transition-transform cursor-pointer flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-white/85 truncate">
              Latest Payroll Net
            </div>
            <div className="text-[20px] font-extrabold leading-tight tabular-nums truncate">
              {formatINR(latestPayrollNet)}
            </div>
            <div className="text-[11px] text-white/80">
              {payrollRuns.length > 0
                ? payrollRuns[payrollRuns.length - 1].month
                : 'No run yet'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onJump('attendance')}
          className="text-left rounded-xl p-4 text-white bg-gradient-to-br from-[#032162] to-[#700416] shadow-[0_8px_20px_rgba(3,33,98,0.22)] hover:-translate-y-0.5 transition-transform cursor-pointer flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <ClipboardList className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-white/85 truncate">
              Open / Pending
            </div>
            <div className="text-[26px] font-extrabold leading-tight tabular-nums">
              {counts.openShifts + counts.pendingInvites}
            </div>
            <div className="text-[11px] text-white/80">
              Shifts &amp; Invites
            </div>
          </div>
        </button>
      </div>

      {/* ROW 2: Business Overview + Live Operations Map + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Business / Payroll Overview Chart */}
        <div className="lg:col-span-5 bg-white border border-[#e4e8f0] rounded-xl p-5 shadow-[0_4px_18px_rgba(3,33,98,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#032162]" />
              <span>Payroll Overview</span>
            </h2>
            <span className="text-[11.5px] font-semibold text-[#5a677e] border border-[#e4e8f0] rounded-md px-2.5 py-1">
              {payrollRuns.length > 0 ? `${payrollRuns.length} Run(s)` : 'Awaiting Run'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11.5px] font-semibold text-[#35435d] mb-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#032162]" /> Gross
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0da554]" /> Net Pay
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#b50a28]" /> PF / ESI / PT
            </span>
          </div>

          <svg
            viewBox="0 0 420 175"
            className="w-full h-[175px]"
            role="img"
            aria-label="Monthly payroll trend chart"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = 142 - ratio * 124;
              return (
                <g key={ratio}>
                  <line
                    x1="24"
                    x2="396"
                    y1={y}
                    y2={y}
                    stroke="#eef1f6"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
            {payrollRuns.length > 1 && (
              <>
                <path d={chartData.grossPath} fill="none" stroke="#032162" strokeWidth="2.5" />
                <path d={chartData.netPath} fill="none" stroke="#0da554" strokeWidth="2.5" />
                <path d={chartData.statPath} fill="none" stroke="#b50a28" strokeWidth="2.5" />
              </>
            )}
            {chartData.grossPts.map((pt, i) => (
              <circle key={`g-${i}`} cx={pt.x} cy={pt.y} r="4" fill="#fff" stroke="#032162" strokeWidth="2.5" />
            ))}
            {chartData.netPts.map((pt, i) => (
              <circle key={`n-${i}`} cx={pt.x} cy={pt.y} r="4" fill="#fff" stroke="#0da554" strokeWidth="2.5" />
            ))}
            {chartData.statPts.map((pt, i) => (
              <circle key={`s-${i}`} cx={pt.x} cy={pt.y} r="4" fill="#fff" stroke="#b50a28" strokeWidth="2.5" />
            ))}
            {chartData.labels.map((lbl, i) => (
              <text
                key={lbl + i}
                x={chartData.grossPts[i].x}
                y={166}
                textAnchor="middle"
                fontSize="10"
                fill="#5a677e"
                fontWeight="600"
              >
                {lbl}
              </text>
            ))}
          </svg>
        </div>

        {/* Live Operations Map */}
        <div className="lg:col-span-4 bg-white border border-[#e4e8f0] rounded-xl p-5 shadow-[0_4px_18px_rgba(3,33,98,0.04)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#96051E]" />
              <span>Live Operations Map</span>
            </h2>
            <span className="text-[11px] font-bold text-[#128c4b] inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#128c4b]" />
              Live
            </span>
          </div>
          <div className="relative flex-1 min-h-[180px] rounded-lg overflow-hidden border border-[#e4e8f0]">
            <iframe
              title={`${tenant.city || 'Bengaluru'} Operations Map`}
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0 min-h-[180px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur border border-[#e4e8f0] rounded-lg px-2.5 py-1.5 shadow-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#128c4b] shrink-0" />
              <div className="leading-tight">
                <div className="text-[10.5px] font-extrabold text-[#032162]">
                  Patrolling: 24/7
                </div>
                <div className="text-[9.5px] text-[#5a677e]">
                  {counts.sites} Active Site{counts.sites === 1 ? '' : 's'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions 2x3 Grid */}
        <div className="lg:col-span-3 bg-white border border-[#e4e8f0] rounded-xl p-5 shadow-[0_4px_18px_rgba(3,33,98,0.04)]">
          <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-[#032162]" />
            <span>Quick Actions</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <QuickTile
              icon={FileText}
              label="New Quote"
              onClick={() => onJump(role === 'employee' ? 'gps_tracking' : 'billing_docs')}
            />
            <QuickTile
              icon={Smartphone}
              label="Track Guard"
              onClick={() => onJump('gps_tracking')}
            />
            <QuickTile
              icon={Shield}
              label="QR Patrolling"
              onClick={() => onJump('patrolling')}
            />
            <QuickTile
              icon={Calculator}
              label="Run Payroll"
              onClick={() => onJump('payroll')}
            />
            <QuickTile
              icon={IdCard}
              label="HR & KYC"
              onClick={() => onJump('hr_management')}
            />
            <QuickTile
              icon={CreditCard}
              label="Audit CSV"
              onClick={() => onJump(role === 'employee' ? 'payroll' : 'reports')}
            />
          </div>
        </div>
      </div>

      {/* ROW 3: Our Services + Recent Activities + Compliance Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Our Services Thumbnail Grid */}
        <div className="lg:col-span-5 bg-white border border-[#e4e8f0] rounded-xl p-5 shadow-[0_4px_18px_rgba(3,33,98,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
              <Star className="w-4 h-4 text-[#d97706]" />
              <span>Our Services</span>
            </h2>
            {onOpenPublicRoute && (
              <button
                type="button"
                onClick={() => onOpenPublicRoute('security')}
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#032162] hover:text-[#96051E] cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {SERVICE_TILES.map((svc) => (
              <button
                key={svc.title}
                type="button"
                onClick={() => onOpenPublicRoute?.(svc.route)}
                className="text-left group cursor-pointer border border-[#e4e8f0] rounded-lg overflow-hidden bg-[#f9fafc]"
              >
                <div className="h-16 overflow-hidden bg-[#e8edf6]">
                  <img
                    src={svc.image}
                    alt={svc.title}
                    className={`w-full h-full object-cover ${svc.pos} group-hover:scale-105 transition-transform duration-300`}
                  />
                </div>
                <div className="px-2 py-1.5 text-[10.5px] font-bold text-[#0a1a3a] truncate text-center">
                  {svc.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-4 bg-white border border-[#e4e8f0] rounded-xl p-5 shadow-[0_4px_18px_rgba(3,33,98,0.04)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#032162]" />
              <span>Recent Activities</span>
            </h2>
            <button
              type="button"
              onClick={() => onJump('attendance')}
              className="inline-flex items-center gap-1 text-[12px] font-bold text-[#032162] hover:text-[#96051E] cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {recentActivities.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-[12.5px] text-[#5a677e] py-8">
              Recent attendance punches and payroll runs will appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-[#eef1f6]">
              {recentActivities.map((act) => (
                <div key={act.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        act.tone === 'green'
                          ? 'bg-[#128c4b]'
                          : act.tone === 'blue'
                            ? 'bg-[#032162]'
                            : 'bg-[#d97706]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-[#0a1a3a] truncate">
                        {act.title}
                      </div>
                      <div className="text-[11px] text-[#5a677e] truncate">
                        {act.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                      act.tone === 'green'
                        ? 'bg-[#128c4b]/12 text-[#0f6b3a]'
                        : act.tone === 'blue'
                          ? 'bg-[#032162]/12 text-[#032162]'
                          : 'bg-[#d97706]/15 text-[#92400e]'
                    }`}
                  >
                    {act.badge}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compliance & Onboarding Readiness (Real Data Donut) */}
        <div className="lg:col-span-3 bg-white border border-[#e4e8f0] rounded-xl p-5 shadow-[0_4px_18px_rgba(3,33,98,0.04)] flex flex-col justify-between">
          <h2 className="text-[16px] font-extrabold text-[#032162] inline-flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-[#96051E]" />
            <span>KYC Compliance</span>
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#e6ecf5"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#0da554"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[20px] font-extrabold text-[#032162] tabular-nums leading-none">
                  {compliance.percent}%
                </span>
                <span className="text-[10px] font-semibold text-[#5a677e] mt-0.5">
                  Ready
                </span>
              </div>
            </div>
            <ul className="text-[11.5px] font-semibold text-[#35435d] space-y-1.5 min-w-0">
              <li className="flex items-center gap-1.5 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                <span>{compliance.enrolledCount} Enrolled</span>
              </li>
              <li className="flex items-center gap-1.5 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                <span>{compliance.kycCount} KYC Verified</span>
              </li>
              <li className="flex items-center gap-1.5 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                <span>{compliance.pvcCount} PVC Recorded</span>
              </li>
              <li className="flex items-center gap-1.5 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                <span>{compliance.signedCount} Terms Signed</span>
              </li>
            </ul>
          </div>
          <div className="mt-4 bg-[#128c4b]/10 text-[#0f6b3a] rounded-lg px-3 py-2 text-[11px] font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>PSARA, PF &amp; ESIC Audit-Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickTile({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof UserPlus;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1.5 bg-[#f4f6fa] hover:bg-[#e7eef9] border border-[#e4e8f0] rounded-lg p-3 text-center transition-colors cursor-pointer"
    >
      <Icon className="w-5 h-5 text-[#032162]" />
      <span className="text-[11px] font-bold text-[#0a1a3a] leading-tight">
        {label}
      </span>
    </button>
  );
}
