/**
 * Ein Team-Agent zählt nur dann als erfolgreich, wenn der Abruf selbst und
 * die inhaltliche Prüfung des Kontroll-Agenten bestanden wurden.
 * Fehlende Prüfdaten gelten bewusst als nicht bestanden (fail closed).
 */
export function teamBerichtErfolgreich(bericht) {
  return bericht?.ok === true && bericht?.pruefung?.status === "bestanden";
}
