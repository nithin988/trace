import { describe, expect, it } from "vitest";
import { SearchSchema, type Job } from "./schemas";
import { filterPool, mergeOpenings, searchActive, titleLevel } from "./search";

const job = (company: string, title: string, location = "Bengaluru, India", extra: Partial<Job> = {}): Job =>
  ({ id: `pool::${company}::${title}`, company, title, location, url: "u", first_seen: "", is_new: false, description: "", ...extra });
const S = (o: object) => SearchSchema.parse(o);

describe("titleLevel", () => {
  it.each([
    ["Senior Software Engineer", "senior"], ["Staff Engineer", "senior"], ["Engineering Manager", "senior"],
    ["Software Engineer II", "mid"], ["SDE-2", "mid"], ["Software Engineer", "unmarked"],
    ["Software Engineer I", "entry"], ["Graduate Software Engineer", "entry"], ["Associate Engineer", "entry"],
  ])("%s is %s", (t, l) => expect(titleLevel(t)).toBe(l));
});

describe("filterPool", () => {
  const pool = [job("A", "Senior React Developer"), job("B", "React Developer I"), job("C", "Platform Engineer II", "Pune, India"),
    job("D", "Marketing Manager"), job("E", "SRE II", "Chennai, India"), job("F", "Software Engineer, Intern")];
  it("returns nothing without keywords", () => expect(filterPool(pool, S({}))).toEqual([]));
  it("matches any keyword in the title and respects level", () => {
    expect(filterPool(pool, S({ keywords: "react, platform", level: "senior" })).map((j) => j.company)).toEqual(["A"]);
    expect(filterPool(pool, S({ keywords: "react, platform", level: "any" })).map((j) => j.company)).toEqual(["A", "B", "C"]);
  });
  it("lets unlabelled titles in at early and mid level", () => {
    const p = [job("A", "Software Engineer"), job("B", "Software Engineer I"), job("C", "Software Engineer II"), job("D", "Senior Software Engineer")];
    const at = (level: string) => filterPool(p, S({ keywords: "software", level })).map((j) => j.company);
    expect(at("entry")).toEqual(["B"]);
    expect(at("early")).toEqual(["A", "B"]);
    expect(at("mid")).toEqual(["A", "C"]);
    expect(at("senior")).toEqual(["D"]);
  });
  it("trusts a stated experience floor over the title", () => {
    const p = [job("Amazon", "Software Development Engineer", "Hyderabad", { min_years: 3 }), job("Amazon", "Software Development Engineer", "Hyderabad, IND", { min_years: 1, id: "x" })];
    expect(filterPool(p, S({ keywords: "software", level: "early" })).map((j) => j.id)).toEqual(["x"]);
    expect(filterPool(p, S({ keywords: "software", level: "mid" })).map((j) => j.min_years)).toEqual([3]);
  });
  it("matches short terms as whole words", () => {
    expect(filterPool(pool, S({ keywords: "sre", level: "mid" })).map((j) => j.company)).toEqual(["E"]);
    expect(filterPool([job("X", "Disrepair Technician")], S({ keywords: "sre", level: "any" }))).toEqual([]);
  });
  it("applies exclusions and cities, treating Bangalore and Bengaluru alike", () => {
    expect(filterPool(pool, S({ keywords: "engineer", exclude: "intern", level: "any" })).map((j) => j.company)).toEqual(["C"]);
    expect(filterPool(pool, S({ keywords: "react", level: "any", locations: "Bangalore" })).map((j) => j.company)).toEqual(["A", "B"]);
    expect(filterPool(pool, S({ keywords: "engineer", level: "any", locations: "pune" })).map((j) => j.company)).toEqual(["C"]);
  });
  it("lists new roles first", () => {
    const p = [job("A", "React Developer I"), job("B", "React Developer I", "Bengaluru", { is_new: true })];
    expect(filterPool(p, S({ keywords: "react" })).map((j) => j.company)).toEqual(["B", "A"]);
  });
});

describe("mergeOpenings", () => {
  const cur = [job("Amazon", "Software Development Engineer", "Hyderabad", { id: "nithin::Amazon::1", description: "full text" })];
  const pool = [job("Amazon", "Software Development Engineer", "Hyderabad", { id: "pool::Amazon::1" }), job("Stripe", "Software Engineer I", "Bengaluru", { id: "pool::Stripe::9" })];
  it("keeps the curated feed when no keywords are set", () => {
    expect(searchActive(S({}))).toBe(false);
    expect(mergeOpenings(cur, pool, S({}))).toBe(cur);
  });
  it("adds pool matches to the curated feed for entry level, without duplicates", () => {
    const out = mergeOpenings(cur, pool, S({ keywords: "software", level: "entry" }));
    expect(out.map((j) => j.id)).toEqual(["nithin::Amazon::1", "pool::Stripe::9"]);
    expect(out[0]?.description).toBe("full text");
  });
  it("drops the entry-level curated feed for other levels", () => {
    expect(mergeOpenings(cur, pool, S({ keywords: "software", level: "any" })).map((j) => j.id)).toEqual(["pool::Amazon::1", "pool::Stripe::9"]);
  });
});

describe("experience floor and titles", () => {
  const job = (title: string, min_years?: number): Job => ({ id: `pool::X::${title}`, company: "X", title, location: "Bengaluru, India", url: "u", first_seen: "", is_new: false, ...(min_years === undefined ? {} : { min_years }) } as Job);
  const s = { keywords: "engineer", exclude: "", level: "early" as const, locations: "" };
  it("keeps any engineer title when the posting asks for one year or less", () => {
    expect(filterPool([job("Backend Engineer", 1), job("Platform Engineer", 0)], s)).toHaveLength(2);
  });
  it("drops a plain software engineer role that asks for more than one year", () => {
    expect(filterPool([job("Software Engineer", 3)], s)).toHaveLength(0);
  });
  it("does not treat Member of Technical Staff as senior", () => {
    expect(titleLevel("Member of Technical Staff")).toBe("unmarked");
    expect(titleLevel("Staff Software Engineer")).toBe("senior");
  });
});

describe("curated roles and the experience floor", () => {
  const job = (id: string, min_years?: number): Job => ({ id: `nithin::X::${id}`, company: "X", title: "Associate Software Engineer", location: "India", url: "u", first_seen: "", is_new: false, ...(min_years === undefined ? {} : { min_years }) } as Job);
  it("drops a curated role that asks for more than the search allows", () => {
    const s = { keywords: "engineer", exclude: "", level: "early" as const, locations: "" };
    expect(mergeOpenings([job("a", 3), job("b", 1), job("c")], [], s).map((j) => j.id)).toEqual(["nithin::X::b", "nithin::X::c"]);
  });
});
