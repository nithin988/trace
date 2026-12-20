import { describe, expect, it } from "vitest";
import { applyAppearance } from "./appearance";
import { SettingsSchema } from "@/state/stores";

describe("applyAppearance", () => {
  it("leaves defaults as absent attributes", () => {
    const el = document.createElement("html");
    applyAppearance({ theme: "system", tone: "default", accent: "cobalt" }, el);
    expect(el.hasAttribute("data-theme") || el.hasAttribute("data-tone") || el.hasAttribute("data-accent")).toBe(false);
    applyAppearance({ theme: "light", tone: "default", accent: "graphite" }, el);
    expect([el.dataset.theme, el.dataset.accent]).toEqual(["light", "graphite"]);
  });
  it("sets and clears each attribute", () => {
    const el = document.createElement("html");
    applyAppearance({ theme: "dark", tone: "deep", accent: "teal" }, el);
    expect([el.dataset.theme, el.dataset.tone, el.dataset.accent]).toEqual(["dark", "deep", "teal"]);
    applyAppearance({ theme: "system", tone: "neutral", accent: "cobalt" }, el);
    expect([el.dataset.theme, el.dataset.tone, el.dataset.accent]).toEqual([undefined, "neutral", undefined]);
  });
});

describe("settings schema", () => {
  it("fills appearance defaults for settings saved before it existed", () => {
    const s = SettingsSchema.parse({ keys: "abc", model: "", auto: true });
    expect([s.theme, s.tone, s.accent]).toEqual(["light", "default", "graphite"]);
  });
});
