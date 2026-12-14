import {
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Laptop,
  BookA,
  Scroll,
  GraduationCap,
  Languages,
  BookOpen,
  FileText,
  HelpCircle,
  BookMarked,
  History,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

export interface SubjectItem {
  name: string;
  kannadaName: string;
  slug: string;
  description: string;
  icon: LucideIcon;
  badge: string;
  theme: {
    bg: string;
    border: string;
    hoverBorder: string;
    iconBg: string;
    iconColor: string;
    titleColor: string;
    countColor: string;
    accentHex: string;
  };
}

export const SCIENCE_SUBJECTS: SubjectItem[] = [
  {
    name: "Physics",
    kannadaName: "ಭೌತಶಾಸ್ತ್ರ",
    slug: "physics",
    description: "Derivations, formulas, numerical problems, and blueprint model questions",
    icon: Atom,
    badge: "Core Science",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#2563EB]/50 dark:hover:border-[#60A5FA]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#2563EB] dark:text-[#60A5FA]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#2563EB",
    },
  },
  {
    name: "Chemistry",
    kannadaName: "ರಸಾಯನಶಾಸ್ತ್ರ",
    slug: "chemistry",
    description: "Organic mechanisms, equations, physical chemistry numericals, and inorganic tables",
    icon: FlaskConical,
    badge: "Core Science",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#E11D48]/50 dark:hover:border-[#FB7185]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#E11D48] dark:text-[#FB7185]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#E11D48",
    },
  },
  {
    name: "Mathematics",
    kannadaName: "ಗಣಿತಶಾಸ್ತ್ರ",
    slug: "mathematics",
    description: "Calculus, vectors, 3D geometry, probability, matrices, and solved solutions",
    icon: Calculator,
    badge: "Core Science",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#4F46E5]/50 dark:hover:border-[#818CF8]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#4F46E5] dark:text-[#818CF8]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#4F46E5",
    },
  },
  {
    name: "Biology",
    kannadaName: "ಜೀವಶಾಸ್ತ್ರ",
    slug: "biology",
    description: "Labeled botany & zoology diagrams, high-yield definitions, and chapter summaries",
    icon: Dna,
    badge: "Core Science",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#16A34A]/50 dark:hover:border-[#4ADE80]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#16A34A] dark:text-[#4ADE80]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#16A34A",
    },
  },
  {
    name: "Computer Science",
    kannadaName: "ಗಣಕ ವಿಜ್ಞಾನ",
    slug: "computer-science",
    description: "C++, OOPs concepts, Boolean algebra, SQL queries, and networking schemes",
    icon: Laptop,
    badge: "Core Science",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#0D9488]/50 dark:hover:border-[#2DD4BF]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#0D9488] dark:text-[#2DD4BF]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#0D9488",
    },
  },
];

export const LANGUAGE_SUBJECTS: SubjectItem[] = [
  {
    name: "Kannada",
    kannadaName: "ಕನ್ನಡ",
    slug: "kannada",
    description: "Gadya, padya, vyakarana, context-based answers, and annual model papers",
    icon: GraduationCap,
    badge: "Language",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#D97706]/50 dark:hover:border-[#FBBF24]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#D97706] dark:text-[#FBBF24]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#D97706",
    },
  },
  {
    name: "English",
    kannadaName: "ಇಂಗ್ಲಿಷ್",
    slug: "english",
    description: "Literature notes, poetry analysis, grammar, comprehension, and format guides",
    icon: BookA,
    badge: "Language",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#7C3AED] dark:text-[#A78BFA]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#7C3AED",
    },
  },
  {
    name: "Hindi",
    kannadaName: "ಹಿಂದಿ",
    slug: "hindi",
    description: "Sahitya, kavita, vyakarana, essay writing, and previous question sets",
    icon: Scroll,
    badge: "Language",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#EA580C]/50 dark:hover:border-[#FB923C]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#EA580C] dark:text-[#FB923C]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#EA580C",
    },
  },
  {
    name: "Sanskrit",
    kannadaName: "ಸಂಸ್ಕೃತ",
    slug: "sanskrit",
    description: "Slokas, vyakarana, sandhi, vigraha vakya, translations, and chapter notes",
    icon: Languages,
    badge: "Language",
    theme: {
      bg: "bg-white dark:bg-[#151D2E]",
      border: "border-[#E2E8F0] dark:border-[#293548]",
      hoverBorder: "hover:border-[#475569]/50 dark:hover:border-[#94A3B8]/50",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconColor: "text-[#475569] dark:text-[#94A3B8]",
      titleColor: "text-[#14213D] dark:text-[#F1F5F9]",
      countColor: "text-[#475569] dark:text-[#94A3B8]",
      accentHex: "#475569",
    },
  },
];

