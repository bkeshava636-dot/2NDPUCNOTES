import { useState, useMemo, useEffect } from "react";
import { Link, useSearch, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  fetchKcetStats,
  fetchKcetSubjects,
  fetchKcetCategories,
  fetchKcetMaterials,
  KcetMaterial,
} from "@/lib/kcet-api";
import { KcetDynamicIcon } from "@/components/kcet/kcet-icons";
import {
  KcetMaterialsBrowser,
  KcetPdfPreviewModal,
} from "@/components/kcet/kcet-materials-browser";
import { FileRow, ListErrorState } from "@/components/ui/file-row";
import { getSubjectTheme } from "@/lib/subject-theme";
import { getKcetDownloadUrl } from "@/lib/kcet-api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Download,
  Rocket,
  Sparkles,
  BookOpen,
  UploadCloud,
  X,
  Target,
  Clock,
  CheckCircle2,
  ArrowRight,
  Layers,
  Compass,
  GraduationCap,
} from "lucide-react";
import { SeoHead } from "@/components/seo-head";

export default function KcetHome() {
  const searchStr = useSearch();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [querySubject, setQuerySubject] = useState<string | undefined>(undefined);
  const [queryCategory, setQueryCategory] = useState<string | undefined>(undefined);
  const [previewMaterial, setPreviewMaterial] = useState<KcetMaterial | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(searchStr);
    const subParam = params.get("subject");
    const catParam = params.get("category");
    setQuerySubject(subParam || undefined);
    setQueryCategory(catParam || undefined);
  }, [searchStr]);

  const { data: stats } = useQuery({
    queryKey: ["kcet-stats"],
    queryFn: fetchKcetStats,
    staleTime: 60_000,
  });

  const { data: subjects, isLoading: subjectsLoading, isError: subjectsError, refetch: refetchSubjects } = useQuery({
    queryKey: ["kcet-subjects"],
    queryFn: fetchKcetSubjects,
    staleTime: 60_000,
  });

  const { data: categories, isLoading: categoriesLoading, isError: categoriesError, refetch: refetchCategories } = useQuery({
    queryKey: ["kcet-categories"],
    queryFn: fetchKcetCategories,
    staleTime: 60_000,
  });

  const { data: allMaterials, isLoading: materialsLoading, isError: materialsError, refetch: refetchMaterials } = useQuery({
    queryKey: ["kcet-materials"],
    queryFn: () => fetchKcetMaterials(),
    staleTime: 30_000,
  });

  const subjectCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of allMaterials || []) {
      const key = m.subject.toLowerCase();
      map.set(key, (map.get(key) || 0) + 1);
    }
    return map;
  }, [allMaterials]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of allMaterials || []) {
      const key = m.category.toLowerCase();
      map.set(key, (map.get(key) || 0) + 1);
    }
    return map;
  }, [allMaterials]);

  const featuredMaterials = useMemo(() => {
    return (allMaterials || []).filter((m) => m.isFeatured).slice(0, 3);
  }, [allMaterials]);

  const isSearchingOrParamFiltered =
    searchQuery.trim().length > 0 || Boolean(querySubject) || Boolean(queryCategory);

  const clearSearchAndParams = () => {
    setSearchQuery("");
    setQuerySubject(undefined);
    setQueryCategory(undefined);
    if (searchStr) {
      setLocation("/kcet");
    }
  };

  return (
    <div className="container max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-10 space-y-8 sm:space-y-10">
      <SeoHead
        title="KCET Competitive Arena — Physics, Chemistry, Maths & Biology Notes, PYQs, Formulas | 2PUC"
        description="Free Karnataka KCET Notes, Previous Year Question Papers (PYQs), Mock Tests, Syllabus Weightage, Objective Books & Formula Sheets for Physics, Chemistry, Mathematics, and Biology."
        keywords="kcet notes, kcet pyqs, kcet formula sheet, kcet syllabus weightage, karnataka cet physics chemistry maths biology"
        canonicalPath="/kcet"
      />

      {/* 1. Search Hero */}
      <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-6 sm:p-8 shadow-2xs transition-colors">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[#14213D] dark:text-[#E2E8F0] text-[13px] font-semibold">
            <Rocket className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
            <span>KCET Competitive Arena</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-[#F1F5F9] leading-tight">
            Master <span className="text-[#2F5BEA] dark:text-[#60A5FA]">Karnataka CET</span> with Speed &amp; Precision
          </h1>

          <p className="text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
            Curated competitive-exam library featuring revision notes, year-wise KCET PYQs, formula sheets, objective books, and mock papers across Physics, Chemistry, Mathematics &amp; Biology.
          </p>

          {/* Search Bar Scoped Strictly to KCET */}
          <div className="pt-1 max-w-xl">
            <div className="relative flex items-center rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#CBD5E1] dark:border-[#293548] focus-within:border-[#2F5BEA] dark:focus-within:border-[#60A5FA] focus-within:ring-2 focus-within:ring-[#2F5BEA]/20 transition-all px-3.5 h-12 shadow-2xs">
              <Search className="h-4 w-4 text-[#64748B] dark:text-[#94A3B8] shrink-0 mr-2.5" />
              <Input
                id="kcet-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search KCET chapters, PYQs, formulas, mock tests..."
                className="border-0 bg-transparent text-base text-[#14213D] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus-visible:ring-0 focus-visible:ring-offset-0 h-full px-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-[#14213D] dark:hover:text-[#F1F5F9] rounded-md"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Live Arena Telemetry Strip */}
          <div className="pt-1 flex flex-wrap items-center gap-2.5 text-[13px] text-[#475569] dark:text-[#94A3B8]">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]">
              <Sparkles className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span className="font-semibold text-[#14213D] dark:text-[#F1F5F9]">{stats?.totalMaterials ?? 0}</span>
              <span>KCET Resources</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]">
              <BookOpen className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span className="font-semibold text-[#14213D] dark:text-[#F1F5F9]">{stats?.totalSubjects ?? 4}</span>
              <span>Subjects</span>
            </div>
            {(stats?.totalDownloads ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]">
                <Download className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
                <span className="font-semibold text-[#14213D] dark:text-[#F1F5F9]">{(stats?.totalDownloads ?? 0).toLocaleString()}</span>
                <span>Downloads</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Active Search / Query Results View */}
      {isSearchingOrParamFiltered ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] dark:text-white flex items-center gap-2">
                <span>
                  {searchQuery.trim()
                    ? `Search results for "${searchQuery.trim()}"`
                    : `${querySubject || queryCategory} Materials`}
                </span>
              </h2>
              <p className="text-xs text-[#64748b] dark:text-slate-400">
                Scoped strictly to KCET resources
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={clearSearchAndParams}
              className="gap-1.5 text-xs border-sky-300 dark:border-cyan-500/40 text-sky-700 dark:text-cyan-300 hover:bg-sky-50 dark:hover:bg-cyan-500/10"
            >
              <X className="h-3.5 w-3.5" />
              <span>Back to Subjects &amp; Categories</span>
            </Button>
          </div>

          <KcetMaterialsBrowser
            materials={allMaterials || []}
            subjects={subjects || []}
            categories={categories || []}
            lockedSubject={querySubject}
            lockedCategory={queryCategory}
            externalSearch={searchQuery}
            hideSearchInput
            isLoading={materialsLoading}
            isError={materialsError}
            onRetry={() => refetchMaterials()}
            onClearAll={clearSearchAndParams}
          />
        </section>
      ) : (
        <>
          {/* 2. Browse by Subject Cards -> navigates to /kcet/subject/:slug */}
          <section id="kcet-subjects" className="space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 border-b border-[#e2e8f0] dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] dark:text-white tracking-tight">
                    Select Subject
                  </h2>
                  <Badge className="bg-sky-100 dark:bg-cyan-500/15 text-sky-700 dark:text-cyan-300 border border-sky-200 dark:border-cyan-400/30 text-[11px]">
                    {(subjects || []).length} Subjects
                  </Badge>
                </div>
                <p className="text-xs text-[#64748b] dark:text-slate-400 mt-0.5">
                  Open a subject hub for chapter notes, formulas, PYQs, and tests
                </p>
              </div>
            </div>

            {subjectsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            ) : subjectsError ? (
              <ListErrorState
                title="Unable to load KCET subjects"
                onRetry={() => refetchSubjects()}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {(subjects || []).map((sub) => {
                  const count = subjectCounts.get(sub.name.toLowerCase()) || 0;
                  const theme = getSubjectTheme(sub.name);
                  const SubjectIcon = theme.icon;
                  return (
                    <Link key={sub.id} href={`/kcet/subject/${sub.slug}`}>
                      <div className="group relative h-full text-left rounded-xl p-4 sm:p-5 border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50 shadow-2xs hover:shadow-sm transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548]">
                              <SubjectIcon className={`h-5 w-5 ${theme.iconColorClass}`} />
                            </div>
                            <span className="text-[13px] font-medium px-2.5 py-0.5 rounded-full bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[#475569] dark:text-[#94A3B8]">
                              {count} PDFs
                            </span>
                          </div>
                          <h3 className="mt-3.5 font-semibold text-base text-[#14213D] dark:text-[#F1F5F9] group-hover:text-[#2F5BEA] dark:group-hover:text-[#60A5FA] transition-colors">
                            {sub.name}
                          </h3>
                          {sub.description && (
                            <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                              {sub.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] dark:border-[#293548] flex items-center justify-between text-[13px] font-semibold text-[#2F5BEA] dark:text-[#60A5FA]">
                          <span>Open {sub.name}</span>
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Browse by Material Category Cards -> navigates to /kcet/category/:slug */}
          <section id="kcet-categories" className="space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 border-b border-[#e2e8f0] dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] dark:text-white tracking-tight flex items-center gap-2">
                    <Layers className="h-4.5 w-4.5 text-indigo-600 dark:text-violet-400" />
                    <span>Browse by Material Category</span>
                  </h2>
                  <Badge className="bg-indigo-100 dark:bg-violet-500/15 text-indigo-700 dark:text-violet-300 border border-indigo-200 dark:border-violet-400/30 text-[11px]">
                    {(categories || []).length} Categories
                  </Badge>
                </div>
                <p className="text-xs text-[#64748b] dark:text-slate-400 mt-0.5">
                  Explore dedicated KCET material collections — Notes, PYQs, Mock Papers, Syllabus, Objective Books &amp; Formulas
                </p>
              </div>
            </div>

            {categoriesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-36 rounded-xl" />
                ))}
              </div>
            ) : categoriesError ? (
              <ListErrorState
                title="Unable to load KCET categories"
                onRetry={() => refetchCategories()}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {(categories || []).map((cat) => {
                  const count = categoryCounts.get(cat.name.toLowerCase()) || 0;
                  return (
                    <Link key={cat.id} href={`/kcet/category/${cat.slug}`}>
                      <div className="group h-full bg-white dark:bg-[#151D2E] border border-[#E2E8F0] dark:border-[#293548] hover:border-[#2F5BEA]/50 dark:hover:border-[#60A5FA]/50 rounded-xl p-4 sm:p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-sm">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] dark:bg-[#1C2638] text-[#2F5BEA] dark:text-[#60A5FA] border border-[#E2E8F0] dark:border-[#293548]">
                              <KcetDynamicIcon name={cat.iconName} className="h-5 w-5" />
                            </div>
                            <span className="text-[13px] font-medium px-2.5 py-0.5 rounded-full bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[#475569] dark:text-[#94A3B8]">
                              {count} {count === 1 ? "PDF" : "PDFs"}
                            </span>
                          </div>

                          <h3 className="font-semibold text-base text-[#14213D] dark:text-[#F1F5F9] group-hover:text-[#2F5BEA] dark:group-hover:text-[#60A5FA] transition-colors">
                            {cat.name}
                          </h3>
                          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] mt-1.5 leading-relaxed line-clamp-2">
                            {cat.description ||
                              `Browse curated Karnataka CET ${cat.name} PDFs across Physics, Chemistry, Maths & Biology.`}
                          </p>
                        </div>

                        <div className="mt-4 pt-2.5 border-t border-[#F1F5F9] dark:border-[#293548] flex items-center justify-between text-[13px] font-semibold text-[#2F5BEA] dark:text-[#60A5FA]">
                          <span>Browse {cat.name}</span>
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Compact Featured Top Picks (only rendered if featured resources exist, max 3) */}
          {featuredMaterials.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#e2e8f0] dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] dark:text-white tracking-tight flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Featured Top Picks</span>
                  </h2>
                  <p className="text-xs text-[#64748b] dark:text-slate-400 mt-0.5">
                    High-yield KCET resources highlighted by educators
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {featuredMaterials.map((mat) => (
                  <FileRow
                    key={mat.id}
                    title={mat.title}
                    subject={mat.subject}
                    typeLabel={mat.category}
                    year={mat.year}
                    sizeLabel={mat.fileSizeKb ? `${(mat.fileSizeKb / 1024).toFixed(1)} MB` : null}
                    priceLabel="Free"
                    isFree
                    onView={() => setPreviewMaterial(mat)}
                    viewLabel="View"
                    downloadHref={getKcetDownloadUrl(mat.id)}
                    downloadLabel="Download"
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* 5. KCET Counselling 2026 Process & Option Entry Guide Section */}
      <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#293548] pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2F5BEA] dark:text-[#60A5FA] uppercase tracking-wider">
              <Compass className="h-4 w-4" />
              <span>KEA Official 2026 Process</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#14213D] dark:text-[#F1F5F9] tracking-tight">
              KCET Counselling &amp; Option Entry Guide
            </h2>
            <p className="text-[13px] sm:text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
              Complete breakdown of KEA seat allocation tracks, verification slip, the 6-stage roadmap, option entry shopping strategy (3 buckets), and the 4 choices explained.
            </p>
          </div>

          <Link href="/kcet/counselling" className="shrink-0">
            <Button className="gap-2 min-h-[44px] h-11 px-5 rounded-xl bg-[#2F5BEA] hover:bg-[#244BC5] text-white font-semibold">
              <span>Read Counselling Guide</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1">
            <span className="font-semibold text-[#2F5BEA] dark:text-[#60A5FA] text-[13px]">3 Entrance Tracks</span>
            <h4 className="font-semibold text-base text-[#14213D] dark:text-[#F1F5F9]">Merit Matching</h4>
            <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] leading-relaxed">
              NEET for Medical/AYUSH, KCET for Engg/Nursing/Agri/Vet, Class 12 for Allied Health.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1">
            <span className="font-semibold text-[#2F5BEA] dark:text-[#60A5FA] text-[13px]">6-Stage Journey</span>
            <h4 className="font-semibold text-base text-[#14213D] dark:text-[#F1F5F9]">Online Roadmap</h4>
            <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] leading-relaxed">
              Verification slip, ₹750 fee, biometric face login, mock allotment, and binding real rounds.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1">
            <span className="font-semibold text-[#2F5BEA] dark:text-[#60A5FA] text-[13px]">Wishlist Strategy</span>
            <h4 className="font-semibold text-base text-[#14213D] dark:text-[#F1F5F9]">The 3 Buckets</h4>
            <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] leading-relaxed">
              Dream Bucket (20%), Target Real Bucket (30%), and Safe Backup Bucket (30%).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1">
            <span className="font-semibold text-[#2F5BEA] dark:text-[#60A5FA] text-[13px]">The 4 Choices</span>
            <h4 className="font-semibold text-base text-[#14213D] dark:text-[#F1F5F9]">Result Decision</h4>
            <p className="text-[#475569] dark:text-[#94A3B8] text-[13px] leading-relaxed">
              Choice 1 Freeze, Choice 2 Hold &amp; Upgrade (Safest), Choice 3 Reject, Choice 4 Exit.
            </p>
          </div>
        </div>
      </section>

      {/* 6. KCET Exam Structure & Competitive Strategy Guide */}
      <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-6 sm:p-8 space-y-5 shadow-2xs">
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] dark:border-[#293548] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1C2638] border border-[#E2E8F0] dark:border-[#293548] text-[#2F5BEA] dark:text-[#60A5FA] shrink-0">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#14213D] dark:text-[#F1F5F9]">Karnataka CET (KCET) Exam Blueprint &amp; Strategy</h2>
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">KEA Official Examination Structure • PCM / PCB Competitive Overview</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-sm text-[#14213D] dark:text-[#F1F5F9]">
              <Clock className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span>Paper Format &amp; Timing</span>
            </div>
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              60 objective MCQs per subject (Physics, Chemistry, Mathematics, Biology) in 80 minutes each — roughly <strong className="text-[#14213D] dark:text-[#F1F5F9]">80 seconds per question</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-sm text-[#14213D] dark:text-[#F1F5F9]">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-[#4ADE80]" />
              <span>Marking &amp; Zero Negative</span>
            </div>
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Every correct response awards <strong className="text-[#14213D] dark:text-[#F1F5F9]">+1 Mark</strong> with <strong className="text-[#14213D] dark:text-[#F1F5F9]">zero negative marking</strong>. Always attempt all 60 questions per subject.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-[#293548] space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-sm text-[#14213D] dark:text-[#F1F5F9]">
              <Sparkles className="h-4 w-4 text-[#2F5BEA] dark:text-[#60A5FA]" />
              <span>1st &amp; 2nd PUC Syllabus Weightage</span>
            </div>
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Approximately <strong className="text-[#14213D] dark:text-[#F1F5F9]">70–75% questions</strong> come from 2nd PUC topics and <strong className="text-[#14213D] dark:text-[#F1F5F9]">25–30%</strong> from 1st PUC NCERT core fundamentals.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Student Community Contribution CTA */}
      <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#293548] bg-white dark:bg-[#151D2E] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2F5BEA] dark:text-[#60A5FA]">
            <UploadCloud className="h-4 w-4" />
            <span>KCET Student Community</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#14213D] dark:text-[#F1F5F9]">Have KCET Shortcuts, Formula Sheets, or PYQs?</h2>
          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] max-w-xl">
            Share your handwritten KCET notes, coaching mock papers, or chapter MCQ PDFs to help Karnataka CET aspirants.
          </p>
        </div>

        <Link href="/kcet/contribute" className="shrink-0">
          <Button className="gap-2 min-h-[44px] h-11 px-5 rounded-xl bg-[#2F5BEA] hover:bg-[#244BC5] text-white font-semibold">
            <span>Share KCET Material</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      {/* PDF Reader Preview Modal (used for Featured Picks) */}
      <KcetPdfPreviewModal material={previewMaterial} onClose={() => setPreviewMaterial(null)} />
    </div>
  );
}
