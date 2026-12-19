import { useEffect, useState } from "react";
import { Briefcase, Building2, Contrast, FileText, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useThumb } from "@/ui/components/Segmented";
import { Logo } from "@/ui/components/primitives";
import { apiKeys, settingsStore } from "@/state/stores";
import { useStore } from "@/state/createStore";

export const TABS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/openings", label: "Openings", icon: Briefcase },
  { to: "/companies", label: "Companies", icon: Building2 },
  { to: "/tailor", label: "Tailor", icon: FileText },
  { to: "/profile", label: "Profile", icon: User },
];
const order = (p: string) => TABS.findIndex((t) => p.startsWith(t.to));

/** Tells the CSS which way the page transition should slide. */
const markDirection = (from: string, to: string) => { document.documentElement.dataset.dir = order(to) < order(from) ? "back" : "fwd"; };

export function Nav({ onSettings, onAppearance }: { onSettings: () => void; onAppearance: () => void }) {
  const { pathname } = useLocation();
  const settings = useStore(settingsStore);
  const hasKey = settings.keys.trim().length > 0 && apiKeys().length > 0;
  const [scrolled, setScrolled] = useState(false);
  const [titleOn, setTitleOn] = useState(false);
  const [title, setTitle] = useState("");
  const topRef = useThumb<HTMLDivElement>(pathname.split("/")[1]);
  const barRef = useThumb<HTMLDivElement>(pathname.split("/")[1]);

  useEffect(() => { const on = () => setScrolled(scrollY > 4); on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on); }, []);

  // iOS-style collapsing large title: the small title fades in once the big one scrolls under the bar.
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    const raf = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>("[data-large-title]");
      setTitleOn(false); if (!el) { setTitle(""); return; }
      setTitle(el.dataset.largeTitle ?? "");
      io = new IntersectionObserver(([e]) => setTitleOn(!!e && !e.isIntersecting), { rootMargin: "-56px 0px 0px 0px" });
      io.observe(el);
    });
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [pathname]);

  const links = (cls: string) => TABS.map((t) => (
    <NavLink key={t.to} to={t.to} viewTransition aria-label={t.label} className={cls} onClick={() => markDirection(pathname, t.to)}
      aria-current={pathname.startsWith(t.to) ? "page" : undefined}>
      {cls === "tab" ? <><t.icon size={23} strokeWidth={1.7} aria-hidden="true" />{t.label}</> : t.label}
    </NavLink>
  ));

  return (
    <>
      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="nav-in">
          <NavLink to="/openings" className="brand" viewTransition><Logo />trace</NavLink>
          <div className="seg navtabs" ref={topRef} role="navigation" aria-label="Pages">{links("")}</div>
          <span className={`nav-title${titleOn ? " on" : ""}`} aria-hidden="true">{title}</span>
          <span className="navend">
            <button className="iconbtn" type="button" aria-label="Appearance" title="Appearance" onClick={onAppearance}>
              <Contrast size={18} strokeWidth={1.7} aria-hidden="true" />
            </button>
          <button className="keybtn" type="button" onClick={onSettings}><span className={`dot${hasKey ? " ok" : ""}`} />{hasKey ? "Gemini on" : "Add Gemini key"}</button>
          </span>
        </div>
      </header>
      <nav className="tabbar" aria-label="Pages"><div className="seg" ref={barRef}>{links("tab")}</div></nav>
    </>
  );
}
