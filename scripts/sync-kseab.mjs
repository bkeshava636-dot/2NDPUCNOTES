/**
 * One-command KSEAB StudentCorner2026 sync from an Indian network connection.
 * Usage: node --env-file=.env scripts/sync-kseab.mjs
 */
const KSEAB_URL = "https://dpue-exam.karnataka.gov.in/kseabdpueqpue/StudentCorner2026";
const API_BASE = (process.env.SYNC_API_BASE_URL || "https://twondpucnotes.onrender.com").replace(/\/+$/, "");
const SYNC_SECRET = process.env.KSEAB_SYNC_SECRET?.trim();

if (!SYNC_SECRET) {
  console.error("Missing KSEAB_SYNC_SECRET in environment (.env).");
  process.exit(1);
}

const kseabRes = await fetch(KSEAB_URL, {
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml",
  },
  signal: AbortSignal.timeout(25_000),
});

if (!kseabRes.ok) {
  throw new Error(`KSEAB returned HTTP ${kseabRes.status}`);
}

const html = await kseabRes.text();
if (!html.includes("custom-student-table")) {
  throw new Error("Unexpected HTML received from KSEAB StudentCorner2026");
}

const syncRes = await fetch(`${API_BASE}/api/admin/puc-updates/sync`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-sync-secret": SYNC_SECRET,
  },
  body: JSON.stringify({ html }),
  signal: AbortSignal.timeout(25_000),
});

const body = await syncRes.text();
if (!syncRes.ok) {
  throw new Error(`Sync API returned HTTP ${syncRes.status}: ${body}`);
}

console.log("Synced KSEAB updates to production:", body);
