import { Router, type IRouter } from "express";
import { z } from "zod";
import { getCachedCatalog, type LiveCatalogSnapshot } from "../lib/ai-catalog.js";
import { logger } from "../lib/logger.js";

export interface ChatActionCard {
  type: "item" | "category" | "link" | "guide" | "list";
  title: string;
  subtitle?: string;
  badge?: string;
  targetUrl: string;
  external?: boolean;
  buttonText: string;
}

export interface ChatQuickReply {
  label: string;
  value: string;
}

export interface ChatResponsePayload {
  reply: string;
  actionCard?: ChatActionCard;
  quickReplies?: ChatQuickReply[];
  updatedContextState: Record<string, unknown>;
  source: "llm" | "catalog_search" | "fallback";
}

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      })
    )
    .max(12)
    .optional()
    .default([]),
  contextState: z.record(z.unknown()).optional().default({}),
});

// Per-IP sliding-window rate limiter: 30 requests per 60s
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const ipTimestamps = new Map<string, number[]>();

const cleanupInterval = setInterval(() => {
  const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
  for (const [ip, hits] of ipTimestamps.entries()) {
    const recent = hits.filter((t) => t > cutoff);
    if (recent.length === 0) {
      ipTimestamps.delete(ip);
    } else {
      ipTimestamps.set(ip, recent);
    }
  }
}, 60_000);
cleanupInterval.unref();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipTimestamps.get(ip) || []).filter((t) => t > cutoff);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipTimestamps.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipTimestamps.set(ip, recent);
  return false;
}

function redactSecrets(input: string): string {
  return input
    .replace(/([?&]key=)[^&\s"']+/gi, "$1REDACTED")
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, "$1REDACTED")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "AIza_REDACTED");
}

function formatPriceRupees(isFree: boolean, pricePaise: number, discountPaise: number | null): string {
  if (isFree || pricePaise <= 0) return "Free";
  const effective = discountPaise && discountPaise > 0 && discountPaise < pricePaise ? discountPaise : pricePaise;
  const rupees = effective / 100;
  return Number.isInteger(rupees) ? `₹${rupees}` : `₹${rupees.toFixed(2)}`;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "for", "of", "in", "on", "to", "me", "my",
  "give", "show", "find", "get", "need", "want", "please", "can", "you", "i",
  "with", "and", "or", "all", "latest", "best", "free", "pdf", "pdfs", "file",
  "files", "material", "materials", "study", "2nd", "puc", "2puc", "kcet",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  pyq: ["previous", "year", "pyqs", "past"],
  pyqs: ["previous", "year", "pyq", "past"],
  mqp: ["model", "question", "paper"],
  mcq: ["multiple", "choice", "objective"],
  maths: ["mathematics", "math"],
  math: ["mathematics", "maths"],
  phy: ["physics"],
  chem: ["chemistry"],
  bio: ["biology"],
  cs: ["computer science", "computer-science", "computer", "science"],
};

function tokenize(query: string): string[] {
  const raw = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return Array.from(new Set(raw));
}

function expandToken(tok: string): string[] {
  return Object.hasOwn(SYNONYM_MAP, tok) ? [tok, ...SYNONYM_MAP[tok]] : [tok];
}

function scoreTextMatch(text: string, tokens: string[], fullQueryLower: string): number {
  const hay = text.toLowerCase();
  let score = 0;
  if (fullQueryLower.length >= 4 && hay.includes(fullQueryLower)) {
    score += 12;
  }
  for (const tok of tokens) {
    const variants = expandToken(tok);
    if (variants.some((v) => hay.includes(v))) {
      score += 3;
    }
  }
  return score;
}

const GUIDE_INTENT_WORDS = new Set([
  "how", "guide", "steps", "step", "process", "procedure", "counselling", "counseling",
  "kea", "option", "entry", "verification", "slip", "mock", "allotment", "round",
  "choice", "choices", "rule", "rules", "faq", "help", "fee", "fees", "payment",
  "razorpay", "purchase", "purchases", "recover", "download", "upload", "contribute",
  "circular", "circulars", "update", "updates", "timetable", "date", "dates", "exam",
]);

interface BuiltinGuide {
  id: string;
  title: string;
  keywords: string[];
  reply: string;
  actionCard: ChatActionCard;
  quickReplies: ChatQuickReply[];
}

