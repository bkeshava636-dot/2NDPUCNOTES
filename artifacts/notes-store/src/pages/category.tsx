import { SeoHead } from "@/components/seo-head";
import { CategoryAcademicGuide } from "@/components/category-academic-guide";
import { useState, useMemo } from "react";
import { useParams, Link } from "wouter";
import { Card as CardType, useListCards, useListSections } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { FileRow, FileRowSkeleton, ListEmptyState, ListErrorState } from "@/components/ui/file-row";
import { FreePdfPreviewDialog } from "@/components/free-pdf-preview-dialog";
import { formatRupees } from "@/lib/utils";
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  SlidersHorizontal,
  FileQuestion,
  HelpCircle,
  FlaskConical,
  History,
  CheckCircle2,
  BookMarked,
  BookOpen,
  Calendar
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/lib/language-context";
import {
  getSubjectDisplayName,
  getCategoryDisplayTitle,
  getCategoryDisplayDescription,
} from "@/lib/site-navigation";

interface CategoryMeta {
  title: string;
  dbType: string;
  description: string;
  icon: typeof FileText | typeof BookOpen;
  officialSourceUrl?: string;
  isPracticalOnly?: boolean;
}

const CATEGORIES_CONFIG: Record<string, CategoryMeta> = {
  notes: {
    title: "Notes & Study Material",
    dbType: "Notes",
    description: "Comprehensive chapterwise theory notes, derivations, formula sheets, and solved textbook exercises.",
    icon: BookOpen,
  },
  mqp: {
    title: "Model Question Papers (MQP)",
    dbType: "Model Question Papers (MQP)",
    description: "Official Karnataka Board model question papers and blueprint-based sample tests with answer keys.",
    icon: FileText,
    officialSourceUrl: "https://kseab.karnataka.gov.in/",
  },
  mcq: {
    title: "Multiple Choice Questions (MCQ)",
    dbType: "MCQ",
    description: "Chapterwise multiple choice questions, assertion-reasoning, and objective practice sets.",
    icon: HelpCircle,
  },
  "question-bank": {
    title: "Question Bank",
    dbType: "Question Bank",
    description: "Curated question banks, important derivations, repeated board questions, and model answers.",
    icon: BookMarked,
    officialSourceUrl: "https://kseab.karnataka.gov.in/",
  },
  practical: {
    title: "Practical (Lab Manuals & Schemes)",
    dbType: "Practical",
    description: "Practical marking schemes, lab manuals, viva questions, and procedural guides for Core Science subjects.",
    icon: FlaskConical,
    isPracticalOnly: true,
  },
  pyq: {
    title: "Previous Year Question Papers (PYQs)",
    dbType: "Previous Year Question Papers (PYQs)",
    description: "Past Karnataka 2nd PUC examination question papers categorized by Midterm, Preparatory, and Annual exams.",
    icon: History,
  },
  "passing-package": {
    title: "Passing Package",
    dbType: "Passing Package",
    description: "High-yield blueprint-focused questions, key derivations, and simplified notes designed to secure passing and first-class marks.",
    icon: CheckCircle2,
  },
  "publication-books": {
    title: "Publication Books",
    dbType: "Publication Books",
    description: "Reference material, workbook guides, and renowned publisher study packages.",
    icon: BookMarked,
  },
};

const ALL_SUBJECTS = [
  "Physics",
  "Chemistry",
  "Computer Science",
  "Biology",
  "Mathematics",
  "English",
  "Hindi",
  "Kannada",
  "Sanskrit",
];

const PRACTICAL_CORE_SUBJECTS = [
  "Physics",
  "Chemistry",
  "Computer Science",
  "Biology",
];

