import * as React from "react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  size?: "md" | "sm";
}

/**
 * Shared filter/selection Chip with >=44px tap target by default and clear focus state.
 */
export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, active = false, size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={active}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors shrink-0 cursor-pointer select-none",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5BEA] focus-visible:ring-offset-2 dark:focus-visible:ring-[#60A5FA] dark:focus-visible:ring-offset-[#0B0F19]",
          size === "md" ? "min-h-[44px] px-4 text-[13px]" : "min-h-[36px] px-3 text-[13px]",
          active
            ? "bg-[#2F5BEA] text-white border border-[#2F5BEA] dark:bg-[#2F5BEA] dark:border-[#2F5BEA]"
            : "bg-white dark:bg-[#151D2E] text-[#14213D] dark:text-[#E2E8F0] border border-[#E2E8F0] dark:border-[#293548] hover:bg-[#F7F8FA] dark:hover:bg-[#1C2638] hover:border-[#CBD5E1] dark:hover:border-[#3B4B63]",
          className
        )}
        {...props}
      />
    );
  }
);
Chip.displayName = "Chip";
