import { useEffect, useRef } from "react";
import { LOGO_PATH, Logo, prefersReducedMotion } from "@/ui/components/primitives";

export const INTRO_KEY = "trace.intro";
const BASE_MS = 5500;
/** When the push-in starts: the drawing is over, so heavier work can begin behind the intro. */
const PUSH_MS = 3600;

/** True once per browser tab session. Reads only; the intro marks itself seen when it mounts. */
export function shouldPlayIntro(): boolean {
  try { return sessionStorage.getItem(INTRO_KEY) === null; } catch { return false; }
}

interface Props {
  /** Called once, when the intro has finished fading out (or was skipped). */
  onComplete: () => void;
  /** Called once the logo has been drawn and the push-in begins. */
  onPushIn?: () => void;
  /** Total length in ms. The stages scale with it. Default 5500. */
  duration?: number;
  /** Overrides the system setting; used by tests. */
  reducedMotion?: boolean;
}

/**
 * First-open brand reveal: a point, the trace drawn through its path, the wordmark, the tagline,
 * then a push-in through the mark and a fade into the app. Pure CSS animation on the shared Logo geometry; the app mounts behind it.
 */
export function TraceIntro({ onComplete, onPushIn, duration = BASE_MS, reducedMotion }: Props) {
  const reduced = reducedMotion ?? prefersReducedMotion();
  const done = useRef(onComplete);
  done.current = onComplete;
  const pushed = useRef(onPushIn);
  pushed.current = onPushIn;
  const finished = useRef(false);

  useEffect(() => {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* storage blocked: the intro may replay, which is harmless */ }
    const total = reduced ? 700 : duration;
    finished.current = false;
    const finish = () => { if (!finished.current) { finished.current = true; done.current(); } };
    const t = window.setTimeout(finish, total);
    const p = reduced ? 0 : window.setTimeout(() => pushed.current?.(), (duration * PUSH_MS) / BASE_MS);
    const skip = (e: Event) => { if (e.type !== "keydown" || (e as KeyboardEvent).key === "Escape") { window.clearTimeout(t); window.clearTimeout(p); finish(); } };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => { window.clearTimeout(t); window.clearTimeout(p); window.removeEventListener("keydown", skip); window.removeEventListener("pointerdown", skip); };
  }, [duration, reduced]);

  const style = { "--k": String(duration / BASE_MS) } as React.CSSProperties;
  return (
    <div className={`intro${reduced ? " still" : ""}`} style={style} aria-hidden="true" data-testid="trace-intro">
      <div className="intro-lock">
        <Logo size={96} className="intro-mark">
          {/* the bright point that runs from the first node to the second, leading the line */}
          {!reduced && <circle className="tr-lead" r="1.5" style={{ offsetPath: `path("${LOGO_PATH}")` }} />}
        </Logo>
        <span className="intro-word">trace</span>
      </div>
      <p className="intro-tag">Find the role. Fit the resume.</p>
    </div>
  );
}

/** Small mark that draws itself in about half a second, for loading states. */
export function TraceLoader({ size = 28, label = "Loading" }: { size?: number; label?: string }) {
  return (
    <div className="loader" role="status" aria-label={label}>
      <Logo size={size} className="load-mark" />
    </div>
  );
}
