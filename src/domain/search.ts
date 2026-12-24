import type { Job, Search } from "./schemas";

/**
 * Filters the wide openings pool by what the person typed on the Profile page.
 * Pool entries carry titles only, so level is judged from the title. That is less exact than
 * the curated feed (which reads Amazon's own experience requirement), so entry-level searches
 * keep the curated feed as well. See mergeOpenings.
 *
 * Levels: entry (title says so), early (entry plus titles that say nothing), mid (II/III plus unlabelled),
 * senior (senior, staff, lead, manager...), any.
 */

const terms = (s: string): string[] => s.split(/[,\n;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Short terms (sre, ml, sde) must match whole words; longer ones match anywhere ("react" in "reactjs"). */
const has = (title: string, term: string) => (term.length <= 3 ? new RegExp(`(^|[^a-z0-9])${esc(term)}([^a-z0-9]|$)`, "i").test(title) : title.toLowerCase().includes(term));

const SENIOR = /\b(senior|sr\.?|(?<!technical\s)staff|principal|lead|architect|manager|director|head\s+of|vp|vice\s+president|distinguished|fellow)\b/i;
const ENTRY = /\b(new\s*grad(uate)?|graduate|university|entry[- ]?level|junior|jr\.?|trainee|associate|early[- ]?career|campus|fresher|apprentice)\b/i;
const L1 = /(engineer|developer|sde|swe|programmer)\s*[-,]?\s*(i|1)\b/i;
const L2UP = /(engineer|developer|sde|swe|programmer)\s*[-,]?\s*(ii|iii|iv|v|[2-9])\b/i;

export type Level = Search["level"];
/** What a title says about level. "unmarked" is a plain "Software Engineer": it could be anything. */
export function titleLevel(title: string): "entry" | "mid" | "senior" | "unmarked" {
  if (SENIOR.test(title)) return "senior";
  if (L2UP.test(title)) return "mid";
  if (ENTRY.test(title) || L1.test(title)) return "entry";
  return "unmarked";
}
function levelFits(want: Level, got: ReturnType<typeof titleLevel>, years?: number | null): boolean {
  if (want === "any") return true;
  // When the employer states an experience floor, believe it over the title.
  if (years != null) {
    if (want === "entry" || want === "early") return years <= 1 && got !== "senior";
    if (want === "mid") return years >= 2 && years <= 5 && got !== "senior";
    return got === "senior" || years > 5;
  }
  return want === "entry" ? got === "entry" : want === "early" ? got === "entry" || got === "unmarked" : want === "mid" ? got === "mid" || got === "unmarked" : got === "senior";
}

const CITY_ALIASES: Record<string, string[]> = {
  bengaluru: ["bengaluru", "bangalore"], bangalore: ["bengaluru", "bangalore"],
  gurugram: ["gurugram", "gurgaon"], gurgaon: ["gurugram", "gurgaon"],
  mumbai: ["mumbai", "bombay"], chennai: ["chennai", "madras"], kochi: ["kochi", "cochin"],
};

export function searchActive(s: Search): boolean { return terms(s.keywords).length > 0; }

export function filterPool(pool: Job[], s: Search): Job[] {
  const want = terms(s.keywords), drop = terms(s.exclude);
  const cities = terms(s.locations).flatMap((c) => CITY_ALIASES[c] ?? [c]);
  if (want.length === 0) return [];
  return pool.filter((j) => {
    if (!want.some((w) => has(j.title, w))) return false;
    if (drop.some((d) => has(j.title, d))) return false;
    if (cities.length && !cities.some((c) => j.location.toLowerCase().includes(c))) return false;
    return levelFits(s.level, titleLevel(j.title), j.min_years);
  }).sort((a, b) => Number(b.is_new) - Number(a.is_new) || a.company.localeCompare(b.company) || a.title.localeCompare(b.title));
}

const rawId = (id: string) => id.split("::").slice(1).join("::");

/**
 * What Openings shows. With no keywords: the curated feed, as before. With keywords: the pool matches,
 * plus the curated feed when the level is entry (its filter is stricter, so nothing it found is lost).
 * A role in both is shown once, as the curated copy, which carries the full description.
 */
export function mergeOpenings(curated: Job[], pool: Job[], s: Search): Job[] {
  if (!searchActive(s)) return curated;
  const found = filterPool(pool, s);
  if (s.level !== "entry" && s.level !== "early") return found;
  const have = new Set(curated.map((j) => rawId(j.id)));
  // The curated feed was picked on titles; a stated floor above about 1.5 years still rules a role out.
  return [...curated.filter((j) => j.min_years == null || j.min_years <= 1), ...found.filter((j) => !have.has(rawId(j.id)))];
}
