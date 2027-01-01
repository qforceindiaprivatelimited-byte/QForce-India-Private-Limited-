import { ChevronRight } from 'lucide-react';
import type { PageRoute } from '../data/siteData';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  currentLabel: string;
  onNavigate: (route: PageRoute) => void;
  action?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  currentLabel,
  onNavigate,
  action,
}: PageHeaderProps) {
  return (
    <section className="relative bg-gradient-to-br from-[#021540] via-[#032162] to-[#0a3080] text-white py-14 md:py-20 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(150,5,30,0.22),transparent_45%)]"
      />
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 md:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[12px] text-[#cbd5e8] mb-5"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          <span className="text-white font-medium">{currentLabel}</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[740px]">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#f5b4c1] mb-3">
              {eyebrow}
            </p>
            <h1 className="font-display font-bold text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.1] tracking-[-0.028em] mb-4">
              {title}
            </h1>
            <p className="text-[15px] md:text-[17px] text-[#d9e2f5] leading-[1.65] max-w-[650px]">
              {description}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </section>
  );
}
