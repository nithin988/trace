import { useState } from "react";
import type { Job } from "@/domain/schemas";

const FOLDED = 14;

interface Props { jobs: Job[]; selected: string; onSelect: (company: string) => void }

/** Every company with a role in the current view, so none is buried down the list. Most new roles first. */
export function CompanyStrip({ jobs, selected, onSelect }: Props) {
  const [all, setAll] = useState(false);
  const by = new Map<string, { total: number; fresh: number }>();
  for (const j of jobs) {
    const c = by.get(j.company) ?? { total: 0, fresh: 0 };
    by.set(j.company, { total: c.total + 1, fresh: c.fresh + (j.is_new ? 1 : 0) });
  }
  if (selected && !by.has(selected)) by.set(selected, { total: 0, fresh: 0 });
  const sorted = [...by].sort(([a, x], [b, y]) => y.fresh - x.fresh || y.total - x.total || a.localeCompare(b));
  const top = all ? sorted : sorted.slice(0, FOLDED);
  const pinned = sorted.find(([name]) => name === selected);
  const list = pinned && !top.includes(pinned) ? [...top, pinned] : top;
  if (!sorted.length) return null;

  return (
    <div className="companies" role="group" aria-label="Filter by company">
      <button className="co" aria-pressed={!selected} onClick={() => onSelect("")}>All <b>{jobs.length}</b></button>
      {list.map(([name, c]) => (
        <button key={name} className="co" aria-pressed={selected === name} onClick={() => onSelect(selected === name ? "" : name)}>
          {name} <b>{c.total}</b>{c.fresh > 0 && <em>{c.fresh} new</em>}
        </button>
      ))}
      {sorted.length > FOLDED && <button className="co more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Fewer companies" : `${sorted.length - FOLDED} more companies`}</button>}
    </div>
  );
}
