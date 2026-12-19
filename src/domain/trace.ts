import type { Profile, Resume } from "./schemas";

/**
 * Where each line of a tailored resume comes from.
 *
 * Computed here, from the resume and the profile, never reported by the model: a model can
 * invent a citation as easily as it can invent a bullet. Each resume bullet is compared with
 * every line you wrote (experience, projects, achievements, certifications, master notes)
 * and linked to the closest one.
 */

export type TraceStatus = "same" | "reworded" | "loose" | "none";
export interface TraceSource { label: string; text: string }
export interface TraceItem {
  section: "Experience" | "Projects" | "Achievements";
  heading: string;
  text: string;
  status: TraceStatus;
  /** Share of this bullet's content words found in the matched source, 0 to 1. */
  match: number;
  source?: TraceSource;
  /** Numbers in the bullet that the matched source does not contain. */
  newNumbers: string[];
}

const STOP = new Set("the and for with that this from into over per via using used use built build made make our their its are was were has have had able across within while than then also such each more most all any can will not but out off new one two".split(" "));
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, "");
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9%+#.\s]/g, " ").replace(/\s+/g, " ").trim();
const words = (s: string): Set<string> => {
  const out = new Set<string>();
  for (const w of norm(s).split(" ")) {
    const t = w.replace(/^\.+|\.+$/g, "");
    if (t.length < 3 && !/\d/.test(t)) continue;
    if (STOP.has(t)) continue;
    out.add(/\d/.test(t) ? t : stem(t));
  }
  return out;
};
const numbersIn = (s: string): string[] => (s.match(/\d[\d,.]*\s?(?:%|k|m|x|\+)?/gi) ?? []).map((n) => n.trim().replace(/[,.]+$/, "").toLowerCase());

interface Cand extends TraceSource { w: Set<string>; n: string; scope: string }

function candidates(p: Profile): Cand[] {
  const out: Cand[] = [];
  const add = (label: string, text: string, scope: string) => {
    if (text.trim().length < 8) return;
    out.push({ label, text, w: words(text), n: norm(text), scope });
  };
  for (const e of p.experience) e.bullets.forEach((b, i) => add(`${e.company}, ${e.title}, bullet ${i + 1}`, b, `x:${e.company.toLowerCase()}`));
  for (const pr of p.projects) pr.bullets.forEach((b, i) => add(`Project ${pr.name}, bullet ${i + 1}`, b, `p:${pr.name.toLowerCase()}`));
  p.achievements.forEach((a, i) => add(`Achievements, line ${i + 1}`, a, "a"));
  p.certifications.forEach((c, i) => add(`Certifications, line ${i + 1}`, c, "a"));
  p.facts.split(/\r?\n/).forEach((l, i) => add(`Master notes, line ${i + 1}`, l.replace(/^[-*•\s]+/, ""), "f"));
  return out;
}

function best(text: string, cands: Cand[], scope: string): { c?: Cand; score: number } {
  const w = words(text);
  if (w.size === 0) return { score: 0 };
  let top: Cand | undefined, topScore = 0;
  for (const c of cands) {
    let hit = 0;
    for (const t of w) if (c.w.has(t)) hit++;
    // Prefer the entry the bullet sits under: a small bonus breaks ties, it cannot rescue a poor match.
    const s = hit / w.size + (c.scope === scope ? 0.04 : 0);
    if (s > topScore) { topScore = s; top = c; }
  }
  return top ? { c: top, score: Math.min(1, topScore) } : { score: 0 };
}

function one(section: TraceItem["section"], heading: string, text: string, scope: string, cands: Cand[]): TraceItem {
  const { c, score } = best(text, cands, scope);
  const same = !!c && norm(text) === c.n;
  const status: TraceStatus = same ? "same" : score >= 0.6 ? "reworded" : score >= 0.35 ? "loose" : "none";
  const item: TraceItem = { section, heading, text, status, match: status === "none" ? score : score, newNumbers: [] };
  if (c && status !== "none") {
    item.source = { label: c.label, text: c.text };
    const have = new Set(numbersIn(c.text));
    item.newNumbers = numbersIn(text).filter((n) => !have.has(n));
  } else {
    item.newNumbers = numbersIn(text);
  }
  return item;
}

export function traceResume(resume: Resume, profile: Profile): TraceItem[] {
  const cands = candidates(profile);
  const items: TraceItem[] = [];
  for (const e of resume.experience) for (const b of e.bullets) items.push(one("Experience", `${e.company}, ${e.title}`, b, `x:${e.company.toLowerCase()}`, cands));
  for (const pr of resume.projects) for (const b of pr.bullets) items.push(one("Projects", pr.name, b, `p:${pr.name.toLowerCase()}`, cands));
  for (const a of resume.achievements) items.push(one("Achievements", "Achievements", a, "a", cands));
  return items;
}

export const STATUS_LABEL: Record<TraceStatus, string> = {
  same: "Your words", reworded: "Reworded from", loose: "Loosely based on", none: "No close source",
};
