import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Normalize query
 */
function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Hard-block keywords (instant block)
 * These indicate explicit sexual intent.
 */
const HARD_BLOCK_KEYWORDS = [
  "porn",
  "hentai",
  "nsfw",
  "xxx",
  "sex",
  "fetish",
  "nude",
  "nudity",
  "rule34",
  "r34",
  "ecchi",
  "lewd",
  "18+",
  "18plus",
  "uncensored",
  "onlyfans",
  "blowjob",
  "milf",
];

/**
 * Manga / reading platform indicators
 */
const MANGA_ROOTS = [
  "manga",
  "manhwa",
  "manhua",
  "webtoon",
  "doujin",
  "doujinshi",
];

const MANGA_INTENT = [
  "read",
  "chapter",
  "chapters",
  "online",
  "free",
  "scan",
  "scans",
  "viewer",
  "latest",
  "raw",
];

/**
 * Thirst trap / suggestive YouTube bait indicators
 */
const THIRST_TRAP_KEYWORDS = [
  "twerk",
  "twerking",
  "try on haul",
  "bikini haul",
  "lingerie haul",
  "see through",
  "transparent",
  "hot girl",
  "sexy girl",
  "thick girl",
  "gym girl",
  "gym girl workout",
  "latina gym",
  "asian gym girl",
  "body reveal",
  "body check",
  "bounce",
  "jiggle",
  "cameltoe",
  "sideboob",
];

/**
 * Combined phrase patterns indicating manga reading intent
 */
const MANGA_COMBOS = [
  "readmanga",
  "readmanhwa",
  "readmanhua",
  "readwebtoon",
  "mangaread",
  "manhwaread",
  "webtoonread",
];

/**
 * Fast keyword-based block check
 */
function fastKeywordBlock(query: string): boolean {
  // explicit sexual keywords
  for (const k of HARD_BLOCK_KEYWORDS) {
    if (query.includes(k)) return true;
  }

  // thirst trap keywords
  for (const k of THIRST_TRAP_KEYWORDS) {
    if (query.includes(k)) return true;
  }

  // manga reading combos
  for (const k of MANGA_COMBOS) {
    if (query.includes(k)) return true;
  }

  // manga reading intent pattern: root + intent word
  const hasRoot = MANGA_ROOTS.some(root => query.includes(root));
  const hasIntent = MANGA_INTENT.some(intent => query.includes(intent));

  if (hasRoot && hasIntent) return true;

  return false;
}

/**
 * Main classifier
 */
export async function classifySearchQuery(
  rawQuery: string
): Promise<"ALLOW" | "BLOCK"> {

  const query = normalizeQuery(rawQuery);

  if (!query) return "BLOCK";

  // Step 1: fast keyword block
  if (fastKeywordBlock(query)) {
    return "BLOCK";
  }

  // Step 2: AI classification for ambiguous cases
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    max_tokens: 1,
    messages: [
      {
        role: "system",
        content:
          "You are a strict safety classifier for YouTube search queries. " +
          "Reply ONLY with ALLOW or BLOCK. " +
          "BLOCK sexual, fetish, hentai, erotic, thirst trap, revealing clothing, suggestive gym bait, manga reading searches, and romantic or arousal-focused content. " +
          "ALLOW normal searches like gaming, anime, education, tech, sports, documentaries, and entertainment.",
      },
      {
        role: "user",
        content: query,
      },
    ],
  });

  const result =
    resp.choices?.[0]?.message?.content?.trim().toUpperCase() || "BLOCK";
  
  if (result === "ALLOW") return "ALLOW";
  return "BLOCK";
}
