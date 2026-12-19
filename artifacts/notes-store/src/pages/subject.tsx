import { SeoHead } from "@/components/seo-head";
import { SubjectAcademicGuide } from "@/components/subject-academic-guide";
import { useState, useMemo } from "react";
import { useParams, Link } from "wouter";
import { Card as CardType, useListSections, useListCards } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { FileRow, FileRowSkeleton, ListEmptyState, ListErrorState } from "@/components/ui/file-row";
import { FreePdfPreviewDialog } from "@/components/free-pdf-preview-dialog";
import { getSubjectTheme } from "@/lib/subject-theme";
import { formatRupees } from "@/lib/utils";
import {
  ArrowLeft,
  BookOpen,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  BookA,
  Scroll,
  GraduationCap,
  Languages,
  Laptop,
  CheckCircle2,
  ExternalLink,
  SlidersHorizontal,
  FileQuestion,
  Layers,
  Calendar
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/lib/language-context";
import { getSubjectDisplayName, getResourceTypeDisplayName } from "@/lib/site-navigation";

// Core subjects supporting Practical
const CORE_SUBJECT_NAMES = ["Physics", "Chemistry", "Computer Science", "Biology"];

// Core resource types
const CORE_RESOURCE_TYPES = [
  "Notes",
  "Model Question Papers (MQP)",
  "MCQ",
  "Question Bank",
  "Practical",
  "Previous Year Question Papers (PYQs)",
  "Passing Package",
  "Publication Books",
];

// Language & other subjects resource types (strictly NO Practical)
const LANGUAGE_RESOURCE_TYPES = [
  "Notes",
  "Model Question Papers (MQP)",
  "Question Bank",
  "Previous Year Question Papers (PYQs)",
  "Passing Package",
  "Publication Books",
  "MCQ",
];

const PRACTICAL_SUBTYPES = ["Scheme", "Resources", "Lab Manual", "Viva Questions"];
const PYQ_SUBTYPES = ["Midterm", "Preparatory", "Annual"];

function getSubjectIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("phys")) return Atom;
  if (lower.includes("chem")) return FlaskConical;
  if (lower.includes("comp")) return Laptop;
  if (lower.includes("math")) return Calculator;
  if (lower.includes("bio")) return Dna;
  if (lower.includes("eng")) return BookA;
  if (lower.includes("hin")) return Scroll;
  if (lower.includes("kan")) return GraduationCap;
  if (lower.includes("san")) return Languages;
  return BookOpen;
}

function getSubtypeDisplayName(sub: string, isKn: boolean) {
  if (!isKn) return sub;
  const lower = sub.toLowerCase();
  if (lower === "scheme") return "ಅಂಕ ಯೋಜನೆ (Scheme)";
  if (lower === "resources") return "ಸಂಪನ್ಮೂಲಗಳು (Resources)";
  if (lower === "lab manual") return "ಲ್ಯಾಬ್ ಮ್ಯಾನ್ಯುಯಲ್";
  if (lower === "viva questions") return "ವೈವಾ ಪ್ರಶ್ನೆಗಳು (Viva)";
  if (lower === "midterm") return "ಮಧ್ಯವಾರ್ಷಿಕ (Midterm)";
  if (lower === "preparatory") return "ಸಿದ್ಧತಾ (Preparatory)";
  if (lower === "annual") return "ವಾರ್ಷಿಕ (Annual)";
  return sub;
}

const SLUG_TO_NAME: Record<string, string> = {
  physics: "Physics",
  chemistry: "Chemistry",
  "computer-science": "Computer Science",
  biology: "Biology",
  mathematics: "Mathematics",
  maths: "Mathematics",
  kannada: "Kannada",
  english: "English",
  hindi: "Hindi",
  sanskrit: "Sanskrit",
};

