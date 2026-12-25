import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { buildApiUrl } from "@/lib/api";

type InstallSource = "popup" | "topbar" | "browser";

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
  promptInstall: (source?: InstallSource) => Promise<void>;
  dismissFirstVisitPopup: () => void;
  closeManualGuide: () => void;
}

const DISMISSED_KEY = "2puc_pwa_prompt_dismissed";
const INSTALLED_KEY = "2puc_pwa_installed";
const TRACKED_KEY = "2puc_pwa_install_tracked";
const VISITOR_KEY = "2puc_visitor_id";

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or SecurityError in restricted browsers
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}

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
  const isTouchMac =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return (
    (/iPad|iPhone|iPod/.test(ua) || isTouchMac) &&
    !(window as unknown as { MSStream?: unknown }).MSStream
  );
}

function getOrCreateVisitorId(): string {
  const existing = safeGetItem(VISITOR_KEY);
  if (existing) return existing;
  const generated = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  safeSetItem(VISITOR_KEY, generated);
  return generated;
}

function detectPlatformName(): string {
  if (typeof window === "undefined") return "other";
  const ua = window.navigator.userAgent.toLowerCase();
  if (ua.includes("android")) return "android";
  if (detectIos()) return "ios";
  if (ua.includes("windows") || ua.includes("macintosh") || ua.includes("linux")) {
    return "desktop";
  }
  return "other";
}

function trackPwaInstall(source: InstallSource): void {
  if (typeof window === "undefined") return;
  if (safeGetItem(TRACKED_KEY) === "1") return;
  safeSetItem(TRACKED_KEY, "1");

  const visitorId = getOrCreateVisitorId();
  const platform = detectPlatformName();
  fetch(buildApiUrl("/api/analytics/pwa-install"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitorId, source, platform }),
    keepalive: true,
  }).catch(() => {
    // Allow retry next session if offline during install
    safeRemoveItem(TRACKED_KEY);
  });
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
    return detectStandalone() || safeGetItem(INSTALLED_KEY) === "1";
  });
  const [isIos] = useState<boolean>(() => detectIos());
  const [showFirstVisitPopup, setShowFirstVisitPopup] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);
  const lastSourceRef = useRef<InstallSource>("browser");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = () => {
      if (mediaQuery.matches) {
        setIsInstalled(true);
        setShowFirstVisitPopup(false);
        setShowManualGuide(false);
        safeSetItem(INSTALLED_KEY, "1");
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      // If the browser fires beforeinstallprompt, the app is not currently installed
      setIsInstalled(false);
      safeRemoveItem(INSTALLED_KEY);
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowFirstVisitPopup(false);
      setShowManualGuide(false);
      safeSetItem(INSTALLED_KEY, "1");
      trackPwaInstall(lastSourceRef.current);
    };

    if (detectStandalone()) {
      setIsInstalled(true);
      safeSetItem(INSTALLED_KEY, "1");
      // Also captures iOS Safari users who added to home screen via Share menu
      trackPwaInstall("browser");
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
    if (safeGetItem(DISMISSED_KEY) === "1") return;

    const timer = window.setTimeout(() => {
      setShowFirstVisitPopup(true);
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [isInstalled]);

  const dismissFirstVisitPopup = useCallback(() => {
    setShowFirstVisitPopup(false);
    safeSetItem(DISMISSED_KEY, "1");
  }, []);

  const closeManualGuide = useCallback(() => {
    setShowManualGuide(false);
  }, []);

  const promptInstall = useCallback(async (source: InstallSource = "topbar") => {
    lastSourceRef.current = source;
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
        safeSetItem(INSTALLED_KEY, "1");
        setShowFirstVisitPopup(false);
        trackPwaInstall(source);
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
