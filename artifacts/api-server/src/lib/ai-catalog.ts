import { db } from "@workspace/db";
import {
  sectionsTable,
  cardsTable,
  kcetSubjectsTable,
  kcetCategoriesTable,
  kcetMaterialsTable,
  kcetCounsellingTable,
} from "@workspace/db";
import { and, asc, desc, eq } from "drizzle-orm";
import { getAiCacheVersion } from "./ai-cache.js";
import { logger } from "./logger.js";
import { getKseabUpdates, type KseabUpdatesResponse } from "./kseab-updates.js";

export interface PublicSectionSummary {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  officialSourceUrl: string | null;
}

export interface PublicCardSummary {
  id: number;
  title: string;
  description: string | null;
  subject: string | null;
  chapter: string | null;
  semester: string | null;
  resourceType: string;
  subtype: string | null;
  isFree: boolean;
  pricePaise: number;
  discountPricePaise: number | null;
  isFeatured: boolean;
  isNew: boolean;
  isRecommended: boolean;
}

export interface PublicKcetSubjectSummary {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface PublicKcetCategorySummary {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface PublicKcetMaterialSummary {
  id: number;
  subject: string;
  category: string;
  title: string;
  description: string | null;
  chapter: string | null;
  year: number | null;
  fileSizeKb: number | null;
  pageCount: number | null;
  isFeatured: boolean;
}

export interface PublicCounsellingSummary {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  notice: string | null;
  content: string;
  academicYear: string;
}

export interface LiveCatalogSnapshot {
  timestamp: number;
  version: number;
  pucSections: PublicSectionSummary[];
  pucCards: PublicCardSummary[];
  kcetSubjects: PublicKcetSubjectSummary[];
  kcetCategories: PublicKcetCategorySummary[];
  kcetMaterials: PublicKcetMaterialSummary[];
  kcetCounselling: PublicCounsellingSummary | null;
  kseabUpdates: KseabUpdatesResponse | null;
}

const CATALOG_TTL_MS = 60_000;
let catalogCache: LiveCatalogSnapshot | null = null;
let inflightRefresh: { version: number; promise: Promise<LiveCatalogSnapshot> } | null = null;

async function safeQuery<T>(
  label: string,
  queryPromise: Promise<T>,
  fallback: T
): Promise<{ ok: boolean; data: T }> {
  try {
    const data = await queryPromise;
    return { ok: true, data };
  } catch (err) {
    logger.warn({ err: err instanceof Error ? err.message : String(err), label }, "AI catalog query failed");
    return { ok: false, data: fallback };
  }
}

async function fetchFreshCatalog(
  version: number
): Promise<{ snapshot: LiveCatalogSnapshot; degraded: boolean }> {
  const prev = catalogCache;
  const [
    pucSectionsRes,
    pucCardsRes,
    kcetSubjectsRes,
    kcetCategoriesRes,
    kcetMaterialsRes,
    counsellingRes,
    kseabUpdates,
  ] = await Promise.all([
    safeQuery(
      "sections",
      db
        .select({
          id: sectionsTable.id,
          name: sectionsTable.name,
          slug: sectionsTable.slug,
          description: sectionsTable.description,
          officialSourceUrl: sectionsTable.officialSourceUrl,
        })
        .from(sectionsTable)
        .where(eq(sectionsTable.isVisible, true))
        .orderBy(asc(sectionsTable.sortOrder), asc(sectionsTable.id)),
      prev?.pucSections ?? ([] as PublicSectionSummary[])
    ),

    safeQuery(
      "cards",
      db
        .select({
          id: cardsTable.id,
          title: cardsTable.title,
          description: cardsTable.description,
          subject: cardsTable.subject,
          chapter: cardsTable.chapter,
          semester: cardsTable.semester,
          resourceType: cardsTable.resourceType,
          subtype: cardsTable.subtype,
          isFree: cardsTable.isFree,
          pricePaise: cardsTable.pricePaise,
          discountPricePaise: cardsTable.discountPricePaise,
          isFeatured: cardsTable.isFeatured,
          isNew: cardsTable.isNew,
          isRecommended: cardsTable.isRecommended,
        })
        .from(cardsTable)
        .where(and(eq(cardsTable.isVisible, true), eq(cardsTable.isDeleted, false)))
        .orderBy(asc(cardsTable.sortOrder), desc(cardsTable.id)),
      prev?.pucCards ?? ([] as PublicCardSummary[])
    ),

    safeQuery(
      "kcet_subjects",
      db
        .select({
          id: kcetSubjectsTable.id,
          name: kcetSubjectsTable.name,
          slug: kcetSubjectsTable.slug,
          description: kcetSubjectsTable.description,
        })
        .from(kcetSubjectsTable)
        .where(eq(kcetSubjectsTable.isVisible, true))
        .orderBy(asc(kcetSubjectsTable.sortOrder), asc(kcetSubjectsTable.id)),
      prev?.kcetSubjects ?? ([] as PublicKcetSubjectSummary[])
    ),

    safeQuery(
      "kcet_categories",
      db
        .select({
          id: kcetCategoriesTable.id,
          name: kcetCategoriesTable.name,
          slug: kcetCategoriesTable.slug,
          description: kcetCategoriesTable.description,
        })
        .from(kcetCategoriesTable)
        .where(eq(kcetCategoriesTable.isVisible, true))
        .orderBy(asc(kcetCategoriesTable.sortOrder), asc(kcetCategoriesTable.id)),
      prev?.kcetCategories ?? ([] as PublicKcetCategorySummary[])
    ),

    safeQuery(
      "kcet_materials",
      db
        .select({
          id: kcetMaterialsTable.id,
          subject: kcetMaterialsTable.subject,
          category: kcetMaterialsTable.category,
          title: kcetMaterialsTable.title,
          description: kcetMaterialsTable.description,
          chapter: kcetMaterialsTable.chapter,
          year: kcetMaterialsTable.year,
          fileSizeKb: kcetMaterialsTable.fileSizeKb,
          pageCount: kcetMaterialsTable.pageCount,
          isFeatured: kcetMaterialsTable.isFeatured,
        })
        .from(kcetMaterialsTable)
        .where(eq(kcetMaterialsTable.isVisible, true))
        .orderBy(asc(kcetMaterialsTable.sortOrder), desc(kcetMaterialsTable.id)),
      prev?.kcetMaterials ?? ([] as PublicKcetMaterialSummary[])
    ),

    safeQuery(
      "kcet_counselling",
      db
        .select({
          id: kcetCounsellingTable.id,
          slug: kcetCounsellingTable.slug,
          title: kcetCounsellingTable.title,
          subtitle: kcetCounsellingTable.subtitle,
          notice: kcetCounsellingTable.notice,
          content: kcetCounsellingTable.content,
          academicYear: kcetCounsellingTable.academicYear,
        })
        .from(kcetCounsellingTable)
        .where(eq(kcetCounsellingTable.isPublished, true))
        .limit(1),
      prev?.kcetCounselling ? [prev.kcetCounselling] : ([] as PublicCounsellingSummary[])
    ),

    getKseabUpdates(false).catch(() => prev?.kseabUpdates ?? null),
  ]);

  const degraded =
    !pucSectionsRes.ok ||
    !pucCardsRes.ok ||
    !kcetSubjectsRes.ok ||
    !kcetCategoriesRes.ok ||
    !kcetMaterialsRes.ok ||
    !counsellingRes.ok;

  return {
    degraded,
    snapshot: {
      timestamp: Date.now(),
      version,
      pucSections: pucSectionsRes.data,
      pucCards: pucCardsRes.data,
      kcetSubjects: kcetSubjectsRes.data,
      kcetCategories: kcetCategoriesRes.data,
      kcetMaterials: kcetMaterialsRes.data,
      kcetCounselling: counsellingRes.data[0] ?? null,
      kseabUpdates,
    },
  };
}

/**
 * Returns the live in-memory catalog snapshot, refreshing in parallel
 * whenever invalidated or older than 60 seconds.
 */
export async function getCachedCatalog(): Promise<LiveCatalogSnapshot> {
  const currentVersion = getAiCacheVersion();
  const isFresh =
    catalogCache !== null &&
    catalogCache.version === currentVersion &&
    Date.now() - catalogCache.timestamp < CATALOG_TTL_MS;

  if (isFresh && catalogCache) {
    return catalogCache;
  }

  if (inflightRefresh && inflightRefresh.version === currentVersion) {
    return inflightRefresh.promise;
  }

  const refreshPromise = fetchFreshCatalog(currentVersion)
    .then(({ snapshot, degraded }) => {
      // Never cache degraded/failed DB reads as fresh, and never let an older-version refresh overwrite a newer one
      if (!degraded && getAiCacheVersion() === currentVersion) {
        catalogCache = snapshot;
      }
      return snapshot;
    })
    .finally(() => {
      if (inflightRefresh?.promise === refreshPromise) {
        inflightRefresh = null;
      }
    });

  inflightRefresh = { version: currentVersion, promise: refreshPromise };
  return refreshPromise;
}
