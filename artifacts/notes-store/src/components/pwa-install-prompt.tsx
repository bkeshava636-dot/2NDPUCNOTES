import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Download, Share, PlusSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/lib/pwa-install-context";

function isExcludedRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  );
}

export function PwaInstallPrompt() {
  const [location] = useLocation();
  const {
    isInstalled,
    isIos,
    showFirstVisitPopup,
    showManualGuide,
    promptInstall,
    dismissFirstVisitPopup,
    closeManualGuide,
  } = usePwaInstall();
  const manualDialogRef = useRef<HTMLDivElement | null>(null);
  const manualCloseRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!showManualGuide) return undefined;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    manualCloseRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeManualGuide();
        return;
      }
      if (e.key === "Tab" && manualDialogRef.current) {
        const focusable = manualDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [showManualGuide, closeManualGuide]);

  if (isInstalled || isExcludedRoute(location)) {
    return null;
  }

  if (showManualGuide) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Install 2PUC App Instructions"
        className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/45 p-4"
        onClick={closeManualGuide}
      >
        <div
          ref={manualDialogRef}
          className="w-full max-w-sm rounded-2xl border border-border bg-white dark:bg-[#151D2E] p-5 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/icon-192.png"
                alt="2PUC App"
                className="h-11 w-11 rounded-xl border border-border object-cover shrink-0"
              />
              <div>
                <h3 className="text-sm font-bold text-[#14213D] dark:text-[#F1F5F9]">
                  Install 2PUC &amp; KCET App
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Quick access from your home screen
                </p>
              </div>
            </div>
            <button
              ref={manualCloseRef}
              type="button"
              onClick={closeManualGuide}
              aria-label="Close install instructions"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5BEA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {isIos ? (
            <ol className="space-y-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]">
              <li className="flex items-center gap-2.5">
                <Share className="h-4 w-4 text-[#2F5BEA] shrink-0" />
                <span>
                  Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <PlusSquare className="h-4 w-4 text-[#2F5BEA] shrink-0" />
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="space-y-2 text-xs text-[#334155] dark:text-[#CBD5E1] list-decimal pl-4">
              <li>Open your browser menu (⋮ in Chrome/Edge).</li>
              <li>
                Tap <strong>Install app</strong> or{" "}
                <strong>Add to Home screen</strong>.
              </li>
            </ol>
          )}

          <Button
            type="button"
            onClick={closeManualGuide}
            className="w-full min-h-[44px] bg-[#2F5BEA] hover:bg-[#244BC4] text-white text-xs font-semibold rounded-xl"
          >
            Got it
          </Button>
        </div>
      </div>
    );
  }

  if (!showFirstVisitPopup) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="Install 2PUC App"
      data-testid="pwa-install-popup"
      className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] sm:inset-x-auto sm:left-4 sm:bottom-6 z-[60] sm:w-[340px] rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-4 shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <img
          src="/icon-192.png"
          alt="2PUC App"
          className="h-11 w-11 rounded-xl border border-[#E2E8F0] dark:border-[#293548] object-cover shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-[#14213D] dark:text-[#F1F5F9] leading-snug">
              Install 2PUC &amp; KCET App
            </h3>
            <button
              type="button"
              onClick={dismissFirstVisitPopup}
              aria-label="Dismiss install prompt"
              className="inline-flex h-7 w-7 -mt-1 -mr-1 items-center justify-center rounded-md text-[#64748B] hover:bg-muted shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            Add 2PUC to your home screen for one-tap access to notes, PYQs &amp; KSEAB updates.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => void promptInstall("popup")}
              className="flex-1 min-h-[40px] bg-[#2F5BEA] hover:bg-[#244BC4] text-white text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Install App</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={dismissFirstVisitPopup}
              className="min-h-[40px] text-xs font-semibold rounded-xl border-[#CBD5E1] dark:border-[#293548]"
            >
              Not now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
