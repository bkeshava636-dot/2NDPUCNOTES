import { AnimatePresence, motion } from "framer-motion";
import { useAppMode } from "@/lib/app-mode-context";
import { useTheme } from "@/lib/theme-context";
import { Rocket, GraduationCap } from "lucide-react";

export function ModeTransitionOverlay() {
  const { transitionState } = useAppMode();
  const { isDark } = useTheme();
  const { isTransitioning, targetMode, origin } = transitionState;
  const toKcet = targetMode === "kcet";

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key={`portal-${targetMode}`}
          aria-live="polite"
          aria-label={toKcet ? "Switching to KCET Competitive Mode" : "Returning to 2nd PUC Board Mode"}
          className="fixed inset-0 z-[9999] pointer-events-none select-none overflow-hidden will-change-[opacity]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.56, times: [0, 0.25, 0.65, 1], ease: [0.22, 1, 0.36, 1] }}
        >
          {/* GPU-Composited Backdrop (no expensive backdrop-blur or clip-path) */}
          <div
            className={`absolute inset-0 ${
              isDark
                ? toKcet
                  ? "bg-[#060b1c]"
                  : "bg-[#0b1121]"
                : toKcet
                ? "bg-[#f0f9ff]"
                : "bg-[#f8fafc]"
            }`}
          >
            <div
              className="absolute inset-0"
              style={{
                background: isDark
                  ? toKcet
                    ? "radial-gradient(circle at 50% 45%, rgba(6,182,212,0.16) 0%, rgba(99,102,241,0.10) 45%, transparent 75%)"
                    : "radial-gradient(circle at 50% 45%, rgba(37,99,235,0.16) 0%, rgba(99,102,241,0.08) 45%, transparent 75%)"
                  : toKcet
                  ? "radial-gradient(circle at 50% 45%, rgba(14,165,233,0.14) 0%, rgba(99,102,241,0.08) 45%, transparent 75%)"
                  : "radial-gradient(circle at 50% 45%, rgba(37,99,235,0.12) 0%, rgba(99,102,241,0.06) 45%, transparent 75%)",
              }}
            />
          </div>

          {/* GPU-Composited Ripple Ring using transform scale */}
          <motion.div
            className={`absolute w-32 h-32 rounded-full border will-change-transform ${
              toKcet
                ? "border-sky-400/45 dark:border-cyan-400/40"
                : "border-blue-500/45 dark:border-indigo-400/40"
            }`}
            style={{
              left: origin.x,
              top: origin.y,
              marginLeft: "-64px",
              marginTop: "-64px",
            }}
            initial={{ scale: 0.25, opacity: 0.7 }}
            animate={{ scale: 14, opacity: 0 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Center Typography Stage */}
          <div className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6 text-center">
            <motion.div
              initial={{ y: 8, scale: 0.97, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={{ duration: 0.24, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center max-w-md will-change-transform"
            >
              <div
                className={`mb-3.5 flex h-13 w-13 items-center justify-center rounded-2xl border shadow-sm ${
                  toKcet
                    ? "bg-sky-100/90 dark:bg-cyan-500/15 border-sky-200 dark:border-cyan-400/30 text-sky-600 dark:text-cyan-300"
                    : "bg-blue-100/90 dark:bg-indigo-500/15 border-blue-200 dark:border-indigo-400/30 text-blue-600 dark:text-indigo-300"
                }`}
              >
                {toKcet ? (
                  <Rocket className="h-6 w-6" />
                ) : (
                  <GraduationCap className="h-6 w-6" />
                )}
              </div>

              <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {toKcet
                  ? "Entering KCET Competitive Mode"
                  : "Returning to 2nd PUC Board Mode"}
              </h2>

              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                {toKcet
                  ? "Physics • Chemistry • Mathematics • Biology"
                  : "KSEAB Syllabus Notes • MQPs • Blueprints"}
              </p>

              {/* GPU-Composited Progress Bar using scaleX */}
              <div className="mt-4 w-44 sm:w-52 h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <motion.div
                  className={`h-full w-full origin-left rounded-full will-change-transform ${
                    toKcet
                      ? "bg-gradient-to-r from-sky-500 to-indigo-500"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600"
                  }`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.38, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
