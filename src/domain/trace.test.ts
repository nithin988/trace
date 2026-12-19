import { describe, expect, it } from "vitest";
import { emptyProfile, ProfileSchema, ResumeSchema } from "./schemas";
import { traceResume } from "./trace";

const profile = ProfileSchema.parse({
  experience: [{ company: "Acme", title: "Engineer", bullets: ["Built a REST API in Node.js serving 20k requests a day", "Cut page load time by 40% with code splitting"] }],
  projects: [{ name: "Dry Run", bullets: ["Interactive trace visualiser for 19 data structure topics"] }],
  achievements: ["Ranked top 5 in a national coding contest"],
  facts: "Led a team of 3 interns on the dashboard rewrite",
});
const resume = (over: object) => ResumeSchema.parse({ contact: {}, ...over });

describe("traceResume", () => {
  it("links an unchanged bullet to its source as your own words", () => {
    const [t] = traceResume(resume({ experience: [{ company: "Acme", title: "Engineer", bullets: ["Built a REST API in Node.js serving 20k requests a day"] }] }), profile);
    expect(t?.status).toBe("same");
    expect(t?.source?.label).toContain("bullet 1");
  });
  it("links a reworded bullet to the right source", () => {
    const [t] = traceResume(resume({ experience: [{ company: "Acme", title: "Engineer", bullets: ["Reduced page load time 40% by adding code splitting"] }] }), profile);
    expect(t?.status).toBe("reworded");
    expect(t?.source?.label).toContain("bullet 2");
    expect(t?.newNumbers).toEqual([]);
  });
  it("finds sources in master notes and achievements", () => {
    const r = traceResume(resume({ experience: [{ company: "Acme", title: "Engineer", bullets: ["Led three interns on the dashboard rewrite"] }], achievements: ["Top 5 in a national coding contest"] }), profile);
    expect(r[0]?.source?.label).toMatch(/Master notes/);
    expect(r[1]?.source?.label).toMatch(/Achievements/);
  });
  it("flags an invented bullet as having no source", () => {
    const [t] = traceResume(resume({ experience: [{ company: "Acme", title: "Engineer", bullets: ["Migrated the Kubernetes cluster to Terraform with zero downtime"] }] }), profile);
    expect(t?.status).toBe("none");
    expect(t?.source).toBeUndefined();
  });
  it("reports numbers the source does not contain", () => {
    const [t] = traceResume(resume({ experience: [{ company: "Acme", title: "Engineer", bullets: ["Cut page load time by 65% with code splitting"] }] }), profile);
    expect(t?.status).not.toBe("none");
    expect(t?.newNumbers).toContain("65%");
  });
  it("handles an empty profile", () => {
    const [t] = traceResume(resume({ achievements: ["Won a hackathon"] }), emptyProfile());
    expect(t?.status).toBe("none");
  });
});
