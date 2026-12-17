// ==UserScript==
// @name         Fleetport Plus
// @namespace    fleetport-plus
// @version      4.8
// @description  Compactere weergave + vertraging-hulp voor het Fleetport chauffeursportaal. Verstuurt zelf niets.
// @match        https://www.fleetport.eu/myadmin/*
// @updateURL    https://raw.githubusercontent.com/Astro-o7/Fleetport-Plus/main/fleetport-plus.user.js
// @downloadURL  https://raw.githubusercontent.com/Astro-o7/Fleetport-Plus/main/fleetport-plus.user.js
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_setClipboard
// @connect      commons.wikimedia.org
// @connect      en.wikipedia.org
// @connect      nl.wikipedia.org
// @connect      upload.wikimedia.org
// ==/UserScript==

(function () {
  'use strict';

  // ---------- schakelaar: originele site ----------
  if (localStorage.getItem('fpp-off') === '1') {
    const on = document.createElement('button');
    on.type = 'button'; on.textContent = 'FP+ aanzetten';
    on.style.cssText = 'position:fixed;right:8px;top:8px;z-index:100001;background:#fff;color:#c46f00;border:2px solid #f28c00;font:700 13px sans-serif;padding:8px 12px;border-radius:18px;box-shadow:0 2px 8px rgba(0,0,0,.15)';
    on.onclick = () => { localStorage.removeItem('fpp-off'); location.reload(); };
    (document.body || document.documentElement).appendChild(on);
    return;
  }

  // ---------- status-badge (laat zien dat het script draait, en fouten) ----------
  const fppBadge = document.createElement('div');
  fppBadge.style.cssText = 'position:fixed;right:8px;top:8px;z-index:100001;background:#f28c00;color:#fff;font:600 11px sans-serif;padding:3px 8px;border-radius:10px;opacity:.85';
  fppBadge.textContent = 'FP+ 4.8';
  (document.body || document.documentElement).appendChild(fppBadge);
  let fppHadErr = false;
  const DOT = 'position:fixed;right:2px;top:2px;z-index:100001;width:10px;height:10px;padding:10px;background:#f28c00;background-clip:content-box;border-radius:50%;opacity:.7';
  setTimeout(() => { if (!fppHadErr) { fppBadge.textContent = ''; fppBadge.title = 'Fleetport Plus'; fppBadge.style.cssText = DOT; } }, 2500);
  // tik op het stipje: knop "Originele site"; nog een tik = FP+ uit tot je hem weer aanzet
  fppBadge.onclick = () => {
    if (fppHadErr) return;
    if (fppBadge.dataset.open) { localStorage.setItem('fpp-off', '1'); location.reload(); return; }
    fppBadge.dataset.open = '1';
    fppBadge.textContent = 'Originele site tonen';
    fppBadge.style.cssText = 'position:fixed;right:8px;top:8px;z-index:100001;background:#1f2937;color:#fff;font:700 13px sans-serif;padding:10px 14px;border-radius:18px;box-shadow:0 2px 8px rgba(0,0,0,.2)';
    setTimeout(() => { delete fppBadge.dataset.open; fppBadge.textContent = ''; fppBadge.style.cssText = DOT; }, 4000);
  };
  function fppErr(e) {
    fppHadErr = true;
    if (!fppBadge.isConnected) (document.body || document.documentElement).appendChild(fppBadge);
    fppBadge.style.cssText = 'position:fixed;right:8px;top:8px;z-index:100001;color:#fff;font:600 11px sans-serif;padding:3px 8px;border-radius:10px';
    fppBadge.style.background = '#b00020';
    fppBadge.textContent = 'FP+ fout: ' + (e && e.message ? e.message : e);
    fppBadge.onclick = () => alert(e && e.stack ? e.stack : String(e));
    console.error('[Fleetport Plus]', e);
  }
  window.addEventListener('unhandledrejection', (ev) => fppErr(ev.reason));

  // ---------- iconen (lijn-iconen, geen emoji) ----------
  const svgI = (d, extra) => `<svg class="fpp-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}>${d}</svg>`;
  const I = {
    train: svgI('<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 20l-2 2M15 20l2 2M9 16v.01M15 16v.01"/>'),
    car: svgI('<path d="M5 16l1.5-5A2 2 0 0 1 8.4 9.5h7.2a2 2 0 0 1 1.9 1.5L19 16"/><rect x="3" y="16" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="20" r="1.5"/><circle cx="16.5" cy="20" r="1.5"/>'),
    doc: svgI('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
    bolt: svgI('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', 'class="fpp-i fpp-bolt"'),
    pump: svgI('<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10"/><path d="M14 8l3 3v6a1.5 1.5 0 0 0 3 0V9l-3-3"/>', 'class="fpp-i fpp-pump"'),
    camera: svgI('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    check: svgI('<path d="M5 12l5 5L20 7"/>'),
    close: svgI('<path d="M6 6l12 12M18 6L6 18"/>'),
    clock: svgI('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
    plug: svgI('<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>'),
    wash: svgI('<path d="M5 17l1.5-4.5A2 2 0 0 1 8.4 11h7.2a2 2 0 0 1 1.9 1.5L19 17"/><rect x="3" y="17" width="18" height="3" rx="1.5"/><path d="M8 3.5c0 1-1 1.6-1 2.5a1 1 0 0 0 2 0c0-.9-1-1.5-1-2.5zM12 2.5c0 1-1 1.6-1 2.5a1 1 0 0 0 2 0c0-.9-1-1.5-1-2.5zM16 3.5c0 1-1 1.6-1 2.5a1 1 0 0 0 2 0c0-.9-1-1.5-1-2.5z"/>'),
    alert: svgI('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>'),
    ask: svgI('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
    route: svgI('<path d="M3 11l18-8-8 18-2-8z"/>'),
    chev: svgI('<path d="M6 9l6 6 6-6"/>'),
    key: svgI('<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M17 6l3 3M15 8l2 2"/>'),
    flag: svgI('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
    home: svgI('<path d="M3 11l9-7 9 7M5 10v10h14V10"/>'),
    swap: svgI('<path d="M4 7h13l-3-3M20 17H7l3 3"/>'),
  };

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const path = location.pathname;

  // ---------- startpagina overslaan: na inloggen direct naar Mijn Journeys ----------
  if (/^\/myadmin\/?(dashboard\/?)?$/.test(path) && !/skip_start_page|fpp=nieuws/.test(location.search)) {
    location.replace('/myadmin/fleet-driver-pages/journeys');
    return;
  }

  function css(s) {
    const st = document.createElement('style');
    st.textContent = s;
    document.head.appendChild(st);
  }

  // Zoek een element waarvan de eigen tekst exact (of begint met) label is
  function findLabel(label, root = document, all = false) {
    return $$('label, div, span, th, td, dt, strong, p', root)[all ? 'filter' : 'find']((el) => {
      const own = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join(' ')
        .replace(/\s+/g, ' ')
        .replace('*', '')
        .trim();
      return own === label || (own.startsWith(label) && own.length < label.length + 3);
    });
  }

  // Zoek invoervelden horend bij een label (loopt omhoog tot er velden zijn)
  // Velden bij een label. Er kunnen meer labels met dezelfde tekst zijn (bv. een al ingevoerde vertraging
  // boven het formulier); neem het label waarvan de velden het dichtst bij staan.
  function fieldsFor(label) {
    let best = null;
    findLabel(label, document, true).forEach((l) => {
      let el = l;
      for (let i = 0; el && i < 4; i++, el = el.parentElement) {
        const f = $$('input:not([type=hidden]), textarea', el);
        if (f.length) { if (!best || i < best.i) best = { i, f }; break; }
      }
    });
    return best ? best.f : [];
  }

  // Zet een waarde zoals een gebruiker dat zou doen (zelfde events als typen)
  function setValue(input, value) {
    const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    input.focus();
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' }));
    input.blur();
  }

  const toMin = (hhmm) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const toHHMM = (min) => {
    min = ((min % 1440) + 1440) % 1440;
    return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
  };

  // ---------- algemene stijl ----------
  css(`
    :root { --fp: #f28c00; --fp-dark: #c46f00; --fp-bg: #fff7ec; }
    .fpp-card { background:#fff; border:1px solid #e6e6e6; border-left:5px solid var(--fp);
      border-radius:12px; padding:12px 14px; margin:10px 0; box-shadow:0 1px 3px rgba(0,0,0,.06);
      font-size:15px; line-height:1.35; }
    .fpp-card h4 { margin:0 0 6px; font-size:17px; font-weight:700; display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
    .fpp-tag { background:var(--fp); color:#fff; border-radius:6px; padding:1px 8px; font-size:13px; font-weight:600; }
    .fpp-tag.halen { background:#2b7bd8; }
    .fpp-plate { background:#f5c518; border:1px solid #333; border-radius:4px; padding:0 6px; font-family:monospace; font-weight:700; }
    .fpp-row { display:flex; gap:6px; margin:3px 0; }
    .fpp-row b { min-width:78px; color:#666; font-weight:600; }
    .fpp-btns { display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin-top:10px; }
    .fpp-btn { display:block; text-align:center; padding:10px 4px; border-radius:10px; background:var(--fp-bg);
      color:#333 !important; text-decoration:none !important; font-weight:600; font-size:13px; border:1px solid #f3d3a5; }
    .fpp-btn:active { background:#ffe2b8; }
    .fpp-toggle { font-size:13px; color:var(--fp-dark); text-decoration:underline; cursor:pointer; margin:4px 0 12px; display:inline-block; }
    .fpp-hidden { display:none !important; }
    .fpp-warn { color:#b00020; font-weight:600; }
    .fpp-ok { color:#1a7f37; font-weight:600; }
    .fpp-panel input[type=time], .fpp-panel input[type=text], .fpp-panel textarea {
      width:100%; font-size:16px; padding:8px; border:1px solid #ccc; border-radius:8px; box-sizing:border-box; }
    .fpp-chips { display:flex; flex-wrap:wrap; gap:6px; margin:6px 0; }
    .fpp-i { width:1.15em; height:1.15em; vertical-align:-0.2em; flex:none; } .fpp-chip { padding:6px 10px; border-radius:16px; border:1px solid #ddd; background:#fafafa; font-size:13px; cursor:pointer; }
    .fpp-chip.on { background:var(--fp); color:#fff; border-color:var(--fp); }
    .fpp-main { width:100%; padding:12px; margin-top:10px; border:0; border-radius:10px; background:var(--fp);
      color:#fff; font-weight:700; font-size:16px; }
  `);

  // ---------- 1. Mijn Journeys: ritkaarten ----------
  const ICON = {
    doc: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
    werkbon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    route: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
    bericht: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    vertraging: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
  };
  css(`
    .fpp-rit { padding:14px; border-left:0; border-radius:16px; }
    .fpp-head { display:flex; gap:12px; align-items:center; cursor:pointer; }
    .fpp-thumb { width:104px; height:52px; border-radius:10px; background:#f3f3f3; flex:none; display:flex; align-items:center; justify-content:center; overflow:hidden; }
    .fpp-thumb img { width:100%; height:100%; object-fit:cover; } .fpp-thumb svg { width:66px; height:30px; }
    .fpp-head .t1 { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
    .fpp-wb { margin:8px 0; font-size:14px; } .fpp-wb summary { font-weight:700; color:#5b6b7d; padding:6px 0; }
    .fpp-wb b { display:block; margin-top:6px; } .fpp-wb div { display:flex; gap:8px; padding:2px 0; } .fpp-wb span { color:#666; min-width:40%; }
    .fpp-qh { display:inline-flex; align-items:center; justify-content:center; min-width:22px; height:22px; padding:0 6px; border-radius:11px; background:#c62828; color:#fff !important; font-weight:800; font-size:13px; }
    .fpp-head .t2 { font-size:13px; color:#555; margin-top:3px; display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
    .fpp-route { margin:12px 0 4px; position:relative; padding-left:20px; }
    .fpp-route:before { content:''; position:absolute; left:5px; top:9px; bottom:9px; border-left:2px dashed #ddd; }
    .fpp-stop { position:relative; margin:2px 0; }
    .fpp-stop:before { content:''; position:absolute; left:-20px; top:5px; width:8px; height:8px; border-radius:50%; border:2px solid var(--fp); background:#fff; }
    .fpp-stop.end:before { background:var(--fp); }
    .fpp-stop .c { font-weight:700; font-size:16px; } .fpp-stop .a { font-size:12px; color:#777; }
    .fpp-stop .w { float:right; font-size:12px; font-weight:600; background:#fff3e0; color:#a85a00; border-radius:8px; padding:1px 7px; }
    .fpp-mid { font-size:12px; color:#888; margin:4px 0; }
    .fpp-acts { display:flex; gap:6px; margin-top:12px; }
    .fpp-acts a { flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; padding:9px 0 7px; border-radius:12px;
      background:#f7f7f7; color:#333 !important; text-decoration:none !important; font-size:11px; font-weight:600; }
    .fpp-acts a svg { color:var(--fp); } .fpp-acts a:active { background:#ffe8c7; }
    .fpp-acts a { text-align:center; } .fpp-acts a.fpp-hot { flex:1.3; background:var(--fp); color:#fff !important; } .fpp-acts a.fpp-hot svg { color:#fff; }
    .fpp-toast { position:fixed; left:50%; bottom:24px; transform:translateX(-50%); z-index:100002; background:#1f2937; color:#fff; padding:12px 16px; border-radius:14px; font-size:14px; max-width:88vw; box-shadow:0 6px 20px rgba(0,0,0,.25); }
  `);
  // ---------- instructies: wasstraat / opladen / tanken herkennen ----------
  const FLAGS = [
    { k: 'laden', label: 'Opladen', icon: () => I.plug, cls: 'g', re: /\b(op)?laden\b|laadpaal|laadkabel|\bladen tot\b|accu|batterij|lading|\d{2,3}\s?%/i },
    { k: 'was', label: 'Wasstraat', icon: () => I.wash, cls: 'b', re: /wasstraat|wassen|\bwas(beurt|sen)?\b|car ?wash|schoonmaken|reinigen|stofzuigen/i },
    { k: 'tank', label: 'Tanken', icon: () => I.pump, cls: 'o', re: /tank(en|t|beurt)?\b|getankt|vol ?tanken|volle tank|tank vol|brandstof\b|tankpas|benzine bij|diesel bij/i },
  ];
  // Een opdracht telt alleen als die niet ontkend wordt: 'niet tanken zonder overleg', 'geen wasstraat' tellen niet.
  const NEG = /\b(niet|geen|nooit|zonder overleg|alleen (na|in) overleg|na overleg|hoeft niet|niet nodig)\b/i;
  const hits = (f, text) => String(text || '').split(/[.;!?\n]|,|\bmaar\b/i).some((c) => f.re.test(c) && !NEG.test(c));
  const flagsOf = (text) => FLAGS.filter((f) => hits(f, text));
  // opdracht-taken: [naam, icoon, startlabel, klaarlabel]
  const TASKS = {
    laden: ['Laden', () => I.plug, 'Start laden (Fastned)', 'Klaar met laden'],
    tank: ['Tanken', () => I.pump, 'Start tanken', 'Klaar met tanken'],
    was: ['Wasstraat', () => I.wash, 'Start wasstraat', 'Klaar met wassen'],
  };
  const taskKinds = (card) => ['laden', 'tank', 'was'].filter((k) => (card.fppNotes || []).some((n) => hits(FLAGS.find((f) => f.k === k), n.text)));
  const pctOf = (card) => { const m = (card.fppNotes || []).map((n) => /(\d{2,3})\s?(%|procent)/i.exec(n.text)).find(Boolean); return m ? m[1] : ''; };
  css(`
    .fpp-flags { display:flex; gap:6px; flex-wrap:wrap; margin:10px 0 0; }
    .fpp-flag { display:inline-flex; align-items:center; gap:6px; padding:6px 11px; border-radius:12px; font-weight:700; font-size:13px; }
    .fpp-flag .fpp-i { width:18px; height:18px; }
    .fpp-flag.g { background:#e3f6ea; color:#0b7a3e; } .fpp-flag.b { background:#e3effd; color:#1b5fb4; } .fpp-flag.o { background:#fff0dc; color:#a85a00; }
    .fpp-notes { margin-top:8px; }
    .fpp-note.info { background:#f4f6f8; border-color:#e1e5ea; color:#2b3440; } .fpp-note.info .fpp-i { color:#5b6b7d; } .fpp-note.info b { color:#5b6b7d; }
    .fpp-note { display:flex; gap:8px; align-items:flex-start; background:#fff6f5; border:1px solid #f6d3cf; color:#7a1d14; border-radius:10px; padding:8px 10px; font-size:13px; margin-top:6px; }
    .fpp-note .fpp-i { color:#c62828; margin-top:1px; } .fpp-note b { display:block; font-size:11px; text-transform:uppercase; letter-spacing:.03em; color:#a33; }
    .fpp-note mark { background:#ffe08a; color:inherit; padding:0 2px; border-radius:3px; }
  `);
  function markFlags(text) {
    let h = esc(text);
    FLAGS.forEach((f) => { h = h.replace(new RegExp(f.re.source, 'gi'), (m) => `<mark>${m}</mark>`); });
    return h;
  }
  // ---------- route met stops (Fastned / tankstation / wasstraat) ----------
  // Eén routeknop per rit:
  //  - zonder stops: start direct navigatie vanaf je huidige locatie naar het afleveradres
  //  - met laden/tanken/wassen in de instructies: vraag voor Ask Maps gaat naar je klembord en Maps opent
  const navUrl = (to) => 'https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination=' + encodeURIComponent(to);
  function askPrompt(to, ordered) {
    const has = (k) => ordered.includes(k);
    const parts = [];
    if (has('laden')) parts.push('Ik moet opladen bij een Fastned-snellader.');
    if (has('tank') && has('was')) parts.push('Ik moet tanken en door een wasstraat. Is er een tankstation met een wasstraat erbij? Dan wil ik daar allebei in één stop doen. Is dat er niet langs de route, geef dan de beste losse opties: eerst tanken, dan de wasstraat.');
    else if (has('tank')) parts.push('Ik moet tanken. Geef de beste tankstations langs de route.');
    else if (has('was')) parts.push('Ik moet door een wasstraat. Geef de beste wasstraten langs de route.');
    return `Navigeer me van mijn huidige locatie naar ${to}. ${parts.join(' ')} Kies stops zo dicht mogelijk bij de bestemming met zo min mogelijk omrijden en zet ze in de route.`;
  }
  function toast(msg, ms, actionLabel, action) {
    const old = $('.fpp-toast'); if (old) old.remove();
    const t = document.createElement('div'); t.className = 'fpp-toast'; t.innerHTML = msg;
    if (actionLabel) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = actionLabel;
      b.style.cssText = 'margin-left:12px;background:none;border:0;color:#f28c00;font-weight:800;font-size:14px';
      b.onclick = () => { t.remove(); action(); }; t.appendChild(b);
    }
    document.body.appendChild(t); setTimeout(() => t.remove(), ms || 5000);
  }
  // Tijden automatisch vastleggen bij dingen die je toch al doet (wizard openen, Route, Klaar)
  const todayKey = () => { const n = new Date(); return `${String(n.getDate()).padStart(2, '0')}-${String(n.getMonth() + 1).padStart(2, '0')}-${n.getFullYear()}`; };
  function logEvent(tid, type) {
    if (!tid) return;
    const key = 'fpp-ev-' + todayKey(); let ev = {}; try { ev = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
    const k = `${type}:${tid}`;
    // de nieuwste tik telt (opnieuw tikken = tijd bijwerken); een eerder 'Al gedaan' vervalt
    const n = new Date(); ev[k] = n.getHours() * 60 + n.getMinutes(); delete ev['skip-' + k];
    try { localStorage.setItem(key, JSON.stringify(ev)); } catch (e) {}
  }
  function updateRouteAction(card) {
    const a = $('.fpp-act-route', card); if (!a || !card.fppRoute) return;
    const kinds = ['laden', 'tank', 'was'].filter((k) => FLAGS.find((f) => f.k === k && (card.fppNotes || []).some((n) => hits(f, n.text))));
    if (kinds.length) {
      a.classList.add('fpp-hot');
      a.href = 'https://www.google.com/maps/@?api=1&map_action=map';
      a.dataset.prompt = askPrompt(card.fppRoute.to, kinds);
      if (!a.classList.contains('fpp-go')) a.querySelector('span').textContent = 'Route + stops';
    } else {
      a.classList.remove('fpp-hot'); a.href = navUrl(card.fppRoute.to); delete a.dataset.prompt;
      if (!a.classList.contains('fpp-go')) a.querySelector('span').textContent = 'Route';
    }
  }
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest && ev.target.closest('.fpp-act-route');
    if (a && Date.now() - (+a.dataset.fppT || 0) < 800) return; // al afgehandeld door het andere FP+-script
    if (a) a.dataset.fppT = Date.now();
    if (a) { const c = a.closest('.fpp-rit'); if (c) logEvent(c.dataset.tid, 'vPick'); }
    if (!a || !a.dataset.prompt) return;
    const q = a.dataset.prompt;
    try { if (typeof GM_setClipboard !== 'undefined') GM_setClipboard(q, 'text'); else navigator.clipboard.writeText(q); } catch (e) { try { navigator.clipboard.writeText(q); } catch (e2) {} }
    toast(`${I.check} Vraag gekopieerd. Tik in Maps op <b>Ask Maps</b> en plak.`, 6000);
  }, true);

  function renderNotes(card) {
    const notes = card.fppNotes || [];
    const box = $('.fpp-notes-box', card); if (!box) return;
    const hit = {}; notes.forEach((n) => flagsOf(n.text).forEach((f) => { hit[f.k] = f; }));
    const shown = notes.filter((n) => n.always || FLAGS.some((f) => f.re.test(n.text))); // ook 'niet tanken' blijft zichtbaar
    box.innerHTML = `${Object.keys(hit).length ? `<div class="fpp-flags">${FLAGS.filter((f) => hit[f.k]).map((f) => `<span class="fpp-flag ${f.cls}">${f.icon()}${f.label}</span>`).join('')}</div>` : ''}
      ${shown.length ? `<div class="fpp-notes">${shown.map((n) => `<div class="fpp-note ${n.src === 'Fleetdriver-instructie' || flagsOf(n.text).length ? '' : 'info'}">${n.src === 'Fleetdriver-instructie' || flagsOf(n.text).length ? I.alert : I.doc}<div><b>${esc(n.src)}</b>${markFlags(n.text)}</div></div>`).join('')}</div>` : ''}`;

    const mini = $('.fpp-mini', card); if (mini) mini.innerHTML = FLAGS.filter((f) => hit[f.k]).map((f) => f.icon()).join('');
    updateRouteAction(card);
  }
  // tooltip-teksten uit een element halen (Fleetport zet instructies in tooltips)
  // Alleen echte tooltip-/popover-iconen, geen kolomlabels of linktitels
  const TIP_ATTRS = ['data-bs-original-title', 'data-original-title', 'data-bs-content', 'data-content', 'data-bs-title'];
  const NOT_NOTES = /^(kenteken|type|actions|ophaal|aflever|reistijd|open in google maps|transport )/i;
  function tipsIn(el) {
    const out = [];
    $$('*', el).forEach((x) => {
      if (/^(A|TD|TH|TR|TABLE)$/.test(x.tagName)) return;
      const isTip = /tooltip|popover/.test(x.getAttribute('data-bs-toggle') || x.getAttribute('data-toggle') || '') || TIP_ATTRS.some((a) => x.hasAttribute(a));
      const attrs = TIP_ATTRS.concat(isTip && !txt(x).replace(/[\u{E000}-\u{F8FF}\u{F0000}-\u{FFFFD}]/gu, '') ? ['title'] : []);
      attrs.forEach((a) => {
        const v = (x.getAttribute(a) || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (v.length >= 8 && !NOT_NOTES.test(v) && !out.includes(v)) out.push(v);
      });
    });
    return out;
  }

  try {
  if (path.includes('/fleet-driver-pages/journeys') && !path.endsWith('/map')) {
    const COLS = ['Kenteken', 'Type', 'Reistijd (naar ophaallocatie)', 'Ophaallocatie', 'Ophaaltijdvak', 'Reistijd (incl. 2 x 12 min)', 'Afleverlocatie', 'Aflevertijdvak', 'Actions'];
    const rows = $$('table tbody tr').filter((tr) => tr.querySelectorAll('td').length >= 8);
    let incomplete = 0;
    rows.forEach((tr) => {
      const data = {};
      $$('td', tr).forEach((td, i) => {
        // waarde = tekst van de kind-elementen (los label-tekst en ::before-labels vallen weg)
        const kids = Array.from(td.children).map(txt).filter(Boolean).join(' ');
        const own = Array.from(td.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
        const label = td.getAttribute('data-label') || td.getAttribute('data-title') || COLS[i] || own;
        data[label] = { value: (kids || txt(td).replace(own, '')).replace(/[\u{E000}-\u{F8FF}\u{F0000}-\u{FFFFD}]/gu, '').replace(/\s+/g, ' ').trim(), td };
      });
      const get = (k) => (data[k] ? data[k].value : '');
      const links = $$('a', tr).map((a) => a.href);
      const woLink = links.find((h) => /work-orders\/\d+\/show/.test(h));
      const msg = links.find((h) => h.endsWith('/messages'));
      const delay = links.find((h) => h.endsWith('/delays'));
      const docs = links.filter((h) => /\.pdf$/i.test(h));
      const tds = $$('td', tr);
      const notes = [];
      const srcName = (i) => (i === 3 ? 'Ophaallocatie' : i === 6 ? 'Afleverlocatie' : 'Fleetdriver-instructie');
      tds.forEach((td, i) => tipsIn(td).forEach((t) => { if (!notes.some((n) => n.text === t)) notes.push({ src: srcName(i), text: t, always: true }); }));
      const type = get('Type');
      const plate = get('Kenteken').replace(/^NL\s*/, '');
      const split = (s) => { const p = s.split(',').map((x) => x.trim()); return { city: p[p.length - 1] || s, addr: p.slice(0, -2).join(', ') || p[0] || '' }; };
      const from = split(get('Ophaallocatie')), to = split(get('Afleverlocatie'));
      const tw = (s) => s.replace(/[()]/g, '').trim();
      const short = (s) => s.replace(/ uur /, 'u').replace(/ minuut/, 'm').replace(/^0u/, '');

      const card = document.createElement('div');
      card.className = 'fpp-card fpp-rit';
      if (woLink) { card.dataset.wo = woLink.match(/work-orders\/(\d+)/)[1]; card.dataset.href = woLink; }
      card.innerHTML = `
        <div class="fpp-head">
          <div class="fpp-thumb"></div>
          <div style="flex:1;min-width:0">
            <div class="t1"><span class="fpp-plate">${esc(plate)}</span><span class="fpp-tag ${type === 'Halen' ? 'halen' : ''}">${esc(type)}</span><span class="fpp-state"></span></div>
            <div class="t2 fpp-model"></div>
            <div class="t3">${esc(from.city)} → ${esc(to.city)}<span class="fpp-mini"></span></div>
          </div>
          <span class="fpp-chev">${I.chev}</span>
        </div>
        <div class="fpp-body">
        <div class="fpp-route">
          <div class="fpp-stop">${tw(get('Ophaaltijdvak')) ? `<span class="w">${esc(tw(get('Ophaaltijdvak')))}</span>` : ''}<div class="c">${esc(from.city)}</div><div class="a">${esc(from.addr)}</div></div>
          <div class="fpp-mid">${I.car} ${esc(short(get('Reistijd (incl. 2 x 12 min)')))} incl. 2×12 min</div>
          <div class="fpp-stop end">${tw(get('Aflevertijdvak')) ? `<span class="w">${esc(tw(get('Aflevertijdvak')))}</span>` : ''}<div class="c">${esc(to.city)}</div><div class="a">${esc(to.addr)}</div></div>
        </div>
        <div class="fpp-notes-box"></div>
        <div class="fpp-steps"></div>
        <div class="fpp-acts">
          ${woLink ? `<a href="${esc(woLink)}">${ICON.werkbon}Werkbon</a>` : ''}
          ${docs.length ? `<a href="${esc(docs[0])}" target="_blank">${ICON.doc || ICON.werkbon}Instructie</a>` : ''}
          ${msg ? `<a href="${esc(msg)}">${ICON.bericht}Bericht</a>` : ''}
          ${delay ? `<a href="${esc(delay)}">${ICON.vertraging}Vertraging</a>` : ''}
        </div>
        </div>`;
      card.fppNotes = notes;
      card.fppRoute = { from: get('Ophaallocatie'), to: get('Afleverlocatie') };
      card.dataset.type = type;
      const mins = (t) => { const m = /(\d+)\s*uur\s*(\d+)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 0; };
      card.dataset.ov = mins(get('Reistijd (naar ophaallocatie)'));
      card.dataset.drive = mins(get('Reistijd (incl. 2 x 12 min)'));
      card.dataset.window = tw(get('Aflevertijdvak')) || tw(get('Ophaaltijdvak'));
      card.dataset.pwin = tw(get('Ophaaltijdvak')); card.dataset.dwin = tw(get('Aflevertijdvak'));
      if (delay) card.dataset.tid = (delay.match(/transports\/(\d+)/) || [])[1] || '';
      renderNotes(card);
      if (!plate || !get('Ophaallocatie') || !get('Afleverlocatie')) incomplete++;
      tr.closest('table').parentElement.insertBefore(card, tr.closest('table'));
    });
    if (rows.length) {
      const table = rows[0].closest('table');
      // Kon een rit niet goed gelezen worden? Dan de originele tabel laten staan, zodat je nooit info mist
      if (!incomplete) table.classList.add('fpp-hidden');
      const t = document.createElement('span');
      t.className = 'fpp-toggle';
      t.textContent = incomplete ? 'Niet alles kon gelezen worden; originele weergave staat eronder' : 'Originele weergave tonen';
      t.onclick = () => {
        table.classList.toggle('fpp-hidden');
        t.textContent = table.classList.contains('fpp-hidden') ? 'Originele weergave tonen' : 'Originele weergave verbergen';
      };
      table.parentElement.insertBefore(t, table);
    }
  }
  } catch (e) { fppErr(e); }

  // ---------- 0. Herinnering: alleen op de dag zelf (Mijn Journeys van die datum) ----------
  try {
    const dIn = /\/fleet-driver-pages\/journeys\/?$/.test(path) && $$('input').find((i) => /^\d{2}-\d{2}-\d{4}$/.test((i.value || '').trim()));
    const dk = dIn && dIn.value.trim();
    if (dk && localStorage.getItem('fpp-ev-' + dk) && localStorage.getItem('fpp-dqs-' + dk) !== '1') {
      let done = []; try { done = JSON.parse(localStorage.getItem('fpp-done-' + dk) || '[]'); } catch (e) {}
      const n = +localStorage.getItem('fpp-rides-' + dk) || 0;
      if (n && done.length >= n) {
        const b = document.createElement('div'); b.className = 'fpp-remind';
        b.style.cssText = 'background:#c62828;color:#fff !important;font:700 14px sans-serif;padding:10px 14px;text-align:center';
        b.textContent = 'Vertragingen van deze dag nog niet berekend';
        document.body.insertBefore(b, document.body.firstChild);
      }
    }
  } catch (e) { fppErr(e); }

  // ---------- 1d. Datum kiezen: < dag > met grote knoppen ----------
  css(`
    .fpp-datebar { display:flex; gap:6px; align-items:stretch; flex:1 1 auto; min-width:0; }
    .fpp-daterow { display:flex !important; gap:8px; align-items:stretch; width:100%; margin:4px 0 12px; flex-wrap:nowrap !important; }
    .fpp-daterow > * { margin:0 !important; }
    .fpp-full { flex:0 0 100% !important; width:100% !important; box-sizing:border-box; }
    .fpp-datebar button, .fpp-datebar .mid { min-height:52px; border:1px solid #e2e5ea; border-radius:14px; background:#fff; color:#1f2937; }
    .fpp-datebar button { width:46px; flex:none; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:0; }
    .fpp-datebar button small { font-size:11px; color:#a85a00; font-weight:700; }
    .fpp-datebar .mid { flex:1; position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; }
    .fpp-datebar .mid { min-width:0; } .fpp-datebar .mid b { font-size:16px; white-space:nowrap; } .fpp-datebar .mid small { font-size:12px; color:#666; }
    .fpp-datebar .mid input { position:absolute; inset:0; opacity:0; width:100%; height:100%; }
    .fpp-tmr { font-size:14px; } .fpp-tmr > b { font-size:16px; display:block; margin-bottom:4px; } .fpp-tmr a { color:#a85a00; font-weight:700; }
    .fpp-datebar .fpp-i { width:26px; height:26px; }
    .fpp-datebar .today { color:#a85a00; font-weight:700; text-decoration:underline; }
  `);
  try {
  if (path.includes('/fleet-driver-pages/journeys') && !path.endsWith('/map')) {
    // op de telefoon toont Fleetport 'Filters wissen' alleen als icoon: zoek daarom het datumveld zelf
    const di = $$('input').find((i) => /^\d{2}-\d{2}-\d{4}$/.test((i.value || '').trim()));
    const grp = di && di.parentElement, row = grp && grp.parentElement;
    if (row) {
      const fw = $$('a', row).find((a) => /\/fleet-driver-pages\/journeys\/?$/.test(a.getAttribute('href') || ''));
      const p2 = (n) => String(n).padStart(2, '0');
      const ymd = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
      const dv = di.value.trim().split('-');
      const cur = new Date(+dv[2], +dv[1] - 1, +dv[0], 12);
      const plus = (n) => { const d = new Date(cur); d.setDate(d.getDate() + n); return d; };
      const go = (d) => { location.href = location.pathname + '?date=' + ymd(d); };
      const t0 = new Date(); t0.setHours(12, 0, 0, 0);
      const diff = Math.round((new Date(ymd(cur) + 'T12:00') - t0) / 864e5);
      const rel = ['Gisteren', 'Vandaag', 'Morgen'][diff + 1] || '';
      const chev = (deg) => I.chev.replace('<svg', `<svg style="transform:rotate(${deg}deg)"`);
      const bar = document.createElement('div'); bar.className = 'fpp-datebar';
      bar.innerHTML = `<button type="button" data-d="-1" aria-label="Vorige dag">${chev(90)}</button>
        <label class="mid"><b>${esc(cur.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(/^./, (c) => c.toUpperCase()))}</b><small>${rel || `<span class="today">Naar vandaag</span>`}</small><input class="fpp-dinp" type="date" value="${ymd(cur)}"></label>
        <button type="button" data-d="1" aria-label="Volgende dag">${chev(-90)}<small></small></button>`;
      grp.style.display = 'none'; if (fw) fw.style.display = 'none';
      // in dezelfde rij als 'Start werktijd': compact, en die knop blijft in beeld
      row.classList.add('fpp-daterow'); row.insertBefore(bar, row.firstChild);
      const after = (html) => { row.insertAdjacentHTML('afterend', html); const el = row.nextElementSibling; el.classList.add('fpp-full'); return el; };
      bar.fppAfter = after;
      $$('[data-d]', bar).forEach((b) => (b.onclick = () => go(plus(+b.dataset.d))));
      $('input', bar).onchange = (e) => { if (e.target.value) go(new Date(e.target.value + 'T12:00')); };
      const td = $('.today', bar); if (td) td.onclick = (e) => { e.preventDefault(); go(new Date()); };
      // aantal ritten op de volgende dag alvast laten zien
      fetch(location.pathname + '?date=' + ymd(plus(1)), { credentials: 'same-origin' }).then((r) => r.text()).then((h) => {
        const n = new Set((h.match(/work-orders\/\d+\/show/g) || [])).size;
        $('[data-d="1"] small', bar).textContent = n ? n + (n > 1 ? ' ritten' : ' rit') : '';
        if (diff === 0 && new Date().getHours() >= 15) tomorrowCard(h, n, bar, ymd(plus(1)));
      }).catch(() => {});
      if (!$('table tbody tr')) after(`<div style="text-align:center;color:#666;padding:18px;background:#fff;border:1px solid #e2e5ea;border-radius:14px;margin-bottom:12px">Geen ritten op deze dag</div>`);
    }
  }
  } catch (e) { fppErr(e); }

  // Avondcheck: wat staat er morgen klaar
  async function tomorrowCard(h, n, bar, ymdT) {
    if (!n) { bar.fppAfter(`<div class="fpp-card fpp-tmr"><b>Morgen geen ritten</b><a href="?date=${ymdT}">Bekijk morgen</a></div>`); return; }
    const doc = new DOMParser().parseFromString(h, 'text/html');
    const vt = (doc.body.textContent.match(/Vertrektijd:\s*(\d{1,2}:\d{2})/) || [])[1];
    const rows = Array.from(doc.querySelectorAll('table tbody tr')).filter((tr) => tr.querySelectorAll('td').length >= 8);
    const lines = [];
    rows.forEach((tr) => {
      const td = Array.from(tr.querySelectorAll('td')); const plate = txt(td[0].querySelector('a') || td[0]).replace(/^NL\s*/, '').replace(/[^\w-]/g, '');
      const tips = td.map(tipsIn).reduce((a, b) => a.concat(b), []).join(' ');
      const f = flagsOf(tips).map((x) => x.label.toLowerCase());
      if (f.length) lines.push(`${f.join(' + ').replace(/^./, (x) => x.toUpperCase())} bij ${esc(plate)}`);
      const w = (txt(td[7]) || txt(td[4])).match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
      if (w && toMin(w[2]) - toMin(w[1]) <= 180) lines.push(`Krap tijdvak ${w[1]}–${w[2]} bij ${esc(plate)}`);
    });
    let bus = '';
    const ml = doc.querySelector('a[href*="/map"]');
    if (ml) try { const p = parseDayPlan(new DOMParser().parseFromString(await (await fetch(ml.getAttribute('href'), { credentials: 'same-origin' })).text(), 'text/html')); const st = p && p.legs[0] && p.legs[0].steps[0]; if (st) bus = `${st.dep} ${st.line}`; } catch (e) {}
    const prep = +(localStorage.getItem('fpp-prep') || 45);
    const c = bar.fppAfter('<div class="fpp-card fpp-tmr"></div>');
    c.innerHTML = `<b>Morgen · ${n} rit${n > 1 ? 'ten' : ''}${vt ? ` · vertrek ${vt}` : ''}</b>
      ${vt ? `<div>Wekker rond <b>${hhmm(toMin(vt) - prep)}</b> <a href="#" data-prep>(${prep} min voor vertrek)</a></div>` : ''}
      ${bus ? `<div>Eerste OV: ${esc(bus)}</div>` : ''}${lines.map((l) => `<div>${l}</div>`).join('')}
      <a href="?date=${ymdT}">Bekijk morgen</a>`;
    const pp = $('[data-prep]', c); if (pp) pp.onclick = (e) => { e.preventDefault(); const v = prompt('Hoeveel minuten voor vertrek wil je opstaan?', prep); if (v && +v > 0) { localStorage.setItem('fpp-prep', String(+v)); c.remove(); tomorrowCard(h, n, bar, ymdT); } };
  }

  // ---------- 1a. Dagkop + stappen per rit ----------
  // Eén rit tegelijk in beeld, met steeds één duidelijke volgende stap:
  // OV naar ophaaladres → ophalen (intake) → rijden → afleveren (wizard) → klaar (OV naar volgende plek / huis)
  css(`
    .fpp-day { background:#1f2937; color:#fff; border-radius:18px; padding:16px; margin:8px 0 12px; }
    .fpp-day .top { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; }
    .fpp-day .big { font-size:28px; font-weight:800; line-height:1.1; }
    .fpp-day .sub { font-size:13px; color:#c7cdd6; margin-top:4px; }
    .fpp-day a { color:#fff !important; text-decoration:none !important; }
    .fpp-day .chips { display:flex; gap:6px; flex-wrap:wrap; margin-top:12px; }
    .fpp-day .chip { display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,.1); border-radius:10px; padding:8px 11px; font-size:13px; font-weight:600; }
    .fpp-day .chip .fpp-i { color:#f28c00; }
    .fpp-day .now { margin-top:12px; background:rgba(255,255,255,.1); border:1px solid rgba(242,140,0,.6); border-radius:12px; padding:11px 12px; font-weight:700; display:flex; justify-content:space-between; align-items:center; gap:8px; }
    .fpp-day .prog { display:flex; gap:4px; margin-top:12px; } .fpp-day .prog i { flex:1; height:4px; border-radius:2px; background:rgba(255,255,255,.18); } .fpp-day .prog i.d { background:#f28c00; }
    .fpp-rit:not(.fpp-closed) .fpp-head .t3 { display:none; }
    .fpp-head .t3 { font-size:13px; color:#555; margin-top:3px; display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
    .fpp-mini { display:inline-flex; gap:4px; color:#a85a00; } .fpp-mini .fpp-i { width:15px; height:15px; }
    .fpp-chev { color:#9aa0a6; transition:transform .15s; } .fpp-chev .fpp-i { width:20px; height:20px; }
    .fpp-rit.fpp-closed .fpp-body { display:none; } .fpp-rit.fpp-closed .fpp-chev { transform:rotate(-90deg); }
    .fpp-rit.fpp-closed { padding:10px 14px; } .fpp-rit.fpp-closed .fpp-thumb { width:64px; height:36px; } .fpp-rit.fpp-closed .t2 { display:none; }
    .fpp-rit.fpp-now { box-shadow:0 0 0 3px #f28c00; }
    .fpp-rit.fpp-done { opacity:.6; }
    .fpp-state { font-size:11px; font-weight:800; border-radius:6px; padding:1px 7px; }
    .fpp-state.now { background:#f28c00; color:#fff; } .fpp-state.ok { background:#e3f6ea; color:#0b7a3e; }
    .fpp-steps { margin:12px 0 4px; }
    .fpp-step { display:flex; align-items:center; gap:10px; padding:7px 0; color:#9aa0a6; font-size:14px; }
    .fpp-step .dot { width:22px; height:22px; border-radius:50%; border:2px solid #d5d9df; display:flex; align-items:center; justify-content:center; flex:none; }
    .fpp-step .dot .fpp-i { width:14px; height:14px; }
    .fpp-step.done { color:#6b7280; } .fpp-step.done .dot { background:#0b7a3e; border-color:#0b7a3e; color:#fff; }
    .fpp-step .sub { font-size:12px; color:#8a9099; }
    .fpp-step.next { display:block; padding:0; margin:6px 0; }
    .fpp-go { display:flex; align-items:center; gap:10px; width:100%; box-sizing:border-box; padding:14px; border-radius:14px; border:0; background:#f28c00; color:#fff !important; text-decoration:none !important; font-weight:800; font-size:16px; text-align:left; }
    .fpp-go .fpp-i { width:22px; height:22px; flex:none; } .fpp-go small { display:block; font-weight:500; font-size:12px; opacity:.9; margin-top:2px; }
    .fpp-go.fpp-hot { background:#f28c00; }
    .fpp-dock { position:fixed; left:0; right:0; bottom:0; z-index:9000; padding:10px 12px calc(10px + env(safe-area-inset-bottom)); background:rgba(247,247,247,.96); box-shadow:0 -4px 16px rgba(0,0,0,.08); }
    .fpp-dock button { display:flex; align-items:center; gap:12px; width:100%; min-height:60px; padding:10px 16px; border:0; border-radius:16px; background:#f28c00; color:#fff; font-weight:800; font-size:17px; text-align:left; }
    .fpp-dock button .fpp-i { width:24px; height:24px; flex:none; } .fpp-dock small { display:block; font-weight:600; font-size:12px; opacity:.9; }
    .fpp-dock button:active { transform:scale(.98); }
    body.fpp-has-dock { padding-bottom:96px !important; }
    .fpp-step.next .fpp-go { background:#fff; color:#1f2937 !important; border:2px solid #f28c00; padding:12px; font-size:15px; }
    .fpp-step.next .fpp-go .fpp-i { color:#f28c00; }
    .fpp-step { color:#6b7280; min-height:40px; }
    @keyframes fppPulse { 0%{ transform:scale(1); } 45%{ transform:scale(1.3); } 100%{ transform:scale(1); } }
    .fpp-step.done.fresh .dot { animation:fppPulse .28s ease-out 1; }
    @media (prefers-reduced-motion: reduce) { .fpp-step.done.fresh .dot { animation:none; } .fpp-dock button:active { transform:none; } }
    .fpp-warn-row { display:flex; gap:8px; align-items:flex-start; border-radius:10px; padding:9px 11px; font-size:13.5px; font-weight:600; margin-top:8px; }
    .fpp-warn-row .fpp-i { width:18px; height:18px; flex:none; margin-top:1px; }
    .fpp-warn-row.red, .fpp-warn-row.red * { background:#fdecea; color:#9b1c1c !important; } .fpp-warn-row.amber, .fpp-warn-row.amber * { background:#fff4e0; color:#8a4b00 !important; } .fpp-warn-row.info { background:#eef2f6; color:#374151; font-weight:500; }
    .fpp-dl { display:inline-flex; align-items:center; gap:3px; font-size:11px; font-weight:800; border-radius:6px; padding:1px 6px; }
    .fpp-dl .fpp-i { width:12px; height:12px; } .fpp-dl.red, .fpp-dl.red * { background:#c62828; color:#fff !important; } .fpp-dl.amber, .fpp-dl.amber * { background:#ffd8a8; color:#7a3e00 !important; }
    .fpp-stop .w.red { background:#c62828; color:#fff !important; } .fpp-stop .w.amber { background:#ffd8a8; color:#7a3e00 !important; }
    .fpp-dock button.red, .fpp-dock button.red * { background:#c62828; color:#fff !important; }
    .fpp-undo { font-size:12px; color:#8a9099; text-decoration:underline; padding:8px 4px; }
    .fpp-step.done { cursor:pointer; }
    .fpp-skip { display:inline-block; padding:12px 8px; margin:0 0 0 -4px; font-size:12px; color:#8a9099 !important; text-decoration:underline !important; }
    .fpp-ovlist { font-size:12px; color:#555; margin:6px 0 0 4px; line-height:1.5; }
    .fpp-ovlist b { color:#1f2937; }
    .fpp-acts { margin-top:10px; } .fpp-acts a { min-height:48px; box-sizing:border-box; justify-content:center; padding:7px 0 5px; font-size:10.5px; background:#f7f7f7; }
    .fpp-acts a svg { width:18px; height:18px; }
  `);
  const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const transit = (to) => 'https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(to);
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const normAddr = (a) => (a || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  // Dagplanning van de kaartpagina (start/eind-adres, geplande tijden per stop, OV-verbindingen)
  function parseDayPlan(doc) {
    const walker = doc.createTreeWalker(doc.body, 4 /* SHOW_TEXT */);
    const tokens = []; let n;
    while ((n = walker.nextNode())) {
      if (n.parentElement && /SCRIPT|STYLE|NOSCRIPT/.test(n.parentElement.tagName)) continue;
      const t = n.textContent.replace(/[\u{E000}-\u{F8FF}\u{F0000}-\u{FFFFD}]/gu, '').replace(/\s+/g, ' ').trim();
      if (t) tokens.push(t);
    }
    const isAddr = (t) => /,\s*\d{4}\s?[A-Z]{2},\s*\S/.test(t);
    const stops = []; const legs = []; let seg = []; let pendingEta = null;
    const bk = []; let bkDone = false;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      // "Beknopte ritteninformatie": hele regels met [ tijd ] en [ adres ]
      if (/^#\d+ Start om|^Verwachte aankomst om/.test(t)) {
        if (/^#1 /.test(t) && bk.length) bkDone = true;
        const b = /om \[\s*(\d{1,2}:\d{2})\s*\] (?:van|in) \[\s*(.+?)\s*\]/.exec(t);
        if (b && !bkDone) bk.push({ time: b[1], addr: b[2] });
        continue;
      }
      if (isAddr(t)) {
        const own = /(\d{1,2}:\d{2})\s*$/.exec(t);
        const tt = tokens.slice(i + 1, i + 9).find((x) => !isAddr(x) && /(^|\s)\d{1,2}:\d{2}(\s|$|:)/.test(x) && !/\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(x) && !/uiterlijk|aankomst|haltes/i.test(x));
        const time = own ? own[1] : tt ? tt.match(/\d{1,2}:\d{2}/)[0] : '';
        const last = stops[stops.length - 1];
        if (!last || normAddr(last.addr) !== normAddr(t)) {
          if (last) { legs.push({ from: last.addr, to: t, steps: seg }); }
          stops.push({ addr: t, time, eta: pendingEta }); pendingEta = null;
        }
        seg = [];
        continue;
      }
      const m = /^(.+?) naar (.+)$/.exec(t);
      const tm = tokens[i + 1] && /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/.exec(tokens[i + 1]);
      if (m && tm && !/^Rij /.test(t)) {
        const off = (tokens.slice(i + 2, i + 4).find((x) => /^Stap uit bij halte:/.test(x)) || '').replace(/^Stap uit bij halte:\s*/, '');
        seg.push({ line: m[1], dir: m[2], from: tokens[i - 1] || '', dep: tm[1], arr: tm[2], off });
      }
      const eta = /^Geschatte aankomsttijd:\s*(\d{1,2}:\d{2})/.exec(t);
      if (eta) pendingEta = eta[1];
      const dl = /^Vertrek uiterlijk:\s*(\d{1,2}:\d{2})/.exec(t);
      if (dl && stops.length) stops[stops.length - 1].leaveBy = dl[1];
    }
    const bs = []; bk.forEach((b) => { const l = bs[bs.length - 1]; if (!l || normAddr(l.addr) !== normAddr(b.addr)) bs.push({ addr: b.addr, time: b.time, eta: null }); });
    if (bs.length > stops.length) { bs.forEach((x) => { const d = stops.find((y) => normAddr(y.addr) === normAddr(x.addr)); if (d) { x.eta = d.eta; x.leaveBy = d.leaveBy; } }); stops.splice(0, stops.length, ...bs); }
    stops.forEach((x) => { if (!x.time && !x.eta) { const b = bk.find((y) => normAddr(y.addr) === normAddr(x.addr)); if (b) x.time = b.time; } });
    const hasT = new Set(stops.filter((x) => x.time || x.eta).map((x) => normAddr(x.addr)));
    for (let k = stops.length - 2; k > 0; k--) if (!stops[k].time && !stops[k].eta && hasT.has(normAddr(stops[k].addr))) stops.splice(k, 1);
    if (stops.length < 2) return null;
    const timed = stops.filter((x) => x.time || x.eta).length;
    return { stops, legs, start: stops[0], end: stops[stops.length - 1], t: Date.now(), timed: timed >= Math.ceil(stops.length / 2) };
  }
  async function getDayPlan(mapHref, nr) {
    const key = 'fpp-dplan-' + nr;
    let c = null; try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    if (c && c.timed && Date.now() - c.t < 12 * 3600e3) return c;
    try {
      const html = await (await fetch(mapHref, { credentials: 'same-origin' })).text();
      const p = parseDayPlan(new DOMParser().parseFromString(html, 'text/html'));
      if (p && (p.timed || !c)) { try { localStorage.setItem(key, JSON.stringify(p)); } catch (e) {} return p; }
    } catch (e) {}
    return c;
  }
  // Op de kaartpagina zelf: planning altijd opslaan (voor als ophalen op de achtergrond niet lukt)
  try {
    const mm = path.match(/\/journeys\/(\d+)\/map/);
    if (mm) {
      let tries = 0, saved = false;
      const tryParse = () => {
        tries++;
        const p = parseDayPlan(document);
        if (p && (p.timed || tries >= 8)) {
          p.src = 'live';
          try { localStorage.setItem('fpp-dplan-' + mm[1], JSON.stringify(p)); } catch (e) {}
          if (!saved) {
            saved = true;
            const n = p.stops.filter((x) => x.time || x.eta).length;
            if (p.timed) toast(`${I.check} Planning opgeslagen: ${p.stops.length} stops met tijden. Ga terug naar je ritten.`, 6000);
            else toast(`Ik kon maar ${n} van ${p.stops.length} tijden lezen.`, 8000);
          }
          return;
        }
        if (tries < 8) setTimeout(tryParse, 1500);
        else toast('Ik kon de planning op deze pagina niet lezen.', 6000);
      };
      setTimeout(tryParse, 1500);
    }
  } catch (e) { fppErr(e); }

  try {
  if (path.includes('/fleet-driver-pages/journeys') && !path.endsWith('/map')) {
    $$('a[href*="/journeys/"]').filter((a) => /\/journeys\/\d+\/map/.test(a.href)).forEach((mapLink) => {
      let block = mapLink;
      while (block.parentElement && !block.parentElement.querySelector('table')) block = block.parentElement;
      const t = txt(block);
      const vertrek = (t.match(/Vertrektijd:\s*(\d{1,2}:\d{2})/) || [])[1];
      const gm = t.match(/Gepland:\s*(\d+)\s*uur\s*(\d+)/);
      const nr = (t.match(/Journey nummer:\s*(\d+)/) || [])[1] || '';
      if (!vertrek) return;
      const start = toMin(vertrek), plan = gm ? +gm[1] * 60 + +gm[2] : 0;
      const cards = $$('.fpp-rit', block.parentElement);
      if (!cards.length) return;
      const dateInput = $('input:not(.fpp-dinp)', block.parentElement.parentElement) || $('input:not(.fpp-dinp)');
      const today = todayKey();
      const dayKey = (dateInput && dateInput.value && dateInput.value.trim()) || today;
      const isToday = dayKey === today;
      const evKey = 'fpp-ev-' + dayKey, doneKey = 'fpp-done-' + dayKey;
      const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
      const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
      let dayPlan = null;

      // ---- dagkop
      const head = document.createElement('div');
      head.className = 'fpp-day';
      block.parentElement.insertBefore(head, block);
      block.classList.add('fpp-hidden');

      const rides = cards.map((c, i) => ({ c, i, tid: c.dataset.tid, wo: c.dataset.wo, type: c.dataset.type, from: c.fppRoute.from, to: c.fppRoute.to, ov: +c.dataset.ov || 0 }));
      rides.forEach((r, i) => { r.sameSpot = i > 0 && r.ov === 0 && normAddr(rides[i - 1].to) === normAddr(r.from); });
      const city = (a) => (a || '').split(',').pop().trim();

      // ---- stappen per rit
      function stepsFor(r) {
        const ev0 = load(evKey, {}), done = load(doneKey, []);
        const ev = new Proxy(ev0, { get: (o, k) => (o[k] != null ? o[k] : o['skip-' + k]) });
        const next = rides[r.i + 1];
        const homeAddr = (dayPlan && dayPlan.end && dayPlan.end.addr) || localStorage.getItem('fpp-home') || '';
        const steps = [];
        if (!r.sameSpot && r.ov > 0) steps.push({ k: 'ov', label: `OV naar ${city(r.from)}`, icon: I.train, href: transit(r.from), done: ev['oPick:' + r.tid] != null || ev['aPick:' + r.tid] != null, ev: 'oPick' });
        if (r.type === 'Halen') steps.push({ k: 'pick', label: 'Intake-wizard (ophalen)', icon: I.camera, href: r.wo && r.tid ? `/myadmin/work-orders/${r.wo}/wizard/${r.tid}/fleet-driver-intake` : '', blank: false, done: ev['aPick:' + r.tid] != null, ev: 'aPick' });
        else steps.push({ k: 'pick', label: r.sameSpot ? 'Auto overnemen' : 'Auto + sleutel ophalen', sub: 'Werkbon: pincode, stalling, instructies', icon: I.key, href: r.c.dataset.href || '', blank: false, done: ev['aPick:' + r.tid] != null, ev: 'aPick' });
        steps.push({ k: 'drive', label: `Rijden naar ${city(r.to)}`, icon: I.route, route: true, done: ev['vPick:' + r.tid] != null, ev: 'vPick' });
        taskKinds(r.c).forEach((tk) => {
          const T = TASKS[tk], a = ev0['tS-' + tk + ':' + r.tid], b = ev['tE-' + tk + ':' + r.tid];
          steps.push({ k: 't-' + tk, task: tk, icon: T[1](), href: '#', blank: false, done: b != null, ev: 'tE-' + tk,
            label: b != null ? (a != null && typeof b === 'number' ? `${T[0]} ${hhmm(a)}–${hhmm(b)}` : T[0]) : a != null ? T[3] : T[2],
            sub: a != null ? `Gestart ${hhmm(a)} · tik als je klaar bent` : 'Tik bij start en bij klaar · telt als vertraging' });
        });
        steps.push({ k: 'drop', label: 'Aflever-wizard', sub: 'Checks, foto\'s, km-stand, rijbewijs', icon: I.camera, href: r.wo && r.tid ? `/myadmin/work-orders/${r.wo}/wizard/${r.tid}/fleet-driver-delivery` : '', blank: false, done: ev['aDel:' + r.tid] != null, ev: 'aDel' });
        const fin = next && next.sameSpot
          ? { k: 'fin', label: `Klaar · volgende auto (${txt($('.fpp-plate', next.c))}) staat hier`, icon: I.check, href: '#', blank: false }
          : next ? { k: 'fin', label: `Klaar · OV naar ${city(next.from)}`, icon: I.train, href: transit(next.from) }
            : { k: 'fin', label: 'Klaar · OV naar huis', sub: homeAddr ? city(homeAddr) : '', icon: I.home, href: homeAddr ? transit(homeAddr) : '#' };
        fin.done = done.includes(r.i);
        steps.push(fin);
        // een stap telt als gedaan als een latere stap al gedaan is
        for (let k = steps.length - 2; k >= 0; k--) if (steps[k + 1].done) steps[k].done = true;
        return steps;
      }

      function ovDetail(r) {
        if (!dayPlan) return '';
        const leg = dayPlan.legs.find((l) => normAddr(l.to) === normAddr(r.from));
        if (!leg || !leg.steps.length) return '';
        const arrive = (dayPlan.stops.find((s) => normAddr(s.addr) === normAddr(r.from)) || {}).time;
        return `<div class="fpp-ovlist">${leg.steps.map((s) => `<b>${esc(s.dep)}</b> ${esc(s.line)} · ${esc(s.from)} → ${esc(s.off || s.dir)}`).join('<br>')}${arrive ? `<br>Aankomst gepland <b>${esc(arrive)}</b>` : ''}</div>`;
      }

      // Tijdvakken: krappe planning (uit de dagplanning) en live waarschuwingen (vertrek uiterlijk / tijdvak sluit)
      const win = (w) => { const m = /(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/.exec(w || ''); return m ? { a: toMin(m[1]), b: toMin(m[2]), s: m[1], e: m[2] } : null; };
      function planTimesAll() {
        const out = {}; if (!dayPlan) return out;
        let p = 0;
        rides.forEach((r) => {
          const st = dayPlan.stops;
          let fi = -1; for (let k = p; k < st.length; k++) if (normAddr(st[k].addr) === normAddr(r.from)) { fi = k; break; }
          if (fi < 0) return;
          let ti = -1; for (let k = fi + 1; k < st.length; k++) if (normAddr(st[k].addr) === normAddr(r.to)) { ti = k; break; }
          if (ti < 0) return;
          p = ti;
          out[r.i] = { pickArr: toMin(st[fi].eta || st[fi].time), leaveBy: toMin(st[fi].leaveBy || ''), dropArr: toMin(st[ti].eta || st[ti].time) };
        });
        return out;
      }
      // Hoeveel loop je nu voor/achter? Laatste tik vs. planning, of een zelf ingevulde vertraging (nieuwste telt)
      function currentDelay() {
        const pt = planTimesAll(); const ev = load(evKey, {}); let best = null;
        rides.forEach((r) => {
          const p = pt[r.i]; if (!p) return;
          [['aPick:', p.pickArr], ['vPick:', p.leaveBy], ['aDel:', p.dropArr], ['vDel:', p.dropArr != null ? p.dropArr + 12 : null]].forEach(([k, pl]) => {
            const a = ev[k + r.tid];
            if (a != null && pl != null && (!best || a >= best.at)) best = { at: a, min: a - pl, src: 'je laatste tik' };
          });
        });
        const man = load('fpp-dnow-' + dayKey, null);
        if (man && (!best || man.at >= best.at)) best = { at: man.at, min: man.min, src: 'zelf ingevuld' };
        return best;
      }
      const lateBy = () => { const d = currentDelay(); return d && d.min > 0 ? d.min : 0; };

      function timing(r, steps) {
        const w = []; const pt = planTimesAll()[r.i] || {};
        const dw = win(r.c.dataset.dwin), pw = win(r.c.dataset.pwin);
        const done = (k) => (steps.find((x) => x.k === k) || {}).done;
        const n = nowMin();
        // live (alleen vandaag, rit nog bezig)
        if (isToday && !steps.every((x) => x.done) && currentRide() === r) {
          if (!done('drive') && pt.leaveBy != null) {
            // bekende vertraging (ingevuld of uit je tikken) telt mee: dan is het geen alarm meer
            const lb = lateBy(); const adj = pt.leaveBy + lb; const left = adj - n;
            const why = lb ? ` (${hhmm(pt.leaveBy)} + ${lb} min vertraging)` : '';
            if (left < 0) w.push({ lv: 'red', text: `Vertrek uiterlijk ${hhmm(adj)}${why} · ${-left} min te laat`, short: `${-left} min te laat` });
            else if (left <= 15) w.push({ lv: lb ? 'info' : 'amber', text: `Vertrek ${lb ? 'rond' : 'uiterlijk'} ${hhmm(adj)}${why} · nog ${left} min`, short: `vertrek ${hhmm(adj)}` });
            else if (lb) w.push({ lv: 'info', text: `Vertrek rond ${hhmm(adj)}${why}`, short: '' });
          }
          if (done('drive') && !done('drop') && dw) {
            const left = dw.b - n;
            if (left < 0) w.push({ lv: 'red', text: `Aflevertijdvak gesloten om ${dw.e} · bel Fleetport`, short: 'tijdvak voorbij', dwin: 1 });
            else if (left <= 30) w.push({ lv: left <= 15 ? 'red' : 'amber', text: `Aflevertijdvak sluit om ${dw.e} · nog ${left} min`, short: `uiterlijk ${dw.e}`, dwin: 1 });
          }
          if (r.type === 'Halen' && !done('pick') && pw) {
            const left = pw.b - n;
            if (left < 0) w.push({ lv: 'red', text: `Ophaaltijdvak gesloten om ${pw.e} · bel Fleetport`, short: 'ophalen voorbij' });
            else if (left <= 30) w.push({ lv: 'amber', text: `Ophaaltijdvak sluit om ${pw.e} · nog ${left} min`, short: `ophalen ${pw.e}` });
          }
        }
        // planning: weinig speling of te vroeg
        if (!w.length && !steps.every((x) => x.done)) {
          const lb = done('drop') ? 0 : lateBy();
          if (dw && pt.dropArr != null) {
            const arr = pt.dropArr + lb;
            const m = dw.b - arr;
            if (lb >= 5) {
              if (m < 0) w.push({ lv: 'red', text: `Met ${lb} min vertraging kom je rond ${hhmm(arr)} aan, na het tijdvak (uiterlijk ${dw.e}). Bel Fleetport.`, short: `na ${dw.e}`, plan: 1, dwin: 1 });
              else if (m <= 45) w.push({ lv: m <= 15 ? 'red' : 'amber', text: `Met ${lb} min vertraging: aankomst ~${hhmm(arr)}, uiterlijk ${dw.e} (${m} min speling)`, short: `uiterlijk ${dw.e}`, plan: 1, dwin: 1 });
            } else
            if (m < 0) w.push({ lv: 'red', text: `Gepland ná het aflevertijdvak (aankomst ${hhmm(pt.dropArr)}, uiterlijk ${dw.e})`, short: `uiterlijk ${dw.e}`, plan: 1, dwin: 1 });
            else if (m <= 45) w.push({ lv: m <= 15 ? 'red' : 'amber', text: `Krap: aankomst gepland ${hhmm(pt.dropArr)}, uiterlijk ${dw.e} afleveren (${m} min speling)`, short: `uiterlijk ${dw.e}`, plan: 1, dwin: 1 });
            if (pt.dropArr + lb < dw.a) w.push({ lv: 'info', text: `Afleveren pas vanaf ${dw.s} (je bent er gepland om ${hhmm(pt.dropArr)})`, short: '' });
          }
          if (pw && pt.pickArr != null) {
            const m = pw.b - pt.pickArr;
            if (m < 0) w.push({ lv: 'red', text: `Gepland ná het ophaaltijdvak (uiterlijk ${pw.e})`, short: `ophalen ${pw.e}`, plan: 1 });
            else if (m <= 45) w.push({ lv: 'amber', text: `Krap: ophalen uiterlijk ${pw.e} (${m} min speling)`, short: `ophalen ${pw.e}`, plan: 1 });
            if (pt.pickArr < pw.a) w.push({ lv: 'info', text: `Ophalen pas vanaf ${pw.s} (je bent er gepland om ${hhmm(pt.pickArr)})`, short: '' });
          }
        }
        return w;
      }

      function renderSteps(r) {
        const box = $('.fpp-steps', r.c); if (!box) return;
        const steps = stepsFor(r);
        const nextIdx = steps.findIndex((s) => !s.done);
        const seenBefore = r.c.fppSeen;
        box.innerHTML = steps.map((s, k) => {
          if (k === nextIdx) {
            const cls = s.route ? 'fpp-go fpp-act-route' : 'fpp-go';
            const href = s.route ? navUrl(r.to) : s.href;
            return `<div class="fpp-step next" data-k="${s.k}"><a class="${cls}" href="${esc(href || '#')}" ${s.blank === false ? '' : 'target="_blank"'} data-step="${s.k}">${s.icon}<span><span>${esc(s.label)}</span>${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</span></a>
              ${s.k === 'ov' ? ovDetail(r) : ''}${s.k !== 'fin' ? '<a href="#" class="fpp-skip" data-skip="' + s.k + '">Al gedaan</a>' : ''}</div>`;
          }
          const fresh = s.done && !(r.c.fppSeen || {})[s.k] && r.c.fppSeen;
          return `<div class="fpp-step ${s.done ? 'done' : ''} ${fresh ? 'fresh' : ''}" ${s.done ? `data-undo="${s.k}"` : ''}><span class="dot">${s.done ? I.check : ''}</span><span style="flex:1">${esc(s.label)}</span>${s.done ? '<span class="fpp-undo">ongedaan</span>' : ''}</div>`;
        }).join('');
        updateRouteAction(r.c);
        // route-knop: label in stappenlijst houden
        const ra = $('.fpp-act-route', box);
        if (ra) { const sp = $('span > span', ra); if (sp && ra.classList.contains('fpp-hot')) sp.textContent = 'Rijden + stops (Ask Maps)'; else if (sp) sp.textContent = `Rijden naar ${city(r.to)}`; }
        r.c.fppSeen = Object.assign({}, seenBefore || {}); steps.forEach((s) => { if (s.done) r.c.fppSeen[s.k] = 1; });
        const warns = timing(r, steps); r.fppWarns = warns;
        if (warns.length) box.insertAdjacentHTML('afterbegin', warns.map((x) => `<div class="fpp-warn-row ${x.lv}">${x.lv === 'info' ? I.clock : I.alert}<span>${esc(x.text)}</span></div>`).join(''));
        // kop (ook zichtbaar als de rit dicht is) + kleur van het tijdvak in de route
        const top = warns.find((x) => x.lv !== 'info' && x.short);
        const t1 = $('.fpp-head .t1', r.c); let dl = $('.fpp-dl', t1);
        if (top) { if (!dl) { dl = document.createElement('span'); t1.appendChild(dl); } dl.className = 'fpp-dl ' + top.lv; dl.innerHTML = `${I.clock}${esc(top.short)}`; } else if (dl) dl.remove();
        $$('.fpp-stop .w', r.c).forEach((x) => { x.classList.remove('red', 'amber'); });
        const tw0 = $$('.fpp-stop .w', r.c); const dropPill = tw0[tw0.length - 1];
        const dTop = warns.find((x) => x.dwin && x.lv !== 'info');
        if (dTop && dropPill) dropPill.classList.add(dTop.lv);
        $$('[data-step]', box).forEach((a) => a.addEventListener('click', (e) => onStep(r, a.dataset.step, e, steps)));
        $$('[data-skip]', box).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); markStep(r, a.dataset.skip, steps); }));
        $$('[data-undo]', box).forEach((row) => row.addEventListener('click', () => undoStep(r, row.dataset.undo, steps)));
        // status in de kop
        const st = $('.fpp-state', r.c);
        const all = steps.every((s) => s.done);
        r.c.classList.toggle('fpp-done', all);
        if (st) { st.className = 'fpp-state' + (all ? ' ok' : ''); st.textContent = all ? 'KLAAR' : ''; }
      }

      // Stap (en alle latere stappen van deze rit) terugzetten; de tijden ervan vervallen
      function undoStep(r, k, steps) {
        const idx = steps.findIndex((x) => x.k === k); if (idx < 0) return;
        const later = steps.slice(idx);
        if (!confirm(`"${steps[idx].label}"${later.length > 1 ? ' en de stappen daarna' : ''} ongedaan maken?`)) return;
        const ev = load(evKey, {});
        later.forEach((x) => {
          if (x.ev) { delete ev[x.ev + ':' + r.tid]; delete ev['skip-' + x.ev + ':' + r.tid]; }
          if (x.task) delete ev['tS-' + x.task + ':' + r.tid];
          if (x.k === 'fin') { delete ev['vDel:' + r.tid]; save(doneKey, load(doneKey, []).filter((d0) => d0 !== r.i)); }
        });
        save(evKey, ev);
        r.c.fppSeen = {};
        refresh();
        toast(`${I.check} Ongedaan gemaakt`);
      }
      function markStep(r, k, steps) {
        const s = steps.find((x) => x.k === k); if (!s) return;
        if (k === 'fin') {
          const done = load(doneKey, []); if (!done.includes(r.i)) done.push(r.i); save(doneKey, done);
        } else if (s.ev) { const ev = load(evKey, {}); ev['skip-' + s.ev + ':' + r.tid] = 1; save(evKey, ev); }
        // overgeslagen = gedaan, maar zonder tijd (zodat vertragingen niet op een verzonnen tijd rekenen)
        refresh();
      }

      function onStep(r, k, e, steps) {
        const s = steps.find((x) => x.k === k);
        if (k === 'fin') {
          const next = rides[r.i + 1];
          if (!next && (!s.href || s.href === '#')) {
            const h = prompt('Adres voor OV naar huis:', localStorage.getItem('fpp-home') || '');
            if (!h) { e.preventDefault(); return; }
            localStorage.setItem('fpp-home', h.trim()); e.currentTarget.href = transit(h.trim());
          }
          if (next && next.sameSpot) e.preventDefault();
          const done = load(doneKey, []); if (!done.includes(r.i)) done.push(r.i); save(doneKey, done);
          logEvent(r.tid, 'vDel');
          const m = nowMin();
          toast(`${I.check} Rit ${r.i + 1} klaar · vertrek ${hhmm(m)}`, 8000, 'Ongedaan maken', () => {
            save(doneKey, load(doneKey, []).filter((d0) => d0 !== r.i));
            const ev = load(evKey, {}); delete ev['vDel:' + r.tid]; save(evKey, ev);
            refresh();
          });
          setTimeout(refresh, 50);
          return;
        }
        if (s.task) {
          e.preventDefault();
          const started = load(evKey, {})['tS-' + s.task + ':' + r.tid] != null;
          logEvent(r.tid, (started ? 'tE-' : 'tS-') + s.task);
          toast(`${I.check} ${TASKS[s.task][0]} ${started ? 'klaar' : 'gestart'} ${hhmm(nowMin())}`, 4000);
          setTimeout(refresh, 50); return;
        }
        if (s.ev && s.ev !== 'vPick') logEvent(r.tid, s.ev); // vPick logt de route-knop zelf
        if (k === 'ov') toast(`${I.check} Vertrokken ${hhmm(nowMin())} · goede reis`);
        setTimeout(refresh, 50);
      }

      // ---- welke rit is nu aan de beurt + kop tekenen
      function currentRide() { return rides.find((r) => !stepsFor(r).every((s) => s.done)) || null; }
      function refresh() {
        rides.forEach(renderSteps);
        const cur = currentRide();
        rides.forEach((r) => {
          r.c.classList.toggle('fpp-now', r === cur);
          if (!r.c.dataset.userToggled) r.c.classList.toggle('fpp-closed', r !== cur);
        });
        drawHead(cur);
        drawDock(cur);
        cards.forEach((c) => renderQueueBadge(c));
      }
      // Vaste knop onderin (duimbereik): altijd de volgende stap, of aan het eind de vertragingen
      let dock = null;
      function drawDock(cur) {
        if (!isToday) { if (dock) dock.remove(); dock = null; document.body.classList.remove('fpp-has-dock'); return; }
        if (!dock) { dock = document.createElement('div'); dock.className = 'fpp-dock'; document.body.appendChild(dock); document.body.classList.add('fpp-has-dock'); }
        if (!cur) {
          const ds = delayState();
          if (ds.finished) { dock.remove(); dock = null; document.body.classList.remove('fpp-has-dock'); return; }
          dock.innerHTML = ds.open ? `<button type="button">${I.clock}<span>Vertragingen invullen<small>Nog ${ds.open} open · ${esc(ds.plate)}</small></span></button>`
            : `<button type="button">${I.clock}<span>Vertragingen invullen<small>Alle ${rides.length} ritten klaar</small></span></button>`;
          $('button', dock).onclick = () => { if (ds.open) location.href = ds.href; else openDelaySheet(cards, start, plan, dayKey, dayPlan); };
          return;
        }
        const steps = stepsFor(cur), k = steps.findIndex((x) => !x.done), st = steps[k];
        const a = $('.fpp-step.next a.fpp-go', cur.c);
        const label = a ? txt($('span > span', a)) || st.label : st.label;
        const urgent = (cur.fppWarns || []).find((x) => !x.plan && x.lv !== 'info');
        dock.innerHTML = `<button type="button" class="${urgent && urgent.lv === 'red' ? 'red' : ''}">${st.icon}<span>${esc(label)}<small>${urgent ? esc(urgent.text) : `Rit ${cur.i + 1} van ${rides.length} · stap ${k + 1} van ${steps.length} · ${esc(txt($('.fpp-plate', cur.c)))}`}</small></span></button>`;
        $('button', dock).onclick = () => { const t = $('.fpp-step.next a.fpp-go', cur.c); if (t) t.click(); };
      }
      // Hele dag als los bestand: werkt zonder bereik (openen vanuit Downloads)
      function saveOffline() {
        const e2 = (x) => esc(x == null ? '' : String(x));
        const legs = dayPlan ? dayPlan.stops.map((st, k) => { const l = dayPlan.legs[k - 1]; return `${l && l.steps && l.steps.length ? `<div class="ov">${l.steps.map((x) => `${e2(x.dep)} ${e2(x.line)} · ${e2(x.from)} → ${e2(x.off || x.dir)}`).join('<br>')}</div>` : ''}<div class="st"><b>${e2(st.time || st.eta || '--:--')}</b> ${e2(st.addr)}${st.leaveBy ? ` · vertrek uiterlijk ${e2(st.leaveBy)}` : ''}</div>`; }).join('') : '';
        const rs = rides.map((r) => { const ci = r.c.fppCarInfo || {}; return `<h2>${r.i + 1}. ${e2(txt($('.fpp-plate', r.c)))} · ${e2(r.type)} · ${e2(ci.merk)} ${e2(ci.model)}</h2>
          <p>${e2(r.from)}${r.c.dataset.pwin ? ` <i>${e2(r.c.dataset.pwin)}</i>` : ''}<br>→ ${e2(r.to)}${r.c.dataset.dwin ? ` <i>${e2(r.c.dataset.dwin)}</i>` : ''}</p>
          ${(r.c.fppNotes || []).map((n) => `<p class="n"><b>${e2(n.src)}</b><br>${e2(n.text)}</p>`).join('')}
          ${(ci.wb || []).map(([k, rows]) => `<p><b>${e2(k)}</b><br>${rows.map(([a, b]) => `${e2(a)}: ${e2(b)}`).join('<br>')}</p>`).join('')}`; }).join('');
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Fleetport ${e2(dayKey)}</title><style>body{font:16px/1.4 sans-serif;margin:16px;color:#1f2937}h1{font-size:20px}h2{font-size:17px;margin:18px 0 4px;border-top:2px solid #f28c00;padding-top:10px}.n{background:#fff4e0;padding:8px;border-radius:8px}.ov{color:#555;font-size:14px;margin:2px 0 2px 12px}.st{margin:6px 0}i{color:#a85a00}</style></head><body>
          <h1>Fleetport ${e2(dayKey)} · vertrek ${e2(vertrek)}</h1>${legs ? `<h2>Planning</h2>${legs}` : ''}${rs}</body></html>`;
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = `fleetport-${dayKey}.html`;
        document.body.appendChild(a); a.click(); a.remove();
        toast(`${I.check} Dag opgeslagen in Downloads. Open dat bestand als je geen bereik hebt.`, 6000);
      }
      try { localStorage.setItem('fpp-rides-' + dayKey, String(rides.length)); } catch (e) {}
      // klaargezet (of 'geen vertragingen') en niets meer open = afgerond
      function delayState() {
        let open = 0, first = null;
        cards.forEach((c) => { let q = []; try { q = JSON.parse(localStorage.getItem('fpp-q-' + c.dataset.tid) || '[]'); } catch (e) {} const n = q.filter((x) => !x.done).length; open += n; if (n && !first) first = c; });
        const a = first && $$('a', first).find((x) => /\/delays$/.test(x.href));
        return { open, finished: !open && localStorage.getItem('fpp-dqs-' + dayKey) === '1', href: a ? a.href : '', plate: first ? txt($('.fpp-plate', first)) : '' };
      }
      function drawHead(cur) {
        const doneCount = rides.filter((r) => stepsFor(r).every((s) => s.done)).length;
        const endTime = dayPlan && dayPlan.end && dayPlan.end.time ? dayPlan.end.time : hhmm(start + plan);
        let nextLine = '';
        if (cur) {
          const st = stepsFor(cur).find((s) => !s.done);
          nextLine = `<div class="now" data-goto><span>Rit ${cur.i + 1}: ${esc(st ? st.label : '')}</span>${I.chev.replace('<svg', '<svg style="transform:rotate(-90deg)"')}</div>`;
        } else {
          const ds = delayState();
          nextLine = ds.finished ? `<div class="now"><span>Dag afgerond · vertragingen ingevuld</span>${I.check}</div>`
            : `<div class="now" data-delays2><span>Alle ritten klaar · ${ds.open ? `nog ${ds.open} vertraging${ds.open > 1 ? 'en' : ''} invullen` : 'vertragingen invullen'}</span>${I.clock}</div>`;
        }
        head.innerHTML = `
          <div class="top">
            <div><div class="sub">${isToday ? 'Vandaag' : esc(dayKey)} · ${rides.length} ritten</div>
              <div class="big">${cur && !doneCount && isToday && nowMin() < start + 30 ? `Vertrek ${esc(vertrek)}` : cur ? `${doneCount} van ${rides.length} klaar` : 'Klaar voor vandaag'}</div>
              <div class="sub">${(() => { const d = currentDelay(); const e = toMin(endTime); return d && cur && Math.abs(d.min) >= 5 && e != null ? `<b style="color:${d.min > 0 ? '#ffb4a8' : '#9be3b5'}">${d.min > 0 ? `${d.min} min achter` : `${-d.min} min voor`}</b> · verwacht klaar ${hhmm(e + d.min)}` : `Gepland klaar ${esc(endTime)}`; })()}${dayPlan && dayPlan.end ? ` · eindadres ${esc(city(dayPlan.end.addr))}` : ''}</div></div>
            <a href="${esc(mapLink.href)}" class="chip" style="flex:none">${I.route} Dagkaart</a>
          </div>
          <div class="prog">${rides.map((r) => `<i class="${stepsFor(r).every((s) => s.done) ? 'd' : ''}"></i>`).join('')}</div>
          ${nextLine}
          <div class="chips"><a class="chip" href="#" data-plan>${I.doc} Planning</a><a class="chip" href="#" data-delays>${I.clock} Vertragingen</a><a class="chip" href="#" data-off>${I.doc} Offline</a></div>`;
        const go = $('[data-goto]', head);
        if (go && cur) go.onclick = () => { cur.c.classList.remove('fpp-closed'); cur.c.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        const openD = (ev) => { ev.preventDefault(); openDelaySheet(cards, start, plan, dayKey, dayPlan); };
        $('[data-delays]', head).onclick = openD;
        const d2 = $('[data-delays2]', head); if (d2) d2.onclick = openD;
        $('[data-plan]', head).onclick = (ev) => { ev.preventDefault(); openPlanning(); };
        $('[data-off]', head).onclick = (ev) => { ev.preventDefault(); saveOffline(); };
      }

      // Hele dagplanning in één lijst (vervangt de (i) van Fleetport), met je werkelijke tijden ernaast
      function openPlanning() {
        const ev = load(evKey, {});
        const sh = document.createElement('div'); sh.className = 'fpp-sheet';
        const roleAt = (addr) => {
          const out = [];
          rides.forEach((r) => {
            if (normAddr(r.from) === normAddr(addr)) out.push({ t: 'ophalen', r, a: ev['aPick:' + r.tid], v: ev['vPick:' + r.tid], w: r.c.dataset.pwin });
            if (normAddr(r.to) === normAddr(addr)) out.push({ t: 'afleveren', r, a: ev['aDel:' + r.tid], v: ev['vDel:' + r.tid], w: r.c.dataset.dwin });
          });
          return out;
        };
        const diff = (actual, planned) => {
          if (actual == null || planned == null) return '';
          const d = actual - planned;
          return ` <span style="font-weight:700;color:${d > 10 ? '#c62828' : d > 0 ? '#a85a00' : '#0b7a3e'}">${d > 0 ? '+' : ''}${d} min</span>`;
        };
        const d = currentDelay();
        let html = `<div class="fpp-dstop" style="border:2px solid ${d && d.min > 10 ? '#c62828' : d && d.min > 0 ? '#f28c00' : '#0b7a3e'}">
          <div style="font-weight:800;font-size:16px">${!d ? 'Nog geen tijden' : d.min > 0 ? `Je loopt ${d.min} min achter` : d.min < 0 ? `Je loopt ${-d.min} min voor` : 'Je loopt op schema'}</div>
          <div style="font-size:12px;color:#666">${d ? `Op basis van ${esc(d.src)} (${hhmm(d.at)})` : 'Tik de stappen af, of vul hieronder je vertraging in.'}</div>
          <div style="display:flex;gap:8px;align-items:center;margin-top:10px">
            <label style="font-size:13px;flex:1">Vertraging nu (min)<input type="number" inputmode="numeric" data-dnow value="${d ? d.min : 0}" style="width:100%;font-size:18px;padding:8px;border:1px solid #d5d9df;border-radius:10px;box-sizing:border-box"></label>
            <button data-dsave style="align-self:flex-end;padding:12px 14px;border:0;border-radius:10px;background:#f28c00;color:#fff;font-weight:700">Opslaan</button>
          </div>
          ${load('fpp-dnow-' + dayKey, null) ? '<a href="#" data-dauto style="font-size:12px;color:#888 !important">Weer automatisch (uit je tikken)</a>' : ''}
        </div>`;
        const lbAll = d ? d.min : 0;
        if (dayPlan) {
          dayPlan.stops.forEach((st, k) => {
            const leg = k > 0 ? dayPlan.legs[k - 1] : null;
            if (leg) {
              html += leg.steps.length
                ? `<div class="fpp-leg" style="display:block;margin-left:22px">${leg.steps.map((x) => `${I.train} <b>${esc(x.dep)}–${esc(x.arr)}</b> ${esc(x.line)} · ${esc(x.from)} → ${esc(x.off || x.dir)}`).join('<br>')}</div>`
                : `<div class="fpp-leg" style="margin-left:22px">${I.car} Rijden${st.eta ? ` · aankomst ${esc(st.eta)}` : ''}</div>`;
            }
            const roles = roleAt(st.addr);
            const first = k === 0, last = k === dayPlan.stops.length - 1;
            const parts = st.addr.split(',').map((x) => x.trim());
            const plannedArr = toMin(st.time || st.eta);
            const actualArr = roles.map((x) => x.a).find((x) => x != null);
            const actualDep = roles.map((x) => x.v).filter((x) => x != null).pop();
            // verwachte aankomst voor stops waar je nog niet bent geweest
            // Zoals Google Maps: groot de tijd zoals die nu wordt, klein erachter de originele + vertraging
            let expectHtml = '';
            const showT = actualArr != null ? actualArr : plannedArr != null && !first ? plannedArr + lbAll : plannedArr;
            const dl = showT != null && plannedArr != null ? showT - plannedArr : 0;
            const tcol = dl > 0 ? '#c62828' : (actualArr != null || lbAll) && dl <= 0 ? '#0b7a3e' : '#1f2937';
            const bigT = `<span style="font-size:24px;font-weight:800;color:${tcol}">${showT != null ? hhmm(showT) : '--:--'}</span>${dl ? ` <span style="font-size:13px;color:${tcol}"><s style="color:#888">${esc(st.time || st.eta)}</s> <b>${dl > 0 ? '+' : ''}${dl} min</b></span>` : ''}${actualArr != null ? ' <span style="font-size:12px;color:#666">aangekomen</span>' : ''}`;
            if (actualArr == null && !first && showT != null) {
              const ends = roles.map((x) => win(x.w)).filter(Boolean).map((x) => x.b);
              const lastOk = ends.length ? Math.min(...ends) : null;
              if (lastOk != null && (showT > lastOk || lastOk - showT <= 30)) expectHtml = `<div style="font-size:13px;margin-top:4px;font-weight:700;color:${showT > lastOk ? '#c62828' : '#a85a00'}">${showT > lastOk ? 'Ná tijdvak' : 'Krap'} · uiterlijk ${hhmm(lastOk)}</div>`;
            }
            html += `<div class="fpp-dstop" style="${roles.length && roles.every((x) => (load(doneKey, []).includes(x.r.i))) ? 'opacity:.6' : ''}">
              <div class="ttl"><span>${bigT}</span><span style="font-size:13px">${first ? 'start' : last ? 'eind' : ''}</span></div>
              <div style="font-weight:700;margin-top:2px">${esc(parts[parts.length - 1])}</div><div style="font-size:13px;color:#666">${esc(parts[0])}</div>
              ${roles.map((x) => `<div style="font-size:13px;margin-top:4px"><b>${x.t === 'ophalen' ? 'Ophalen' : 'Afleveren'} ${esc(txt($('.fpp-plate', x.r.c)))}</b>${x.w ? ` · tijdvak ${esc(x.w)}` : ''}</div>`).join('')}
              ${st.leaveBy ? `<div style="font-size:13px;margin-top:2px">Vertrek uiterlijk <b style="color:${actualDep == null && lbAll > 0 ? '#c62828' : 'inherit'}">${actualDep == null && lbAll ? hhmm(toMin(st.leaveBy) + lbAll) : esc(st.leaveBy)}</b>${actualDep == null && lbAll ? ` <s style="color:#888">${esc(st.leaveBy)}</s>` : ''}</div>` : ''}
              ${expectHtml}
              ${actualDep != null ? `<div style="font-size:13px;margin-top:4px;color:#374151">Werkelijk: ${actualDep != null ? `weg ${hhmm(actualDep)}${st.leaveBy ? diff(actualDep, toMin(st.leaveBy)) : ''}` : ''}</div>` : ''}
            </div>`;
          });
        } else {
          // zonder dagkaart: schatting uit de ritten
          let t = start;
          rides.forEach((r) => {
            const a = t + r.ov; const b = a + (+r.c.dataset.drive || 0); t = b;
            html += `<div class="fpp-dstop"><div class="ttl"><span style="font-weight:800">ca. ${hhmm(a)}–${hhmm(b)}</span></div><div style="font-weight:700">${esc(txt($('.fpp-plate', r.c)))} · ${esc(city(r.from))} → ${esc(city(r.to))}</div>${r.c.dataset.dwin ? `<div style="font-size:13px">Tijdvak ${esc(r.c.dataset.dwin)}</div>` : ''}</div>`;
          });
          html += `<div style="font-size:13px;color:#666;margin-top:8px">Open één keer de Dagkaart voor de exacte tijden en OV-verbindingen. <a href="#" data-orig>Originele info (i) tonen</a></div>`;
        }
        sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><h3>Planning ${esc(dayKey)}</h3><button data-x style="background:none;border:0;width:44px;height:44px;color:#1f2937">${I.close}</button></div>
          <div style="font-size:13px;color:#666">Geplande tijden van Fleetport${Object.keys(ev).length ? ', met je werkelijke tijden' : ''}.${dayPlan && !dayPlan.timed ? ' <b>Tijden ontbreken: open één keer de Dagkaart en kom terug.</b>' : ''}</div>${html}`;
        document.body.appendChild(sh);
        $('[data-x]', sh).onclick = () => sh.remove();
        $('[data-dsave]', sh).onclick = () => {
          const v = parseInt($('[data-dnow]', sh).value, 10);
          if (isNaN(v)) return;
          save('fpp-dnow-' + dayKey, { min: v, at: nowMin() });
          sh.remove(); refresh(); openPlanning();
          toast(`${I.check} Planning bijgewerkt met ${v} min`);
        };
        const da = $('[data-dauto]', sh); if (da) da.onclick = (e) => { e.preventDefault(); localStorage.removeItem('fpp-dnow-' + dayKey); sh.remove(); refresh(); openPlanning(); };
        const o = $('[data-orig]', sh);
        if (o) o.onclick = (e) => { e.preventDefault(); sh.remove(); block.classList.remove('fpp-hidden'); const info = $$('*', block).filter((x) => /\u{F02FC}/u.test(x.textContent || '') && x.children.length === 0).pop(); if (info) info.click(); block.scrollIntoView(); };
      }

      // kop van een rit: tikken = open/dicht, tikken op de foto = autodetails
      rides.forEach((r) => {
        const hd = $('.fpp-head', r.c);
        hd.addEventListener('click', (e) => {
          if (e.target.closest('.fpp-thumb') && r.c.fppCarInfo) return; // foto opent autodetails (zie 1b)
          r.c.dataset.userToggled = '1';
          r.c.classList.toggle('fpp-closed');
        });
        // kleine indicatoren in de kop als de rit dicht is
        const mini = $('.fpp-mini', r.c);
        const kinds = FLAGS.filter((f) => (r.c.fppNotes || []).some((nn) => hits(f, nn.text)));
        if (mini) mini.innerHTML = kinds.map((f) => f.icon()).join('');
      });

      refresh();
      // dagplanning op de achtergrond laden (OV-verbindingen, eindadres)
      getDayPlan(mapLink.href, nr).then((p) => { if (p) { dayPlan = p; refresh(); } });
      // na terugkomen uit Maps/wizard: stappen bijwerken
      const reloadPlan = () => { try { const c = JSON.parse(localStorage.getItem('fpp-dplan-' + nr) || 'null'); if (c && (c.timed || !dayPlan)) dayPlan = c; } catch (e) {} refresh(); };
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reloadPlan(); });
      window.addEventListener('pageshow', reloadPlan);
      window.addEventListener('focus', reloadPlan);
      window.addEventListener('fpp-refresh', () => { refresh(); if (delayState().finished) { const rb = $('.fpp-remind'); if (rb) rb.remove(); } });
      setInterval(() => { if (!document.hidden && !$('.fpp-sheet') && !$('.fpp-ov')) refresh(); }, 60000);
    });
  }
  } catch (e) { fppErr(e); }

  // ---------- 1c. Vertragingen automatisch berekenen (planning vs. werkelijke tijden) ----------
  // Werkelijke tijden: uit een Google Timeline-export (Timeline.json) of zelf ingetikt per stop.
  // Regels: ophalen/afleveren 12 min, rijtijd = gepland − 2×12, alleen vertragingen van 10+ min, start- en eindtijd per vertraging.
  css(`
    .fpp-sheet { position:fixed; inset:0; z-index:100000; background:#f5f6f8; overflow:auto; padding:14px 14px 90px; font-size:15px; color:#1f2937; }
    .fpp-sheet h3 { margin:4px 0 2px; font-size:20px; }
    .fpp-dstop { background:#fff; border-radius:14px; padding:12px; margin:10px 0; box-shadow:0 1px 3px rgba(0,0,0,.06); }
    .fpp-dstop .ttl { font-weight:700; display:flex; justify-content:space-between; gap:8px; }
    .fpp-dstop .ttl span { font-weight:500; color:#888; font-size:12px; }
    .fpp-times { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px; }
    .fpp-times label { font-size:12px; color:#666; } .fpp-times input { width:100%; font-size:17px; padding:8px; border:1px solid #d5d9df; border-radius:10px; box-sizing:border-box; }
    .fpp-leg { font-size:12px; color:#6b7280; margin:2px 0 2px 14px; display:flex; gap:6px; align-items:center; }
    .fpp-res { background:#fff; border-radius:14px; padding:12px; margin:10px 0; border-left:5px solid #c62828; }
    .fpp-res input, .fpp-res textarea { width:100%; box-sizing:border-box; border:1px solid #e2e5ea; border-radius:8px; padding:6px 8px; font-size:14px; margin-top:4px; font-family:inherit; }
    .fpp-res .when { font-weight:800; font-size:16px; }
    .fpp-res.off { border-left-color:#c9ced6; background:#f3f4f6; color:#666; } .fpp-res.off .when { font-size:14px; }
    .fpp-res .fpp-chip { flex:none; }
    .fpp-bar { position:fixed; left:0; right:0; bottom:0; display:flex; gap:8px; padding:10px 14px; background:#fff; box-shadow:0 -2px 10px rgba(0,0,0,.08); z-index:100001; }
    .fpp-bar button, .fpp-bar label, .fpp-bar a { flex:1; padding:13px 6px; border-radius:12px; border:0; font-weight:700; font-size:14px; text-align:center; background:#eef0f3; color:#1f2937; }
    .fpp-bar .pri { background:#f28c00; color:#fff; }
  `);

  // Stops opbouwen uit de ritkaarten. Afleveren + direct ophalen op hetzelfde adres = één stop (24 min).
  function buildPlan(cards, vertrek, planTotal, dayPlan) {
    const stops = [], legs = [];
    let prevStop = null;
    cards.forEach((c, i) => {
      const r = { i, c, plate: txt($('.fpp-plate', c)), from: c.fppRoute.from, to: c.fppRoute.to, tid: c.dataset.tid, ov: +c.dataset.ov || 0, drive: +c.dataset.drive || 0 };
      const city = (a) => a.split(',').pop().trim();
      let pick;
      if (prevStop && r.ov === 0 && prevStop.addr.toLowerCase().replace(/\s/g, '') === r.from.toLowerCase().replace(/\s/g, '')) {
        pick = prevStop; pick.dwell += 12; pick.kind = 'wissel'; pick.rides.push(r);
        pick.label = `Afleveren ${prevStop.rides[0].plate} + ophalen ${r.plate}`;
      } else {
        legs.push({ type: 'ov', planned: r.ov, ride: r, from: prevStop, label: prevStop ? `OV naar ${city(r.from)}` : `OV naar ${city(r.from)} (vanaf vertrek)` });
        pick = { kind: 'ophalen', addr: r.from, dwell: 12, rides: [r], label: `Ophalen ${r.plate} · ${city(r.from)}` };
        stops.push(pick);
      }
      legs.push({ type: 'rijden', planned: Math.max(0, r.drive - 24), ride: r, from: pick, label: `Rijden ${city(r.from)} → ${city(r.to)}` });
      const drop = { kind: 'afleveren', addr: r.to, dwell: 12, rides: [r], label: `Afleveren ${r.plate} · ${city(r.to)}` };
      stops.push(drop);
      prevStop = drop;
    });
    const used = legs.reduce((a, l) => a + l.planned, 0) + stops.reduce((a, s) => a + s.dwell, 0);
    let back = Math.max(0, planTotal - used);
    // eindtijd uit de dagplanning is nauwkeuriger: eindtijd − geplande tijd bij de laatste stop
    if (dayPlan && dayPlan.end && dayPlan.stops.length >= 2) {
      const e = toMin(dayPlan.end.time), l = toMin(dayPlan.stops[dayPlan.stops.length - 2].time);
      if (e != null && l != null && e > l) back = e - l;
    }
    if (back >= 5 && cards.length) legs.push({ type: 'terug', planned: back, ride: legs[legs.length - 1].ride, from: prevStop, label: 'OV terug' });
    // legs volgorde koppelen aan stops: leg k eindigt bij stop k (laatste "terug" eindigt thuis)
    return { stops, legs, vertrek, back };
  }

  // Formuleringen in eigen woorden: korte titel, opmerking in de ik-vorm
  const CAUSES = {
    ov: [['Vertraging bus', 'De bus had vertraging, stond te wachten bij de halte'], ['Vertraging trein', 'De trein had vertraging, dus kwam ik later aan'], ['Bus viel uit', 'Bus kwam niet door storingen, dus moest wachten op de volgende bus'], ['Bus eerder dan gepland', 'Bus gemist, hij reed sneller dan zn geplande tijd'], ['Bus gemist', 'Had de bus gemist, dus moest wachten op de volgende'], ['Verslapen', 'Ben door mn wekker heen geslapen, dus neem de volgende optie qua ov']],
    rijden: [['File', 'Ik had file onderweg, waardoor ik later aankwam'], ['Wegwerkzaamheden', 'Er waren wegwerkzaamheden onderweg, waardoor ik later aankwam'], ['Ongeluk op de weg', 'Er was een ongeluk op de snelweg, waardoor ik in de file stond'], ['Afslag gemist', 'Had de afslag gemist, dus moest omrijden']],
    stop: [['Auto nog niet klaar', 'De medewerkers moesten de auto nog halen dus ik moest wachten'], ['Inname deed langzaam', 'Ik moest wachten bij de inname locatie totdat er iemand kwam helpen'], ['Sleutels niet te vinden', 'Het bedrijf kon de sleutels niet vinden, dus moest wachten'], ['Locatie nog dicht', 'De locatie ging pas later open, dus moest wachten']],
  };
  function computeDelays(plan, times, tasks) {
    // times: { 'a<i>': min, 'v<i>': min, home: min }; tasks: [{tid,k,a,b,pct}]
    const out = []; tasks = tasks || [];
    const add = (ride, title, detail, a, b, type) => { const m = b - a; if (m >= 10) out.push({ tid: ride.tid, plate: ride.plate, title, detail, start: hhmm(a), end: hhmm(b), min: m, type, sort: a }); };
    let depPrev = plan.vertrek; // vertrek uit planning voor de eerste OV-reis
    let legIdx = 0;
    plan.stops.forEach((s, si) => {
      // de leg die naar deze stop leidt
      const leg = plan.legs[legIdx++];
      const arr = times['a' + si], dep = times['v' + si];
      if (leg && arr != null && depPrev != null) {
        // tijd van laden/tanken/wassen telt apart, niet als file
        const tdur = leg.type === 'rijden' ? tasks.filter((t) => t.tid === leg.ride.tid).reduce((x, t) => x + t.b - t.a, 0) : 0;
        const actual = arr - depPrev - tdur, over = actual - leg.planned;
        if (over >= 10) {
          const c = CAUSES[leg.type === 'ov' ? 'ov' : 'rijden'][0];
          add(leg.ride, leg.type === 'ov' ? 'Vertraging OV' : c[0], leg.type === 'ov' ? 'Het OV had vertraging, dus kwam ik later aan' : c[1], depPrev + leg.planned + tdur, arr, leg.type === 'ov' ? 'ov' : 'rijden');
        }
      }
      if (arr != null && dep != null) {
        const actual = dep - arr, over = actual - s.dwell;
        if (over >= 10) {
          const ride = s.kind === 'afleveren' ? s.rides[0] : s.rides[s.rides.length - 1];
          if (s.kind === 'ophalen') add(ride, 'Ophalen duurde langer', 'Ik moest wachten bij de ophaallocatie totdat de auto klaar stond', arr + s.dwell, dep, 'stop');
          else add(ride, s.kind === 'afleveren' ? 'Inname duurde langer' : 'Wissel duurde langer', 'Ik moest wachten bij de inname locatie totdat er iemand kwam helpen', arr + s.dwell, dep, 'stop');
        }
      }
      depPrev = dep != null ? dep : null;
    });
    const last = plan.legs.find((l) => l.type === 'terug');
    if (last && times.home != null && depPrev != null) {
      const actual = times.home - depPrev;
      if (actual - last.planned >= 10) add(last.ride, 'Vertraging OV terug', 'Het OV terug had vertraging, dus was ik later thuis', depPrev + last.planned, times.home, 'ov');
    }
    tasks.forEach((t) => {
      const ride = (plan.legs.find((l) => l.ride.tid === t.tid) || {}).ride; if (!ride) return;
      if (t.k === 'laden') add(ride, t.pct ? `Laden tot ${t.pct}%` : 'Opladen bij Fastned', `Ik moest van de opdracht ${t.pct ? `laden tot ${t.pct}%` : 'opladen'}, dat bij Fastned gedaan`, t.a, t.b, 'task');
      else if (t.k === 'tank') add(ride, 'Onderweg getankt', 'Stond in de opdracht dat ik moest tanken', t.a, t.b, 'task');
      else add(ride, 'Door de wasstraat', 'Moest van opdrachtgever door de wasstraat', t.a, t.b, 'task');
    });
    return out.sort((x, y) => x.sort - y.sort);
  }


  function openDelaySheet(cards, vertrek, planTotal, dayStr, dayPlan) {
    const plan = buildPlan(cards, vertrek, planTotal, dayPlan);
    const KEY = 'fpp-times-' + dayStr;
    let skipSet = new Set(); try { skipSet = new Set(JSON.parse(localStorage.getItem('fpp-skipd-' + dayStr) || '[]')); } catch (e) {}
    const skipKey = (r) => `${r.tid}|${r.type}|${r.start}`;
    const skipped = (r) => skipSet.has(skipKey(r));
    let times = {}; try { times = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    // automatisch vastgelegde tijden aanvullen waar nog niets staat
    let evs = {}; try { evs = JSON.parse(localStorage.getItem('fpp-ev-' + dayStr) || '{}'); } catch (e) {}
    const autoK = [];
    plan.stops.forEach((st, si) => {
      const first = st.rides[0].tid, last = st.rides[st.rides.length - 1].tid;
      const a = st.kind === 'ophalen' ? evs['aPick:' + first] : evs['aDel:' + first];
      const v = st.kind === 'afleveren' ? evs['vDel:' + first] : evs['vPick:' + last];
      if (times['a' + si] == null && a != null) { times['a' + si] = a; autoK.push('a' + si); }
      if (times['v' + si] == null && v != null) { times['v' + si] = v; autoK.push('v' + si); }
    });
    const sh = document.createElement('div'); sh.className = 'fpp-sheet';
    document.body.appendChild(sh);
    const render = () => {
      let legIdx = 0;
      const stopsHtml = plan.stops.map((s, si) => {
        const leg = plan.legs[legIdx++];
        return `${leg ? `<div class="fpp-leg">${leg.type === 'ov' ? I.train : I.car} ${esc(leg.label)} · gepland ${leg.planned} min</div>` : ''}
          <div class="fpp-dstop"><div class="ttl">${esc(s.label)}<span>${s.dwell} min</span></div>
          <div class="fpp-times"><label>Aangekomen${autoK.includes('a' + si) ? ' <i style="color:#0b7a3e;font-style:normal">· auto</i>' : ''}<input type="time" data-k="a${si}" value="${times['a' + si] != null ? hhmm(times['a' + si]) : ''}"></label>
          <label>Vertrokken${autoK.includes('v' + si) ? ' <i style="color:#0b7a3e;font-style:normal">· auto</i>' : ''}<input type="time" data-k="v${si}" value="${times['v' + si] != null ? hhmm(times['v' + si]) : ''}"></label></div></div>`;
      }).join('');
      const back = plan.legs.find((l) => l.type === 'terug');
      const tasks = [];
      cards.forEach((c) => ['laden', 'tank', 'was'].forEach((k) => { const a = evs['tS-' + k + ':' + c.dataset.tid], b = evs['tE-' + k + ':' + c.dataset.tid]; if (a != null && b != null && b > a) tasks.push({ tid: c.dataset.tid, k, a, b, pct: pctOf(c) }); }));
      const res = computeDelays(plan, times, tasks);
      sh.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center"><h3>Vertragingen ${esc(dayStr)}</h3><button data-x style="background:none;border:0;width:40px;height:40px;color:#1f2937">${I.close}</button></div>
        <div style="font-size:13px;color:#666">Vertrek volgens planning ${hhmm(vertrek)}. Tijden komen uit je tikken; pas ze aan waar nodig.</div>
        ${stopsHtml}
        ${back ? `<div class="fpp-leg">${I.train} OV terug · gepland ${back.planned} min</div><div class="fpp-dstop"><div class="ttl">Thuis</div><div class="fpp-times"><label>Aangekomen<input type="time" data-k="home" value="${times.home != null ? hhmm(times.home) : ''}"></label></div></div>` : ''}
        <h3 style="margin-top:18px">${res.length ? `${res.length} vertraging${res.length > 1 ? 'en' : ''}` : 'Geen vertragingen van 10+ min'}</h3>
        ${res.map((r, k) => skipped(r) ? `<div class="fpp-res off"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><span class="when">${r.start}–${r.end}</span> · ${esc(r.title)}<br><small>Overgeslagen: al zelf ingevuld</small></span><button class="fpp-chip" data-skip="${k}" type="button">Toch meenemen</button></div></div>`
          : `<div class="fpp-res"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div class="when">${r.start}–${r.end} · ${r.min} min</div><div style="font-size:12px;color:#888">Rit ${esc(r.plate)}</div></div><button class="fpp-chip" data-skip="${k}" type="button">Al ingevuld</button></div>
          ${CAUSES[r.type] ? `<div class="fpp-chips">${CAUSES[r.type].map((c, j) => `<span class="fpp-chip" data-c="${k}:${j}">${esc(c[0])}</span>`).join('')}</div>` : ''}
          <input data-t="${k}" value="${esc(r.title)}"><textarea data-d="${k}" rows="3">${esc(r.detail)}</textarea></div>`).join('')}
        <div class="fpp-bar">${res.some((r) => !skipped(r)) ? `<button class="pri" data-go>${res.filter((r) => !skipped(r)).length} klaarzetten in Fleetport</button>` : `<button class="pri" data-none>${res.length ? 'Klaar, alles al ingevuld' : 'Klaar, geen vertragingen'}</button>`}</div>`;
      $('[data-x]', sh).onclick = () => sh.remove();
      // 'Al ingevuld': overslaan (onthouden per dag), tik nogmaals om toch mee te nemen
      $$('[data-skip]', sh).forEach((b) => (b.onclick = () => {
        $$('[data-t]', sh).forEach((x) => { res[+x.dataset.t].title = x.value; });
        $$('[data-d]', sh).forEach((x) => { res[+x.dataset.d].detail = x.value; });
        const r = res[+b.dataset.skip], k = skipKey(r);
        if (skipSet.has(k)) skipSet.delete(k); else skipSet.add(k);
        try { localStorage.setItem('fpp-skipd-' + dayStr, JSON.stringify([...skipSet])); } catch (e) {}
        render();
      }));
      $$('input[data-k]', sh).forEach((inp) => inp.addEventListener('change', () => {
        const v = toMin(inp.value); if (v == null) delete times[inp.dataset.k]; else times[inp.dataset.k] = v;
        try { localStorage.setItem(KEY, JSON.stringify(times)); } catch (e) {}
        render();
      }));
      $$('[data-c]', sh).forEach((ch) => ch.addEventListener('click', () => {
        const [k, j] = ch.dataset.c.split(':').map(Number); const c = CAUSES[res[k].type][j];
        $(`[data-t="${k}"]`, sh).value = c[0]; $(`[data-d="${k}"]`, sh).value = c[1];
      }));
      const none = $('[data-none]', sh);
      if (none) none.onclick = () => { localStorage.setItem('fpp-dqs-' + dayStr, '1'); sh.remove(); window.dispatchEvent(new Event('fpp-refresh')); toast(`${I.check} Dag afgerond`); };
      const go = $('[data-go]', sh);
      if (go) go.onclick = () => {
        $$('[data-t]', sh).forEach((x) => { res[+x.dataset.t].title = x.value; });
        $$('[data-d]', sh).forEach((x) => { res[+x.dataset.d].detail = x.value; });
        const byT = {}; res.forEach((r) => { byT[r.tid] = byT[r.tid] || []; if (!skipped(r)) byT[r.tid].push(r); });
        Object.keys(byT).forEach((tid) => { try { if (byT[tid].length) localStorage.setItem('fpp-q-' + tid, JSON.stringify(byT[tid])); else localStorage.removeItem('fpp-q-' + tid); } catch (e) {} });
        sh.remove();
        localStorage.setItem('fpp-dqs-' + dayStr, '1');
        cards.forEach((c) => renderQueueBadge(c));
        window.dispatchEvent(new Event('fpp-refresh'));
        toast(`${I.check} Klaargezet. Tik bij een rit op <b>Vertraging</b> om ze in te vullen.`, 6000);
      };
    };
    render();
  }
  function renderQueueBadge(card) {
    renderQueueHead(card);
    let q = []; try { q = JSON.parse(localStorage.getItem('fpp-q-' + card.dataset.tid) || '[]'); } catch (e) {}
    const a = $$('.fpp-acts a', card).find((x) => /\/delays$/.test(x.href)); if (!a) return;
    let b = $('.fpp-qbadge', a);
    if (!q.some((x) => !x.done)) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'fpp-qbadge'; b.style.cssText = 'position:absolute;top:4px;right:8px;background:#c62828;color:#fff;border-radius:9px;font-size:11px;padding:0 6px;font-weight:700'; a.style.position = 'relative'; a.appendChild(b); }
    b.textContent = q.filter((x) => !x.done).length || '';
    if (!b.textContent) b.remove();
  }
  // Lijstje klaargezette vertragingen van één rit, met 'Al ingevuld' per stuk
  function openQueueList(card) {
    const key = 'fpp-q-' + card.dataset.tid;
    const sh = document.createElement('div'); sh.className = 'fpp-sheet';
    const draw = () => {
      let q = []; try { q = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
      const a = $$('a', card).find((x) => /\/delays$/.test(x.href));
      sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><h3>Klaargezet</h3><button data-x style="background:none;border:0;width:40px;height:40px;color:#1f2937">${I.close}</button></div>
        ${q.map((x, k) => `<div class="fpp-res ${x.done ? 'off' : ''}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><span class="when">${esc(x.start)}–${esc(x.end)}</span> · ${esc(x.title)}${x.done ? '<br><small>Ingevuld</small>' : ''}</span><button class="fpp-chip" data-k="${k}" type="button">${x.done ? 'Toch nog invullen' : 'Al ingevuld'}</button></div></div>`).join('')}
        ${a && q.some((x) => !x.done) ? `<div class="fpp-bar"><a class="pri" href="${esc(a.href)}" style="text-align:center;text-decoration:none">Invullen in Fleetport</a></div>` : ''}`;
      $('[data-x]', sh).onclick = () => { sh.remove(); renderQueueBadge(card); window.dispatchEvent(new Event('fpp-refresh')); };
      $$('[data-k]', sh).forEach((b) => (b.onclick = () => { q[+b.dataset.k].done = !q[+b.dataset.k].done; try { localStorage.setItem(key, JSON.stringify(q)); } catch (e) {} draw(); renderQueueBadge(card); window.dispatchEvent(new Event('fpp-refresh')); }));
    };
    draw(); document.body.appendChild(sh);
  }
  function renderQueueHead(card) {
    let n = 0; try { n = JSON.parse(localStorage.getItem('fpp-q-' + card.dataset.tid) || '[]').filter((x) => !x.done).length; } catch (e) {}
    const t1 = $('.fpp-head .t1', card); if (!t1) return;
    let b = $('.fpp-qh', t1);
    if (!n) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('span'); b.className = 'fpp-qh'; b.title = 'Vertragingen klaargezet'; t1.insertBefore(b, t1.children[1] || null);
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openQueueList(card); });
    }
    b.textContent = n;
  }

  // ---------- 1b. Autokaart per rit (foto's, brandstof, opties) ----------
  // Haalt per rit één keer de werkbonpagina op (dezelfde pagina die je zelf opent) en bewaart de info lokaal.
  css(`
    .fpp-car { display:flex; gap:12px; align-items:center; margin:-4px 0 10px; cursor:pointer; }
    .fpp-car svg.body { width:120px; height:54px; flex:none; filter:drop-shadow(0 3px 3px rgba(0,0,0,.18)); }
    .fpp-car .thumb { width:120px; height:72px; object-fit:cover; border-radius:10px; flex:none; }
    .fpp-car .info { flex:1; min-width:0; }
    .fpp-car .name { font-weight:700; font-size:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .fpp-feat { display:flex; flex-wrap:wrap; gap:4px; margin-top:4px; }
    .fpp-feat span { font-size:11px; background:#f2f2f2; border-radius:10px; padding:2px 7px; }
    .fpp-fuel { display:inline-flex; align-items:center; gap:5px; border-radius:14px; padding:3px 10px 3px 6px; font-size:12px; font-weight:700; margin-top:4px; }
    .fpp-fuel.ev { background:#e6f7ee; color:#0b7a3e; } .fpp-fuel.phev { background:#e8f1fd; color:#1b5fb4; } .fpp-fuel.ice { background:#fff1e0; color:#a85a00; }
    .fpp-batt { width:22px; height:11px; border:2px solid currentColor; border-radius:3px; position:relative; }
    .fpp-batt:after { content:''; position:absolute; right:-5px; top:2px; width:3px; height:4px; background:currentColor; border-radius:0 1px 1px 0; }
    .fpp-batt i { position:absolute; left:1px; top:1px; bottom:1px; background:currentColor; border-radius:1px; width:70%; }
    
    
    .fpp-ov { position:fixed; inset:0; z-index:100000; background:#111; color:#fff; overflow:auto; padding:16px; }
    .fpp-ov .gal { display:flex; gap:8px; overflow-x:auto; scroll-snap-type:x mandatory; margin:12px -16px; padding:0 16px; }
    .fpp-ov .gal img { width:86%; flex:none; aspect-ratio:4/3; object-fit:cover; border-radius:12px; scroll-snap-align:center; }
    .fpp-ov td, .fpp-ov div, .fpp-ov span { color:inherit; } .fpp-big .fpp-fuel { background:none !important; color:#fff; padding:0; gap:14px; } .fpp-big .fpp-i { width:44px; height:44px; } .fpp-ov table { width:100%; border-collapse:collapse; font-size:14px; } .fpp-ov td { padding:6px 0; border-bottom:1px solid #333; } .fpp-ov td:first-child { color:#aaa; width:45%; }
    .fpp-big { display:flex; flex-direction:column; align-items:center; gap:10px; padding:18px; border-radius:16px; margin:10px 0; }
    .fpp-big .fpp-batt { width:90px; height:42px; border-width:4px; border-radius:8px; } .fpp-big .fpp-batt:after { right:-12px; top:11px; width:7px; height:13px; }
  `);
  const COLORS = { wit:'#f4f4f4', zwart:'#1d1d1f', grijs:'#7d8186', zilver:'#c3c7cc', blauw:'#2a5db0', rood:'#c0262d', groen:'#2e7d4f', bruin:'#6b4a33', beige:'#d8c7a5', geel:'#f2c230', oranje:'#ee7d1e', paars:'#6a3d9a' };
  const colorOf = (k) => { k = (k || '').toLowerCase(); const hit = Object.keys(COLORS).find((c) => k.includes(c)); return hit ? COLORS[hit] : '#9aa0a6'; };
  const fuelOf = (b) => { b = (b || '').toLowerCase(); const e = /elektr/.test(b), f = /benzine|diesel|lpg|hybride/.test(b); return e && f ? 'phev' : e ? 'ev' : 'ice'; };
  const fuelBadge = (b, big) => {
    const k = fuelOf(b);
    const batt = '<span class="fpp-batt"><i></i></span>';
    if (k === 'ev') return `<span class="fpp-fuel ev">${batt}${I.bolt}${big ? '' : 'Elektrisch'}</span>`;
    if (k === 'phev') return `<span class="fpp-fuel phev">${batt}${I.pump}${big ? '' : 'Plug-in hybride'}</span>`;
    return `<span class="fpp-fuel ice">${I.pump}${big ? '' : esc(b || 'Brandstof')}</span>`;
  };
  const carSvg = (col) => `<svg class="body" viewBox="0 0 120 54"><defs><linearGradient id="g${col.slice(1)}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
    <path d="M8 38 Q6 28 18 26 L34 24 Q44 12 60 11 L78 11 Q90 12 100 24 L110 27 Q116 30 115 38 Z" fill="${col}" stroke="#333" stroke-width="1.2"/>
    <path d="M8 38 Q6 28 18 26 L34 24 Q44 12 60 11 L78 11 Q90 12 100 24 L110 27 Q116 30 115 38 Z" fill="url(#g${col.slice(1)})"/>
    <path d="M40 24 Q48 15 60 14 L66 14 L66 24 Z M70 14 L78 14 Q88 15 95 24 L70 24 Z" fill="#9fc3dc" stroke="#333" stroke-width=".8"/>
    <circle cx="30" cy="39" r="9" fill="#222"/><circle cx="30" cy="39" r="4" fill="#bbb"/><circle cx="94" cy="39" r="9" fill="#222"/><circle cx="94" cy="39" r="4" fill="#bbb"/></svg>`;

  // Zijaanzicht van het model zoeken (Wikimedia Commons, val terug op Wikipedia-hoofdfoto)
  function gmGet(url, type) {
    const gm = (typeof GM !== 'undefined' && GM.xmlHttpRequest) || (typeof GM_xmlhttpRequest !== 'undefined' && GM_xmlhttpRequest);
    if (!gm) return fetch(url).then((r) => (type === 'blob' ? r.blob() : r.json()));
    return new Promise((res, rej) => gm({ method: 'GET', url, responseType: type === 'blob' ? 'blob' : 'json',
      onload: (r) => res(type === 'blob' ? r.response : (typeof r.response === 'object' && r.response) || JSON.parse(r.responseText)), onerror: rej, ontimeout: rej }));
  }
  async function findCarImages(merk, model) {
    const name = `${merk} ${model}`.trim();
    const words = model.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    const api = (q) => `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=640`;
    const out = [];
    for (const q of [`intitle:"${name}" intitle:side`, `intitle:"${name}" intitle:profile`, `${name} side`, `intitle:"${name}"`]) {
      let r; try { r = await gmGet(api(q)); } catch (e) { continue; }
      const pages = Object.values((r && r.query && r.query.pages) || {}).sort((a, b) => a.index - b.index);
      pages.forEach((pg) => {
        const ii = pg.imageinfo && pg.imageinfo[0]; if (!ii || !/jpe?g|png/.test(ii.mime)) return;
        const t = pg.title.toLowerCase();
        if (!t.includes(merk.toLowerCase()) || !words.every((w) => t.includes(w))) return;
        if (ii.width < ii.height * 1.25) return; // liggend
        if (/interior|interieur|innenraum|engine|motor|cockpit|dashboard|logo|badge|wheel|rear|heck/.test(t)) return;
        const side = /side|profile|seitenansicht|zijaanzicht|links|rechts|left|right/.test(t) ? 0 : 1;
        const yr = +((pg.title.match(/\b(19|20)\d{2}\b/) || [0])[0]);
        if (!out.some((o) => o.url === ii.thumburl)) out.push({ url: ii.thumburl, side, yr, title: pg.title });
      });
      if (out.filter((o) => !o.side).length >= 3) break;
    }
    out.sort((a, b) => a.side - b.side || b.yr - a.yr);
    if (!out.length) {
      try {
        const w = await gmGet(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=640&redirects=1&titles=${encodeURIComponent(name)}`);
        Object.values(w.query.pages).forEach((pg) => pg.thumbnail && out.push({ url: pg.thumbnail.source, side: 1, title: pg.title }));
      } catch (e) {}
    }
    return out.slice(0, 8).map((o) => o.url);
  }
  async function carImage(merk, model, step) {
    if (!merk) return null;
    const key = 'fpp-img-' + `${merk} ${model}`.toLowerCase();
    let c = null; try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    if (!c || Date.now() - c.t > 30 * 864e5) { c = { list: await findCarImages(merk, model), i: 0, t: Date.now() }; }
    if (step && c.list.length) c.i = (c.i + 1) % c.list.length;
    try { localStorage.setItem(key, JSON.stringify(c)); } catch (e) {}
    return c.list[c.i] || null;
  }
  // Afbeelding tonen; als de site externe plaatjes blokkeert, via Tampermonkey als data-URL laden
  function setImg(img, url, onFail) {
    img.onerror = async () => {
      img.onerror = onFail || null;
      try { const b = await gmGet(url, 'blob'); const fr = new FileReader(); fr.onload = () => { img.src = fr.result; }; fr.readAsDataURL(b); }
      catch (e) { if (onFail) onFail(); }
    };
    img.src = url;
  }

  // Werkbon-HTML uitlezen (werkt op de live pagina én op een opgehaalde pagina)
  function parseWorkOrder(doc) {
    const sec = (name) => {
      const h = Array.from(doc.querySelectorAll('h3')).find((x) => txt(x).startsWith(name));
      const out = {}; if (!h || !h.nextElementSibling) return out;
      Array.from(h.nextElementSibling.children).forEach((r) => { if (r.children.length >= 2) out[txt(r.children[0])] = txt(r.children[1]); });
      return out;
    };
    const basics = sec('Basics'), extras = sec("Extra's");
    const ov = sec('Overig'), inn = sec('Inname'), afl = sec('Aflevering');
    const wnotes = [['Werkbon', ov.Opmerkingen], ['Inname', inn['Inname Opmerkingen']], ['Aflevering', afl['Afleverlocatie Opmerkingen']]]
      .filter((n) => n[1] && n[1] !== '-').map((n) => ({ src: n[0], text: n[1] }));
    const photos = Array.from(doc.querySelectorAll('a[href*="/photos/"]')).map((a) => {
      const img = a.querySelector('img');
      return { full: a.href || a.getAttribute('href'), thumb: (img && (img.getAttribute('src') || img.getAttribute('data-src'))) || a.getAttribute('href'), name: decodeURIComponent((a.getAttribute('href') || '').split('/').pop()) };
    });
    const order = ['linksvoor', 'rechtsvoor', 'rechtsachter', 'linksachter', 'midden_console', 'kilometerstand'];
    const std = order.map((w) => photos.filter((p) => p.name.toLowerCase().includes(w)).pop()).filter(Boolean);
    return {
      merk: basics.Merk || '', model: basics.Model || '', versie: basics.Versie || '', kleur: basics.Kleur || '',
      brandstof: basics.Brandstoftype || '', apk: basics['APK-vervaldatum'] || '',
      features: Object.keys(extras).filter((k) => extras[k] === '✔'),
      interieur: extras.Interieurkleur || '',
      photos: (std.length ? std : photos.slice(0, 8)).map((p) => Object.assign({}, p, { label: (p.name.match(/intake_(.+?)_image/) || ['', ''])[1].replace(/_/g, ' ') })),
      notes: wnotes,
      // wat je onderweg nodig hebt, ook zonder bereik: pincode, stalling, wie en welk nummer
      wb: [['Sleutel', ov], ['Ophalen', inn], ['Afleveren', afl]].map(([k, o]) => [k, Object.keys(o).filter((x) => o[x] && o[x] !== '-' && /pincode|stalling|telefoon|contactpersoon|voornaam|achternaam|locatie naam/i.test(x)).map((x) => [x.replace(/^(Innamelocatie|Afleverlocatie|Ex-berijder|Nieuwe berijder) /, ''), o[x]])]).filter((x) => x[1].length),
      t: Date.now(),
    };
  }
  async function carInfo(wo, href) {
    const key = 'fpp-car3-' + wo;
    try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 3 * 864e5) return c; } catch (e) {}
    const html = await (await fetch(href, { credentials: 'same-origin' })).text();
    const info = parseWorkOrder(new DOMParser().parseFromString(html, 'text/html'));
    try { localStorage.setItem(key, JSON.stringify(info)); } catch (e) {}
    return info;
  }
  function openCar(info, plate) {
    const k = fuelOf(info.brandstof);
    const ov = document.createElement('div');
    ov.className = 'fpp-ov';
    const fuelText = k === 'ev' ? 'Volledig elektrisch. Min. 25% bij afleveren, anders Fleetport bellen. Check 2 laadkabels (220V + laadpaal).'
      : k === 'phev' ? 'Plug-in hybride: laden én tanken. Check 2 laadkabels (220V + laadpaal).' : `Rijdt op ${esc(info.brandstof || 'brandstof')}.`;
    ov.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><div style="font-size:20px;font-weight:700">${esc(info.merk)} ${esc(info.model)}</div><div style="color:#aaa;font-size:13px">${esc(plate)}${info.versie ? ' · ' + esc(info.versie) : ''}</div></div>
        <button style="background:none;border:0;color:#fff;width:40px;height:40px" data-x>${I.close}</button>
      </div>
      <div style="position:relative;margin:14px 0 4px;background:#1c1c1c;border-radius:14px;overflow:hidden;aspect-ratio:2/1;display:flex;align-items:center;justify-content:center">
        <div data-hero style="width:80%">${carSvg(colorOf(info.kleur)).replace('class="body"', 'style="width:100%;height:auto"')}</div>
        <button data-swap style="position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.55);color:#fff;border:0;border-radius:10px;padding:6px 10px;font-size:12px;display:flex;gap:5px;align-items:center">${I.swap} Andere afbeelding</button>
      </div>
      <div style="font-size:11px;color:#777">Voorbeeldfoto van het model (Wikimedia Commons)</div>
      ${info.photos.length ? `<div style="margin-top:14px;font-weight:600">Foto's van deze auto</div><div class="gal">${info.photos.map((p) => `<img loading="lazy" src="${esc(p.thumb)}" data-full="${esc(p.full)}" alt="${esc(p.label)}">`).join('')}</div>` : ''}
      <div class="fpp-big" style="background:${k === 'ev' ? '#0f3d27' : k === 'phev' ? '#13325a' : '#4a2c08'}">
        <div style="font-size:34px">${fuelBadge(info.brandstof, true)}</div>
        <div style="text-align:center;font-size:14px;line-height:1.4">${fuelText}</div>
      </div>
      <table>
        <tr><td>Kleur</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${colorOf(info.kleur)};border:1px solid #666;margin-right:6px"></span>${esc(info.kleur)}</td></tr>
        ${info.interieur ? `<tr><td>Interieur</td><td>${esc(info.interieur)}</td></tr>` : ''}
        <tr><td>Brandstof</td><td>${esc(info.brandstof)}</td></tr>
        ${info.apk ? `<tr><td>APK tot</td><td>${esc(info.apk)}</td></tr>` : ''}
      </table>
      <div class="fpp-feat" style="margin-top:12px">${info.features.map((f) => `<span style="background:#2a2a2a;color:#fff;font-size:13px;padding:5px 10px">${I.check} ${esc(f)}</span>`).join('')}</div>`;
    document.body.appendChild(ov);
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    const hero = ov.querySelector('[data-hero]');
    const show = (step) => carImage(info.merk, info.model, step).then((u) => {
      if (!u) { ov.querySelector('[data-swap]').style.display = 'none'; return; }
      const im = document.createElement('img'); im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      im.onload = () => { hero.style.width = '100%'; hero.style.height = '100%'; hero.innerHTML = ''; hero.appendChild(im); };
      setImg(im, u);
    }).catch(() => {});
    show(false);
    ov.querySelector('[data-swap]').onclick = () => show(true);
    $$('.gal img', ov).forEach((im) => (im.onclick = () => window.open(im.dataset.full, '_blank')));
  }
  try {
  if (path.includes('/fleet-driver-pages/journeys')) {
    $$('.fpp-rit').forEach(async (card) => {
      if (!card.dataset.wo) return;
      const thumb = $('.fpp-thumb', card), model = $('.fpp-model', card);
      const plate = txt($('.fpp-plate', card));
      try {
        const info = await carInfo(card.dataset.wo, card.dataset.href);
        const fallback = () => { const p = info.photos[0]; thumb.innerHTML = p ? `<img src="${esc(p.thumb)}" alt="">` : carSvg(colorOf(info.kleur)); };
        thumb.innerHTML = carSvg(colorOf(info.kleur));
        carImage(info.merk, info.model).then((u) => {
          if (!u) return fallback();
          const im = document.createElement('img'); im.alt = '';
          im.onload = () => { thumb.innerHTML = ''; thumb.appendChild(im); };
          setImg(im, u, fallback);
        }).catch(fallback);
        model.innerHTML = `<span style="font-weight:600;color:#222">${esc(info.merk)} ${esc(info.model)}</span>
          <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${colorOf(info.kleur)};border:1px solid #bbb"></span>
          ${fuelBadge(info.brandstof)}`;
        card.fppCarInfo = info;
        thumb.style.cursor = 'pointer';
        thumb.onclick = (e) => { e.stopPropagation(); openCar(info, plate); };
        (info.notes || []).forEach((n) => { if (!card.fppNotes.some((m) => m.text === n.text)) card.fppNotes.push(n); });
        renderNotes(card);
        if ((info.wb || []).length && !$('.fpp-wb', card)) $('.fpp-notes-box', card).insertAdjacentHTML('afterend', `<details class="fpp-wb"><summary>Werkbon-info · ook zonder bereik</summary>${info.wb.map(([k, rows]) => `<b>${esc(k)}</b>${rows.map(([a, b]) => `<div><span>${esc(a)}</span>${esc(b)}</div>`).join('')}`).join('')}</details>`);
        window.dispatchEvent(new Event('fpp-refresh'));
      } catch (e) { /* stil falen: kaart werkt ook zonder */ }
    });
  }
  } catch (e) { fppErr(e); }

  // ---------- 1f. Beschikbaarheid: hun weekrooster, passend op de telefoon ----------
  // Je tikt op Fleetports eigen vakjes; het script past alleen de weergave aan.
  css(`
    .fpp-avt { width:100% !important; table-layout:fixed; }
    .fpp-avt td, .fpp-avt th { padding:2px !important; }
    .fpp-avt tbody td { height:34px; }
    .fpp-avt tr > :first-child { width:46px; font-size:12px; text-align:right; padding-right:4px !important; }
    .fpp-avt thead th { font-size:12px; line-height:1.2; text-align:center; }
    .fpp-avhelp { font-size:13px; color:#555; margin:8px 0; display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
    .fpp-avhelp span::before { content:''; display:inline-block; width:12px; height:12px; border-radius:3px; margin-right:4px; vertical-align:-1px; border:1px solid #ccc; }
    .fpp-avhelp .g::before { background:#28a745; } .fpp-avhelp .r::before { background:#dc3545; } .fpp-avhelp .w::before { background:#fff; }
    .fpp-avbar { position:fixed !important; left:0; right:0; bottom:0; z-index:9998; background:#fff; border-top:1px solid #e2e5ea; padding:10px 12px calc(10px + env(safe-area-inset-bottom)) !important; margin:0 !important; display:flex !important; gap:10px; align-items:center; justify-content:flex-end; }
    .fpp-avbar .msg { flex:1; font-size:14px; font-weight:700; color:#a85a00; }
    body.fpp-hasavbar { padding-bottom:84px; }
    .fpp-avx { width:100% !important; table-layout:fixed; } .fpp-avx td, .fpp-avx th { padding:2px !important; text-align:center; }
    .fpp-avx tr > :first-child { width:46px; font-size:12px; text-align:right; }
    .fpp-avx select { width:100% !important; min-width:0 !important; font-size:12px !important; padding:4px 1px !important; height:auto !important; background-image:none !important; }
  `);
  try {
  if (/\/fleet-driver-pages\/availability/.test(path)) {
    const grid = $$('table').find((t) => /\d{1,2}:\d{2}\s*(am|pm)/i.test(txt(t)));
    if (grid) {
      grid.classList.add('fpp-avt');
      // 8:00am -> 08:00, kop 'Ma 23-11-2026' -> 'Ma' + '23'
      $$('tbody tr > :first-child', grid).forEach((c) => { const m = /(\d{1,2}):(\d{2})\s*(am|pm)/i.exec(txt(c)); if (m) { let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; c.textContent = String(h).padStart(2, '0') + ':' + m[2]; } });
      $$('thead th, tr:first-child th', grid).forEach((h) => { const m = /^(\w{2})\s*(\d{2})-\d{2}-\d{4}/.exec(txt(h)); if (m) h.innerHTML = `<b>${m[1]}</b><br>${+m[2]}`; });
      const help = document.createElement('div'); help.className = 'fpp-avhelp';
      help.innerHTML = '<span class="g">Beschikbaar</span><span class="r">Niet</span><span class="w">Leeg</span><em style="flex-basis:100%;font-style:normal">Tik om te wisselen. Blok in één keer: tik het begin, dan het einde.</em>';
      grid.parentElement.insertBefore(help, grid);
      const stateOf = (c) => getComputedStyle(c).backgroundColor;
      const extra = $$('table').find((t) => /Alternatieve/i.test(txt(t)));
      if (extra) {
        extra.classList.add('fpp-avx');
        $$('tbody tr > :first-child', extra).forEach((c) => { if (/start/i.test(txt(c))) c.textContent = 'Start'; else if (/eind/i.test(txt(c))) c.textContent = 'Eind'; });
      }
      const snap = () => $$('tbody td', grid).map(stateOf).join('') + '|' + (extra ? $$('select', extra).map((x) => x.value).join(',') : '');
      const start = snap();
      const save = $$('button').find((b) => /^Opslaan/.test(txt(b)));
      if (save) {
        // de knoppen blijven op hun eigen plek in het formulier; alleen vastgezet onderin beeld
        const bar = save.parentElement; bar.classList.add('fpp-avbar'); bar.insertAdjacentHTML('afterbegin', '<span class="msg"></span>');
        document.body.classList.add('fpp-hasavbar');
        const upd = () => { $('.msg', bar).textContent = snap() !== start ? 'Nog niet opgeslagen' : ''; };
        new MutationObserver(() => setTimeout(upd, 30)).observe(grid, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
        if (extra) extra.addEventListener('change', upd);
      }
    }
  }
  } catch (e) { fppErr(e); }

  // ---------- 1e. Werktijden: uren per week + wat er met je vertragingen is gebeurd ----------
  try {
  if (/\/fleet-driver-pages\/work-logs/.test(path)) {
    const num = (x) => parseFloat((x || '').replace(',', '.')) || 0;
    const days = $$('table tbody tr').map((tr) => { const td = $$('td', tr).map(txt); const m = /(\d{2})-(\d{2})-(\d{4}) (\d{2}:\d{2})/.exec(td[1] || ''); return m ? { d: new Date(+m[3], +m[2] - 1, +m[1]), dk: `${m[1]}-${m[2]}-${m[3]}`, a: m[4], b: (td[2] || '').slice(-5), vt: num(td[3]), net: num(td[6]) } : null; }).filter(Boolean);
    if (days.length) {
      const box = document.createElement('div'); box.className = 'fpp-card'; box.innerHTML = '<b>Uren laden…</b>';
      const tbl = $('table'); tbl.parentElement.insertBefore(box, tbl);
      const wk = (d) => { const t = new Date(d); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t; };
      fetch('/myadmin/fleet-driver-pages/transport-delays', { credentials: 'same-origin' }).then((r) => r.text()).then((h) => {
        const doc = new DOMParser().parseFromString(h, 'text/html');
        const dl = Array.from(doc.querySelectorAll('table tbody tr')).map((tr) => { const td = Array.from(tr.querySelectorAll('td')).map(txt); const m = /(\d{2}-\d{2}-\d{4}) (\d{2}:\d{2})/.exec(td[2] || ''); const mm = /(\d+) uur (\d+) minuut/.exec(td[4] || ''); return m ? { dk: m[1], a: m[2], b: (td[3] || '').slice(-5), plate: (td[1] || '').replace(/^NL\s*/, ''), min: mm ? +mm[1] * 60 + +mm[2] : 0, st: td[5] || '', add: td[6] || '' } : null; }).filter(Boolean);
        const weeks = [];
        days.forEach((x) => { const k = +wk(x.d); let w = weeks.find((y) => y.k === k); if (!w) weeks.push(w = { k, days: [] }); w.days.push(x); });
        const f = (h0) => `${Math.floor(h0)}:${String(Math.round((h0 % 1) * 60)).padStart(2, '0')}`;
        box.innerHTML = weeks.map((w) => {
          const tot = w.days.reduce((a, x) => a + x.net, 0);
          return `<div style="display:flex;justify-content:space-between;font-weight:800;margin-top:8px"><span>Week ${new Date(w.k).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}</span><span>${f(tot)} uur</span></div>` + w.days.map((x) => {
            const my = dl.filter((y) => y.dk === x.dk);
            const pend = my.filter((y) => /aangeboden/i.test(y.st)), nee = my.filter((y) => /nee/i.test(y.add)), sum = (a) => a.reduce((s0, y) => s0 + y.min, 0);
            return `<div style="border-top:1px solid #eee;padding:6px 0;font-size:14px"><div style="display:flex;justify-content:space-between"><span>${x.d.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })} · ${x.a}–${x.b}</span><b>${f(x.net)}</b></div>
              <div style="color:#666">${my.length ? `${my.length} vertraging${my.length > 1 ? 'en' : ''} (${sum(my)} min) · erbij in uren: ${x.vt ? f(x.vt) : '0:00'}` : 'Geen vertragingen'}</div>
              ${pend.length ? `<div style="color:#a85a00">In behandeling: ${pend.length} (${sum(pend)} min)</div>` : ''}
              ${nee.map((y) => `<div style="color:#c62828">Niet meegeteld: ${esc(y.plate)} ${y.a}–${y.b} (${y.min} min)</div>`).join('')}</div>`;
          }).join('');
        }).join('');
      }).catch(() => { box.remove(); });
    }
  }
  } catch (e) { fppErr(e); }

  // ---------- 2. Werkbon: samenvatting bovenaan ----------
  try {
  if (/\/work-orders\/\d+\/show/.test(path)) {
    // Lees label/waarde-paren binnen een sectie (kop h3)
    function section(headingText) {
      const h = $$('h3').find((x) => txt(x).startsWith(headingText));
      if (!h) return {};
      const box = h.nextElementSibling;
      const out = {};
      if (!box) return out;
      Array.from(box.children).forEach((row) => {
        if (row.children.length >= 2) out[txt(row.children[0])] = { text: txt(row.children[1]), el: row.children[1] };
      });
      return out;
    }
    const basics = section('Basics');
    const overig = section('Overig');
    const inname = section('Inname');
    const afl = section('Aflevering');
    const v = (o, k) => (o[k] && o[k].text && o[k].text !== '-' ? o[k].text : '');
    const tel = (n) => (n ? `<a href="tel:${esc(n.replace(/[^\d+]/g, ''))}">${esc(n)}</a>` : '-');
    const maps = (a, pc, c) =>
      a ? `<a target="_blank" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a}, ${pc}, ${c}`)}">${esc(`${a}, ${c}`)}</a>` : '-';

    const block = (title, o, pre) => {
      const name = [v(o, `${pre} Voornaam`) || v(o, `${pre} Voorletters`), v(o, `${pre} Achternaam`)].filter(Boolean).join(' ');
      const p = title === 'Inname' ? 'Innamelocatie' : 'Afleverlocatie';
      const when = title === 'Inname' ? ['Innamedatum en -tijd', 'Uiterste Innamedatum en -tijd'] : ['Afleverdatum en -tijd', 'Uiterste Afleverdatum en -tijd'];
      const opm = v(o, title === 'Inname' ? 'Inname Opmerkingen' : 'Afleverlocatie Opmerkingen');
      if (!v(o, when[0]) && !v(o, `${p} Adres`)) return ''; // leeg blok niet tonen
      // oude blokken (bijv. een inname van weken geleden) niet tonen
      const dm = /(\d{2})-(\d{2})-(\d{4})/.exec(v(o, when[1]) || v(o, when[0]));
      if (dm) { const d = new Date(+dm[3], +dm[2] - 1, +dm[1], 23, 59); if (d < new Date(Date.now() - 864e5)) return ''; }
      return `<hr style="margin:8px 0">
        <div class="fpp-row"><b>${title}</b><span><strong>${esc(v(o, when[0]))} – ${esc((v(o, when[1]).split(' ')[1]) || '')}</strong></span></div>
        <div class="fpp-row"><b>Waar</b><span>${esc(v(o, `${p} Naam`))}<br>${maps(v(o, `${p} Adres`), v(o, `${p} Postcode`), v(o, `${p} Plaats`))}</span></div>
        <div class="fpp-row"><b>Contact</b><span>${esc(v(o, `${p} Contactpersoon`) || name || '-')} · ${tel(v(o, `${p} Telefoon`) || v(o, 'Telefoon'))}</span></div>
        ${opm ? `<div class="fpp-row"><b>Let op</b><span class="fpp-warn">${esc(opm)}</span></div>` : ''}`;
    };

    const card = document.createElement('div');
    card.className = 'fpp-card';
    card.fppNotes = (parseWorkOrder(document).notes || []);
    card.innerHTML = `
      <div class="fpp-notes-box"></div>
      <h4><span class="fpp-plate">${esc(v(basics, 'Kenteken').replace(/^NL\s*/, ''))}</span>
          <span>${esc(v(basics, 'Merk'))} ${esc(v(basics, 'Model'))}</span>
          <span style="font-weight:400;color:#666">${esc(v(basics, 'Kleur'))} · ${esc(v(basics, 'Brandstoftype'))}</span></h4>
      ${v(overig, 'Stallingslocatie') ? `<div class="fpp-row"><b>Stalling</b><span>${esc(v(overig, 'Stallingslocatie'))}</span></div>` : ''}
      ${v(overig, 'Pincode') ? `<div class="fpp-row"><b>Pincode</b><span><strong>${esc(v(overig, 'Pincode'))}</strong></span></div>` : ''}
      ${v(overig, 'Opmerkingen') ? `<div class="fpp-row"><b>Opm.</b><span>${esc(v(overig, 'Opmerkingen'))}</span></div>` : ''}
      ${block('Inname', inname, 'Ex-berijder')}
      ${block('Aflevering', afl, 'Nieuwe berijder')}
      ${/Elektriciteit/i.test(v(basics, 'Brandstoftype')) ? '<div class="fpp-row"><b>EV</b><span>Min. 25% bij afleveren, anders Fleetport bellen.</span></div>' : ''}
      <div class="fpp-row"><b>Check</b><span>Rijbewijsnummer vastleggen bij aflevering.</span></div>`;
    const acties = $$('a').find((a) => txt(a).startsWith('Acties'));
    const actiesBox = acties && acties.parentElement;
    if (actiesBox && actiesBox.parentElement) actiesBox.insertAdjacentElement('beforebegin', card);
    else { const h1 = $('h1'); (h1 && h1.parentElement ? h1.parentElement : document.body).insertAdjacentElement('afterend', card); }
    renderNotes(card);

    // Foto's standaard inklappen (zelfde knop als de site, gewoon als gebruiker klikken)
    const fotoHdr = $$('div').find((d) => txt(d) === "Foto's" && d.getAttribute('class'));
    if (fotoHdr && fotoHdr.nextElementSibling && fotoHdr.nextElementSibling.offsetHeight > 0) fotoHdr.click();
  }
  } catch (e) { fppErr(e); }

  // ---------- 2b. Wizards: alle foto's vooraf maken, daarna per stap automatisch plaatsen ----------
  // Foto's blijven alleen op je telefoon (IndexedDB) tot ze via Fleetports eigen uploadveld gaan.
  const PHOTO_SLOTS = {
    delivery: ['Linksvoor BIJ AFLEVEREN', 'Rechtsvoor', 'Rechtsachter', 'Linksachter', 'Midden console',
      'Kilometerstand + tankinhoud met stuur', 'Documenten en sleutels op bijrijdersstoel'],
    intake: ['Linksvoor bij ophalen', 'Rechtsvoor', 'Rechtsachter', 'Linksachter', 'Midden console',
      'Kilometerstand + tankinhoud met stuur', 'Documenten en sleutels op bijrijdersstoel'],
  };
  const SLOT_WORDS = ['linksvoor', 'rechtsvoor', 'rechtsachter', 'linksachter', 'console', 'kilometer', 'documenten'];
  const slotKey = (label) => {
    const l = label.toLowerCase();
    return SLOT_WORDS.find((w) => l.includes(w)) || l.replace(/[^a-z0-9]+/g, '-');
  };
  const noIcons = (s) => s.replace(/[\u{E000}-\u{F8FF}\u{F0000}-\u{FFFFD}]/gu, '').replace(/\s+/g, ' ').trim();
  const kindOf = (p) => (/deliver/i.test(p) ? 'delivery' : 'intake');
  const learnedSlots = (kind) => {
    try { const l = JSON.parse(localStorage.getItem('fpp-slots-' + kind) || 'null'); if (l && l.length) return l; } catch (e) {}
    return PHOTO_SLOTS[kind];
  };

  // kleine IndexedDB-wrapper
  const idb = (() => {
    let dbp;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open('fpp', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const tx = async (mode, fn) => {
      const db = await open();
      return new Promise((res, rej) => {
        const t = db.transaction('photos', mode); const st = t.objectStore('photos');
        const out = fn(st); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error);
      });
    };
    return {
      get: (k) => tx('readonly', (s) => s.get(k)),
      set: (k, v) => tx('readwrite', (s) => s.put(v, k)),
      del: (k) => tx('readwrite', (s) => s.delete(k)),
      keys: () => tx('readonly', (s) => s.getAllKeys()),
    };
  })();
  const pKey = (wo, kind, slot) => `${wo}|${kind}|${slot}`;

  // opruimen: alles ouder dan 2 dagen
  idb.keys().then(async (keys) => {
    for (const k of keys || []) { const v = await idb.get(k); if (!v || Date.now() - v.t > 2 * 864e5) await idb.del(k); }
  }).catch(() => {});

  // Fotomodus: lijst met alle posities, één tik per foto, aan het eind overzicht met opnieuw maken
  async function openCapture(wo, kind, plate) {
    const slots = learnedSlots(kind);
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#111;color:#fff;overflow:auto;padding:14px;font-size:15px';
    document.body.appendChild(ov);
    const cam = document.createElement('input');
    cam.type = 'file'; cam.accept = 'image/*'; cam.setAttribute('capture', 'environment'); cam.style.display = 'none';
    ov.appendChild(cam);
    let target = null;
    const urls = [];

    async function render() {
      urls.forEach((u) => URL.revokeObjectURL(u)); urls.length = 0;
      const data = await Promise.all(slots.map((s) => idb.get(pKey(wo, kind, slotKey(s)))));
      const next = slots.findIndex((s, i) => !data[i]);
      const done = data.filter(Boolean).length;
      ov.innerHTML = '';
      ov.appendChild(cam);
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="font-size:18px">${kind === 'delivery' ? 'Afleveren' : 'Ophalen'} ${esc(plate || '')}</b>
          <button id="fpp-x" style="background:none;border:0;color:#fff;width:40px;height:40px">${I.close}</button>
        </div>
        <div style="margin:4px 0 12px;color:#bbb">${done}/${slots.length} foto's · tik op een foto om hem opnieuw te maken</div>
        ${next >= 0 ? `<button id="fpp-next" style="width:100%;padding:18px;border:0;border-radius:14px;background:#f28c00;color:#fff;font-size:18px;font-weight:700;margin-bottom:14px">${I.camera} ${esc(slots[next])}</button>`
          : `<div style="padding:14px;border-radius:12px;background:#1a7f37;margin-bottom:14px;font-weight:600">Alles gemaakt. Controleer de foto's hieronder, dan door de wizard.</div>`}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px" id="fpp-grid"></div>
        <button id="fpp-ready" style="width:100%;padding:14px;margin-top:14px;border:1px solid #555;border-radius:12px;background:#222;color:#fff;font-size:16px">Klaar</button>
        <button id="fpp-wipe" style="width:100%;padding:10px;margin-top:8px;border:0;background:none;color:#f88">Alle foto's van deze rit wissen</button>`;
      ov.appendChild(wrap);
      const grid = $('#fpp-grid', ov);
      slots.forEach((s, i) => {
        const cell = document.createElement('div');
        cell.style.cssText = 'background:#222;border-radius:10px;overflow:hidden;cursor:pointer';
        let img = '<div style="aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;color:#777;font-size:30px">${I.camera}</div>';
        if (data[i]) { const u = URL.createObjectURL(data[i].blob); urls.push(u); img = `<img src="${u}" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block">`; }
        cell.innerHTML = `${img}<div style="padding:6px 8px;font-size:12px">${data[i] && data[i].uploaded ? I.check + ' ' : ''}${esc(s)}</div>`;
        cell.onclick = () => { target = s; cam.click(); };
        grid.appendChild(cell);
      });
      $('#fpp-x', ov).onclick = $('#fpp-ready', ov).onclick = () => { urls.forEach((u) => URL.revokeObjectURL(u)); ov.remove(); location.reload(); };
      const nb = $('#fpp-next', ov); if (nb) nb.onclick = () => { target = slots[next]; cam.click(); };
      $('#fpp-wipe', ov).onclick = async () => {
        if (!confirm("Alle foto's van deze rit wissen?")) return;
        for (const s of slots) await idb.del(pKey(wo, kind, slotKey(s)));
        render();
      };
    }
    cam.onchange = async () => {
      const f = cam.files && cam.files[0];
      if (f && target) await idb.set(pKey(wo, kind, slotKey(target)), { blob: f, name: f.name || 'foto.jpg', type: f.type || 'image/jpeg', label: target, t: Date.now(), uploaded: false });
      cam.value = '';
      render();
    };
    render();
  }

  // In de wizard: foto automatisch in het uploadveld zetten
  try {
  if (/\/wizard\/\d+\//.test(path)) {
    const wo = (path.match(/work-orders\/(\d+)/) || [])[1];
    const kind = kindOf(path);
    if (!/wizard_command/.test(location.search)) logEvent((path.match(/\/wizard\/(\d+)\//) || [])[1], kind === 'delivery' ? 'aDel' : 'aPick');
    // Handtekening-stap: niets aanpassen, Fleetports eigen scherm blijft precies zoals het is
    const isSign = !!$('canvas') || /handtekening|signature|onderteken/i.test(txt($('main') || document.body).slice(0, 4000));
    if (isSign) throw 'sign';
    const input = $('input[type=file]');
    const fwd = $('a[href*="wizard_command=forward"]');
    // Uploads volgen: een klein stukje code in de pagina telt lopende POST-verzoeken met een bestand.
    // Zo weten we zeker dat Fleetport de foto heeft ontvangen voordat er verder wordt gegaan.
    const root = document.documentElement;
    if (input && !root.dataset.fppHook) {
      const sc = document.createElement('script');
      sc.textContent = `(function(){var r=document.documentElement;r.dataset.fppHook='1';r.dataset.fppUp='0';
        function up(d){r.dataset.fppUp=String(Math.max(0,(+r.dataset.fppUp||0)+d));}
        function isFile(b){try{return b&&(b instanceof FormData||b instanceof Blob);}catch(e){return false;}}
        var X=XMLHttpRequest.prototype,o=X.open,s=X.send;
        X.open=function(m){this.__fpp=/post|put/i.test(m);return o.apply(this,arguments);};
        X.send=function(b){if(this.__fpp&&isFile(b)){var x=this;up(1);x.addEventListener('loadend',function(){up(-1);if(x.status>=200&&x.status<400)r.dataset.fppOk=Date.now();else r.dataset.fppErr=Date.now();});}return s.apply(this,arguments);};
        if(window.fetch){var f=window.fetch;window.fetch=function(u,i){if(i&&/post|put/i.test(i.method||'')&&isFile(i.body)){up(1);return f.apply(this,arguments).then(function(res){up(-1);if(res.ok)r.dataset.fppOk=Date.now();else r.dataset.fppErr=Date.now();return res;},function(e){up(-1);r.dataset.fppErr=Date.now();throw e;});}return f.apply(this,arguments);};}
      })();`;
      (document.head || root).appendChild(sc); sc.remove();
    }
    const hooked = () => root.dataset.fppHook === '1';
    const uploading = () => +(root.dataset.fppUp || 0) > 0;
    // nooit verder (ook niet met je eigen tik) zolang er nog een foto onderweg is
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href*="wizard_command=forward"]');
      if (a && uploading()) { e.preventDefault(); e.stopPropagation(); toast('Foto wordt nog geüpload. Even wachten, dan Verder.', 3000); }
    }, true);
    const plate = txt($$('a').find((a) => /work-orders\/\d+\/show/.test(a.href)));
    const AUTO = localStorage.getItem('fpp-auto') !== '0'; // standaard aan
    css(`
      .fpp-big-ans { min-height:54px !important; font-size:18px !important; font-weight:700 !important; }
      .fpp-wbar { display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12px; color:#666; margin:6px 0; }
      .fpp-wbar a { color:#a85a00 !important; }
      .fpp-shoot { display:flex; align-items:center; justify-content:center; gap:10px; width:100%; padding:18px; border:0; border-radius:14px; background:#f28c00; color:#fff; font-size:18px; font-weight:800; margin:10px 0 4px; }
      .fpp-shoot .fpp-i { width:24px; height:24px; }
    `);
    const autoToggle = () => `<a href="#" data-auto>Automatisch verder: <b>${AUTO ? 'aan' : 'uit'}</b></a>`;
    const bindAuto = (root) => { const t = $('[data-auto]', root); if (t) t.onclick = (e) => { e.preventDefault(); localStorage.setItem('fpp-auto', AUTO ? '0' : '1'); location.reload(); }; };
    const goNext = (ms) => { if (AUTO && fwd) setTimeout(() => fwd.click(), ms || 700); };
    // Verder-knop in duimbereik
    if (fwd) {
      const d = document.createElement('div'); d.className = 'fpp-dock';
      d.innerHTML = `<button type="button" style="justify-content:center;background:#1f2937">Verder ${I.chev.replace('<svg', '<svg style="transform:rotate(-90deg)"')}</button>`;
      document.body.appendChild(d); document.body.classList.add('fpp-has-dock');
      $('button', d).onclick = () => { if (uploading()) { toast('Foto wordt nog geüpload. Even wachten, dan Verder.', 3000); return; } fwd.click(); };
    }

    // Check-stappen (Ja / Nee / Nvt): grote knoppen, na antwoord automatisch verder
    const answers = $$('button').filter((b) => /^(Ja|Nee|Nvt)$/.test(txt(b)));
    if (answers.length) {
      answers.forEach((b) => b.classList.add('fpp-big-ans'));
      const bar = document.createElement('div'); bar.className = 'fpp-wbar';
      bar.innerHTML = `<span>${AUTO ? 'Bij Ja of Nvt gaat hij vanzelf verder' : 'Tik je antwoord en dan Verder'}</span>${autoToggle()}`;
      answers[0].parentElement.insertAdjacentElement('afterend', bar); bindAuto(bar);
      // al ingevuld en niet aan te passen (grijs)? Dan na een korte pauze vanzelf door
      if (AUTO && answers.every((b) => b.disabled)) {
        bar.firstElementChild.innerHTML = 'Al ingevuld · gaat zo verder <a href="#" data-stop>stop</a>';
        const tm = setTimeout(() => fwd && fwd.click(), 1500);
        $('[data-stop]', bar).onclick = (e) => { e.preventDefault(); clearTimeout(tm); bar.firstElementChild.textContent = 'Gestopt · tik zelf Verder'; };
      }
      answers.forEach((b) => b.addEventListener('click', () => {
        // bij "Nee" vraagt Fleetport soms om extra actie (bericht, foto): dan niet automatisch door
        if (b.disabled || txt(b) === 'Nee') return;
        // wachten tot de site het antwoord heeft verwerkt (knop verandert van stijl/status), dan pas verder
        const before = b.className + '|' + b.getAttribute('aria-pressed') + '|' + b.disabled;
        const t0 = Date.now();
        const iv = setInterval(() => {
          const now = b.className + '|' + b.getAttribute('aria-pressed') + '|' + b.disabled;
          if (now !== before) { clearInterval(iv); goNext(1000); }
          else if (Date.now() - t0 > 6000) clearInterval(iv);
        }, 200);
      }));
    }

    if (input && wo) {
      // label van deze fotostap bepalen
      let el = input, label = '';
      for (let i = 0; i < 6 && el && !label; i++) {
        el = el.parentElement;
        label = noIcons(txt(el).replace(/Kies Bestand|Browse/g, ''));
      }
      label = label.replace(/^Foto's\s*/, '');
      // geleerde volgorde bijwerken (voor een volgende keer)
      const learned = learnedSlots(kind).slice();
      if (label && !learned.some((s) => slotKey(s) === slotKey(label))) { learned.push(label); localStorage.setItem('fpp-slots-' + kind, JSON.stringify(learned)); }
      const idx = learnedSlots(kind).findIndex((x) => slotKey(x) === slotKey(label));
      const total = learnedSlots(kind).length;

      // camera direct openen in plaats van de bestandskeuze (één tik minder per foto)
      if (!input.getAttribute('capture')) input.setAttribute('capture', 'environment');
      if (!input.getAttribute('accept')) input.setAttribute('accept', 'image/*');

      const group = input.closest('div').parentElement.parentElement;
      const visibleMarks = () => $$('*', group).filter((x) => x.offsetParent !== null && ((x.children.length === 0 && /[\u{E000}-\u{F8FF}\u{F0000}-\u{FFFFD}]/u.test(x.textContent)) || x.tagName === 'IMG')).length;
      // na een upload (door jou of het script): wachten op bevestiging van Fleetport, dan verder
      function watchUpload(st, onOk) {
        const t0 = Date.now(), before = visibleMarks();
        let seen = false;
        const iv = setInterval(() => {
          if (hooked()) {
            if (uploading()) { seen = true; st.textContent = 'Uploaden… niet op Verder tikken'; return; }
            const ok = +(root.dataset.fppOk || 0), err = +(root.dataset.fppErr || 0);
            if (err > t0 && err >= ok) { clearInterval(iv); st.innerHTML = '<span class="fpp-warn">Upload mislukt. Maak de foto opnieuw.</span>'; return; }
            if (ok > t0 && seen) {
              clearInterval(iv);
              if (onOk) onOk();
              // pas door als ook de foto zichtbaar in de lijst staat
              const wait = setInterval(() => { if (visibleMarks() > before || Date.now() - ok > 4000) { clearInterval(wait); st.innerHTML = `<span class="fpp-ok">${I.check} Geüpload.</span> ${AUTO ? 'Volgende stap…' : 'Tik Verder.'}`; goNext(1200); } }, 300);
              return;
            }
          }
          // zonder bevestiging nooit vanzelf door
          if (Date.now() - t0 > 4000 && !st.dataset.hint) { st.dataset.hint = '1'; st.textContent = 'Check of de foto in de lijst staat en tik dan zelf Verder.'; }
          if (Date.now() - t0 > 120000) clearInterval(iv);
        }, 300);
      }

      const banner = document.createElement('div');
      banner.className = 'fpp-card';
      input.closest('div').parentElement.insertAdjacentElement('afterend', banner);
      const key = pKey(wo, kind, slotKey(label));
      idb.get(key).then(async (rec) => {
        const head = `<div class="fpp-wbar"><span>Foto ${idx + 1} van ${total} · <b>${esc(label)}</b></span>${autoToggle()}</div>`;
        if (!rec) {
          banner.innerHTML = `${head}<button class="fpp-shoot" type="button">${I.camera} Maak foto</button>
            <div id="fpp-st" style="font-size:13px;color:#666"></div>
            <a href="#" data-batch style="font-size:12px;color:#888 !important">Liever alle foto's eerst rondlopend maken?</a>`;
          bindAuto(banner);
          $('.fpp-shoot', banner).onclick = () => input.click();
          $('[data-batch]', banner).onclick = (e) => { e.preventDefault(); openCapture(wo, kind, plate); };
          const st = $('#fpp-st', banner);
          input.addEventListener('change', () => { if (input.files && input.files.length) { st.textContent = 'Uploaden…'; watchUpload(st); } });
          return;
        }
        if (rec.uploaded) { banner.innerHTML = `${head}${I.check} <b>${esc(label)}</b> is eerder geplaatst. Staat hij in de lijst? Tik dan Verder.`; bindAuto(banner); return; }
        const u = URL.createObjectURL(rec.blob);
        banner.innerHTML = `${head}<img src="${u}" style="width:100%;max-height:220px;object-fit:cover;border-radius:8px">
          <div id="fpp-st" style="margin-top:4px">Foto wordt geplaatst…</div>`;
        bindAuto(banner);
        const st = $('#fpp-st', banner);
        try {
          const dt = new DataTransfer();
          dt.items.add(new File([rec.blob], rec.name, { type: rec.type, lastModified: rec.t }));
          input.files = dt.files;
          watchUpload(st, async () => { rec.uploaded = true; await idb.set(key, rec); });
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) {
          st.innerHTML = '<span class="fpp-warn">Automatisch plaatsen lukt niet in deze browser. Tik op het uploadveld en kies de foto.</span>';
        }
      });
    }

    // Werkbon-stap in de wizard: cijfertoetsenbord voor km-stand en rijbewijsnummer
    ['Kilometerstand', 'Rijbewijsnummer'].forEach((lb) => {
      const f = fieldsFor(lb)[0];
      if (f && !f.disabled) { f.setAttribute('inputmode', 'numeric'); f.style.fontSize = '18px'; f.style.minHeight = '44px'; }
    });

    // Laatste stap (werkbon): foto's van deze rit opruimen zodra alles geplaatst is
    if (!input && $$('h3').some((h) => txt(h) === 'Basics') && wo) {
      Promise.all(learnedSlots(kind).map((s) => idb.get(pKey(wo, kind, slotKey(s))))).then(async (recs) => {
        if (recs.every((r) => !r || r.uploaded)) for (const s of learnedSlots(kind)) await idb.del(pKey(wo, kind, slotKey(s)));
      });
    }
  }
  } catch (e) { if (e !== 'sign') fppErr(e); }

  // ---------- 3. Vertraging: invulhulp ----------
  try {
  if (/\/transports\/\d+\/delays/.test(path)) {
    const timeInputs = fieldsFor('Starttijd / Eindtijd');
    const reason = fieldsFor('Reden vertraging')[0];
    const note = fieldsFor('Opmerking Fleetdriver')[0];
    if (timeInputs.length >= 2 && reason) {
      const presets = [
        ['File', 'Ik had file onderweg, waardoor ik vertraging kreeg'],
        ['Vertraging bus', 'De bus had vertraging, stond te wachten bij de halte'],
        ['Bus viel uit', 'Bus kwam niet door storingen, dus moest wachten op de volgende bus'],
        ['Auto nog niet klaar', 'De medewerkers moesten de auto nog halen dus ik moest wachten'],
        ['Inname deed langzaam', 'Ik moest wachten bij de inname locatie totdat er iemand kwam helpen'],
        ['Opladen bij Fastned', 'Ik moest van de opdracht laden, dat bij Fastned gedaan'],
        ['Door de wasstraat', 'Moest van opdrachtgever door de wasstraat'],
        ['Afslag gemist', 'Had de afslag gemist, dus moest omrijden'],
        ['Verslapen', 'Ben door mn wekker heen geslapen, dus neem de volgende optie qua ov'],
      ];
      const panel = document.createElement('div');
      panel.className = 'fpp-card fpp-panel';
      panel.innerHTML = `
        <h4>${I.clock} Vertraging snel invullen</h4>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <label>Start<input type="time" id="fpp-s"></label>
          <label>Eind<input type="time" id="fpp-e"></label>
        </div>
        <label style="display:flex;gap:6px;align-items:center;margin-top:6px">
          <input type="checkbox" id="fpp-12"> Ophalen: eerste 12 min telt niet mee
        </label>
        <div id="fpp-dur" style="margin:6px 0"></div>
        <div class="fpp-chips">${presets.map((p, i) => `<span class="fpp-chip" data-i="${i}">${esc(p[0])}</span>`).join('')}</div>
        <label>Titel<input type="text" id="fpp-t" placeholder="Korte omschrijving"></label>
        <label>Details<textarea id="fpp-d" rows="3"></textarea></label>
        <button class="fpp-main" id="fpp-go" type="button">Invullen in formulier ↓</button>
        <div style="font-size:12px;color:#666;margin-top:6px">Vult alleen de velden in. Controleer en druk zelf op <b>Opslaan</b>.</div>`;
      // boven het hele formulier plaatsen (kop "Vertraging toevoegen"), anders boven het eerste tijdveld
      const formHead = $$('h1,h2,h3,h4,h5,div,span').find((x) => txt(x) === 'Vertraging toevoegen');
      let anchorEl = formHead || timeInputs[0];
      if (!formHead) { for (let k = 0; k < 3 && anchorEl.parentElement; k++) anchorEl = anchorEl.parentElement; }
      anchorEl.insertAdjacentElement('beforebegin', panel);

      const s = $('#fpp-s', panel), e = $('#fpp-e', panel), c12 = $('#fpp-12', panel), dur = $('#fpp-dur', panel);
      const t = $('#fpp-t', panel), d = $('#fpp-d', panel);
      const calc = () => {
        let a = toMin(s.value), b = toMin(e.value);
        if (a == null || b == null) { dur.textContent = ''; return null; }
        if (c12.checked) a += 12;
        let m = b - a; if (m < 0) m += 1440;
        dur.innerHTML = m >= 10
          ? `<span class="fpp-ok">${m} min vertraging (${toHHMM(a)}–${toHHMM(b)})</span>`
          : `<span class="fpp-warn">${m} min — onder 10 min telt niet mee</span>`;
        return { start: toHHMM(a), end: toHHMM(b), m };
      };
      [s, e, c12].forEach((x) => x.addEventListener('input', calc));
      $$('.fpp-chip', panel).forEach((ch) =>
        ch.addEventListener('click', () => {
          $$('.fpp-chip', panel).forEach((x) => x.classList.remove('on'));
          ch.classList.add('on');
          const p = presets[+ch.dataset.i];
          t.value = p[0];
          d.value = p[1];
          if (p[0] === 'Ophalen duurde langer') { c12.checked = true; calc(); }
        })
      );
      // Klaargezette vertragingen (uit "Vertragingen" in de dagkop)
      const tid = (path.match(/transports\/(\d+)/) || [])[1];
      let queue = []; try { queue = JSON.parse(localStorage.getItem('fpp-q-' + tid) || '[]'); } catch (err) {}
      // al ingevoerde vertragingen op deze pagina: klaargezette die daarmee overlappen tellen als ingevuld
      const have = findLabel('Starttijd', document, true).map((l) => {
        const a0 = toMin((txt(l.nextElementSibling).match(/\d{1,2}:\d{2}/) || [])[0]);
        const el = findLabel('Eindtijd', l.parentElement.parentElement || document);
        const b0 = el ? toMin((txt(el.nextElementSibling).match(/\d{1,2}:\d{2}/) || [])[0]) : null;
        return a0 != null && b0 != null ? [a0, b0] : null;
      }).filter(Boolean);
      queue.forEach((q) => { if (have.some(([a0, b0]) => toMin(q.start) < b0 && toMin(q.end) > a0)) q.done = true; });
      try { if (queue.some((x) => !x.done)) localStorage.setItem('fpp-q-' + tid, JSON.stringify(queue)); else if (queue.length) localStorage.removeItem('fpp-q-' + tid); } catch (err) {}
      if (queue.length) {
        const qb = document.createElement('div');
        qb.className = 'fpp-card';
        const draw = () => {
          qb.innerHTML = `<h4>${I.clock} Klaargezet voor deze rit</h4>${queue.map((q, k) => `<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px solid #eee">
            <div><b>${esc(q.start)}–${esc(q.end)}</b> · ${q.min} min<br><span style="font-size:13px">${esc(q.title)}</span></div>
            <span style="display:flex;gap:6px;flex:none"><button class="fpp-chip ${q.done ? '' : 'on'}" data-q="${k}" type="button">${q.done ? 'Opnieuw' : 'Invullen'}</button><button class="fpp-chip" data-rm="${k}" type="button">Weg</button></span></div>`).join('')}
            <div style="font-size:12px;color:#666;margin-top:6px">Tik Invullen, controleer het formulier en druk op <b>Opslaan</b>. Daarna de volgende.</div>`;
          $$('[data-rm]', qb).forEach((b) => (b.onclick = () => {
            queue.splice(+b.dataset.rm, 1);
            try { if (queue.some((x) => !x.done)) localStorage.setItem('fpp-q-' + tid, JSON.stringify(queue)); else localStorage.removeItem('fpp-q-' + tid); } catch (err) {}
            if (queue.length) draw(); else qb.remove();
          }));
          $$('[data-q]', qb).forEach((b) => (b.onclick = () => {
            const q = queue[+b.dataset.q];
            s.value = q.start; e.value = q.end; c12.checked = false; t.value = q.title; d.value = String(q.detail || '').replace(/,?\s*(waardoor ik )?\d+ minuten( vertraging kreeg| later)?/g, (m0) => (/later/.test(m0) ? ' later' : '')).replace(/\s{2,}/g, ' ').trim();
            calc(); $('#fpp-go', panel).click();
            q.done = true;
            const left = queue.filter((x) => !x.done);
            try { if (left.length) localStorage.setItem('fpp-q-' + tid, JSON.stringify(queue)); else localStorage.removeItem('fpp-q-' + tid); } catch (err) {}
            draw();
          }));
        };
        draw();
        panel.insertAdjacentElement('beforebegin', qb);
        // klaargezette vertragingen staan bovenaan; het handmatige paneel inklappen
        const body = Array.from(panel.children).slice(1);
        body.forEach((x) => { x.style.display = 'none'; });
        const h4 = $('h4', panel); h4.style.cursor = 'pointer'; h4.innerHTML += ' <span style="font-weight:400;font-size:12px;color:#888">(tik om zelf in te vullen)</span>';
        h4.onclick = () => body.forEach((x) => { x.style.display = ''; });
      }
      $('#fpp-go', panel).addEventListener('click', () => {
        const r = calc();
        if (!r) return alert('Vul start- en eindtijd in.');
        if (r.m < 10 && !confirm(`Maar ${r.m} min. Toch invullen?`)) return;
        setValue(timeInputs[0], r.start);
        setValue(timeInputs[1], r.end);
        setValue(reason, t.value || 'Vertraging');
        if (note) setValue(note, `${d.value}\nVan ${r.start} tot ${r.end}.`.trim());
        const save = $$('button').find((x) => /Opslaan/.test(txt(x)));
        const tgt = save || reason;
        if (tgt.scrollIntoView) tgt.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (save) { save.style.boxShadow = '0 0 0 4px #f28c00'; save.style.transition = 'box-shadow .3s'; }
      });
    }
  }
  } catch (e) { fppErr(e); }
})();
