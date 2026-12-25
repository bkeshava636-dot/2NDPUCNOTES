import { useQuery } from "@tanstack/react-query";
import { Smartphone, Download, CalendarDays, Monitor, Globe } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface PwaAnalyticsResponse {
  range: string;
  totalInstalls: number;
  rangeInstalls: number;
  todayInstalls: number;
  byPlatform: Array<{ platform: string; count: number }>;
  bySource: Array<{ source: string; count: number }>;
  recentInstalls: Array<{
    id: number;
    platform: string;
    source: string;
    createdAt: string;
  }>;
}

const SOURCE_LABELS: Record<string, string> = {
  popup: "First-Visit Popup",
  topbar: "Top Bar Button",
  browser: "Browser / Home Screen",
};

const PLATFORM_LABELS: Record<string, string> = {
  android: "Android",
  ios: "iOS / iPadOS",
  desktop: "Desktop",
  other: "Other",
};

export function PwaAnalyticsCard({ range }: { range: "24h" | "7d" | "30d" | "all" }) {
  const { data, isLoading, isError } = useQuery<PwaAnalyticsResponse>({
    queryKey: ["admin-pwa-analytics", range],
    queryFn: async () => {
      const res = await apiFetch(`/api/admin/pwa-analytics?range=${range}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    },
    refetchInterval: 30000,
  });

  const rangeLabel =
    range === "24h" ? "Last 24h" : range === "7d" ? "Last 7 Days" : range === "30d" ? "Last 30 Days" : "All Time";

  return (
    <Card className="border-[#e2e8f0] dark:border-[#293548] shadow-2xs overflow-hidden">
      <CardHeader className="pb-3 border-b border-[#eef2f6] dark:border-[#293548] bg-[#f8fafc]/70 dark:bg-[#151D2E]/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2F5BEA]/10 text-[#2F5BEA] dark:text-[#60A5FA]">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-[#14213D] dark:text-[#F1F5F9]">
                PWA App Installs
              </CardTitle>
              <CardDescription className="text-xs text-[#64748b] dark:text-[#94A3B8]">
                Unique students who installed the 2PUC app on Android, iOS, or Desktop
              </CardDescription>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#2F5BEA]/10 text-[#2F5BEA] dark:text-[#60A5FA]">
            {rangeLabel}
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-5">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-xs text-red-600 dark:text-red-400">
            Could not load PWA install analytics right now.
          </p>
        ) : (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#e2e8f0] dark:border-[#293548] bg-white dark:bg-[#0B0F19] p-3.5">
                <div className="flex items-center justify-between text-xs text-[#64748b] dark:text-[#94A3B8]">
                  <span>Total Installs</span>
                  <Download className="h-3.5 w-3.5 text-[#2F5BEA]" />
                </div>
                <p className="mt-1.5 text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9]">
                  {(data?.totalInstalls ?? 0).toLocaleString()}
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] dark:border-[#293548] bg-white dark:bg-[#0B0F19] p-3.5">
                <div className="flex items-center justify-between text-xs text-[#64748b] dark:text-[#94A3B8]">
                  <span>{rangeLabel}</span>
                  <CalendarDays className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <p className="mt-1.5 text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9]">
                  {(data?.rangeInstalls ?? 0).toLocaleString()}
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] dark:border-[#293548] bg-white dark:bg-[#0B0F19] p-3.5">
                <div className="flex items-center justify-between text-xs text-[#64748b] dark:text-[#94A3B8]">
                  <span>Today</span>
                  <Smartphone className="h-3.5 w-3.5 text-indigo-500" />
                </div>
                <p className="mt-1.5 text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9]">
                  {(data?.todayInstalls ?? 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Breakdowns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#e2e8f0] dark:border-[#293548] p-3.5 space-y-2.5">
                <h4 className="text-xs font-semibold text-[#14213D] dark:text-[#F1F5F9] flex items-center gap-1.5">
                  <Monitor className="h-3.5 w-3.5 text-[#2F5BEA]" />
                  <span>By Platform</span>
                </h4>
                {data && data.byPlatform.length > 0 ? (
                  <div className="space-y-2">
                    {data.byPlatform.map((item) => (
                      <div key={item.platform} className="flex items-center justify-between text-xs">
                        <span className="text-[#475569] dark:text-[#CBD5E1]">
                          {PLATFORM_LABELS[item.platform] || item.platform}
                        </span>
                        <span className="font-semibold text-[#14213D] dark:text-[#F1F5F9]">
                          {item.count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#94A3B8]">No installs recorded in this range yet.</p>
                )}
              </div>

              <div className="rounded-xl border border-[#e2e8f0] dark:border-[#293548] p-3.5 space-y-2.5">
                <h4 className="text-xs font-semibold text-[#14213D] dark:text-[#F1F5F9] flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-emerald-600" />
                  <span>By Install Source</span>
                </h4>
                {data && data.bySource.length > 0 ? (
                  <div className="space-y-2">
                    {data.bySource.map((item) => (
                      <div key={item.source} className="flex items-center justify-between text-xs">
                        <span className="text-[#475569] dark:text-[#CBD5E1]">
                          {SOURCE_LABELS[item.source] || item.source}
                        </span>
                        <span className="font-semibold text-[#14213D] dark:text-[#F1F5F9]">
                          {item.count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#94A3B8]">No installs recorded in this range yet.</p>
                )}
              </div>
            </div>

            {/* Recent Installs */}
            {data && data.recentInstalls.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#14213D] dark:text-[#F1F5F9]">
                  Recent Installs
                </h4>
                <div className="divide-y divide-[#eef2f6] dark:divide-[#293548] rounded-xl border border-[#e2e8f0] dark:border-[#293548] max-h-48 overflow-y-auto">
                  {data.recentInstalls.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-[#14213D] dark:text-[#F1F5F9]">
                          {PLATFORM_LABELS[row.platform] || row.platform}
                        </span>
                        <span className="text-[#94A3B8]">•</span>
                        <span className="text-[#64748b] dark:text-[#94A3B8] truncate">
                          {SOURCE_LABELS[row.source] || row.source}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#64748b] dark:text-[#A1AEC2] shrink-0">
                        {new Date(row.createdAt).toLocaleString([], {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
