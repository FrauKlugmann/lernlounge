/* ═══ Lern-Lounge: Fortschritt auf diesem Gerät ═══
   Eine Datei für beide Seiten:
   1) In jedem Material (Video, Spickzettel, Arbeitsblatt, Nochmal erklärt, Werkstatt) merkt sie sich,
      wie weit der Schüler ist: 1 = angefangen, 2 = geschafft.
   2) Auf den Klassenseiten der Lern-Lounge lässt sie die Knöpfe heller leuchten und setzt den Haken.
   Gespeichert wird nur im Browser dieses Geräts (localStorage). Es wird nichts übertragen.

   Einbau im Material, direkt vor </body>:
     <script src="../../fortschritt.js"></script>
   Werkstatt mit eigener Regel (Beispiele):
     <script src="../../fortschritt.js" data-zaehl-sel="#bubble" data-zaehl-text="Super gerechnet"
             data-nur-wenn='[data-tab="ueb"].on' data-ab="3"></script>
     <script src="../../fortschritt.js" data-zahl-sel="#zaehler" data-ab="3"></script>
     <script src="../../fortschritt.js" data-fertig-sel="#u1task,#u2task" data-fertig-text="Stark, geschafft!"></script>
   Einbau auf der Klassenseite, direkt vor </body>:
     <script src="../fortschritt.js"></script>                                                          */