export default function SubjectPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug?.toLowerCase() || "";
  const { language, t } = useLanguage();
  const isKn = language === "kn";

  const [activeType, setActiveType] = useState<string>("all");
  const [activeSubtype, setActiveSubtype] = useState<string>("all");
  const [activeYear, setActiveYear] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [previewCard, setPreviewCard] = useState<CardType | null>(null);

  const { data: sections, isLoading: sectionsLoading } = useListSections();

  const section = useMemo(() => {
    if (!sections) return undefined;
    return (
      sections.find((s) => s.slug.toLowerCase() === slug) ||
      sections.find((s) => String(s.id) === slug) ||
      sections.find((s) => s.name.toLowerCase().replace(/\s+/g, "-") === slug)
    );
  }, [sections, slug]);

  const rawSubjectName =
    section?.name ||
    SLUG_TO_NAME[slug] ||
    (slug ? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "");

  const subjectName =
    rawSubjectName.toLowerCase() === "maths" ? "Mathematics" : rawSubjectName;

  const isCoreSubject = CORE_SUBJECT_NAMES.some(
    (c) => c.toLowerCase() === subjectName.toLowerCase()
  );

  const supportedTypes = isCoreSubject ? CORE_RESOURCE_TYPES : LANGUAGE_RESOURCE_TYPES;

  // Query cards for this subject immediately in parallel with zero waterfall!
  const { data: cards, isLoading: cardsLoading, isError: cardsError, refetch: refetchCards } = useListCards(
    { subject: subjectName || undefined },
    {
      query: {
        enabled: Boolean(subjectName),
        queryKey: ["subject-cards", subjectName],
        placeholderData: (prev) => prev,
      },
    }
  );

  const isPracticalActive = activeType.toLowerCase().includes("practical");
  const isPyqActive =
    activeType.toLowerCase().includes("previous") ||
    activeType.toLowerCase().includes("pyq");

  // Extract years from cards for PYQs
  const availableYears = useMemo(() => {
    if (!isPyqActive) return [];
    const yearSet = new Set<string>();
    if (cards) {
      cards.forEach((card) => {
        const text = `${card.title || ""} ${card.semester || ""} ${card.chapter || ""} ${card.subtype || ""}`;
        const matches = text.match(/\b(20[12]\d)\b/g);
        if (matches) {
          matches.forEach((y) => yearSet.add(y));
        }
      });
    }
    const defaultYears = ["2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018"];
    defaultYears.forEach((y) => yearSet.add(y));
    return Array.from(yearSet).sort((a, b) => b.localeCompare(a));
  }, [cards, isPyqActive]);

  // Filter cards by active type, active subtype, active year, and price
  const filteredCards = useMemo(() => {
    if (!cards) return [];
    return cards.filter((card) => {
      // Type matching (flexible to match "Model Question Papers" with "(MQP)" or without, checking primary and additionalCategories)
      if (activeType !== "all") {
        const allTypes = [
          card.resourceType || "",
          ...(Array.isArray((card as any).additionalCategories) ? (card as any).additionalCategories : []),
        ].map((t) => String(t).toLowerCase());

        const targetType = activeType.toLowerCase();

        const typeMatches = allTypes.some((cardType) => {
          const matchMqp =
            targetType.includes("model question") &&
            (cardType.includes("model") || cardType.includes("mqp"));
          const matchPyq =
            targetType.includes("previous year") &&
            (cardType.includes("previous") || cardType.includes("pyq"));
          const matchDirect =
            cardType === targetType ||
            cardType.includes(targetType) ||
            targetType.includes(cardType);
          return matchMqp || matchPyq || matchDirect;
        });

        if (!typeMatches) {
          return false;
        }
      }

      // Subtype matching (for Practical and PYQ)
      if (activeSubtype !== "all") {
        if (!card.subtype || card.subtype.toLowerCase() !== activeSubtype.toLowerCase()) {
          return false;
        }
      }

      // Year matching (for PYQ)
      if (isPyqActive && activeYear !== "all") {
        const text = `${card.title || ""} ${card.semester || ""} ${card.chapter || ""} ${card.subtype || ""} ${card.description || ""}`.toLowerCase();
        if (!text.includes(activeYear.toLowerCase())) {
          return false;
        }
      }

      // Price filter
      if (priceFilter === "free" && !card.isFree) return false;
      if (priceFilter === "paid" && card.isFree) return false;

      return true;
    });
  }, [cards, activeType, activeSubtype, activeYear, isPyqActive, priceFilter]);

  const subjectTheme = getSubjectTheme(subjectName);
  const Icon = subjectTheme.icon;

  if (sectionsLoading && !section && !SLUG_TO_NAME[slug]) {
    return (
      <div className="max-w-6xl mx-auto w-full px-4 py-8 sm:py-10 space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!section && !SLUG_TO_NAME[slug] && !sectionsLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 mx-auto mb-4">
          <BookOpen className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("Subject not found", "ವಿಷಯ ಕಂಡುಬಂದಿಲ್ಲ")}</h2>
        <p className="text-sm text-gray-500 mb-6">
          {t("The requested subject does not exist or may have been renamed.", "ಕೋರಿದ ವಿಷಯ ಲಭ್ಯವಿಲ್ಲ ಅಥವಾ ಹೆಸರು ಬದಲಾಗಿರಬಹುದು.")}
        </p>
        <Link href="/">
          <Button variant="default">{t("Back to Home", "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ")}</Button>
        </Link>
      </div>
    );
  }

  const displayName = getSubjectDisplayName(section?.name || subjectName, isKn);

  return (
    <div className="max-w-5xl mx-auto w-full min-w-0 px-4 py-6 sm:py-10 pb-8 sm:pb-12">
      <SeoHead
        title={t(
          `2nd PUC ${subjectName} Notes, Blueprint, Derivations & PYQ PDF - 2PUC`,
          `ದ್ವಿತೀಯ ಪಿಯುಸಿ ${displayName} ನೋಟ್ಸ್, ಬ್ಲೂಪ್ರಿಂಟ್ & ಪ್ರಶ್ನೋತ್ತರಗಳು - 2PUC`
        )}
        description={t(
          `Download Karnataka 2nd PUC ${subjectName} chapterwise notes, formulas, blueprint model question papers, practical manuals, and passing packages aligned with KSEAB 2026.`,
          `ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ${displayName} ಪಠ್ಯಕ್ರಮ ಆಧಾರಿತ ನೋಟ್ಸ್, ಬ್ಲೂಪ್ರಿಂಟ್ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳು ಹಾಗೂ ಪರೀಕ್ಷಾ ಸಾಮಗ್ರಿಗಳು.`
        )}
        keywords={`2nd puc ${subjectName.toLowerCase()} notes, karnataka 2nd puc ${subjectName.toLowerCase()} blueprint 2026, 2nd puc ${subjectName.toLowerCase()} passing package, 2nd puc ${subjectName.toLowerCase()} pyq, 2nd puc ${subjectName.toLowerCase()} model question papers`}
        canonicalPath={`/subject/${slug}`}
      />
      {/* Back button */}
      <Link href="/">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-[#475569] dark:text-[#A1AEC2] hover:text-[#0f172a] dark:hover:text-[#F1F5F9] -ml-2 mb-4 font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("Back to Home", "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ")}</span>
        </Button>
      </Link>

      {/* Header Banner */}
      <div className="bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] rounded-xl p-5 sm:p-6 mb-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]">
              <Icon className={`h-6 w-6 ${subjectTheme.iconColorClass}`} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#14213D] dark:text-[#F1F5F9] tracking-tight">
                  {displayName}
                </h1>
                <Badge
                  variant="outline"
                  className="text-[13px] font-medium px-2.5 py-0.5 rounded-full bg-[#F7F8FA] dark:bg-[#1C2638] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#293548]"
                >
                  {isCoreSubject ? t("Core Subject", "ಪ್ರಮುಖ ವಿಜ್ಞಾನ ವಿಷಯ") : t("Language & Other Subject", "ಭಾಷಾ ವಿಷಯ")}
                </Badge>
                {cards && (
                  <span className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
                    {cards.length} {cards.length === 1 ? t("resource", "ಸಂಪನ್ಮೂಲ") : t("resources", "ಸಂಪನ್ಮೂಲಗಳು")}
                  </span>
                )}
              </div>
              <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] sm:text-sm leading-relaxed max-w-2xl mt-1.5 font-normal">
                {section?.description ||
                  t(
                    `Curriculum-aligned 2nd PUC ${section?.name || subjectName} notes, blueprint question papers, and study resources.`,
                    `ಪಠ್ಯಕ್ರಮ ಆಧಾರಿತ 2nd PUC ${displayName} ನೋಟ್ಸ್, ಬ್ಲೂಪ್ರಿಂಟ್ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳು ಮತ್ತು ಅಧ್ಯಯನ ಸಾಮಗ್ರಿಗಳು.`
                  )}
              </p>
            </div>
          </div>

          {section?.officialSourceUrl && (
            <div className="shrink-0">
              <a
                href={section.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284c7] dark:text-sky-400 bg-[#f0f9ff] dark:bg-[#1C2638] hover:bg-[#e0f2fe] dark:hover:bg-[#253248] border border-[#bae6fd] dark:border-[#293548] px-3.5 py-2 rounded-lg transition-colors shadow-2xs"
              >
                <span>{t("Official Source", "ಅಧಿಕೃತ ಮೂಲ")}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Resource Type Tabs */}
      <div className="space-y-3.5 mb-6 w-full min-w-0">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
          <Layers className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
          <span>{t("Resource Types", "ಸಂಪನ್ಮೂಲ ಪ್ರಕಾರಗಳು")}</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none scroll-smooth w-full touch-pan-x flex-nowrap">
          <Chip
            active={activeType === "all"}
            onClick={() => {
              setActiveType("all");
              setActiveSubtype("all");
            }}
          >
            {t("All Resources", "ಎಲ್ಲ ಸಂಪನ್ಮೂಲಗಳು")}
          </Chip>
          {supportedTypes.map((type) => (
            <Chip
              key={type}
              active={activeType === type}
              onClick={() => {
                setActiveType(type);
                setActiveSubtype("all");
              }}
            >
              {getResourceTypeDisplayName(type, isKn)}
            </Chip>
          ))}
        </div>

        {/* Subtype Filter Pills (Only when Practical or PYQs is active) */}
        {(isPracticalActive || isPyqActive) && (
          <div className="bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] rounded-xl p-3 flex items-center gap-2 overflow-x-auto scrollbar-none flex-nowrap">
            <span className="text-[13px] font-semibold text-[#14213D] dark:text-[#F1F5F9] mr-1 shrink-0">
              {isPracticalActive ? t("Practical Subtypes:", "ಪ್ರಾಯೋಗಿಕ ಉಪವಿಭಾಗಗಳು:") : t("Exam Category:", "ಪರೀಕ್ಷಾ ವರ್ಗ:")}
            </span>
            <Chip size="sm" active={activeSubtype === "all"} onClick={() => setActiveSubtype("all")}>
              {t("All", "ಎಲ್ಲ")}
            </Chip>
            {(isPracticalActive ? PRACTICAL_SUBTYPES : PYQ_SUBTYPES).map((sub) => (
              <Chip
                key={sub}
                size="sm"
                active={activeSubtype.toLowerCase() === sub.toLowerCase()}
                onClick={() => setActiveSubtype(sub)}
              >
                {getSubtypeDisplayName(sub, isKn)}
              </Chip>
            ))}
          </div>
        )}

        {/* Year-Wise Filter Pills (Only when PYQs is active) */}
        {isPyqActive && (
          <div className="bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] rounded-xl p-3 flex items-center gap-2 overflow-x-auto scrollbar-none flex-nowrap">
            <div className="flex items-center gap-1.5 mr-1 text-[#14213D] dark:text-[#F1F5F9] shrink-0">
              <Calendar className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span className="text-[13px] font-semibold">{t("Exam Year:", "ಪರೀಕ್ಷೆಯ ವರ್ಷ:")}</span>
            </div>
            <Chip size="sm" active={activeYear === "all"} onClick={() => setActiveYear("all")}>
              {t("All Years", "ಎಲ್ಲ ವರ್ಷಗಳು")}
            </Chip>
            {availableYears.map((yr) => (
              <Chip key={yr} size="sm" active={activeYear === yr} onClick={() => setActiveYear(yr)}>
                {yr}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {/* Price Filter Toolbar */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 mb-6 bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] px-3.5 py-2.5 rounded-xl flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none flex-nowrap">
          <span className="text-[13px] text-[#475569] dark:text-[#94A3B8] font-medium shrink-0">{t("Price:", "ಬೆಲೆ:")}</span>
          <Chip size="sm" active={priceFilter === "all"} onClick={() => setPriceFilter("all")}>
            {t("All", "ಎಲ್ಲ")}
          </Chip>
          <Chip size="sm" active={priceFilter === "free"} onClick={() => setPriceFilter("free")}>
            {t("Free", "ಉಚಿತ")}
          </Chip>
          <Chip size="sm" active={priceFilter === "paid"} onClick={() => setPriceFilter("paid")}>
            {t("Paid", "ಪಾವತಿಸಿದ")}
          </Chip>
        </div>

        <span className="text-[13px] text-[#475569] dark:text-[#94A3B8] font-medium">
          {t("Showing", "ತೋರಿಸಲಾಗುತ್ತಿದೆ")} {filteredCards.length} {filteredCards.length === 1 ? t("item", "ಐಟಂ") : t("items", "ಐಟಂಗಳು")}
        </span>
      </div>

      {/* Compact FileRows List */}
      {cardsLoading ? (
        <FileRowSkeleton count={5} />
      ) : cardsError ? (
        <ListErrorState
          title={t("Unable to load resources", "ಸಂಪನ್ಮೂಲಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ")}
          onRetry={() => refetchCards()}
        />
      ) : filteredCards.length === 0 ? (
        <ListEmptyState
          title={t("No resources found", "ಯಾವುದೇ ಸಂಪನ್ಮೂಲ ಕಂಡುಬಂದಿಲ್ಲ")}
          description={
            activeType !== "all" || activeSubtype !== "all" || priceFilter !== "all"
              ? t(
                  "No resources match the selected filters. Try choosing a different tab or resetting filters.",
                  "ಆಯ್ಕೆಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವುದೇ ಸಂಪನ್ಮೂಲ ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ."
                )
              : t(
                  `Review the official ${section?.name || subjectName} syllabus guide and blueprint weightages below.`,
                  `${displayName} ವಿಷಯದ ನೋಟ್ಸ್ ಶೀಘ್ರದಲ್ಲೇ ಅಪ್‌ಲೋಡ್ ಆಗಲಿದೆ.`
                )
          }
          action={
            (activeType !== "all" || activeSubtype !== "all" || priceFilter !== "all") ? (
              <Button
                variant="outline"
                onClick={() => {
                  setActiveType("all");
                  setActiveSubtype("all");
                  setPriceFilter("all");
                }}
                className="min-h-[44px] h-11 text-[13px]"
              >
                {t("Reset Filters", "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredCards.map((card) => {
            const hasDiscount = Boolean(
              !card.isFree &&
              card.discountPricePaise &&
              card.discountPricePaise < card.pricePaise
            );
            return (
              <FileRow
                key={card.id}
                title={card.title}
                subject={card.subject || subjectName}
                typeLabel={getResourceTypeDisplayName(card.resourceType, isKn)}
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

      {/* Subject Academic & Blueprint Guide */}
      <SubjectAcademicGuide slug={slug} subjectName={displayName} />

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
