import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { OPERATIONS_GALLERY, type GalleryItem } from '../data/siteData';
import { BrandImage } from './BrandImage';

type FilterKey = 'all' | 'security' | 'housekeeping';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All Operations' },
  { key: 'security', label: 'Security & Drills' },
  { key: 'housekeeping', label: 'Housekeeping Teams' },
];

export function OperationsGallery() {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const items: GalleryItem[] =
    filter === 'all'
      ? OPERATIONS_GALLERY
      : OPERATIONS_GALLERY.filter((item) => item.category === filter);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, items.length]);

  const activePhoto = lightboxIndex !== null ? items[lightboxIndex] : null;

  return (
    <section id="operations" className="py-20 md:py-24 bg-[#f4f6fa]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-[600px]">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-[#96051E] mb-3">
              On-Ground Readiness
            </p>
            <h2 className="text-[clamp(1.9rem,3.3vw,2.75rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-3">
              Briefings, drills, and deployed teams.
            </h2>
            <p className="text-[#5a677e] text-[15px] leading-[1.65]">
              Regular turnout inspections, fire-safety demonstrations, and site
              housekeeping briefings maintain consistent standards across locations.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter operations photos"
            className="inline-flex items-center p-1 bg-white border border-[#e4e8f0] self-start md:self-auto"
          >
            {FILTERS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.key);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#032162] text-white'
                      : 'text-[#26334c] hover:text-[#032162]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => (
            <figure
              key={item.id}
              onClick={() => setLightboxIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxIndex(idx);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Open photo: ${item.title}`}
              className="group relative bg-white border border-[#e4e8f0] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#032162]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#eaf0f8]">
                <BrandImage
                  src={item.image}
                  alt={item.title}
                  objectPosition={item.imagePosition || 'center 20%'}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="p-4 border-t border-[#e4e8f0]">
                <div className="text-[11px] font-medium text-[#5a677e] mb-1">
                  {item.category === 'security' ? 'Security Operations' : 'Housekeeping'} ·{' '}
                  {item.location}
                </div>
                <div className="text-[14px] font-bold text-[#0a1a3a] leading-snug">
                  {item.title}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#021540]/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-[960px] bg-white overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#021540] flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={activePhoto.image}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery view"
                className="absolute top-3 right-3 w-10 h-10 bg-black/55 hover:bg-black/80 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + items.length) % items.length)
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/55 hover:bg-black/80 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % items.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/55 hover:bg-black/80 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <div className="px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[12px] text-[#5a677e]">
                  {activePhoto.category === 'security'
                    ? 'Security Operations'
                    : 'Housekeeping'}{' '}
                  · {activePhoto.location}
                </p>
                <h3 className="text-[16px] font-bold text-[#0a1a3a]">
                  {activePhoto.title}
                </h3>
              </div>
              <span className="text-[12px] font-semibold text-[#5a677e] tabular-nums shrink-0">
                {lightboxIndex + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
