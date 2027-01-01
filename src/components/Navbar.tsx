import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, Phone, Mail, MessageCircle, Lock } from 'lucide-react';
import { COMPANY_INFO, buildWhatsAppUrl, type PageRoute } from '../data/siteData';

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'About', route: 'about' },
  { label: 'Security', route: 'security' },
  { label: 'Facility', route: 'facility' },
  { label: 'Lifecycle', route: 'lifecycle' },
  { label: 'Careers', route: 'careers' },
  { label: 'Branches', route: 'branches' },
];

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (route: PageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <div className="bg-[#021540] text-[#d9e2f5] text-[11px] hidden sm:block">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-9 flex items-center gap-6">
          <a
            href={COMPANY_INFO.primaryPhoneHref}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
          >
            <Phone className="w-3 h-3 text-[#f1a8b7]" aria-hidden="true" />
            <span className="tabular-nums">{COMPANY_INFO.primaryPhone}</span>
          </a>
          <a
            href={COMPANY_INFO.emailHref}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
          >
            <Mail className="w-3 h-3 text-[#f1a8b7]" aria-hidden="true" />
            <span>{COMPANY_INFO.email}</span>
          </a>
          <span className="ml-auto text-white font-semibold tracking-[0.1em] text-[10px] uppercase whitespace-nowrap">
            {COMPANY_INFO.certificationLine}
          </span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 bg-white border-b border-[#e4e8f0] transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_6px_24px_rgba(3,33,98,0.09)]' : ''
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 md:h-[76px] flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleNav('home')}
            aria-label="Q-Force India Private Limited Home"
            className="shrink-0 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#032162]"
          >
            <img
              src={COMPANY_INFO.logo}
              alt="Q-Force India Private Limited"
              className="h-10 md:h-[48px] w-auto object-contain"
            />
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 py-1.5 relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#032162] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-[#96051E] after:transition-all after:duration-200 ${
                    active
                      ? 'text-[#96051E] after:w-full'
                      : 'text-[#26334c] hover:text-[#96051E] after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('erp')}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-3.5 xl:px-4 py-2.5 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#032162]"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Portal Login</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-4 xl:px-5 py-2.5 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96051E]"
            >
              <span>Get Quote</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#032162] hover:bg-[#f4f6fa] transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden bg-white border-t border-[#e4e8f0] px-5 pb-6 pt-2 shadow-[0_18px_30px_rgba(9,27,64,0.14)]"
          >
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className={`text-left py-3.5 text-[15px] font-semibold border-b border-[#e4e8f0] transition-colors cursor-pointer ${
                  currentRoute === 'home' ? 'text-[#96051E]' : 'text-[#0a1a3a]'
                }`}
              >
                Home
              </button>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`text-left py-3.5 text-[15px] font-semibold border-b border-[#e4e8f0] transition-colors cursor-pointer ${
                    currentRoute === item.route
                      ? 'text-[#96051E]'
                      : 'text-[#0a1a3a]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleNav('erp')}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-4 py-3 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>ERP Portal Login</span>
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleNav('contact')}
                    className="inline-flex items-center justify-center gap-1.5 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-4 py-3 transition-colors cursor-pointer"
                  >
                    <span>Get Quote</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      'Hello Q-Force India, I would like to enquire about security / facility services.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 bg-[#128c4b] hover:bg-[#0f743e] text-white text-[13px] font-semibold px-4 py-3 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
