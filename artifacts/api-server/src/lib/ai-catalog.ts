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
let inflightRefresh: Promise<LiveCatalogSnapshot> | null = null;

async function fetchFreshCatalog(version: number): Promise<LiveCatalogSnapshot> {
  const [
    pucSections,
    pucCards,
    kcetSubjects,
    kcetCategories,
    kcetMaterials,
    counsellingRows,
    kseabUpdates,
  ] = await Promise.all([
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
      .orderBy(asc(sectionsTable.sortOrder), asc(sectionsTable.id))
      .catch(() => [] as PublicSectionSummary[]),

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
      .orderBy(asc(cardsTable.sortOrder), desc(cardsTable.id))
      .catch(() => [] as PublicCardSummary[]),

    db
      .select({
        id: kcetSubjectsTable.id,
        name: kcetSubjectsTable.name,
        slug: kcetSubjectsTable.slug,
        description: kcetSubjectsTable.description,
      })
      .from(kcetSubjectsTable)
      .where(eq(kcetSubjectsTable.isVisible, true))
      .orderBy(asc(kcetSubjectsTable.sortOrder), asc(kcetSubjectsTable.id))
      .catch(() => [] as PublicKcetSubjectSummary[]),

    db
      .select({
        id: kcetCategoriesTable.id,
        name: kcetCategoriesTable.name,
        slug: kcetCategoriesTable.slug,
        description: kcetCategoriesTable.description,
      })
      .from(kcetCategoriesTable)
      .where(eq(kcetCategoriesTable.isVisible, true))
      .orderBy(asc(kcetCategoriesTable.sortOrder), asc(kcetCategoriesTable.id))
      .catch(() => [] as PublicKcetCategorySummary[]),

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
      .orderBy(asc(kcetMaterialsTable.sortOrder), desc(kcetMaterialsTable.id))
      .catch(() => [] as PublicKcetMaterialSummary[]),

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
      .limit(1)
      .catch(() => [] as PublicCounsellingSummary[]),

    getKseabUpdates(false).catch(() => null),
  ]);

  return {
    timestamp: Date.now(),
    version,
    pucSections,
    pucCards,
    kcetSubjects,
    kcetCategories,
    kcetMaterials,
    kcetCounselling: counsellingRows[0] ?? null,
    kseabUpdates,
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

  if (inflightRefresh) {
    return inflightRefresh;
  }

  inflightRefresh = fetchFreshCatalog(currentVersion)
    .then((snapshot) => {
      catalogCache = snapshot;
      return snapshot;
    })
    .finally(() => {
      inflightRefresh = null;
    });

  return inflightRefresh;
}
