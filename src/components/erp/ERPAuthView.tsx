import {
  ArrowLeft,
  Building2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
} from 'lucide-react';
import { COMPANY_INFO, type PageRoute } from '../../data/siteData';
import { useERPAuth } from '../../contexts/ERPAuthContext';
import { PWAInstallButton } from '../PWAInstallButton';

interface ERPAuthViewProps {
  onNavigate: (route: PageRoute) => void;
}

const CAPABILITIES = [
  {
    icon: ShieldCheck,
    title: 'Multi-Tenant Isolation',
    copy: 'Every registered company operates inside a strictly isolated Firestore namespace.',
  },
  {
    icon: Users,
    title: '5-Tier Role Access',
    copy: 'Dedicated permissions for Admin, HR, Accountant, Supervisor, and Employee logins.',
  },
  {
    icon: Wallet,
    title: 'Indian Statutory Payroll',
    copy: 'Automated PF, ESI, PT, overtime, reliever payouts, and printable salary slips.',
  },
  {
    icon: Smartphone,
    title: 'Android & iOS Attendance',
    copy: 'Installable PWA mobile app with live GPS check-in/check-out and shift logging.',
  },
  {
    icon: CreditCard,
    title: 'SaaS Subscriptions',
    copy: 'Monthly and annual plans with company onboarding, invoices, and Super Admin control.',
  },
  {
    icon: Building2,
    title: 'Super Admin Console',
    copy: 'Manage Q-Force India internally while governing all subscribed client companies.',
  },
];

export function ERPAuthView({ onNavigate }: ERPAuthViewProps) {
  const { signInWithGoogle, authError } = useERPAuth();

  return (
    <div className="min-h-screen bg-[#f4f6fa] flex flex-col">
      <header className="bg-white border-b border-[#e4e8f0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5a677e] hover:text-[#032162] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Website</span>
            </button>
            <div className="h-5 w-px bg-[#e4e8f0] hidden sm:block" />
            <img
              src={COMPANY_INFO.logo}
              alt="Q-Force India ERP"
              className="h-8 w-auto object-contain shrink-0"
            />
          </div>
          <PWAInstallButton compact />
        </div>
      </header>

      <main className="flex-1 flex items-center py-10 md:py-16">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#96051E]">
              Multi-Tenant SaaS ERP Platform
            </p>
            <h1 className="mt-3 text-[32px] md:text-[42px] font-extrabold text-[#032162] leading-[1.12] tracking-[-0.02em]">
              Operations, Attendance &amp; Statutory Payroll in One Cloud ERP.
            </h1>
            <p className="mt-4 text-[15px] text-[#5a677e] leading-relaxed max-w-2xl">
              Built for Q-Force India Private Limited and ready for subscription licensing to security and integrated facility management companies across India.
            </p>

            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-white border border-[#e4e8f0] p-4 flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 bg-[#032162]/8 text-[#032162] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-[14px] font-bold text-[#0a1a3a]">{item.title}</h2>
                      <p className="mt-1 text-[12.5px] text-[#5a677e] leading-snug">
                        {item.copy}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-[#e4e8f0] p-7 md:p-9 shadow-[0_20px_50px_rgba(3,33,98,0.08)]">
              <div className="flex items-center gap-3 pb-6 border-b border-[#e4e8f0]">
                <img
                  src="/icon.svg"
                  alt=""
                  className="w-11 h-11 shrink-0"
                />
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#032162]">
                    Q-Force ERP Sign In
                  </h2>
                  <p className="text-[12.5px] text-[#5a677e]">
                    Secure cloud access for all roles &amp; tenants
                  </p>
                </div>
              </div>

              <p className="mt-5 text-[13.5px] text-[#45536b] leading-relaxed">
                Sign in with your verified Google account to access your company workspace, accept a team invitation, register a new company, or open the Super Admin Console.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-4 bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-3.5 py-2.5"
                >
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={signInWithGoogle}
                className="mt-6 w-full inline-flex items-center justify-center gap-3 bg-[#032162] hover:bg-[#021540] text-white text-[14px] font-semibold px-5 py-3.5 transition-colors cursor-pointer"
              >
                <span className="w-5 h-5 bg-white text-[#032162] font-extrabold text-[12px] flex items-center justify-center">
                  G
                </span>
                <span>Continue with Google</span>
              </button>

              <div className="mt-6 pt-5 border-t border-[#e4e8f0] text-[12px] text-[#5a677e] space-y-1.5">
                <p>
                  <strong className="text-[#0a1a3a]">New Company?</strong> Sign in to create your isolated tenant account with a 14-day trial.
                </p>
                <p>
                  <strong className="text-[#0a1a3a]">Invited Staff?</strong> Sign in with the invited email to join your company automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