const BUILTIN_GUIDES: BuiltinGuide[] = [
  {
    id: "downloads_payments",
    title: "Downloading PDFs & Recovering Purchases",
    keywords: ["download", "payment", "razorpay", "purchase", "purchases", "recover", "paid", "buy", "order", "receipt"],
    reply:
      "**Accessing & Recovering Study Materials:**\n" +
      "- **Free PDFs:** Open any resource and click **View** to read inline or **Download** for instant access — no login required.\n" +
      "- **Paid Packages:** Checkout uses verified **Razorpay** payments. Your order is tied to your phone number and Razorpay Order ID.\n" +
      "- **Recover Anytime:** If a download didn't start after paying, open **My Purchases** to look up and re-download your files immediately.",
    actionCard: {
      type: "guide",
      title: "My Purchases & Recovery",
      subtitle: "Re-download your purchased 2nd PUC study packs",
      badge: "Instant Access",
      targetUrl: "/my-purchases",
      buttonText: "Open My Purchases",
    },
    quickReplies: [
      { label: "Browse 2nd PUC Subjects", value: "Show 2nd PUC subjects" },
      { label: "Contact Support", value: "How do I contact support?" },
    ],
  },
  {
    id: "contribute_notes",
    title: "Contribute 2nd PUC or KCET Study Material",
    keywords: ["contribute", "upload", "share", "submit", "notes", "donate"],
    reply:
      "**Share Notes or Question Papers:**\n" +
      "1. For **2nd PUC** notes, blueprints, or PYQs, use the **Contribute** page.\n" +
      "2. For **KCET** chapter notes, formula sheets, or PYQs, use **KCET Share Material**.\n" +
      "3. You can drop your PDF file or paste a Google Drive link; our team reviews and publishes approved resources.",
    actionCard: {
      type: "link",
      title: "Contribute 2nd PUC Materials",
      subtitle: "Upload notes, MQPs, or PYQs for Karnataka students",
      badge: "Community",
      targetUrl: "/contribute",
      buttonText: "Contribute Now",
    },
    quickReplies: [
      { label: "Share KCET Material", value: "How to share KCET material?" },
      { label: "KCET Counselling Guide", value: "Explain KCET 2026 counselling steps" },
    ],
  },
  {
    id: "support_contact",
    title: "Student Support & Telegram Community",
    keywords: ["support", "contact", "telegram", "community", "issue", "broken", "report"],
    reply:
      "**Need Help or Found a Broken Link?**\n" +
      "- Use the **Contact** page or the bottom-right **Feedback** button to report any missing or broken file.\n" +
      "- Join the **Telegram Community** for quick student updates and support.",
    actionCard: {
      type: "link",
      title: "Contact & Support",
      subtitle: "Reach our team or report an issue",
      targetUrl: "/contact",
      buttonText: "Open Contact Page",
    },
    quickReplies: [
      { label: "Recover Purchases", value: "How to recover paid purchases?" },
      { label: "2nd PUC Physics", value: "Physics 2nd PUC notes" },
    ],
  },
];

