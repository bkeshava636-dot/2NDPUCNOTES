import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import { ShoppingBag, Eye, Send, Search, Languages, Clock, Sparkles, UploadCloud, Home as HomeIcon, Menu } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrandLogo } from "@/components/brand-logo";
import { PwaInstallButton } from "@/components/pwa-install-button";
import { ModeTogglePill } from "@/components/mode-toggle-pill";
import { FloatingFeedback } from "@/components/floating-feedback";
import { ThemeToggle } from "@/components/theme-toggle";
import { usePageViewTracker } from "@/hooks/use-page-view-tracker";
import { TELEGRAM_LINK } from "@/lib/site-config";
import { useLanguage } from "@/lib/language-context";
import { useSitePass } from "@/lib/site-pass-context";
import { SiteAccessPassModal } from "@/components/site-access-pass-modal";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function PublicLayout({ children }: { children: ReactNode }) {
  usePageViewTracker();
  const [location, setLocation] = useLocation();
  const { language, toggleLanguage, t } = useLanguage();
  const { isFeatureEnabled, isPassActive, isExemptPage, remainingTimeFormatted } = useSitePass();
  const isPurchasesActive = location === "/my-purchases";

  const { data: viewData } = useQuery<{ count: number }>({
    queryKey: ["public-view-count"],
    queryFn: async () => {
      const rawApiUrl = import.meta.env.VITE_API_URL;
      const API_URL = rawApiUrl ? rawApiUrl.replace(/\/+$/, "") : "";
      const res = await fetch(`${API_URL}/api/page-views/count`);
      if (!res.ok) return { count: 0 };
      return res.json();
    },
    staleTime: 30000,
    refetchInterval: 30000,
  });

  const handleSearchClick = () => {
    if (location !== "/") {
      setLocation("/?focusSearch=1");
    } else {
      const searchInput = document.getElementById("home-search-input");
      if (searchInput) {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F7F8FA] dark:bg-[#0B0F19] text-[#14213D] dark:text-[#F1F5F9] antialiased selection:bg-[#eff6ff] dark:selection:bg-[#1C2638] selection:text-[#2F5BEA] dark:selection:text-[#60A5FA] transition-colors">
      {/* 
        Sticky header with 100% solid background (bg-white) and no semi-transparent backdrop blur, 
        eliminating any blurred ghost text artifacts from content scrolling beneath it.
      */}
      <header className="sticky top-0 z-50 w-full border-b border-[#e2e8f0] dark:border-[#293548] bg-white dark:bg-[#0B0F19] shadow-2xs transition-colors">
        <div className="container flex h-14 sm:h-15 items-center justify-between gap-1 px-2 sm:px-4 max-w-5xl mx-auto">
          {/* Top-Left Mode Toggle, Brand & View Count */}
          <div className="flex items-center gap-1 sm:gap-2.5 min-w-0">
            <ModeTogglePill />

            <Link
              href="/"
              className="hidden sm:flex items-center min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/40 rounded-lg px-1 py-0.5 transition-opacity hover:opacity-90 shrink-0"
              aria-label="2PUC Home"
            >
              <BrandLogo size="md" />
            </Link>

            {/* View Count Badge with Accessible Tooltip */}
            {viewData?.count !== undefined && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    tabIndex={0}
                    role="status"
                    aria-label={`${viewData.count} total site visits to 2PUC notes`}
                    className="hidden lg:flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#f8fafc] dark:bg-[#151D2E] border border-[#cbd5e1] dark:border-[#293548] text-[11px] sm:text-xs font-semibold text-[#334155] dark:text-[#94A3B8] shadow-2xs select-none cursor-default focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2563eb] dark:focus-visible:ring-[#818CF8]"
                  >
                    <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#2563eb] dark:text-[#818CF8] shrink-0" aria-hidden="true" />
                    <span className="font-mono tracking-tight font-bold">{viewData.count.toLocaleString()}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs bg-[#0f172a] dark:bg-[#1C2638] text-white py-1 px-2.5 rounded-lg border border-transparent dark:border-[#293548] shadow-md">
                  <span>{viewData.count.toLocaleString()} total visits across 2PUC study materials</span>
                </TooltipContent>
              </Tooltip>
            )}
          </div>

          {/* Right Navigation Actions (visible at all times) */}
          <nav className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
            {/* 5-Hour Pass Status Badge */}
            {isFeatureEnabled && isPassActive && !isExemptPage && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    tabIndex={0}
                    role="status"
                    aria-label={`5-Hour Pass active: ${remainingTimeFormatted} remaining`}
                    className="hidden xl:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] text-[11px] font-semibold text-[#15803d] shadow-2xs select-none cursor-default"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="font-mono font-bold">{remainingTimeFormatted}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs bg-[#0f172a] text-white py-1 px-2.5 rounded-lg border-0 shadow-md">
                  <span>{t("5-Hour Free Study Pass active. Unlimited site access.", "5 ಗಂಟೆಗಳ ಉಚಿತ ಅಧ್ಯಯನ ಪಾಸ್ ಸಕ್ರಿಯವಾಗಿದೆ.")}</span>
                </TooltipContent>
              </Tooltip>
            )}

            {/* Quick Search Action (Desktop) */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSearchClick}
              className="hidden lg:flex min-h-[44px] h-11 px-2.5 rounded-lg text-xs font-semibold text-[#475569] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9] hover:bg-[#f1f5f9] dark:hover:bg-[#1C2638] items-center gap-1.5"
              aria-label="Search study materials"
              title="Search materials (/)"
            >
              <Search className="h-3.5 w-3.5 text-[#64748b] dark:text-[#8291A8]" />
              <span className="text-[11px] text-[#64748b] dark:text-[#8291A8] font-mono border border-[#cbd5e1] dark:border-[#293548] rounded px-1 py-0.2 bg-white dark:bg-[#151D2E]">
                /
              </span>
            </Button>

            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="min-h-[44px] min-w-[44px] h-11 px-1 sm:px-2.5 rounded-lg text-xs font-semibold text-[#334155] dark:text-[#F1F5F9] hover:bg-[#f1f5f9] dark:hover:bg-[#1C2638] border border-transparent hover:border-[#cbd5e1] dark:hover:border-[#293548] flex items-center justify-center gap-1"
              aria-label={language === "en" ? "ಕನ್ನಡ - ಭಾಷೆ ಬದಲಿಸಿ" : "EN - Switch to English"}
              title={language === "en" ? "ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ (Switch to Kannada)" : "Switch to English"}
            >
              <Languages className="hidden sm:block h-3.5 w-3.5 text-[#2563eb] dark:text-[#818CF8]" />
              <span className="text-[11px] font-bold">{language === "en" ? "ಕನ್ನಡ" : "EN"}</span>
            </Button>

            {/* Theme Toggle (Header Desktop/Mobile) */}
            <ThemeToggle />

            {/* PWA Install Button (hidden when already installed) */}
            <PwaInstallButton variant="puc" />

            {/* Telegram Link (Mobile & Desktop; moved into tablet menu at sm-md) */}
            <a
              href={TELEGRAM_LINK}
              target="_blank"
              rel="noreferrer"
              className="inline-flex sm:hidden lg:inline-flex items-center justify-center gap-1 px-1.5 sm:px-2.5 min-h-[44px] min-w-[44px] h-11 rounded-lg text-xs font-semibold text-[#0088cc] dark:text-[#38bdf8] hover:bg-[#0088cc]/10 dark:hover:bg-[#38bdf8]/10 transition-colors"
              aria-label="Join 2PUC Telegram Channel"
              title="Join Telegram Community"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Telegram</span>
            </a>

            {/* Desktop Only: Contribute Study Materials */}
            <Link href="/contribute" className="hidden lg:inline-flex">
              <Button
                variant={location === "/contribute" ? "secondary" : "ghost"}
                size="sm"
                className={`min-h-[44px] h-11 px-2.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                  location === "/contribute"
                    ? "bg-[#eff6ff] dark:bg-[#1C2638] text-[#2563eb] dark:text-[#818CF8] border border-[#bfdbfe] dark:border-[#293548] shadow-2xs"
                    : "text-[#334155] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9] hover:bg-[#f1f5f9] dark:hover:bg-[#1C2638] border border-transparent"
                }`}
                aria-label="Contribute Study Materials"
                title={t("Contribute Notes via Google Drive", "ಗೂಗಲ್ ಡ್ರೈವ್ ಮೂಲಕ ನೋಟ್ಸ್ ಕೊಡುಗೆ ನೀಡಿ")}
              >
                <UploadCloud className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#818CF8]" />
                <span>{t("Contribute", "ಕೊಡುಗೆ")}</span>
              </Button>
            </Link>

            {/* Desktop Only: My Purchases */}
            <Link href="/my-purchases" className="hidden lg:inline-flex">
              <Button
                variant={isPurchasesActive ? "secondary" : "ghost"}
                size="sm"
                className={`min-h-[44px] h-11 px-3 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                  isPurchasesActive
                    ? "bg-[#eff6ff] dark:bg-[#1C2638] text-[#2563eb] dark:text-[#818CF8] border border-[#bfdbfe] dark:border-[#293548] shadow-2xs"
                    : "text-[#334155] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9] hover:bg-[#f1f5f9] dark:hover:bg-[#1C2638] border border-transparent"
                }`}
                aria-label="My Purchases"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#818CF8]" />
                <span>{t("My Purchases", "ನನ್ನ ಖರೀದಿಗಳು")}</span>
              </Button>
            </Link>

            {/* Tablet Menu (640px - 1023px): Moves secondary links & view count out of header */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex lg:hidden min-h-[44px] min-w-[44px] h-11 px-2.5 rounded-lg text-xs font-semibold text-[#334155] dark:text-[#F1F5F9] hover:bg-[#f1f5f9] dark:hover:bg-[#1C2638] border border-[#e2e8f0] dark:border-[#293548] items-center justify-center gap-1.5"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" />
                  <span>Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-[#151D2E] border-[#e2e8f0] dark:border-[#293548]">
                {viewData?.count !== undefined && (
                  <>
                    <div className="flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                      <Eye className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#818CF8]" />
                      <span className="font-mono font-bold text-[#0f172a] dark:text-[#F1F5F9]">
                        {viewData.count.toLocaleString()}
                      </span>
                      <span>total visits</span>
                    </div>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem
                  onClick={handleSearchClick}
                  className="min-h-[44px] cursor-pointer flex items-center gap-2 text-xs font-semibold"
                >
                  <Search className="h-4 w-4 text-[#2563eb] dark:text-[#818CF8]" />
                  <span>{t("Search Materials", "ಹುಡುಕಿ")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="min-h-[44px] cursor-pointer">
                  <Link href="/contribute" className="flex items-center gap-2 text-xs font-semibold w-full">
                    <UploadCloud className="h-4 w-4 text-[#2563eb] dark:text-[#818CF8]" />
                    <span>{t("Contribute", "ಕೊಡುಗೆ")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="min-h-[44px] cursor-pointer">
                  <Link href="/my-purchases" className="flex items-center gap-2 text-xs font-semibold w-full">
                    <ShoppingBag className="h-4 w-4 text-[#2563eb] dark:text-[#818CF8]" />
                    <span>{t("My Purchases", "ನನ್ನ ಖರೀದಿಗಳು")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="min-h-[44px] cursor-pointer">
                  <a
                    href={TELEGRAM_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs font-semibold text-[#0088cc] dark:text-[#38bdf8] w-full"
                  >
                    <Send className="h-4 w-4" />
                    <span>Telegram Community</span>
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
      </header>

      {/* Main Page Content with safe scroll-padding so sticky header never clips section titles */}
      <main className="flex-1 flex flex-col min-w-0 w-full pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">{children}</main>
      
      {/* Footer with built-in safe padding */}
      <Footer />

      {/* Mobile Bottom Navigation Bar (md:hidden) — Compact, Accessible 4-Tab Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[calc(3.125rem+env(safe-area-inset-bottom,0px))] bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md border-t border-[#e2e8f0] dark:border-[#293548] flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom,0px)] shadow-lg select-none"
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-medium transition-colors ${
            location === "/"
              ? "text-[#2563eb] dark:text-[#818CF8] font-bold"
              : "text-[#64748b] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9]"
          }`}
        >
          <HomeIcon className="h-4 w-4 mb-0.5" />
          <span>{t("Home", "ಮುಖಪುಟ")}</span>
        </Link>
        <button
          type="button"
          onClick={handleSearchClick}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-medium text-[#64748b] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9] transition-colors"
          aria-label="Search"
        >
          <Search className="h-4 w-4 mb-0.5" />
          <span>{t("Search", "ಹುಡುಕಿ")}</span>
        </button>
        <Link
          href="/contribute"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-medium transition-colors ${
            location === "/contribute"
              ? "text-[#2563eb] dark:text-[#818CF8] font-bold"
              : "text-[#64748b] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9]"
          }`}
        >
          <UploadCloud className="h-4 w-4 mb-0.5" />
          <span>{t("Contribute", "ಕೊಡುಗೆ")}</span>
        </Link>
        <Link
          href="/my-purchases"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-medium transition-colors ${
            isPurchasesActive
              ? "text-[#2563eb] dark:text-[#818CF8] font-bold"
              : "text-[#64748b] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9]"
          }`}
        >
          <ShoppingBag className="h-4 w-4 mb-0.5" />
          <span>{t("Purchases", "ಖರೀದಿ")}</span>
        </Link>
      </nav>

      {/* Floating Student Feedback */}
      <FloatingFeedback />

      {/* 5-Hour Site Access Pass Lock Modal */}
      <SiteAccessPassModal />
    </div>
  );
}
