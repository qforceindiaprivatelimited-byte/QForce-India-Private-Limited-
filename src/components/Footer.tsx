import { COMPANY_INFO, type PageRoute } from '../data/siteData';

const QUICK_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About Q-Force', route: 'about' },
  { label: 'Security Services (9)', route: 'security' },
  { label: 'Facility Services (9)', route: 'facility' },
  { label: 'Hiring to Exit SOP', route: 'lifecycle' },
  { label: 'Careers & Walk-In', route: 'careers' },
  { label: 'Our Branches (12)', route: 'branches' },
  { label: 'Contact & Quote', route: 'contact' },
];

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#021540] text-white">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
        <div className="md:col-span-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-block bg-white px-3 py-2 mb-5 cursor-pointer"
          >
            <img
              src={COMPANY_INFO.logo}
              alt="Q-Force India Private Limited"
              className="h-10 w-auto object-contain"
            />
          </button>
          <p className="text-[13px] text-[#c3cee2] leading-[1.7] max-w-[350px] mb-3">
            PSARA Licenced &amp; ISO 9001-2015 Certified security and Integrated
            Facility Management company headquartered in Varthur, Bengaluru,
            serving India since {COMPANY_INFO.established}.
          </p>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#f1a8b7]">
            {COMPANY_INFO.tagline}
          </p>
        </div>

        <div className="md:col-span-3">
          <h4 className="font-display text-[14px] font-bold text-white mb-4">
            Pages
          </h4>
          <ul className="space-y-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.route}>
                <button
                  type="button"
                  onClick={() => onNavigate(link.route)}
                  className="text-[13px] text-[#c3cee2] hover:text-white transition-colors cursor-pointer text-left"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="font-display text-[14px] font-bold text-white mb-4">
            Varthur Head Office
          </h4>
          <address className="not-italic text-[13px] text-[#c3cee2] leading-[1.7] space-y-3">
            <p>{COMPANY_INFO.headOffice}</p>
            <p className="tabular-nums">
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
            </p>
            <p>
              <a
                href={COMPANY_INFO.emailHref}
                className="block hover:text-white transition-colors"
              >
                {COMPANY_INFO.email}
              </a>
              <a
                href={COMPANY_INFO.websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-white transition-colors"
              >
                {COMPANY_INFO.website}
              </a>
            </p>
          </address>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#9fadc6]">
          <span>
            © {year} {COMPANY_INFO.name}. All rights reserved.
          </span>
          <span>Security &amp; Integrated Facility Management</span>
        </div>
      </div>
    </footer>
  );
}