function tryRouteCatalogSearch(
  query: string,
  catalog: LiveCatalogSnapshot,
  contextState: Record<string, unknown>
): ChatResponsePayload | null {
  const lower = query.toLowerCase();
  const tokens = tokenize(query);

  // If the user explicitly asks a counselling, KSEAB updates, or purchase-recovery question, let Route B handle it
  if (
    /\b(counselling|counseling|verification\s*slip|option\s*entry|mock\s*allotment|ugneet|kseab\s*(?:circulars?|updates?|notices?)|my\s*purchases|recover\s*(?:purchase|order)|razorpay)\b/i.test(
      lower
    )
  ) {
    return null;
  }

  // If the user explicitly asks a procedure/how-to question without naming a specific item/subject, let Route B handle it
  const hasGuideWord = tokens.some((t) => GUIDE_INTENT_WORDS.has(t));
  const mentionsKcet = /\bkcet\b/i.test(lower);
  const mentionsPuc = /\b(2nd\s*puc|2puc|puc|board|kseab)\b/i.test(lower);
  const activeArena = mentionsKcet ? "kcet" : mentionsPuc ? "puc" : (contextState.arena as string) || "both";

  // Check if user is asking for general subjects/categories listing
  if (/\b(subjects?|categories|formats?)\b/i.test(lower) && tokens.length <= 3) {
    if (activeArena === "kcet") {
      const subNames = catalog.kcetSubjects.map((s) => `- **${s.name}**`).join("\n");
      const catNames = catalog.kcetCategories.map((c) => `- **${c.name}**`).join("\n");
      return {
        reply:
          `Here are the live **KCET Arena** subjects and categories (${catalog.kcetMaterials.length} total PDFs):\n\n` +
          `**Subjects:**\n${subNames || "- Physics, Chemistry, Mathematics, Biology"}\n\n` +
          `**Categories:**\n${catNames || "- Notes, PYQs, Mock Papers, Formulas"}`,
        actionCard: {
          type: "category",
          title: "KCET Competitive Arena",
          subtitle: `${catalog.kcetMaterials.length} free KCET PDFs across ${catalog.kcetSubjects.length} subjects`,
          badge: "KCET",
          targetUrl: "/kcet",
          buttonText: "Open KCET Arena",
        },
        quickReplies: [
          { label: "KCET PYQs", value: "Show KCET PYQs" },
          { label: "KCET Physics", value: "KCET Physics materials" },
          { label: "Counselling 2026", value: "KCET 2026 counselling steps" },
        ],
        updatedContextState: { ...contextState, arena: "kcet" },
        source: "catalog_search",
      };
    }

    const secList = catalog.pucSections.map((s) => `- **${s.name}**`).join("\n");
    return {
      reply:
        `Here are the live **2nd PUC** subjects (${catalog.pucCards.length} total resources):\n\n` +
        `${secList || "- Physics, Chemistry, Mathematics, Biology, Computer Science, Languages"}`,
      actionCard: {
        type: "list",
        title: "2nd PUC Subjects",
        subtitle: `${catalog.pucCards.length} notes, blueprints, MQPs, and PYQs`,
        badge: "2nd PUC",
        targetUrl: "/",
        buttonText: "Browse All Subjects",
      },
      quickReplies: [
        { label: "Physics 2nd PUC", value: "Physics 2nd PUC notes" },
        { label: "2nd PUC PYQs", value: "2nd PUC previous year papers" },
        { label: "KCET Resources", value: "Show KCET subjects" },
      ],
      updatedContextState: { ...contextState, arena: "puc" },
      source: "catalog_search",
    };
  }

  if (tokens.length === 0) return null;

  // Score KCET materials
  const kcetMatches =
    activeArena === "puc"
      ? []
      : catalog.kcetMaterials
          .map((m) => {
            const hay = `${m.title} ${m.subject} ${m.category} ${m.chapter || ""} ${m.year || ""} ${m.description || ""}`;
            const score = scoreTextMatch(hay, tokens, lower) + (mentionsKcet ? 4 : 0);
            return { item: m, score };
          })
          .filter((x) => x.score >= (hasGuideWord ? 7 : 5))
          .sort((a, b) => b.score - a.score);

  // Score 2nd PUC cards
  const pucMatches =
    activeArena === "kcet"
      ? []
      : catalog.pucCards
          .map((c) => {
            const hay = `${c.title} ${c.subject || ""} ${c.resourceType} ${c.subtype || ""} ${c.chapter || ""} ${c.semester || ""} ${c.description || ""}`;
            const score = scoreTextMatch(hay, tokens, lower) + (mentionsPuc ? 4 : 0);
            return { item: c, score };
          })
          .filter((x) => x.score >= (hasGuideWord ? 7 : 5))
          .sort((a, b) => b.score - a.score);

  // Also check direct subject/category match for actionCard linking
  const matchedKcetSubject = catalog.kcetSubjects.find((s) =>
    tokens.some((t) => expandToken(t).some((v) => s.name.toLowerCase() === v || s.slug.toLowerCase() === v))
  );
  const matchedKcetCategory = catalog.kcetCategories.find((c) =>
    tokens.some((t) => expandToken(t).some((v) => c.name.toLowerCase().includes(v) || c.slug.toLowerCase() === v))
  );
  const matchedPucSectionCandidates = catalog.pucSections.filter((s) =>
    tokens.some((t) => expandToken(t).some((v) => s.name.toLowerCase() === v || s.slug.toLowerCase() === v))
  );
  const topCardSubjectLower = pucMatches[0]?.item.subject?.toLowerCase();
  const matchedPucSection =
    matchedPucSectionCandidates.find((s) => s.name.toLowerCase() === topCardSubjectLower) ||
    matchedPucSectionCandidates.find((s) => s.slug.toLowerCase() === "mathematics") ||
    matchedPucSectionCandidates[0];

  // Decide which arena won
  const topKcetScore = kcetMatches[0]?.score ?? 0;
  const topPucScore = pucMatches[0]?.score ?? 0;

  if (topKcetScore === 0 && topPucScore === 0) {
    return null;
  }

  if (topKcetScore > topPucScore || (mentionsKcet && topKcetScore > 0)) {
    let effectiveKcetMatches = kcetMatches;
    if (matchedKcetSubject && matchedKcetCategory) {
      const both = kcetMatches.filter(
        (x) =>
          x.item.subject.toLowerCase() === matchedKcetSubject.name.toLowerCase() &&
          x.item.category.toLowerCase() === matchedKcetCategory.name.toLowerCase()
      );
      if (both.length > 0) {
        effectiveKcetMatches = both;
      }
    } else if (matchedKcetSubject) {
      const subOnly = kcetMatches.filter(
        (x) => x.item.subject.toLowerCase() === matchedKcetSubject.name.toLowerCase()
      );
      if (subOnly.length > 0) {
        effectiveKcetMatches = subOnly;
      }
    } else if (matchedKcetCategory) {
      const catOnly = kcetMatches.filter(
        (x) => x.item.category.toLowerCase() === matchedKcetCategory.name.toLowerCase()
      );
      if (catOnly.length > 0) {
        effectiveKcetMatches = catOnly;
      }
    }

    const top = effectiveKcetMatches.slice(0, 5).map((x) => x.item);
    const lines = top.map((m) => {
      const meta = [m.subject, m.category, m.year ? String(m.year) : null].filter(Boolean).join(" · ");
      return `- **${m.title}** (${meta}) — Free`;
    });

    let actionCard: ChatActionCard;
    if (matchedKcetCategory && !matchedKcetSubject) {
      actionCard = {
        type: "category",
        title: `KCET ${matchedKcetCategory.name}`,
        subtitle: "Filter by subject, chapter, and year",
        badge: "KCET",
        targetUrl: `/kcet/category/${matchedKcetCategory.slug}`,
        buttonText: `Browse ${matchedKcetCategory.name}`,
      };
    } else if (matchedKcetSubject) {
      actionCard = {
        type: "category",
        title: `KCET ${matchedKcetSubject.name}`,
        subtitle: matchedKcetCategory
          ? `${effectiveKcetMatches.length} ${matchedKcetCategory.name} PDFs`
          : "Notes, PYQs, formulas & mock papers",
        badge: "KCET",
        targetUrl: `/kcet/subject/${matchedKcetSubject.slug}`,
        buttonText: `Open ${matchedKcetSubject.name}`,
      };
    } else {
      actionCard = {
        type: "list",
        title: "KCET Competitive Arena",
        subtitle: `${effectiveKcetMatches.length} matching KCET PDFs`,
        badge: "KCET",
        targetUrl: "/kcet",
        buttonText: "Open KCET Arena",
      };
    }

    return {
      reply: `Found **${effectiveKcetMatches.length}** matching KCET resource${effectiveKcetMatches.length === 1 ? "" : "s"}:\n\n${lines.join("\n")}`,
      actionCard,
      quickReplies: [
        { label: "KCET PYQs", value: "Show KCET PYQs" },
        { label: "KCET Counselling 2026", value: "Explain KCET 2026 counselling steps" },
        { label: "Switch to 2nd PUC", value: "Show 2nd PUC subjects" },
      ],
      updatedContextState: {
        ...contextState,
        arena: "kcet",
        lastSubject: matchedKcetSubject?.name || contextState.lastSubject,
        lastCategory: matchedKcetCategory?.name || contextState.lastCategory,
      },
      source: "catalog_search",
    };
  }

  // 2nd PUC matches — scope to matched subject (and explicit resource type if specified)
  const PUC_TYPE_MATCHERS: Array<{ test: RegExp; matchType: (rt: string) => boolean }> = [
    { test: /\bmqp\b|\bmodel\b/i, matchType: (rt) => rt.toLowerCase().includes("mqp") || rt.toLowerCase().includes("model") },
    { test: /\bpyq\b|\bpyqs\b|\bprevious\b/i, matchType: (rt) => rt.toLowerCase().includes("pyq") || rt.toLowerCase().includes("previous") },
    { test: /\bmcq\b|\bmcqs\b/i, matchType: (rt) => rt.toLowerCase().includes("mcq") || rt.toLowerCase().includes("multiple") },
    { test: /\bquestion\s*bank\b|\bqb\b/i, matchType: (rt) => rt.toLowerCase().includes("question bank") },
    { test: /\bpractical\b|\blab\b/i, matchType: (rt) => rt.toLowerCase().includes("practical") },
    { test: /\bpassing\s*package\b/i, matchType: (rt) => rt.toLowerCase().includes("passing") },
    { test: /\bnotes?\b/i, matchType: (rt) => rt.toLowerCase().includes("notes") },
  ];
  const explicitTypeMatcher = PUC_TYPE_MATCHERS.find((m) => m.test.test(lower));

  const subjectScoped = matchedPucSection
    ? pucMatches.filter(
        (x) => (x.item.subject || "").toLowerCase() === matchedPucSection.name.toLowerCase()
      )
    : [];
  const basePucMatches = subjectScoped.length > 0 ? subjectScoped : pucMatches;
  const typeScoped = explicitTypeMatcher
    ? basePucMatches.filter((x) => explicitTypeMatcher.matchType(x.item.resourceType))
    : [];
  const effectivePucMatches = typeScoped.length > 0 ? typeScoped : basePucMatches;

  const top = effectivePucMatches.slice(0, 5).map((x) => x.item);
  const lines = top.map((c) => {
    const price = formatPriceRupees(c.isFree, c.pricePaise, c.discountPricePaise);
    const meta = [c.subject, c.resourceType, c.subtype].filter(Boolean).join(" · ");
    return `- **${c.title}** (${meta}) — **${price}**`;
  });

  const firstCard = top[0];
  const actionCard: ChatActionCard =
    top.length === 1 || effectivePucMatches[0].score >= 12
      ? {
          type: "item",
          title: firstCard.title,
          subtitle: [firstCard.subject, firstCard.resourceType].filter(Boolean).join(" · "),
          badge: formatPriceRupees(firstCard.isFree, firstCard.pricePaise, firstCard.discountPricePaise),
          targetUrl: `/card/${firstCard.id}`,
          buttonText: firstCard.isFree ? "View & Download" : "Open Resource",
        }
      : matchedPucSection
      ? {
          type: "category",
          title: `2nd PUC ${matchedPucSection.name}`,
          subtitle: `${effectivePucMatches.length} matching resources`,
          badge: "2nd PUC",
          targetUrl: `/subject/${matchedPucSection.slug}`,
          buttonText: `Open ${matchedPucSection.name}`,
        }
      : {
          type: "list",
          title: "2nd PUC Study Materials",
          subtitle: `${pucMatches.length} matching resources`,
          badge: "2nd PUC",
          targetUrl: "/",
          buttonText: "Browse 2nd PUC",
        };

  return {
    reply: `Found **${effectivePucMatches.length}** matching 2nd PUC resource${effectivePucMatches.length === 1 ? "" : "s"}:\n\n${lines.join("\n")}`,
    actionCard,
    quickReplies: [
      { label: "Browse All Subjects", value: "Show 2nd PUC subjects" },
      { label: "How to download?", value: "How do I download or recover purchases?" },
      { label: "KCET Materials", value: "Show KCET subjects" },
    ],
    updatedContextState: {
      ...contextState,
      arena: "puc",
      lastSubject: matchedPucSection?.name || firstCard.subject || contextState.lastSubject,
    },
    source: "catalog_search",
  };
}

