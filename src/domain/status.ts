/** Where a listed role stands for the person looking at it. */
export type Status = "todo" | "applied" | "interview" | "rejected" | "skip";
export interface Track { status?: "interview" | "rejected" | "skip" | undefined; note?: string | undefined }

export function statusOf(applied: string | undefined, track: Track | undefined): Status {
  if (track?.status) return track.status;
  return applied ? "applied" : "todo";
}
/** The "Applied" tab holds everything already sent, whatever happened next. */
export const wasSent = (s: Status) => s === "applied" || s === "interview" || s === "rejected";
