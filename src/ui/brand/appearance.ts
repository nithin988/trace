export interface Appearance { theme: "system" | "light" | "dark"; tone: "default" | "neutral" | "deep"; accent: "cobalt" | "teal" | "vermilion" | "graphite" }

/** Sets the attributes the stylesheet keys off. Absent attribute means the default. */
export function applyAppearance(a: Appearance, root: HTMLElement = document.documentElement) {
  const set = (name: string, value: string | null) => { if (value) root.setAttribute(name, value); else root.removeAttribute(name); };
  set("data-theme", a.theme === "system" ? null : a.theme);
  set("data-tone", a.tone === "default" ? null : a.tone);
  set("data-accent", a.accent === "cobalt" ? null : a.accent);
}
