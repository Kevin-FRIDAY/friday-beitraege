// Universal Visual Intelligence – verbindet erkannte Themen mit vorhandenen FRIDAY-Fenstern.
// Absichtlich keine neuen DOM-Elemente, Styles, Farben oder Layouts.
(() => {
  "use strict";
  let letzterAuftrag = "";
  window.addEventListener("friday-visual-plan", (event) => {
    const plan = event.detail;
    if (!plan || !Array.isArray(plan.erkannt) || !plan.erkannt.length) return;
    if (plan.auftrag && plan.auftrag === letzterAuftrag) return;
    letzterAuftrag = plan.auftrag || "";
    const profil = plan.primaer;
    // Nur bereits vorhandene Fenster öffnen; die fachlichen Chat-Aktionen bleiben maßgeblich.
    try {
      if (profil === "welt") {
        if (!plan.actions?.some((a) => ["weltgeschehen", "welttour"].includes(a)) && !window.FridayLage?.offen?.()) window.FridayLage?.open?.({ stumm: true });
      } else if (profil === "finanzen") {
        if (!plan.actions?.some((a) => typeof a === "string" && a.startsWith("markt"))) window.FridayMarkt?.open?.();
      } else if (profil === "werkstatt") {
        if (!plan.actions?.some((a) => ["werkstatt", "engine3d"].includes(a))) window.FridayWerkstatt?.open?.();
      } else if (profil === "smart-home-apps") {
        window.FridayApps?.open?.();
      } else if (profil === "ueberwachung") {
        const text = String(plan.auftrag || "").toLocaleLowerCase("de-DE");
        const ausdruecklich = /eigene kamera|meine kamera|überwachung öffnen|ueberwachung öffnen|öffne die überwachung|öffne überwachung|öffne meine kamera/.test(text);
        if (ausdruecklich) window.FridayWache?.open?.();
      }
    } catch (error) {
      console.warn("FRIDAY Visual Intelligence – Fenster konnte nicht geöffnet werden:", error?.message || error);
    }
  });
  window.FridayVisualIntelligence = {
    status() { return { bereit: true, letzterAuftrag }; },
  };
})();
