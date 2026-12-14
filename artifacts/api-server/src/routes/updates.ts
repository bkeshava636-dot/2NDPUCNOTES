import { Router, type IRouter } from "express";
import { getKseabUpdates } from "../lib/kseab-updates";

const router: IRouter = Router();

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

export default router;
