import type { CSSProperties, ReactNode } from "react";

export const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

export function Monogram({ name }: { name: string }) {
  return <span className="mono" style={{ "--h": hue(name) } as CSSProperties} aria-hidden="true">{(name.trim()[0] ?? "?").toUpperCase()}</span>;
}

export const Chevron = () => (
  <svg className="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" /></svg>
);

export function Pill({ tone, children }: { tone?: "new" | "warn" | "bad"; children: ReactNode }) {
  return <span className={`pill${tone ? " " + tone : ""}`}>{children}</span>;
}

export function Empty({ children }: { children: ReactNode }) { return <div className="empty">{children}</div>; }

export function LargeTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="large"><h1 data-large-title={title}>{title}</h1>{children ? <p>{children}</p> : null}</div>;
}

export const haptic = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
export const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Trace mark: one line that turns back on itself, with a node at each end. */
export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.8 8H10a3.25 3.25 0 0 0 0 6.5h10a3.25 3.25 0 0 1 0 6.5h-5.6" />
      <circle cx="23" cy="8" r="2.2" />
      <circle cx="12.2" cy="21" r="2.2" />
    </svg>
  );
}