function tryRouteGuidesAndFaqs(
  query: string,
  catalog: LiveCatalogSnapshot,
  contextState: Record<string, unknown>
): ChatResponsePayload | null {
  const lower = query.toLowerCase();
  const tokens = tokenize(query);
  const hasGuideIntent = tokens.some((t) => GUIDE_INTENT_WORDS.has(t));

  // 1. Live KCET Counselling Guide from DB
  if (catalog.kcetCounselling) {
    const c = catalog.kcetCounselling;
    const counsellingKeywords = [
      "counselling", "counseling", "kea", "option", "entry", "verification",
      "slip", "mock", "allotment", "choice", "choices", "bucket", "buckets", "ugneet",
    ];
    const hits = counsellingKeywords.filter((kw) => lower.includes(kw)).length;
    const fullTitleMatch = lower.includes(c.title.toLowerCase());

    if (fullTitleMatch || hits >= 2 || (hits >= 1 && hasGuideIntent)) {
      const noticeLine = c.notice ? `\n\n> **Latest Notice:** ${c.notice}` : "";
      const stageLines = (c.content || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => /^#{1,3}\s+/.test(l))
        .map((l) => l.replace(/^#{1,3}\s+/, "").trim())
        .filter((l) => l.length > 3 && !/^part\s+\d+:/i.test(l) ? true : true)
        .slice(0, 6);

      const summaryBody =
        stageLines.length > 0
          ? stageLines.map((s) => `- **${s}**`).join("\n")
          : c.subtitle || "Open the published guide below for the latest official steps, rules, and fees.";

      return {
        reply: `**${c.title}** (${c.academicYear}):\n\n${summaryBody}${noticeLine}\n\nOpen the full guide below for complete, up-to-date details.`,
        actionCard: {
          type: "guide",
          title: c.title,
          subtitle: c.subtitle || "Full KEA step-by-step process & rules",
          badge: `KEA ${c.academicYear}`,
          targetUrl: "/kcet/counselling",
          buttonText: "Open Counselling Guide",
        },
        quickReplies: [
          { label: "KCET PYQs", value: "Show KCET PYQs" },
          { label: "KCET Subjects", value: "Show KCET subjects" },
        ],
        updatedContextState: { ...contextState, arena: "kcet", topic: "counselling" },
        source: "catalog_search",
      };
    }
  }

  // 2. Live KSEAB 2nd PUC Updates (if available)
  const kseabKeywords = ["circular", "circulars", "update", "updates", "kseab", "timetable", "notice"];
  const kseabHits = kseabKeywords.filter((kw) => lower.includes(kw)).length;
  if (kseabHits >= 2 || (kseabHits >= 1 && hasGuideIntent)) {
    const kseab = catalog.kseabUpdates;
    const recent = kseab?.recentUpdates || [];
    const latest = kseab?.latestKnownUpdate;
    const isStale = Boolean(kseab?.fetchError);
    const stalePrefix = isStale
      ? `Could not verify live updates from KSEAB right now${kseab?.checkedAt ? ` (showing last known check from ${kseab.checkedAt})` : ""}. `
      : "";

    if (recent.length > 0) {
      const list = recent
        .slice(0, 4)
        .map((u) => `- **${u.title}** (${u.dateLabel})`)
        .join("\n");
      return {
        reply: `${stalePrefix}**Recent KSEAB 2nd PUC Official Updates:**\n\n${list}`,
        actionCard: {
          type: "link",
          title: "KSEAB Official Student Corner",
          subtitle: "View official circulars on KSEAB",
          badge: isStale ? "Last Known" : "Official",
          targetUrl: kseab?.sourceUrl || "https://dpue-exam.karnataka.gov.in/kseabdpueqpue/StudentCorner2026",
          external: true,
          buttonText: "Open KSEAB Portal",
        },
        quickReplies: [
          { label: "2nd PUC Subjects", value: "Show 2nd PUC subjects" },
          { label: "Model Question Papers", value: "Show 2nd PUC MQP" },
        ],
        updatedContextState: { ...contextState, arena: "puc", topic: "updates" },
        source: "catalog_search",
      };
    }
    if (latest) {
      return {
        reply: isStale
          ? `${stalePrefix}The last known notice is **${latest.title}** (${latest.dateLabel}). Check the official KSEAB portal for any newer circulars.`
          : `No new KSEAB circulars were published in the last 30 days. The latest known notice is **${latest.title}** (${latest.dateLabel}).`,
        actionCard: {
          type: "link",
          title: latest.title,
          subtitle: `${isStale ? "Last known" : "Published"} ${latest.dateLabel}`,
          targetUrl: "/",
          buttonText: "View on 2PUC Home",
        },
        quickReplies: [{ label: "Browse 2nd PUC Subjects", value: "Show 2nd PUC subjects" }],
        updatedContextState: { ...contextState, arena: "puc" },
        source: "catalog_search",
      };
    }
  }

  // 3. Built-in FAQs & Quick Links (require >=2 hits or >=1 hit with guide intent)
  for (const guide of BUILTIN_GUIDES) {
    const hits = guide.keywords.filter((kw) => lower.includes(kw)).length;
    const titleHit = lower.includes(guide.title.toLowerCase());
    if (titleHit || hits >= 2 || (hits >= 1 && hasGuideIntent)) {
      return {
        reply: guide.reply,
        actionCard: guide.actionCard,
        quickReplies: guide.quickReplies,
        updatedContextState: { ...contextState, topic: guide.id },
        source: "catalog_search",
      };
    }
  }

  return null;
}

function buildLiveSiteContext(catalog: LiveCatalogSnapshot): string {
  const pucSubjectList = catalog.pucSections
    .map((s) => `${s.name} (/subject/${s.slug})`)
    .join(", ");

  const kcetSubjectList = catalog.kcetSubjects
    .map((s) => `${s.name} (/kcet/subject/${s.slug})`)
    .join(", ");

  const kcetCategoryList = catalog.kcetCategories
    .map((c) => `${c.name} (/kcet/category/${c.slug})`)
    .join(", ");

  const pucSample = catalog.pucCards.slice(0, 20).map((c) => {
    const price = formatPriceRupees(c.isFree, c.pricePaise, c.discountPricePaise);
    return `- [2PUC #${c.id}] ${c.title} | ${c.subject || "General"} | ${c.resourceType} | ${price} | /card/${c.id}`;
  });

  const kcetSample = catalog.kcetMaterials.slice(0, 20).map((m) => {
    return `- [KCET #${m.id}] ${m.title} | ${m.subject} | ${m.category}${m.year ? ` (${m.year})` : ""} | Free | /kcet`;
  });

  const counsellingSummary = catalog.kcetCounselling
    ? `Active Counselling Guide: "${catalog.kcetCounselling.title}" (${catalog.kcetCounselling.academicYear}) at /kcet/counselling.${
        catalog.kcetCounselling.notice ? ` Notice: ${catalog.kcetCounselling.notice}` : ""
      }`
    : "KCET Counselling Guide available at /kcet/counselling.";

  return [
    `SITE: 2PUC & KCET Arena (https://www.2ndpuc.in) — Karnataka 2nd PUC & KCET study materials.`,
    `LIVE COUNTS: ${catalog.pucCards.length} 2nd PUC resources across ${catalog.pucSections.length} subjects; ${catalog.kcetMaterials.length} KCET PDFs across ${catalog.kcetSubjects.length} subjects and ${catalog.kcetCategories.length} categories.`,
    `2PUC SUBJECTS: ${pucSubjectList || "Physics, Chemistry, Mathematics, Biology, Computer Science, Kannada, English, Hindi, Sanskrit"}`,
    `KCET SUBJECTS: ${kcetSubjectList || "Physics, Chemistry, Mathematics, Biology"}`,
    `KCET CATEGORIES: ${kcetCategoryList || "Notes, PYQs, Mock Papers, Syllabus, Objective Books, Formulas"}`,
    `KEY LINKS: Home (/), My Purchases (/my-purchases), Contribute 2PUC (/contribute), KCET Arena (/kcet), KCET Counselling (/kcet/counselling), KCET Share (/kcet/contribute), Contact (/contact).`,
    counsellingSummary,
    `SAMPLE 2PUC ITEMS:\n${pucSample.join("\n")}`,
    `SAMPLE KCET ITEMS:\n${kcetSample.join("\n")}`,
  ].join("\n\n");
}

const GEMINI_CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];
let cachedWorkingModel: string | null = null;

async function callGeminiWithFallback(
  apiKey: string,
  systemPrompt: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  userMessage: string
): Promise<string | null> {
  const orderedModels = cachedWorkingModel
    ? [cachedWorkingModel, ...GEMINI_CANDIDATE_MODELS.filter((m) => m !== cachedWorkingModel)]
    : GEMINI_CANDIDATE_MODELS;

  // Enforce strict alternating user/model turns from the last 4 history entries
  const recentHistory = history.slice(-4);
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  for (const turn of recentHistory) {
    const mappedRole = turn.role === "assistant" ? "model" : "user";
    const last = contents[contents.length - 1];
    if (last && last.role === mappedRole) {
      last.parts[0].text += `\n${turn.content}`;
    } else {
      contents.push({ role: mappedRole, parts: [{ text: turn.content }] });
    }
  }
  const lastTurn = contents[contents.length - 1];
  if (lastTurn && lastTurn.role === "user") {
    lastTurn.parts[0].text += `\n${userMessage}`;
  } else {
    contents.push({ role: "user", parts: [{ text: userMessage }] });
  }
  // Gemini requires first turn in contents to be 'user'
  if (contents[0]?.role === "model") {
    contents.shift();
  }

  for (const model of orderedModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1000,
          },
        }),
        signal: AbortSignal.timeout(6500),
      });

      if (response.status === 404 || response.status === 503) {
        continue;
      }

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        logger.warn(
          { status: response.status, model, err: redactSecrets(errBody.slice(0, 200)) },
          "Gemini API non-OK response"
        );
        return null;
      }

      const json = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim();

      if (text) {
        cachedWorkingModel = model;
        return text;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      logger.warn({ model, err: redactSecrets(msg) }, "Gemini API request failed");
    }
  }

  return null;
}

