import { BookOpen } from "lucide-react";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Standardized 2PUC wordmark & brand logo component.
 * Features a modern, balanced sans-serif wordmark:
 * numeral '2' with brand-blue styling paired seamlessly with 'PUC'.
 * Strictly shows ONLY '2PUC' with no subtitle, tagline, or extra supporting text.
 */
export function BrandLogo({ className = "", size = "md" }: BrandLogoProps) {
  const iconSizes = {
    sm: "h-7 w-7 text-xs rounded-lg",
    md: "h-7 w-7 sm:h-8.5 sm:w-8.5 text-sm rounded-xl",
    lg: "h-9.5 w-9.5 sm:h-10 sm:w-10 text-base rounded-xl",
  };

  const textSizes = {
    sm: "text-base tracking-tight",
    md: "text-base sm:text-xl tracking-tight",
    lg: "text-2xl sm:text-3xl tracking-tight",
  };

  return (
    <div className={`inline-flex items-center gap-1.5 sm:gap-2.5 select-none ${className}`}>
      <div
        className={`flex ${iconSizes[size]} shrink-0 items-center justify-center bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] dark:from-[#1C2638] dark:to-[#151D2E] text-[#2563eb] dark:text-[#818CF8] border border-[#bfdbfe]/80 dark:border-[#293548] shadow-2xs`}
      >
        <BookOpen className="h-[48%] w-[48%]" />
      </div>
      <span className={`font-black ${textSizes[size]} text-[#0f172a] dark:text-[#F1F5F9] font-sans inline-flex items-baseline tracking-tight`}>
        <span className="text-[#2563eb] dark:text-[#818CF8] mr-0.5">2</span>
        <span>PUC</span>
      </span>
    </div>
  );
}
