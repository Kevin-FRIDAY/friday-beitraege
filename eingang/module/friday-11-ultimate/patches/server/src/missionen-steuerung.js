/** Stoppt eine Mission nicht fälschlich, solange ein nicht abbrechbarer Schritt läuft. */
export function stoppErlaubt({ busy, id } = {}) {
  return busy !== id;
}

/** Nach einem Schritt darf eine währenddessen pausierte Mission nicht automatisch weiterlaufen. */
export function statusNachLauf({ pausiert = false, vonHand = false } = {}) {
  return pausiert || vonHand ? "pausiert" : "wartet";
}
