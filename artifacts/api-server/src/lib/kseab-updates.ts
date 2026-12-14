export interface KseabUpdateLink {
  label: string;
  url: string;
}

export interface KseabUpdateItem {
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

export interface KseabUpdatesResponse {
  sourceName: string;
  sourceUrl: string;
  checkedAt: string;
  windowDays: number;
  recentUpdates: KseabUpdateItem[];
  latestKnownUpdate: KseabUpdateItem | null;
  fetchError?: string;
}

export const KSEAB_STUDENT_CORNER_URL =
  "https://dpue-exam.karnataka.gov.in/kseabdpueqpue/StudentCorner2026";
const KSEAB_BASE_URL =
  "https://dpue-exam.karnataka.gov.in/kseabdpueqpue/";
const WINDOW_DAYS = 30;
const MAX_RECENT_ITEMS = 4;
const CACHE_TTL_MS = 30 * 60 * 1000;
const MANUAL_REFRESH_COOLDOWN_MS = 60 * 1000;

let cachedPayload: KseabUpdatesResponse | null = null;
let cachedAtMs = 0;
let lastManualRefreshMs = 0;

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&ldquo;/gi, '"')
    .replace(/&rdquo;/gi, '"');
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}

/**
 * Extracts English lines from bilingual KSEAB blocks by filtering out Kannada-script lines.
 */
function extractEnglishText(rawText: string): string {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const englishLines = lines.filter((line) => !/[\u0C80-\u0CFF]/.test(line));
  const chosen = englishLines.length > 0 ? englishLines : lines;
  return chosen.join(" — ").replace(/\s+/g, " ").trim();
}

function resolveKseabUrl(href: string): string | null {
  const clean = href.trim();
  if (!clean || clean.startsWith("#") || clean.toLowerCase().startsWith("javascript:")) {
    return null;
  }
  try {
    const resolved = new URL(clean, KSEAB_BASE_URL);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

function parseKseabDate(blockText: string): { date: Date | null; label: string } {
  // 1. Numeric DD-MM-YYYY or DD/MM/YYYY (e.g. "Udated on 29-10-2026")
  const dmyMatch = /\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/.exec(blockText);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    const year = parseInt(dmyMatch[3], 10);
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const dt = new Date(Date.UTC(year, month, day, 12, 0, 0));
      const label = dt.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
      return { date: dt, label };
    }
  }

  // 2. Month YYYY (e.g. "Published On: August 2026")
  const monthYearMatch =
    /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\s+(20\d{2})\b/i.exec(
      blockText
    );
  if (monthYearMatch) {
    const monthIdx = MONTH_MAP[monthYearMatch[1].toLowerCase()];
    const year = parseInt(monthYearMatch[2], 10);
    if (monthIdx !== undefined) {
      const dt = new Date(Date.UTC(year, monthIdx, 1, 12, 0, 0));
      const label = dt.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
      return { date: dt, label };
    }
  }

  return { date: null, label: "Official Notice" };
}

function buildAboutSummary(title: string, links: KseabUpdateLink[]): string {
  const lower = title.toLowerCase();
  if (lower.includes("time table") || lower.includes("timetable")) {
    return "Official KSEAB final examination date-sheet and schedule PDFs for II PUC students.";
  }
  if (lower.includes("blue print") || lower.includes("blueprint")) {
    return "Official subject-wise marks distribution and question paper blueprint released by KSEAB.";
  }
  if (lower.includes("model question")) {
    return "Official KSEAB subject-wise model question papers for 2026-27 exam preparation.";
  }
  if (lower.includes("question bank")) {
    return "Comprehensive chapter-wise question bank published on the KSEAB Student Corner.";
  }
  if (lower.includes("practical")) {
    return "Official practical examination evaluation scheme and marking guidelines.";
  }
  if (lower.includes("circular")) {
    return "Latest official examination circular and student instructions issued by KSEAB.";
  }
  if (lower.includes("result")) {
    return "Official II PUC examination result portal links from KSEAB.";
  }
  if (lower.includes("centum")) {
    return "Top-scoring 100/100 model answer scripts published for student reference.";
  }
  if (lower.includes("faq")) {
    return "Official KSEAB answers to frequently asked student registration and exam questions.";
  }

  if (links.length > 0) {
    const firstLabel = links[0].label;
    return firstLabel && firstLabel.toLowerCase() !== lower
      ? `Official KSEAB update covering: ${firstLabel}.`
      : "Official update published on the KSEAB II PUC Student Corner.";
  }
  return "Official announcement published on the KSEAB II PUC Student Corner.";
}

