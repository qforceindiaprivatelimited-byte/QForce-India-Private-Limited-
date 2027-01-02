import { useState } from 'react';
import { ArrowUpRight, Building2, ShieldCheck } from 'lucide-react';
import {
  FACILITY_SERVICES,
  SECURITY_SERVICES,
  type PageRoute,
  type ServiceItem,
} from '../data/siteData';
import { BrandImage } from './BrandImage';

type ServiceFilter = 'all' | 'security' | 'facility';

const SERVICE_TABS: { key: ServiceFilter; label: string }[] = [
  { key: 'all', label: 'All Services (18)' },
  { key: 'security', label: 'Security Services (9)' },
  { key: 'facility', label: 'Facility Services (9)' },
];

interface HomeServicesShowcaseProps {
  onNavigate: (route: PageRoute) => void;
  onRequestQuote: (serviceValue: string) => void;
}

function getImagePosition(service: ServiceItem): string {
  if (service.id === 'escort-security') return 'center 25%';
  if (service.id === 'cctv-amc') return 'center 20%';
  if (service.id === 'event-qrf-security') return 'center 22%';
  if (service.id === 'pantry-deep-clean') return 'center 20%';
  return service.imagePosition || 'center top';
}

export function HomeServicesShowcase({
  onNavigate,
  onRequestQuote,
}: HomeServicesShowcaseProps) {
  const [filter, setFilter] = useState<ServiceFilter>('all');

  const services: ServiceItem[] =
    filter === 'security'
      ? SECURITY_SERVICES
      : filter === 'facility'
      ? FACILITY_SERVICES
      : [...SECURITY_SERVICES, ...FACILITY_SERVICES];

  return (
    <section id="our-services" className="py-20 md:py-24 bg-[#f4f6fa]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-[660px]">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
              Our Services
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-3">
              9 Security &amp; 9 Facility Services under one roof.
            </h2>
            <p className="text-[15px] text-[#5a677e] leading-[1.65]">
              Trained, background-verified uniformed teams deployed across residential communities, corporate offices, commercial hubs, IT parks, and industrial sites.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRequestQuote('Security & Facility Services')}
            className="self-start lg:self-auto inline-flex items-center gap-2 text-[13px] font-semibold text-[#96051E] hover:text-[#700416] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Request combined proposal</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter Bar + Featured Banner Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          <button
            type="button"
            onClick={() => setFilter(filter === 'security' ? 'all' : 'security')}
            className={`group text-left bg-white border overflow-hidden flex flex-col sm:flex-row transition-all duration-200 cursor-pointer ${
              filter === 'security'
                ? 'border-[#96051E] shadow-[0_12px_28px_rgba(150,5,30,0.12)]'
                : 'border-[#e4e8f0] hover:border-[#96051E]/60'
            }`}
          >
            <div className="sm:w-[44%] aspect-[16/10] sm:aspect-auto overflow-hidden bg-[#eaf0f8] shrink-0">
              <BrandImage
                src="/assets/aistudio/step_1055_media_12_41b5a609.jpg"
                alt="Q-Force Security Services"
                objectPosition="center 15%"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 flex flex-col justify-center flex-1">
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#96051E] mb-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>9 Specialized Services</span>
              </div>
              <h3 className="font-display text-[19px] font-bold text-[#0a1a3a] mb-1">
                Security Services
              </h3>
              <p className="text-[13px] text-[#5a677e] leading-[1.55]">
                Apartment, Commercial, Corporate, Industrial, Escort, Gunman, Bodyguard, CCTV AMC &amp; Event Audits.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFilter(filter === 'facility' ? 'all' : 'facility')}
            className={`group text-left bg-white border overflow-hidden flex flex-col sm:flex-row transition-all duration-200 cursor-pointer ${
              filter === 'facility'
                ? 'border-[#032162] shadow-[0_12px_28px_rgba(3,33,98,0.12)]'
                : 'border-[#e4e8f0] hover:border-[#032162]/60'
            }`}
          >
            <div className="sm:w-[44%] aspect-[16/10] sm:aspect-auto overflow-hidden bg-[#eaf0f8] shrink-0">
              <BrandImage
                src="/assets/aistudio/qforce_hero_facility_v2_1795700822361_5fdf490e.webp"
                alt="Q-Force Integrated Facility Management Team"
                objectPosition="center 20%"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 flex flex-col justify-center flex-1">
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#032162] mb-1.5">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>9 Technical &amp; Soft Services</span>
              </div>
              <h3 className="font-display text-[19px] font-bold text-[#0a1a3a] mb-1">
                Facility Management
              </h3>
              <p className="text-[13px] text-[#5a677e] leading-[1.55]">
                Facility Manager, Housekeeping, Gardening, Electrician, Plumber, STP/WTP, Pool Care, Pest Control &amp; Deep Cleaning.
              </p>
            </div>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter Q-Force services"
          className="inline-flex flex-wrap items-center p-1 bg-white border border-[#e4e8f0] mb-8"
        >
          {SERVICE_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? tab.key === 'security'
                      ? 'bg-[#96051E] text-white'
                      : 'bg-[#032162] text-white'
                    : 'text-[#26334c] hover:text-[#032162]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Full Services Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service) => {
            const isSecurity = service.category === 'security';
            return (
              <article
                key={`${service.category}-${service.id}`}
                className="group bg-white border border-[#e4e8f0] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfd8e8] hover:shadow-[0_14px_30px_rgba(3,33,98,0.08)]"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#eaf0f8]">
                  <BrandImage
                    src={service.image}
                    alt={service.title}
                    objectPosition={getImagePosition(service)}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="p-5 flex flex-col flex-1 border-t border-[#e4e8f0]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-[0.08em] ${
                        isSecurity ? 'text-[#96051E]' : 'text-[#032162]'
                      }`}
                    >
                      {isSecurity ? 'Security Service' : 'Facility Service'}
                    </span>
                    <span className="font-display text-[12px] font-bold text-[#8c97aa] tabular-nums">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="font-display text-[18px] font-bold text-[#0a1a3a] leading-snug mb-2">
                    {service.title}
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.6] flex-1 mb-5">
                    {service.summary}
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[#e4e8f0]">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(isSecurity ? 'security' : 'facility')
                      }
                      className="text-[12.5px] font-semibold text-[#032162] hover:text-[#96051E] transition-colors cursor-pointer"
                    >
                      View Scope
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestQuote(service.title)}
                      className={`inline-flex items-center gap-1 text-[12.5px] font-semibold px-3.5 py-2 text-white transition-colors cursor-pointer ${
                        isSecurity
                          ? 'bg-[#96051E] hover:bg-[#700416]'
                          : 'bg-[#032162] hover:bg-[#021540]'
                      }`}
                    >
                      <span>Get Quote</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Category Page Links */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('security')}
            className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Explore All 9 Security Services</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('facility')}
            className="inline-flex items-center gap-2 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer"
          >
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>Explore All 9 Facility Services</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
