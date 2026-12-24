import { useEffect, useMemo, useRef, useState } from "react";
import { TraceLoader } from "@/ui/brand/TraceIntro";
import { Outlet, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import type { Job } from "@/domain/schemas";
import { useJobs } from "@/ui/hooks/useJobs";
import { useStore } from "@/state/createStore";
import { apiKeys, appliedStore, profileStore, resultsStore, settingsStore, trackStore } from "@/state/stores";
import { statusOf, wasSent } from "@/domain/status";
import { JobCard } from "@/ui/openings/JobCard";
import { requestRun } from "@/ui/openings/runRequest";
import { mergeOpenings, searchActive } from "@/domain/search";
import { DEFAULT_SEARCH } from "@/domain/starter";
import { canTailor, outdatedJobs, pendingJobs, tailorBatch } from "@/services/batchTailor";
import { Segmented } from "@/ui/components/Segmented";
import { Chevron, Empty, LargeTitle, Monogram } from "@/ui/components/primitives";
import { toast } from "@/ui/components/Toast";

type Tab = "open" | "new" | "applied" | "hidden";
const PAGE = 30;
export interface OpeningsContext { jobs: Job[]; loading: boolean }

export function OpeningsPage() {
  const nav = useNavigate();
  const profile = useStore(profileStore);
  const search = searchActive(profile.search) ? profile.search : DEFAULT_SEARCH;
  const searching = true;
  const { feed, pool, tracked, error, loading, refresh } = useJobs(searching);
  const applied = useStore(appliedStore);
  const results = useStore(resultsStore);
  const tracks = useStore(trackStore);
  const [tab, setTab] = useState<Tab>("open");
  const [q, setQ] = useState("");
  const [company, setCompany] = useState("");
  const [batch, setBatch] = useState<{ done: number; total: number } | null>(null);

  const jobs = useMemo(() => mergeOpenings(feed?.jobs ?? [], pool?.jobs ?? [], search), [feed, pool, search]);
  const [shown, setShown] = useState(PAGE);
  const companies = useMemo(() => [...new Set(jobs.map((j) => j.company))].sort(), [jobs]);
  const status = (j: Job) => statusOf(applied[j.id], tracks[j.id]);
  const hidden = jobs.filter((j) => status(j) === "skip").length;
  const list = jobs.filter((j) => {
    if (company && j.company !== company) return false;
    if (q && !`${j.title} ${j.company}`.toLowerCase().includes(q.toLowerCase())) return false;
    const s = status(j);
    return tab === "applied" ? wasSent(s) : tab === "hidden" ? s === "skip" : s === "todo" && (tab !== "new" || j.is_new);
  });
  const skipped = (pool?.errors ?? feed?.errors ?? []).map((e) => e.split(":")[0]!.trim()).filter(Boolean);
  const tailoredCount = Object.keys(results).filter((k) => !k.startsWith("ext:")).length;
  const gen = feed ? new Date(feed.generated_at) : null;

  const todo = pendingJobs(jobs);
  const stale = outdatedJobs(jobs);
  const settings = useStore(settingsStore);
  async function runBatch(manual: boolean, redo = false) {
    if (manual && !canTailor()) return toast(apiKeys().length === 0 ? "Add your Gemini key first." : "Fill in your profile first.");
    if (redo && !window.confirm(`Re-tailor ${Math.min(stale.length, 12)} of ${stale.length} older resumes with the latest version? This uses your Gemini quota. Applied roles are left alone.`)) return;
    const out = await tailorBatch(jobs, (done, total) => setBatch(done < total ? { done, total } : null), 12, redo);
    setBatch(null);
    if (out.error) toast(out.error);
    else if (manual && out.done) toast(redo ? `Updated ${out.done}.${stale.length - out.done > 0 ? " Press again for the rest." : ""}` : "Resumes are ready. Open a role to download.");
  }
  const autoKey = useRef("");
  useEffect(() => {
    if (!settings.autoTailor || jobs.length === 0 || !feed || autoKey.current === feed.generated_at) return;
    autoKey.current = feed.generated_at;
    void runBatch(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per feed load
  }, [feed, settings.autoTailor, settings.keys]);

  const rank = (j: Job) => (j.is_new ? 0 : 2) + (j.min_years != null ? 0 : 1);
  const visible = [...list].sort((a, b) => rank(a) - rank(b) || a.company.localeCompare(b.company)).slice(0, shown);
  const open = (j: Job, run = false) => { if (run) requestRun(j.id); nav(`/openings/${encodeURIComponent(j.id)}`); };

  return (
    <>
      <LargeTitle title="Openings">{searching
        ? <>Roles across every scanned company that match <b>{search.keywords.split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean).slice(0, 4).join(", ")}</b>. <Link to="/profile">Change search</Link></>
        : <>Entry-level SDE roles from company career APIs, refreshed every morning. Open one to tailor a resume and download it. <Link to="/profile">Search other roles</Link></>}</LargeTitle>
      {searching && !loading && !pool && <div className="note">The wider search could not load, so this is the curated list only. Press Refresh to try again.</div>}
      <div className="stats">
        {[[jobs.length, "matching roles"], [jobs.filter((j) => j.is_new).length, "new today"], [Object.keys(applied).length, "applied"], [tailoredCount, "tailored"]].map(([n, l]) => <div className="stat" key={l}><b>{loading && !feed ? "–" : n}</b><span>{l}</span></div>)}
        {gen && <div className="stat"><b style={{ fontSize: 16, paddingTop: 6 }}>{gen.toLocaleDateString(undefined, { day: "numeric", month: "short" })}</b><span>last refresh, {gen.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span></div>}
      </div>
      <div className="tools">
        <input className="field" type="search" placeholder="Search role or company" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" aria-label="Company" style={{ flex: "none", width: "auto" }} value={company} onChange={(e) => setCompany(e.target.value)}>
          <option value="">All companies</option>{companies.map((c) => <option key={c}>{c}</option>)}
        </select>
        <Segmented<Tab> label="Show" value={tab} onChange={setTab} options={[{ value: "open", label: "To apply" }, { value: "new", label: "New" }, { value: "applied", label: "Applied" }, ...(hidden || tab === "hidden" ? [{ value: "hidden" as const, label: "Hidden" }] : [])]} />
        <button className="btn sm" onClick={() => refresh().then(() => toast("Up to date."))}>Refresh</button>
        {stale.length > 0 && <button className="btn sm" disabled={!!batch} onClick={() => runBatch(true, true)} title="These resumes were written by an older version of trace">{batch ? `Updating ${batch.done + 1} of ${batch.total}` : `Update ${stale.length} older ${stale.length === 1 ? "resume" : "resumes"}`}</button>}
        {todo.length > 0 && <button className="btn sm primary" disabled={!!batch} onClick={() => runBatch(true)}>{batch ? `Tailoring ${batch.done + 1} of ${batch.total}` : `Tailor ${Math.min(todo.length, 12)} new`}</button>}
      </div>

      {error ? <Empty>{error}</Empty>
        : loading && !feed ? <TraceLoader label="Loading openings" />
        : list.length === 0 ? <Empty>{tab === "applied" ? "Nothing marked applied yet." : tab === "hidden" ? "Nothing hidden." : tab === "new" ? "No new postings today." : jobs.length ? "No roles match." : "No open matches right now. Try the Companies tab."}</Empty>
        : <>
            <div className="cards">{visible.map((j, i) => <JobCard key={j.id} index={Math.min(i, 8)} job={j} result={results[j.id]} onOpen={() => open(j)} onTailor={() => open(j, true)} />)}</div>
            {list.length > shown && <div className="actions" style={{ justifyContent: "center", margin: "16px 0" }}><button className="btn" onClick={() => setShown((n) => n + PAGE)}>Show more ({list.length - shown} left)</button></div>}
          </>}

      {skipped.length > 0 && <>
        <h2 className="sec">Not scanned this run</h2>
        <div className="group">{skipped.map((n) => {
          const t = tracked.find((x) => x.name === n);
          return <a key={n} className="item" href={t?.url} target="_blank" rel="noopener noreferrer"><Monogram name={n} /><div><div className="t">{n}</div><div className="m">Rate limited. Open the careers page by hand.</div></div><span className="end"><Chevron /></span></a>;
        })}</div></>}
      <Outlet context={{ jobs, loading } satisfies OpeningsContext} />
    </>
  );
}
