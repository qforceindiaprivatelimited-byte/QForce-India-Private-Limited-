import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  CreditCard,
  FileText,
  Globe,
  Landmark,
  LayoutGrid,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  QrCode,
  ShieldCheck,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { COMPANY_INFO, type PageRoute } from '../data/siteData';
import { ERPAuthProvider, useERPAuth } from '../contexts/ERPAuthContext';
import { ERPAuthView } from '../components/erp/ERPAuthView';
import { ERPOnboardingView } from '../components/erp/ERPOnboardingView';
import { SuperAdminPanel } from '../components/erp/SuperAdminPanel';
import { DashboardOverview } from '../components/erp/DashboardOverview';
import { UserManagementView } from '../components/erp/UserManagementView';
import { BillingQuotationsView } from '../components/erp/BillingQuotationsView';
import { SitesEmployeesView } from '../components/erp/SitesEmployeesView';
import { PayrollSlipsView } from '../components/erp/PayrollSlipsView';
import { AccountsFinanceView } from '../components/erp/AccountsFinanceView';
import { SmartPatrollingView } from '../components/erp/SmartPatrollingView';
import { MobileAttendanceView } from '../components/erp/MobileAttendanceView';
import { ReportsAnalyticsView } from '../components/erp/ReportsAnalyticsView';
import { SubscriptionBillingView } from '../components/erp/SubscriptionBillingView';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type { TenantRecord, TenantRole } from '../types/erp';

type ERPTab =
  | 'overview'
  | 'user_management'
  | 'billing_docs'
  | 'hr_management'
  | 'payroll'
  | 'finance'
  | 'patrolling'
  | 'gps_tracking'
  | 'reports'
  | 'super_admin'
  | 'subscriptions';

interface NavEntry {
  id: ERPTab;
  title: string;
  subtitle: string;
  icon: typeof LayoutGrid;
  show: boolean;
}

interface ERPPortalPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function ERPPortalPage({ onNavigate }: ERPPortalPageProps) {
  const {
    authReady,
    firebaseUser,
    profile,
    tenant,
    plans,
    isSuperAdmin,
    loadingData,
    logout,
    setActiveTenant,
  } = useERPAuth();

