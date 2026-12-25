import { SeoHead } from "@/components/seo-head";
import { HomeFaqAndGuide } from "@/components/home-faq-and-guide";
import { PucUpdatesFeed } from "@/components/puc-updates-feed";
import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Card as CardType, useListSections, useListCards, listCards } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { FileRow, FileRowSkeleton, ListEmptyState, ListErrorState } from "@/components/ui/file-row";
import { FreePdfPreviewDialog } from "@/components/free-pdf-preview-dialog";
import { formatRupees } from "@/lib/utils";
import { getResourceTypeDisplayName, getSubjectDisplayName } from "@/lib/site-navigation";
import {
  Search,
  MessageCircle,
  ArrowRight,
  X,
  TrendingUp,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { TELEGRAM_LINK } from "@/lib/site-config";
import {
  SCIENCE_SUBJECTS,
  LANGUAGE_SUBJECTS,
  RESOURCE_CATEGORIES,
} from "@/lib/site-navigation";
import { useLanguage } from "@/lib/language-context";

export default function Home() {
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [location] = useLocation();
  const { language, t } = useLanguage();

  // Handle focusSearch parameter if navigated from header search
  useEffect(() => {
    if (window.location.search.includes("focusSearch=1")) {
      searchInputRef.current?.focus();
      searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [location]);

  // Keyboard shortcut: '/' to focus search input
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const [previewCard, setPreviewCard] = useState<CardType | null>(null);
  const { data: sections, isLoading: sectionsLoading, isError: sectionsError, refetch: refetchSections } = useListSections();
  const { data: searchResults, isLoading: searchLoading, isError: searchError, refetch: refetchSearch } = useListCards(
    submitted ? { search: submitted } : undefined,
    {
      query: {
        enabled: !!submitted,
        queryKey: ["cards-search", submitted],
        placeholderData: (prev) => prev,
      },
    }
  );

  const featuredQuery = useListCards(
    { featured: true },
    {
      query: {
        enabled: !submitted,
        queryKey: ["cards-featured"],
        placeholderData: (prev) => prev,
      },
    }
  );

  const featuredCards = featuredQuery.data;

  const prefetchSubject = (name: string) => {
    queryClient.prefetchQuery({
      queryKey: ["subject-cards", name],
      queryFn: () => listCards({ subject: name }),
      staleTime: 5 * 60 * 1000,
    });
  };

  const prefetchCategory = () => {
    queryClient.prefetchQuery({
      queryKey: ["category-cards", "all"],
      queryFn: () => listCards({}),
      staleTime: 5 * 60 * 1000,
    });
  };

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(search.trim());
  }

  function handleClearSearch() {
    setSearch("");
    setSubmitted("");
  }

  function handleChipSearch(term: string) {
    setSearch(term);
    setSubmitted(term);
  }

  // Map API sections count to predefined subjects
  const scienceSections = SCIENCE_SUBJECTS.map((subj) => {
    const s = sections?.find((sec) => sec.name.toLowerCase().includes(subj.name.toLowerCase()));
    return {
      ...subj,
      cardCount: s ? (s as any).cardCount : undefined,
    };
  });

  const languageSections = LANGUAGE_SUBJECTS.map((subj) => {
    const s = sections?.find((sec) => sec.name.toLowerCase().includes(subj.name.toLowerCase()));
    return {
      ...subj,
      cardCount: s ? (s as any).cardCount : undefined,
    };
  });

  return (
    <div className="flex flex-col bg-[#F7F8FA] dark:bg-[#0B0F19]">
      <SeoHead
        title={t(
          "2PUC — Karnataka 2nd PUC Science Notes, Blueprints, PYQs & Practical Manuals 2026",
          "2PUC — ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ವಿಜ್ಞಾನ ನೋಟ್ಸ್, ಬ್ಲೂಪ್ರಿಂಟ್ & ಪ್ರಶ್ನೋತ್ತರಗಳು"
        )}
        description={t(
          "Download verified Karnataka 2nd PUC Science notes, chapterwise derivations, passing packages, blueprint model papers (MQP), lab manuals, and PYQs for Physics, Chemistry, Math, and Biology.",
          "ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ವಿಜ್ಞಾನ ನೋಟ್ಸ್, ಮಾದರಿ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳು, ಪಾಸಿಂಗ್ ಪ್ಯಾಕೇಜ್ ಹಾಗೂ ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷಾ ಸಾಮಗ್ರಿಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."
        )}
        keywords="2nd puc notes, karnataka 2nd puc science notes, 2nd puc physics notes pdf, 2nd puc chemistry passing package 2026, 2nd puc biology lab manual, 2nd puc maths blueprint 2026, 2nd puc practical records, 2nd puc pyq, kseab model question papers"
        canonicalPath="/"
      />
      {/* ── 1. Search Hero Section ── */}
      <section className="relative bg-white dark:bg-[#151D2E] border-b border-[#E2E8F0] dark:border-[#293548] pt-8 pb-8 sm:pt-12 sm:pb-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          {/* Main 2PUC Brand Heading */}
          <div className="inline-flex flex-col items-center gap-2 mb-6">
            <h1 className="text-4xl sm:text-5xl font-black text-[#14213D] dark:text-[#F1F5F9] tracking-tight select-none inline-flex items-baseline justify-center">
              <span className="text-[#2F5BEA] dark:text-[#60A5FA]">2</span>
              <span>PUC</span>
            </h1>
            <p className="text-[13px] sm:text-base font-medium text-[#475569] dark:text-[#94A3B8]">
              {t(
                "Karnataka 2nd PUC Notes, Blueprints & Model Papers",
                "ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ನೋಟ್ಸ್, ಬ್ಲೂಪ್ರಿಂಟ್ & ಮಾದರಿ ಪತ್ರಿಕೆಗಳು"
              )}
            </p>
          </div>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="relative max-w-xl mx-auto flex items-center bg-[#F7F8FA] dark:bg-[#0B0F19] rounded-xl border border-[#CBD5E1] dark:border-[#293548] p-1.5 shadow-2xs focus-within:border-[#2F5BEA] dark:focus-within:border-[#60A5FA] focus-within:ring-2 focus-within:ring-[#2F5BEA]/20 transition-all"
          >
            <div className="pl-3 sm:pl-3.5 text-[#64748B] dark:text-[#94A3B8]">
              <Search className="h-4 w-4" />
            </div>
            <Input
              id="home-search-input"
              ref={searchInputRef}
              className="bg-transparent text-[#14213D] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-11 text-base shadow-none font-medium"
              placeholder={t("Search by subject, chapter, or question bank...", "ವಿಷಯ, ಅಧ್ಯಾಯ ಅಥವಾ ಪ್ರಶ್ನೆ ಕೋಶ ಹುಡುಕಿ...")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value.trim()) setSubmitted("");
              }}
            />
            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-[#14213D] dark:hover:text-[#F1F5F9] transition-colors"
                aria-label="Clear search text"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <Button
              type="submit"
              className="shrink-0 rounded-lg px-5 min-h-[44px] h-11 text-[13px] sm:text-sm font-semibold bg-[#2F5BEA] hover:bg-[#244BC5] text-white shadow-2xs transition-colors"
            >
              {t("Search", "ಹುಡುಕಿ")}
            </Button>
          </form>

          {/* Quick Access Chips (horizontally scrollable on mobile) */}
          <div className="flex items-center sm:justify-center gap-2 mt-4 overflow-x-auto scrollbar-none pb-1 flex-nowrap sm:flex-wrap">
            <span className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] mr-1 hidden sm:inline shrink-0">
              {t("Quick jump:", "ತ್ವರಿತ ಆಯ್ಕೆ:")}
            </span>
            {SCIENCE_SUBJECTS.map((subj) => (
              <Chip
                key={subj.slug}
                active={submitted.toLowerCase() === subj.name.toLowerCase()}
                onClick={() => handleChipSearch(subj.name)}
              >
                {language === "kn" ? subj.kannadaName : subj.name}
              </Chip>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Content Area ── */}
      <div className="max-w-5xl mx-auto w-full px-4 py-8 sm:py-12 flex flex-col gap-10 sm:gap-12">
        {/* Search Results */}
        {submitted && (
          <section className="scroll-mt-20 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#293548] pb-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#14213D] dark:text-[#F1F5F9]">
                {t("Results for", "ಫಲಿತಾಂಶಗಳು:")} "{submitted}"
              </h2>
              <Button
                variant="ghost"
                onClick={handleClearSearch}
                className="min-h-[44px] text-[#2F5BEA] dark:text-[#60A5FA] text-[13px] font-semibold"
              >
                {t("Clear", "ರದ್ದುಮಾಡಿ")}
              </Button>
            </div>
            {searchLoading ? (
              <FileRowSkeleton count={4} />
            ) : searchError ? (
              <ListErrorState
                title={t("Unable to search materials", "ಹುಡುಕಾಟ ವಿಫಲವಾಗಿದೆ")}
                onRetry={() => refetchSearch()}
              />
            ) : searchResults?.length === 0 ? (
              <ListEmptyState
                title={t("No materials found", "ಯಾವುದೇ ಫಲಿತಾಂಶ ಕಂಡುಬಂದಿಲ್ಲ")}
                description={t(
                  "Try searching by subject or chapter name, or clear the search.",
                  "ಬೇರೆ ವಿಷಯ ಅಥವಾ ಅಧ್ಯಾಯವನ್ನು ಹುಡುಕಿ."
                )}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Chip onClick={() => handleChipSearch("Physics")}>Physics</Chip>
                    <Chip onClick={() => handleChipSearch("Chemistry")}>Chemistry</Chip>
                    <Chip onClick={() => handleChipSearch("Mathematics")}>Mathematics</Chip>
                  </div>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {searchResults?.map((card) => {
                  const hasDiscount = Boolean(
                    !card.isFree &&
                    card.discountPricePaise &&
                    card.discountPricePaise < card.pricePaise
                  );
                  return (
                    <FileRow
                      key={card.id}
                      title={card.title}
                      subject={card.subject}
                      typeLabel={getResourceTypeDisplayName(card.resourceType, language === "kn")}
                      year={card.semester || card.subtype}
                      priceLabel={
                        card.isFree
                          ? t("Free", "ಉಚಿತ")
                          : hasDiscount
                          ? formatRupees(card.discountPricePaise!)
                          : formatRupees(card.pricePaise)
                      }
                      originalPriceLabel={hasDiscount ? formatRupees(card.pricePaise) : null}
                      isFree={card.isFree}
                      href={`/card/${card.id}`}
                      onView={
                        card.isFree && card.pdfFileKey
                          ? () => setPreviewCard(card)
                          : undefined
                      }
                      viewLabel={t("View", "ನೋಡಿ")}
                      downloadLabel={t("Download", "ಡೌನ್‌ಲೋಡ್")}
                      primaryActionLabel={t("Buy", "ಖರೀದಿಸಿ")}
                    />
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ── Official KSEAB 2nd PUC News & Updates (Above Subjects) ── */}
        {!submitted && <PucUpdatesFeed />}

        {/* ── 2. Subjects ── */}
        {!submitted && (
          <section id="browse-by-subject" className="space-y-6 scroll-mt-20">
            <div className="flex items-end justify-between border-b border-[#E2E8F0] dark:border-[#293548] pb-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9] tracking-tight">
                {t("Subjects", "ವಿಷಯಗಳು")}
              </h2>
              <span className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
                {t("NCERT & KSEAB Aligned", "ಪಠ್ಯಕ್ರಮ ಆಧಾರಿತ")}
              </span>
            </div>

            {sectionsError ? (
              <ListErrorState
                title={t("Unable to load subjects", "ವಿಷಯಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ")}
                onRetry={() => refetchSections()}
              />
            ) : (
              <>
            {/* A. Science Subjects */}
            <div className="space-y-3">
              <span className="inline-block text-[13px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                {t("Science", "ವಿಜ್ಞಾನ")}
              </span>

              {sectionsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-24 rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {scienceSections.map((subj) => {
                    const Icon = subj.icon;
                    const theme = subj.theme;
                    return (
                      <Link
                        key={subj.name}
                        href={`/subject/${subj.slug}`}
                        onPointerEnter={() => prefetchSubject(subj.name)}
                        onFocus={() => prefetchSubject(subj.name)}
                      >
                        <div
                          className={`group h-full ${theme.bg} border ${theme.border} ${theme.hoverBorder} rounded-2xl p-3 sm:p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] min-h-[92px]`}
                        >
                          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                            <div
                              className={`flex h-8 w-8 sm:h-8.5 sm:w-8.5 shrink-0 items-center justify-center rounded-xl ${theme.iconBg} ${theme.iconColor} shadow-2xs border border-white/60`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <h3 className={`font-bold text-[13px] sm:text-sm ${theme.titleColor} leading-snug`}>
                                {language === "kn" ? subj.kannadaName : subj.name}
                              </h3>
                              <p className={`text-[11px] ${theme.countColor} font-medium mt-0.5`}>
                                {subj.cardCount !== undefined
                                  ? `${subj.cardCount} PDFs`
                                  : t("Explore", "ನೋಡಿ")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-end text-[10px] font-semibold text-[#2563eb] dark:text-[#818CF8] mt-1 opacity-70 group-hover:opacity-100 transition-opacity">
                            <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* B. Languages (4 items balanced in 4 columns) */}
            <div className="space-y-2.5 pt-1">
              <span className="inline-block text-[13px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                {t("Languages", "ಭಾಷೆಗಳು")}
              </span>

              {sectionsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-24 rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {languageSections.map((subj) => {
                    const Icon = subj.icon;
                    const theme = subj.theme;
                    return (
                      <Link
                        key={subj.name}
                        href={`/subject/${subj.slug}`}
                        onPointerEnter={() => prefetchSubject(subj.name)}
                        onFocus={() => prefetchSubject(subj.name)}
                      >
                        <div
                          className={`group h-full ${theme.bg} border ${theme.border} ${theme.hoverBorder} rounded-2xl p-3 sm:p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] min-h-[92px]`}
                        >
                          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                            <div
                              className={`flex h-8 w-8 sm:h-8.5 sm:w-8.5 shrink-0 items-center justify-center rounded-xl ${theme.iconBg} ${theme.iconColor} shadow-2xs border border-white/60`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <h3 className={`font-bold text-[13px] sm:text-sm ${theme.titleColor} leading-snug`}>
                                {language === "kn" ? subj.kannadaName : subj.name}
                              </h3>
                              <p className={`text-[11px] ${theme.countColor} font-medium mt-0.5`}>
                                {subj.cardCount !== undefined
                                  ? `${subj.cardCount} PDFs`
                                  : t("Explore", "ನೋಡಿ")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-end text-[10px] font-semibold text-[#6d28d9] dark:text-[#a78bfa] mt-1 opacity-70 group-hover:opacity-100 transition-opacity">
                            <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
              </>
            )}
          </section>
        )}

        {/* ── 3. Study Formats ── */}
        {!submitted && (
          <section id="resource-types" className="space-y-4 scroll-mt-20">
            <div className="flex items-end justify-between border-b border-[#E2E8F0] dark:border-[#293548] pb-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9] tracking-tight">
                {t("Study Formats", "ಸಂಪನ್ಮೂಲ ಪ್ರಕಾರಗಳು")}
              </h2>
              <span className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
                {RESOURCE_CATEGORIES.length} {t("Categories", "ವಿಭಾಗಗಳು")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {RESOURCE_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    onPointerEnter={prefetchCategory}
                    onFocus={prefetchCategory}
                  >
                    <div
                      className={`group h-full bg-white dark:bg-[#151D2E] border border-[#e2e8f0] dark:border-[#293548] ${cat.theme.hoverBorder} dark:hover:border-[#818CF8]/50 hover:bg-[#fafcff] dark:hover:bg-[#1C2638] rounded-2xl p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98]`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${cat.theme.iconBg} ${cat.theme.iconText} border border-slate-100 dark:border-transparent`}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <span
                          className={`text-[10px] font-semibold ${cat.theme.badgeText} ${cat.theme.badgeBg} px-2 py-0.5 rounded-full border ${cat.theme.badgeBorder}`}
                        >
                          {cat.badge}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-[15px] text-[#14213D] dark:text-[#F1F5F9] group-hover:text-[#2F5BEA] dark:group-hover:text-[#60A5FA] transition-colors leading-snug break-words">
                          {language === "kn" ? cat.kannadaTitle : cat.title}
                        </h3>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#94a3b8] group-hover:text-[#2563eb] dark:group-hover:text-[#818CF8] group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Featured Resources ── */}
        {!submitted && Array.isArray(featuredCards) && featuredCards.length > 0 && (
          <section className="space-y-4 scroll-mt-20">
            <div className="border-b border-[#E2E8F0] dark:border-[#293548] pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9] tracking-tight">
                  {t("Featured Resources", "ಪ್ರಮುಖ ಸಂಪನ್ಮೂಲಗಳು")}
                </h2>
                <span className="bg-white dark:bg-[#151D2E] text-[#475569] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#293548] text-[13px] font-medium px-2.5 py-0.5 rounded-md flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5 text-[#2F5BEA] dark:text-[#60A5FA]" />
                  <span>{t("Popular", "ಜನಪ್ರಿಯ")}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {featuredCards.slice(0, 6).map((card) => {
                const hasDiscount = Boolean(
                  !card.isFree &&
                  card.discountPricePaise &&
                  card.discountPricePaise < card.pricePaise
                );
                return (
                  <FileRow
                    key={card.id}
                    title={card.title}
                    subject={card.subject}
                    typeLabel={getResourceTypeDisplayName(card.resourceType, language === "kn")}
                    year={card.semester || card.subtype}
                    priceLabel={
                      card.isFree
                        ? t("Free", "ಉಚಿತ")
                        : hasDiscount
                        ? formatRupees(card.discountPricePaise!)
                        : formatRupees(card.pricePaise)
                    }
                    originalPriceLabel={hasDiscount ? formatRupees(card.pricePaise) : null}
                    isFree={card.isFree}
                    href={`/card/${card.id}`}
                    onView={
                      card.isFree && card.pdfFileKey
                        ? () => setPreviewCard(card)
                        : undefined
                    }
                    viewLabel={t("View", "ನೋಡಿ")}
                    downloadLabel={t("Download", "ಡೌನ್‌ಲೋಡ್")}
                    primaryActionLabel={t("Buy", "ಖರೀದಿಸಿ")}
                  />
                );
              })}
            </div>
          </section>
        )}


        {/* ── 4. Exam Pattern & FAQs ── */}
        {!submitted && <HomeFaqAndGuide />}

        {/* ── Compact Support / Community Banner (away from download buttons) ── */}
        <section className="bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] rounded-xl p-4 sm:p-5 shadow-2xs mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] dark:bg-[#1C2638] text-[#2F5BEA] dark:text-[#60A5FA] border border-[#E2E8F0] dark:border-[#293548]">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#14213D] dark:text-[#F1F5F9] text-sm sm:text-base">
                  {t("Need help or have questions?", "ಸಹಾಯ ಬೇಕೇ ಅಥವಾ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?")}
                </h3>
                <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] mt-0.5">
                  {t(
                    "Reach out on Telegram for student support and updates",
                    "ತ್ವರಿತ ಸಹಾಯ ಮತ್ತು ನವೀಕರಣಗಳಿಗಾಗಿ ಟೆಲಿಗ್ರಾಂ ಗುಂಪಿಗೆ ಸೇರಿ"
                  )}
                </p>
              </div>
            </div>
            <a
              href={TELEGRAM_LINK}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 w-full sm:w-auto"
            >
              <Button
                variant="outline"
                className="w-full sm:w-auto gap-2 px-4 min-h-[44px] h-11 font-semibold text-[13px] rounded-lg border-[#CBD5E1] dark:border-[#293548] text-[#14213D] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1C2638]"
              >
                <MessageCircle className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
                <span>{t("Join 2PUC Community", "ಟೆಲಿಗ್ರಾಂನಲ್ಲಿ ಸಂಪರ್ಕಿಸಿ")}</span>
              </Button>
            </a>
          </div>
        </section>
      </div>

      {previewCard && (
        <FreePdfPreviewDialog
          card={previewCard}
          open={Boolean(previewCard)}
          onOpenChange={(open) => !open && setPreviewCard(null)}
        />
      )}
    </div>
  );
}
