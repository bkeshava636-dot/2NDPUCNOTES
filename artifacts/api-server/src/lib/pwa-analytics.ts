import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

let tableEnsured = false;

export interface PwaInstallInput {
  visitorId?: string;
  source?: string;
  platform?: string;
  userAgent?: string;
}

export interface PwaAnalyticsResponse {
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

async function ensurePwaInstallsTable(): Promise<void> {
  if (tableEnsured) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS pwa_installs (
      id SERIAL PRIMARY KEY,
      visitor_id TEXT,
      source TEXT NOT NULL DEFAULT 'browser',
      platform TEXT NOT NULL DEFAULT 'other',
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS idx_pwa_installs_created_at
    ON pwa_installs (created_at DESC)
  `);
  tableEnsured = true;
}

function normalizeSource(raw?: string): string {
  const s = (raw || "").toLowerCase().trim();
  if (s === "popup" || s === "topbar" || s === "browser") return s;
  return "browser";
}

function normalizePlatform(raw?: string, ua?: string): string {
  const p = (raw || "").toLowerCase().trim();
  if (p === "android" || p === "ios" || p === "desktop" || p === "other") {
    return p;
  }
  const agent = (ua || "").toLowerCase();
  if (agent.includes("android")) return "android";
  if (agent.includes("iphone") || agent.includes("ipad") || agent.includes("ipod")) {
    return "ios";
  }
  if (agent.includes("windows") || agent.includes("macintosh") || agent.includes("linux")) {
    return "desktop";
  }
  return "other";
}

export async function recordPwaInstall(input: PwaInstallInput): Promise<{ recorded: boolean }> {
  await ensurePwaInstallsTable();

  const visitorId = (input.visitorId || "").trim().slice(0, 120) || null;
  const source = normalizeSource(input.source);
  const userAgent = (input.userAgent || "").slice(0, 300) || null;
  const platform = normalizePlatform(input.platform, userAgent || undefined);

  // Deduplicate repeated events from the same visitorId (e.g., accepted + appinstalled)
  if (visitorId) {
    const existing = await db.execute(sql`
      SELECT id FROM pwa_installs
      WHERE visitor_id = ${visitorId}
      LIMIT 1
    `);
    const rows = (existing as unknown as { rows?: Array<{ id: number }> })?.rows || [];
    if (rows.length > 0) {
      return { recorded: false };
    }
  }

  await db.execute(sql`
    INSERT INTO pwa_installs (visitor_id, source, platform, user_agent)
    VALUES (${visitorId}, ${source}, ${platform}, ${userAgent})
  `);

  return { recorded: true };
}

export async function getPwaAnalytics(range: string): Promise<PwaAnalyticsResponse> {
  await ensurePwaInstallsTable();

  let timeCondition = sql`1=1`;
  if (range === "24h") {
    timeCondition = sql`created_at >= NOW() - INTERVAL '24 hours'`;
  } else if (range === "7d") {
    timeCondition = sql`created_at >= NOW() - INTERVAL '7 days'`;
  } else if (range === "30d") {
    timeCondition = sql`created_at >= NOW() - INTERVAL '30 days'`;
  }

  const [totalsRes, todayRes, platformRes, sourceRes, recentRes] = await Promise.all([
    db.execute(sql`
      SELECT
        COUNT(*)::int AS total_installs,
        COUNT(*) FILTER (WHERE ${timeCondition})::int AS range_installs
      FROM pwa_installs
    `),
    db.execute(sql`
      SELECT COUNT(*)::int AS today_installs
      FROM pwa_installs
      WHERE created_at >= date_trunc('day', NOW())
    `),
    db.execute(sql`
      SELECT platform, COUNT(*)::int AS count
      FROM pwa_installs
      WHERE ${timeCondition}
      GROUP BY platform
      ORDER BY count DESC
    `),
    db.execute(sql`
      SELECT source, COUNT(*)::int AS count
      FROM pwa_installs
      WHERE ${timeCondition}
      GROUP BY source
      ORDER BY count DESC
    `),
    db.execute(sql`
      SELECT id, platform, source, created_at
      FROM pwa_installs
      ORDER BY created_at DESC
      LIMIT 15
    `),
  ]);

  const totalsRow = (totalsRes as unknown as { rows?: Array<{ total_installs: number; range_installs: number }> })?.rows?.[0];
  const todayRow = (todayRes as unknown as { rows?: Array<{ today_installs: number }> })?.rows?.[0];
  const platformRows = (platformRes as unknown as { rows?: Array<{ platform: string; count: number }> })?.rows || [];
  const sourceRows = (sourceRes as unknown as { rows?: Array<{ source: string; count: number }> })?.rows || [];
  const recentRows = (recentRes as unknown as { rows?: Array<{ id: number; platform: string; source: string; created_at: string }> })?.rows || [];

  return {
    range,
    totalInstalls: Number(totalsRow?.total_installs || 0),
    rangeInstalls: Number(totalsRow?.range_installs || 0),
    todayInstalls: Number(todayRow?.today_installs || 0),
    byPlatform: platformRows.map((r) => ({ platform: r.platform, count: Number(r.count) })),
    bySource: sourceRows.map((r) => ({ source: r.source, count: Number(r.count) })),
    recentInstalls: recentRows.map((r) => ({
      id: r.id,
      platform: r.platform,
      source: r.source,
      createdAt: new Date(r.created_at).toISOString(),
    })),
  };
}
