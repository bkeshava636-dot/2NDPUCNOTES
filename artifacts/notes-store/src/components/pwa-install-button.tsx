import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/lib/pwa-install-context";

interface PwaInstallButtonProps {
  variant?: "puc" | "kcet";
  className?: string;
}

export function PwaInstallButton({
  variant = "puc",
  className = "",
}: PwaInstallButtonProps) {
  const { isInstalled, promptInstall } = usePwaInstall();

  if (isInstalled) {
    return null;
  }

  const styleClasses =
    variant === "kcet"
      ? "bg-sky-600 hover:bg-sky-700 dark:bg-cyan-500/20 dark:hover:bg-cyan-500/30 text-white dark:text-cyan-200 border border-transparent dark:border-cyan-400/40"
      : "bg-[#2F5BEA] hover:bg-[#244BC4] dark:bg-[#2F5BEA] dark:hover:bg-[#3B6BFF] text-white border border-transparent";

  return (
    <Button
      type="button"
      size="sm"
      onClick={() => void promptInstall("topbar")}
      aria-label="Install 2PUC App"
      data-testid="pwa-install-topbar-btn"
      className={`min-h-[44px] h-11 px-2.5 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs transition-colors ${styleClasses} ${className}`}
    >
      <Download className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden sm:inline">Install</span>
    </Button>
  );
}
