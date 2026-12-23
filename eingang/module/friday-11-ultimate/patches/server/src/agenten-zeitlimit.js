/**
 * Führt eine asynchrone Arbeit mit einem Zeitlimit aus und räumt den Timer
 * in jedem Ausgang (Erfolg, Fehler oder Timeout) zuverlässig auf.
 */
export async function mitZeitlimit(arbeit, ms, meldung = "Zeitlimit überschritten.") {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(arbeit),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(meldung)), ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