export function parseKseabStudentCornerHtml(
  html: string,
  now: Date = new Date()
): { recentUpdates: KseabUpdateItem[]; latestKnownUpdate: KseabUpdateItem | null } {
  const tableRegex = /<table[^>]*custom-student-table[^>]*>([\s\S]*?)<\/table>/gi;
  const items: Array<{ item: KseabUpdateItem; sortMs: number }> = [];
  const cutoffMs = now.getTime() - WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const newBadgeCutoffMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  let tableMatch: RegExpExecArray | null;
  let index = 0;

  while ((tableMatch = tableRegex.exec(html)) !== null) {
    const blockHtml = tableMatch[1];

    // Skip the scrolling marquee DigiLocker reminder
    if (/<marquee[\s>]/i.test(blockHtml)) {
      continue;
    }

    const thMatch = /<th[^>]*>([\s\S]*?)<\/th>/i.exec(blockHtml);
    const rawHeading = thMatch ? stripTags(thMatch[1]) : "";
    const title = extractEnglishText(rawHeading);
    if (!title) continue;

    // Extract links inside the table
    const links: KseabUpdateLink[] = [];
    const seenUrls = new Set<string>();
    const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let linkMatch: RegExpExecArray | null;

    while ((linkMatch = linkRegex.exec(blockHtml)) !== null) {
      const resolvedUrl = resolveKseabUrl(linkMatch[1]);
      if (!resolvedUrl || seenUrls.has(resolvedUrl)) continue;
      seenUrls.add(resolvedUrl);

      const label = extractEnglishText(stripTags(linkMatch[2])) || "Open Official Link";
      links.push({
        label: label.length > 90 ? `${label.slice(0, 87)}...` : label,
        url: resolvedUrl,
      });
      if (links.length >= 3) break;
    }

    const plainBlockText = stripTags(blockHtml);
    const { date, label: dateLabel } = parseKseabDate(plainBlockText);

    // Skip blocks that have neither a date nor any links
    if (!date && links.length === 0) continue;

    const publishedMs = date ? date.getTime() : 0;
    const isWithinLast30Days = date ? publishedMs >= cutoffMs : false;
    const isNew = date ? publishedMs >= newBadgeCutoffMs : false;

    const item: KseabUpdateItem = {
      id: `kseab-${index++}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 36)}`,
      title,
      about: buildAboutSummary(title, links),
      dateLabel,
      publishedAt: date ? date.toISOString() : null,
      isWithinLast30Days,
      isNew,
      links,
      sourceName: "KSEAB Student Corner",
      sourceUrl: KSEAB_STUDENT_CORNER_URL,
    };

    items.push({ item, sortMs: publishedMs });
  }

  // Sort newest first
  items.sort((a, b) => b.sortMs - a.sortMs);

  const recentUpdates = items
    .filter((entry) => entry.item.isWithinLast30Days)
    .slice(0, MAX_RECENT_ITEMS)
    .map((entry) => entry.item);

  const latestKnownUpdate =
    items.find((entry) => entry.sortMs > 0)?.item || items[0]?.item || null;

  return { recentUpdates, latestKnownUpdate };
}

export async function getKseabUpdates(forceRefresh = false): Promise<KseabUpdatesResponse> {
  const nowMs = Date.now();

  if (
    cachedPayload &&
    !forceRefresh &&
    nowMs - cachedAtMs < CACHE_TTL_MS
  ) {
    return cachedPayload;
  }

  if (
    cachedPayload &&
    forceRefresh &&
    nowMs - lastManualRefreshMs < MANUAL_REFRESH_COOLDOWN_MS
  ) {
    return cachedPayload;
  }

  if (forceRefresh) {
    lastManualRefreshMs = nowMs;
  }

  try {
    const response = await fetch(KSEAB_STUDENT_CORNER_URL, {
      headers: {
        "User-Agent": "2PUC-Official-Tracker/1.0 (+https://2ndpuc.in)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`KSEAB returned HTTP ${response.status}`);
    }

    const html = await response.text();
    const { recentUpdates, latestKnownUpdate } = parseKseabStudentCornerHtml(html);

    const payload: KseabUpdatesResponse = {
      sourceName: "KSEAB Official Student Corner",
      sourceUrl: KSEAB_STUDENT_CORNER_URL,
      checkedAt: new Date(nowMs).toISOString(),
      windowDays: WINDOW_DAYS,
      recentUpdates,
      latestKnownUpdate,
    };

    cachedPayload = payload;
    cachedAtMs = nowMs;
    return payload;
  } catch (err: any) {
    if (cachedPayload) {
      return {
        ...cachedPayload,
        fetchError: err?.message || "Unable to reach KSEAB server right now",
      };
    }

    return {
      sourceName: "KSEAB Official Student Corner",
      sourceUrl: KSEAB_STUDENT_CORNER_URL,
      checkedAt: new Date(nowMs).toISOString(),
      windowDays: WINDOW_DAYS,
      recentUpdates: [],
      latestKnownUpdate: null,
      fetchError: err?.message || "Unable to reach KSEAB server right now",
    };
  }
}
