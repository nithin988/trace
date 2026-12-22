import type { CSSProperties, ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

export function Monogram({ name }: { name: string }) {
  return <span className="mono" style={{ "--h": hue(name) } as CSSProperties} aria-hidden="true">{(name.trim()[0] ?? "?").toUpperCase()}</span>;
}

export const Chevron = () => <ChevronRight className="chev" size={18} strokeWidth={1.7} aria-hidden="true" />;

export function Pill({ tone, children }: { tone?: "new" | "warn" | "bad"; children: ReactNode }) {
  return <span className={`pill${tone ? " " + tone : ""}`}>{children}</span>;
}

export function Empty({ children }: { children: ReactNode }) { return <div className="empty">{children}</div>; }

export function LargeTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="large"><h1 data-large-title={title}>{title}</h1>{children ? <p>{children}</p> : null}</div>;
}

export const haptic = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
export const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Trace mark. One line leaves a node, turns back on itself twice, drops down a stem and hooks round
 * into a second node. Geometry is shared with public/favicon.svg and public/brand/*.svg.
 * The tr-* classes let the intro and loader draw it without a second copy of the shape.
 */
export const LOGO_PATH = "M18.38 5.08H8.2A2.75 2.75 0 0 0 8.2 10.59H24A2.51 2.51 0 0 1 24 15.61H15.61A2.66 2.66 0 0 0 12.95 18.27V25.87A2.89 2.89 0 0 0 18.72 25.87V24.43";
export const LOGO_NODES = [[20.28, 5.08], [18.72, 22.53]] as const;

export function Logo({ size = 26, className, children }: { size?: number; className?: string; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" className={className} fill="none" stroke="var(--brand-mark)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path className="tr-path" pathLength={1} d={LOGO_PATH} />
      <circle className="tr-n1" cx={LOGO_NODES[0][0]} cy={LOGO_NODES[0][1]} r="1.9" />
      <circle className="tr-n2" cx={LOGO_NODES[1][0]} cy={LOGO_NODES[1][1]} r="1.9" />
      {children}
    </svg>
  );
}
