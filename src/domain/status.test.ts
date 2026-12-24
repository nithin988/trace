import { describe, expect, it } from "vitest";
import { statusOf, wasSent } from "./status";

describe("statusOf", () => {
  it("is to-apply until marked", () => { expect(statusOf(undefined, undefined)).toBe("todo"); expect(statusOf(undefined, { note: "x" })).toBe("todo"); });
  it("is applied once dated", () => expect(statusOf("2 Dec", undefined)).toBe("applied"));
  it("lets a later stage or a hidden role win", () => {
    expect(statusOf("2 Dec", { status: "interview" })).toBe("interview");
    expect(statusOf(undefined, { status: "skip" })).toBe("skip");
  });
  it("counts interview and rejected as sent", () => { expect(wasSent("rejected")).toBe(true); expect(wasSent("skip")).toBe(false); });
});
