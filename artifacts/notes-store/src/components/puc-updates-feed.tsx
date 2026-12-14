import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { buildApiUrl } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Newspaper,
  ExternalLink,
  RefreshCw,
  Calendar,
  FileText,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface KseabUpdateLink {
  label: string;
  url: string;
}

interface KseabUpdateItem {
  id: string;
  title: string;
  about: string;
  dateLabel: string;
  publishedAt: string | null;
  isWithinLast30Days: boolean;
  isNew: boolean;
  links: KseabUpdateLink[];
  sourceName: string;
  sourceUrl: string;
}

interface KseabUpdatesResponse {
  sourceName: string;
  sourceUrl: string;
  checkedAt: string;
  windowDays: number;
  recentUpdates: KseabUpdateItem[];
  latestKnownUpdate: KseabUpdateItem | null;
  fetchError?: string;
}

async function fetchPucUpdates(forceRefresh = false): Promise<KseabUpdatesResponse> {
  const path = forceRefresh ? "/api/puc-updates?refresh=1" : "/api/puc-updates";
  const res = await fetch(buildApiUrl(path));
  if (!res.ok) {
    throw new Error(`Failed to fetch updates (${res.status})`);
  }
  return res.json();
}

export function PucUpdatesFeed() {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["puc-official-updates"],
    queryFn: () => fetchPucUpdates(false),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const fresh = await fetchPucUpdates(true);
      queryClient.setQueryData(["puc-official-updates"], fresh);
    } catch {
      // Keep existing cached data on transient refresh error
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-[#e2e8f0] dark:border-[#293548] bg-[#f8fafc]/70 dark:bg-[#151D2E]/60 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-52" />
          <Skeleton className="h-5 w-28" />
        </div>
        <Skeleton className="h-20 w-full rounded-xl" />
      </section>
    );
  }

  if (isError || !data) {
    return null;
  }

  const hasRecent = data.recentUpdates.length > 0;
  const displayItems = hasRecent
    ? data.recentUpdates
    : data.latestKnownUpdate
      ? [data.latestKnownUpdate]
      : [];

  const checkedTime = (() => {
    try {
      return new Date(data.checkedAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Just now";
    }
  })();

  return (
    <section
      aria-label="2nd PUC Official News and Updates"
      className="rounded-2xl border border-blue-200/80 dark:border-indigo-500/30 bg-gradient-to-br from-blue-50/60 via-white to-slate-50/70 dark:from-[#121A2B] dark:via-[#151D2E] dark:to-[#0F172A] p-4 sm:p-5 shadow-2xs space-y-3.5"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#e2e8f0]/80 dark:border-[#293548] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/10 dark:bg-indigo-500/20 text-blue-600 dark:text-indigo-400">
            <Newspaper className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#0f172a] dark:text-[#F1F5F9]">
                2nd PUC Official News &amp; Updates
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Last {data.windowDays} Days
              </span>
            </div>
            <p className="text-[11px] text-[#64748b] dark:text-[#A1AEC2]">
              Tracked live from KSEAB • Checked {checkedTime}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={data.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-indigo-400 hover:underline px-2 py-1 rounded-md bg-white/80 dark:bg-[#0B0F19]/60 border border-[#e2e8f0] dark:border-[#293548]"
          >
            <span>Source: KSEAB</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="h-7 px-2 text-xs text-[#475569] dark:text-[#A1AEC2] hover:text-blue-600 dark:hover:text-indigo-400"
            title="Check KSEAB for new updates"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Status notice if no updates in the past 30 days */}
      {!hasRecent && (
        <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#A1AEC2] bg-white/80 dark:bg-[#0B0F19]/50 border border-[#e2e8f0] dark:border-[#293548] rounded-xl px-3 py-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            No new circulars posted on KSEAB Student Corner in the last 30 days. Showing the latest official notice below:
          </span>
        </div>
      )}

      {/* Latest Updates List (max 4 within 30 days, or 1 latest snapshot) */}
      {displayItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-2.5">
          {displayItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#e2e8f0] dark:border-[#293548] bg-white dark:bg-[#0B0F19]/80 p-3.5 sm:p-4 flex flex-col gap-2 hover:border-blue-300 dark:hover:border-indigo-500/40 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="text-[10px] font-mono font-semibold px-2 py-0.5 border-blue-200 dark:border-indigo-500/30 text-blue-700 dark:text-indigo-300 bg-blue-50/70 dark:bg-indigo-500/10 gap-1"
                  >
                    <Calendar className="h-2.5 w-2.5" />
                    {item.dateLabel}
                  </Badge>
                  {item.isNew && (
                    <Badge className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-500 text-white hover:bg-amber-600 gap-1">
                      <Sparkles className="h-2.5 w-2.5" />
                      NEW
                    </Badge>
                  )}
                </div>

                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-[#64748b] dark:text-[#8291A8] hover:text-blue-600 dark:hover:text-indigo-400 inline-flex items-center gap-1"
                >
                  <span>{item.sourceName}</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>

              <h3 className="text-xs sm:text-sm font-bold text-[#0f172a] dark:text-[#F1F5F9] leading-snug">
                {item.title}
              </h3>

              <p className="text-xs text-[#475569] dark:text-[#A1AEC2] leading-relaxed">
                <span className="font-semibold text-[#334155] dark:text-slate-200">
                  What it&apos;s about:{" "}
                </span>
                {item.about}
              </p>

              {item.links.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {item.links.map((link, idx) => (
                    <a
                      key={`${item.id}-link-${idx}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 dark:bg-indigo-500/15 text-blue-700 dark:text-indigo-300 hover:bg-blue-100 dark:hover:bg-indigo-500/25 border border-blue-200/80 dark:border-indigo-500/30 transition-colors"
                    >
                      <FileText className="h-3 w-3 shrink-0" />
                      <span className="line-clamp-1 max-w-[240px] sm:max-w-[360px]">
                        {link.label}
                      </span>
                      <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-75" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#64748b] dark:text-[#A1AEC2]">
          Unable to load recent circulars right now. Check the{" "}
          <a
            href={data.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-indigo-400 underline"
          >
            official KSEAB Student Corner
          </a>{" "}
          directly.
        </p>
      )}
    </section>
  );
}
