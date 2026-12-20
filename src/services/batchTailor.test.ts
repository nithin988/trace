import { beforeEach, describe, expect, it } from "vitest";
import { TailorResultSchema, type Job } from "@/domain/schemas";
import { ALGO_VERSION } from "@/domain/version";
import { appliedStore, resultsStore } from "@/state/stores";
import { outdatedJobs, pendingJobs } from "./batchTailor";

const job = (id: string, description = "text"): Job => ({ id, company: "A", title: "T", location: "", url: "u", first_seen: "", is_new: false, description });
const result = (key: string, algo?: number) => TailorResultSchema.parse({ key, at: 1, analysis: {}, resume: { contact: {} }, coverage: { score: 50 }, ...(algo === undefined ? {} : { algo }) });

describe("outdated resumes", () => {
  beforeEach(() => { resultsStore.set({}); appliedStore.set({}); });
  it("lists resumes written by an older pipeline, and only those", () => {
    resultsStore.set({ a: result("a"), b: result("b", ALGO_VERSION), c: result("c", ALGO_VERSION - 1) });
    expect(outdatedJobs([job("a"), job("b"), job("c"), job("d")]).map((j) => j.id)).toEqual(["a", "c"]);
  });
  it("leaves roles you already applied to alone", () => {
    resultsStore.set({ a: result("a") });
    appliedStore.set({ a: "Dec 20" });
    expect(outdatedJobs([job("a")])).toEqual([]);
  });
  it("keeps new and outdated separate", () => {
    resultsStore.set({ a: result("a") });
    expect(pendingJobs([job("a"), job("b")]).map((j) => j.id)).toEqual(["b"]);
  });
});
