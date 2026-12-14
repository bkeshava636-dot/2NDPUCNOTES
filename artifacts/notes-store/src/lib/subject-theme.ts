import {
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Laptop,
  BookA,
  GraduationCap,
  Scroll,
  Languages,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

export interface SubjectTheme {
  icon: LucideIcon;
  iconColorClass: string;
  accentBarClass: string;
  accentHexLight: string;
  accentHexDark: string;
}

const DEFAULT_THEME: SubjectTheme = {
  icon: BookOpen,
  iconColorClass: "text-[#2F5BEA] dark:text-[#60A5FA]",
  accentBarClass: "bg-[#2F5BEA] dark:bg-[#60A5FA]",
  accentHexLight: "#2F5BEA",
  accentHexDark: "#60A5FA",
};

/**
 * Single approved subject colour map for both 2nd PUC and KCET.
 * Colours are used for icons and small accents only (never small text on white).
 */
export function getSubjectTheme(subjectName?: string | null): SubjectTheme {
  const lower = (subjectName || "").toLowerCase();

  if (lower.includes("phys")) {
    return {
      icon: Atom,
      iconColorClass: "text-[#2563EB] dark:text-[#60A5FA]",
      accentBarClass: "bg-[#2563EB] dark:bg-[#60A5FA]",
      accentHexLight: "#2563EB",
      accentHexDark: "#60A5FA",
    };
  }
  if (lower.includes("chem")) {
    return {
      icon: FlaskConical,
      iconColorClass: "text-[#E11D48] dark:text-[#FB7185]",
      accentBarClass: "bg-[#E11D48] dark:bg-[#FB7185]",
      accentHexLight: "#E11D48",
      accentHexDark: "#FB7185",
    };
  }
  if (lower.includes("math")) {
    return {
      icon: Calculator,
      iconColorClass: "text-[#4F46E5] dark:text-[#818CF8]",
      accentBarClass: "bg-[#4F46E5] dark:bg-[#818CF8]",
      accentHexLight: "#4F46E5",
      accentHexDark: "#818CF8",
    };
  }
  if (lower.includes("bio")) {
    return {
      icon: Dna,
      iconColorClass: "text-[#16A34A] dark:text-[#4ADE80]",
      accentBarClass: "bg-[#16A34A] dark:bg-[#4ADE80]",
      accentHexLight: "#16A34A",
      accentHexDark: "#4ADE80",
    };
  }
  if (lower.includes("comp")) {
    return {
      icon: Laptop,
      iconColorClass: "text-[#0D9488] dark:text-[#2DD4BF]",
      accentBarClass: "bg-[#0D9488] dark:bg-[#2DD4BF]",
      accentHexLight: "#0D9488",
      accentHexDark: "#2DD4BF",
    };
  }
  if (lower.includes("eng")) {
    return {
      icon: BookA,
      iconColorClass: "text-[#7C3AED] dark:text-[#A78BFA]",
      accentBarClass: "bg-[#7C3AED] dark:bg-[#A78BFA]",
      accentHexLight: "#7C3AED",
      accentHexDark: "#A78BFA",
    };
  }
  if (lower.includes("kan")) {
    return {
      icon: GraduationCap,
      iconColorClass: "text-[#D97706] dark:text-[#FBBF24]",
      accentBarClass: "bg-[#D97706] dark:bg-[#FBBF24]",
      accentHexLight: "#D97706",
      accentHexDark: "#FBBF24",
    };
  }
  if (lower.includes("hin")) {
    return {
      icon: Scroll,
      iconColorClass: "text-[#EA580C] dark:text-[#FB923C]",
      accentBarClass: "bg-[#EA580C] dark:bg-[#FB923C]",
      accentHexLight: "#EA580C",
      accentHexDark: "#FB923C",
    };
  }
  if (lower.includes("san")) {
    return {
      icon: Languages,
      iconColorClass: "text-[#475569] dark:text-[#94A3B8]",
      accentBarClass: "bg-[#475569] dark:bg-[#94A3B8]",
      accentHexLight: "#475569",
      accentHexDark: "#94A3B8",
    };
  }

  return DEFAULT_THEME;
}
