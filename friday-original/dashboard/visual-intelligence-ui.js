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
    finanzen: ["#markt", "#markt-live-quotes", "#markt-live-analysis", "#friday-visual-results-finanzen"],
    werkstatt: ["#werkstatt", "#werkstatt-info", "#werkstatt-modelle", "#engine3d", "#e3d-projekt", "#friday-visual-results-werkstatt"],
    fahrzeuge: ["#fahrzeug", "#fahrzeuge", "#teilebank", "#diagnose", "#autostudio", "#as-reihe-inhalt", "#friday-visual-results-fahrzeuge"],
    "smart-home-apps": ["#appzentrale", "#zuhause", "#apps", "#az-raster", "#friday-visual-results-smart-home-apps"],
    // Nur öffentliche Lage-/Ereigniskarten. Wache-/Kamera-Streams bleiben ausdrücklich ausgeschlossen.
    ueberwachung: ["#lage", "#lage-news", "#lage-events", "#lage-images", "#friday-visual-results-ueberwachung"],
  };
  const sichtbar = (el) => Boolean(el && !el.closest(".hidden") && el.getClientRects().length);
  const sauber = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 300);

  // Liest ausschließlich bereits sichtbare, öffentliche bzw. vom Nutzer geöffnete Inhalte.
  // Kamera-/Wache-Bilder, private Gerätedaten und Formulare werden bewusst nie eingesammelt.
  function sammle(profil) {
    const roots = (ROOTS[profil] || []).flatMap((sel) => [...document.querySelectorAll(sel)]);
    const items = [];
    for (const root of roots) {
      if (!sichtbar(root)) continue;
      for (const el of root.querySelectorAll("a[href], img[src], video[src], [data-title], [data-sym], [data-app], .e3d-pkarte, li[data-i]")) {
        if (!sichtbar(el)) continue;
        if (el.closest("form, input, textarea, #wache, #kamera, #camera-video, #vision-video")) continue;
        const url = el.href || el.currentSrc || el.src || "";
        if (url && !/^https?:\/\//i.test(url)) continue;
        const titel = sauber(el.getAttribute("aria-label") || el.getAttribute("alt") || el.dataset?.title || el.dataset?.sym || el.dataset?.app || el.textContent);
        if (!titel && !url) continue;
        items.push({
          id: url || titel,
          titel: titel || "Inhalt ohne Titel",
          url: url || "",
          typ: el.tagName === "IMG" ? "bild" : el.tagName === "VIDEO" ? "video" : el.matches("[data-sym]") ? "markt" : el.matches("[data-app]") ? "app" : el.matches(".e3d-pkarte") ? "3d-projekt" : el.matches("li[data-i]") ? "fahrzeug-modell" : "link",
          schluessel: el.dataset?.sym || el.dataset?.app || el.dataset?.i || "",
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
    if (!aktuellerPlan?.rotation?.aktiviert || feed.length < 2 || pauseBis === Number.POSITIVE_INFINITY) return;
    // Eine laufende Nutzerpause darf durch Aktualisieren oder erneutes Einsammeln
    // niemals stillschweigend aufgehoben werden.
    if (Date.now() < pauseBis) {
      timer = setInterval(weiter, sek * 1000);
      return;
    }
    pauseGrund = "";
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

  // Sichtbarer Renderer: nutzt ausschließlich bereits vorhandene Kacheln/Thumbs.
  // Keine neuen DOM-Flächen, Klassen-Styles oder Autoplay-Aktionen werden erzeugt.
  function zeigeElement(item) {
    if (!item) return;
    const url = item.url;
    if (!url && !item.schluessel && item.typ !== "3d-projekt" && !item.titel) return;
    const kandidaten = [...document.querySelectorAll("img[src], video[src], a[href], [data-title], [data-sym], [data-app], .e3d-pkarte, li[data-i]")];
    const el = kandidaten.find((node) => (url && (node.currentSrc || node.src || node.href || "") === url)
      || (item.schluessel && (node.dataset?.sym === item.schluessel || node.dataset?.app === item.schluessel || (item.typ === "fahrzeug-modell" && node.dataset?.i === item.schluessel)))
      || node.dataset?.title === item.titel
      || (item.typ === "3d-projekt" && sauber(node.textContent) === item.titel));
    if (!el || !el.isConnected) return;
    const marktZeile = el.closest(".mx-zeile[data-sym]");
    if (marktZeile) {
      const liste = marktZeile.parentElement;
      liste?.querySelectorAll(".mx-zeile").forEach((node) => node.setAttribute("aria-current", node === marktZeile ? "true" : "false"));
      // Markt-Chart und Handelsaktionen bleiben vollständig unter Kontrolle des bestehenden Moduls.
      return;
    }
    const appKachel = el.closest(".az-kachel[data-app]");
    if (appKachel) {
      appKachel.parentElement?.querySelectorAll(".az-kachel").forEach((node) => node.setAttribute("aria-current", node === appKachel ? "true" : "false"));
      return;
    }
    const fahrzeugModell = el.closest("#as-reihe-inhalt li[data-i]");
    if (fahrzeugModell) {
      fahrzeugModell.parentElement?.querySelectorAll("li[data-i]").forEach((node) => node.setAttribute("aria-current", node === fahrzeugModell ? "true" : "false"));
      return;
    }
    const projektKarte = el.closest(".e3d-pkarte");
    if (projektKarte) {
      projektKarte.parentElement?.querySelectorAll(".e3d-pkarte").forEach((node) => node.setAttribute("aria-current", node === projektKarte ? "true" : "false"));
      return;
    }
    const bildKachel = el.closest(".lz-ph");
    if (bildKachel) {
      const galerie = bildKachel.parentElement;
      if (galerie) {
        galerie.querySelectorAll(".lz-ph").forEach((node) => node.classList.remove("big"));
        bildKachel.classList.add("big");
      }
      return;
    }
    const videoThumb = el.closest(".lz-thumb");
    if (videoThumb) {
      const gruppe = videoThumb.parentElement;
      gruppe?.querySelectorAll(".lz-thumb").forEach((node) => node.classList.toggle("on", node === videoThumb));
      // Nur Vorschau markieren. Videos/Kameras werden niemals ungefragt gestartet.
      return;
    }
    if (el.matches("[data-title]")) {
      el.parentElement?.querySelectorAll("[data-title]").forEach((node) => node.setAttribute("aria-current", node === el ? "true" : "false"));
      return;
    }
    const link = el.closest("a[href]");
    if (link) {
      document.querySelectorAll('a[aria-current="true"]').forEach((node) => node.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "true");
    }
  }
  window.addEventListener("friday-visual-item", (event) => {
    const item = event.detail?.item;
    if (!item) return;
    zeigeElement(item);
  });
  window.addEventListener("friday-visual-feed", (event) => {
    const items = event.detail?.items || [];
    // Der bestehende Länder-Bilderbereich ist die erste echte Medienfläche.
    // Nur sichtbare Bildkacheln werden als Rotationsziele akzeptiert.
    const fachSelector = {
      finanzen: "#markt-live-quotes",
      werkstatt: "#e3d-projekt",
      "smart-home-apps": "#az-raster",
      fahrzeuge: "#fahrzeug, #fahrzeuge, #teilebank, #diagnose, #autostudio, #as-reihe-inhalt",
    }[event.detail?.plan?.primaer];
    if (fachSelector) {
      const fach = document.querySelector(fachSelector);
      if (fach && sichtbar(fach)) {
        const nodes = [...fach.querySelectorAll("[data-sym], [data-app], .e3d-pkarte, li[data-i], a[href], img[src]")];
        const keys = new Set(nodes.map((node) => node.dataset?.sym || node.dataset?.app || node.dataset?.i || node.href || node.src || sauber(node.textContent)));
        const passende = items.filter((item) => keys.has(item.schluessel || item.url || item.titel));
        if (passende.length) { feed = passende; feedIndex = -1; }
      }
    }
    const galerie = document.querySelector("#lage-images");
    if (galerie && sichtbar(galerie)) {
      const urls = new Set([...galerie.querySelectorAll("img[src]")].map((img) => img.currentSrc || img.src));
      const passende = items.filter((item) => item.typ === "bild" && urls.has(item.url));
      if (passende.length) {
        feed = passende;
        feedIndex = -1;
      }
    }
  });

  // Jede echte Nutzerinteraktion hält die automatische Weiterwahl an.
  ["pointerdown", "keydown", "focusin", "touchstart"].forEach((name) =>
    document.addEventListener(name, () => { if (timer) pausieren(name); }, true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pausieren("Tab nicht sichtbar", 60000);
    else if (aktuellerPlan && Date.now() >= pauseBis) aktualisieren();
  });

  // Read-only Datenpakete für Markt, Werkstatt, Fahrzeuge und Verbindungen abrufen.
  async function sammleProfilDaten(plan) {
    try {
      const token = localStorage.getItem("friday_token");
      if (!token) return;
      const response = await fetch("/api/visual-intelligence/collect-domain", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ prompt: plan.auftrag }),
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!data.erkannt || aktuellerPlan !== plan) return;
      window.dispatchEvent(new CustomEvent("friday-visual-collected", { detail: data }));
    } catch (error) {
      console.warn("FRIDAY Profil-Daten konnten nicht abgerufen werden:", error?.message || error);
    }
  }
  // Datenpakete in vorhandenen Bereichsfenstern anzeigen. Keine neuen CSS-Regeln oder Designänderungen.
  function textKnoten(parent, tag, klasse, text) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    el.textContent = String(text ?? "");
    parent.appendChild(el);
    return el;
  }
  function sichereHttpUrl(value) {
    try { const u = new URL(String(value || ""), window.location.href); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
  }
  function ergebnisZiel(profil) {
    if (profil === "finanzen") return document.querySelector("#markt");
    if (profil === "werkstatt" || profil === "fahrzeuge") return document.querySelector("#werkstatt");
    if (profil === "smart-home-apps") return document.querySelector("#az-status")?.parentElement;
    if (profil === "ueberwachung") return document.querySelector("#lage") || document.querySelector("#wache");
    return null;
  }
  function zeigeProfilErgebnis(event) {
    const data = event.detail || {};
    const profil = data.profil;
    if (!["finanzen", "werkstatt", "fahrzeuge", "smart-home-apps", "ueberwachung"].includes(profil)) return;
    const ziel = ergebnisZiel(profil);
    if (!ziel) return;
    const id = `friday-visual-results-${profil}`;
    let panel = document.getElementById(id);
    if (!panel) {
      panel = document.createElement("section");
      panel.id = id;
      panel.className = "hf-karte";
      panel.setAttribute("aria-live", "polite");
      ziel.appendChild(panel);
    }
    panel.replaceChildren();
    const titel = { finanzen: "FRIDAY · MARKTANALYSE", werkstatt: "FRIDAY · TECHNISCHE RECHERCHE", fahrzeuge: "FRIDAY · FAHRZEUGDATEN", "smart-home-apps": "FRIDAY · VERBINDUNGSSTATUS", ueberwachung: "FRIDAY · ÖFFENTLICHE LAGEINFORMATIONEN" }[profil];
    textKnoten(panel, "h3", "", titel);
    textKnoten(panel, "p", "hf-status", data.status || "Daten abgerufen");
    const d = data.daten || {};
    if (profil === "werkstatt" && d.quellenstatus) {
      for (const [quelle, status] of Object.entries(d.quellenstatus)) textKnoten(panel, "small", "", `Quelle ${quelle}: ${status}`);
    }
    if (profil === "finanzen" && d.symbol) {
      textKnoten(panel, "p", "hf-zeile", `${d.name || d.symbol} · ${d.kurs ?? "–"} ${d.waehrung || ""}`);
      if (d.veraenderung != null) textKnoten(panel, "p", "hf-zeile", `Tagesveränderung: ${Number(d.veraenderung).toLocaleString("de-DE", { maximumFractionDigits: 2 })} %`);
      if (d.trend) textKnoten(panel, "p", "hf-zeile", `Trend: ${typeof d.trend === "string" ? d.trend : JSON.stringify(d.trend)}`);
    }
    if (profil === "fahrzeuge") {
      for (const auto of (d.eigeneFahrzeuge || [])) {
        textKnoten(panel, "h4", "", auto.name || "Fahrzeug");
        for (const [key, label] of [["tuev", "TÜV"], ["oel", "Ölwechsel"], ["inspektion", "Inspektion"], ["reifen", "Reifen"], ["versicherung", "Versicherung"]]) {
          const termin = auto.termine?.[key];
          if (termin?.datum) textKnoten(panel, "p", "hf-zeile", `${label}: ${termin.datum}`);
        }
        if (auto.verbrauch && typeof auto.verbrauch === "object") {
          if (auto.verbrauch.l100 != null) textKnoten(panel, "p", "hf-zeile", `Verbrauch: ${Number(auto.verbrauch.l100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} l/100 km`);
          if (auto.verbrauch.km != null) textKnoten(panel, "small", "", `Berechnungsbasis: ${Number(auto.verbrauch.km).toLocaleString("de-DE")} km`);
          if (auto.verbrauch.euro100 != null) textKnoten(panel, "small", "", `Kosten: ${Number(auto.verbrauch.euro100).toLocaleString("de-DE", { maximumFractionDigits: 2 })} €/100 km`);
        } else if (auto.verbrauch != null) textKnoten(panel, "p", "hf-zeile", `Verbrauch: ${auto.verbrauch}`);
        if (auto.reifenTipp) textKnoten(panel, "p", "hf-zeile", auto.reifenTipp);
      }
      if (!(d.eigeneFahrzeuge || []).length) textKnoten(panel, "p", "hf-status", "Noch keine eigenen Fahrzeugdaten im FRIDAY-Logbuch eingetragen.");
    }
    if (profil === "smart-home-apps") {
      textKnoten(panel, "p", "hf-zeile", `Verbunden: ${d.verbunden ?? 0} von ${d.gesamt ?? 0}`);
      for (const dienst of (d.dienste || [])) textKnoten(panel, "p", "hf-zeile", `${dienst.eingerichtet ? "●" : "○"} ${dienst.name}: ${dienst.text}`);
    }
    if (profil === "ueberwachung") {
      textKnoten(panel, "p", "hf-status", "Nur öffentliche Ereignis- und Geodaten. Private Kamerabilder, Streams und Personenprofile werden nicht erfasst.");
      for (const [key, label] of [["ereignisse", "Öffentliche Ereignisse"], ["beben", "Erdbebenmeldungen"], ["satelliten", "Satelliten-/Lagehinweise"], ["infrastruktur", "Öffentliche Infrastruktur"]]) {
        const count = Number(d.anzahlen?.[key]);
        if (Number.isFinite(count)) textKnoten(panel, "p", "hf-zeile", `${label}: ${count} Datensätze`);
      }
    }
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length) {
      textKnoten(panel, "h4", "", `Quellen und Ergebnisse (${items.length})`);
      for (const item of items.slice(0, 30)) {
        const zeile = document.createElement("div");
        zeile.className = "hf-zeile";
        zeile.dataset.title = String(item.titel || "Ergebnis");
        const bildUrl = sichereHttpUrl(item.bild);
        if (bildUrl) {
          const galerie = document.createElement("div");
          galerie.className = "lage-fotos";
          const bild = document.createElement("img");
          bild.src = bildUrl; bild.alt = item.titel || "Vorschaubild"; bild.loading = "lazy"; bild.referrerPolicy = "no-referrer";
          galerie.appendChild(bild);
          zeile.appendChild(galerie);
        }
        const url = sichereHttpUrl(item.url);
        if (url) {
          const link = document.createElement("a");
          link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
          link.textContent = item.titel || "Quelle öffnen";
          zeile.appendChild(link);
        } else textKnoten(zeile, "b", "", item.titel || "Ergebnis");
        if (item.quelle) textKnoten(zeile, "small", "", `Quelle: ${item.quelle}`);
        if (item.beschreibung) textKnoten(zeile, "p", "", item.beschreibung);
        if (item.lizenz) textKnoten(zeile, "small", "", `Lizenz/Metadaten: ${item.lizenz}`);
        if (item.datum && Number.isFinite(Date.parse(item.datum))) textKnoten(zeile, "small", "", `Veröffentlicht: ${new Date(item.datum).toLocaleDateString("de-DE")}`);
        if (item.metadaten?.anzahlFlaechen != null) textKnoten(zeile, "small", "", `Modellgeometrie: ${Number(item.metadaten.anzahlFlaechen).toLocaleString("de-DE")} Flächen`);
        if (item.metadaten?.urheber) textKnoten(zeile, "small", "", `Modell-Urheber: ${String(item.metadaten.urheber).slice(0, 120)}`);
        if (Array.isArray(item.kennwerte) && item.kennwerte.length) {
          textKnoten(zeile, "b", "", "Erkannte Kennwerte – bitte im Originaldokument prüfen:");
          for (const k of item.kennwerte.slice(0, 12)) {
            const namen = { leistung: "Leistung", drehmoment: "Drehmoment", drehzahl: "Drehzahl", gewicht: "Gewicht/Masse", laenge: "Länge", breite: "Breite", hoehe: "Höhe", durchmesser: "Durchmesser", druck: "Druck", temperatur: "Temperatur", wirkungsgrad: "Wirkungsgrad", spannung: "Spannung", strom: "Strom" };
            textKnoten(zeile, "small", "", `${namen[k.feld] || k.feld}: ${k.wert} ${k.einheit} · ${k.abrufStatus === "quellentext-hinweis-nicht-verifiziert" ? "Hinweis aus Abstract, nicht verifiziert" : "Quellenstatus prüfen"}`);
            if (k.seite) textKnoten(zeile, "small", "", `Dokumentseite: ${k.seite}`);
            if (k.dokument) textKnoten(zeile, "small", "", `Dokument: ${String(k.dokument).slice(0, 160)}`);
            if (k.kontext) textKnoten(zeile, "small", "", `Textbeleg: „${String(k.kontext).slice(0, 200)}“`);
          }
        }
        if (item.abgerufenAm) textKnoten(zeile, "small", "", `Abgerufen: ${new Date(item.abgerufenAm).toLocaleString("de-DE")}`);
        panel.appendChild(zeile);
      }
    } else if (profil === "werkstatt") textKnoten(panel, "p", "hf-status", "Keine passenden Recherchetreffer für diesen Auftrag.");
    if (Array.isArray(data.fehlen) && data.fehlen.length) {
      const namen = { leistung: "Leistung", drehmoment: "Drehmoment", drehzahl: "Drehzahl", gewicht: "Gewicht/Masse", laenge: "Länge", breite: "Breite", hoehe: "Höhe", durchmesser: "Durchmesser", druck: "Druck", temperatur: "Temperatur", wirkungsgrad: "Wirkungsgrad", spannung: "Spannung", strom: "Strom" };
      textKnoten(panel, "small", "", `Im übergebenen Text nicht gefunden (keine Aussage über das Produkt): ${data.fehlen.map((x) => namen[x] || x).join(", ")}`);
    }
    if (data.abgerufenAm) textKnoten(panel, "small", "", `Datenstand: ${new Date(data.abgerufenAm).toLocaleString("de-DE")}`);
    if (data.hinweis) textKnoten(panel, "small", "", data.hinweis);
    window.setTimeout(aktualisieren, 150);
  }
  window.addEventListener("friday-visual-collected", zeigeProfilErgebnis);
  // Länderaufträge direkt in die vorhandene Länder-Detailansicht überführen.
  // Der Server liefert die erkannte Länder-ID; das Lagezentrum rendert die vorhandenen Panels.
  async function zeigeLandAusAuftrag(plan) {
    try {
      const token = localStorage.getItem("friday_token");
      if (!token) return;
      const response = await fetch("/api/visual-intelligence/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ prompt: plan.auftrag, limit: 60 }),
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!data.erkannt || !data.land?.id || aktuellerPlan !== plan) return;
      window.dispatchEvent(new CustomEvent("friday-visual-collected", { detail: data }));
      await window.FridayLage?.showCountry?.(data.land.id, { stumm: true });
      window.setTimeout(aktualisieren, 1200);
    } catch (error) {
      console.warn("FRIDAY Länder-Daten konnten nicht automatisch angezeigt werden:", error?.message || error);
    }
  }
  async function vergleicheAuftrag(plan) {
    const text = String(plan?.auftrag || "");
    if (!/\b(?:vergleich|vergleiche|gegenüberstellung)\b/i.test(text)) return;
    try {
      const token = localStorage.getItem("friday_token");
      if (!token) return;
      const response = await fetch("/api/visual-intelligence/compare-request", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ prompt: text }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.erkannt || aktuellerPlan !== plan) {
        if (response.status >= 400) console.info("FRIDAY Vergleich:", result.error || "Vergleich nicht verfügbar.");
        return;
      }
      window.dispatchEvent(new CustomEvent("friday-visual-compared", { detail: result }));
    } catch (error) {
      console.warn("FRIDAY Vergleich konnte nicht geladen werden:", error?.message || error);
    }
  }
  // Sichtbarer Länder-Vergleich im bestehenden Lagezentrum-Seitenbereich.
  // Verwendet die vorhandene Panel-Klasse; keine CSS- oder Layoutänderungen.
  function zeigeVergleich(event) {
    const data = event.detail || {};
    const fahrzeug = data.typ === "fahrzeugvergleich";
    const ziel = fahrzeug ? document.querySelector("#autostudio, #fahrzeuge, #fahrzeug") : document.querySelector("#lage .lage-side");
    if (!ziel || !["laendervergleich", "fahrzeugvergleich"].includes(data.typ) || !data.vergleich) return;
    document.getElementById("friday-visual-country-comparison")?.remove();
    document.getElementById("friday-visual-vehicle-comparison")?.remove();
    const panel = document.createElement("section");
    panel.id = fahrzeug ? "friday-visual-vehicle-comparison" : "friday-visual-country-comparison";
    panel.className = "panel";
    panel.setAttribute("aria-live", "polite");
    const titel = document.createElement("h2");
    titel.textContent = fahrzeug ? "FRIDAY · FAHRZEUGVERGLEICH" : "FRIDAY · LÄNDERVERGLEICH";
    panel.appendChild(titel);
    const kopf = document.createElement("p");
    kopf.className = "muted";
    kopf.textContent = [data.links?.flagge, data.links?.name, "↔", data.rechts?.flagge, data.rechts?.name].filter(Boolean).join(" ");
    panel.appendChild(kopf);
    const legende = document.createElement("p");
    legende.className = "small-text";
    legende.textContent = fahrzeug ? "Wartungs- und Verbrauchsdaten aus dem eigenen FRIDAY-Logbuch" : "Merkmale im direkten Vergleich";
    panel.appendChild(legende);
    const labels = { hauptstadt: "Hauptstadt", region: "Region", waehrung: "Währung", einwohner: "Einwohner", luft: "Luftqualität", lat: "Breitengrad", lon: "Längengrad", verbrauch_l100km: "Verbrauch (l/100 km)", berechnungsstrecke_km: "Berechnungsstrecke (km)", reifenhinweis: "Reifenhinweis" };
    const format = (value) => {
      if (value === null || value === undefined || value === "") return "Nicht verfügbar";
      if (typeof value === "number") return value.toLocaleString("de-DE");
      if (typeof value === "object") return "Nicht verfügbar";
      return String(value);
    };
    for (const zeile of (data.vergleich.zeilen || [])) {
      const row = document.createElement("div");
      row.className = "";
      const label = document.createElement("h3");
      label.textContent = labels[zeile.feld] || zeile.feld;
      row.appendChild(label);
      const values = document.createElement("p");
      values.textContent = `${data.links?.name || "A"}: ${format(zeile.links)}  |  ${data.rechts?.name || "B"}: ${format(zeile.rechts)}`;
      row.appendChild(values);
      const status = document.createElement("p");
      status.className = "muted small-text";
      status.textContent = zeile.status === "gleich" ? "Gleich" : zeile.status === "unterschiedlich" ? "Unterschiedlich" : "Nicht verfügbar";
      row.appendChild(status);
      panel.appendChild(row);
    }
    const summary = data.vergleich.zusammenfassung || {};
    const footer = document.createElement("p");
    footer.className = "muted small-text";
    footer.textContent = `Vergleichbarkeit: ${summary.vergleichbarkeit ?? 0} % · ${summary.unterschiedlich ?? 0} Unterschiede · ${summary.fehlen ?? 0} fehlende Angaben`;
    panel.appendChild(footer);
    if (data.abgerufenAm) {
      const stamp = document.createElement("small");
      stamp.textContent = `Datenstand: ${new Date(data.abgerufenAm).toLocaleString("de-DE")}`;
      panel.appendChild(stamp);
    }
    if (data.hinweis) {
      const note = document.createElement("p");
      note.className = "muted small-text";
      note.textContent = data.hinweis;
      panel.appendChild(note);
    }
    ziel.appendChild(panel);
  }
  window.addEventListener("friday-visual-compared", zeigeVergleich);
  window.addEventListener("friday-visual-plan", (event) => {
    const plan = event.detail;
    if (!plan || !Array.isArray(plan.erkannt) || !plan.erkannt.length) return;
    if (plan.auftrag && plan.auftrag === letzterAuftrag) return;
    letzterAuftrag = plan.auftrag || "";
    aktuellerPlan = plan;
    if (!/\b(?:vergleich|vergleiche|gegenüberstellung)\b/i.test(String(plan.auftrag || ""))) { document.getElementById("friday-visual-country-comparison")?.remove(); document.getElementById("friday-visual-vehicle-comparison")?.remove(); }
    vergleicheAuftrag(plan);
    // Ein neuer Auftrag beginnt eine neue Rotationssitzung; Pausen des vorherigen
    // Auftrags werden nicht in den neuen Themenkontext übernommen.
    pauseBis = 0;
    pauseGrund = "";
    try {
      if (plan.primaer === "welt") {
        if (!window.FridayLage?.offen?.()) window.FridayLage?.open?.({ stumm: true });
        if (!plan.actions?.some((a) => ["weltgeschehen", "welttour"].includes(a))) zeigeLandAusAuftrag(plan);
      } else if (plan.primaer === "finanzen") {
        if (!plan.actions?.some((a) => typeof a === "string" && a.startsWith("markt"))) window.FridayMarkt?.open?.();
        sammleProfilDaten(plan);
      } else if (plan.primaer === "werkstatt") {
        if (!plan.actions?.some((a) => ["werkstatt", "engine3d"].includes(a))) window.FridayWerkstatt?.open?.();
        sammleProfilDaten(plan);
      } else if (plan.primaer === "fahrzeuge") {
        // Das bestehende Werkstattfenster stellt die zusätzlichen Fahrzeugdaten bereit; keine Fahrzeugaktion wird ausgeführt.
        window.FridayWerkstatt?.open?.();
        window.dispatchEvent(new CustomEvent("friday-vehicle-context", { detail: { auftrag: plan.auftrag, module: plan.module || [] } }));
        sammleProfilDaten(plan);
      } else if (plan.primaer === "smart-home-apps") {
        window.FridayApps?.open?.();
        sammleProfilDaten(plan);
      } else if (plan.primaer === "ueberwachung") {
        // Öffentliche Lageinformationen dürfen automatisch geladen werden. Die private Wache/Kamera
        // wird ausschließlich nach ausdrücklichem Öffnungswunsch des Nutzers geöffnet.
        const text = String(plan.auftrag || "").toLocaleLowerCase("de-DE");
        const ausdruecklich = /eigene kamera|meine kamera|überwachung öffnen|ueberwachung öffnen|öffne die überwachung|öffne überwachung|öffne meine kamera/.test(text);
        if (ausdruecklich) window.FridayWache?.open?.();
        sammleProfilDaten(plan);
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
    fortsetzen() { if (aktuellerPlan) { pauseBis = 0; pauseGrund = ""; aktualisieren(); } },
    stoppen() { stopp(); },
    naechster() { weiter(); },
    vergleiche(items = feed, felder = ["titel", "typ", "quelle"]) {
      return (Array.isArray(items) ? items : []).slice(0, 10).map((item) => {
        const out = {};
        for (const feld of felder) out[feld] = item?.[feld] ?? null;
        return out;
      });
    },
    async datenVergleichen(links, rechts, optionen = {}) {
      const token = localStorage.getItem("friday_token");
      if (!token) throw new Error("FRIDAY-Anmeldung fehlt.");
      const response = await fetch("/api/visual-intelligence/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ links, rechts, felder: optionen.felder, einheiten: optionen.einheiten, titelLinks: optionen.titelLinks, titelRechts: optionen.titelRechts }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Vergleich fehlgeschlagen.");
      return result;
    },
    async dokumentTextAuswerten(eingabe = {}) {
      const token = localStorage.getItem("friday_token");
      if (!token) throw new Error("FRIDAY-Anmeldung fehlt.");
      const response = await fetch("/api/visual-intelligence/extract-document", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({
          dokument: eingabe.dokument,
          quelle: eingabe.quelle,
          url: eingabe.url,
          text: eingabe.text,
          seiten: eingabe.seiten,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Dokumentauswertung fehlgeschlagen.");
      window.dispatchEvent(new CustomEvent("friday-visual-collected", { detail: result }));
      return result;
    },
    async dokumentPDFAuswerten(datei) {
      const token = localStorage.getItem("friday_token");
      if (!token) throw new Error("FRIDAY-Anmeldung fehlt.");
      if (typeof datei !== "string" || !datei.trim()) throw new Error("Bitte zuerst ein PDF über FRIDAYs Dateisuche auswählen.");
      const response = await fetch("/api/visual-intelligence/extract-local-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ datei }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Lokale PDF-Auswertung fehlgeschlagen.");
      window.dispatchEvent(new CustomEvent("friday-visual-collected", { detail: result }));
      return result;
    },
    async dokumentPDFSuchenUndAuswerten(suchtext) {
      const token = localStorage.getItem("friday_token");
      if (!token) throw new Error("FRIDAY-Anmeldung fehlt.");
      if (typeof suchtext !== "string" || !suchtext.trim()) throw new Error("Bitte einen PDF-Dateinamen oder Suchbegriff angeben.");
      const response = await fetch("/api/visual-intelligence/extract-local-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ suche: suchtext }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok && response.status !== 409) throw new Error(result.error || "PDF-Suche oder Auswertung fehlgeschlagen.");
      if (response.ok) window.dispatchEvent(new CustomEvent("friday-visual-collected", { detail: result }));
      return result;
    },
  };
})();
