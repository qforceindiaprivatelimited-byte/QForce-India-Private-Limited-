import { useState, useEffect, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  BENGALURU_ZONES,
  COMPANY_INFO,
  OPEN_POSITIONS,
  buildWhatsAppUrl,
  type PageRoute,
} from '../data/siteData';
import { PageHeader } from '../components/PageHeader';

interface WalkInSlip {
  slipNumber: string;
  fullName: string;
  mobile: string;
  position: string;
  age: string;
  experience: string;
  zone: string;
  generatedAt: string;
}

const EXPERIENCE_OPTIONS = [
  'Fresher (0 Years)',
  '1–3 Years',
  '3–5 Years',
  '5+ Years / Ex-Serviceman',
];

const STORAGE_KEY = 'qforce_walkin_slip_v1';

interface CareersPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function CareersPage({ onNavigate }: CareersPageProps) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [position, setPosition] = useState(OPEN_POSITIONS[0].roleValue);
  const [age, setAge] = useState('');
  const [experience, setExperience] = useState('1–3 Years');
  const [zone, setZone] = useState(BENGALURU_ZONES[0]);
  const [error, setError] = useState('');
  const [slip, setSlip] = useState<WalkInSlip | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSlip(JSON.parse(saved) as WalkInSlip);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleApplyWalkIn = (roleValue: string) => {
    setPosition(roleValue);
    setSlip(null);
    const el = document.getElementById('walkin-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    const ageNum = Number(age);
    if (!age.trim() || Number.isNaN(ageNum) || ageNum < 18 || ageNum > 62) {
      setError('Please enter a valid age between 18 and 62.');
      return;
    }

    setError('');
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const newSlip: WalkInSlip = {
      slipNumber: `QF-WI-${now.getFullYear()}-${randomPart}`,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      position,
      age: String(ageNum),
      experience,
      zone,
      generatedAt: now.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setSlip(newSlip);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newSlip));
    } catch {
      // Ignore storage errors
    }
  };

  const handleNewSlip = () => {
    setSlip(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Careers & Direct Hiring"
        title="Build Your Career with Timely Salary, PF & ESIC."
        description="Direct hiring for Security Guards, Supervisors, Facility Managers, Housekeeping Associates, Electricians, Plumbers, STP Operators, Pool Technicians & Gardeners. Zero recruitment fees."
        currentLabel="Careers"
        onNavigate={onNavigate}
        action={
          <div className="flex flex-wrap gap-3">
            <a
              href={`${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
                'Career Application - Q-Force India'
              )}`}
              className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Apply via Email</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                'Hello Q-Force HR Team, I am interested in a walk-in interview opportunity.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#169b53] hover:bg-[#128044] text-white text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp HR</span>
            </a>
          </div>
        }
      />

      <section className="py-16 md:py-24 bg-[#f4f6fa]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-2">
                Open Positions
              </p>
              <h2 className="text-[clamp(1.85rem,3.2vw,2.6rem)] font-bold text-[#0a1a3a] leading-tight">
                Active Walk-In &amp; Direct Openings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lifecycle')}
              className="self-start md:self-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#032162] hover:text-[#96051E] cursor-pointer"
            >
              <span>View 8-Stage Hiring to Exit SOP</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {OPEN_POSITIONS.map((job) => (
              <article
                key={job.id}
                className="bg-white border border-[#e4e8f0] border-t-2 border-t-[#032162] p-6 md:p-7 flex flex-col"
              >
                <p className="text-[12px] font-medium text-[#5a677e] mb-2">
                  {job.shiftInfo}
                </p>
                <h3 className="text-[21px] font-bold text-[#0a1a3a] leading-snug mb-2">
                  {job.title}
                </h3>
                <div className="flex items-start gap-2 text-[13px] font-semibold text-[#032162] mb-4">
                  <MapPin
                    className="w-4 h-4 text-[#96051E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{job.locations}</span>
                </div>

                <ul className="space-y-2 mb-5 flex-1">
                  {job.requirements.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2 text-[13px] text-[#26334c]"
                    >
                      <Check
                        className="w-4 h-4 text-[#96051E] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>

                <div className="bg-[#f4f6fa] border border-[#e4e8f0] px-4 py-3 text-[12px] text-[#26334c] mb-5">
                  <span className="font-bold text-[#0a1a3a]">Documents: </span>
                  {job.documents}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleApplyWalkIn(job.roleValue)}
                    className="inline-flex items-center gap-1.5 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                  >
                    <span>Apply Walk-In</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={`${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
                      `Job Application - ${job.title}`
                    )}`}
                    className="inline-flex items-center gap-1.5 border border-[#d6dce8] hover:bg-[#f4f6fa] text-[#0a1a3a] text-[13px] font-semibold px-5 py-2.5 transition-colors"
                  >
                    <span>Email Resume</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="walkin-form" className="py-16 md:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 bg-[#f4f6fa] border border-[#e4e8f0] p-6 md:p-8">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#96051E] mb-2">
              Online Walk-In Registration
            </p>
            <h2 className="text-[24px] md:text-[26px] font-bold text-[#0a1a3a] mb-2">
              Candidate Registration Form
            </h2>
            <p className="text-[14px] text-[#5a677e] mb-6">
              Register online to receive your walk-in slip number before visiting
              our Varthur recruitment desk.
            </p>

            {slip ? (
              <div className="bg-white border-2 border-[#032162] p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#e4e8f0] mb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#96051E]">
                      Walk-In Interview Slip Generated
                    </p>
                    <h3 className="font-display font-bold text-[22px] text-[#032162] tabular-nums">
                      {slip.slipNumber}
                    </h3>
                  </div>
                  <span className="text-[12px] text-[#5a677e] tabular-nums">
                    {slip.generatedAt}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-[13px] mb-5">
                  <div>
                    <dt className="text-[#5a677e]">Candidate Name</dt>
                    <dd className="font-semibold text-[#0a1a3a]">
                      {slip.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5a677e]">Mobile Number</dt>
                    <dd className="font-semibold text-[#0a1a3a] tabular-nums">
                      {slip.mobile}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5a677e]">Position Applying For</dt>
                    <dd className="font-semibold text-[#0a1a3a]">
                      {slip.position}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5a677e]">Age / Experience</dt>
                    <dd className="font-semibold text-[#0a1a3a] tabular-nums">
                      {slip.age} yrs · {slip.experience}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[#5a677e]">Preferred Zone</dt>
                    <dd className="font-semibold text-[#0a1a3a]">{slip.zone}</dd>
                  </div>
                </dl>

                <div className="bg-[#f4f6fa] border border-[#e4e8f0] p-4 text-[12px] text-[#26334c] mb-5">
                  <p className="font-bold text-[#0a1a3a] mb-1">
                    Please carry these original documents + copies:
                  </p>
                  <p>
                    Aadhaar Card, PAN Card, Bank Passbook copy, 4 Passport
                    Photos, Educational / ITI Certificate (and Discharge Book for
                    Ex-Servicemen). Zero recruitment fee.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-4 py-2.5 transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>Print Slip</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello Q-Force HR, I have registered for Walk-In Interview.\nSlip No: ${slip.slipNumber}\nName: ${slip.fullName}\nMobile: ${slip.mobile}\nPosition: ${slip.position}\nAge: ${slip.age}\nExperience: ${slip.experience}\nZone: ${slip.zone}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#169b53] hover:bg-[#128044] text-white text-[13px] font-semibold px-4 py-2.5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Share with HR</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleNewSlip}
                    className="inline-flex items-center gap-1.5 border border-[#d6dce8] hover:bg-[#f4f6fa] text-[#0a1a3a] text-[13px] font-semibold px-4 py-2.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Register Another</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter full name"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Mobile Number *
                    </span>
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 9XXXX XXXXX"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162] tabular-nums"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#0a1a3a]">
                    Position Applying For
                  </span>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] focus:outline-none focus:border-[#032162]"
                  >
                    {OPEN_POSITIONS.map((opt) => (
                      <option key={opt.id} value={opt.roleValue}>
                        {opt.title}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Age (Years) *
                    </span>
                    <input
                      type="number"
                      min={18}
                      max={62}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 28"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162] tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Experience
                    </span>
                    <select
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] focus:outline-none focus:border-[#032162]"
                    >
                      {EXPERIENCE_OPTIONS.map((exp) => (
                        <option key={exp} value={exp}>
                          {exp}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#0a1a3a]">
                    Preferred Bengaluru Zone
                  </span>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] focus:outline-none focus:border-[#032162]"
                  >
                    {BENGALURU_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="text-[13px] font-medium text-[#96051E]"
                  >
                    {error}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[14px] font-semibold px-6 py-3 transition-colors cursor-pointer"
                  >
                    <span>Generate Walk-In Slip</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={`${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
                      `Resume Submission - ${position}`
                    )}`}
                    className="inline-flex items-center gap-2 bg-white border border-[#d6dce8] hover:bg-[#f4f6fa] text-[#0a1a3a] text-[13px] font-semibold px-5 py-3 transition-colors"
                  >
                    <span>Email Resume to {COMPANY_INFO.email}</span>
                  </a>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#02184a] text-white p-6 md:p-8">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#f5b4c1] mb-2">
              Varthur Recruitment Office
            </p>
            <h3 className="text-[22px] font-bold mb-5">
              Visit our Head Office Walk-In Desk
            </h3>

            <div className="space-y-4 text-[14px] text-[#d9e2f5] mb-6">
              <div className="flex gap-3">
                <MapPin
                  className="w-4 h-4 text-[#f5b4c1] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <p className="leading-[1.65]">{COMPANY_INFO.headOffice}</p>
              </div>
              <div className="flex gap-3">
                <Phone
                  className="w-4 h-4 text-[#f5b4c1] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <div className="tabular-nums space-y-0.5">
                  <a
                    href={COMPANY_INFO.primaryPhoneHref}
                    className="block hover:text-white transition-colors"
                  >
                    {COMPANY_INFO.primaryPhone}
                  </a>
                  <a
                    href={COMPANY_INFO.secondaryPhoneHref}
                    className="block hover:text-white transition-colors"
                  >
                    {COMPANY_INFO.secondaryPhone}
                  </a>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail
                  className="w-4 h-4 text-[#f5b4c1] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <a
                  href={COMPANY_INFO.emailHref}
                  className="hover:text-white transition-colors"
                >
                  {COMPANY_INFO.email}
                </a>
              </div>
            </div>

            <div className="border-t border-white/15 pt-5 mb-6 text-[13px] text-[#cbd5e8] leading-[1.6]">
              Zero recruitment fees charged to candidates. Timely bank-transfer
              salary with EPF &amp; ESIC benefits.
            </div>

            <a
              href={COMPANY_INFO.headOfficeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f4f6fa] text-[#032162] text-[13px] font-semibold py-3 transition-colors"
            >
              <span>Google Maps Directions</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
