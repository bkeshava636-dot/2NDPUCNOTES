import { createContext, useContext, useEffect, useState, useRef, startTransition, ReactNode, MouseEvent } from "react";
import { useLocation } from "wouter";

export type AppMode = "puc" | "kcet";

interface OriginPoint {
  x: number;
  y: number;
}

interface TransitionState {
  isTransitioning: boolean;
  targetMode: AppMode;
  origin: OriginPoint;
}

interface AppModeContextType {
  mode: AppMode;
  isKcet: boolean;
  transitionState: TransitionState;
  switchMode: (target: AppMode, eventOrEl?: MouseEvent<HTMLElement> | HTMLElement | null, onMidpoint?: () => void) => void;
  setModeInstant: (target: AppMode) => void;
}

const STORAGE_KEY = "2puc_app_mode";

export function getRouteForcedMode(pathname: string): AppMode | null {
  const normalized = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (normalized === "/kcet" || normalized.startsWith("/kcet/")) {
    return "kcet";
  }
  if (normalized === "/" || normalized.startsWith("/admin")) {
    return null;
  }
  return "puc";
}

const AppModeContext = createContext<AppModeContextType>({
  mode: "puc",
  isKcet: false,
  transitionState: { isTransitioning: false, targetMode: "puc", origin: { x: 80, y: 28 } },
  switchMode: () => {},
  setModeInstant: () => {},
});

export function AppModeProvider({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mode, setModeState] = useState<AppMode>(() => {
    if (typeof window === "undefined") return "puc";
    try {
      const forced = getRouteForcedMode(window.location.pathname);
      if (forced) {
        localStorage.setItem(STORAGE_KEY, forced);
        return forced;
      }
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "kcet" || stored === "puc") return stored;
    } catch {}
    return "puc";
  });

  useEffect(() => {
    const forced = getRouteForcedMode(location);
    if (forced && forced !== mode) {
      setModeState(forced);
      try {
        localStorage.setItem(STORAGE_KEY, forced);
      } catch {}
    }
  }, [location, mode]);

  const [transitionState, setTransitionState] = useState<TransitionState>({
    isTransitioning: false,
    targetMode: mode,
    origin: { x: 80, y: 28 },
  });

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const setModeInstant = (target: AppMode) => {
    setModeState(target);
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {}
  };

  const switchMode = (
    target: AppMode,
    eventOrEl?: MouseEvent<HTMLElement> | HTMLElement | null,
    onMidpoint?: () => void
  ) => {
    if (target === mode || transitionState.isTransitioning) return;

    let origin: OriginPoint = { x: 80, y: 28 };
    if (eventOrEl) {
      if ("currentTarget" in eventOrEl && eventOrEl.currentTarget) {
        const rect = eventOrEl.currentTarget.getBoundingClientRect();
        origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      } else if ("getBoundingClientRect" in eventOrEl) {
        const rect = eventOrEl.getBoundingClientRect();
        origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
    }

    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];

    setTransitionState({
      isTransitioning: true,
      targetMode: target,
      origin,
    });

    // At peak coverage (~200ms), flip active mode inside startTransition so the swap stays non-blocking
    const t1 = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {}
      startTransition(() => {
        setModeState(target);
        onMidpoint?.();
      });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }, 200);

    // Reveal completed smoothly (~560ms)
    const t2 = window.setTimeout(() => {
      setTransitionState((prev) => ({ ...prev, isTransitioning: false }));
    }, 560);

    timersRef.current.push(t1, t2);
  };

  return (
    <AppModeContext.Provider
      value={{
        mode,
        isKcet: mode === "kcet",
        transitionState,
        switchMode,
        setModeInstant,
      }}
    >
      {children}
    </AppModeContext.Provider>
  );
}

export function useAppMode() {
  return useContext(AppModeContext);
}