const PRACTICAL_SUBTYPES = ["Scheme", "Resources", "Lab Manual", "Viva Questions"];
const PYQ_SUBTYPES = ["Midterm", "Preparatory", "Annual"];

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

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = (params.slug || "").toLowerCase();
  const { language, t } = useLanguage();
  const isKn = language === "kn";

  const meta = CATEGORIES_CONFIG[slug];

  const [activeSubject, setActiveSubject] = useState<string>("all");
  const [activeSubtype, setActiveSubtype] = useState<string>("all");
  const [activeYear, setActiveYear] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [previewCard, setPreviewCard] = useState<CardType | null>(null);

  const { data: sections } = useListSections();

  // If category has officialSourceUrl in matching section from DB or from metadata
  const matchingSection = sections?.find(
    (s) =>
      s.slug?.toLowerCase() === slug ||
      s.name?.toLowerCase() === meta?.title?.toLowerCase() ||
      s.name?.toLowerCase() === slug.replace(/-/g, " ") ||
      (slug === "mqp" && s.name?.toLowerCase().includes("model")) ||
      (slug === "question-bank" && s.name?.toLowerCase().includes("question bank")) ||
      (slug === "pyq" && (s.name?.toLowerCase().includes("previous") || s.name?.toLowerCase().includes("pyq")))
  );
  const officialSourceUrl = matchingSection?.officialSourceUrl?.trim() || meta?.officialSourceUrl;

  // Subjects to show for this category
  const subjectList = meta?.isPracticalOnly ? PRACTICAL_CORE_SUBJECTS : ALL_SUBJECTS;

  // Fetch all cards
  const { data: allCards, isLoading, isError, refetch } = useListCards(
    activeSubject !== "all" ? { subject: activeSubject } : {},
    {
      query: {
        queryKey: ["category-cards", activeSubject],
        placeholderData: (prev) => prev,
      },
    }
  );

  // Dynamically extract all examination years present in cards for PYQs
  const availableYears = useMemo(() => {
    if (slug !== "pyq") return [];
    const yearSet = new Set<string>();
    if (allCards) {
      allCards.forEach((card) => {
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
  }, [allCards, slug]);

  const filteredCards = useMemo(() => {
    if (!allCards || !meta) return [];

    return allCards.filter((card) => {
      // 1. Check if card matches this category (primary resourceType OR additionalCategories)
      const allTypes = [
        card.resourceType || "",
        ...(Array.isArray((card as any).additionalCategories) ? (card as any).additionalCategories : []),
      ].map((t) => String(t).toLowerCase());

      const targetType = meta.dbType.toLowerCase();

      const typeMatches = allTypes.some((cardType) => {
        if (slug === "notes") {
          return cardType === "notes" || cardType.includes("note");
        } else if (slug === "mqp") {
          return cardType.includes("model") || cardType.includes("mqp");
        } else if (slug === "mcq") {
          return cardType.includes("mcq") || cardType.includes("multiple choice");
        } else if (slug === "question-bank") {
          return cardType.includes("question bank");
        } else if (slug === "practical") {
          return cardType.includes("practical");
        } else if (slug === "pyq") {
          return (
            cardType.includes("previous") ||
            cardType.includes("pyq") ||
            cardType.includes("year")
          );
        } else if (slug === "passing-package") {
          return cardType.includes("passing");
        } else if (slug === "publication-books") {
          return cardType.includes("publication") || cardType.includes("book");
        } else {
          return (
            cardType === targetType ||
            cardType.includes(targetType) ||
            targetType.includes(cardType)
          );
        }
      });

      if (!typeMatches) return false;

      // 2. Practical category strictly allows only practical subjects
      if (meta.isPracticalOnly && card.subject) {
        const isCore = PRACTICAL_CORE_SUBJECTS.some(
          (s) => s.toLowerCase() === card.subject!.toLowerCase()
        );
        if (!isCore) return false;
      }

      // 3. Subject filter
      if (activeSubject !== "all") {
        if (!card.subject || card.subject.toLowerCase() !== activeSubject.toLowerCase()) {
          return false;
        }
      }

      // 4. Subtype filter
      if (activeSubtype !== "all") {
        if (!card.subtype || card.subtype.toLowerCase() !== activeSubtype.toLowerCase()) {
          return false;
        }
      }

      // 5. Year-wise filter (for PYQs)
      if (slug === "pyq" && activeYear !== "all") {
        const text = `${card.title || ""} ${card.semester || ""} ${card.chapter || ""} ${card.subtype || ""} ${card.description || ""}`.toLowerCase();
        if (!text.includes(activeYear.toLowerCase())) {
          return false;
        }
      }

      // 6. Price filter
      if (priceFilter === "free" && !card.isFree) return false;
      if (priceFilter === "paid" && card.isFree) return false;

      return true;
    });
  }, [allCards, meta, slug, activeSubject, activeSubtype, activeYear, priceFilter]);

  if (!meta) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 mx-auto mb-4">
          <FileText className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("Category not found", "ವರ್ಗ ಕಂಡುಬಂದಿಲ್ಲ")}</h2>
        <p className="text-sm text-gray-500 mb-6">
          {t("The requested resource category does not exist.", "ಕೋರಿದ ಸಂಪನ್ಮೂಲ ವರ್ಗ ಲಭ್ಯವಿಲ್ಲ.")}
        </p>
        <Link href="/">
          <Button variant="default">{t("Back to Home", "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ")}</Button>
        </Link>
      </div>
    );
  }

  const Icon = meta.icon;
  const isPractical = slug === "practical";
  const isPyq = slug === "pyq";
  const displayTitle = getCategoryDisplayTitle(slug, isKn) || meta.title;
  const displayDescription = getCategoryDisplayDescription(slug, isKn) || meta.description;

  return (
    <div className="max-w-5xl mx-auto w-full min-w-0 px-4 py-6 sm:py-10 pb-8 sm:pb-12">
      <SeoHead
        title={t(
          `Karnataka 2nd PUC ${meta.title} PDF - 2PUC`,
          `ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ${displayTitle} PDF - 2PUC`
        )}
        description={t(
          `${meta.description} Aligned with Karnataka 2nd PUC KSEAB 2026 syllabus for Physics, Chemistry, Math, Biology.`,
          `${displayDescription} ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ಬೋರ್ಡ್ ಪರೀಕ್ಷಾ ಅಧ್ಯಯನ ಸಾಮಗ್ರಿಗಳು.`
        )}
        keywords={`2nd puc ${meta.title.toLowerCase()}, karnataka 2nd puc ${slug}, 2nd puc study material pdf, kseab 2nd puc ${slug}, 2nd puc practical records, 2nd puc pyq`}
        canonicalPath={`/category/${slug}`}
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

      {/* Category Banner */}
      <div className="bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] rounded-xl p-6 mb-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] text-[#2F5BEA] dark:text-[#60A5FA] border border-[#E2E8F0] dark:border-[#293548]">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#14213D] dark:text-[#F1F5F9] tracking-tight">
                  {displayTitle}
                </h1>
                <Badge
                  variant="outline"
                  className="bg-[#F7F8FA] dark:bg-[#1C2638] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#293548] text-[13px] font-medium px-2.5 py-0.5 rounded-full"
                >
                  {t("Resource Category", "ಸಂಪನ್ಮೂಲ ವರ್ಗ")}
                </Badge>
                <span className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
                  {filteredCards.length} {filteredCards.length === 1 ? t("item", "ಐಟಂ") : t("items", "ಐಟಂಗಳು")}
                </span>
              </div>
              <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] sm:text-sm leading-relaxed max-w-2xl mt-1.5 font-normal">
                {displayDescription}
              </p>
            </div>
          </div>

          {officialSourceUrl && (
            <div className="shrink-0">
              <a
                href={officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284c7] dark:text-sky-400 bg-[#f0f9ff] dark:bg-[#1C2638] hover:bg-[#e0f2fe] dark:hover:bg-[#253248] border border-[#bae6fd] dark:border-[#293548] px-3.5 py-2 rounded-lg transition-colors shadow-2xs"
              >
                <span>{t("Official Government Source (KSEAB)", "ಕರ್ನಾಟಕ ಶಾಲಾ ಪರೀಕ್ಷಾ ಮಂಡಳಿ (KSEAB)")}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Filter by Subject Toolbar */}
      <div className="space-y-3.5 mb-6 w-full min-w-0">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
          <SlidersHorizontal className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
          <span>{t("Filter by Subject", "ವಿಷಯವಾರು ಫಿಲ್ಟರ್")}</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none scroll-smooth w-full touch-pan-x flex-nowrap">
          <Chip active={activeSubject === "all"} onClick={() => setActiveSubject("all")}>
            {t("All Subjects", "ಎಲ್ಲ ವಿಷಯಗಳು")}
          </Chip>
          {subjectList.map((subj) => (
            <Chip
              key={subj}
              active={activeSubject.toLowerCase() === subj.toLowerCase()}
              onClick={() => setActiveSubject(subj)}
            >
              {getSubjectDisplayName(subj, isKn)}
            </Chip>
          ))}
        </div>

        {/* Subtype Filter Pills (Only for Practical or PYQ categories) */}
        {(isPractical || isPyq) && (
          <div className="bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] rounded-xl p-3 flex items-center gap-2 overflow-x-auto scrollbar-none flex-nowrap">
            <span className="text-[13px] font-semibold text-[#14213D] dark:text-[#F1F5F9] mr-1 shrink-0">
              {isPractical ? t("Practical Subtype:", "ಪ್ರಾಯೋಗಿಕ ಉಪವಿಭಾಗ:") : t("Exam Category:", "ಪರೀಕ್ಷಾ ವರ್ಗ:")}
            </span>
            <Chip size="sm" active={activeSubtype === "all"} onClick={() => setActiveSubtype("all")}>
              {t("All", "ಎಲ್ಲ")}
            </Chip>
            {(isPractical ? PRACTICAL_SUBTYPES : PYQ_SUBTYPES).map((sub) => (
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

        {/* Year-Wise Filter Pills (Only for PYQs) */}
        {isPyq && (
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
      <div className="flex items-center justify-between gap-4 mb-6 bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] px-3.5 py-2.5 rounded-xl flex-wrap">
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
      {isLoading ? (
        <FileRowSkeleton count={5} />
      ) : isError ? (
        <ListErrorState
          title={t("Unable to load resources", "ಸಂಪನ್ಮೂಲಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ")}
          onRetry={() => refetch()}
        />
      ) : filteredCards.length === 0 ? (
        <ListEmptyState
          title={t("No resources found", "ಯಾವುದೇ ಸಂಪನ್ಮೂಲ ಕಂಡುಬಂದಿಲ್ಲ")}
          description={t(
            `No resources match the selected filters under ${meta.title}. Try selecting a different subject or resetting filters.`,
            `${displayTitle} ಅಡಿಯಲ್ಲಿ ಆಯ್ಕೆಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವುದೇ ಸಂಪನ್ಮೂಲ ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.`
          )}
          action={
            (activeSubject !== "all" || activeSubtype !== "all" || priceFilter !== "all") ? (
              <Button
                variant="outline"
                onClick={() => {
                  setActiveSubject("all");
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
                subject={card.subject}
                typeLabel={meta.title}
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

      {/* Category Academic Guide */}
      <CategoryAcademicGuide slug={slug} categoryTitle={displayTitle} />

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
