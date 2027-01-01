import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export function PWAInstallButton({ compact = false, className = '' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 bg-[#032162] hover:bg-[#021540] text-white font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2.5 text-[13px]'
        } ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Install Mobile App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 border border-[#032162]/30 bg-white hover:bg-[#f4f6fa] text-[#032162] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2.5 text-[13px]'
          } ${className}`}
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#021540]/60 p-4">
            <div className="w-full max-w-sm bg-white border border-[#e4e8f0] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-[18px] font-bold text-[#032162]">
                  Install Q-Force ERP on iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="p-1 text-[#5a677e] hover:text-[#0a1a3a] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-[14px] text-[#35435d] list-decimal list-inside">
                <li>
                  Tap the <strong>Share</strong> icon in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to launch Employee Attendance like a native app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold py-2.5 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