export const ALL_SUBJECTS = [...SCIENCE_SUBJECTS, ...LANGUAGE_SUBJECTS];

export interface ResourceCategoryItem {
  title: string;
  kannadaTitle: string;
  slug: string;
  dbType: string;
  desc: string;
  icon: LucideIcon;
  badge: string;
  theme: {
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    iconBg: string;
    iconText: string;
    hoverBorder: string;
    accentHex: string;
  };
}

export const RESOURCE_CATEGORIES: ResourceCategoryItem[] = [
  {
    title: "Notes & Study Material",
    kannadaTitle: "ನೋಟ್ಸ್ ಮತ್ತು ಅಧ್ಯಯನ ಸಾಮಗ್ರಿ",
    slug: "notes",
    dbType: "Notes",
    desc: "Comprehensive chapterwise handwritten and typed notes, formulas, and derivations",
    icon: BookOpen,
    badge: "Core Notes",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Model Question Papers (MQP)",
    kannadaTitle: "ಮಾದರಿ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳು",
    slug: "mqp",
    dbType: "Model Question Papers (MQP)",
    desc: "Official Karnataka Board sample papers with blueprint schemes and answer keys",
    icon: FileText,
    badge: "Official KSEAB",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Question Bank",
    kannadaTitle: "ಪ್ರಶ್ನೆ ಕೋಶ",
    slug: "question-bank",
    dbType: "Question Bank",
    desc: "Board repeated questions, chapterwise 2M, 3M, 5M problems, and model answers",
    icon: BookMarked,
    badge: "High Yield",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Previous Year Papers (PYQs)",
    kannadaTitle: "ಹಿಂದಿನ ವರ್ಷದ ಪತ್ರಿಕೆಗಳು",
    slug: "pyq",
    dbType: "Previous Year Question Papers (PYQs)",
    desc: "Midterm, Preparatory, and Annual board examination question papers with solutions",
    icon: History,
    badge: "Past Papers",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Multiple Choice Questions (MCQ)",
    kannadaTitle: "ಬಹು ಆಯ್ಕೆಯ ಪ್ರಶ್ನೆಗಳು",
    slug: "mcq",
    dbType: "MCQ",
    desc: "Chapterwise 1-mark objective questions, assertions, and fill-in-the-blanks sets",
    icon: HelpCircle,
    badge: "Objective Practice",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Passing Package",
    kannadaTitle: "ಪಾಸಿಂಗ್ ಪ್ಯಾಕೇಜ್",
    slug: "passing-package",
    dbType: "Passing Package",
    desc: "High-yield frequently asked derivations & concepts for passing & first-class marks",
    icon: CheckCircle2,
    badge: "Essential",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Practical (Lab Manuals & Viva)",
    kannadaTitle: "ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆ",
    slug: "practical",
    dbType: "Practical",
    desc: "Marking schemes, apparatus guides, circuit diagrams, and viva-voce questions",
    icon: FlaskConical,
    badge: "Core Science",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
  {
    title: "Publication Books",
    kannadaTitle: "ಪ್ರಕಟಣಾ ಪುಸ್ತಕಗಳು",
    slug: "publication-books",
    dbType: "Publication Books",
    desc: "Renowned reference guidebooks, solved workbooks, and publisher question packages",
    icon: BookOpen,
    badge: "Reference",
    theme: {
      badgeBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      badgeBorder: "border-[#E2E8F0] dark:border-[#293548]",
      badgeText: "text-[#475569] dark:text-[#CBD5E1]",
      iconBg: "bg-[#F7F8FA] dark:bg-[#1C2638]",
      iconText: "text-[#2F5BEA] dark:text-[#60A5FA]",
      hoverBorder: "hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50",
      accentHex: "#2F5BEA",
    },
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const STUDENT_FAQS: FaqItem[] = [
  {
    question: "Are these study materials aligned with the latest Karnataka Board (KSEAB) syllabus?",
    answer: "Yes, all notes, blueprint model papers, and practical questions follow the 2024–2026 Karnataka Pre-University Education Department & KSEAB reduced syllabus and blueprint pattern.",
  },
  {
    question: "How do I access free vs paid PDF downloads?",
    answer: "Free study resources can be downloaded instantly by clicking 'Get PDF' with zero waiting time or ads. Paid resources (if any) provide a verified Razorpay checkout and instant permanent access under My Purchases.",
  },
  {
    question: "Can I download and print these files on Android phones?",
    answer: "Yes. All resources are standard, high-resolution printable PDFs optimized for low mobile data consumption and clear offline reading on any Android phone, iPhone, or laptop.",
  },
  {
    question: "What if a payment succeeds but the download does not start?",
    answer: "Your order is securely tied to your phone number and Razorpay order ID. You can instantly recover and re-download your material at any time under the 'My Purchases' tab, or reach out to us directly on Telegram for immediate assistance.",
  },
];

// Helper functions for bilingual translations
export function getSubjectDisplayName(subjectOrSlug: string, isKannada: boolean): string {
  if (!subjectOrSlug) return "";
  const lower = subjectOrSlug.toLowerCase().trim();
  const found = ALL_SUBJECTS.find(
    (s) => s.slug.toLowerCase() === lower || s.name.toLowerCase() === lower
  );
  if (found) {
    return isKannada ? found.kannadaName : found.name;
  }
  return subjectOrSlug;
}

export function getCategoryDisplayTitle(categoryOrSlug: string, isKannada: boolean): string {
  if (!categoryOrSlug) return "";
  const lower = categoryOrSlug.toLowerCase().trim();
  const found = RESOURCE_CATEGORIES.find(
    (c) =>
      c.slug.toLowerCase() === lower ||
      c.dbType.toLowerCase() === lower ||
      c.title.toLowerCase() === lower
  );
  if (found) {
    return isKannada ? found.kannadaTitle : found.title;
  }
  return categoryOrSlug;
}

export function getCategoryDisplayDescription(categoryOrSlug: string, isKannada: boolean): string {
  if (!categoryOrSlug) return "";
  const lower = categoryOrSlug.toLowerCase().trim();
  const found = RESOURCE_CATEGORIES.find(
    (c) =>
      c.slug.toLowerCase() === lower ||
      c.dbType.toLowerCase() === lower ||
      c.title.toLowerCase() === lower
  );
  if (found) {
    return found.desc;
  }
  return "";
}

export function getResourceTypeDisplayName(resourceType: string, isKannada: boolean): string {
  if (!resourceType) return "";
  if (!isKannada) return resourceType;
  const lower = resourceType.toLowerCase().trim();
  if (lower.includes("note")) return "ನೋಟ್ಸ್";
  if (lower.includes("model") || lower.includes("mqp")) return "ಮಾದರಿ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆ (MQP)";
  if (lower.includes("multiple") || lower.includes("mcq")) return "ಬಹು ಆಯ್ಕೆಯ ಪ್ರಶ್ನೆಗಳು (MCQ)";
  if (lower.includes("bank")) return "ಪ್ರಶ್ನೆ ಕೋಶ";
  if (lower.includes("practical")) return "ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆ";
  if (lower.includes("previous") || lower.includes("pyq")) return "ಹಿಂದಿನ ವರ್ಷದ ಪತ್ರಿಕೆಗಳು";
  if (lower.includes("passing")) return "ಪಾಸಿಂಗ್ ಪ್ಯಾಕೇಜ್";
  if (lower.includes("book") || lower.includes("publication")) return "ಪ್ರಕಟಣಾ ಪುಸ್ತಕಗಳು";
  return resourceType;
}
