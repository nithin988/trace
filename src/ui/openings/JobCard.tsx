import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { Job, TailorResult } from "@/domain/schemas";
import { statusOf, type Status } from "@/domain/status";
import { ALGO_VERSION } from "@/domain/version";
import { useStore } from "@/state/createStore";
import { appliedStore, deleteResult, setStatus, trackStore } from "@/state/stores";
import { downloadPdf } from "@/services/pdf/pdf";
import { Monogram, Pill } from "@/ui/components/primitives";
import { toast } from "@/ui/components/Toast";

const day = (d: string | number) => { const x = new Date(d); return Number.isNaN(x.getTime()) ? String(d) : x.toLocaleDateString(undefined, { day: "numeric", month: "short" }); };
const GAPS_SHOWN = 8;

export function Experience({ job }: { job: Job }) {
  const y = job.min_years;
  if (y == null) return <p className="exp"><span className="tag">Experience not found</span> <span>Check the posting before applying.</span></p>;
  return <p className="exp"><span className={`tag ${y <= 1 ? "hit" : "miss"}`}>{y === 0 ? "No experience needed" : `Asks ${y}+ yr`}</span> {job.experience && <q>{job.experience}</q>}</p>;
}

interface Props { job: Job; result: TailorResult | undefined; onOpen: () => void; onTailor: () => void; index: number }

export function JobCard({ job, result, onOpen, onTailor, index }: Props) {
  const applied = useStore(appliedStore)[job.id];
  const track = useStore(trackStore)[job.id];
  const status = statusOf(applied, track);
  const [busy, setBusy] = useState(false);
  const gaps = result?.coverage.gaps ?? [];
  const prep = result?.resume.prep ?? [];

  async function download() {
    if (!result) return;
    setBusy(true);
    try { const out = await downloadPdf(result.resume, result.company); toast(out.fitsOnePage ? "PDF downloaded." : "Downloaded, but it runs past one page."); }
    catch (e) { toast(e instanceof Error ? e.message : "Could not build the PDF."); }
    setBusy(false);
  }

  return (
    <article className={`jobcard rise${status === "todo" ? "" : " done"}`} style={{ "--i": index } as React.CSSProperties}>
      <div className="jc-head">
        <Monogram name={job.company} />
        <div className="jc-title">
          <h3>{job.company} {job.is_new && <Pill tone="new">New</Pill>}</h3>
          <button type="button" className="jc-role" onClick={onOpen}>{job.title}</button>
          <div className="jc-meta">{job.location}{job.first_seen ? ` · added ${day(job.first_seen)}` : ""}{result ? ` · tailored ${day(result.at)}` : ""}</div>
        </div>
        <select className={`jc-status ${status}`} aria-label={`Status of ${job.title} at ${job.company}`} value={status} onChange={(e) => setStatus(job.id, e.target.value as Status)}>
          <option value="todo">{result ? "Ready to apply" : "To apply"}</option>
          <option value="applied">{applied ? `Applied ${applied}` : "Applied"}</option>
          <option value="interview">Interviewing</option>
          <option value="rejected">Rejected</option>
          <option value="skip">Not interested</option>
        </select>
      </div>

      <Experience job={job} />

      {result && <>
        <div className="jc-match"><b>{result.coverage.score}% match</b><span className="meter" aria-hidden="true"><i style={{ width: `${result.coverage.score}%` }} /></span>
          {result.algo < ALGO_VERSION && <span className="jc-meta">Written by an older version</span>}</div>
        {gaps.length > 0 && <div className="tags jc-gaps"><span className="jc-meta">Gaps</span>{gaps.slice(0, GAPS_SHOWN).map((g) => <span key={g} className="tag gap">{g}</span>)}{gaps.length > GAPS_SHOWN && <span className="tag">+{gaps.length - GAPS_SHOWN} more</span>}</div>}
      </>}

      <div className="actions jc-actions">
        {result
          ? <><button className="btn primary" onClick={download} disabled={busy}>{busy ? "Building..." : "Download resume"}</button><button className="btn" onClick={onOpen}>Preview</button></>
          : <><button className="btn primary" onClick={onTailor}>Tailor resume</button><button className="btn" onClick={onOpen}>Details</button></>}
        <a className="btn" href={job.url} target="_blank" rel="noopener noreferrer">Apply <ExternalLink size={14} strokeWidth={1.7} aria-hidden="true" /></a>
        {result && <>
          <button className="btn quiet" onClick={onTailor}>Re-tailor</button>
          <button className="btn quiet" onClick={() => { if (window.confirm("Delete this tailored resume?")) deleteResult(job.id); }}>Delete resume</button>
        </>}
      </div>

      <details className="jc-notes">
        <summary>{prep.length ? `Interview prep (${prep.length}) and notes` : "Notes"}</summary>
        {prep.length > 0 && <ul className="list">{prep.map((p, i) => <li key={i}>{p}</li>)}</ul>}
        <textarea className="field" rows={3} aria-label="Notes" placeholder="Referral, recruiter, next step..." value={track?.note ?? ""} onChange={(e) => trackStore.set((p) => ({ ...p, [job.id]: { ...p[job.id], note: e.target.value } }))} />
      </details>
    </article>
  );
}
