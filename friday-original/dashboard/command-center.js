/* Friday Command Center · unified navigation shell
 * Keeps existing feature modules and their original handlers intact.
 * No live data is fabricated; this file only reorganizes entry points.
 */
(() => {
  "use strict";
  const menu = document.getElementById("menu-pop");
  if (!menu || document.getElementById("friday-command-center")) return;

  const areaMeta = {
    lage: { title: "Lagezentrum", sub: "Welt, Orte, Überwachung, Recherche und Dokumente", icon: "◎" },
    werkstatt: { title: "Werkstatt", sub: "Ein Projektbereich für digitale und physische Entwicklungen", icon: "◇" },
    markt: { title: "Trading & Markt", sub: "Marktdaten, Analyse, Depot und Handelssteuerung", icon: "▥" },
    settings: { title: "Einstellungen", sub: "Alle Verbindungen, Datenquellen, Modelle und Systemoptionen", icon: "⚙" }
  };

  const route = {
    lage: new Set(["lage-btn","oeffentlich-open","sport-open","archiv-open","logbuch-open","dokwissen-open","wache-open","vision-open","camera-live-btn","look-btn","briefing-btn","mail-btn","routen-open","dwaechter-open"]),
    werkstatt: new Set(["werkstatt-open","webseiten-open","ideen-open","schnitt-open","apps-open","lernen-open"]),
    markt: new Set(["markt-open","handelsbudget-open"]),
    settings: new Set(["settings-btn","dienste-open","alexa-open","konten-open","backups-btn","aktiv-btn","syscheck-btn","update-btn","gehirn-open","call-btn","agents-open","vorschlaege-open","kern-open","glocke-open","cockpit-open","zentrale-open","oekosystem-open","new-chat-btn","apple-open"])
  };

  const rows = [...menu.querySelectorAll(".menu-row")];
  const items = Object.fromEntries(Object.keys(areaMeta).map(k => [k, []]));
  rows.forEach(row => {
    const target = row.dataset.target;
    if (target) {
      const area = Object.keys(route).find(k => route[k].has(target)) || "settings";
      items[area].push({ target, label: row.textContent.trim().replace(/\s+/g," "), icon: row.querySelector("svg")?.outerHTML || "" });
    } else if (row.matches("a[href]")) {
      items.settings.push({ href: row.getAttribute("href"), label: row.textContent.trim(), icon: row.querySelector("svg")?.outerHTML || "" });
    }
    row.hidden = true;
  });
  menu.querySelectorAll(".menu-sep").forEach(x => x.hidden = true);

  const openers = document.createElement("div");
  openers.className = "fc-openers";
  Object.keys(areaMeta).forEach(key => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "fc-open-" + key;
    btn.hidden = true;
    btn.addEventListener("click", () => openArea(key));
    openers.append(btn);
    const entry = document.createElement("button");
    entry.type = "button";
    entry.className = "menu-row fc-menu-entry";
    entry.dataset.target = btn.id;
    entry.innerHTML = '<span class="fc-menu-icon">' + areaMeta[key].icon + '</span><span><b>' + areaMeta[key].title + '</b><small>' + areaMeta[key].sub + '</small></span>';
    menu.append(entry);
  });
  document.body.append(openers);

  const style = document.createElement("style");
  style.textContent = `
    .fc-menu-entry{display:flex!important;align-items:center;gap:12px;padding:13px 14px!important;border:1px solid #ff8a1e35!important;border-radius:12px!important;margin:7px 5px!important;background:linear-gradient(110deg,#ff8a1e16,#15212d)!important}
    .fc-menu-entry small{display:block;color:#9eafbf;font-size:10px;font-weight:400;margin-top:2px;white-space:normal}
    .fc-menu-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:#ff8a1e18;color:#ff9b43;font-size:21px;flex:none}
    #friday-command-center{position:fixed;inset:0;z-index:10050;background:#02060beF;backdrop-filter:blur(16px);display:none;align-items:center;justify-content:center;padding:clamp(8px,2vw,26px);color:#eef4f8}
    #friday-command-center.fc-open{display:flex}
    .fc-window{width:min(1180px,100%);height:min(850px,96dvh);min-height:0;border:1px solid #ff8a1e45;border-radius:20px;background:radial-gradient(ellipse at 80% 0%,#233847 0,transparent 42%),#080e15;box-shadow:0 30px 100px #000b;display:grid;grid-template-columns:230px minmax(0,1fr);overflow:hidden}
    .fc-sidebar{padding:18px 12px;border-right:1px solid #2a3948;background:#080d13;overflow:auto}
    .fc-brand{font:700 19px/1.2 system-ui;letter-spacing:.18em;color:#ff9438;padding:8px 10px 20px}
    .fc-nav{display:grid;gap:7px}
    .fc-tab{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid transparent;border-radius:11px;background:transparent;color:#aebdca;padding:12px;cursor:pointer}
    .fc-tab b{display:block;color:inherit;font-size:13px}.fc-tab small{display:block;font-size:10px;color:#8193a3}
    .fc-tab.active,.fc-tab:hover{background:#ff8a1e14;border-color:#a9552b;color:#fff}
    .fc-main{display:flex;flex-direction:column;min-width:0;min-height:0}
    .fc-head{padding:22px 24px 15px;border-bottom:1px solid #263543;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
    .fc-kicker{font-size:10px;letter-spacing:.18em;color:#ff9a45;text-transform:uppercase}
    .fc-head h2{margin:4px 0;font-size:clamp(23px,3vw,32px)}.fc-head p{margin:0;color:#9aabba;font-size:12px}
    .fc-close{background:#182431;border:1px solid #344655;border-radius:10px;color:white;padding:9px 13px;cursor:pointer}
    .fc-body{padding:18px 22px 26px;overflow:auto;min-height:0}
    .fc-command{display:flex;gap:8px;margin-bottom:16px}
    .fc-command input{flex:1;min-width:0;background:#0b141e;border:1px solid #344655;color:#fff;border-radius:10px;padding:12px}
    .fc-command button,.fc-shortcut{cursor:pointer}
    .fc-command button{border:0;border-radius:10px;background:#ff8a1e;color:#1b1008;font-weight:700;padding:10px 16px}
    .fc-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:16px}
    .fc-stat,.fc-group,.fc-shortcut{border:1px solid #2a3948;background:linear-gradient(145deg,#141f2b,#0d151e);border-radius:13px}
    .fc-stat{padding:13px}.fc-stat b{display:block;font-size:12px}.fc-stat small{color:#91a3b2;font-size:10px}
    .fc-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .fc-group{padding:14px;min-width:0}.fc-group h3{margin:0 0 4px;font-size:14px}.fc-group p{margin:0 0 10px;color:#8fa1b1;font-size:10px}
    .fc-shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    .fc-shortcut{display:flex;align-items:center;gap:8px;text-align:left;color:#e8eff4;padding:9px;min-width:0;font:inherit;font-size:11px}
    .fc-shortcut:hover{border-color:#b35b2d;background:#ff8a1e12}
    .fc-shortcut svg{width:18px;height:18px;stroke:currentColor;fill:none;flex:none;color:#ff9a45}
    .fc-shortcut span{overflow:hidden;text-overflow:ellipsis}
    .fc-foot{margin-top:14px;border-left:3px solid #ff8a1e;background:#ff8a1e10;padding:10px 12px;color:#c3b4a8;font-size:11px}
    .fc-empty{color:#93a5b4;font-size:12px;padding:12px}
    .fc-shortcut[hidden]{display:none}
    @media(max-width:760px){#friday-command-center{padding:0}.fc-window{width:100%;height:100dvh;max-height:none;border-radius:0;grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.fc-sidebar{padding:8px;border-right:0;border-bottom:1px solid #2a3948}.fc-brand{padding:4px 8px 8px;font-size:14px}.fc-nav{display:flex;overflow-x:auto}.fc-tab{white-space:nowrap;padding:9px 11px}.fc-tab small{display:none}.fc-head{padding:14px}.fc-body{padding:12px}.fc-summary{grid-template-columns:1fr 1fr}.fc-groups{grid-template-columns:1fr}.fc-shortcuts{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:380px){.fc-shortcuts{grid-template-columns:1fr}.fc-summary{grid-template-columns:1fr}}
  `;
  document.head.append(style);

  const overlay = document.createElement("section");
  overlay.id = "friday-command-center";
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-modal","true");
  overlay.setAttribute("aria-label","Friday Zentrale");
  overlay.innerHTML = `
    <div class="fc-window">
      <aside class="fc-sidebar">
        <div class="fc-brand">FRIDAY / ZENTRALE</div>
        <nav class="fc-nav" aria-label="Hauptbereiche">
          ${Object.entries(areaMeta).map(([key,v]) => `<button class="fc-tab" type="button" data-area="${key}"><span>${v.icon}</span><span><b>${v.title}</b><small>${v.sub}</small></span></button>`).join("")}
        </nav>
      </aside>
      <div class="fc-main">
        <header class="fc-head"><div><div class="fc-kicker">Unified command interface</div><h2 id="fc-title">Lagezentrum</h2><p id="fc-subtitle"></p></div><button class="fc-close" type="button" id="fc-close">Schließen ✕</button></header>
        <div class="fc-body">
          <form class="fc-command" id="fc-command-form"><input id="fc-command-input" type="search" autocomplete="off" placeholder="Auftrag an Friday …"><button type="submit">Starten</button></form>
          <div class="fc-summary" id="fc-summary"></div>
          <div class="fc-groups" id="fc-groups"></div>
          <div class="fc-foot" id="fc-foot"></div>
        </div>
      </div>
    </div>`;
  document.body.append(overlay);

  const descriptions = {
    lage: [
      ["Welt & Ortslage","Globus, Länder, Regionen, öffentliche Daten und Lagebild."],
      ["Recherche & Dokumente","Dokumenten-Wissen, Archiv, Logbuch und Briefings."],
      ["Überwachung & Sensoren","Eigene Kameras, Vision, Geräte und autorisierte Datenquellen."]
    ],
    werkstatt: [
      ["Entwicklung","3D-Werkstatt, Webseiten, Spiele und App-Projekte."],
      ["Konstruktion","CAD, Fahrzeugstudio, Zerlegelabor und Werkzeuge."],
      ["Planung & Wissen","Ideen, Lernecke und Recherche als Werkstatt-Hilfen."]
    ],
    markt: [
      ["Markt & Analyse","Marktübersicht, Instrumente, Kurse und Marktanalyse."],
      ["Depot & Handel","Brokerkonten, Handelsbudget und Orderfunktionen."]
    ],
    settings: [
      ["Verbindungen & Konten","Dienste, Konten, Alexa und externe Anbindungen."],
      ["System & Kontrolle","Backups, Diagnose, Kontrollraum, Agenten und Freigaben."],
      ["Friday konfigurieren","Einstellungen, Gehirn, Modul-Zentrale und Tool-Ökosystem."]
    ]
  };
  const summaries = {
    lage: [["Karten & Globus","Vorhandene Lage-Module"],["Dokumente","Archiv und Wissen"],["Live-Quellen","Nur nach Verbindung"]],
    werkstatt: [["Ein Werkstattbereich","Mehrere Fachwerkzeuge"],["Projektarten","Digital und physisch"],["Prüfung","Simulation und Review"]],
    markt: [["Echtes Depot","Nur bestätigte Brokerdaten"],["Kurse","Quelle und Zeitstempel"],["Orders","Freigabe und Risikoprüfung"]],
    settings: [["Eine Konfiguration","Gemeinsame Einstellungen"],["Verbindungen","Schlüssel sicher speichern"],["Geräte","Mac und iPhone"]]
  };
  const foot = {
    lage:"Live-Flugzeuge, Schiffe, Satelliten und Kameras erscheinen nur bei aktiver, autorisierter Datenquelle. Historische Bilder benötigen Quelle und Aufnahmedatum.",
    werkstatt:"Alle vorhandenen Bauwerkzeuge bleiben erhalten. Sicherheitskritische Konstruktionen benötigen geprüfte Solver und fachliche Freigabe.",
    markt:"Keine erfundenen Kurse oder Kontostände. Reale Orders bleiben von Brokerverbindung, Nutzerfreigabe und Risikoprüfung abhängig.",
    settings:"API-Schlüssel werden nicht im Frontend oder Repository gespeichert. Änderungen laufen über die vorhandenen Friday-Einstellungen."
  };

  function trigger(target) {
    const el = document.getElementById(target);
    if (el) { close(); el.click(); return; }
    window.Friday?.send?.("Öffne bitte " + target + " in Friday.");
  }
  function openArea(key) {
    if (!areaMeta[key]) key = "lage";
    overlay.classList.add("fc-open");
    document.body.classList.add("fc-visible");
    overlay.querySelectorAll(".fc-tab").forEach(b => b.classList.toggle("active", b.dataset.area === key));
    document.getElementById("fc-title").textContent = areaMeta[key].title;
    document.getElementById("fc-subtitle").textContent = areaMeta[key].sub;
    document.getElementById("fc-command-input").placeholder =
      key === "lage" ? "Ort oder Thema suchen, z. B. World Trade Center …" :
      key === "werkstatt" ? "Bauauftrag, z. B. entwickle eine Turbine …" :
      key === "markt" ? "Marktfrage, z. B. analysiere DAX und Gold …" :
      "Einstellung oder Verbindung suchen …";
    document.getElementById("fc-summary").innerHTML = summaries[key].map(([a,b]) => `<div class="fc-stat"><b>${a}</b><small>${b}</small></div>`).join("");
    const groups = document.getElementById("fc-groups");
    groups.innerHTML = "";
    descriptions[key].forEach(([title,desc], i) => {
      const card = document.createElement("section");
      card.className = "fc-group";
      card.innerHTML = `<h3>${title}</h3><p>${desc}</p><div class="fc-shortcuts" data-shortcut-group="${i}"></div>`;
      groups.append(card);
    });
    const targetGroups = {
      lage: [new Set(["lage-btn","oeffentlich-open","sport-open"]),new Set(["dokwissen-open","archiv-open","logbuch-open","briefing-btn","mail-btn"]),new Set(["wache-open","vision-open","camera-live-btn","look-btn","dwaechter-open","routen-open"])],
      werkstatt: [new Set(["werkstatt-open","webseiten-open","apps-open"]),new Set(["ideen-open","schnitt-open"]),new Set(["lernen-open"])],
      markt: [new Set(["markt-open"]),new Set(["handelsbudget-open","konten-open"])],
      settings: [new Set(["dienste-open","alexa-open","konten-open"]),new Set(["backups-btn","aktiv-btn","syscheck-btn","kern-open","glocke-open","agents-open","vorschlaege-open","cockpit-open"]),new Set(["settings-btn","gehirn-open","zentrale-open","oekosystem-open","update-btn","apple-open","new-chat-btn","call-btn"])]
    };
    items[key].forEach(item => {
      const groupIndex = targetGroups[key].findIndex(set => set.has(item.target));
      const host = groups.querySelector('[data-shortcut-group="' + (groupIndex < 0 ? 0 : groupIndex) + '"]');
      if (!host) return;
      const btn = item.href ? document.createElement("a") : document.createElement("button");
      if (item.href) {
        btn.href = item.href;
        btn.target = "_blank";
        btn.rel = "noopener noreferrer";
      } else {
        btn.type = "button";
        btn.addEventListener("click", () => trigger(item.target));
      }
      btn.className = "fc-shortcut";
      btn.dataset.filterText = item.label.toLowerCase();
      btn.innerHTML = item.icon + "<span></span>";
      btn.querySelector("span").textContent = item.label;
      host.append(btn);
    });
    groups.querySelectorAll(".fc-shortcuts").forEach(host => {
      if (!host.children.length) host.closest(".fc-group").hidden = true;
    });
    document.getElementById("fc-foot").textContent = foot[key];
    document.getElementById("fc-command-input").value = "";
  }
  function close() { overlay.classList.remove("fc-open"); document.body.classList.remove("fc-visible"); }
  overlay.querySelectorAll(".fc-tab").forEach(b => b.addEventListener("click", () => openArea(b.dataset.area)));
  document.getElementById("fc-close").addEventListener("click", close);
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && overlay.classList.contains("fc-open")) close(); });
  document.getElementById("fc-command-form").addEventListener("submit", e => {
    e.preventDefault();
    const text = document.getElementById("fc-command-input").value.trim();
    if (!text) return;
    const active = overlay.querySelector(".fc-tab.active")?.dataset.area || "lage";
    const prefixes = { lage:"Untersuche diesen Ort oder dieses Thema im Lagezentrum: ", werkstatt:"Bearbeite diesen Auftrag in der einzigen Friday-Werkstatt: ", markt:"Analysiere diese Marktfrage mit Quellen, Risiken und aktuellem Datenstand: ", settings:"Hilf mir, diese Friday-Einstellung oder Verbindung zu konfigurieren: " };
    close();
    if (typeof window.Friday?.send === "function") window.Friday.send((prefixes[active] || "") + text);
    else { const input = document.getElementById("text"); if (input) { input.value = (prefixes[active] || "") + text; document.getElementById("chat-form")?.requestSubmit(); } }
  });

  // Preserve all legacy destinations, but expose them through the four central areas.
  window.FridayZentrale = { open: openArea, close, items };
  document.addEventListener("friday-zentrale-open", e => openArea(e.detail?.area || "lage"));
})();