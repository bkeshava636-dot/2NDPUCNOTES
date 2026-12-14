import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  fetchKcetCategories,
  fetchKcetMaterials,
  fetchKcetSubjects,
} from "@/lib/kcet-api";
import { KcetMaterialsBrowser } from "@/components/kcet/kcet-materials-browser";
import { getSubjectTheme } from "@/lib/subject-theme";
import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";

export default function KcetSubjectPage() {
  const [, params] = useRoute("/kcet/subject/:slug");
  const slug = decodeURIComponent(params?.slug || "").toLowerCase();

  const { data: subjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ["kcet-subjects"],
    queryFn: fetchKcetSubjects,
    staleTime: 60_000,
  });

  const { data: categories } = useQuery({
    queryKey: ["kcet-categories"],
    queryFn: fetchKcetCategories,
    staleTime: 60_000,
  });

  const { data: allMaterials, isLoading: materialsLoading, isError: materialsError, refetch: refetchMaterials } = useQuery({
    queryKey: ["kcet-materials"],
    queryFn: () => fetchKcetMaterials(),
    staleTime: 30_000,
  });

  const matchedSubject = (subjects || []).find(
    (s) =>
      s.slug.toLowerCase() === slug ||
      s.name.toLowerCase() === slug ||
      s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slug
  );

  const subjectTitle = matchedSubject?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) || "Subject";
  const subjectTheme = getSubjectTheme(subjectTitle);
  const SubjectIcon = subjectTheme.icon;
  const subjectMaterialsCount = (allMaterials || []).filter(
    (m) => m.subject.toLowerCase() === subjectTitle.toLowerCase()
  ).length;

  return (
    <div className="container max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <SeoHead
        title={`KCET ${subjectTitle} — Notes, PYQs, Formulas & Mock Papers | 2PUC`}
        description={
          matchedSubject?.description ||
          `Free Karnataka KCET ${subjectTitle} chapter-wise revision notes, previous year question papers, formula cheat sheets, and mock test PDFs.`
        }
        keywords={`kcet ${subjectTitle.toLowerCase()}, kcet ${subjectTitle.toLowerCase()} notes, kcet ${subjectTitle.toLowerCase()} pyqs, kcet formula sheet`}
        canonicalPath={`/kcet/subject/${slug}`}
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
          <span className="font-semibold text-[#0f172a] dark:text-white">{subjectTitle}</span>
        </div>
      </div>

      {/* Subject Header Banner */}
      {subjectsLoading ? (
        <Skeleton className="h-36 rounded-2xl" />
      ) : (
        <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]">
                <SubjectIcon className={`h-6 w-6 ${subjectTheme.iconColorClass}`} />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2F5BEA] dark:text-[#60A5FA]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>KCET Subject</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-[#F1F5F9]">
                  KCET {subjectTitle}
                </h1>
                <p className="text-[13px] sm:text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
                  {matchedSubject?.description ||
                    `All KCET ${subjectTitle} notes, PYQs, formula sheets, mock tests, syllabus, and objective PDFs.`}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-2 rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[13px] font-semibold text-[#14213D] dark:text-[#F1F5F9] shrink-0">
              <Sparkles className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span>{subjectMaterialsCount} PDFs</span>
            </div>
          </div>
        </section>
      )}

      {/* Filterable Materials Browser locked to this Subject */}
      <KcetMaterialsBrowser
        materials={allMaterials || []}
        subjects={subjects || []}
        categories={categories || []}
        lockedSubject={matchedSubject?.name || subjectTitle}
        isLoading={materialsLoading || subjectsLoading}
        isError={materialsError}
        onRetry={() => refetchMaterials()}
        searchPlaceholder={`Search inside KCET ${subjectTitle}...`}
      />
    </div>
  );
}
