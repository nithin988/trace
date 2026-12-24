import { z } from "zod";
import { ProfileSchema, TailorResultSchema, emptyProfile } from "@/domain/schemas";
import type { Status } from "@/domain/status";
import { createStore } from "./createStore";

export const profileStore = createStore("profile", ProfileSchema, emptyProfile);

// ---------- Gemini settings ----------
export const SettingsSchema = z.object({
  /** One key per line (or comma separated). More than one enables rotation when a key hits its quota. */
  keys: z.string().default(""),
  /** Discovered from the key at first use; never typed by hand. */
  model: z.string().default(""),
  /** Tailor new openings in the background as soon as the list loads. Off unless switched on. */
  autoTailor: z.boolean().default(false),
  /** Appearance. Applied as attributes on <html>; see the token block in app.css. */
  theme: z.enum(["system", "light", "dark"]).default("light"),
  tone: z.enum(["default", "neutral", "deep"]).default("default"),
  accent: z.enum(["cobalt", "teal", "vermilion", "graphite"]).default("graphite"),
});
export const settingsStore = createStore("settings", SettingsSchema, () => SettingsSchema.parse({}));
export const apiKeys = () => settingsStore.get().keys.split(/[\s,]+/).filter(Boolean);

// ---------- tailored resumes, keyed by job id or "ext:<time>" ----------
const MAX_RESULTS = 80;
export const resultsStore = createStore("results", z.record(z.string(), TailorResultSchema), () => ({}));
export function saveResult(r: z.output<typeof TailorResultSchema>) {
  resultsStore.set((prev) => {
    const next = { ...prev, [r.key]: r };
    const keep = Object.values(next).sort((a, b) => b.at - a.at).slice(0, MAX_RESULTS).map((x) => x.key);
    return Object.fromEntries(keep.map((k) => [k, next[k]!]));
  });
}
export function deleteResult(key: string) { resultsStore.set((prev) => { const n = { ...prev }; delete n[key]; return n; }); }

// ---------- lightweight tracking ----------
export const appliedStore = createStore("applied", z.record(z.string(), z.string()), () => ({}));
/** Stage after applying, "not interested", and private notes, per job id. */
export const trackStore = createStore("track", z.record(z.string(), z.object({ status: z.enum(["interview", "rejected", "skip"]).optional(), note: z.string().optional() })), () => ({}));
export function setStatus(id: string, status: Status) {
  const today = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" });
  appliedStore.set((p) => { const n = { ...p }; if (status === "todo" || status === "skip") delete n[id]; else n[id] ??= today; return n; });
  trackStore.set((p) => ({ ...p, [id]: { ...p[id], status: status === "todo" || status === "applied" ? undefined : status } }));
}
export const pinsStore = createStore("pins", z.array(z.string()), () => []);
export const visitsStore = createStore("visits", z.record(z.string(), z.string()), () => ({}));
export const customCompaniesStore = createStore("customCompanies", z.array(z.object({ name: z.string(), url: z.string(), cat: z.string() })), () => []);