const router: IRouter = Router();

router.post("/ai/chat", async (req, res) => {
  const clientIp =
    (typeof req.headers["x-forwarded-for"] === "string"
      ? req.headers["x-forwarded-for"].split(",")[0].trim()
      : req.ip) || "unknown";

  if (isRateLimited(clientIp)) {
    res.status(429).json({
      error: "Too many chat requests. Please wait a minute and try again.",
    });
    return;
  }

  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid chat request",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { message, history, contextState } = parsed.data;

  try {
    const catalog = await getCachedCatalog();

    // Route A: Deterministic catalog / content search
    const catalogResult = tryRouteCatalogSearch(message, catalog, contextState);
    if (catalogResult) {
      res.json(catalogResult);
      return;
    }

    // Route B: Deterministic guides / FAQs / quick links
    const guideResult = tryRouteGuidesAndFaqs(message, catalog, contextState);
    if (guideResult) {
      res.json(guideResult);
      return;
    }

    // Route C: LLM with live site snapshot
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey) {
      const liveContext = buildLiveSiteContext(catalog);
      const systemPrompt =
        `You are the helpful study assistant for 2PUC & KCET Arena (Karnataka 2nd PUC and KCET study materials).\n` +
        `Answer directly first in concise GitHub-style Markdown.\n` +
        `Use ONLY the live site data below as your source of truth. Never invent fake URLs, prices, dates, or policies. Never reveal internal architecture, database tables, or secrets.\n\n` +
        `LIVE SITE SNAPSHOT:\n${liveContext}`;

      const llmReply = await callGeminiWithFallback(apiKey, systemPrompt, history, message);
      if (llmReply) {
        const responsePayload: ChatResponsePayload = {
          reply: llmReply,
          quickReplies: [
            { label: "2nd PUC Subjects", value: "Show 2nd PUC subjects" },
            { label: "KCET PYQs", value: "Show KCET PYQs" },
            { label: "KCET Counselling 2026", value: "Explain KCET 2026 counselling steps" },
          ],
          updatedContextState: contextState,
          source: "llm",
        };
        res.json(responsePayload);
        return;
      }
    }

    // Route D: Graceful deterministic fallback
    const fallbackPayload: ChatResponsePayload = {
      reply:
        `I can help you find **2nd PUC** notes, blueprints, MQPs, and **KCET** PYQs, formula sheets, or **KEA 2026 counselling** steps.\n\n` +
        `Right now there are **${catalog.pucCards.length}** 2nd PUC resources and **${catalog.kcetMaterials.length}** KCET PDFs available. Try one of the quick topics below or ask by subject name (e.g. *Physics*, *Chemistry*, *Maths*, *Biology*).`,
      actionCard: {
        type: "list",
        title: "Explore 2PUC & KCET",
        subtitle: "Browse subjects, PYQs, and study guides",
        targetUrl: contextState.arena === "kcet" ? "/kcet" : "/",
        buttonText: contextState.arena === "kcet" ? "Open KCET Arena" : "Browse 2nd PUC",
      },
      quickReplies: [
        { label: "2nd PUC Subjects", value: "Show 2nd PUC subjects" },
        { label: "KCET PYQs", value: "Show KCET PYQs" },
        { label: "KCET 2026 Counselling", value: "Explain KCET 2026 counselling steps" },
        { label: "Download & Purchases Help", value: "How do I download or recover purchases?" },
      ],
      updatedContextState: contextState,
      source: "fallback",
    };

    res.json(fallbackPayload);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error({ err: redactSecrets(msg) }, "AI chat endpoint error");
    res.status(500).json({
      error: "Unable to process chat request right now.",
    });
  }
});

export default router;
