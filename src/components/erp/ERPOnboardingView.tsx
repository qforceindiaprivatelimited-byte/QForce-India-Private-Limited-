import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  LogOut,
  MailCheck,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_INFO, type PageRoute } from '../../data/siteData';
import { useERPAuth } from '../../contexts/ERPAuthContext';
import {
  formatINR,
  type BillingCycle,
  type PlanId,
  type TenantInvite,
} from '../../types/erp';

interface ERPOnboardingViewProps {
  onNavigate: (route: PageRoute) => void;
  onOpenSuperAdmin?: () => void;
}

export function ERPOnboardingView({
  onNavigate,
  onOpenSuperAdmin,
}: ERPOnboardingViewProps) {
  const {
    firebaseUser,
    plans,
    pendingInvites,
    isSuperAdmin,
    logout,
    registerCompany,
    acceptInvite,
  } = useERPAuth();

  const [tab, setTab] = useState<'register' | 'invites'>(
    pendingInvites.length > 0 ? 'invites' : 'register'
  );
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [stateName, setStateName] = useState('Karnataka');
  const [address, setAddress] = useState('');
  const [psaraLicense, setPsaraLicense] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [planId, setPlanId] = useState<PlanId>('growth');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !city.trim() || !stateName.trim()) {
      setError('Company name, city, and state are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await registerCompany({
        companyName,
        phone,
        city,
        state: stateName,
        address,
        psaraLicense,
        gstNumber,
        planId,
        billingCycle,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptInvite = async (invite: TenantInvite) => {
    setSubmitting(true);
    setError(null);
    try {
      await acceptInvite(invite);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not accept invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fa] flex flex-col">
      <header className="bg-white border-b border-[#e4e8f0]">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5a677e] hover:text-[#032162] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Website</span>
            </button>
            <img src={COMPANY_INFO.logo} alt="Q-Force" className="h-8 w-auto object-contain" />
          </div>
          <div className="flex items-center gap-3">
            {isSuperAdmin && onOpenSuperAdmin && (
              <button
                type="button"
                onClick={onOpenSuperAdmin}
                className="inline-flex items-center gap-1.5 bg-[#96051E] hover:bg-[#700416] text-white text-[12px] font-semibold px-3.5 py-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Super Admin Console</span>
              </button>
            )}
            <span className="hidden md:inline text-[12px] text-[#5a677e]">
              {firebaseUser?.email}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 border border-[#e4e8f0] hover:bg-[#f4f6fa] text-[#0a1a3a] text-[12px] font-semibold px-3 py-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 max-w-[1160px] mx-auto px-5 md:px-8 w-full">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#96051E]">
            Customer Onboarding
          </p>
          <h1 className="mt-2 text-[28px] md:text-[34px] font-extrabold text-[#032162]">
            Set Up Your Company Account
          </h1>
          <p className="mt-2 text-[14.5px] text-[#5a677e]">
            Register a new security or facility management company to receive an isolated multi-tenant workspace, or accept a pending team invitation.
          </p>
        </div>

        <div className="mt-6 flex items-center gap-2 border-b border-[#e4e8f0]">
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-[13.5px] font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === 'register'
                ? 'border-[#96051E] text-[#032162]'
                : 'border-transparent text-[#5a677e] hover:text-[#032162]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Register New Company</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('invites')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-[13.5px] font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === 'invites'
                ? 'border-[#96051E] text-[#032162]'
                : 'border-transparent text-[#5a677e] hover:text-[#032162]'
            }`}
          >
            <MailCheck className="w-4 h-4" />
            <span>Pending Invites ({pendingInvites.length})</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-4 py-3"
          >
            {error}
          </div>
        )}

        {tab === 'invites' ? (
          <div className="mt-6 bg-white border border-[#e4e8f0] p-6">
            {pendingInvites.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[15px] font-semibold text-[#0a1a3a]">
                  No pending invitations found for {firebaseUser?.email}
                </p>
                <p className="mt-1.5 text-[13px] text-[#5a677e]">
                  Ask your company Admin or HR to send an invite to this Google email, or register a new company workspace above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingInvites.map((invite) => (
                  <div
                    key={invite.inviteId}
                    className="border border-[#e4e8f0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-[16px] font-bold text-[#032162]">
                        {invite.companyName}
                      </h3>
                      <p className="text-[13px] text-[#5a677e] mt-0.5">
                        Assigned role: <strong className="uppercase text-[#0a1a3a]">{invite.role}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleAcceptInvite(invite)}
                      className="bg-[#032162] hover:bg-[#021540] disabled:opacity-60 text-white text-[13px] font-semibold px-5 py-2.5 cursor-pointer"
                    >
                      {submitting ? 'Joining…' : 'Accept & Join Workspace'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#e4e8f0] p-6 space-y-4">
              <h2 className="text-[18px] font-bold text-[#032162]">
                Company Details
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block sm:col-span-2">
                  <span className="text-[12px] font-semibold text-[#35435d]">
                    Company Legal Name *
                  </span>
                  <input
                    required
                    maxLength={120}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Q-Force India Private Limited"
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#35435d]">
                    Phone Number
                  </span>
                  <input
                    maxLength={24}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#35435d]">
                    PSARA Licence No.
                  </span>
                  <input
                    maxLength={80}
                    value={psaraLicense}
                    onChange={(e) => setPsaraLicense(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#35435d]">City *</span>
                  <input
                    required
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#35435d]">State *</span>
                  <input
                    required
                    maxLength={80}
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#35435d]">
                    GST Number
                  </span>
                  <input
                    maxLength={24}
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-[12px] font-semibold text-[#35435d]">
                    Registered Office Address
                  </span>
                  <textarea
                    rows={2}
                    maxLength={260}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, area, PIN code"
                    className="mt-1 w-full border border-[#d6dce8] px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#032162]"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-[#e4e8f0] p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="text-[18px] font-bold text-[#032162]">Select Plan</h2>
                  <div className="inline-flex border border-[#d6dce8] p-0.5 text-[12px]">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-3 py-1 font-semibold cursor-pointer ${
                        billingCycle === 'monthly'
                          ? 'bg-[#032162] text-white'
                          : 'text-[#5a677e]'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      className={`px-3 py-1 font-semibold cursor-pointer ${
                        billingCycle === 'annual'
                          ? 'bg-[#032162] text-white'
                          : 'text-[#5a677e]'
                      }`}
                    >
                      Annual (Save 17%)
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {plans.map((p) => {
                    const selected = planId === p.planId;
                    const price =
                      billingCycle === 'annual' ? p.annualPrice : p.monthlyPrice;
                    return (
                      <button
                        key={p.planId}
                        type="button"
                        onClick={() => setPlanId(p.planId)}
                        className={`w-full text-left border p-3.5 transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#032162] bg-[#032162]/5'
                            : 'border-[#e4e8f0] hover:border-[#b9c5db]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[15px] text-[#032162]">
                            {p.name}
                          </span>
                          <span className="font-extrabold text-[15px] text-[#0a1a3a] tabular-nums">
                            {formatINR(price)}
                            <span className="text-[11px] font-medium text-[#5a677e]">
                              /{billingCycle === 'annual' ? 'yr' : 'mo'}
                            </span>
                          </span>
                        </div>
                        <p className="text-[12px] text-[#5a677e] mt-1">
                          Up to {p.employeeLimit.toLocaleString('en-IN')} staff · {p.siteLimit} sites
                        </p>
                      </button>
                    );
                  })}
                </div>

                <ul className="mt-4 space-y-1.5 text-[12px] text-[#45536b]">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                    <span>Starts with a 14-day full-feature trial</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                    <span>Strict multi-tenant database separation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#128c4b] shrink-0" />
                    <span>You are provisioned as Company Admin</span>
                  </li>
                </ul>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-5 w-full bg-[#96051E] hover:bg-[#700416] disabled:opacity-60 text-white text-[14px] font-semibold py-3 transition-colors cursor-pointer"
                >
                  {submitting ? 'Creating Workspace…' : 'Create Company Account'}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
