import { ReactNode } from "react";
import { Link } from "wouter";
import { Eye, Download, ShoppingCart, FileText, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSubjectTheme } from "@/lib/subject-theme";
import { cn } from "@/lib/utils";

export interface FileRowProps {
  title: string;
  subject?: string | null;
  typeLabel?: string | null;
  year?: string | number | null;
  sizeLabel?: string | null;
  priceLabel: string;
  originalPriceLabel?: string | null;
  isFree?: boolean;
  href?: string;
  onPrefetch?: () => void;
  onView?: () => void;
  viewLabel?: string;
  downloadHref?: string;
  downloadLabel?: string;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  className?: string;
}

/**
 * Shared compact FileRow used across 2nd PUC and KCET material lists.
 * Shows subject icon, title, type, year, size, price once, View, and Download/Buy.
 */
export function FileRow({
  title,
  subject,
  typeLabel,
  year,
  sizeLabel,
  priceLabel,
  originalPriceLabel,
  isFree = true,
  href,
  onPrefetch,
  onView,
  viewLabel = "View",
  downloadHref,
  downloadLabel = "Download",
  onPrimaryAction,
  primaryActionLabel,
  className,
}: FileRowProps) {
  const theme = getSubjectTheme(subject);
  const SubjectIcon = theme.icon;

  const metaParts = [typeLabel, year ? String(year) : null, sizeLabel].filter(Boolean);

  const titleNode = href ? (
    <Link
      href={href}
      onPointerEnter={onPrefetch}
      onFocus={onPrefetch}
      className="text-[15px] sm:text-base font-semibold text-[#14213D] dark:text-[#F1F5F9] hover:text-[#2F5BEA] dark:hover:text-[#60A5FA] transition-colors leading-snug break-words focus-visible:outline-none focus-visible:underline"
    >
      {title}
    </Link>
  ) : (
    <h3 className="text-[15px] sm:text-base font-semibold text-[#14213D] dark:text-[#F1F5F9] leading-snug break-words">
      {title}
    </h3>
  );

  return (
    <article
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 rounded-xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-4 shadow-2xs hover:border-[#CBD5E1] dark:hover:border-[#3B4B63] transition-colors",
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]"
          aria-hidden="true"
        >
          <SubjectIcon className={cn("h-5 w-5", theme.iconColorClass)} />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          {titleNode}
          {metaParts.length > 0 && (
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {metaParts.map((part, idx) => (
                <span key={`${part}-${idx}`} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#3B4B63]">·</span>}
                  <span>{part}</span>
                </span>
              ))}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-2 sm:gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9] dark:border-[#293548]/70">
        <div className="flex items-baseline gap-1.5 mr-1">
          <span
            className={cn(
              "text-[13px] font-semibold px-2.5 py-1 rounded-md border",
              isFree
                ? "bg-[#F7F8FA] dark:bg-[#1C2638] text-[#14213D] dark:text-[#F1F5F9] border-[#E2E8F0] dark:border-[#293548]"
                : "bg-[#F7F8FA] dark:bg-[#1C2638] text-[#14213D] dark:text-[#F1F5F9] border-[#E2E8F0] dark:border-[#293548]"
            )}
          >
            {priceLabel}
          </span>
          {originalPriceLabel && (
            <span className="text-[13px] text-[#64748B] dark:text-[#94A3B8] line-through">
              {originalPriceLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onView && (
            <Button
              type="button"
              variant="outline"
              onClick={onView}
              className="min-h-[44px] h-11 px-3.5 rounded-lg text-[13px] font-semibold border-[#CBD5E1] dark:border-[#293548] bg-white dark:bg-[#151D2E] text-[#14213D] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1C2638] gap-1.5 cursor-pointer"
            >
              <Eye className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span>{viewLabel}</span>
            </Button>
          )}

          {downloadHref ? (
            <a
              href={downloadHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] h-11 px-4 rounded-lg text-[13px] font-semibold bg-[#2F5BEA] hover:bg-[#244BC5] text-white transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>{downloadLabel}</span>
            </a>
          ) : href && isFree ? (
            <Link href={href} onPointerEnter={onPrefetch} onFocus={onPrefetch}>
              <Button
                type="button"
                className="min-h-[44px] h-11 px-4 rounded-lg text-[13px] font-semibold bg-[#2F5BEA] hover:bg-[#244BC5] text-white gap-1.5 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{downloadLabel}</span>
              </Button>
            </Link>
          ) : href ? (
            <Link href={href} onPointerEnter={onPrefetch} onFocus={onPrefetch}>
              <Button
                type="button"
                className="min-h-[44px] h-11 px-4 rounded-lg text-[13px] font-semibold bg-[#2F5BEA] hover:bg-[#244BC5] text-white gap-1.5 cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>{primaryActionLabel || "Buy"}</span>
              </Button>
            </Link>
          ) : onPrimaryAction ? (
            <Button
              type="button"
              onClick={onPrimaryAction}
              className="min-h-[44px] h-11 px-4 rounded-lg text-[13px] font-semibold bg-[#2F5BEA] hover:bg-[#244BC5] text-white gap-1.5 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{primaryActionLabel || downloadLabel}</span>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function FileRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading materials">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 flex-1">
            <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-3/4 max-w-md" />
              <Skeleton className="h-4 w-1/2 max-w-xs" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-16 rounded-md" />
            <Skeleton className="h-11 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-8 sm:p-10 text-center space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[#475569] dark:text-[#94A3B8]">
        <FileText className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#14213D] dark:text-[#F1F5F9]">{title}</h3>
      <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ListErrorState({
  title = "Unable to load resources",
  description = "Please check your connection and try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#151D2E] p-8 text-center space-y-3"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/40 text-[#E11D48] dark:text-[#FB7185]">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#14213D] dark:text-[#F1F5F9]">{title}</h3>
      <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">{description}</p>
      {onRetry && (
        <div className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="min-h-[44px] h-11 px-4 gap-2 text-[13px] font-semibold"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try Again</span>
          </Button>
        </div>
      )}
    </div>
  );
}
