import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
import { invalidateAiCatalogCache } from "./lib/ai-cache";

app.use(cors());
app.use(express.json({ limit: "512kb" }));
app.use(express.urlencoded({ extended: true }));

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CACHE_INVALIDATION_EXCLUDED_PREFIXES = [
  "/ai",
  "/analytics",
  "/page-views",
  "/auth",
  "/admin/login",
  "/admin/logout",
  "/checkout",
  "/payments",
  "/webhooks",
  "/feedback",
];

app.use("/api", (req, res, next) => {
  if (MUTATING_METHODS.has(req.method)) {
    const reqPath = req.path || "/";
    const isExcluded = CACHE_INVALIDATION_EXCLUDED_PREFIXES.some(
      (prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`),
    );
    if (!isExcluded) {
      res.on("finish", () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          invalidateAiCatalogCache();
        }
      });
    }
  }
  next();
});

app.use("/api", router);

export default app;
