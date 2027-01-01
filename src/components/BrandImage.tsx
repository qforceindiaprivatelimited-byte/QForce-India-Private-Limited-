import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface BrandImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  loading?: 'lazy' | 'eager';
}

export function BrandImage({
  src,
  alt,
  className = '',
  objectPosition = 'center top',
  loading = 'lazy',
}: BrandImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#021a50] to-[#0a3080] text-white/90 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShieldCheck className="w-8 h-8 mb-2 text-[#f1a8b7]" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide max-w-[200px] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={{ objectPosition }}
    />
  );
}
