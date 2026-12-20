import { useCallback, useEffect, useState } from "react";
import type { JobsFeed, Tracked } from "@/domain/schemas";
import { fetchFeed, fetchPool, fetchTracked } from "@/services/jobs/jobsApi";

interface JobsState { feed: JobsFeed | null; pool: JobsFeed | null; tracked: Tracked["tracked"]; error: string | null; loading: boolean }

export function useJobs(wantPool = false) {
  const [s, setS] = useState<JobsState>({ feed: null, pool: null, tracked: [], error: null, loading: true });
  const load = useCallback(async (fresh = false) => {
    setS((p) => ({ ...p, loading: true, error: null }));
    try {
      const [feed, tracked, pool] = await Promise.all([
        fetchFeed(fresh), fetchTracked(fresh).catch(() => ({ tracked: [] as Tracked["tracked"] })),
        // The pool is large, so it is only fetched once there is a search to run. A failure leaves the curated feed working.
        wantPool ? fetchPool(fresh).catch(() => null) : Promise.resolve(null),
      ]);
      setS({ feed, pool, tracked: tracked.tracked, error: null, loading: false });
    } catch (e) { setS((p) => ({ ...p, loading: false, error: e instanceof Error ? e.message : "Could not load openings." })); }
  }, [wantPool]);
  useEffect(() => { void load(false); }, [load]);
  return { ...s, refresh: () => load(true) };
}
