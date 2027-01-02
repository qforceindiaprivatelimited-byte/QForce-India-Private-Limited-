import { useState, type FormEvent } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  ArrowUpRight,
  MessageCircle,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';
import {
  COMPANY_INFO,
  FACILITY_SERVICES,
  SECURITY_SERVICES,
  buildWhatsAppUrl,
  type PageRoute,
} from '../data/siteData';
import { PageHeader } from '../components/PageHeader';
import { BranchesShowcase } from '../components/BranchesShowcase';
import { FAQSection } from '../components/FAQSection';

const SERVICE_GROUPS = [
  {
    label: 'Packages',
    options: [
      'Security & Facility Services',
      'Security Services',
      'Facility Services',
      'Careers',
      'Other',
    ],
  },
  {
    label: 'Security Services (9)',
    options: SECURITY_SERVICES.map((s) => s.title),
  },
  {
    label: 'Facility Services (9)',
    options: FACILITY_SERVICES.map((s) => s.title),
  },
];

interface ContactPageProps {
  selectedService: string;
  onServiceChange: (value: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export function ContactPage({
  selectedService,
  onServiceChange,
  onNavigate,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const buildSummary = () =>
    [
      `Name: ${name.trim()}`,
      `Company / Society: ${company.trim() || 'Not specified'}`,
      `Phone: ${phone.trim()}`,
      `Email: ${email.trim() || 'Not specified'}`,
      `Service Required: ${selectedService}`,
      `Message: ${message.trim()}`,
    ].join('\n');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please describe your site location or requirement.');
      return;
    }
    setError('');
    setSubmitted(true);
    window.location.href = `mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
      `Website Enquiry - ${selectedService} (${name.trim()})`
    )}&body=${encodeURIComponent(buildSummary())}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSummary());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact Q-Force India"
        title="Let's Discuss Your Security & Facility Needs."
        description="Reach our 24/7 Operations Control Room or request a tailored site survey and quote covering any of our 9 security and 9 facility services."
        currentLabel="Contact & Quote"
        onNavigate={onNavigate}
        action={
          <a
            href={buildWhatsAppUrl(
              `Hello Q-Force India, I would like a quote for: ${selectedService}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#169b53] hover:bg-[#128044] text-white text-[13px] font-semibold px-6 py-3 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp Enquiry</span>
          </a>
        }
      />

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-[24px] font-bold text-[#0a1a3a] mb-2">
                24/7 Operations &amp; Support Desk
              </h2>
              <p className="text-[14px] text-[#5a677e] leading-[1.65]">
                Speak directly with our team for rapid mobilization (24–48 hrs),
                apartment committee proposals, or corporate tenders.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-[#fdf2f4] text-[#96051E] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#0a1a3a]">
                    Varthur Head Office
                  </div>
                  <p className="text-[13px] text-[#5a677e] mt-1 leading-[1.6]">
                    {COMPANY_INFO.headOffice}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-[#fdf2f4] text-[#96051E] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#0a1a3a]">
                    Helpline Numbers
                  </div>
                  <div className="text-[13px] text-[#5a677e] mt-1 space-y-0.5 tabular-nums">
                    <a
                      href={COMPANY_INFO.primaryPhoneHref}
                      className="block hover:text-[#96051E]"
                    >
                      {COMPANY_INFO.primaryPhone}
                    </a>
                    <a
                      href={COMPANY_INFO.secondaryPhoneHref}
                      className="block hover:text-[#96051E]"
                    >
                      {COMPANY_INFO.secondaryPhone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-[#fdf2f4] text-[#96051E] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#0a1a3a]">
                    Email
                  </div>
                  <a
                    href={COMPANY_INFO.emailHref}
                    className="block text-[13px] text-[#5a677e] hover:text-[#96051E] mt-1"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-[#fdf2f4] text-[#96051E] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#0a1a3a]">
                    Website
                  </div>
                  <a
                    href={COMPANY_INFO.websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-[13px] text-[#5a677e] hover:text-[#96051E] mt-1"
                  >
                    {COMPANY_INFO.website}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#f4f6fa] border border-[#e4e8f0] p-6 md:p-8">
            <h3 className="text-[20px] font-bold text-[#0a1a3a] mb-6">
              Request a Proposal / Quote
            </h3>

            {submitted ? (
              <div className="bg-white border border-[#e4e8f0] p-6">
                <div className="flex items-start gap-3 mb-4">
                  <CheckCircle2 className="w-5 h-5 text-[#032162] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[16px] font-bold text-[#0a1a3a]">
                      Enquiry ready for {COMPANY_INFO.email}
                    </h4>
                    <p className="text-[13px] text-[#5a677e] mt-1">
                      Your email draft should open automatically. You can also
                      send this summary directly on WhatsApp or copy it below.
                    </p>
                  </div>
                </div>
                <pre className="text-[12px] text-[#26334c] bg-[#f4f6fa] p-4 whitespace-pre-wrap font-sans border border-[#e4e8f0] mb-4">
                  {buildSummary()}
                </pre>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(buildSummary())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#169b53] hover:bg-[#128044] text-white text-[13px] font-semibold px-4 py-2.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-4 py-2.5 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2.5 text-[13px] font-semibold text-[#26334c] hover:bg-[#f4f6fa] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Your name *
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Company / Society
                    </span>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Organization name"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Phone number *
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162] tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#0a1a3a]">
                      Email address
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162]"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#0a1a3a]">
                    Service required
                  </span>
                  <select
                    value={selectedService}
                    onChange={(e) => onServiceChange(e.target.value)}
                    className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] focus:outline-none focus:border-[#032162]"
                  >
                    {SERVICE_GROUPS.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[12px] font-semibold text-[#0a1a3a]">
                    Site details &amp; requirements *
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="City/area, property type, approximate headcount or shifts"
                    className="mt-1.5 w-full bg-white border border-[#d6dce8] px-3.5 py-2.5 text-[14px] text-[#0a1a3a] placeholder:text-[#8c97aa] resize-y focus:outline-none focus:border-[#032162]"
                  />
                </label>

                {error && (
                  <p role="alert" className="text-[13px] font-medium text-[#96051E]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[14px] font-semibold px-6 py-3 transition-colors cursor-pointer"
                >
                  <span>Send Enquiry</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <BranchesShowcase />

      <FAQSection tone="pale" />

      <iframe
        title="Q-Force Head Office Varthur Bengaluru Map"
        src={`https://www.google.com/maps?q=${encodeURIComponent(
          COMPANY_INFO.headOffice
        )}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-[360px] border-0 block border-t border-[#e4e8f0]"
      />
    </>
  );
}
