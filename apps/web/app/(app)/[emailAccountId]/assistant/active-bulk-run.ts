// Fork: the running bulk run, kept outside the dialog. The run loop lives on
// after the Assistant page unmounts, but the dialog's own handle did not, so
// after leaving the page and coming back Stop no longer reached the run
// (seen 19.12.2026: Stop clicked, rerun kept processing).

let activeStop: (() => void) | null = null;

/** Remembers how to stop a new run; returns the release for when it ends. */
export function holdBulkRun(stop: () => void): () => void {
  activeStop = stop;
  return () => {
    if (activeStop === stop) activeStop = null;
  };
}

export function hasActiveBulkRun(): boolean {
  return activeStop !== null;
}

/** Stops the run, whichever dialog started it. */
export function stopActiveBulkRun(): void {
  const stop = activeStop;
  activeStop = null;
  stop?.();
}
