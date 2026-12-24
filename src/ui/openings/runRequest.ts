/** "Tailor" pressed on a card: the job sheet that opens next should run once. Kept out of the URL so a reload never re-runs. */
let wanted: string | null = null;
export const requestRun = (id: string) => { wanted = id; };
export const runWanted = (id: string) => wanted === id;
export const clearRun = () => { wanted = null; };
