import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaInstallContextValue {
  isInstalled: boolean;
  isIos: boolean;
  canPromptNatively: boolean;
  showFirstVisitPopup: boolean;
  showManualGuide: boolean;
  promptInstall: () => Promise<void>;
  dismissFirstVisitPopup: () => void;
  closeManualGuide: () => void;
}

const DISMISSED_KEY = "2puc_pwa_prompt_dismissed";
const INSTALLED_KEY = "2puc_pwa_installed";

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function detectIos(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) &&
    !(window as unknown as { MSStream?: unknown }).MSStream
  );
}

export function PwaInstallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return detectStandalone() || localStorage.getItem(INSTALLED_KEY) === "1";
  });
  const [isIos] = useState<boolean>(() => detectIos());
  const [showFirstVisitPopup, setShowFirstVisitPopup] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = () => {
      if (mediaQuery.matches) {
        setIsInstalled(true);
        setShowFirstVisitPopup(false);
        setShowManualGuide(false);
        localStorage.setItem(INSTALLED_KEY, "1");
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      // If the browser fires beforeinstallprompt, the app is not currently installed
      setIsInstalled(false);
      localStorage.removeItem(INSTALLED_KEY);
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowFirstVisitPopup(false);
      setShowManualGuide(false);
      localStorage.setItem(INSTALLED_KEY, "1");
    };

    if (detectStandalone()) {
      setIsInstalled(true);
      localStorage.setItem(INSTALLED_KEY, "1");
    }

    mediaQuery.addEventListener("change", handleDisplayModeChange);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      mediaQuery.removeEventListener("change", handleDisplayModeChange);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Show first-time visit popup after a brief delay (only if not installed & not dismissed)
  useEffect(() => {
    if (typeof window === "undefined" || isInstalled) return;
    if (localStorage.getItem(DISMISSED_KEY) === "1") return;

    const timer = window.setTimeout(() => {
      setShowFirstVisitPopup(true);
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [isInstalled]);

  const dismissFirstVisitPopup = useCallback(() => {
    setShowFirstVisitPopup(false);
    localStorage.setItem(DISMISSED_KEY, "1");
  }, []);

  const closeManualGuide = useCallback(() => {
    setShowManualGuide(false);
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
        localStorage.setItem(INSTALLED_KEY, "1");
        setShowFirstVisitPopup(false);
      } else {
        dismissFirstVisitPopup();
      }
      setDeferredPrompt(null);
      return;
    }

    // Fallback instructions for iOS Safari or browsers without native prompt ready yet
    setShowFirstVisitPopup(false);
    setShowManualGuide(true);
  }, [deferredPrompt, dismissFirstVisitPopup]);

  return (
    <PwaInstallContext.Provider
      value={{
        isInstalled,
        isIos,
        canPromptNatively: Boolean(deferredPrompt),
        showFirstVisitPopup: showFirstVisitPopup && !isInstalled,
        showManualGuide: showManualGuide && !isInstalled,
        promptInstall,
        dismissFirstVisitPopup,
        closeManualGuide,
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error("usePwaInstall must be used within PwaInstallProvider");
  }
  return ctx;
}