(function () {
  "use strict";
  var PRE = "mb-fortschritt:";
  var ich = document.currentScript || {};
  var opt = ich.dataset || {};

  function pfad(p) { return String(p).replace(/index\.html$/, "").replace(/\/+$/, "/"); }
  function lies(p) { try { return JSON.parse(localStorage.getItem(PRE + pfad(p)) || "null") || {}; } catch (e) { return {}; } }
  function schreib(p, d) { try { localStorage.setItem(PRE + pfad(p), JSON.stringify(d)); } catch (e) {} }

  /* ───────────────────────── Klassenseite: Knöpfe einfärben ───────────────────────── */
  var knoepfe = [].slice.call(document.querySelectorAll("a.ib[href]")).filter(function (a) { return !a.classList.contains("kn"); });
  if (knoepfe.length) {
    var HAKEN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.4 6.4l2.5 2.5 4.7-5.4' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";
    var css = document.createElement("style");
    css.textContent =
      ".ib.vi{--k:#c084fc}.ib.sp{--k:#ff7a6b}.ib.ue{--k:#4fd88a}.ib.ne{--k:#ffb347}.ib.ws{--k:#6ea0ff}.ib.hf{--k:#3fd8cf}" +
      ".ib.fs1,.ib.fs2{position:relative}" +
      ".ib.fs1{background:color-mix(in srgb,var(--k) 50%,transparent);box-shadow:0 0 8px color-mix(in srgb,var(--k) 75%,transparent)}" +
      ".ib.fs2{background:var(--k);border-color:#fff;color:#170b33;box-shadow:0 0 5px #fff,0 0 14px var(--k),0 0 24px var(--k)}" +
      ".ib.fs2::before,.ib.fs2::after{content:\"\";position:absolute;top:-7px;right:-7px;width:16px;height:16px;box-sizing:border-box}" +
      ".ib.fs2::before{border-radius:50%;background:#170b33;border:1.5px solid var(--k)}" +
      ".ib.fs2::after{background:var(--k);-webkit-mask:" + HAKEN + " center/10px 10px no-repeat;mask:" + HAKEN + " center/10px 10px no-repeat}" +
      ".ib.fsS{position:relative}" +
      ".ib.fsS::before,.ib.fsS::after{display:none}" +
      ".ib .fs-st{position:absolute;top:-8px;right:-8px;font:700 10px/1 sans-serif;letter-spacing:-1px;color:var(--k);background:#170b33;border:1.5px solid var(--k);border-radius:9px;padding:2px 4px 3px 3px}";
    document.head.appendChild(css);

    knoepfe.forEach(function (a) { a._fsTitel = a.title || ""; a._fsLabel = a.getAttribute("aria-label") || ""; });
    var zeig = function () {
      knoepfe.forEach(function (a) {
        var s = 0, st = 0;
        try { var L = lies(new URL(a.getAttribute("href"), location.href).pathname); s = L.s || 0; st = L.st || 0; } catch (e) {}
        if (a._fs === s && a._st === st) return; a._fs = s; a._st = st;
        var alt = a.querySelector(".fs-st"); if (alt) alt.remove();
        a.classList.toggle("fsS", st > 0);
        if (st > 0) { var e = document.createElement("span"); e.className = "fs-st"; e.textContent = st > 1 ? "★★" : "★"; a.appendChild(e); }
        a.classList.toggle("fs1", s === 1); a.classList.toggle("fs2", s >= 2);
        var zusatz = (s >= 2 ? " – geschafft" : s === 1 ? " – angefangen" : "") + (st > 1 ? " – alle Superprofi-Aufgaben gelöst" : st === 1 ? " – alle Profi-Aufgaben gelöst" : "");
        if (a._fsTitel) a.title = a._fsTitel + zusatz;
        if (a._fsLabel) a.setAttribute("aria-label", a._fsLabel + zusatz);
      });
    };
    zeig();
    window.addEventListener("pageshow", zeig);
    window.addEventListener("focus", zeig);
    window.addEventListener("storage", zeig);
    document.addEventListener("visibilitychange", zeig);
    setInterval(function () { if (!document.hidden) zeig(); }, 1500);
    return;
  }

  /* ───────────────────────── Material: Fortschritt merken ───────────────────────── */
  var HIER = location.pathname;
  var D = lies(HIER); D.s = D.s || 0; D.d = D.d || {};
  function stufe(s) { if (s > D.s) D.s = s; D.t = Date.now(); schreib(HIER, D); }
  function merk() { schreib(HIER, D); }
  var datei = (HIER.split("/").pop() || "index.html").toLowerCase();

  /* Spickzettel: geöffnet = geschafft */
  if (/^spickzettel/.test(datei)) { stufe(2); return; }

  /* Erklärvideo: mindestens die Hälfte gehört */
  if (/^erklaerung/.test(datei)) {
    var ctl = [].slice.call(document.querySelectorAll(".videoctl"));
    if (!ctl.length) return;
    D.d.v = D.d.v || {}; D.d.n = D.d.n || {};
    var warte = {};
    var rechne = function () {
      var sum = 0;
      ctl.forEach(function (c) { var id = c.parentNode.id, n = D.d.n[id] || 0; if (n) sum += Math.min(1, (D.d.v[id] || []).length / n); });
      var anteil = sum / ctl.length;
      merk(); if (anteil >= 0.5) stufe(2); else if (anteil > 0) stufe(1);
    };
    var gesehen = function (id, k, n) {
      D.d.n[id] = n; var L = D.d.v[id] = D.d.v[id] || [];
      if (L.indexOf(k) < 0) { L.push(k); rechne(); }
    };
    var schau = function (c) {
      var id = c.parentNode.id, st = c.querySelector(".status"), ze = c.querySelector(".zeit"), m;
      if (st && (m = /Schritt (\d+) von (\d+)/.exec(st.textContent))) {
        var k = +m[1], n = +m[2];
        if (warte[id] && warte[id].k === k) return;
        if (warte[id]) clearTimeout(warte[id].t);
        /* Ein Schritt zählt erst, wenn er 3 Sekunden lang lief (kein Durchklicken). */
        warte[id] = { k: k, t: setTimeout(function () {
          var m2 = /Schritt (\d+) von/.exec(st.textContent); if (m2 && +m2[1] === k) gesehen(id, k, n);
        }, 3000) };
      } else if (st && warte[id]) { clearTimeout(warte[id].t); warte[id] = null; }
      if (ze && (m = /(\d+):(\d\d)\s*\/\s*(\d+):(\d\d)/.exec(ze.textContent))) {
        var jetzt = +m[1] * 60 + +m[2], dauer = +m[3] * 60 + +m[4];
        if (dauer > 0 && jetzt > 0) gesehen(id, Math.min(19, Math.floor(jetzt / dauer * 20)), 20);
      }
    };
    ctl.forEach(function (c) {
      new MutationObserver(function () { schau(c); }).observe(c, { childList: true, subtree: true, characterData: true });
    });
    return;
  }

  /* Nochmal erklärt: bis zur letzten Folie durchgeklickt */
  if (/^nochmal-erklaert/.test(datei)) {
    var buehne = document.getElementById("folien");
    if (!buehne) return;
    stufe(1);
    D.d.f = D.d.f || [];
    var folie = function () {
      var F = [].slice.call(buehne.querySelectorAll(".folie")), i = -1;
      F.forEach(function (f, k) { if (f.classList.contains("an")) i = k; });
      if (i < 0) return;
      if (D.d.f.indexOf(i) < 0) { D.d.f.push(i); merk(); }
      if (D.d.f.indexOf(F.length - 1) >= 0 && D.d.f.length >= F.length / 2) stufe(2);
    };
    new MutationObserver(folie).observe(buehne, { attributes: true, attributeFilter: ["class"], subtree: true, childList: true });
    folie();
    return;
  }

  /* Werkstatt: geöffnet = angefangen; geschafft nach der Regel aus dem Einbau */
  if (/^werkstatt/.test(datei)) {
    stufe(1);
    var ab = +(opt.ab || 3), tm = null, letzter = "";
    D.d.z = D.d.z || 0;
    var pruefWs = function () {
      tm = null;
      if (opt.nurWenn && !document.querySelector(opt.nurWenn)) { letzter = ""; return; }
      if (opt.fertigText) {
        var treffer = [].some.call(document.querySelectorAll(opt.fertigSel), function (x) { return x.textContent.indexOf(opt.fertigText) >= 0; });
        if (treffer) stufe(2);
        return;
      }
      if (opt.zahlSel) {
        var e = document.querySelector(opt.zahlSel), m = e && /(\d+)/.exec(e.textContent);
        if (m && +m[1] >= ab) stufe(2);
        return;
      }
      if (opt.zaehlSel) {
        var b = document.querySelector(opt.zaehlSel), t = b ? b.textContent : "";
        if (t === letzter) return; letzter = t;
        if (t.indexOf(opt.zaehlText) >= 0) { D.d.z++; merk(); if (D.d.z >= ab) stufe(2); }
      }
    };
    if (opt.fertigText || opt.zahlSel || opt.zaehlSel) {
      new MutationObserver(function () { if (!tm) tm = setTimeout(pruefWs, 250); })
        .observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    return;
  }

  /* Arbeitsblatt (Übungsblatt-Motor): alle Aufgaben ohne Stern richtig */
  if (document.getElementById("blaetter")) {
    D.d.a = D.d.a || []; D.d.p = D.d.p || [];
    var tu = null;
    var pruefUe = function () {
      tu = null;
      var alle = 0, neu = false, alle1 = 0, alle2 = 0, hab1 = 0, hab2 = 0;
      [].forEach.call(document.querySelectorAll(".blatt"), function (B) {
        [].forEach.call(B.querySelectorAll("[data-aufgabe]"), function (k, i) {
          var h = k.querySelector("h2");
          var id = B.id + ":" + i;
          if (h && h.textContent.indexOf("★") >= 0) {          /* Sternaufgaben: nicht für den Haken, aber für das Sternchen */
            var zwei = h.textContent.indexOf("★★") >= 0;
            if (zwei) alle2++; else alle1++;
            if (k.classList.contains("fertig") && D.d.p.indexOf(id) < 0) { D.d.p.push(id); neu = true; }
            if (D.d.p.indexOf(id) >= 0) { if (zwei) hab2++; else hab1++; }
            return;
          }
          alle++;
          if (k.classList.contains("fertig") && D.d.a.indexOf(id) < 0) { D.d.a.push(id); neu = true; }
        });
      });
      var st = (alle1 && hab1 >= alle1) ? ((alle2 && hab2 >= alle2) ? 2 : 1) : 0;
      if (st > (D.st || 0)) { D.st = st; neu = true; }
      if (neu) merk();
      if (alle && D.d.a.length >= alle) stufe(2); else if (D.d.a.length) stufe(1);
    };
    var bald = function () { if (!tu) tu = setTimeout(pruefUe, 500); };
    ["click", "input", "change"].forEach(function (t) { document.addEventListener(t, bald, true); });
    document.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest("#blaetter")) stufe(1); }, true);
    setTimeout(pruefUe, 1200);   /* nach dem Wiederherstellen des gespeicherten Stands */
  }
})();
