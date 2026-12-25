import crypto from "crypto";
import { Router, type IRouter } from "express";
import { getKseabUpdates, saveKseabSnapshotFromHtml } from "../lib/kseab-updates";

const router: IRouter = Router();

function isValidSyncSecret(provided: string | undefined): boolean {
  const expected = process.env.KSEAB_SYNC_SECRET?.trim();
  if (!expected || !provided) return false;
  const a = Buffer.from(provided.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

router.get("/puc-updates", async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === "1";
    const data = await getKseabUpdates(forceRefresh);
    res.json(data);
  } catch (err: any) {
    req.log?.error?.(err, "Failed to load KSEAB 2nd PUC updates");
    res.status(500).json({ error: "Failed to fetch official 2nd PUC updates" });
  }
});

router.post("/admin/puc-updates/sync", async (req, res) => {
  const syncSecret = typeof req.headers["x-sync-secret"] === "string"
    ? req.headers["x-sync-secret"]
    : undefined;

  if (!isValidSyncSecret(syncSecret)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const html = typeof req.body?.html === "string" ? req.body.html : "";
    if (!html || html.length < 200) {
      res.status(400).json({ error: "Missing valid StudentCorner2026 HTML payload" });
      return;
    }
    const saved = await saveKseabSnapshotFromHtml(html, true);
    res.json({
      ok: true,
      recentCount: saved.recentUpdates.length,
      latestTitle: saved.latestKnownUpdate?.title ?? null,
      checkedAt: saved.checkedAt,
    });
  } catch (err: any) {
    req.log?.error?.(err, "Failed to sync KSEAB 2nd PUC updates");
    res.status(500).json({ error: "Failed to save synced KSEAB updates" });
  }
});

export default router;
