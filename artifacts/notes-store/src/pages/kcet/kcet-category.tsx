import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  fetchKcetCategories,
  fetchKcetMaterials,
  fetchKcetSubjects,
} from "@/lib/kcet-api";
import { KcetDynamicIcon } from "@/components/kcet/kcet-icons";
import { KcetMaterialsBrowser } from "@/components/kcet/kcet-materials-browser";
import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Layers, Sparkles } from "lucide-react";

export default function KcetCategoryPage() {
  const [, params] = useRoute("/kcet/category/:slug");
  const slug = decodeURIComponent(params?.slug || "").toLowerCase();

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["kcet-categories"],
    queryFn: fetchKcetCategories,
    staleTime: 60_000,
  });

  const { data: subjects } = useQuery({
    queryKey: ["kcet-subjects"],
    queryFn: fetchKcetSubjects,
    staleTime: 60_000,
  });

  const { data: allMaterials, isLoading: materialsLoading, isError: materialsError, refetch: refetchMaterials } = useQuery({
    queryKey: ["kcet-materials"],
    queryFn: () => fetchKcetMaterials(),
    staleTime: 30_000,
  });

  const matchedCategory = (categories || []).find(
    (c) =>
      c.slug.toLowerCase() === slug ||
      c.name.toLowerCase() === slug ||
      c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slug
  );

  const categoryTitle = matchedCategory?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) || "Category";
  const categoryMaterialsCount = (allMaterials || []).filter(
    (m) => m.category.toLowerCase() === categoryTitle.toLowerCase()
  ).length;

  return (
    <div className="container max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <SeoHead
        title={`KCET ${categoryTitle} — Physics, Chemistry, Maths & Biology | 2PUC`}
        description={
          matchedCategory?.description ||
          `Download Karnataka KCET ${categoryTitle} PDFs across Physics, Chemistry, Mathematics, and Biology. Free chapter-wise competitive exam resources.`
        }
        keywords={`kcet ${categoryTitle.toLowerCase()}, karnataka cet ${categoryTitle.toLowerCase()}, kcet pdf, kcet physics chemistry maths biology`}
        canonicalPath={`/kcet/category/${slug}`}
      />

      {/* Breadcrumb Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/kcet">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-sky-600 dark:hover:text-cyan-300 hover:bg-sky-50 dark:hover:bg-cyan-500/10 px-2.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to KCET Arena</span>
          </Button>
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-[#64748b] dark:text-slate-400">
          <Link href="/kcet" className="hover:text-sky-600 dark:hover:text-cyan-300 transition-colors">
            KCET
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0f172a] dark:text-white">{categoryTitle}</span>
        </div>
      </div>

      {/* Category Header Banner */}
      {categoriesLoading ? (
        <Skeleton className="h-36 rounded-2xl" />
      ) : (
        <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] text-[#2F5BEA] dark:text-[#60A5FA] border border-[#E2E8F0] dark:border-[#293548]">
                <KcetDynamicIcon name={matchedCategory?.iconName || "Layers"} className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2F5BEA] dark:text-[#60A5FA]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>KCET Category</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-[#F1F5F9]">
                  {categoryTitle}
                </h1>
                <p className="text-[13px] sm:text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
                  {matchedCategory?.description ||
                    `Browse verified KCET ${categoryTitle} organized by subject, chapter, and exam year.`}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-2 rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[13px] font-semibold text-[#14213D] dark:text-[#F1F5F9] shrink-0">
              <Sparkles className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span>{categoryMaterialsCount} PDFs</span>
            </div>
          </div>
        </section>
      )}

      {/* Filterable Materials Browser locked to this Category */}
      <KcetMaterialsBrowser
        materials={allMaterials || []}
        subjects={subjects || []}
        categories={categories || []}
        lockedCategory={matchedCategory?.name || categoryTitle}
        isLoading={materialsLoading || categoriesLoading}
        isError={materialsError}
        onRetry={() => refetchMaterials()}
        searchPlaceholder={`Search inside KCET ${categoryTitle}...`}
      />
    </div>
  );
}
