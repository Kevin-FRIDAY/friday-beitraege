// Universal Visual Intelligence – verbindet vorhandene FRIDAY-Module ohne UI-/CSS-Eingriffe.
(() => {
  "use strict";
  let letzterAuftrag = "";
  let aktuellerPlan = null;
  let feed = [];
  let feedIndex = -1;
  let timer = null;
  let pauseBis = 0;
  let pauseGrund = "";
  const INTERVALL = 15000;
  const ROOTS = {
    welt: ["#lage", "#land", "#lage-news", "#lage-events", "#lage-vids"],
    finanzen: ["#markt", "#markt-live-quotes", "#markt-live-analysis"],
    werkstatt: ["#werkstatt", "#werkstatt-info", "#werkstatt-modelle"],
    fahrzeuge: ["#fahrzeug", "#fahrzeuge", "#teilebank", "#diagnose"],
    "smart-home-apps": ["#appzentrale", "#zuhause", "#apps"],
  };
  const sichtbar = (el) => Boolean(el && !el.closest(".hidden") && el.getClientRects().length);
  const sauber = (s) => String(s || "").replace(/\\s+/g, " ").trim().slice(0, 300);

  // Liest ausschließlich bereits sichtbare, öffentliche bzw. vom Nutzer geöffnete Inhalte.
  // Kamera-/Wache-Bilder, private Gerätedaten und Formulare werden bewusst nie eingesammelt.
  function sammle(profil) {
    const roots = (ROOTS[profil] || []).flatMap((sel) => [...document.querySelectorAll(sel)]);
    const items = [];
    for (const root of roots) {
      if (!sichtbar(root)) continue;
      for (const el of root.querySelectorAll("a[href], img[src], video[src], [data-title]")) {
        if (el.closest("form, input, textarea, #wache, #kamera, #camera-video, #vision-video")) continue;
        const url = el.href || el.currentSrc || el.src || "";
        if (url && !/^https?:\\/\\//i.test(url)) continue;
        const titel = sauber(el.getAttribute("aria-label") || el.getAttribute("alt") || el.dataset?.title || el.textContent);
        if (!titel && !url) continue;
        items.push({
          id: url || titel,
          titel: titel || "Inhalt ohne Titel",
          url: url || "",
          typ: el.tagName === "IMG" ? "bild" : el.tagName === "VIDEO" ? "video" : "link",
          quelle: "Vorhandenes FRIDAY-Modul",
          abgerufenAm: new Date().toISOString(),
        });
      }
    }
    const seen = new Set();
    return items.filter((item) => {
      const key = item.url || item.titel.toLocaleLowerCase("de-DE");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 60);
  }

  function stopp(grund = "manuell") {
    clearInterval(timer); timer = null; pauseBis = Number.POSITIVE_INFINITY; pauseGrund = grund;
    window.dispatchEvent(new CustomEvent("friday-visual-rotation", { detail: { aktiv: false, grund } }));
  }
  function pausieren(grund = "Interaktion", ms = 30000) {
    pauseBis = Date.now() + ms; pauseGrund = grund;
    window.dispatchEvent(new CustomEvent("friday-visual-rotation", { detail: { aktiv: false, grund, fortsetzenInMs: ms } }));
  }
  function weiter() {
    if (!aktuellerPlan?.rotation?.aktiviert || !feed.length || Date.now() < pauseBis || document.hidden) return;
    feedIndex = (feedIndex + 1) % feed.length;
    window.dispatchEvent(new CustomEvent("friday-visual-item", { detail: {
      plan: aktuellerPlan, item: feed[feedIndex], index: feedIndex, anzahl: feed.length,
    } }));
  }
  function starteRotation() {
    clearInterval(timer);
    const sek = Math.max(5, Math.min(120, Number(aktuellerPlan?.rotation?.wechselSekunden) || 15));
    if (!aktuellerPlan?.rotation?.aktiviert || feed.length < 2) return;
    pauseBis = 0; pauseGrund = "";
    weiter();
    timer = setInterval(weiter, sek * 1000);
    window.dispatchEvent(new CustomEvent("friday-visual-rotation", { detail: { aktiv: true, intervallSekunden: sek, anzahl: feed.length } }));
  }
  function aktualisieren() {
    if (!aktuellerPlan) return [];
    feed = sammle(aktuellerPlan.primaer);
    feedIndex = -1;
    window.dispatchEvent(new CustomEvent("friday-visual-feed", { detail: { plan: aktuellerPlan, items: feed, anzahl: feed.length } }));
    starteRotation();
    return feed;
  }

  // Jede echte Nutzerinteraktion hält die automatische Weiterwahl an.
  ["pointerdown", "keydown", "focusin", "touchstart"].forEach((name) =>
    document.addEventListener(name, () => { if (timer) pausieren(name); }, true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pausieren("Tab nicht sichtbar", 60000);
    else if (aktuellerPlan && Date.now() >= pauseBis) aktualisieren();
  });

  window.addEventListener("friday-visual-plan", (event) => {
    const plan = event.detail;
    if (!plan || !Array.isArray(plan.erkannt) || !plan.erkannt.length) return;
    if (plan.auftrag && plan.auftrag === letzterAuftrag) return;
    letzterAuftrag = plan.auftrag || "";
    aktuellerPlan = plan;
    try {
      if (plan.primaer === "welt") {
        if (!plan.actions?.some((a) => ["weltgeschehen", "welttour"].includes(a)) && !window.FridayLage?.offen?.()) window.FridayLage?.open?.({ stumm: true });
      } else if (plan.primaer === "finanzen") {
        if (!plan.actions?.some((a) => typeof a === "string" && a.startsWith("markt"))) window.FridayMarkt?.open?.();
      } else if (plan.primaer === "werkstatt") {
        if (!plan.actions?.some((a) => ["werkstatt", "engine3d"].includes(a))) window.FridayWerkstatt?.open?.();
      } else if (plan.primaer === "fahrzeuge") {
        // Fahrzeugaufträge bleiben bei den vorhandenen Diagnose-/Fahrzeugaktionen des Gehirns.
        window.dispatchEvent(new CustomEvent("friday-vehicle-context", { detail: { auftrag: plan.auftrag, module: plan.module || [] } }));
      } else if (plan.primaer === "smart-home-apps") {
        window.FridayApps?.open?.();
      } else if (plan.primaer === "ueberwachung") {
        const text = String(plan.auftrag || "").toLocaleLowerCase("de-DE");
        const ausdruecklich = /eigene kamera|meine kamera|überwachung öffnen|ueberwachung öffnen|öffne die überwachung|öffne überwachung|öffne meine kamera/.test(text);
        if (ausdruecklich) window.FridayWache?.open?.();
      }
    } catch (error) {
      console.warn("FRIDAY Visual Intelligence – Fenster konnte nicht geöffnet werden:", error?.message || error);
    }
    // Erst nach dem Öffnen vorhandener Panels einsammeln; verzögert, damit deren Daten laden können.
    window.setTimeout(aktualisieren, 1200);
  });

  window.FridayVisualIntelligence = {
    status() { return { bereit: true, letzterAuftrag, anzahlInhalte: feed.length, rotationAktiv: Boolean(timer), pauseGrund }; },
    aktualisieren,
    pausieren,
    fortsetzen() { if (aktuellerPlan) { pauseBis = 0; aktualisieren(); } },
    stoppen() { stopp(); },
    naechster() { weiter(); },
    vergleiche(items = feed, felder = ["titel", "typ", "quelle"]) {
      return (Array.isArray(items) ? items : []).slice(0, 10).map((item) => {
        const out = {};
        for (const feld of felder) out[feld] = item?.[feld] ?? null;
        return out;
      });
    },
  };
})();
