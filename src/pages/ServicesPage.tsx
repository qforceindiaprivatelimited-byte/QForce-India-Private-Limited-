import { useState, useEffect } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import type { PageRoute, ServiceItem } from '../data/siteData';
import { PageHeader } from '../components/PageHeader';
import { BrandImage } from '../components/BrandImage';
import { AssuredGrid } from '../components/AssuredGrid';

interface ServicesPageProps {
  category: 'security' | 'facility';
  services: ServiceItem[];
  onNavigate: (route: PageRoute) => void;
  onRequestQuote: (serviceValue: string) => void;
}

export function ServicesPage({
  category,
  services,
  onNavigate,
  onRequestQuote,
}: ServicesPageProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null
  );

  useEffect(() => {
    setSelectedService(null);
  }, [category]);

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  const isSecurity = category === 'security';
  const quoteLabel = isSecurity ? 'Security Services' : 'Facility Services';

  return (
    <>
      <PageHeader
        eyebrow={
          isSecurity
            ? '9 Specialized Security Services'
            : '9 Technical & Soft-Facility Services'
        }
        title={
          isSecurity
            ? 'Security Services & Complete Scope of Work.'
            : 'Integrated Facility Management Services.'
        }
        description={
          isSecurity
            ? 'PSARA-licenced guarding, escort, close-protection, armed security, CCTV AMC, and night-patrol supervision backed by written post orders and 24/7 Operations Control Room support.'
            : 'Spotless housekeeping, dedicated facility managers, MEP electricians, plumbers, STP/WTP operators, swimming pool care, pest control, gardening, and deep cleaning under one unified contract.'
        }
        currentLabel={isSecurity ? 'Security Services' : 'Facility Services'}
        onNavigate={onNavigate}
        action={
          <button
            type="button"
            onClick={() => onRequestQuote(quoteLabel)}
            className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Request Proposal</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        }
      />

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#e4e8f0]">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#96051E] mb-1.5">
                Full Service Scope ({services.length} Services)
              </p>
              <h2 className="text-[24px] md:text-[30px] font-bold text-[#0a1a3a] leading-tight">
                Select any service card to inspect detailed duties &amp; compliance.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(isSecurity ? 'facility' : 'security')}
              className="self-start md:self-auto text-[13px] font-semibold text-[#032162] hover:text-[#96051E] transition-colors whitespace-nowrap cursor-pointer"
            >
              Switch to {isSecurity ? 'Facility Services (9)' : 'Security Services (9)'} →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <article
                key={service.id}
                onClick={() => setSelectedService(service)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedService(service);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect scope for ${service.title}`}
                className="group bg-white border border-[#e4e8f0] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(3,33,98,0.10)] hover:border-[#cfd8e8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#032162]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#eaf0f8]">
                  <BrandImage
                    src={service.image}
                    alt={`Q-Force ${service.title}`}
                    objectPosition={service.imagePosition || 'center top'}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <span className="text-[11px] font-bold text-[#96051E] tracking-[0.06em] tabular-nums mb-1.5">
                    {service.number}.
                  </span>
                  <h3 className="text-[19px] font-bold text-[#0a1a3a] leading-snug mb-2 group-hover:text-[#032162] transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.6] mb-4">
                    {service.summary}
                  </p>
                  <ul className="space-y-1.5 mb-5 flex-1">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[12px] text-[#26334c]"
                      >
                        <Check
                          className="w-3.5 h-3.5 text-[#96051E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3.5 border-t border-[#e4e8f0] flex items-center justify-between text-[12px] font-semibold">
                    <span className="text-[#032162] group-hover:text-[#96051E] transition-colors inline-flex items-center gap-1">
                      <span>View full scope</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-[#5a677e] font-normal">SOP included</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 p-6 md:p-8 bg-[#f4f6fa] border border-[#e4e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h3 className="text-[19px] font-bold text-[#0a1a3a] mb-1">
                Combine Security &amp; Facility under one unified contract.
              </h3>
              <p className="text-[14px] text-[#5a677e]">
                One supervisor chain, audit-ready EPF/ESIC proofs, and a single
                monthly invoice tailored to your site.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRequestQuote('Security & Facility Services')}
              className="inline-flex items-center justify-center gap-2 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-6 py-3 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Get Combined Quote</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <AssuredGrid tone="pale" />

      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-[#021540]/80 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-scope-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="bg-white w-full max-w-[880px] max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 shadow-[0_24px_60px_rgba(2,21,64,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-5 bg-[#eaf0f8] min-h-[260px]">
              <BrandImage
                src={selectedService.image}
                alt={`Q-Force ${selectedService.title}`}
                objectPosition={selectedService.imagePosition || 'center top'}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-7 p-6 md:p-8 flex flex-col">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#96051E] mb-1">
                    {isSecurity ? 'Security Services' : 'Facility Services'} ·{' '}
                    {selectedService.number}
                  </p>
                  <h3
                    id="service-scope-title"
                    className="text-[22px] md:text-[25px] font-bold text-[#0a1a3a] leading-tight"
                  >
                    {selectedService.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  aria-label="Close service scope"
                  className="w-9 h-9 inline-flex items-center justify-center text-[#5a677e] hover:text-[#0a1a3a] hover:bg-[#f4f6fa] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-[14px] text-[#5a677e] leading-[1.65] mb-5">
                {selectedService.summary}
              </p>

              <div className="bg-[#f4f6fa] border border-[#e4e8f0] px-4 py-3 mb-5 text-[13px]">
                <span className="font-semibold text-[#032162]">
                  Deployment model:{' '}
                </span>
                <span className="text-[#26334c]">
                  {selectedService.scope.deployment}
                </span>
              </div>

              <div className="space-y-5 mb-6 flex-1">
                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#032162] mb-2.5">
                    Daily Scope of Work
                  </h4>
                  <ul className="space-y-2">
                    {selectedService.scope.dailyDuties.map((duty) => (
                      <li
                        key={duty}
                        className="flex items-start gap-2.5 text-[13px] text-[#0a1a3a]"
                      >
                        <Check
                          className="w-4 h-4 text-[#96051E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{duty}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#032162] mb-2.5">
                    Compliance &amp; Audit Assurance
                  </h4>
                  <ul className="space-y-2">
                    {selectedService.scope.compliance.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-start gap-2.5 text-[13px] text-[#0a1a3a]"
                      >
                        <Check
                          className="w-4 h-4 text-[#032162] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e4e8f0]">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedService.title;
                    setSelectedService(null);
                    onRequestQuote(target);
                  }}
                  className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                >
                  <span>Request Quote for This Service</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="px-4 py-2.5 text-[13px] font-semibold text-[#26334c] hover:bg-[#f4f6fa] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
