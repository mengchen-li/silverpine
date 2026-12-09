/* Class view: the teacher's screen. Offered only to editors of the page.
   The teacher starts a class, sees every team's work live, puts the class board on students' screens,
   spotlights teams to compare, answers help requests, and opens each part when the class is ready. */
(function () {
  "use strict";
  var B = window.BOARD, esc = B.esc, STEPS = B.STEPS;
  var ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var el, db, code = "", cls = { open: 0, show: -1, spot: [], eyes: false, at: 0, pairs: {} }, teams = [], sel = 0, view = "lesson", tick = null, notes = true, unA = null, unB = null, onClose = null;

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  function open(dbRef, closeCb) {
    db = dbRef; onClose = closeCb || null;
    if (!el) { el = document.createElement("div"); el.id = "teach"; document.getElementById("app").appendChild(el); }
    el.hidden = false;
    var last = store("sp3-tclass") || "PINE";
    if (last) db.doc("classes/" + last).get().then(function (s) { if (s.exists) use(last); else start(); }).catch(start);
    else start();
  }
  function close() { if (unA) unA(); if (unB) unB(); unA = unB = null; el.hidden = true; if (onClose) onClose(); }

  function start() {
    el.innerHTML = '<div class="tvstart"><div class="eyebrow">Silver Pine · Class view</div><h2>Start a class</h2><p>You get a short code to put on the board. Each team types it on their device. From here you see every team’s work as they go, put the class board on their screens for discussions, and open each part when the class is ready.</p><div class="row"><button class="btn primary" type="button" id="tvNew">Start a class</button><button class="btn ghost" type="button" id="tvX">Back</button></div><p class="err" id="tvErr"></p></div>';
    el.querySelector("#tvX").addEventListener("click", close);
    el.querySelector("#tvNew").addEventListener("click", function () {
      var c = ""; for (var i = 0; i < 4; i++) c += ABC[Math.floor(Math.random() * ABC.length)];
      db.doc("classes/" + c).set({ open: 0, show: 0, spot: [], eyes: false, at: 0, created: Date.now() }).then(function () { use(c); }).catch(function () { el.querySelector("#tvErr").textContent = "Couldn't start the class. Only the page's editors can do this."; });
    });
  }

  function use(c) {
    code = c; store("sp3-tclass", c); sel = 0;
    if (unA) unA(); if (unB) unB();
    unA = db.doc("classes/" + c).onSnapshot(function (s) { var d = s.exists ? s.data() : {}; cls = { open: +d.open || 0, show: d.show == null ? -1 : +d.show, spot: d.spot || [], eyes: !!d.eyes, at: +d.at || 0, pairs: d.pairs || {} }; render(); }, function () {});
    unB = db.collection("teams").where("cls", "==", c).onSnapshot(function (q) { teams = q.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }); render(); }, function () {});
    if (!tick) tick = setInterval(function () { if (cls.at) render(); }, 30000);
    render();
  }
  function setClass(patch) { return db.doc("classes/" + code).update(patch).catch(function () {}); }

  function render() {
    if (!el || el.hidden || !code) return;
    var S = STEPS[sel], total = teams.length, here = teams.filter(function (t) { return (t.stage || 0) >= sel; }).length;
    var nav = STEPS.map(function (s, i) {
      var n = teams.filter(function (t) { return (t.stage || 0) >= i; }).length, state = i === 0 ? (cls.open >= 1 ? "done" : "now") : (cls.open >= i ? (cls.open > i ? "done" : "now") : "later");
      return '<button type="button" class="tvnav ' + state + (i === sel ? " on" : "") + '" data-i="' + i + '"><span class="k">' + esc(s.t) + '</span><span class="t">' + esc(s.h) + '</span><span class="n">' + (i === 0 ? total + " teams joined" : n + " of " + total + " teams ready") + (cls.show === i ? ' · <b class="onscr">on screens</b>' : "") + "</span></button>";
    }).join("");
    var shown = cls.show === sel;
    var acts = '<button class="btn' + (shown ? "" : " primary") + '" type="button" id="tvShow" aria-pressed="' + shown + '">' + (shown ? "Take the board off students’ screens" : "Show this board on students’ screens") + "</button>" +
      (cls.open >= S.gate ? '<span class="tvopened">' + (S.gate > 4 ? "Wrapped up" : "Part " + S.gate + " is open") + "</span>" : '<button class="btn primary" type="button" id="tvGate">' + esc(S.open) + "</button>");
    var help = teams.filter(function (t) { return t.help; });
    var prog = teams.slice().sort(function (a, b) { return (b.stage || 0) - (a.stage || 0); }).map(function (t) {
      var d = ""; for (var i = 1; i <= 4; i++) d += '<i class="' + ((t.stage || 0) >= i ? "on" : "") + '"></i>';
      return '<span class="tvteam' + (t.help ? " help" : "") + '">' + (t.help ? '<button type="button" class="helpb" data-help="' + esc(t.id) + '" title="Mark as answered">✋</button>' : "") + "<b>" + esc(t.name) + "</b>" + d + "</span>";
    }).join("") || '<span class="tvwait">No teams yet. Teams join with the code above.</span>';
    el.innerHTML = '<div class="tvwrap"><header class="tvhead"><div><div class="eyebrow">Silver Pine · Class view</div><div class="tvcode">Class code <b>' + esc(code) + '</b></div></div><div class="tvtools">' + (help.length ? '<span class="tvhelp">✋ ' + help.length + " team" + (help.length > 1 ? "s" : "") + " asking for help</span>" : "") + '<button class="btn small' + (cls.eyes ? ' primary' : '') + '" type="button" id="tvEyes" aria-pressed="' + cls.eyes + '" title="Pause every team’s screen">' + (cls.eyes ? '👀 Screens paused · release' : '👀 Eyes on me') + '</button><button class="btn small' + (view === 'cards' ? ' primary' : '') + '" type="button" id="tvCards">Field Kit cards (' + teams.filter(function (t) { return t.card; }).length + ')</button>' + '<button class="btn small" type="button" id="tvNotes" aria-pressed="' + notes + '">' + (notes ? "Hide my notes" : "Show my notes") + '</button><button class="btn small ghost" type="button" id="tvNewC">New class</button><button class="btn small" type="button" id="tvClose">Close</button></div></header>' +
      '<nav class="tvside">' + nav + '</nav>' + (view === 'cards' ? cardsView() : '<main class="tvmain">' + (cls.eyes ? '<div class="tveyes"><b>👀 Every team’s screen is paused.</b> Their screens show “Eyes on your teacher” until you press the button again. Use it to get the room’s attention before a discussion.<button class="btn small primary" type="button" id="tvEyes2">Give screens back</button></div>' : '') + workPanel(S) + '<div class="eyebrow">' + esc(S.t) + (sel ? " · " + here + " of " + total + " teams here" : "") + '</div><h2>' + esc(S.h) + '</h2><div class="tvcols"><div class="tvleft"><ol class="tvqs">' + S.qs.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + '</ol>' + pairPanel(sel) + '</div><div class="tvdata">' + B.render(sel, teams, { teacher: true, spot: cls.spot }) + (sel ? '<p class="tvtip">☆ Star a team’s card (up to two) to put it at the top of everyone’s screen while its presenter talks.</p>' : "") + "</div></div>" + (notes ? '<div class="tvnote"><b>Idea to land:</b> ' + esc(S.idea) + '<br><b>For you:</b> ' + esc(S.notes) + "</div>" : "") + '<div class="tvgate">' + acts + '</div></main>') + '<footer class="tvprog">' + prog + "</footer></div>";
    el.querySelectorAll(".tvnav").forEach(function (b) { b.addEventListener("click", function () { sel = +b.dataset.i; view = "lesson"; render(); }); });
    el.querySelector("#tvClose").addEventListener("click", close);
    el.querySelector("#tvEyes").addEventListener("click", function () { setClass({ eyes: !cls.eyes }); });
    var e2 = el.querySelector("#tvEyes2"); if (e2) e2.addEventListener("click", function () { setClass({ eyes: false }); });
    el.querySelector("#tvCards").addEventListener("click", function () { view = view === 'cards' ? 'lesson' : 'cards'; render(); });
    var pb = el.querySelector('#tvPrint'); if (pb) pb.addEventListener('click', function () { window.print(); });
    var sp = el.querySelector('#tvPair'); if (sp) sp.addEventListener('click', function () { setClass({ spot: sp.dataset.ids.split(',') }); });
    el.querySelector("#tvNotes").addEventListener("click", function () { notes = !notes; render(); });
    el.querySelector("#tvNewC").addEventListener("click", function () { if (unA) unA(); if (unB) unB(); unA = unB = null; code = ""; teams = []; store("sp3-tclass", ""); start(); });
    var sh = el.querySelector("#tvShow"); if (sh) sh.addEventListener("click", function () { setClass({ show: shown ? -1 : sel, spot: shown ? [] : cls.spot }); });
    var g = el.querySelector("#tvGate");
    if (g) g.addEventListener("click", function () {
      g.disabled = true;
      var patch = { open: S.gate, show: -1, spot: [], eyes: false, at: Date.now() };
      // Part 3 needs audit pairs. Teams the teacher has not paired yet are paired now.
      if (S.gate === 3) patch.pairs = B.makePairs(teams, cls.pairs);
      setClass(patch).then(function () { sel = Math.min(S.gate, 4); render(); });
    });
    var pp = el.querySelector("#tvMkPairs"); if (pp) pp.addEventListener("click", function () { setClass({ pairs: B.makePairs(teams, cls.open >= 3 ? cls.pairs : {}) }); });
    el.querySelectorAll(".tvstarpair").forEach(function (b) { b.addEventListener("click", function () { setClass({ spot: b.dataset.ids.split(",") }); }); });
    el.querySelectorAll(".spotb").forEach(function (b) { b.addEventListener("click", function () {
      var id = b.dataset.spot, s = cls.spot.slice(), i = s.indexOf(id);
      if (i >= 0) s.splice(i, 1); else { s.push(id); if (s.length > 2) s.shift(); }
      setClass({ spot: s });
    }); });
    el.querySelectorAll(".helpb").forEach(function (b) { b.addEventListener("click", function () { db.doc("teams/" + b.dataset.help).update({ help: false }).catch(function () {}); }); });
  }


  // While teams work on part n: where the teacher is, what to look and listen for, and which teams to visit first.
  function workPanel(S) {
    var n = sel, W = B.WORK[n];
    if (!W || cls.open !== n) return "";
    var here = teams.filter(function (t) { return (t.stage || 0) >= n; }).length, total = teams.length;
    var mins = cls.at ? Math.floor((Date.now() - cls.at) / 60000) : 0, over = mins >= W.min;
    var v = B.visits(n, teams), pr = n === 2 || n === 1 ? B.pair(teams) : null;
    return '<section class="tvwork"><div class="tvwh"><div><div class="eyebrow">Part ' + n + ' is running · teams are working</div><h3>' + (here >= total && total ? "Every team is at the discussion screen. Start the discussion below." : "What you do now") + '</h3></div><div class="tvclock' + (over ? " over" : "") + '"><b>' + mins + '</b> of ~' + W.min + ' min<span>' + here + ' of ' + total + ' teams done</span></div></div>' +
      '<p class="tvwhere">' + esc(W.where) + '</p><div class="tvwcols"><div><h4>Look and listen for</h4><ul>' + W.look.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div><div><h4>Questions to ask at a table</h4><ul class="q">' + W.ask.map(function (x) { return "<li>“" + esc(x) + "”</li>"; }).join("") + '</ul></div><div><h4>Visit first</h4>' + (v.length ? '<ul class="tvvisit">' + v.map(function (x) { return "<li><b>" + esc(x[0].name) + "</b> " + esc(x[1].join("; ")) + "</li>"; }).join("") + "</ul>" : '<p class="tvwait">No team needs you right now. Listen in anywhere.</p>') +
      (pr ? '<div class="tvpair2"><b>Pair to star in discussion 2:</b> ' + esc(pr[0].name) + ' and ' + esc(pr[1].name) + ' (different results). <button class="btn small" type="button" id="tvPair" data-ids="' + esc(pr[0].id + "," + pr[1].id) + '">Star them</button></div>' : "") + "</div></div></section>";
  }
  // Audit pairs: made in discussion 2, used in Part 3 and discussion 3.
  function pairPanel(n) {
    if (n !== 2 && n !== 3) return "";
    var P = cls.pairs || {}, list = B.pairList(P, teams), has = list.length > 0, locked = cls.open >= 3;
    var unpaired = teams.filter(function (t) { return (t.stage || 0) >= 2 && !P[t.id] && !/^demo-/.test(t.id); });
    var stars = "";
    if (n === 3) { var seen = {}; Object.keys(P).forEach(function (a) { var b = P[a]; if (seen[a] || P[b] !== a) return; seen[a] = seen[b] = 1; var ta = teams.filter(function (t) { return t.id === a; })[0], tb = teams.filter(function (t) { return t.id === b; })[0]; if (ta && tb) stars += '<button class="btn small tvstarpair" type="button" data-ids="' + esc(a + "," + b) + '">★ ' + esc(ta.name) + " ⇄ " + esc(tb.name) + "</button>"; }); }
    return '<section class="tvwork"><div class="eyebrow">Audit pairs</div><p class="tvwhere">' + (n === 2 ? "Each team audits its partner’s Field Kit in Part 3, so no team audits its own. Where possible, a team whose Field Kit found many lynx in the Route 9 test is paired with one whose Field Kit found few. With an odd number of teams, three teams audit one another in turn." : "Star a pair to put both teams’ cards at the top of every screen: the auditors present first, then the builders respond.") + "</p>" +
      (has ? '<ul class="tvvisit">' + list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : '<p class="tvwait">No pairs yet.</p>') +
      (unpaired.length && has ? '<p class="tvwait">Not paired yet: ' + esc(unpaired.map(function (t) { return t.name; }).join(", ")) + ".</p>" : "") +
      (n === 2 ? '<div class="row"><button class="btn small' + (has ? "" : " primary") + '" type="button" id="tvMkPairs">' + (!has ? "Pair teams" : locked ? "Pair the teams that are not paired yet" : "Update pairs") + "</button></div>" : stars ? '<div class="row" style="flex-wrap:wrap;gap:6px">' + stars + "</div>" : "") + "</section>";
  }
  // Every team's Field Kit card, with what to look for when reading them.
  function cardsView() {
    var withC = teams.filter(function (t) { return t.card; });
    return '<main class="tvmain tvcardsv"><div class="eyebrow">Handed in at the end of class</div><h2>Field Kit cards</h2><div class="tvnote"><b>Reading the cards (about 2 minutes each):</b> Does the training data cover snow and no snow for both cats? Did the auditors choose audit folders that could show whether their hypothesis is right, and did the team respond to the report on its Field Kit? Is the version choice explained by the team’s goal? Does the rule for people name a cost of a mistake? Use the cards for a gallery walk next class, or as the exit ticket.</div><div class="row"><button class="btn small" type="button" id="tvPrint">Print all cards</button></div>' +
      (withC.length ? '<div class="tvcardgrid">' + withC.map(function (t) { return B.cardHTML(t, { small: true }); }).join("") + "</div>" : '<p class="tvwait">Cards appear here as teams hand them in.</p>') + "</main>";
  }

  window.TEACH = { open: open };
})();