  const [tab, setTab] = useState<ERPTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [nowStr, setNowStr] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowStr(
        now.toLocaleString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  if (!authReady || loadingData) {
    return (
      <div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-6">
        <div className="text-center">
          <img
            src={COMPANY_INFO.logo}
            alt="Q-Force India ERP"
            className="h-10 mx-auto object-contain mb-4"
          />
          <p className="text-[14px] font-semibold text-[#032162]">
            Loading Q-Force SaaS ERP…
          </p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <ERPAuthView onNavigate={onNavigate} />;
  }

  if (!tenant && !(isSuperAdmin && tab === 'super_admin')) {
    return (
      <ERPOnboardingView
        onNavigate={onNavigate}
        onOpenSuperAdmin={
          isSuperAdmin ? () => setTab('super_admin') : undefined
        }
      />
    );
  }

  const effectiveRole: TenantRole | 'super_admin' = isSuperAdmin
    ? 'super_admin'
    : profile?.role || 'employee';

  const isPrivileged =
    effectiveRole === 'admin' ||
    effectiveRole === 'hr' ||
    effectiveRole === 'accountant' ||
    effectiveRole === 'super_admin';

  const rawNavItems: NavEntry[] = [
    {
      id: 'overview',
      title: 'Dashboard',
      subtitle: 'Executive & role views',
      icon: LayoutGrid,
      show: Boolean(tenant),
    },
    {
      id: 'user_management',
      title: 'User Management',
      subtitle: 'Roles & employee logins',
      icon: UserCog,
      show:
        Boolean(tenant) &&
        (effectiveRole === 'admin' ||
          effectiveRole === 'hr' ||
          effectiveRole === 'super_admin'),
    },
    {
      id: 'billing_docs',
      title: 'Billing & Quotations',
      subtitle: 'GST, PDF, recurring, notes',
      icon: FileText,
      show:
        Boolean(tenant) &&
        (effectiveRole === 'admin' ||
          effectiveRole === 'accountant' ||
          effectiveRole === 'hr' ||
          effectiveRole === 'super_admin'),
    },
    {
      id: 'hr_management',
      title: 'HR Management',
      subtitle: 'Staff, KYC, leaves, exits',
      icon: Users,
      show: Boolean(tenant),
    },
    {
      id: 'payroll',
      title: 'Payroll Management',
      subtitle: 'Calendar-day, PF/ESIC, slips',
      icon: Wallet,
      show: Boolean(tenant),
    },
    {
      id: 'finance',
      title: 'Accounts & Finance',
      subtitle: 'Ledgers, bank, P&L, BS',
      icon: Landmark,
      show:
        Boolean(tenant) &&
        (effectiveRole === 'admin' ||
          effectiveRole === 'accountant' ||
          effectiveRole === 'super_admin'),
    },
    {
      id: 'patrolling',
      title: 'Smart Patrolling',
      subtitle: 'QR codes, scans, alerts',
      icon: QrCode,
      show: Boolean(tenant),
    },
    {
      id: 'gps_tracking',
      title: 'Live GPS Tracking',
      subtitle: 'Geofences, pins, history',
      icon: MapPin,
      show: Boolean(tenant),
    },
    {
      id: 'reports',
      title: 'Reports & Analytics',
      subtitle: 'Financial & audit CSV',
      icon: BarChart3,
      show: Boolean(tenant) && isPrivileged,
    },
  ];
  const mainNavItems = rawNavItems.filter((n) => n.show);

  const rawSecondaryNavItems: NavEntry[] = [
    {
      id: 'super_admin',
      title: 'Super Admin',
      subtitle: 'All tenant companies',
      icon: ShieldCheck,
      show: isSuperAdmin,
    },
    {
      id: 'subscriptions',
      title: 'Subscriptions & Cloud',
      subtitle: 'SaaS plans & invoices',
      icon: CreditCard,
      show:
        Boolean(tenant) &&
        (effectiveRole === 'admin' ||
          effectiveRole === 'accountant' ||
          effectiveRole === 'super_admin'),
    },
  ];
  const secondaryNavItems = rawSecondaryNavItems.filter((n) => n.show);

  const handleJump = (next: string) => {
    const aliasMap: Record<string, ERPTab> = {
      sites: 'hr_management',
      attendance: 'gps_tracking',
      slips: 'payroll',
      billing: 'subscriptions',
    };
    setTab((aliasMap[next] || next) as ERPTab);
  };

  const handleOpenTenantWorkspace = (selected: TenantRecord) => {
    setActiveTenant(selected);
    setTab('overview');
  };

  const userInitials = (firebaseUser.displayName || firebaseUser.email || 'QF')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const displayName =
    firebaseUser.displayName || profile?.displayName || 'Employee';

  const renderNavButton = (item: NavEntry, closeOnClick = false) => {
    const Icon = item.icon;
    const active = tab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          setTab(item.id);
          if (closeOnClick) setSidebarOpen(false);
        }}
        className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
          active
            ? 'bg-[#96051E] text-white shadow-[0_6px_16px_rgba(150,5,30,0.38)]'
            : 'text-[#dce5f7] hover:bg-white/10 hover:text-white'
        }`}
      >
        <Icon className="w-[18px] h-[18px] shrink-0" />
        <div className="min-w-0 leading-tight">
          <div className="text-[13.5px] font-bold truncate">{item.title}</div>
          <div
            className={`text-[11px] truncate mt-0.5 ${
              active ? 'text-white/90' : 'text-[#8ea6d3]'
            }`}
          >
            {item.subtitle}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#eef2f8] flex flex-col">
      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar matching attached screenshot */}
        <aside className="hidden lg:flex lg:flex-col w-[264px] bg-[#021540] text-[#dce5f7] shrink-0 print:hidden">
          <div className="bg-white px-4 pt-5 pb-4 rounded-br-[30px] border-b-[5px] border-double border-[#96051E] shadow-md text-center">
            <img
              src={COMPANY_INFO.logo}
              alt="Q-Force India Private Limited"
              className="h-11 mx-auto object-contain"
            />
            <p className="mt-1.5 text-[11.5px] font-extrabold text-[#032162] leading-tight">
              Q-Force India Private Limited
            </p>
          </div>

          <nav className="flex-1 p-3 mt-1 space-y-1 overflow-y-auto">
            {mainNavItems.map((item) => renderNavButton(item))}

            {secondaryNavItems.length > 0 && (
              <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
                {secondaryNavItems.map((item) => renderNavButton(item))}
              </div>
            )}

            <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[12.5px] font-semibold text-[#c5d3ee] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Public Website</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[12.5px] font-semibold text-[#f7b2be] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </nav>

          <div className="p-3">
            <div className="bg-white/8 border border-white/15 rounded-xl p-3 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#128c4b]/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#4ade80]" />
              </div>
              <div className="leading-tight min-w-0">
                <div className="text-[11.5px] font-bold text-white">
                  100% Compliance
                </div>
                <div className="text-[10px] text-[#bfd0ef] truncate">
                  PSARA, PF &amp; ESIC
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer matching attached screenshot */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-[290px] max-w-[85vw] bg-[#021540] text-white flex flex-col h-full shadow-2xl">
              <div className="relative bg-white px-4 pt-5 pb-4 rounded-br-[30px] border-b-[5px] border-double border-[#96051E] text-center">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close ERP navigation"
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#f4f6fa] text-[#0a1a3a] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <img
                  src={COMPANY_INFO.logo}
                  alt="Q-Force India Private Limited"
                  className="h-10 mx-auto object-contain"
                />
                <p className="mt-1.5 text-[11.5px] font-extrabold text-[#032162]">
                  Q-Force India Private Limited
                </p>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {mainNavItems.map((item) => renderNavButton(item, true))}
                {secondaryNavItems.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
                    {secondaryNavItems.map((item) => renderNavButton(item, true))}
                  </div>
                )}
              </nav>
              <div className="p-4 border-t border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    onNavigate('home');
                  }}
                  className="w-full text-left text-[13px] text-[#d9e2f5] cursor-pointer"
                >
                  ← Public Website
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full text-left text-[13px] text-[#f1a8b7] cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </div>
            <div
              className="flex-1 bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-white border-b border-[#e4e8f0] px-4 md:px-6 h-[68px] flex items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open ERP navigation"
                className="lg:hidden p-2 text-[#032162] hover:bg-[#f4f6fa] rounded-lg cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="text-[17px] md:text-[19px] font-extrabold text-[#032162] leading-tight truncate">
                  {tenant ? tenant.companyName : 'Q-Force India Private Limited'}
                </div>
                <div className="text-[11.5px] font-medium text-[#5a677e] truncate">
                  Security and Facility Management Services
                </div>
              </div>
              <div className="hidden xl:flex items-center pl-4 ml-2 border-l border-[#d6dce8] text-[13.5px] font-semibold italic text-[#032162] whitespace-nowrap">
                Your Trusted Service Partner
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {nowStr && (
                <div className="hidden md:flex items-center gap-1.5 text-[11.5px] font-semibold text-[#35435d] bg-[#f4f6fa] px-2.5 py-1.5 rounded-lg border border-[#e4e8f0]">
                  <Calendar className="w-3.5 h-3.5 text-[#032162]" />
                  <span className="tabular-nums">{nowStr}</span>
                </div>
              )}
              <PWAInstallButton compact />
              <div className="flex items-center gap-2 pl-2 border-l border-[#e4e8f0]">
                <div className="w-8 h-8 rounded-full bg-[#032162] text-white text-[11.5px] font-extrabold flex items-center justify-center shrink-0">
                  {userInitials}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-[12px] font-bold text-[#0a1a3a] capitalize">
                    {effectiveRole.replace('_', ' ')}
                  </div>
                  <div className="text-[10.5px] text-[#5a677e] max-w-[140px] truncate">
                    {firebaseUser.email}
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-5 max-w-[1420px] w-full mx-auto">
            {tab === 'super_admin' && isSuperAdmin && (
              <SuperAdminPanel onSelectTenantWorkspace={handleOpenTenantWorkspace} />
            )}
            {tab === 'overview' && tenant && (
              <DashboardOverview
                tenant={tenant}
                role={effectiveRole}
                userId={firebaseUser.uid}
                onJump={handleJump}
                onOpenPublicRoute={(r) => onNavigate(r)}
              />
            )}
            {tab === 'user_management' && tenant && (
              <UserManagementView
                tenant={tenant}
                role={effectiveRole}
                currentUserId={firebaseUser.uid}
              />
            )}
            {tab === 'billing_docs' && tenant && (
              <BillingQuotationsView
                tenant={tenant}
                role={effectiveRole}
                currentUserId={firebaseUser.uid}
              />
            )}
            {tab === 'hr_management' && tenant && (
              <SitesEmployeesView
                tenant={tenant}
                role={effectiveRole}
                currentUserId={firebaseUser.uid}
              />
            )}
            {tab === 'payroll' && tenant && (
              <PayrollSlipsView
                tenant={tenant}
                role={effectiveRole}
                userId={firebaseUser.uid}
                mode="combined"
              />
            )}
            {tab === 'finance' && tenant && (
              <AccountsFinanceView
                tenant={tenant}
                role={effectiveRole}
                currentUserId={firebaseUser.uid}
              />
            )}
            {tab === 'patrolling' && tenant && (
              <SmartPatrollingView
                tenant={tenant}
                role={effectiveRole}
                currentUserId={firebaseUser.uid}
                displayName={displayName}
              />
            )}
            {tab === 'gps_tracking' && tenant && (
              <MobileAttendanceView
                tenant={tenant}
                role={effectiveRole}
                userId={firebaseUser.uid}
                profile={profile}
                displayName={displayName}
              />
            )}
            {tab === 'reports' && tenant && (
              <ReportsAnalyticsView tenant={tenant} role={effectiveRole} />
            )}
            {tab === 'subscriptions' && tenant && (
              <SubscriptionBillingView
                tenant={tenant}
                plans={plans}
                role={effectiveRole}
                onTenantUpdated={setActiveTenant}
              />
            )}
          </main>
        </div>
      </div>

      {/* Brand Footer Strip */}
      <footer className="bg-[#021540] text-[#dce5f7] text-[11.5px] flex flex-wrap items-center justify-between overflow-hidden print:hidden">
        <div className="px-5 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="font-bold text-white">
            Q-Force India Private Limited | Security &amp; Facility Management
          </span>
          <a href={COMPANY_INFO.primaryPhoneHref} className="inline-flex items-center gap-1 hover:text-white">
            <Phone className="w-3 h-3" /> +91 88611 42868
          </a>
          <a href={COMPANY_INFO.emailHref} className="inline-flex items-center gap-1 hover:text-white">
            <Mail className="w-3 h-3" /> info@q-force.in
          </a>
          <span className="inline-flex items-center gap-1">
            <Globe className="w-3 h-3" /> www.q-force.in
          </span>
        </div>
        <div className="bg-[#96051E] text-white font-extrabold italic tracking-wide px-6 py-2.5 ml-auto text-[12px]">
          Safe · Secure · Smart
        </div>
      </footer>
    </div>
  );
}

export default function ERPPortalRoute({ onNavigate }: ERPPortalPageProps) {
  return (
    <ERPAuthProvider>
      <ERPPortalPage onNavigate={onNavigate} />
    </ERPAuthProvider>
  );
}

