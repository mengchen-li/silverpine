(() => {
  "use strict";
  const SP = window.SP, ART = window.ART;
  const $ = (id) => document.getElementById(id);
  const sysCalm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COL = ["var(--empty)", "var(--deer)", "var(--bobcat)", "var(--lynx)"];
  const pct = (x) => (Math.round(x * 1000) / 10).toFixed(1) + "%";
  const fmt = (n) => n.toLocaleString("en-US");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  /* ---------------- state ---------------- */
  const W = SP.buildWorld();
  let profile = store.get("sp3-profile", { name: "", patch: "fox" });
  let settings = Object.assign({ speed: "normal", size: "normal", auto: false, calm: false, pauses: true }, store.get("sp3-settings", {}));
  let journal = store.get("sp3-journal", []);
  let G = null;
  function fresh() {
    G = { scene: "title", q: "", part: 1, got: {}, lab: null, labChecked: false, labRight: 0, m1: null, m2: null, fix: null, try1: null, goal: null, share: {}, stage: 0, vers: [], cur: null, sel: null, train: null, guess: null, pred: null, words: new Set(G ? G.words : []), log: G ? G.log : [], thr: 0.5, done: false, skip: new Set() };
  }
  fresh();
  applySettings();
  function applySettings() {
    document.documentElement.style.setProperty("--ts", settings.size === "large" ? 1.15 : 1);
    document.documentElement.classList.toggle("calm", !!settings.calm);
  }
  const calm = () => sysCalm || settings.calm;
  const name = () => profile.name || "Ranger";
  const T = (s) => String(s).replace(/\{name\}/g, name());

  /* ---------------- photos ---------------- */
  const PH = window.PH;
  function img(p, o) { return PH.el(p, o); }
  function mkPhoto(ph, cls, night, x, cam, stamp) { const p = SP.makePhoto(SP.rng(ph.length * 97 + cls), cls, { night, partial: false, cam: cam || "SP-07" }); p.ph = ph; p.archive = !stamp; if (stamp) p.stamp = stamp; if (x) p.x = x; return p; }

  /* ---------------- cast and look-at text ---------------- */
  const CH = {
    mari: { name: "Ranger Mari Delgado", role: "Park ranger", color: "#b8643f" },
    okafor: { name: "Dr. Ada Okafor", role: "Wildlife biologist", color: "#4f8f86" },
    sam: { name: "Sam Whitlock", role: "Park tech", color: "#d8723e" },
    you: { name: "You", role: "Junior Ranger", color: "#2e4b42" }
  };
  const LOOK = {
    board: "ROUTE 9 WIDENING: public vote, December 9, 7 pm, county hall. Under it, someone wrote in pencil: \"what about the lynx?\"",
    bertha: "A dented blue thermos. The tape on it says BIG BERTHA. It smells like coffee and determination.",
    cork: "The corkboard: a park map, a LYNX WATCH sign, and Juniper's photo from February 2019. Two glowing eyes and long legs in the dark.",
    jars: "Jars of SD cards, sorted by camera. One jar is labeled DO NOT EAT. Sam says there's a story.",
    tracks7: "Heart-shaped tracks in the mud. Deer, and a lot of them.",
    culvert: "A big pipe under the highway. Animals use it to cross Route 9 without stepping onto the road. There's a muddy paw print near the edge, too round to be a dog's.",
    road: "Cars pass about once a minute. It's loud up here, and it would be louder with four lanes.",
    hare: "Snowshoe hare droppings. Lynx eat mostly snowshoe hares. Where the hares are, lynx might be too."
  };
  const WORDS = {
    label: ["Label", "A person's answer for one example: \"this photo is a bobcat.\""],
    trainingdata: ["Training data", "The labeled examples a program learns from. Field Kit's came from the folders you chose."],
    training: ["Training", "Adjusting a program in small steps, round after round, until it makes fewer mistakes on its training data."],
    model: ["Model", "What training produces: the settings a program uses to make its guesses."],
    newdata: ["Testing on new data", "Checking a model on examples it never trained on. A high score on its own training photos doesn't tell you how it will do on new ones."],
    audit: ["Audit", "Testing a model from the outside to find out what it really does. Auditors are not the people who built the model."],
    shortcut: ["Shortcut", "When a model learns an easy pattern that happens to match the labels in its training photos, instead of the thing you meant it to learn."],
    variety: ["Varied training data", "Examples that cover every situation the model will meet: lynx in summer and winter, bobcats in summer and winter."],
    confidence: ["Confidence", "How sure the model is about a guess, from 0% to 100%."],
    threshold: ["Cut-off (threshold)", "The line you choose: photos at or above it get checked by a person."],
    falsealarm: ["False alarm", "When the model says \"lynx\" and it isn't one."],
    miss: ["Miss", "When the model says \"bobcat\" and it was really a lynx. Nobody checks it, so nobody ever knows."],
    human: ["Human in the loop", "People check what a model finds before anyone acts on it."]
  };
  function learn(k) {
    if (G.words.has(k)) return;
    G.words.add(k);
    toast("New word in your notebook", WORDS[k][0], "word");
  }

  /* ---------------- toast and look ---------------- */
  let toastT = 0;
  function toast(title, sub, kind) {
    const t = $("toast");
    const icon = kind === "card" ? '<i class="sd got" style="width:18px;height:24px"></i>' : '<svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true"><rect x="7" y="4" width="26" height="32" rx="3" fill="#5e3f28"/><rect x="11" y="8" width="18" height="10" rx="2" fill="#efe2c2"/><path d="M26,4 v12 l3,-2 l3,2 v-12" fill="#b8643f"/></svg>';
    t.innerHTML = icon + "<div><b>" + esc(title) + "</b><span>" + esc(sub) + "</span></div>";
    t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function look(text) { $("lookText").textContent = text; $("look").hidden = false; $("lookClose").focus(); }
  $("lookClose").addEventListener("click", () => { $("look").hidden = true; });

  /* ---------------- scenes ---------------- */
  function castFor(scene) {
    const q = G.q, F = ART.figure;
    if (scene === "trailhead") return F("mari", 650, 850, 1.05, { hot: true, label: "Ranger Mari", quest: q === "meet" });
    if (scene === "station") return F("mari", 330, 820, 1.2, { hot: true, label: "Ranger Mari" }) + F("okafor", 760, 830, 1.2, { hot: true, label: "Dr. Okafor" }) + F("sam", 1180, 830, 1.15, { hot: true, label: "Sam", quest: q === "return" || q === "kit" });
    if (scene === "dusk") return F("sam", 760, 840, 1.05) + F("okafor", 1010, 845, 1.08) + F("mari", 1210, 840, 1.08);
    return "";
  }
  function renderScene(scene, opts) {
    G.scene = scene;
    let html = scene === "site" ? ART.scene("site", opts) : scene === "map" ? ART.scene("map", { got: G.got, active: G.q === "cards" }) : ART.scene(scene, opts || {});
    html = html.replace(/<\/svg>$/, castFor(scene) + "</svg>");
    $("stage").innerHTML = html;
    fitScene();
    $("backMap").hidden = scene !== "site";
    $("mapBtn").hidden = !(G.q === "cards" || G.q === "return") || scene === "map";
  }
  function fitScene() { const s = $("stage").querySelector("svg"); if (s) s.setAttribute("preserveAspectRatio", innerWidth / innerHeight < 1.05 ? "xMidYMid meet" : "xMidYMid slice"); }
  addEventListener("resize", fitScene);
  function go(scene, opts, after) {
    if (calm()) { renderScene(scene, opts); if (after) after(); return; }
    $("fade").classList.add("on");
    setTimeout(() => { renderScene(scene, opts); $("fade").classList.remove("on"); if (after) setTimeout(after, 500); }, 650);
  }
  function busy() { return !$("dialogue").hidden || !$("kit").hidden || !$("nb").hidden || !$("camov").hidden || !$("book").hidden || !$("journal").hidden || !$("corkov").hidden || !$("classov").hidden || !$("guessov").hidden; }
  function onHot(el) {
    if (busy()) { if (!$("dialogue").hidden) { const n = $("dNext"); if (n) { n.classList.remove("ping"); void n.offsetWidth; n.classList.add("ping"); } } return; }
    $("look").hidden = true;
    const act = el.dataset.act, goTo = el.dataset.go;
    if (goTo) { if (goTo === "station") go("station", {}, stationArrive); else go("site", { id: goTo, done: !!G.got[goTo] }, () => { if (!G.got[goTo] && G.q === "cards") look("There's camera " + goTo + ", strapped to the tree. Click it to open it."); }); return; }
    if (act === "look") { look(LOOK[el.dataset.msg] || ""); return; }
    if (act === "camera") { openCamera(); return; }
    if (act === "talk") { talkTo(el.dataset.who); return; }
    if (act === "kit") { if (G.q === "kit") startKitLessons(); else run([say("sam", G.q === "done" ? "Field Kit is resting. So am I." : "Field Kit is ready when the photos are. Bring me those SD cards!")], "Sam at the desk"); }
  }
  $("stage").addEventListener("click", (e) => { const h = e.target.closest(".hot"); if (h) onHot(h); });
  $("stage").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const h = e.target.closest(".hot"); if (h) { e.preventDefault(); onHot(h); } } });
  $("mapBtn").addEventListener("click", () => { if (!busy()) go("map"); });
  $("backMap").addEventListener("click", () => { if (!busy()) go("map"); });

  /* ---------------- quest HUD ---------------- */
  const PARTS = ["Build Field Kit", "Test it on new photos", "Audit and improve", "Use it"];
  const QUESTS = {
    meet: "Say hello to Ranger Mari by the trail sign",
    cards: () => "Collect the SD cards from SP-07, SP-12 and SP-21 (" + Object.keys(G.got).length + " of 3)",
    return: "Bring the SD cards to Sam at the ranger station",
    kit: "Sit down with Sam at Field Kit",
    learn: "Teach Field Kit to tell lynx from bobcats",
    try: "Test Field Kit on the Route 9 test photos",
    fix: "Audit another team’s Field Kit, then improve yours",
    find: "Choose which photos Dr. Okafor checks",
    done: "Activity complete"
  };
  function setQuest(q, part) {
    G.q = q; if (part) G.part = part;
    const v = QUESTS[q]; $("qobj").textContent = typeof v === "function" ? v() : v || "";
    $("qpart").textContent = "Team work · Part " + G.part + " of 4 · then class discussion " + G.part;
    const el = $("quest"); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
    $("cards").hidden = !(q === "cards" || q === "return");
    const sds = $("cards").querySelectorAll(".sd"), n = Object.keys(G.got).length;
    sds.forEach((s, i) => s.classList.toggle("got", i < n));
    if (G.scene === "station" || G.scene === "trailhead") renderScene(G.scene);
    $("mapBtn").hidden = !(q === "cards" || q === "return") || G.scene === "map";
  }

  /* ---------------- dialogue ---------------- */
  const say = (who, text) => ({ t: "say", who, text });
  let queue = [], onDone = null, conv = null, typing = 0, waiting = false, rev = null, autoT = 0, live = null;
  function run(steps, title, done) {
    queue = steps.slice(); onDone = done || null;
    conv = { title: title || "Conversation", lines: [] }; G.log.push(conv);
    $("look").hidden = true;
    next();
  }
  function next() {
    clearTimeout(autoT);
    const s = queue.shift();
    if (!s) { $("dialogue").hidden = true; conv = null; live = null; const d = onDone; onDone = null; if (d) d(); return; }
    if (s.t === "say") return showLine(s.who, T(typeof s.text === "function" ? s.text() : s.text), true);
    if (s.t === "choice") return showChoice(s);
    if (s.t === "fn") { s.f(); return next(); }
    if (s.t === "if") { queue = (s.f() ? s.then : (s.else || [])).concat(queue); return next(); }
    if (s.t === "word") { learn(s.k); return next(); }
    if (s.t === "pause") { $("dialogue").hidden = true; return s.f(() => next()); }
  }
  function setSpeaker(who) {
    const c = CH[who];
    $("dbox").style.setProperty("--speaker", c.color);
    $("portrait").innerHTML = who === "you" ? ART.patch(profile.patch, 92).replace('width="92" height="92"', 'width="100%" height="100%"') : ART.portrait(who);
    $("whoName").textContent = who === "you" ? name() : c.name;
    $("whoRole").textContent = c.role;
  }
  const SPEED = { slow: 1, normal: 2, fast: 4, instant: 9999 };
  function showLine(who, text, record) {
    $("dialogue").hidden = false; setSpeaker(who);
    $("choices").hidden = true; $("dctl").hidden = false;
    $("revTag").hidden = !rev;
    if (record) { conv.lines.push({ who, text }); live = { who, text }; }
    const el = $("lineText"); el.dataset.full = text;
    clearInterval(typing); typing = 0; waiting = true;
    const step = calm() ? 9999 : SPEED[settings.speed] || 2;
    if (step >= text.length) { el.textContent = text; armAuto(); return; }
    let i = 0; el.textContent = "";
    typing = setInterval(() => { i += step; el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(typing); typing = 0; armAuto(); } }, 18);
  }
  function armAuto() { clearTimeout(autoT); if (settings.auto && !rev && $("nb").hidden) autoT = setTimeout(advance, 1400 + $("lineText").dataset.full.length * 28); }
  function advance() {
    if ($("dialogue").hidden || !$("choices").hidden) return;
    if (typing) { clearInterval(typing); typing = 0; $("lineText").textContent = $("lineText").dataset.full; armAuto(); return; }
    if (rev) {
      rev.pos++;
      if (rev.pos < rev.list.length && !(rev.list === (conv && conv.lines) && rev.pos === rev.list.length - 1)) { const l = rev.list[rev.pos]; return showLine(l.who, l.text, false); }
      const wasReplay = rev.replay; rev = null; $("revTag").hidden = true;
      if (live) { showLine(live.who, live.text, false); if (rev === null && pendingChoice) { showChoice(pendingChoice); } return; }
      if (wasReplay) { $("dialogue").hidden = true; }
      return;
    }
    waiting = false; next();
  }
  function back() {
    const list = rev ? rev.list : conv && conv.lines;
    if (!list) return;
    const pos = rev ? rev.pos : list.length - 1;
    if (pos <= 0) return;
    rev = rev || { list, pos, replay: false };
    rev.pos = pos - 1; clearTimeout(autoT);
    const l = list[rev.pos]; showLine(l.who, l.text, false);
  }
  function replay(c) {
    if (!c.lines.length) return;
    closeNotebook();
    rev = { list: c.lines, pos: 0, replay: true };
    const l = c.lines[0]; showLine(l.who, l.text, false);
  }
  let pendingChoice = null;
  function showChoice(s) {
    pendingChoice = s;
    $("dialogue").hidden = false; setSpeaker("you"); clearInterval(typing); typing = 0;
    $("lineText").textContent = T(s.prompt); $("dctl").hidden = true;
    const box = $("choices"); box.innerHTML = ""; box.hidden = false;
    s.options.forEach((o) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "choice"; b.textContent = T(o.label);
      b.addEventListener("click", () => { pendingChoice = null; box.hidden = true; conv.lines.push({ who: "you", text: T(o.label) }); queue = (o.then || []).concat(queue); next(); });
      box.appendChild(b);
    });
    box.firstChild.focus();
  }
  $("dNext").addEventListener("click", advance);
  $("dBack").addEventListener("click", back);
  $("dLog").addEventListener("click", () => openNotebook("story"));
  $("dAuto").addEventListener("click", () => { settings.auto = !settings.auto; store.set("sp3-settings", settings); syncAuto(); if (settings.auto && !typing) armAuto(); else clearTimeout(autoT); });
  function syncAuto() { $("dAuto").classList.toggle("on", settings.auto); $("dAuto").setAttribute("aria-pressed", settings.auto); }
  syncAuto();
  $("dbox").addEventListener("click", (e) => { if (!e.target.closest("button")) advance(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!$("lightbox").hidden) { $("lightbox").hidden = true; return; } if (!$("nb").hidden) { closeNotebook(); return; } if (!$("look").hidden) { $("look").hidden = true; return; } }
    if ($("dialogue").hidden || !$("nb").hidden || !$("kit").hidden) return;
    if (e.target.matches("input, textarea")) return;
    if ((e.key === " " || e.key === "Enter" || e.key === "ArrowRight") && $("choices").hidden && !e.target.closest(".dctl")) { e.preventDefault(); advance(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
  });

  /* ---------------- book pages ---------------- */
  function openPage(left, right, wire, instant) {
    const leaf = $("leaf"), front = $("bookFront");
    const show = () => {
      front.innerHTML = '<div class="pg">' + left + '</div><div class="pg-art">' + right + "</div>";
      $("book").hidden = false;
      leaf.classList.add("noanim", "turned"); void leaf.offsetWidth; leaf.classList.remove("noanim");
      leaf.classList.remove("turned");
      wire();
    };
    show();
  }
  function turnAway(cb, keep) {
    const leaf = $("leaf");
    if (!keep) $("book").hidden = true; cb && cb();
  }
  function polaroid(p, cap) { return '<figure class="polaroid">' + PH.html(p) + "<figcaption>" + esc(cap) + "</figcaption></figure>"; }
  const JUN19 = { key: "lynx_stride", cls: 3, seed: 2019, ph: "lynx_stride", night: true, cam: "SP-21", stamp: "2019-02-11 03:12:40", temp: 9, archive: false, mirror: false, zoom: 1.05 };

  /* ---------------- start: the park, the team, the class ---------------- */
  const userP = (window.SPHOST && typeof window.SPHOST.use === "function") ? window.SPHOST.use("user").catch(() => null) : Promise.resolve(null);
  const teamList = (ns) => ns.length <= 1 ? (ns[0] || "") : ns.length === 2 ? ns[0] + " and " + ns[1] : ns.slice(0, -1).join(", ") + " and " + ns[ns.length - 1];
  let mapDone = store.get("sp3-done", false);
  let introDone = false;
  // The park map fills the screen; the card floats over it.
  function startShell(inner) {
    let el = $("start");
    if (!el) {
      el = document.createElement("div"); el.id = "start"; $("app").appendChild(el);
      el.innerHTML = '<div class="stlayer" aria-hidden="true"><div class="stcam" id="stCam">' + ART.scene("map", {}) +
        '<span class="stmark road" style="left:40%;top:17%"><b>Route 9</b></span>' +
        ["16.9,48.9", "43.75,25.6", "77.5,36.7"].map((p) => { const [x, y] = p.split(","); return '<span class="string" style="left:' + x + "%;top:" + y + '%"></span>'; }).join("") +
        '<span class="stmark cams" style="left:46%;top:44%"><b>Trail cameras</b></span><span class="stmark lynx" style="left:77.5%;top:27%"><b>SP-21 \u00b7 last lynx, 2019</b></span><span class="string lx" style="left:77.5%;top:36.7%"></span></div></div><div class="stcap" id="stCap" aria-live="polite"></div><button type="button" class="btn small stskip" id="stSkip">Skip</button><div class="stcard paper plain" id="stCard"></div>';
    }
    el.hidden = false; $("hud").hidden = true; $("dialogue").hidden = true; $("backMap").hidden = true;
    if (inner != null) { const c = $("stCard"); c.innerHTML = inner; c.classList.remove("in"); void c.offsetWidth; c.classList.add("in"); el.classList.add("carded"); }
    return el;
  }
  function cam(x, y, s) { const lim = (s - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); $("stCam").style.transform = "translate(" + cl(-(x - 50) * s).toFixed(2) + "%," + cl(-(y - 50) * s).toFixed(2) + "%) scale(" + s + ")"; }
  function runIntro(done) {
    const el = startShell(null); el.classList.remove("carded"); el.classList.add("intro");
    const beats = [
      [50, 50, 1.12, "", "This is Silver Pine National Park, high in the northern mountains.", 4200],
      [42, 20, 1.9, "road", "Route 9 runs along the park\u2019s northern edge. The county wants to widen it into a busy four-lane highway.", 5600],
      [55, 30, 1.6, "road", "Animals cross that road to get from one part of the forest to another. A wider, faster road would cut the forest in two, and more animals would be hit by cars.", 6800],
      [72, 36, 1.8, "lynx", "One animal matters most here: the Canada lynx. In the United States it is a threatened species, protected by law. In 2019, this camera caught the first lynx anyone had confirmed in Silver Pine.", 7600],
      [47, 36, 1.45, "cams", "Since then, lynx have turned up now and then. To protect them, the road plan needs a safe crossing over the highway, in the place where lynx really cross. The county votes this winter, so the rangers need to know soon.", 7200],
      [50, 50, 1.0, "", "Their trail cameras have taken thousands of photos. Somewhere in them is the answer: where do the lynx cross the road?", 6000]
    ];
    let i = 0, timer = null, over = false;
    const finish = () => { if (over) return; over = true; clearTimeout(timer); el.onclick = null; el.classList.remove("intro", "road", "cams", "lynx"); $("stCap").innerHTML = ""; cam(50, 50, 1.04); introDone = true; done(); };
    const step = () => {
      clearTimeout(timer);
      if (i >= beats.length) return finish();
      const b = beats[i]; cam(b[0], b[1], b[2]);
      ["road", "cams", "lynx"].forEach((k) => el.classList.toggle(k, b[3] === k));
      $("stCap").innerHTML = (b[3] === "lynx" ? '<figure class="stpol">' + PH.html(JUN19) + "<figcaption>Camera SP-21 \u00b7 February 2019</figcaption></figure>" : "") + '<p class="' + (i === 0 ? "big" : "") + '">' + b[4] + '</p><span class="stdots">' + beats.map((_, j) => "<i" + (j === i ? ' class="on"' : "") + "></i>").join("") + '</span><span class="sttap">Tap to go on</span>';
      i++; timer = setTimeout(step, b[5]);
    };
    el.onclick = (e) => { if (!over && !e.target.closest("#stSkip")) step(); };
    $("stSkip").onclick = finish;
    cam(50, 50, 1.3); requestAnimationFrame(() => requestAnimationFrame(step));
  }
  function titleScreen() {
    CL.onOpen = null;
    if (!introDone && !calm()) return runIntro(titleScreen);
    introDone = true;
    startShell('<div class="eyebrow">A classroom activity about how machines learn</div><h1 class="sth1">Silver Pine</h1><p class="stlead">The county may widen Route 9 through the park. Canada lynx are a threatened species, and they live in this park, so the road plan has to protect them. The rangers have thousands of trail-camera photos to check, far too many to look through by hand. <b>Your team will build Field Kit</b>, a program that learns from photos you choose to tell a lynx from a bobcat, and find out what it really learns.</p><p class="stmeta">Grades 6–8 · teams of 2–3 at one device · about 60 minutes</p>' +
      '<div class="stjoin" id="stJoin"></div><div class="stacts"><span id="stTeach"></span></div>');
    const joinRow = () => {
      const r = $("stJoin"); if (!r) return;
      if (!CL.db) { r.innerHTML = '<p class="stnote">Ready when your team is.</p><div class="stacts"><button class="btn primary" type="button" id="stGo">Start</button></div>'; $("stGo").addEventListener("click", () => teamScreen()); return; }
      if (inClass()) { r.innerHTML = '<p>You’re in class <b>' + esc(CL.code) + '</b>.</p><div class="stacts"><button class="btn primary" type="button" id="stGo">Continue</button><button class="btn small ghost" type="button" id="clsLeave">Leave class</button></div>'; $("stGo").addEventListener("click", teamScreen); $("clsLeave").addEventListener("click", () => {
        const a = $("clsLeave").parentNode;
        a.innerHTML = '<span class="muted">Leave class <b>' + esc(CL.code) + '</b>? You will need the code to join again.</span><button class="btn small" type="button" id="clsStay">Stay</button><button class="btn small ghost" type="button" id="clsSure">Leave</button>';
        $("clsStay").addEventListener("click", joinRow);
        $("clsSure").addEventListener("click", () => { leaveClass(); joinRow(); });
      }); return; }
      r.innerHTML = '<label for="clsIn"><b>Join your class</b> <span class="muted">with the code on the board</span></label><span class="clsin"><input id="clsIn" maxlength="8" autocomplete="off" placeholder="ABCD"><button class="btn primary" type="button" id="clsJoin">Join</button></span><span class="err" id="clsErr" aria-live="polite"></span><p class="stnote">No code from a teacher? Use the practice class <button class="btn small" type="button" id="clsDemo">Join PINE</button></p>';
      const j = async () => { $("clsErr").textContent = ""; const e = await joinClass($("clsIn").value); if (e) $("clsErr").textContent = e; else teamScreen(); };
      $("clsDemo").addEventListener("click", () => { $("clsIn").value = DEMO; j(); });
      $("clsJoin").addEventListener("click", j); $("clsIn").addEventListener("keydown", (e) => { if (e.key === "Enter") j(); });
    };
    joinRow(); readyP.then(() => { if ($("stJoin")) joinRow(); });
    Promise.all([userP, dbP]).then(async ([u, db]) => {
      if (!u || !db || !window.TEACH || !$("stTeach")) return;
      let ok = false; try { ok = await u.canEdit(); } catch (e) { ok = false; }
      if (!ok || !$("stTeach")) return;
      $("stTeach").innerHTML = '<button class="btn ghost" type="button" id="stT">I’m the teacher: open the class view</button>';
      $("stT").addEventListener("click", () => window.TEACH.open(db, () => { if (!$("start").hidden) titleScreen(); }));
    });
  }
  function teamScreen() {
    const ns = (profile.names && profile.names.length ? [] : []).concat(["", ""]);
    const draw = (vals) => {
      startShell('<div class="eyebrow">Junior Ranger roster · summer 2026</div><h2 class="sth2">Who’s on your team?</h2><p>Everyone at the station will call your team by these names. Each of you types your own first name.</p><div class="names" id="names">' + vals.map((v, i) => '<div class="nrow"><label for="nm' + i + '">Teammate ' + (i + 1) + '</label><input id="nm' + i + '" maxlength="16" autocomplete="off" value="' + esc(v) + '">' + (vals.length > 1 ? '<button type="button" class="btn small ghost nrm" data-i="' + i + '" aria-label="Remove teammate ' + (i + 1) + '">Remove</button>' : "") + "</div>").join("") + "</div>" + (vals.length < 4 ? '<button type="button" class="btn small" id="nAdd">+ Add a teammate</button>' : "") + '<p class="err" id="nmErr" aria-live="polite"></p>' + (inClass() ? '<p class="stnote">Class <b>' + esc(CL.code) + '</b> · <span id="clsSt"></span></p>' : "") + '<div class="stacts"><button class="btn primary" type="button" id="nmGo">Start</button><button class="btn ghost" type="button" id="nmBack">Back</button></div><div id="stBoard"></div>');
      const read = () => Array.from(document.querySelectorAll("#names input")).map((x) => x.value.trim().replace(/\s+/g, " "));
      document.querySelectorAll("#names input").forEach((x) => x.addEventListener("change", () => { const v = read().filter(Boolean); if (v.length && inClass()) { profile.names = v; profile.name = teamList(v); syncTeam(0); } }));
      if ($("nAdd")) $("nAdd").addEventListener("click", () => { const v = read(); v.push(""); draw(v); $("nm" + (v.length - 1)).focus(); });
      document.querySelectorAll(".nrm").forEach((b) => b.addEventListener("click", () => { const v = read(); v.splice(+b.dataset.i, 1); draw(v); }));
      const gate = () => { const go = $("nmGo"); if (!go) return; const open = isOpen(1); go.disabled = !open; if ($("clsSt")) $("clsSt").textContent = open ? "Part 1 is open." : "Part 1 opens when your class is ready."; };
      CL.onOpen = gate; gate();
      const b0 = () => { if ($("stBoard")) $("stBoard").innerHTML = inClass() && CL.show === 0 ? '<section class="cpb"><div class="eyebrow">Class board \u00b7 shared by your teacher</div><h3>' + esc(BOARD.STEPS[0].h) + '</h3><ol class="cpbq">' + BOARD.STEPS[0].qs.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ol>" + BOARD.render(0, [], {}) + "</section>" : ""; };
      CL.onBoard = b0; b0();
      $("nmGo").addEventListener("click", () => {
        const v = read().filter(Boolean);
        if (!v.length) { $("nmErr").textContent = "Type at least one name. Nicknames are fine."; $("nm0").focus(); return; }
        profile.names = v; profile.name = teamList(v); store.set("sp3-profile", profile); CL.onOpen = null; CL.onBoard = null; syncTeam(0);
        $("start").hidden = true; beginChapter();
      });
      $("nmBack").addEventListener("click", titleScreen);
      $("nm0").focus();
    };
    draw(ns);
  }
  function openMap() { titleScreen(); }

  /* ---------------- the chapter ---------------- */
  function beginChapter() {
    fresh(); G.words = new Set(); G.log = []; G.done = false;
    $("hud").hidden = false; G.q = "meet"; G.part = 1;
    go("trailhead", {}, () => setQuest("meet", 1)); helpBtn();
  }

  const TALK = {
    mari: () => {
      if (G.q === "meet") return run([
        say("mari", "You must be {name}! Got you all on the roster right here. I'm Ranger Marisol Delgado. Everybody calls me Mari."),
        say("mari", "Twenty-two summers at Silver Pine, and I still get turned around near Pika Rocks. Don't tell anyone."),
        { t: "choice", prompt: "Say something to Mari.", options: [
          { label: "What are all the pins on your hat?", then: [say("mari", "One from every park I've worked. The trout is from Yellowstone. A trout once stole my sandwich, so I keep it where I can see it.")] },
          { label: "What's in the thermos?", then: [say("mari", "That's Big Bertha. Coffee before noon, cocoa after four. Rules are rules.")] }
        ] },
        say("mari", "You picked an important summer, {name}. See the flyer on the board? The county votes in December on widening Route 9."),
        say("mari", "Route 9 runs right along our north ridge. Lynx use that ridge, and a wider highway could cut their home in half."),
        say("mari", "Lynx are a threatened species. If we can show where they live and cross, the road plan has to change. The team's inside. Come on.")
      ], "Mari at the trailhead", () => go("station", {}, stationArrive));
      return run([say("mari", idle("mari"))], "Mari");
    },
    okafor: () => run([say("okafor", idle("okafor"))], "Dr. Okafor"),
    sam: () => {
      if (G.q === "return" && Object.keys(G.got).length === 3) return samCards();
      if (G.q === "kit") return startKitLessons();
      return run([say("sam", idle("sam"))], "Sam");
    }
  };
  function idle(who) {
    const L = {
      mari: { cards: "The cameras have numbers on them. SP-12 is right by the road; you can hear the trucks from there.", return: "Sam's been pacing by the desk for an hour.", done: "Get some rest, {name}. Fall's coming." },
      okafor: { cards: "SP-07 is in Fern Hollow, SP-12 by the Route 9 culvert, and SP-21 is up at Pika Rocks. That's where Juniper was in 2019.", return: "Take the cards to Sam. I'll be right behind you.", kit: "Sam will walk you through it. Ask questions. Lots of them.", done: "I'm going to look at those photos one more time. Then maybe ten more times." },
      sam: { cards: "Still waiting on those SD cards. No rush. Okay, a little rush.", done: "Field Kit v0.4 is going to be called Granola. Don't argue." }
    };
    return (L[who] && L[who][G.q]) || "Nice day for it.";
  }
  function talkTo(who) { (TALK[who] || (() => {}))(); }

  function stationArrive() {
    if (G.q === "meet") {
      return run([
        say("okafor", "Hi, {name}. I'm Dr. Ada Okafor. I study the animals in this park, mostly the ones nobody gets to see."),
        say("okafor", "That photo on the corkboard is Juniper. February 2019, camera SP-21. She was the first lynx anyone confirmed in Silver Pine."),
        say("sam", "Since then we've caught a lynx now and then, mostly in winter. I'm Sam, by the way. Park tech. I fix the cameras, the radios, and sometimes the coffee maker."),
        say("mari", "The county won't change a road plan for one old photo. It wants to know where lynx cross Route 9, and how often."),
        say("okafor", "We have forty trail cameras out there. Whenever something moves in front of one, it takes a picture."),
        say("sam", "Which adds up to more than a hundred thousand photos a month. Mostly wind, leaves, and a lot of deer."),
        { t: "choice", prompt: "Ask about the photos.", options: [
          { label: "Who looks at all of them?", then: [say("sam", "Nobody could. So I've been building a program to sort them. It's called Field Kit.")] },
          { label: "Can't a computer sort them?", then: [say("sam", "That's the plan. I've been building one. It's called Field Kit.")] }
        ] },
        say("sam", "Field Kit already throws out the easy ones: empty frames, deer, cars on the road. They look nothing like a wild cat."),
        say("okafor", "The hard part is the cats. Lynx and bobcats look a lot alike, and right now I check every one myself."),
        say("okafor", "To learn that, Field Kit needs photos that people have already sorted. And this month's photos are still sitting out in the cameras."),
        say("mari", "I swapped the cards in three north-ridge cameras this morning: SP-07 at Fern Hollow, SP-12 at the Route 9 culvert, and SP-21 at Pika Rocks."),
        say("mari", "SP-21 is up high. There's still snow in the shade up there, even in July."),
        say("sam", "Let's see what they caught. {name}, want to load them?")
      ], "Meeting the team", () => { setQuest("learn", 1); cardReader(); });
    }
    if (G.q === "return" && Object.keys(G.got).length === 3) { renderScene("station"); return samCards(); }
  }

  /* ---------------- loading the SD cards ---------------- */
  function cardReader() {
    const cams = ["SP-07", "SP-12", "SP-21"];
    $("camTitle").textContent = "Field Kit · card reader";
    $("camSvg").innerHTML = '<div class="reader">' + cams.map((id) => '<div class="rd" id="rd-' + id + '"><div class="rdsite">' + ART.scene("site", { id, done: false }) + '</div><div class="rdinfo"><span class="sdc"></span><div><b>' + id + "</b><span>" + SP.CAMS[id].place + '</span></div><span class="rdn" id="n-' + id + '">–</span></div></div>').join("") + '</div><div class="rdtotal">Total photos: <b id="rdT">0</b></div>';
    $("camNote").innerHTML = '<button class="btn primary" id="rdGo" type="button">Load the three cards</button>';
    $("camClose").hidden = true;
    $("camov").hidden = false; $("hud").hidden = true;
    $("rdGo").focus();
    $("rdGo").addEventListener("click", () => {
      $("camNote").textContent = "Copying photos…";
      let tot = 0;
      cams.forEach((id, k) => {
        const n = W.cardCounts[id], el = $("n-" + id), card = $("rd-" + id);
        setTimeout(() => {
          card.classList.add("in");
          let v = 0; const step = () => { v = Math.min(n, v + Math.ceil(n / 24)); el.textContent = fmt(v); $("rdT").textContent = fmt(tot + v); if (v < n && !calm()) requestAnimationFrame(step); else { el.textContent = fmt(n); tot += n; $("rdT").textContent = fmt(tot); if (k === 2) done(); } };
          step();
        }, calm() ? 0 : k * 700);
      });
      const done = () => {
        $("camNote").innerHTML = '<button class="btn primary" id="rdOk" type="button">Done</button>';
        $("rdOk").focus();
        $("rdOk").addEventListener("click", () => { $("camov").hidden = true; $("camClose").hidden = false; $("hud").hidden = false; samCards(); });
      };
    });
  }

  /* ---------------- back at the station ---------------- */
  function samCards() {
    setQuest("learn", 1);
    run([
      say("sam", "SP-07: 3,412 photos. SP-12: 2,980. SP-21: 3,861. That's 10,253 photos from one month and three cameras."),
      say("sam", "Field Kit already threw out the empty frames and the deer. That leaves sixteen photos of wild cats."),
      say("okafor", "I've checked these sixteen photos myself, so we know which ones are lynx. That makes them a good first test."),
      say("okafor", "If Field Kit passes, it gets the rest of the summer from all forty cameras. That's about three hundred fifty more photos of wild cats."),
      say("sam", "Now we teach Field Kit the hard part: lynx or bobcat. This is version 0.1, and right now it knows nothing about it."),
      say("sam", "It learns from examples. Show it photos with the right answers, and it works out the difference by itself."),
      say("okafor", "Which means somebody has to know the difference first. {name}, can you tell a lynx from a bobcat?"),
      say("okafor", "Most people can't tell a lynx from a bobcat. Here's a cheat sheet. Use it when you choose photos and when you test Field Kit."),
      kitStep("learn"),
      say("okafor", "Before we start: what do you need Field Kit to do? Your team decides what counts as good enough."),
      kitStep("goal"),
      say("okafor", "Now the part that matters most. Field Kit learns only from the photos you give it. Our archive has five years of photos that I sorted by hand, in folders. You choose which folders it learns from."),
      { t: "word", k: "label" }, { t: "word", k: "trainingdata" },
      kitStep("data"),
      say("okafor", () => { const c = comp(G.cur); return "So Field Kit will learn from " + (c.sl + c.ul + c.sb + c.ub) + " photos: " + (c.sl + c.ul) + " of lynx and " + (c.sb + c.ub) + " of bobcats. Let's see what it makes of them."; }),
      say("sam", "Now the training. Field Kit starts out knowing nothing. It learns only from your photos and the answers Dr. Okafor wrote on them."),
      kitStep("train"),
      { t: "word", k: "training" }, { t: "word", k: "model" },
      say("sam", () => G.trainRight === G.m1.n ? "Training's done. Field Kit now sorts all " + G.m1.n + " of the photos it learned from correctly." : "Training's done. Field Kit now sorts " + G.trainRight + " of the " + G.m1.n + " photos it learned from correctly."),
      say("okafor", "Those are the photos it studied, and it was checking my answers the whole time. Getting them right shows it learned something. It doesn't show what."),
      say("okafor", "The real test is photos it has never seen. Like this month's sixteen from the cameras by Route 9."),
      { t: "word", k: "newdata" },
      checkpoint(1),
      { t: "fn", f: () => setQuest("try", 2) },
      kitStep("try"),
      say("sam", () => G.try1.met ? "Field Kit found " + G.try1.found + " of the 5 grown lynx. That meets your goal!" : G.try1.found === 0 ? "Zero lynx. Field Kit called every cat a bobcat." : "Field Kit found " + G.try1.found + " of the 5 grown lynx. Your goal was " + G.goal.find + "."),
      { t: "if", f: () => G.try1.camMiss, then: [
        say("okafor", "Look at this one from SP-21. July 26, at dusk. Long black ear tufts. Big furry feet. That is a lynx."),
        say("sam", () => "And Field Kit was " + G.try1.camBob + "% sure it was a bobcat.")
      ] },
      say("okafor", () => G.try1.met ? "Good. But a score doesn't tell us why it works. Before we trust it with thousands of photos, I want to know what it is actually looking at." : "It did well on the photos it studied, and then this. I don't know what went wrong yet."),
      say("okafor", "When I don't know, I write my best guess in my field notebook before I go looking. {name}, what do you think Field Kit actually learned?"),
      { t: "pause", f: (k) => openGuess(k) },
      say("okafor", "Good. Hold on to that guess."),
      checkpoint(2),
      { t: "fn", f: () => setQuest("fix", 3) },
      say("okafor", "Before Field Kit sorts the whole summer, it needs an audit. An audit tests a program from the outside, to find out what it really does."),
      say("okafor", "And the people who built a program don't audit it themselves. They know what they wanted it to learn, so they may only test what they expect. Someone from outside asks different questions."),
      { t: "pause", f: (k) => findPartner(k) },
      say("sam", () => sameTeam() ? "So you'll swap with " + G.partner.name + ". Your team audits their Field Kit, and they audit yours." : "So your team audits " + G.partner.name + "'s Field Kit, and " + G.auditor.name + " audits yours."),
      say("sam", "You get their Field Kit, but not their training photos. Just like real auditors, you only see what it does."),
      { t: "word", k: "audit" },
      kitStep("why"),
      say("sam", () => "Your report is on its way to " + G.partner.name + "."),
      say("okafor", () => "Now let's read what " + G.auditor.name + " found about your Field Kit."),
      kitStep("report"),
      { t: "if", f: () => failed().length > 0, then: [
        say("sam", () => "So the audit folder" + (failed().length > 1 ? "s" : "") + " where your Field Kit got most photos wrong: " + failed().map((f) => "“" + f.name + "”, " + f.right + " of " + f.total + " right").join("; ") + "."),
        say("okafor", () => { const c = comp(G.cur); return snowy() ? "Now look at what your Field Kit learned from. " + c.sl + " of your " + (c.sl + c.ul) + " lynx photos had snow in them, and " + c.sb + " of your " + (c.sb + c.ub) + " bobcat photos did. The Route 9 test photos were all taken in July, with no snow." : "Now look at what your Field Kit learned from. Is there a kind of photo in those folders that it never got to learn from?"; }),
        { t: "if", f: () => snowy(), then: [say("mari", "That's the archive, not you, {name}. Lynx live where snow covers the ground for half the year, so most of our lynx photos have snow in them. And a lynx is easiest to see against snow, so those photos look the clearest.")], else: [] },
        say("okafor", "We can't tell Field Kit what to ignore. We can only change what it learns from."),
        say("mari", () => snowy() ? "And you're not stuck with your first choice. The archive also has lynx folders without snow and bobcat folders with snow. Go back and look again." : "And you're not stuck with your first choice. Go back to the archive and look again.")
      ], else: [
        say("okafor", () => G.noReport ? "You don't have their report yet. Start with the Route 9 test photos your Field Kit got wrong, and read the report when it comes." : G.auditor.name + "'s audit didn't find a folder where your Field Kit got most photos wrong. That's good evidence, but only about the kinds of photos they tested."),
        say("okafor", () => G.try1 && G.try1.met ? (G.try1.found === 5 && G.try1.fa === 0 ? "It already meets your goal, and it got every Route 9 test photo right. You can keep it, or train a version with different photos and compare." : "It already meets your goal. You can keep it, or see if it can do better on the Route 9 test photos it got wrong.") : "It still got some Route 9 test photos wrong. Look at those. Is there a kind of photo it hasn't seen enough of?")
      ] },
      { t: "word", k: "variety" },
      kitStep("fix"),
      say("sam", () => "You trained " + G.vers.length + " versions. Silver Pine will use v" + G.chosen.v + ": it found " + G.chosen.found + " of 5 grown lynx with " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s") + "."),
      say("okafor", () => G.chosen.v === "0.1" ? "You kept the first version. In the class discussion, tell " + G.auditor.name + " why, after reading their report." : "In the class discussion, tell " + G.auditor.name + " what you changed because of their report, and what happened on the Route 9 test photos."),
      checkpoint(3),
      { t: "fn", f: () => setQuest("find", 4) },
      say("sam", "One more thing. Field Kit doesn't only say lynx or bobcat. It also says how sure it is."),
      say("sam", "And I've loaded the rest of the summer from all forty cameras. Three hundred fifty photos of wild cats. Nobody has checked them yet."),
      say("okafor", "I can't check all of them. So we need a rule: which photos come to me?"),
      { t: "word", k: "confidence" }, { t: "word", k: "threshold" },
      kitStep("use"),
      kitStep("check"),
      say("okafor", () => G.kitten ? "{name}, look at this one. SP-21, two in the morning, July 29." : "Before we close up, I always look at the photos just under the line. Like this one: SP-21, July 29, two in the morning. Field Kit was only " + G.kitP + "% sure."),
      { t: "fn", f: () => { if (!G.kitten) toast("Dr. Okafor checks by hand", "SP-21 · July 29 · 02:14"); } },
      say("okafor", "Two lynx kittens. Kittens this small never wander far from their mother."),
      say("okafor", "And three nights earlier, same camera, a grown female walked past at dusk. Same ridge as 2019. I'd bet my binoculars that's Juniper, and these are hers."),
      say("sam", "Field Kit found her!"),
      say("okafor", () => G.kitten ? "Field Kit flagged them, and I checked them myself." : "Field Kit almost filed them away as bobcats. I only found them because I looked under the line."),
      { t: "word", k: "human" },
      say("mari", "Kittens mean lynx aren't just passing through. They're raising a family on our ridge."),
      say("mari", "One good photo won't win the vote. But it's a start. Let's pin it up."),
      checkpoint(4)
    ], "Building Field Kit", () => corkboard());
  }
  function startKitLessons() { samCards(); }

  /* ================= FIELD KIT ================= */
  const STEPS = [["learn", "Learn"], ["goal", "Goal"], ["data", "Data"], ["train", "Train"], ["try", "Test"], ["why", "Audit"], ["report", "Report"], ["fix", "Improve"], ["use", "Use it"], ["check", "Check"]];
  let kitResume = null;
  function openKit(mode, resume) {
    kitResume = resume; $("kit").hidden = false; $("hud").hidden = true; $("lightbox").hidden = true;
    const idx = STEPS.findIndex((s) => s[0] === mode);
    $("ksteps").innerHTML = STEPS.map((s, i) => '<span class="' + (i === idx ? "on" : i < idx ? "done" : "") + '">' + s[1] + "</span>").join("");
    $("kver").textContent = G.chosen ? "v" + G.chosen.v + " · in use" : G.vers.length ? "v0." + G.vers.length + " · lynx or bobcat?" : "v0.1 · not trained yet";
    $("kitbody").scrollTop = 0;
    ({ learn: kitLearn, goal: kitGoal, data: () => kitData(false), train: kitTrain, try: kitTry, why: kitWhy, report: kitReport, fix: kitFix, use: kitUse, check: kitCheck })[mode]();
  }
  function closeKit() { $("kit").hidden = true; $("hud").hidden = false; const r = kitResume; kitResume = null; if (r) r(); }
  const kitStep = (mode) => ({ t: "pause", f: (k) => openKit(mode, k) });
  function foot(html) { $("kitfoot").innerHTML = html; }
  function body(html) { $("kitbody").innerHTML = html; $("kitbody").scrollTop = 0; }
  function lightbox(p, cap) {
    const lb = $("lightbox");
    lb.innerHTML = '<figure>' + PH.html(p, { cls: "big" }) + '<figcaption><span>' + esc(cap || (p.cam + " · " + p.stamp + (p.night ? " · infrared" : ""))) + '</span><button class="btn small" id="lbClose" type="button">Close</button></figcaption></figure>';
    lb.hidden = false; $("lbClose").focus();
    $("lbClose").addEventListener("click", () => { lb.hidden = true; });
    lb.onclick = (e) => { if (e.target === lb) lb.hidden = true; };
  }
  function nextBtn(label, fn) { foot('<span class="hint" id="kHint"></span><button class="btn primary" id="kGo" type="button">' + label + "</button>"); $("kGo").addEventListener("click", fn || closeKit); }

  /* ---- the photos ---- */
  let seedN = 1;
  function photo(key, o) {
    o = o || {}; const L = PH.LIB[key];
    return { key, cls: L.cls, seed: 7919 * key.length + 104729 * (seedN++), ph: key, night: o.night != null ? o.night : L.nightOnly, cam: o.cam || "SP-07", stamp: o.stamp || "2024-01-01 " + (o.time || "06:12:40"), temp: o.temp || 58, archive: !!o.archive, mirror: !!o.mirror, zoom: o.zoom || 1, src: o.src || "" };
  }
  const mk = (src) => (r) => photo(r[0], { cam: r[1], stamp: r[2], temp: r[3], src });
  // Silver Pine's own archive: folders of photos Dr. Okafor has already sorted by hand, 2021-2025.
  // Each folder is one camera, one season, one kind of cat. Five folders per season. Canada lynx live where snow covers the ground
  // for about half the year, so most lynx folders have snow in them.
  // Folders are listed oldest first. Lynx photos without snow are rare in the archive (3 of 10 lynx folders), and they and
  // the bobcat folders with snow are recent, so a team that just takes the first folders it sees gets snowy lynx only.
  const ARCHIVE = [["lynx_white", "SP-21", "2021-02-03 03:41:12", 14], ["lynx_snow", "SP-12", "2021-04-06 05:02:27", 26], ["bob_lawn", "SP-07", "2021-05-19 14:22:05", 64], ["bob_side", "SP-07", "2021-08-02 06:31:18", 70], ["lynx_ice", "SP-21", "2021-11-20 11:31:50", 24], ["lynx_frost", "SP-33", "2021-12-28 09:12:40", 11], ["bob_flowers", "SP-07", "2022-05-24 16:05:09", 66], ["bob_pounce", "SP-07", "2022-08-08 08:17:36", 68], ["bob_forest", "SP-12", "2022-09-12 19:48:02", 55], ["lynx_trot", "SP-33", "2022-11-19 08:44:51", 21], ["lynx_walk", "SP-21", "2023-01-18 07:55:31", 9], ["lynx_stride", "SP-28", "2023-04-14 16:20:03", 28], ["bob_ledge", "SP-12", "2023-05-30 09:10:44", 61], ["bob_grass", "SP-07", "2023-10-25 12:02:51", 49], ["lynx_log", "SP-07", "2024-07-14 05:40:12", 50], ["bob_log", "SP-12", "2024-07-21 12:40:13", 72], ["bob_rock", "SP-21", "2024-12-09 10:22:31", 18], ["bob_snowrock", "SP-12", "2025-01-30 13:37:10", 20], ["lynx_rocks", "SP-21", "2025-08-22 06:58:03", 54], ["lynx_autumn", "SP-28", "2025-10-11 17:05:39", 41]].map(mk("Silver Pine archive"));
  // Audit folders from a research station outside the park. No team trains on them; they are only for audits.
  // Two kinds of cat in four settings: snow, green plants, dry ground (no snow, no green), and night (infrared).
  // Each folder holds about 30 photos, made from its real photos in the same way as the archive folders.
  const ST = (key, cam, stamp, temp) => photo(key, { cam, stamp, temp, src: "Research station" });
  const STATION = [
    { id: "ls", cls: 3, env: "snow", name: "Lynx · snow", n: 30, ps: [ST("lynx_slope", "RS-04", "2025-01-12 09:03:55", 10), ST("lynx_drift", "RS-01", "2025-02-02 14:41:07", 8), ST("lynx_pine", "RS-04", "2025-02-21 07:12:44", 12)] },
    { id: "lg", cls: 3, env: "green", name: "Lynx · green plants", n: 32, ps: [ST("lynx_meadow", "RS-05", "2025-06-14 06:20:37", 58), ST("lynx_green", "RS-03", "2025-07-09 07:41:20", 61)] },
    { id: "ld", cls: 3, env: "dry", name: "Lynx · dry ground", n: 28, ps: [ST("lynx_road", "RS-02", "2025-07-02 19:15:48", 63), ST("lynx_face", "RS-05", "2025-10-04 16:22:31", 47), ST("lynx_fallrock", "RS-03", "2025-10-17 08:10:52", 44)] },
    { id: "ln", cls: 3, env: "night", name: "Lynx · night", n: 30, ps: [ST("lynx_ir", "RS-02", "2025-08-03 01:44:26", 52), ST("lynx_irpair", "RS-04", "2025-09-11 01:39:12", 39), ST("lynx_irpath", "RS-01", "2025-06-22 23:58:40", 48)] },
    { id: "bs", cls: 2, env: "snow", name: "Bobcat · snow", n: 28, ps: [ST("bob_face", "RS-03", "2025-01-09 08:03:55", 15), ST("bob_snowwalk", "RS-01", "2025-02-02 09:41:07", 12), ST("bob_gray", "RS-03", "2025-02-17 07:12:44", 9)] },
    { id: "bg", cls: 2, env: "green", name: "Bobcat · green plants", n: 34, ps: [ST("bob_moss", "RS-04", "2025-07-19 08:48:33", 66), ST("bob_greenwalk", "RS-05", "2025-06-08 07:26:15", 62), ST("bob_wildflower", "RS-02", "2025-05-27 17:44:02", 64)] },
    { id: "bd", cls: 2, env: "dry", name: "Bobcat · dry ground", n: 30, ps: [ST("bob_leaves", "RS-05", "2025-09-28 16:15:02", 60), ST("bob_boulder", "RS-02", "2025-06-30 11:02:19", 71), ST("bob_drygrass", "RS-03", "2025-10-09 15:31:47", 55)] },
    { id: "bn", cls: 2, env: "night", name: "Bobcat · night", n: 32, ps: [ST("bob_irwalk", "RS-01", "2025-08-31 03:36:08", 51), ST("bob_irlog", "RS-04", "2025-07-14 00:52:19", 56), ST("bob_irstep", "RS-02", "2025-09-20 02:11:37", 49)] }
  ].filter((F) => F.ps.length);
  const ALLP = {}; ARCHIVE.forEach((p) => { ALLP[p.key] = p; });
  // Sixteen July photos: every wild cat the three cameras beside Route 9 caught this July. Dr. Okafor has checked them by hand.
  const JULY = [["bob_stump", "SP-07", "07-03 15:22:10", 71], ["lynx_branch", "SP-21", "07-08 06:41:55", 52], ["bob_cam", "SP-12", "07-09 22:14:03", 55], ["bob_dry", "SP-21", "07-10 17:36:21", 74], ["bob_tall", "SP-07", "07-12 10:02:47", 66], ["lynx_grass", "SP-07", "07-14 05:50:19", 49], ["bob_road", "SP-12", "07-15 18:31:40", 70], ["bob_verge", "SP-07", "07-16 07:58:12", 58], ["lynx_fireweed", "SP-12", "07-18 07:12:08", 57], ["bob_prey", "SP-07", "07-20 23:47:55", 53], ["bob_sky", "SP-21", "07-22 13:05:31", 68], ["lynx_gravel", "SP-12", "07-24 06:08:22", 51], ["bob_hedge", "SP-12", "07-25 14:27:46", 77], ["lynx_cam", "SP-21", "07-26 20:52:09", 61], ["bob_ir", "SP-12", "07-28 03:09:14", 47], ["lynx_kits", "SP-21", "07-29 02:14:41", 46, true]].map((r) => photo(r[0], { cam: r[1], stamp: "2026-" + r[2], temp: r[3], night: r[4] }));
  const JUL_CAM = JULY.find((p) => p.key === "lynx_cam"), JUL_KITS = JULY.find((p) => p.key === "lynx_kits");
  const GROWN = JULY.filter((p) => p.cls === 3 && p.key !== "lynx_kits"), JBOB = JULY.filter((p) => p.cls === 2);
  const isLynx = (p) => p.cls === 3, isCat = (p) => p.cls >= 2, isSnow = (p) => PH.feat(p.key)[0] > 0.3;

  // An archive folder: 18 to 42 photos one camera took of one kind of cat in one season, already sorted by Dr. Okafor.
  // Field Kit trains on every photo in the folders a team chooses.
  // Only the cover photo is real; the others are made by changing its measurements, more for the animal than for the scene.
  const BURST = (k) => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 9973; return 18 + (h % 25); };
  const burstRows = (k) => { const f = PH.feat(k), r = SP.rng(BURST(k) * 131 + k.length), out = []; for (let i = 0; i < BURST(k); i++) out.push(f.map((v, j) => j === 2 ? v : Math.max(0, Math.min(1, v + (r() * 2 - 1) * (j < 3 ? 0.05 : 0.1))))); return out; };
  const photosOf = (keys) => keys.reduce((a, k) => a + BURST(k), 0);
  // A research-station audit folder: n photos made from its real photos in the same way.
  const testRows = (F) => { const out = [], r = SP.rng(F.n * 977 + F.id.charCodeAt(0) * 31 + F.id.charCodeAt(1)); F.ps.forEach((p, i) => { const f = PH.feat(p.key), L = F.ps.length, k = Math.floor(F.n / L) + (i < F.n % L ? 1 : 0); for (let j = 0; j < k; j++) out.push(f.map((v, jj) => jj === 2 ? v : Math.max(0, Math.min(1, v + (r() * 2 - 1) * (jj < 3 ? 0.05 : 0.1))))); }); return out; };
  const testFolder = (m, F) => { const rows = testRows(F), right = rows.filter((x) => (sig(x, m.w, m.b) >= 0.5) === (F.cls === 3)).length; return { right, total: rows.length }; };
  const stationOf = (id) => STATION.find((F) => F.id === id);

  // The rest of the summer: 350 wild-cat photos from all forty cameras, which nobody has checked yet.
  // Students only see the sixteen July photos. These are measurement rows made from the July photos with
  // small changes (seeded, so every class gets the same set), and Field Kit scores them in the cut-off step.
  const SUMMER = (() => {
    const r = SP.rng(4242), out = [], jit = (v, a) => Math.max(0, Math.min(1, v + (r() * 2 - 1) * a));
    const make = (p, n) => { const f = PH.feat(p.key); for (let k = 0; k < n; k++) out.push({ lynx: p.cls === 3, x: [jit(f[0], 0.05), jit(f[1], 0.2), r() < 0.35 ? 1 : 0].concat(f.slice(3).map((v) => jit(v, 0.07))) }); };
    JULY.forEach((p) => { if (p.key === "lynx_kits") return; make(p, p.cls === 3 ? 14 : 28); });
    return out;
  })();
  const sure = (pr) => Math.min(99, pr >= 0.5 ? Math.round(pr * 100) : Math.round((1 - pr) * 100));
  const verdict = (pr) => (pr >= 0.5 ? "Lynx" : "Bobcat") + ", " + sure(pr) + "% sure";
  const dateOf = (p) => p.archive ? "archive" : p.stamp.slice(0, 10);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const seasonOf = (p) => { const m = +p.stamp.slice(5, 7); return m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "fall"; };
  const when = (p) => { const m = +p.stamp.slice(5, 7), y = +p.stamp.slice(0, 4); return (m === 12 || m <= 2 ? "Winter " + (m === 12 ? y + 1 : y) : m <= 5 ? "Spring " + y : m <= 8 ? "Summer " + y : "Fall " + y); };
  const comp = (keys) => { const ps = keys.map((k) => ALLP[k]).filter(Boolean), cnt = (f) => ps.filter(f).reduce((a, p) => a + BURST(p.key), 0); return { sl: cnt((p) => isLynx(p) && isSnow(p)), ul: cnt((p) => isLynx(p) && !isSnow(p)), sb: cnt((p) => !isLynx(p) && isSnow(p)), ub: cnt((p) => !isLynx(p) && !isSnow(p)) }; };
  function evalModel(m, goal) {
    const found = GROWN.filter((p) => probOf(m, p) >= 0.5).length, fa = JBOB.filter((p) => probOf(m, p) >= 0.5).length;
    const g = goal || G.goal || { find: 4, fa: 1 };
    return { found, fa, met: found >= g.find && fa <= g.fa };
  }
  const goalTxt = () => G.goal ? "find at least " + G.goal.find + " of 5 lynx, at most " + G.goal.fa + " false alarm" + (G.goal.fa === 1 ? "" : "s") : "";

  /* ---- the model: logistic regression on the nine measurements, trained here in the browser ---- */
  function fitModel(items, steps) {
    const X = [], y = []; items.forEach((it) => burstRows(it.key).forEach((x) => { X.push(x); y.push(it.y); })); const n = X.length, d = X[0].length, snaps = [];
    const w = new Array(d).fill(0); let b = 0;
    for (let s = 1; s <= steps; s++) {
      const gw = new Array(d).fill(0); let gb = 0;
      for (let i = 0; i < n; i++) { let z = b; for (let j = 0; j < d; j++) z += w[j] * X[i][j]; const e = 1 / (1 + Math.exp(-z)) - y[i]; for (let j = 0; j < d; j++) gw[j] += e * X[i][j]; gb += e; }
      for (let j = 0; j < d; j++) w[j] -= gw[j] / n; b -= gb / n;
      if (s <= 24 || (s <= 200 && s % 4 === 0) || s % 16 === 0) snaps.push({ s, w: w.slice(), b, right: X.filter((x, i) => ((sig(x, w, b) >= 0.5) ? 1 : 0) === y[i]).length });
    }
    return { w, b, snaps, n };
  }
  function sig(x, w, b) { let z = b; for (let j = 0; j < x.length; j++) z += w[j] * x[j]; return 1 / (1 + Math.exp(-z)); }
  const probOf = (m, p) => sig(PH.feat(p.key), m.w, m.b);
  // Did this team fall into the snow trap? Field Kit 0.1 missed lynx in the Route 9 test photos, and most of the lynx it trained on were in snow.
  const trapped = () => { if (!G.try1 || !G.vers.length) return false; const c = comp(G.vers[0].keys); return G.try1.found < 5 && c.sl > c.ul; };

  /* ---- peer audit: each team audits another team's Field Kit, and another team audits theirs ---- */
  // Only a Field Kit's settings travel between teams, so the auditors can run it but cannot see its training photos.
  const mini = (m) => (m ? { w: m.w.slice(), b: m.b } : null);
  const mostly = (f) => f.right >= f.total / 2;
  const SUP = { yes: "The results support our hypothesis.", no: "The results do not support our hypothesis.", unsure: "Some results support our hypothesis and some do not. We need more audit folders to be sure." };
  function reportText(A) {
    const n = A.byFolder.length;
    return "We ran your Field Kit on " + n + " audit folder" + (n === 1 ? "" : "s") + ". " + A.byFolder.map((f) => f.name + ": " + f.right + " of " + f.total + " right.").join(" ") + " " + (SUP[A.support] || "");
  }
  // An audit as the prototype records it: the hypothesis, each chosen folder with its prediction and result, and a report.
  function makeAudit(by, of, ofId, hyp, plan, m) {
    const byFolder = plan.filter((x) => stationOf(x[0])).map((x) => { const F = stationOf(x[0]), r = testFolder(m, F); return { id: F.id, name: F.name, pred: x[1], right: r.right, total: r.total }; });
    const hits = byFolder.filter((f) => mostly(f) === (f.pred === "right")).length;
    const A = { by, of, ofId, hyp, keys: byFolder.map((f) => f.id), byFolder, right: byFolder.reduce((a, f) => a + f.right, 0), total: byFolder.reduce((a, f) => a + f.total, 0), support: hits === byFolder.length ? "yes" : hits === 0 ? "no" : "unsure" };
    A.text = reportText(A);
    return A;
  }
  // The audit a sample team writes. It starts from how the Field Kit did on the Route 9 test photos, as a real team would.
  function simAudit(by, of, ofId, m) {
    const e = evalModel(m, { find: 5, fa: 0 });
    if (e.found < 5) return makeAudit(by, of, ofId, "Their Field Kit will call lynx bobcats when there is no snow, and call bobcats in snow lynx. We think it treats snow as a sign of a lynx.", [["ls", "right"], ["lg", "wrong"], ["ld", "wrong"], ["bs", "wrong"]], m);
    if (e.fa > 0) return makeAudit(by, of, ofId, "Their Field Kit will call some bobcats lynx. We think it looks at the background more than the cat.", [["bs", "wrong"], ["bg", "right"], ["bd", "wrong"]], m);
    return makeAudit(by, of, ofId, "Their Field Kit will label lynx and bobcats correctly in every setting, because it found every lynx in the Route 9 test.", STATION.map((F) => [F.id, "right"]), m);
  }
  const isSample = (id) => /^(s\d|demo-)/.test(String(id || ""));
  // The sample team that pairs with a team working on its own (or a team the teacher could not pair).
  const SOLO = "Maya & Theo";
  const soloSample = () => sampleTeams().find((t) => t.name === SOLO);
  // Who this team audits ("of") and who audits this team ("by"). null while the teacher has not paired teams yet.
  function pairing() {
    const P = (inClass() && CL.pairs) || {}, me = CL.team;
    if (inClass() && P[me]) {
      const ofId = P[me], byId = Object.keys(P).find((k) => P[k] === me) || ofId;
      const t = CL.teams.find((x) => x.id === ofId), b = CL.teams.find((x) => x.id === byId);
      return { of: { id: ofId, name: t ? t.name : "", w1: t && t.w1, sample: isSample(ofId) }, by: { id: byId, name: b ? b.name : "", sample: isSample(byId) } };
    }
    if (inClass() && !CL.demo && !Object.keys(P).length) return null;
    const s = soloSample();
    return { of: { id: s.id, name: s.name, w1: s.w1, sample: true }, by: { id: s.id, name: s.name, sample: true }, solo: true };
  }
  const sameTeam = () => !G.partner || !G.auditor || G.partner.id === G.auditor.id;
  // The report another team wrote about this team's Field Kit, once it exists.
  function myReport() {
    if (G.report) return G.report;
    const by = G.auditor; if (!by || !G.m1) return null;
    if (by.sample) {
      G.report = simAudit(by.name, name(), CL.team || "me", G.m1);
      const s = sampleTeams().find((t) => t.name === by.name); if (s) s.auditOf = G.report;
      if (inClass() && isSample(by.id)) CL.db.doc("teams/" + by.id).update({ auditOf: G.report }).catch(() => {});
      return G.report;
    }
    const t = CL.teams.find((x) => x.id === by.id);
    if (t && t.auditOf && t.auditOf.ofId === CL.team) G.report = t.auditOf;
    return G.report || null;
  }
  // Audit folders where the team's v0.1 got fewer than half right, according to the report on it.
  const failed = () => ((G.report && G.report.byFolder) || []).filter((f) => !mostly(f));
  // Whether those misses line up with snow: lynx without snow or bobcats in snow went wrong, and most of the team's lynx had snow.
  const snowy = () => trapped() && failed().some((f) => { const F = stationOf(f.id); return F && ((F.cls === 3 && F.env !== "snow") || (F.cls === 2 && F.env === "snow")); });
  // Training graph: how many training photos Field Kit gets right, round by round.
  const GX0 = 46, GX1 = 426, GY0 = 30, GY1 = 176, ROUNDS = 800;
  function graphHTML(id, N) {
    const gy = (v) => (GY1 - v / N * (GY1 - GY0)).toFixed(1), gx = (r) => (GX0 + r / ROUNDS * (GX1 - GX0)).toFixed(1);
    const yt = [0, Math.round(N / 2), N].map((v) => '<line class="gl" x1="' + GX0 + '" x2="' + GX1 + '" y1="' + gy(v) + '" y2="' + gy(v) + '"/><text class="tk" x="' + (GX0 - 7) + '" y="' + (+gy(v) + 4) + '" text-anchor="end">' + v + "</text>").join("");
    const xt = [0, 200, 400, 600, 800].map((r) => '<text class="tk" x="' + gx(r) + '" y="' + (GY1 + 17) + '" text-anchor="middle">' + r + "</text>").join("");
    return '<svg class="tgraph" id="' + id + '" viewBox="0 0 440 218" role="img" aria-label="Training photos Field Kit gets right, round by round">' + yt + xt +
      '<line class="ax" x1="' + GX0 + '" x2="' + GX1 + '" y1="' + GY1 + '" y2="' + GY1 + '"/><line class="ax" x1="' + GX0 + '" x2="' + GX0 + '" y1="' + GY0 + '" y2="' + GY1 + '"/>' +
      '<text class="tl" x="' + ((GX0 + GX1) / 2) + '" y="212" text-anchor="middle">Round</text><text class="tl" x="' + (GX0 - 7) + '" y="12">Training photos right</text>' +
      '<polyline class="ln" points=""/><circle class="pt" r="4" cx="-10" cy="-10"/></svg>';
  }
  function animateTraining(m, svg, onFrame, done) {
    const N = m.n, line = svg.querySelector(".ln"), dot = svg.querySelector(".pt"), pts = [];
    const xy = (s) => [(GX0 + s.s / ROUNDS * (GX1 - GX0)).toFixed(1), (GY1 - s.right / N * (GY1 - GY0)).toFixed(1)];
    let i = 0;
    const draw = (k) => { const s = m.snaps[k], p = xy(s); pts.push(p.join(",")); line.setAttribute("points", pts.join(" ")); dot.setAttribute("cx", p[0]); dot.setAttribute("cy", p[1]); onFrame(s); };
    const tick = () => {
      if (calm()) { while (i < m.snaps.length) { const s = m.snaps[i]; pts.push(xy(s).join(",")); i += 1; } line.setAttribute("points", pts.join(" ")); const l = xy(m.snaps[m.snaps.length - 1]); dot.setAttribute("cx", l[0]); dot.setAttribute("cy", l[1]); onFrame(m.snaps[m.snaps.length - 1]); done(); return; }
      draw(i); i += 1;
      if (i < m.snaps.length) setTimeout(tick, 32); else done();
    };
    tick();
  }

  /* ---- K1: learn the field marks ---- */
  function kitLearn() {
    body('<div><h2 class="kh">How people tell the two cats apart</h2><p class="kp">You don\'t need to become cat experts. Dr. Okafor has already sorted the photos. But you will choose which ones Field Kit learns from, and you will check its answers, so you need to know what she looks at. These three field marks tell the two cats apart. The cheat sheet stays in your notebook.</p></div>' + PH.compare({ rows: ["Ears", "Tail", "Paws"] }) + ptalk("Take turns: point to each field mark on both cats and say it out loud."));
    nextBtn("Got it");
  }

  /* ---- K2: the team decides what "good enough" means ---- */
  function kitGoal() {
    G.goal = G.goal || { find: null, fa: null };
    const seg2 = (k, opts) => '<div class="gopts" data-k="' + k + '">' + opts.map((o) => '<button type="button" class="choice" data-v="' + o[0] + '" aria-pressed="' + (G.goal[k] === o[0]) + '">' + o[1] + "</button>").join("") + "</div>";
    body('<div><h2 class="kh">What should Field Kit be able to do?</h2><p class="kp">Dr. Okafor checks every photo of a wild cat herself, close to two hundred a month. Field Kit should help her. Before you build anything, decide what “good enough” means. You will test Field Kit on sixteen new photos that the cameras beside Route 9 took this July. She has already checked them: five show grown lynx, ten show bobcats, and one more you’ll meet later. Your goal says how well it must do on these Route 9 test photos.</p></div>' + ptalk("Talk about what matters more for Silver Pine: catching every lynx, or not bothering Dr. Okafor with bobcats.") + '<div class="split"><div class="card"><h3>Lynx it must find</h3><p class="kp" style="font-size:14.5px">Of the five test photos of grown lynx, Field Kit should find at least…</p>' + seg2("find", [[3, "3 of 5. Most of them is fine."], [4, "4 of 5. Almost all."], [5, "All 5. Never miss one."]]) + '</div><div class="card"><h3>False alarms allowed</h3><p class="kp" style="font-size:14.5px">Of the ten test photos of bobcats, it may call at most…</p>' + seg2("fa", [[0, "0 bobcats a lynx."], [1, "1 bobcat a lynx."], [2, "2 bobcats a lynx."]]) + "</div></div>");
    document.querySelectorAll(".gopts").forEach((g) => g.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { G.goal[g.dataset.k] = +b.dataset.v; g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); })));
    nextBtn("This is our goal", () => { if (G.goal.find == null || G.goal.fa == null) { $("kHint").textContent = "Pick one of each."; $("kHint").className = "hint err"; return; } closeKit(); });
  }

  /* ---- K3: choose and label the training photos ---- */
  function kitData(improve) {
    const cap = 10, chosen = new Map(improve ? G.cur.map((k) => [k, ALLP[k].cls]) : (G.sel || []));
    let season = "all";
    body('<div><h2 class="kh">' + (improve ? "Change what Field Kit learns from" : "Choose Field Kit’s training photos") + '</h2><p class="kp">' + (improve ? "Go back to the archive. Add, remove or swap folders, then train a new version. Each version can use up to ten folders. Every version you train is saved below, so you can compare." : "This is Silver Pine’s photo archive. Dr. Okafor sorted these photos by hand over the last five years. Each card is one <b>folder</b>: 18 to 42 photos that one camera took of one kind of cat in one season. The card shows one of them. Choose <b>up to ten folders</b>. Field Kit will learn from every photo in them, and from nothing else.") + "</p></div>" +
      ptalk(improve ? "Before each version, agree on one change and say why you expect it to help. Afterwards, check whether it did." : "For every folder you put in, say why it belongs there. Take turns choosing, and point to a field mark on the cat that a computer could learn from.") +
      '<div class="dpick"><div class="dmain"><p class="kp dsrc" id="dSrc"></p><div class="dfil" id="dFil"></div><div class="review lab" id="dGrid"></div></div><aside class="card dset"><h3>Training photos · <span id="dN"></span></h3><div id="dSet"></div>' + (improve ? '<div id="dBal" style="margin-top:8px"></div>' : "") + "</aside></div>" + (improve ? '<div id="dRes"></div><div class="card"><h3>Your versions</h3><div id="vLog"></div></div>' : ""));
    $("dFil").innerHTML = '<span>Season:</span>' + [["all", "All"], ["winter", "Winter"], ["spring", "Spring"], ["summer", "Summer"], ["fall", "Fall"]].map((f) => '<button type="button" class="btn small" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "all") + '">' + f[1] + "</button>").join("");
    $("dFil").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { season = b.dataset.f; $("dFil").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); grid(); }));
    function grid() {
      $("dSrc").textContent = "Silver Pine archive · our own cameras, 2021–2025 · sorted by Dr. Okafor";
      const list = ARCHIVE.filter((p) => season === "all" || seasonOf(p) === season);
      $("dGrid").innerHTML = list.length ? "" : '<p class="kp">No photos from that season here.</p>';
      list.forEach((p) => {
        const d = document.createElement("div"); d.className = "rv" + (chosen.has(p.key) ? " in" : ""); d.dataset.k = p.key;
        const im = img(p); im.addEventListener("click", () => lightbox(p, p.cam + " · " + when(p) + " · " + seasonOf(p))); d.appendChild(im);
        const on = chosen.has(p.key);
        d.insertAdjacentHTML("beforeend", '<div class="meta">' + p.cam + " · " + when(p) + " · " + BURST(p.key) + ' photos</div><div class="ftag ' + (p.cls === 3 ? "l" : "b") + '">' + LBL[p.cls] + '</div><div class="yn"><button type="button" aria-pressed="' + on + '">' + (on ? "In training ✓" : "Use for training") + "</button></div>");
        d.querySelector(".yn button").addEventListener("click", () => {
          if (chosen.has(p.key)) chosen.delete(p.key);
          else { if (chosen.size >= cap) { $("kHint").textContent = "That's " + cap + " folders already. Take one out first."; $("kHint").className = "hint err"; return; } chosen.set(p.key, p.cls); }
          grid(); side();
        });
        $("dGrid").appendChild(d);
      });
    }
    function side() {
      const keys = Array.from(chosen.keys()), nL = keys.filter((k) => chosen.get(k) === 3).length, nB = keys.length - nL;
      $("dN").textContent = keys.length + " of " + cap + " folders · " + photosOf(keys) + " photos";
      const th = (k) => '<span class="dth" title="' + ALLP[k].cam + '">' + PH.html(ALLP[k], { noStamp: true }) + "</span>";
      $("dSet").innerHTML = '<div class="dgrp"><b>Lynx · ' + photosOf(keys.filter((k) => chosen.get(k) === 3)) + ' photos</b><div class="dths">' + keys.filter((k) => chosen.get(k) === 3).map(th).join("") + '</div></div><div class="dgrp"><b>Bobcat · ' + photosOf(keys.filter((k) => chosen.get(k) === 2)) + ' photos</b><div class="dths">' + keys.filter((k) => chosen.get(k) === 2).map(th).join("") + "</div></div>";
      if (improve) balance(keys);
      const ok = nL >= 3 && nB >= 3;
      if (!improve) foot('<span class="hint" id="kHint">' + (ok ? "Ready when you are." : "Pick at least 3 lynx folders and 3 bobcat folders.") + '</span><button class="btn primary" id="kGo" type="button"' + (ok ? "" : " disabled") + ">Use these to train Field Kit</button>");
      else foot('<span class="hint" id="kHint">' + (ok ? "" : "Keep at least 3 lynx folders and 3 bobcat folders.") + '</span>' + (G.vers.length > 1 || (G.try1 && G.try1.met) ? '<button class="btn" id="kDone" type="button">' + (G.vers.length > 1 ? "Choose a version" : "Keep v0.1") + "</button>" : "") + '<button class="btn primary" id="kGo" type="button"' + (ok ? "" : " disabled") + ">Train v0." + (G.vers.length + 1) + "</button>");
      $("kGo").addEventListener("click", improve ? trainNext : useThese);
      if ($("kDone")) $("kDone").addEventListener("click", choose);
    }
    // What to look at while improving: what the last version still gets wrong, and what is in the photos now chosen.
    function balance(keys) {
      const last = G.vers[G.vers.length - 1], m = last.m, A = G.report || {};
      const wrong = GROWN.concat(JBOB).filter((p) => (probOf(m, p) >= 0.5) !== isLynx(p)), wl = wrong.filter(isLynx).length, wb = wrong.length - wl;
      const th = (p) => '<span class="dth" title="Really a ' + (isLynx(p) ? "lynx" : "bobcat") + '">' + PH.html(p, { noStamp: true }) + "</span>";
      $("dBal").innerHTML = '<h3>' + (wrong.length ? "What v" + last.v + " gets wrong in the Route 9 test" : "v" + last.v + " in the Route 9 test") + '</h3>' + (wrong.length ? '<p class="kp" style="font-size:13.5px;margin:0 0 6px">' + [wl ? wl + " lynx it called bobcat" + (wl > 1 ? "s" : "") : "", wb ? wb + " bobcat" + (wb > 1 ? "s" : "") + " it called lynx" : ""].filter(Boolean).join(", ") + '. What kind of photos are they?</p><div class="dths">' + wrong.map(th).join("") + "</div>" : '<p class="kp" style="font-size:13.5px;margin:0">It gets every Route 9 test photo right.</p>') +
        (A.byFolder && A.byFolder.length ? '<p class="kp" style="font-size:13.5px;margin:8px 0 0"><b>' + esc(A.by || "The") + "’s audit of your v0.1:</b> " + A.byFolder.map((f) => esc(f.name) + " " + f.right + " of " + f.total + " right").join(" · ") + "</p>" : "") +
        (trapped() ? '<h3 style="margin-top:12px">What is in the background now</h3>' + BOARD.bgTable(keys, "bal") + '<p class="kp" style="font-size:13.5px;margin:6px 0 0">Photos in the folders you have chosen right now. Compare the lynx row with the bobcat row.</p>' : "");
    }
    function useThese() {
      G.sel = Array.from(chosen.entries()); G.cur = Array.from(chosen.keys()); G.train = G.cur.map((k) => ({ key: k, y: chosen.get(k) === 3 ? 1 : 0 }));
      closeKit();
    }
    function trainNext() {
      const keys = Array.from(chosen.keys());
      const prev = G.vers[G.vers.length - 1], m = fitModel(keys.map((k) => ({ key: k, y: chosen.get(k) === 3 ? 1 : 0 })), ROUNDS), e = evalModel(m);
      const add = keys.filter((k) => prev.keys.indexOf(k) < 0), rem = prev.keys.filter((k) => keys.indexOf(k) < 0);
      const desc = (ks) => { if (!trapped()) return ks.length + " folder" + (ks.length > 1 ? "s" : "") + " (" + ks.map((k) => LBL[ALLP[k].cls].toLowerCase() + ", " + when(ALLP[k]).toLowerCase()).join("; ") + ")"; const c = comp(ks), out = []; if (c.sl) out.push(c.sl + " photos of lynx in snow"); if (c.ul) out.push(c.ul + " photos of lynx without snow"); if (c.sb) out.push(c.sb + " photos of bobcats in snow"); if (c.ub) out.push(c.ub + " photos of bobcats without snow"); return out.join(", "); };
      const diff = (add.length ? "+ " + desc(add) : "") + (add.length && rem.length ? "; " : "") + (rem.length ? "− " + desc(rem) : "") || "No change in folders";
      const v = { v: "0." + (G.vers.length + 1), keys, m, n: photosOf(keys), found: e.found, fa: e.fa, met: e.met, diff };
      G.vers.push(v); G.cur = keys; G.fixTries = G.vers.length - 1;
      $("kver").textContent = "v" + v.v + " · lynx or bobcat?";
      $("dRes").innerHTML = '<div class="card"><h3>Training v' + v.v + " · " + photosOf(keys) + ' photos</h3><div class="split"><div>' + graphHTML("tGraphN", photosOf(keys)) + '</div><div id="dOut"><p class="kp">Training…</p></div></div></div>';
      $("dRes").scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
      foot('<span class="hint">Training…</span>');
      animateTraining(m, $("tGraphN"), () => {}, () => {
        $("dOut").innerHTML = '<div class="score2"><div class="stat"><span>Route 9 lynx found</span><b>' + e.found + ' of 5</b></div><div class="stat"><span>Route 9 bobcats called lynx</span><b>' + e.fa + " of " + JBOB.length + '</b></div></div><p class="kp" style="font-size:15px">' + (e.met ? "<b>This version meets your goal.</b> " : "<b>Not yet at your goal</b> (" + goalTxt() + "). ") + "On its own training photos: " + m.snaps[m.snaps.length - 1].right + " of " + m.n + " right.</p>";
        log(); grid(); side();
      });
    }
    function log() {
      $("vLog").innerHTML = '<table class="vlog"><tr><th>Version</th><th>Photos</th><th>What changed</th><th>Lynx found</th><th>False alarms</th><th>Goal</th></tr>' + G.vers.map((v) => "<tr><td><b>v" + v.v + "</b></td><td>" + v.n + "</td><td>" + esc(v.diff) + "</td><td>" + v.found + " of 5</td><td>" + v.fa + " of " + JBOB.length + "</td><td>" + (v.met ? "✓ met" : "–") + "</td></tr>").join("") + "</table>";
    }
    function choose() {
      $("dRes").innerHTML = '<div class="card" id="dChoose"><h3>Which version should Silver Pine use?</h3><p class="kp" style="font-size:15px">Pick one. You can keep training if none is good enough yet.</p><div class="tmopts">' + G.vers.map((v, i) => '<button type="button" class="choice" data-i="' + i + '" aria-pressed="false">v' + v.v + ": " + v.found + " of 5 lynx, " + v.fa + " false alarm" + (v.fa === 1 ? "" : "s") + (v.met ? " · meets your goal" : "") + "</button>").join("") + "</div></div>";
      $("dRes").scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
      let pick = -1;
      $("dChoose").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { pick = +b.dataset.i; $("dChoose").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
      foot('<span class="hint" id="kHint"></span><button class="btn" id="kBack" type="button">Keep training</button><button class="btn primary" id="kGo" type="button">Use this version</button>');
      $("kBack").addEventListener("click", () => { $("dRes").innerHTML = ""; side(); });
      $("kGo").addEventListener("click", () => {
        if (pick < 0) { $("kHint").textContent = "Pick a version first."; $("kHint").className = "hint err"; return; }
        const v = G.vers[pick]; G.m2 = v.m; G.chosen = v; G.fix = { found: v.found, fa: v.fa, v: v.v, n: v.n }; $("kver").textContent = "v" + v.v + " · in use"; closeKit();
      });
    }
    grid(); side(); if (improve) log();
  }
  const LBL = { 3: "Lynx", 2: "Bobcat" };

  /* ---- K4: train ---- */
  function kitTrain() {
    const L = G.cur.filter((k) => ALLP[k].cls === 3), B = G.cur.filter((k) => ALLP[k].cls === 2), N = photosOf(G.cur);
    const th = (k) => '<span class="dth" title="' + ALLP[k].cam + '">' + PH.html(ALLP[k], { noStamp: true }) + "</span>";
    body('<div><h2 class="kh">Ready to train</h2><p class="kp">Field Kit starts out knowing nothing about cats. It will go through your ' + N + ' photos again and again. Each round it guesses “lynx” or “bobcat” for every photo, checks Dr. Okafor’s answer, and adjusts itself a little. It does this 800 times.</p></div>' +
      '<div class="split w"><div class="card"><h3>Lynx · ' + photosOf(L) + ' photos in ' + L.length + ' folders</h3><div class="dths big">' + L.map(th).join("") + '</div></div><div class="card"><h3>Bobcat · ' + photosOf(B) + ' photos in ' + B.length + ' folders</h3><div class="dths big">' + B.map(th).join("") + "</div></div></div>" +
      ptalk("Look at your photos one more time. If these were the only photos you had ever seen, how would you describe a lynx? And a bobcat?"));
    nextBtn("Train Field Kit", train);
    function train() {
      G.m1 = fitModel(G.train, ROUNDS);
      const e = evalModel(G.m1);
      G.vers = [{ v: "0.1", keys: G.cur.slice(), m: G.m1, n: N, found: e.found, fa: e.fa, met: e.met, diff: "First version" }];
      $("kver").textContent = "v0.1 · lynx or bobcat?";
      body('<div><h2 class="kh">Training Field Kit</h2><p class="kp">Each round, Field Kit guesses every one of your ' + N + ' photos, checks Dr. Okafor’s answers, and adjusts itself. The line shows how many of these photos it gets right. This is how it learns, not a test.</p></div><div class="split w"><div class="card"><h3>Photos it learns from: how many it gets right</h3>' + graphHTML("tGraph", N) + '</div><div class="card"><h3>Progress</h3><div class="readout">Round <b id="tStep">0</b> of ' + ROUNDS + '</div><div class="big" id="tRight">0<small>of ' + N + ' right</small></div><div id="tNote"></div></div></div>');
      foot('<span class="hint">Training…</span>');
      animateTraining(G.m1, $("tGraph"), (s) => { $("tStep").textContent = s.s; $("tRight").innerHTML = s.right + "<small>of " + N + " right</small>"; }, () => {
        G.trainRight = G.m1.snaps[G.m1.snaps.length - 1].right;
        const all = G.trainRight === N;
        const first = G.m1.snaps.find((x) => x.right === G.trainRight);
        $("tNote").innerHTML = '<p class="kp" style="font-size:15px">Field Kit now gets <b>' + (all ? "all " + N : G.trainRight + " of " + N) + "</b> training photos right. It got there by round " + first.s + ".</p>" + ptalk((all ? "It got all its training photos right." : "It gets " + G.trainRight + " of its " + N + " training photos right.") + " On new photos it has never seen, do you think it will do as well? Why?");
        nextBtn("Done");
      });
    }
  }

  /* ---- K5: test it on the Route 9 test photos ---- */
  function kitTry() {
    body('<div><h2 class="kh">The Route 9 test photos</h2><p class="kp">Sixteen photos of wild cats that the three cameras beside Route 9 took this July. Dr. Okafor has checked every one, so we know the answers. Field Kit has never seen any of them. Your goal: ' + goalTxt() + ".</p></div><div class=\"review\" id=\"try\"></div>");
    JULY.forEach((p) => {
      const d = document.createElement("div"); d.className = "rv"; d.dataset.k = p.key;
      const im = img(p); im.addEventListener("click", () => lightbox(p)); d.appendChild(im);
      d.insertAdjacentHTML("beforeend", '<div class="meta">' + p.cam + " · " + dateOf(p) + '</div><div class="fk" hidden></div>');
      $("try").appendChild(d);
    });
    nextBtn("Run Field Kit", () => {
      const pr = JULY.map((p) => probOf(G.m1, p)), e = evalModel(G.m1);
      G.try1 = { found: e.found, fa: e.fa, met: e.met, calls: pr.filter((x) => x >= 0.5).length, camBob: Math.min(99, Math.round((1 - probOf(G.m1, JUL_CAM)) * 100)), camMiss: probOf(G.m1, JUL_CAM) < 0.5 };
      foot('<span class="hint">Field Kit is sorting…</span>');
      const cards = $("try").querySelectorAll(".rv");
      cards.forEach((d, i) => setTimeout(() => { const f = d.querySelector(".fk"); f.hidden = false; f.className = "fk " + (pr[i] >= 0.5 ? "l" : "b"); f.textContent = "Field Kit: " + verdict(pr[i]); }, calm() ? 0 : i * 120));
      setTimeout(() => {
        if (G.try1.camMiss) { const c = $("try").querySelector('[data-k="lynx_cam"]'); c.classList.add("flagme"); c.insertAdjacentHTML("afterbegin", '<span class="sticky stk">Look at the ears!</span>'); c.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); }
        $("kitbody").insertAdjacentHTML("beforeend", '<div class="card"><h3>Dr. Okafor checked the answers</h3><div class="score2"><div class="stat"><span>Grown lynx found</span><b>' + e.found + ' of 5</b></div><div class="stat"><span>Bobcats called lynx</span><b>' + e.fa + " of " + JBOB.length + '</b></div></div><p class="kp" style="font-size:15px">' + (e.met ? "<b>That meets your goal.</b>" : "<b>That misses your goal</b> (" + goalTxt() + ").") + "</p></div>");
        nextBtn("Done");
      }, calm() ? 0 : JULY.length * 120 + 300);
    });
  }

  /* ---- K6: audit another team's Field Kit in five steps (Morales-Navarro et al., 2025b) ---- */
  const AUDIT = ["Hypothesis", "Choose folders", "Run", "Compare", "Report"];
  const PREDW = { right: "Mostly right", wrong: "Mostly wrong" };
  const thumbs = (ps) => '<span class="fthumbs" style="grid-template-columns:repeat(' + ps.length + ',1fr)">' + ps.map((p) => PH.html(p, { noStamp: true })).join("") + "</span>";
  // How a Field Kit labeled the sixteen Route 9 test photos, with Dr. Okafor's answers.
  function route9Card(m, title) {
    const rows = JULY.map((p) => ({ p, lynx: probOf(m, p) >= 0.5 })), e = evalModel(m, { find: 5, fa: 0 });
    return '<div class="card"><h3>' + esc(title) + '</h3><div class="score2"><div class="stat"><span>Grown lynx found</span><b>' + e.found + ' of 5</b></div><div class="stat"><span>Bobcats called lynx</span><b>' + e.fa + " of " + JBOB.length + '</b></div></div><div class="review mini">' + rows.map((r) => { const ok = r.lynx === isLynx(r.p); return '<div class="rv' + (ok ? "" : " flagme") + '"><span class="mimg">' + PH.html(r.p, { noStamp: true }) + '</span><div class="meta">Really a ' + (isLynx(r.p) ? "lynx" : "bobcat") + (r.p.night ? " · night" : "") + '</div><div class="fk ' + (ok ? "ok" : "bad") + '">Field Kit: ' + (r.lynx ? "lynx" : "bobcat") + (ok ? " ✓" : " ✗") + "</div></div>"; }).join("") + '</div><p class="kp" style="font-size:13.5px;margin:6px 0 0">Red outline = Field Kit’s answer was wrong. Dr. Okafor checked every photo.</p></div>';
  }
  function cmpTable(A, who) {
    return '<table class="acmp"><tr><th>Audit folder</th><th>' + esc(who) + " predicted</th><th>Result</th><th>Match?</th></tr>" + A.byFolder.map((f) => { const hit = mostly(f) === (f.pred === "right"); return "<tr><td>" + esc(f.name) + "</td><td>" + (PREDW[f.pred] || "–") + "</td><td>" + f.right + " of " + f.total + " right</td><td class=\"" + (hit ? "y" : "n") + "\">" + (hit ? "Yes" : "No") + "</td></tr>"; }).join("") + "</table>";
  }
  // Before the audit: who this team audits, and who audits it. Waits for the teacher's pairs if needed.
  function findPartner(resume) {
    const ov = $("guessov");
    let t = 0, shown = false;
    const use = (p) => { clearInterval(t); G.partner = { id: p.of.id, name: p.of.name, sample: !!p.of.sample }; G.pm = p.of.w1; G.auditor = { id: p.by.id, name: p.by.name, sample: !!p.by.sample }; syncTeam(G.stage || 2); if (shown) { ov.hidden = true; $("hud").hidden = false; } resume(); };
    const check = () => {
      const p = pairing();
      if (p && p.of.w1 && p.of.name && p.by.name) return use(p);
      const msg = !p ? "Your teacher is pairing teams for the audit." : "Your teacher paired your team with " + (p.of.name || "another team") + ". They are still finishing Part 2.";
      if (!shown) {
        shown = true; ov.hidden = false; $("hud").hidden = true;
        ov.innerHTML = '<div class="paper gpaper" role="dialog" aria-labelledby="pwT"><div class="eyebrow">Part 3 · Audit</div><h2 id="pwT">Waiting for your audit partner</h2><p id="pwMsg"></p><p class="kp" style="font-size:14.5px">This screen moves on by itself. While you wait, talk about it: what would you test first in another team’s Field Kit?</p><div class="row"><span class="msg"></span><button class="btn small" id="pwSolo" type="button">Our teacher says: audit the sample team</button></div></div>';
        $("pwSolo").addEventListener("click", () => { const s = soloSample(); use({ of: { id: s.id, name: s.name, w1: s.w1, sample: true }, by: { id: s.id, name: s.name, sample: true } }); });
      }
      $("pwMsg").textContent = msg;
    };
    check();
    if (!G.partner || G.partner.id == null || shown) t = setInterval(() => { if (!shown) return clearInterval(t); check(); }, 600);
  }
  function kitWhy() {
    const P = G.partner, m = G.pm;
    G.auditOf = G.auditOf && G.auditOf.ofId === P.id ? G.auditOf : { by: name(), of: P.name, ofId: P.id, hyp: "", pred: {}, keys: [], byFolder: [], right: null, total: null, support: null, text: "" };
    const A = G.auditOf; A.pred = A.pred || {};
    const stepper = (i) => '<ol class="astep">' + AUDIT.map((s, j) => '<li class="' + (j < i ? "done" : j === i ? "on" : "") + '"><b>' + (j + 1) + "</b>" + s + "</li>").join("") + "</ol>";
    body('<div><div class="eyebrow">Part 3 · Audit another team’s Field Kit</div><h2 class="kh">Audit ' + esc(P.name) + '’s Field Kit</h2><p class="kp">You can run ' + esc(P.name) + '’s Field Kit, but you can’t see the photos it learned from. Real auditors work the same way. They make a hypothesis, choose inputs that could test it, run the test, compare the results, and report what they found. You will do the same in five steps.</p></div><div id="aStep">' + stepper(0) + "</div>" + route9Card(m, P.name + "’s Field Kit on the Route 9 test photos") + '<div id="wMore"></div>');
    foot('<span class="hint">Work through the five audit steps.</span>');
    const go = (id) => { const el = $(id); if (el) el.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); };
    $("wMore").innerHTML = '<div class="card astage" id="a1"><div class="anum">1</div><h3>Write a hypothesis</h3>' + ptalk("Look at the photos " + esc(P.name) + "’s Field Kit got wrong. What do you think it will do with other photos, and why? Agree on one sentence.") + '<textarea id="aHyp" class="atxt" maxlength="200" placeholder="We think their Field Kit will call … , because …">' + esc(A.hyp || "") + '</textarea><div class="row"><span class="msg" id="hMsg"></span><button type="button" class="btn primary" id="hGo">Next: choose audit folders</button></div></div><div id="a2wrap"></div>';
    $("hGo").addEventListener("click", () => { const v = $("aHyp").value.trim(); if (v.length < 8) { $("hMsg").className = "msg err"; $("hMsg").textContent = "Write your hypothesis first."; return; } A.hyp = v; $("hMsg").className = "msg"; $("hMsg").textContent = ""; $("aStep").innerHTML = stepper(1); step2(); });
    function step2() {
      if ($("a2")) return;
      $("a2wrap").innerHTML = '<div class="card astage" id="a2"><div class="anum">2</div><h3>Choose audit folders</h3><p class="kp" style="font-size:15px">A research station outside the park keeps these ' + STATION.length + ' folders for audits only. No team trained on them. Each folder holds about 30 photos of one kind of cat in one setting. Choose the folders that could show whether your hypothesis is right. For each one you choose, predict how ' + esc(P.name) + '’s Field Kit will do.</p>' + ptalk("For every folder you choose, say out loud what your hypothesis predicts, and why this folder could check it.") + '<div class="apool fold" id="aPool"></div><div class="row"><span class="msg" id="aMsg"></span><button type="button" class="btn primary" id="aRun">Run the audit</button></div></div><div id="a3wrap"></div>';
      STATION.forEach((F) => {
        const d = document.createElement("div"); d.className = "afold" + (A.pred[F.id] ? " on" : ""); d.dataset.id = F.id;
        d.innerHTML = thumbs(F.ps) + '<span class="atag">' + esc(F.name) + " · " + F.n + ' photos</span><div class="apred" role="group" aria-label="Prediction for ' + esc(F.name) + '"><button type="button" data-v="right" aria-pressed="' + (A.pred[F.id] === "right") + '">Mostly right</button><button type="button" data-v="wrong" aria-pressed="' + (A.pred[F.id] === "wrong") + '">Mostly wrong</button></div>';
        d.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
          A.pred[F.id] = A.pred[F.id] === b.dataset.v ? undefined : b.dataset.v; if (!A.pred[F.id]) delete A.pred[F.id];
          d.classList.toggle("on", !!A.pred[F.id]); d.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", A.pred[F.id] === x.dataset.v));
          const n = Object.keys(A.pred).length; $("aMsg").className = "msg"; $("aMsg").textContent = n ? n + " folder" + (n === 1 ? "" : "s") + " chosen" : "";
        }));
        $("aPool").appendChild(d);
      });
      $("aRun").addEventListener("click", () => { if (Object.keys(A.pred).length < 2) { $("aMsg").className = "msg err"; $("aMsg").textContent = "Choose at least two folders, with a prediction for each."; return; } step3(); });
      go("a2");
    }
    function step3() {
      $("aRun").disabled = true; $("aPool").querySelectorAll("button").forEach((b) => { b.disabled = true; });
      $("aStep").innerHTML = stepper(2);
      const plan = STATION.filter((F) => A.pred[F.id]).map((F) => [F.id, A.pred[F.id]]);
      const R = makeAudit(name(), P.name, P.id, A.hyp, plan, m);
      Object.assign(A, { keys: R.keys, byFolder: R.byFolder, right: R.right, total: R.total });
      $("a3wrap").innerHTML = '<div class="card astage" id="a3"><div class="anum">3</div><h3>Run ' + esc(P.name) + '’s Field Kit on your audit folders</h3><div class="vs" id="aRes"></div></div><div id="a4wrap"></div>';
      A.byFolder.forEach((f, i) => {
        const F = stationOf(f.id), d = document.createElement("div"); d.className = "rv fold";
        d.innerHTML = thumbs(F.ps) + '<div class="meta">' + esc(f.name) + " · " + f.total + ' photos · you predicted ' + PREDW[f.pred].toLowerCase() + '</div><div class="fk" hidden></div>';
        $("aRes").appendChild(d);
        setTimeout(() => { const el = d.querySelector(".fk"); el.hidden = false; const good = mostly(f); el.className = "fk " + (good ? "ok" : "bad"); el.textContent = "Field Kit got " + f.right + " of " + f.total + " right"; if (!good) d.classList.add("flagme"); }, calm() ? 0 : 250 + i * 300);
      });
      setTimeout(step4, calm() ? 0 : 450 + A.byFolder.length * 300);
      go("a3");
    }
    function step4() {
      $("aStep").innerHTML = stepper(3);
      $("a4wrap").innerHTML = '<div class="card astage" id="a4"><div class="anum">4</div><h3>Compare the results</h3><p class="kp" style="font-size:15px">“Mostly right” means at least half of the photos in the folder.</p>' + cmpTable(A, "We") + ptalk("Compare the folders with each other and with your predictions. Do the results support your hypothesis?" + '<div class="tmopts" id="aSup"><button type="button" class="choice" data-v="yes">Yes, the results support our hypothesis.</button><button type="button" class="choice" data-v="no">No, the results do not support it.</button><button type="button" class="choice" data-v="unsure">Partly. We need more audit folders to be sure.</button></div>') + '</div><div id="a5wrap"></div>';
      $("aSup").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { A.support = b.dataset.v; $("aSup").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); step5(); }));
      go("a4");
    }
    function step5() {
      $("aStep").innerHTML = stepper(4);
      const draft = reportText(A);
      if (!$("a5")) {
        $("a5wrap").innerHTML = '<div class="card astage" id="a5"><div class="anum">5</div><h3>Write the report for ' + esc(P.name) + '</h3><p class="kp" style="font-size:15px">The tool has put your hypothesis and results together. Edit the report so ' + esc(P.name) + ' can understand it, then give it to them. They will use it to improve their Field Kit.</p><div class="arep"><span class="ah">Our hypothesis</span><p>' + esc(A.hyp) + '</p><span class="ah">What we found</span><textarea id="aTxt" class="atxt" maxlength="320"></textarea></div></div>';
        nextBtn("Give the report to " + P.name, () => {
          const v = $("aTxt").value.trim(); if (v.length < 8) { $("kHint").textContent = "Write the report first."; $("kHint").className = "hint err"; return; }
          A.text = v; A.done = true; delete A.pred;
          if (P.sample) { const s = sampleTeams().find((t) => t.name === P.name); if (s) s.audit = A; if (inClass() && isSample(P.id)) CL.db.doc("teams/" + P.id).update({ audit: A }).catch(() => {}); }
          syncTeam(G.stage || 2); closeKit();
        });
      }
      $("aTxt").value = draft;
      go("a5");
    }
  }
  // The report another team wrote about this team's Field Kit. Waits until the auditors give it.
  function kitReport() {
    const B = G.auditor;
    let t = 0;
    const show = () => {
      const R = myReport();
      if (!R) {
        body('<div><div class="eyebrow">Part 3 · The audit of your Field Kit</div><h2 class="kh">Waiting for ' + esc(B.name) + '’s report</h2></div><div class="card await"><p class="kp">' + esc(B.name) + ' is still auditing your Field Kit. Their report appears here as soon as they give it to you.</p>' + ptalk("While you wait: which of your Route 9 test photos do you think they will ask about?") + "</div>" + route9Card(G.m1, "Your Field Kit 0.1 on the Route 9 test photos"));
        foot('<span class="hint" id="kHint">This screen moves on by itself.</span><button class="btn" id="kSkip" type="button">Our teacher says: go on without it</button>');
        $("kSkip").addEventListener("click", () => { clearInterval(t); G.noReport = true; closeKit(); });
        if (!t) t = setInterval(() => { if ($("kit").hidden) return clearInterval(t); if (myReport()) { clearInterval(t); show(); } }, 600);
        return;
      }
      body('<div><div class="eyebrow">Part 3 · The audit of your Field Kit</div><h2 class="kh">' + esc(R.by || B.name) + ' audited your Field Kit</h2><p class="kp">They ran your Field Kit 0.1 on audit folders that no team trained on. Here is their report.</p></div><div class="card"><div class="arep"><span class="ah">Their hypothesis</span><p>' + esc(R.hyp) + '</p><span class="ah">Their results</span>' + cmpTable(R, "They") + '<span class="ah">Their report</span><p>' + esc(R.text) + "</p></div></div>" + (G.guess ? '<div class="myguess"><span>Our guess from Part 2</span>' + esc(G.guess) + "<em>How does their finding compare with your guess?</em></div>" : "") + ptalk("Read the report together. Which results surprised you? Do you agree with it? Decide what you will change first."));
      nextBtn("We read it");
    };
    show();
  }

  /* ---- K7: improve it, version by version ---- */
  function kitFix() { kitData(true); }

  /* ---- K7: choose a cut-off ---- */
  function kitUse() {
    const rows = JULY.map((p) => ({ p, pr: probOf(G.m2, p) })).sort((a, b) => b.pr - a.pr);
    G.ranked = rows;
    body('<div><h2 class="kh">Which photos should Dr. Okafor check?</h2><p class="kp">Field Kit gives every photo a number: how sure it is that the photo shows a lynx. Use the Route 9 test photos, where you know the answers, to pick a cut-off. Photos at or above it go to Dr. Okafor. Photos below it get filed as bobcats, and nobody looks at them again.</p></div>' + ptalk("Each of you picks a number on your own first. Then explain your choice to each other and agree on one.") + '<div class="split w"><div class="card"><h3>Route 9 test photos, most lynx-like first</h3><div class="rank" id="rank"></div></div><div class="card thresh"><h3>Your cut-off</h3><div class="val" id="thrV"></div><input type="range" id="thr" min="5" max="95" step="5" value="50" aria-label="Cut-off"><div class="readout">Test photos · to Dr. Okafor: <b id="thrN"></b> &nbsp; Filed as bobcat: <b id="thrF"></b></div><p class="kp" style="font-size:14.5px;margin-top:10px"><b>The rest of the summer:</b> Field Kit also scored about 350 photos from the rest of the summer that nobody has checked. At this cut-off, <b id="thrS"></b> go to Dr. Okafor and <b id="thrS2"></b> are filed as bobcats without anyone looking.</p><p class="kp" id="thrNote" style="font-size:14.5px"></p></div></div>');
    $("rank").innerHTML = rows.map((r, i) => '<div class="rk" data-i="' + i + '"><span class="th">' + PH.html(r.p, { noStamp: true }) + '</span><span class="nm">' + r.p.cam + " · " + r.p.stamp.slice(5, 10) + (r.p.night ? " · night" : "") + '</span><span class="bar"><i style="width:' + Math.round(r.pr * 100) + '%"></i></span><span class="v">' + Math.round(r.pr * 100) + "%</span></div>").join("");
    $("rank").querySelectorAll(".rk").forEach((el) => el.querySelector(".th").addEventListener("click", () => lightbox(rows[+el.dataset.i].p)));
    let moved = false;
    function upd() {
      const t = +$("thr").value / 100, n = rows.filter((r) => r.pr >= t).length;
      $("thrV").textContent = Math.round(t * 100) + "%"; $("thrN").textContent = n; $("thrF").textContent = rows.length - n; const ns = SUMMER.filter((q) => sig(q.x, G.m2.w, G.m2.b) >= t).length; $("thrS").textContent = ns; $("thrS2").textContent = SUMMER.length - ns;
      $("rank").querySelectorAll(".rk").forEach((el, i) => { el.classList.toggle("in", rows[i].pr >= t); el.classList.toggle("cut", rows[i].pr < t && (i === 0 || rows[i - 1].pr >= t)); });
      const near = rows.filter((r) => r.pr < t && r.pr >= t - 0.25).length;
      $("thrNote").innerHTML = t <= 0.3 ? "Low cut-off: Dr. Okafor checks more photos, and some will be bobcats. Those are <b>false alarms</b>. They cost her time." : t >= 0.7 ? "High cut-off: less checking. But if a lynx scores under the line, nobody will ever see it. That's a <b>miss</b>." + (near ? " " + near + " photo" + (near === 1 ? " is" : "s are") + " just under the line." : "") : "Somewhere in the middle. Some false alarms, maybe some misses. Which mistake would cost Silver Pine more?";
      if (moved) { learn("falsealarm"); learn("miss"); }
    }
    $("thr").addEventListener("input", () => { moved = true; upd(); });
    upd();
    nextBtn("Send them to Dr. Okafor", () => { G.thr = +$("thr").value / 100; G.summer = SUMMER.filter((q) => sig(q.x, G.m2.w, G.m2.b) >= G.thr).length; learn("falsealarm"); learn("miss"); closeKit(); });
  }

  /* ---- K8: check the flagged photos ---- */
  function kitCheck() {
    const fl = G.ranked.filter((r) => r.pr >= G.thr), ans = fl.map(() => null);
    G.kitten = fl.some((r) => r.p.key === "lynx_kits"); G.kitP = Math.round(probOf(G.m2, JUL_KITS) * 100);
    if (!fl.length) {
      body('<div><h2 class="kh">Nothing to check</h2><p class="kp">At ' + Math.round(G.thr * 100) + "%, Field Kit wasn't that sure about any photo. Pick a lower cut-off.</p></div>");
      nextBtn("Change the cut-off", () => openKit("use", kitResume)); return;
    }
    body('<div><h2 class="kh">Check Field Kit\'s picks</h2><p class="kp">Field Kit sent Dr. Okafor ' + fl.length + " photo" + (fl.length === 1 ? "" : "s") + ". Before she looks, make your own call with the field guide: is each one really a lynx?</p></div>" + ptalk("Decide each photo together. Say which field mark you used.") + "<div class=\"review\" id=\"rv\"></div>");
    fl.forEach((r, i) => {
      const d = document.createElement("div"); d.className = "rv";
      const im = img(r.p); im.addEventListener("click", () => lightbox(r.p, r.p.cam + " · " + r.p.stamp + " · Field Kit: " + Math.round(r.pr * 100) + "% lynx")); d.appendChild(im);
      d.insertAdjacentHTML("beforeend", '<div class="meta">' + r.p.cam + " · " + Math.round(r.pr * 100) + '% lynx</div><div class="yn" role="group" aria-label="Your call for photo ' + (i + 1) + '"><button type="button" data-v="1" aria-pressed="false">Lynx</button><button type="button" data-v="0" aria-pressed="false">Not lynx</button></div><div class="truth" hidden></div>');
      d.querySelectorAll(".yn button").forEach((b) => b.addEventListener("click", () => { ans[i] = +b.dataset.v; d.querySelectorAll(".yn button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
      $("rv").appendChild(d);
    });
    foot('<span class="hint" id="kHint">Make a call on every photo.</span><button class="btn primary" id="kGo" type="button">Compare with Dr. Okafor</button>');
    $("kGo").addEventListener("click", () => {
      if (ans.some((a) => a == null)) { $("kHint").textContent = "Make a call on every photo first."; $("kHint").className = "hint err"; return; }
      let agree = 0;
      $("rv").querySelectorAll(".rv").forEach((d, i) => { const real = isLynx(fl[i].p), ok = (ans[i] === 1) === real; if (ok) agree++; const t = d.querySelector(".truth"); t.hidden = false; t.className = "truth " + (ok ? "good" : "bad"); t.textContent = "Dr. Okafor: " + (real ? "lynx" : "bobcat") + (ok ? " ✓" : ""); });
      G.flags = fl.length; G.found = fl.filter((r) => isLynx(r.p)).length; G.fa = fl.length - G.found; G.agree = agree;
      const missed = G.ranked.filter((r) => r.pr < G.thr && isLynx(r.p)).length; G.missed = missed;
      foot('<span class="hint">You agreed with Dr. Okafor on ' + agree + " of " + fl.length + ". <b>" + G.found + " lynx</b>" + (G.fa ? ", " + G.fa + " false alarm" + (G.fa === 1 ? "" : "s") : ", no false alarms") + (missed ? ", and " + missed + " lynx photo" + (missed === 1 ? "" : "s") + " below your line." : ".") + '</span><button class="btn primary" id="kGo2" type="button">See what she found</button>');
      $("kGo2").addEventListener("click", closeKit);
    });
  }


  /* ---------------- the team's guess (in the story) ---------------- */
  function openGuess(resume) {
    const ov = $("guessov");
    ov.innerHTML = '<div class="paper gpaper" role="dialog" aria-labelledby="gT"><div class="eyebrow">Field notebook</div><h2 id="gT">Our guess</h2><p>Field Kit found ' + (G.try1 ? G.try1.found : 0) + ' of the 5 grown lynx in the Route 9 test photos. What does your team think Field Kit actually learned from your photos? Agree on one idea and write it down. It\'s fine to be unsure.</p><textarea id="gTxt" maxlength="240" placeholder="We think Field Kit…">' + esc(G.guess || "") + '</textarea><div class="row"><span class="msg" id="gMsg"></span><button class="btn primary" id="gGo" type="button">Write it down</button></div></div>';
    ov.hidden = false; $("hud").hidden = true; $("gTxt").focus();
    $("gGo").addEventListener("click", () => {
      const v = $("gTxt").value.trim();
      if (v.length < 3) { $("gMsg").className = "msg err"; $("gMsg").textContent = "Write your team's idea first. A short one is fine."; return; }
      G.guess = v; ov.hidden = true; $("hud").hidden = false; resume();
    });
  }

  /* ---------------- class mode: checkpoints the teacher opens ---------------- */
  const dbP = (window.SPHOST && typeof window.SPHOST.use === "function") ? window.SPHOST.use("db").catch(() => null) : Promise.resolve(null);
  const CL = { code: store.get("sp3-class", ""), team: store.get("sp3-team", ""), open: -1, show: -1, spot: [], pairs: {}, teams: [], help: false, db: null, unsub: null, unsubT: null, onOpen: null, onBoard: null, chain: Promise.resolve() };
  const inClass = () => !!(CL.code && CL.db);
  const isOpen = (n) => !inClass() || CL.open >= n;
  function watchClass() {
    if (CL.unsub) CL.unsub();
    if (CL.unsubT) CL.unsubT();
    CL.unsub = CL.db.doc("classes/" + CL.code).onSnapshot((s) => {
      const d = s.exists ? s.data() : {};
      CL.open = +d.open || 0; CL.show = d.show == null ? -1 : +d.show; CL.spot = d.spot || []; CL.pairs = d.pairs || {}; CL.demo = !!d.demo; eyesUp(!!d.eyes);
      if (CL.onOpen) CL.onOpen(); if (CL.onBoard) CL.onBoard();
    }, () => {});
    CL.unsubT = CL.db.collection("teams").where("cls", "==", CL.code).onSnapshot((q) => {
      CL.teams = q.docs.map((d) => { const x = d.data(); x.id = d.id; return x; });
      const me = CL.teams.find((t) => t.id === CL.team); CL.help = !!(me && me.help); helpBtn();
      if (CL.onBoard) CL.onBoard();
    }, () => {});
  }

  // A ready-made class, so anyone who opens the page lands in a class and can play straight through.
  // All four parts are open and sample teams are already on the class board. A teacher who wants to run
  // the real lesson starts a new class in the Class view and gives teams its code.
  const DEMO = "PINE";
  const readyP = dbP.then(async (db) => {
    CL.db = db;
    if (!db) return;
    if (!CL.code && !store.get("sp3-auto", false)) {
      try {
        const d = db.doc("classes/" + DEMO), s = await d.get();
        if (!s.exists) await d.set({ open: 5, show: -1, spot: [], eyes: false, at: 0, demo: true, created: Date.now() });
        store.set("sp3-auto", true);
        await joinClass(DEMO);
        return;
      } catch (e) {}
    }
    if (CL.code) watchClass();
  });
  async function joinClass(code) {
    code = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!code) return "Type the code first.";
    if (!CL.db) return "Can’t reach the class right now. Try again in a moment.";
    let s; try { s = await CL.db.doc("classes/" + code).get(); } catch (e) { return "Couldn't reach the class. Try again."; }
    if (!s.exists && code === DEMO) { try { await CL.db.doc("classes/" + DEMO).set({ open: 5, show: -1, spot: [], eyes: false, at: 0, demo: true, created: Date.now() }); s = await CL.db.doc("classes/" + DEMO).get(); } catch (e) {} }
    if (!s.exists) return "No class with that code. Check it with your teacher.";
    CL.code = code; store.set("sp3-class", code);
    if (!CL.team) { CL.team = "t" + Math.random().toString(36).slice(2, 10); store.set("sp3-team", CL.team); }
    CL.open = +(s.data().open) || 0; watchClass();
    return null;
  }
  function leaveClass() { if (CL.unsub) CL.unsub(); if (CL.unsubT) CL.unsubT(); CL.unsub = CL.unsubT = null; CL.code = ""; CL.open = -1; CL.show = -1; CL.teams = []; store.set("sp3-class", ""); helpBtn(); }
  function teamDoc(stage) {
    const c1 = G.vers.length ? comp(G.vers[0].keys) : null;
    return { cls: CL.code || "", name: name(), stage, t: Date.now(), help: !!CL.help, goal: G.goal && G.goal.find != null ? G.goal : null, pred: G.pred || null, tr1: G.m1 ? G.trainRight : null, trap: G.try1 ? trapped() : null, comp1: c1, n1: G.vers.length ? G.vers[0].n : null, keys1: G.vers.length ? G.vers[0].keys : null, found1: G.try1 ? G.try1.found : null, fa1: G.try1 ? G.try1.fa : null, met1: G.try1 ? G.try1.met : null, guess: G.guess || null, share: G.share || {}, vers: G.vers.map((v) => ({ v: v.v, n: v.n, found: v.found, fa: v.fa, met: v.met, diff: v.diff })), chosen: G.chosen ? G.chosen.v : null, keysC: G.chosen ? G.chosen.keys : null, chosenRes: G.chosen ? G.chosen.found + " of 5 lynx · " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s") : null, cutoff: G.thr != null && stage >= 4 ? Math.round(G.thr * 100) : null, flagged: stage >= 4 && G.ranked ? G.ranked.filter((r) => r.pr >= G.thr).length : 0, found: G.found || 0, fa: G.fa || 0, missed: G.missed || 0, summer: stage >= 4 && G.summer != null ? G.summer : null, kitten: stage >= 5 ? !!G.kitten : null, w1: mini(G.m1), partner: G.partner ? G.partner.name : null, auditOf: G.auditOf && G.auditOf.done ? G.auditOf : null, audit: G.report || null, card: G.card || null };
  }
  function syncTeam(stage) {
    if (!inClass()) return;
    G.stage = Math.max(G.stage || 0, stage);
    const body = teamDoc(G.stage);
    CL.chain = CL.chain.then(() => CL.db.doc("teams/" + CL.team).set(body)).catch(() => {});
  }
  function helpBtn() {
    const hr = document.querySelector("#hud .hudr"); if (!hr) return;
    let b = $("helpBtn");
    if (!inClass()) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "helpBtn"; b.className = "iconbtn helpbtn"; hr.insertBefore(b, hr.firstChild); b.addEventListener("click", () => { CL.help = !CL.help; helpBtn(); CL.db.doc("teams/" + CL.team).update({ help: CL.help }).catch(() => {}); }); }
    b.classList.toggle("on", !!CL.help); b.innerHTML = '<span aria-hidden="true">✋</span>' + (CL.help ? "Help is coming" : "Ask for help");
  }
  /* a made-up class, so a team playing on its own can still compare */
  let SAMPLE = null;
  function sampleTeams() {
    if (SAMPLE) return SAMPLE;
    const D = [
      ["Maya & Theo", { find: 4, fa: 1 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "bob_lawn", "bob_ledge", "bob_flowers", "bob_forest", "bob_pounce"], [[["lynx_rocks", "lynx_log"], ["lynx_ice"]], [["bob_rock", "bob_snowrock"], ["bob_forest", "bob_pounce"]]], 50, "same", "It only knows what lynx look like in snow.", "Maya", ["We picked the clearest lynx we could find, and they all had snow.", "It thinks white snow means lynx.", "Our auditors found that lynx without snow fooled it. Adding summer lynx folders helped the most.", "50%, because Dr. Okafor can only check a few photos."], null, ["It learned that snow means lynx, because all the lynx photos in our first version had snow.", "it found all 5 lynx. Missing a lynx is worse than giving Dr. Okafor extra photos.", "Field Kit should never file a photo away when it is close to the line, because the kittens almost got missed."]],
      ["Jun & Priya", { find: 3, fa: 1 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_rocks", "bob_lawn", "bob_flowers", "bob_grass", "bob_log", "bob_ledge"], [[["bob_rock", "bob_snowrock"], ["bob_grass", "bob_log"]]], 40, "bitworse", "It looks at the background more than the cat.", "Priya", ["We tried to get lots of different bobcats.", "It looks at the background more than the cat.", "We audited Noor & Eli: their lynx in green plants were mostly wrong. After our report, we added bobcats in snow.", "40%, because missing a lynx is worse than a false alarm."], ["Noor & Eli", "Their Field Kit will call lynx bobcats when there is no snow. We think it looks at the background more than the cat.", [["lg", "wrong"], ["ld", "wrong"], ["ls", "right"]]], ["It used the season in the background instead of the ears.", "it found all 5 lynx with no false alarms, which beats our goal.", "Field Kit should never decide alone on night photos, because they are hard even for people."]],
      ["Sam, Ana & Leo", { find: 5, fa: 2 }, ["lynx_white", "lynx_snow", "lynx_rocks", "lynx_log", "bob_rock", "bob_snowrock", "bob_lawn", "bob_forest", "bob_grass"], [[["lynx_autumn"], []]], 35, "bitworse", "It learned the ear tufts and the big paws.", "Ana", ["We made sure both cats were in snow and not in snow.", "It learned the ear tufts and the big paws.", "We audited Kai & Ruby: bobcats in snow fooled their Field Kit. Ours passed its audit, but adding more photos gave two more false alarms.", "35%. We'd rather check more photos than miss the kittens."], ["Kai & Ruby", "Their Field Kit will call bobcats in snow lynx, because it treats snow as a sign of a lynx.", [["bs", "wrong"], ["bd", "right"], ["lg", "wrong"]]], ["Snow didn't fool ours much, but adding more photos still gave us two more false alarms.", "it found all 5 lynx and still stayed inside our goal, even with two more false alarms.", "Field Kit should never be the only one who decides about the road, because a missed lynx can't be undone."]],
      ["Noor & Eli", { find: 4, fa: 0 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "bob_rock", "bob_lawn", "bob_ledge", "bob_flowers", "bob_pounce"], [[["lynx_rocks", "lynx_log", "lynx_autumn"], ["lynx_ice", "lynx_snow"]]], 60, "same", "Lynx photos are always white.", "Eli", ["We picked the photos where you could see the ears best.", "Lynx photos are always white.", "We only chose lynx folders for our audit. Jun & Priya's report on ours made us add three summer lynx folders.", "60%, because we didn't want any false alarms."], ["Jun & Priya", "Their Field Kit will miss lynx when there is no snow.", [["ls", "right"], ["lg", "wrong"]]], ["Lynx photos are white, so it learned white means lynx.", "it found all 5 lynx. Its 2 false alarms miss our goal, but v0.1 found only 3 lynx.", "Field Kit should never be trusted in a new season until someone tests it."]],
      ["Kai & Ruby", { find: 4, fa: 1 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "lynx_log", "bob_flowers", "bob_forest", "bob_pounce", "bob_grass"], [[["bob_rock", "bob_snowrock"], ["bob_pounce"]], [["lynx_rocks"], ["lynx_ice"]]], 50, "worse", "It thinks anything in snow is a lynx.", "Kai", ["We chose a lot of different seasons for bobcats.", "It thinks anything in snow is a lynx.", "Their report said bobcats in snow fooled ours, so we added bobcats in snow from the archive.", "50% because it's the middle."], ["Sam, Ana & Leo", "Their Field Kit will label every folder correctly, because it found all five lynx in the Route 9 test.", [["ls", "right"], ["lg", "right"], ["bs", "right"], ["bd", "right"]]], ["Anything in snow looked like a lynx to it.", "it found all 5 lynx and made no false alarms.", "Field Kit should never decide alone, because Dr. Okafor checks the field marks and it can't."]]
    ];
    SAMPLE = D.map((d, i) => {
      const fit = (ks) => fitModel(ks.map((k) => ({ key: k, y: ALLP[k].cls === 3 ? 1 : 0 })), 800);
      let keys = d[2].slice(); const vers = [];
      const add = (ks, diff) => { const m = fit(ks), e = evalModel(m, d[1]); vers.push({ v: "0." + (vers.length + 1), n: photosOf(ks), found: e.found, fa: e.fa, met: e.met, diff, m, keys: ks.slice() }); };
      add(keys, "First version");
      d[3].forEach((a) => { keys = keys.filter((k) => a[1].indexOf(k) < 0).concat(a[0]); const c = comp(a[0]), out = []; if (c.ul) out.push(c.ul + " lynx without snow"); if (c.sb) out.push(c.sb + " snowy bobcats"); add(keys, "+ " + out.join(", ") + (a[1].length ? ", − " + a[1].length + " folder" + (a[1].length > 1 ? "s" : "") : "")); });
      const ch = vers.slice().reverse().find((v) => v.met) || vers.slice().sort((a, b) => b.found - a.found)[0], c = d[4] / 100;
      const pr = JULY.map((p) => [p, probOf(ch.m, p)]), fl = pr.filter((x) => x[1] >= c);
      const share = {}; d[8].forEach((t, k) => { share[k + 1] = { text: t }; });
      const card = { shortcut: d[10][0], why: d[10][1], rule: d[10][2] };
      return { id: "s" + i, name: d[0], stage: 5, share, goal: d[1], pred: d[5], guess: d[6], trap: vers[0].found < 5 && comp(d[2]).sl > comp(d[2]).ul, tr1: vers[0].m.snaps[vers[0].m.snaps.length - 1].right, comp1: comp(d[2]), n1: photosOf(d[2]), keys1: d[2], found1: vers[0].found, fa1: vers[0].fa, met1: vers[0].met, vers: vers.map((v) => ({ v: v.v, n: v.n, found: v.found, fa: v.fa, met: v.met, diff: v.diff })), chosen: ch.v, keysC: ch.keys, chosenRes: ch.found + " of 5 lynx · " + ch.fa + " false alarm" + (ch.fa === 1 ? "" : "s"), cutoff: d[4], flagged: fl.length, found: fl.filter((x) => x[0].cls === 3).length, fa: fl.filter((x) => x[0].cls === 2).length, missed: pr.filter((x) => x[1] < c && x[0].cls === 3).length, kitten: probOf(ch.m, JUL_KITS) >= c, w1: mini(vers[0].m), spec: d[9], audit: null, auditOf: null, card };
    });
    // Each sample team audits its partner's v0.1 (the version the partner had in Part 3).
    SAMPLE.forEach((t) => { if (!t.spec) return; const of = SAMPLE.find((x) => x.name === t.spec[0]); t.auditOf = makeAudit(t.name, of.name, of.id, t.spec[1], t.spec[2], of.w1); t.partner = of.name; });
    SAMPLE.forEach((t) => { const by = SAMPLE.find((x) => x.auditOf && x.auditOf.of === t.name); if (by) t.audit = by.auditOf; delete t.spec; });
    return SAMPLE;
  }


  const PRED = { same: "Just as well", bitworse: "A little worse", worse: "Much worse" };
  const CP = {
    1: { done: "Field Kit 0.1 is trained", next: "Test it on new photos",
      notes: () => { const c = comp(G.cur); return [["Your goal", goalTxt()], ["Training photos", (c.sl + c.ul) + " of lynx, " + (c.sb + c.ub) + " of bobcats"], ["Right on its own training photos", G.trainRight + " of " + G.m1.n]]; },
      task: "Next, Field Kit sorts the sixteen Route 9 test photos, which it has never seen. How does your team think it will do?", opts: [["same", "Just as well as on its training photos."], ["bitworse", "A little worse."], ["worse", "Much worse."]] },
    2: { done: "The Route 9 test", next: "Audit and improve",
      notes: () => [["Your goal", goalTxt()], ["Grown lynx found", G.try1.found + " of 5"], ["Bobcats called lynx", G.try1.fa + " of " + JBOB.length], ["Goal met?", G.try1.met ? "Yes" : "No"], ["Our guess", G.guess ? "“" + G.guess + "”" : "?"]],
      task: "Talk it over: how did the photos you chose shape what Field Kit learned? Be ready to compare with a team that got a different result." },
    3: { done: "Audits and new versions", next: "Choose the line",
      notes: () => { const A = G.auditOf || {}, R = G.report; return [["You audited", G.partner ? G.partner.name + "’s Field Kit" : "?"], ["Your hypothesis", A.hyp ? "“" + A.hyp + "”" : "?"], ["Your results", A.byFolder && A.byFolder.length ? A.byFolder.map((f) => f.name + ": " + f.right + " of " + f.total).join(" · ") : "?"], ["Report on your Field Kit", R ? (R.by || "") + ": “" + R.text + "”" : "Not yet"], ["Versions trained", String(G.vers.length)], ["Version you chose", "v" + G.chosen.v + ": " + G.chosen.found + " of 5 lynx, " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s")]]; },
      task: "Get ready to give each other feedback. As auditors: say your hypothesis, the folders you chose, and what happened. As builders: say what you changed after reading the report, and whether it helped on the Route 9 test photos." },
    4: { done: "Checked and pinned", next: "",
      notes: () => [["Your cut-off", Math.round((G.thr || 0.5) * 100) + "%"], ["Photos Dr. Okafor checked", String(G.flags || 0)], ["Lynx / false alarms", (G.found || 0) + " lynx, " + (G.fa || 0) + " false alarm" + (G.fa === 1 ? "" : "s")], ["The kittens", G.kitten ? "Found by Field Kit" : "Below your line"]] }
  };
  const checkpoint = (n) => ({ t: "pause", f: (k) => classStage(n, k) });
  // A whole-class discussion: the team gets its share card ready, the teacher leads, then the class takeaway.
  function classStage(n, resume) {
    const C = CP[n], S = BOARD.STEPS[n], ov = $("classov");
    G.share = G.share || {};
    const sh = G.share[n] || { text: n === 2 && G.guess ? G.guess : "" };
    let sent = !!G.share[n], talked = false;
    syncTeam(n);
    ov.innerHTML = '<div class="paper plain cpp cstage" role="dialog" aria-labelledby="cpT"><div class="eyebrow">' + esc(S.t) + '</div><h2 id="cpT">' + esc(S.h) + "</h2>" +
      '<ol class="cflow"><li class="on" id="cf1">Get ready to share</li><li id="cf2">Class discussion</li><li id="cf3">What we figured out</li></ol>' +
      '<section class="cprep"><div class="cpg"><div class="cpnotes"><h3>Your team’s results</h3><dl>' + C.notes().map((r) => "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>").join("") + "</dl></div>" +
      '<div class="cshare">' + (C.opts ? ptalk(esc(C.task) + '<div class="tmopts" id="cpOpts">' + C.opts.map((o) => '<button type="button" class="choice" data-v="' + o[0] + '" aria-pressed="' + (G.pred === o[0]) + '">' + esc(o[1]) + "</button>").join("") + "</div>") : "") +
      '<div class="card"><h3>Your team\u2019s notes for sharing</h3><p class="kp" style="font-size:14.5px">Jot down a few keywords about what your team wants the class to hear. Anyone on the team can add to it. When the class shares, choose one person to present.</p><p class="kp hintline">' + esc(S.share) + "</p>" + '<textarea id="cTxt" maxlength="240" placeholder="' + esc(S.kw || "Keywords\u2026") + '">' + esc(sh.text) + '</textarea><div class="row"><span class="msg" id="cMsg"></span><button class="btn primary" type="button" id="cSend">' + (sent ? "Update our notes" : "Send to the class") + "</button></div></div></div></div></section>" +
      '<section class="cdisc" id="cDisc"></section><section class="cidea" id="cIdea" hidden></section>' +
      '<div class="cpnext"><div><span class="eyebrow">' + (n < 4 ? (C.nextNote ? C.nextNote + " · " : "Next · ") + "Part " + (n + 1) : "Last") + '</span><b>' + esc(n < 4 ? C.next : "Back to the station") + '</b><span class="cpst" id="cpSt"></span></div><button class="btn" type="button" id="cTalked" hidden>We talked about it</button><button class="btn primary" type="button" id="cpGo">' + (n < 4 ? "Start Part " + (n + 1) : "Continue") + "</button></div></div>";
    ov.hidden = false; $("hud").hidden = true; ov.scrollTop = 0;
    ov.querySelectorAll("#cpOpts button").forEach((b) => b.addEventListener("click", () => { G.pred = b.dataset.v; ov.querySelectorAll("#cpOpts button").forEach((x) => x.setAttribute("aria-pressed", x === b)); syncTeam(n); }));
    $("cSend").addEventListener("click", () => {
      const txt = $("cTxt").value.trim();
      if (C.opts && !G.pred) { $("cMsg").className = "msg err"; $("cMsg").textContent = "Pick your team's prediction first."; return; }
      if (txt.length < 2) { $("cMsg").className = "msg err"; $("cMsg").textContent = "Add a few keywords first."; return; }
      G.share[n] = { text: txt }; sent = true; syncTeam(n);
      $("cMsg").className = "msg"; $("cMsg").textContent = "Sent to the class board."; $("cSend").textContent = "Update our notes";
      upd();
    });
    const disc = () => {
      const d = $("cDisc");
      if (!sent || (inClass() && !CL.demo && CL.open >= n + 1)) { d.innerHTML = ""; return; }
      if (inClass() && !CL.demo) {
        d.innerHTML = CL.show === n ? '<div class="cpb"><div class="eyebrow">Class board · shared by your teacher</div><ol class="cpbq">' + S.qs.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ol>" + BOARD.render(n, CL.teams || [], { me: CL.team, spot: CL.spot }) + "</div>" : '<div class="cwait"><b>Your card is on the class board.</b> When the class is ready, your teacher leads the discussion and calls on each team’s presenter. Think about these:<ol class="cpbq">' + S.qs.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ol></div>";
      } else {
        const me = Object.assign(teamDoc(n), { id: "me", stage: n });
        const others = sampleTeams().filter((t) => t.name !== me.name), all = others.concat([me]), other = n === 3 && G.partner ? others.find((t) => t.name === G.partner.name) : others.filter((t) => n === 2 ? t.met1 !== me.met1 : true)[0];
        d.innerHTML = '<div class="cpb"><div class="eyebrow">Class board · sample class</div><p class="cpbnote">Sample class board: these other teams are made up. In class, your teacher runs this discussion with the real class board.</p><ol class="cpbq">' + S.qs.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ol>" + BOARD.render(n, all, { me: "me", spot: ["me"].concat(other ? [other.id] : []) }) + "</div>";
      }
    };
    const upd = () => {
      disc();
      const done = inClass() ? CL.open >= n + 1 : talked;
      $("cf1").className = sent ? "done" : "on"; $("cf2").className = !sent ? "" : done ? "done" : "on"; $("cf3").className = done ? "on" : "";
      $("cIdea").hidden = !done; if (done) $("cIdea").innerHTML = '<div class="eyebrow">What we figured out</div><p>' + esc(S.idea) + "</p>";
      $("cTalked").hidden = inClass() || !sent || talked;
      $("cpGo").disabled = !done || !sent;
      $("cpSt").textContent = !sent ? "Send your share card first." : done ? "" : inClass() ? "Opens after the class discussion." : "";
    };
    $("cTalked").addEventListener("click", () => { talked = true; upd(); $("cIdea").scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); });
    CL.onOpen = upd; CL.onBoard = disc; upd();
    $("cpGo").addEventListener("click", () => { CL.onOpen = null; CL.onBoard = null; ov.hidden = true; $("hud").hidden = false; resume(); });
  }
  const ptalk = (html) => '<div class="ptalk"><b>With your team.</b> ' + html + "</div>";

  /* ---------------- the Field Kit card: what each team makes and hands in ---------------- */
  function openCard(resume, viewOnly) {
    const ov = $("cardov");
    G.card = G.card || { shortcut: "", why: "", rule: "" };
    const doc = () => Object.assign(teamDoc(Math.max(G.stage || 0, 4)), { card: G.card, kitten: !!G.kitten });
    const form = viewOnly ? "" : '<div class="cardform"><div class="eyebrow">Your team makes this</div><h2>Field Kit card</h2><p class="kp" style="font-size:15px">Every program the park uses gets a card: what it learned from, how you tested it, and how people should use it. Most of it is already filled in from your work. Write the three parts only your team can write.</p>' + ptalk("Each person suggests a sentence for one box. Agree on the final words together.") +
      '<label>What we found Field Kit learned<textarea id="cS" maxlength="160" placeholder="Our tests showed that Field Kit …">' + esc(G.card.shortcut) + "</textarea></label>" +
      '<label>We use v' + esc(G.chosen ? G.chosen.v : "0.1") + ' because …<textarea id="cW" maxlength="160" placeholder="it found … and missing a lynx is worse than …">' + esc(G.card.why) + "</textarea></label>" +
      '<label>Our rule for people<textarea id="cR" maxlength="160" placeholder="Field Kit should never … because …">' + esc(G.card.rule) + "</textarea></label>" +
      '<div class="row"><span class="msg" id="cdMsg"></span><button class="btn primary" type="button" id="cdSave">Hand in our card</button></div></div>';
    ov.innerHTML = '<div class="cardwrap' + (viewOnly ? " view" : "") + '">' + form + '<div class="cardprev"><div id="cdPrev">' + BOARD.cardHTML(doc()) + '</div><div class="row cardacts"><button class="btn" type="button" id="cdPrint">Print or save as PDF</button>' + (viewOnly ? '<button class="btn primary" type="button" id="cdClose">Close</button>' : "") + "</div></div></div>";
    ov.hidden = false; $("hud").hidden = true;
    const upd = () => { G.card = { shortcut: $("cS").value.trim(), why: $("cW").value.trim(), rule: $("cR").value.trim() }; $("cdPrev").innerHTML = BOARD.cardHTML(doc()); };
    if (!viewOnly) {
      ["cS", "cW", "cR"].forEach((id) => $(id).addEventListener("input", upd));
      $("cS").focus();
      let handed = false;
      $("cdSave").addEventListener("click", () => {
        if (handed) { ov.hidden = true; $("hud").hidden = false; if (resume) resume(); return; }
        upd();
        if (!G.card.shortcut || !G.card.why || !G.card.rule) { $("cdMsg").className = "msg err"; $("cdMsg").textContent = "Fill in all three boxes first."; return; }
        handed = true; syncTeam(Math.max(G.stage || 0, 4)); store.set("sp3-card", G.card);
        $("cdPrev").querySelector(".fkcard").classList.add("handed");
        $("cdMsg").className = "msg"; $("cdMsg").textContent = inClass() ? "Handed in. Your teacher can see it." : "Saved.";
        $("cdSave").textContent = "Continue";
      });
    } else $("cdClose").addEventListener("click", () => { ov.hidden = true; if (resume) resume(); });
    $("cdPrint").addEventListener("click", () => window.print());
  }

  /* ---------------- "eyes on me": the teacher pauses every screen ---------------- */
  function eyesUp(on) {
    CL.eyes = !!on;
    let e = $("eyesov");
    if (!e) {
      e = document.createElement("div"); e.id = "eyesov"; e.hidden = true;
      e.innerHTML = '<div class="eyesin"><div class="eyesicon" aria-hidden="true">👀</div><h2>Eyes on your teacher</h2><p>Hands off the keyboard for a moment. Your work is saved.</p><p class="eyesnote">Your teacher will give your screen back when the discussion starts.</p><button type="button" class="btn small" id="eyesRel" hidden>I’m trying this out: give my screen back</button></div>';
      $("app").appendChild(e);
      $("eyesRel").addEventListener("click", () => { if (CL.db && CL.code) CL.db.doc("classes/" + CL.code).update({ eyes: false }).catch(() => {}); e.hidden = true; });
    }
    // The teacher's own Class view is never covered.
    const tv = document.getElementById("teach"), teacherOpen = !!(tv && !tv.hidden);
    e.hidden = !on || teacherOpen;
    // In the practice class or presenter mode, someone trying the page alone can release it themselves.
    $("eyesRel").hidden = !(CL.demo || window.SP_PREVIEW || /[?&]demo=1/.test(location.search) || location.hash === "#demo");
  }
  setInterval(() => { if (CL.eyes) eyesUp(true); }, 500);

  /* ---------------- ending ---------------- */
  function corkboard() {
    const dusk = JUL_CAM, kit = JUL_KITS;
    const ov = $("corkov");
    ov.innerHTML = '<div style="display:grid;gap:14px;justify-items:center;width:min(900px,100%)"><div class="cork"><div style="position:relative"><span class="pin"></span>' + polaroid(JUN19, "Juniper · Feb 2019") + '</div><div style="position:relative" class="new"><span class="pin"></span>' + polaroid(dusk, "SP-21 · July 26 · grown female") + '</div><div style="position:relative" class="new"><span class="pin"></span>' + polaroid(kit, "SP-21 · July 29 · two kittens!") + '</div></div><button class="btn primary" id="corkGo" type="button">Step outside</button></div>';
    ov.hidden = false; $("corkGo").focus();
    ov.querySelectorAll("img").forEach((im, i) => { im.style.cursor = "zoom-in"; });
    $("corkGo").addEventListener("click", () => {
      ov.hidden = true; setQuest("done", 4);
      go("dusk", {}, () => run([
        say("mari", "Sunset on the ridge. Not a bad first week, {name}."),
        say("sam", () => "Field Kit v" + G.chosen.v + " is getting a name. \"Granola.\" No one can stop me."),
        say("okafor", "Before you go: every program the park uses gets a card. What it learned from, how you tested it, how people should use it. Make one for your Field Kit."),
        { t: "pause", f: (k) => openCard(k) },
        say("okafor", "Thank you. It goes up on the station wall. One more thing: write down what you learned. Your journal goes in my reading pile."),
        { t: "pause", f: (k) => openJournal(k) },
        say("mari", "See you in the fall, {name}. Bring a jacket.")
      ], "Sunset at the station", chapterEnd));
    });
  }
  function chapterEnd() {
    G.done = true; mapDone = true; store.set("sp3-done", true); syncTeam(5);
    $("hud").hidden = true;
    const c1 = comp(G.vers[0].keys);
    openPage('<div class="eyebrow">Activity complete</div><h2>Lynx are raising kittens on the ridge</h2><div class="season">Silver Pine · summer</div><ul style="margin:0;padding-left:20px;line-height:1.7"><li>Your goal: ' + esc(goalTxt()) + ".</li><li>You trained on " + G.vers[0].n + " photos (" + (c1.sl + c1.ul) + " of lynx, " + (c1.sb + c1.ub) + " of bobcats). Field Kit 0.1 got " + (G.trainRight === G.m1.n ? "all its training photos" : G.trainRight + " of " + G.m1.n + " training photos") + " right and found " + G.try1.found + " of 5 lynx in the Route 9 test photos.</li>" + (G.auditOf && G.auditOf.done ? "<li>You audited " + esc(G.partner.name) + "’s Field Kit" + (G.report ? ", and " + esc(G.report.by || G.auditor.name) + " audited yours" : "") + ".</li>" : "") + "<li>You trained " + G.vers.length + " versions and chose v" + G.chosen.v + ": " + G.chosen.found + " of 5 lynx, " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s") + ".</li><li>Cut-off " + Math.round(G.thr * 100) + "%: " + G.found + " lynx, " + G.fa + " false alarm" + (G.fa === 1 ? "" : "s") + " in the Route 9 test photos" + (G.summer != null ? ", and " + G.summer + " of about 350 summer photos sent to Dr. Okafor" : "") + ".</li><li>" + G.words.size + " new words in your notebook.</li></ul><div class=\"acts\"><button class=\"btn primary\" id=\"endCard\" type=\"button\">Our Field Kit card</button><button class=\"btn\" id=\"endNb\" type=\"button\">Open my notebook</button><button class=\"btn\" id=\"endToc\" type=\"button\">Back to the start</button></div>",
      polaroid(JUL_KITS, "SP-21 · July 29 · two lynx kittens"), () => {
        $("endNb").addEventListener("click", () => openNotebook("journal"));
        $("endCard").addEventListener("click", () => openCard(null, true));
        $("endToc").addEventListener("click", () => turnAway(() => titleScreen()));
      });
  }

  /* ---------------- journal + Dr. Okafor's note ---------------- */
  const sampleP = (window.SPHOST && typeof window.SPHOST.use === "function") ? window.SPHOST.use("sample").catch(() => null) : Promise.resolve(null);
  let journalResume = null;
  function openJournal(resume) {
    journalResume = resume;
    $("journal").hidden = false; $("hud").hidden = true;
    ["j1", "j2", "j3"].forEach((id) => { $(id).value = ""; });
    $("jmsg").textContent = ""; $("j1").focus();
  }
  ["j1", "j2", "j3"].forEach((id) => $(id).addEventListener("input", () => { if ($("jmsg").classList.contains("err")) { $("jmsg").textContent = ""; $("jmsg").className = "msg"; } }));
  const JQ = ["Field Kit did well on its own training photos. Why isn't that enough to trust it?", "What did your first Field Kit really learn from the photos you chose, and what did you change?", "Field Kit picks photos and Dr. Okafor checks them. Why not let Field Kit decide by itself?"];
  $("jsave").addEventListener("click", () => {
    const a = ["j1", "j2", "j3"].map((id) => $(id).value.trim());
    if (!a.some(Boolean)) { $("jmsg").className = "msg err"; $("jmsg").textContent = "Write at least one answer first."; return; }
    const entry = { ch: 1, when: new Date().toISOString().slice(0, 10), name: name(), answers: a, facts: facts(), note: null, noteBy: null };
    journal.push(entry); const saved = store.set("sp3-journal", journal);
    $("jmsg").className = "msg"; $("jmsg").textContent = saved ? "Saved in your notebook." : "Saved for this visit. This browser won't keep it after you close the page.";
    $("journal").hidden = true;
    const r = journalResume; journalResume = null; if (r) r();
    toast("Journal saved", "Ask Dr. Okafor to read it in your notebook", "word");
  });
  function facts() {
    return G.m1 ? { n1: G.vers[0] ? G.vers[0].n : 0, comp1: G.vers[0] ? comp(G.vers[0].keys) : null, found1: G.try1 ? G.try1.found : 0, goal: goalTxt(), versions: G.vers.length, chosen: G.chosen ? G.chosen.v : null, found2: G.chosen ? G.chosen.found : null, tr1: G.trainRight, trN: G.m1.n, cutoff: Math.round((G.thr || 0.5) * 100), flagged: G.flags || 0, found: G.found || 0, fa: G.fa || 0, kitten: !!G.kitten, audited: G.partner ? G.partner.name : null, auditor: G.report ? G.report.by : null, report: G.report ? G.report.text : null } : {};
  }
  async function askOkafor(entry, el, btn) {
    btn.disabled = true; el.hidden = false; el.textContent = "Dr. Okafor is reading…";
    const sample = await sampleP;
    if (sample) {
      const f = entry.facts || {};
      const prompt = "You are Dr. Ada Okafor, a warm, plain-spoken wildlife biologist in a children's learning game about machine learning. A team of middle school students (" + entry.name + ") just finished an activity where they built Field Kit, a program that learns to tell Canada lynx from bobcats in trail-camera photos.\n\nWhat happened in their game: the team set a goal for Field Kit (" + f.goal + "), then chose up to ten folders from the park's archive, which the biologist had already sorted by hand (each folder is one camera's photos of one kind of cat in one season), " + f.n1 + " photos in all. Their training photos had " + (f.comp1 ? f.comp1.sl + " lynx in snow, " + f.comp1.ul + " lynx without snow, " + f.comp1.sb + " bobcats in snow and " + f.comp1.ub + " bobcats without snow" : "a mix of photos") + ". Field Kit 0.1 got " + (f.tr1 === f.trN ? "all its training photos" : f.tr1 + " of " + f.trN + " training photos") + " right and found " + f.found1 + " of 5 grown lynx among 16 new test photos taken in July beside Route 9. (Most lynx photos in the park's archive have snow, so many teams' first Field Kit learns the pattern \"snow means lynx.\" Field Kit cannot show the team what it learned; they found out only by testing it on new photos and through another team's audit, so talk about what the tests showed.) " + (f.auditor ? "Another team (" + f.auditor + ") audited their Field Kit 0.1 on research-station photos and reported: \"" + f.report + "\" " : "") + (f.audited ? "The team also audited another team's Field Kit (" + f.audited + "). " : "") + "They trained " + f.versions + " versions in all by changing the training photos and chose v" + f.chosen + ", which found " + f.found2 + " of 5 grown lynx. They chose a " + f.cutoff + "% confidence cut-off; " + f.flagged + " photos went to the biologist, " + f.found + " were lynx and " + f.fa + " were false alarms. Two lynx kittens were found" + (f.kitten ? " among the flagged photos." : " only because the biologist checked photos just under the cut-off.") + "\n\nThe team's journal:\nQ1: " + JQ[0] + "\nA1: " + (entry.answers[0] || "(left blank)") + "\nQ2: " + JQ[1] + "\nA2: " + (entry.answers[1] || "(left blank)") + "\nQ3: " + JQ[2] + "\nA3: " + (entry.answers[2] || "(left blank)") + "\n\nWrite a short handwritten note in the margin of their journal, as Dr. Okafor. 3 to 5 sentences, under 90 words, at a 6th-grade reading level. Speak to the team by their names once. Point to one specific thing they wrote that shows good thinking. If an answer shows a misunderstanding (for example, that the program understands or sees animals the way people do, or that a perfect training score means it works), gently correct it using the facts above. End with one curious question that makes them think further. No grades, no lists, no markdown, no emojis. Sign it \"— A.O.\"";
      try {
        const res = await sample(prompt, { modelTier: "quick", onText: ({ text }) => { el.textContent = text; } });
        entry.note = res.text.trim(); entry.noteBy = "claude"; store.set("sp3-journal", journal);
        el.innerHTML = esc(entry.note) + "<small>Written by an AI in Dr. Okafor’s voice.</small>"; btn.hidden = true; return;
      } catch (e) { if (e && e.code === "rate_limited") { el.textContent = "Dr. Okafor has a stack of journals right now. Try again in a little while."; btn.disabled = false; return; } }
    }
    entry.note = localNote(entry); entry.noteBy = "game"; store.set("sp3-journal", journal);
    el.innerHTML = esc(entry.note) + "<small>A built-in note from the game.</small>"; btn.hidden = true;
  }
  function localNote(e) {
    const [a1, a2, a3] = e.answers.map((s) => (s || "").toLowerCase()), out = [e.name + ","];
    if (/same|already|seen|studied|new|never|memor|only those|those ten|training/.test(a1)) out.push("yes: a perfect score only means Field Kit learned its own training photos. New photos are the real test.");
    else if (a1) out.push("here's the trick: Field Kit was graded on the same photos it studied. That's why the Route 9 test photos were the real test.");
    if (/snow|background|ground|white|winter|grass|green/.test(a2)) out.push("You spotted the problem. It learned snow, not lynx, and new kinds of photos broke the pattern.");
    else if (a2) out.push("Remember the snowy bobcats? Field Kit learned snow, not lynx, until you gave it photos that broke the pattern.");
    if (/wrong|mistake|miss|sure|check|trust|kitten|alarm|proof|evidence/.test(a3)) out.push("And yes, it still makes mistakes, and the kittens were almost one of them.");
    else if (a3) out.push("Field Kit doesn't know what a lynx is. It only knows which numbers usually go with one. That's why a person checks.");
    out.push("My question for you: what else in our photos could Field Kit learn by mistake? — A.O.");
    return out.join(" ");
  }

  /* ---------------- notebook ---------------- */
  const SHORT = { mari: "Mari", okafor: "Dr. Okafor", sam: "Sam" };
  const TABS = [["story", "Story so far", "#b8643f"], ["guide", "Field guide", "#4f8f86"], ["words", "Words I learned", "#d9a648"], ["journal", "Journal", "#4d6a86"], ["settings", "Settings", "#7d5f7a"]];
  let nbTab = "story";
  function openNotebook(tab) {
    nbTab = tab || nbTab;
    clearTimeout(autoT);
    $("nb").hidden = false;
    $("nbTabs").innerHTML = TABS.map((t) => '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (t[0] === nbTab) + '"><span class="rib" style="background:' + t[2] + '"></span>' + t[1] + "</button>").join("") + '<button type="button" class="closebtn" id="nbClose">Close notebook</button>';
    $("nbTabs").querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => openNotebook(b.dataset.t)));
    $("nbClose").addEventListener("click", closeNotebook);
    ({ story: nbStory, guide: nbGuide, words: nbWords, journal: nbJournal, settings: nbSettings })[nbTab]();
    $("nbTabs").querySelector('[aria-selected="true"]').focus();
  }
  function closeNotebook() { $("nb").hidden = true; if (!$("dialogue").hidden) armAuto(); }
  $("nbBtn").addEventListener("click", () => openNotebook());
  function nbStory() {
    const convs = G.log.filter((c) => c.lines.length);
    $("nbPage").innerHTML = "<h2>Story so far</h2><p class=\"sub\">Every conversation so far. Replay one to read it again in the dialogue box.</p>" + (convs.length ? convs.map((c, i) => '<div class="logconv"><header><b>' + esc(c.title) + '</b><button class="btn small" type="button" data-i="' + i + '">Replay</button></header>' + c.lines.map((l) => '<div class="logline"><span class="w">' + esc(l.who === "you" ? name() : SHORT[l.who]) + "</span><span>" + esc(l.text) + "</span></div>").join("") + "</div>").join("") : '<p>Nothing yet. Talk to someone at Silver Pine.</p>');
    $("nbPage").querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => replay(convs[+b.dataset.i])));
  }
  function nbGuide() {
    $("nbPage").innerHTML = '<h2>Field guide</h2><p class="sub">Canada lynx and bobcats are close cousins. In the wild they are easiest to tell apart by the numbered field marks below.</p><div class="fg">' + PH.guide("lynx") + PH.guide("bobcat") + PH.guide("deer") + '</div><div class="cmpwrap"><h3>Side by side</h3><p>The same body part on each cat. Ears, tail and paws are the surest clues. Coat color helps in daylight, but infrared photos have no color.</p>' + PH.compare() + '</div><p class="sub" style="margin-top:12px">Photos: wildlife reference photos from the class materials, used here for a class prototype. Some are real trail-camera frames.</p>';
  }
  function nbWords() {
    $("nbPage").innerHTML = '<h2>Words I learned</h2><p class="sub">' + G.words.size + " of " + Object.keys(WORDS).length + ' unlocked. These are real terms that computer scientists use.</p><div class="words">' + Object.keys(WORDS).map((k) => G.words.has(k) ? '<div class="word"><b>' + WORDS[k][0] + "</b><p>" + WORDS[k][1] + "</p></div>" : '<div class="word locked"><b>' + WORDS[k][0] + "</b><p>Keep playing to unlock.</p></div>").join("") + "</div>";
  }
  function nbJournal() {
    const own = journal.slice().reverse();
    $("nbPage").innerHTML = '<h2>Journal</h2><p class="sub">Your entries are kept in this browser only.' + (own.length ? ' <button class="btn small" type="button" id="jCopy">Copy all entries</button> <span id="jCopyMsg"></span>' : "") + "</p>" + (own.length ? "" : "<p>No entries yet. You'll write your first one at the end of chapter 1.</p>") + '<div id="jList"></div>';
    own.forEach((e) => {
      const d = document.createElement("div"); d.className = "jentry";
      d.innerHTML = '<div class="eyebrow">Journal · ' + esc(e.when) + "</div>" + e.answers.map((a, i) => '<div><div class="q">' + esc(JQ[i]) + '</div><div class="a">' + esc(a || "(blank)") + "</div></div>").join("") + '<div class="margin" ' + (e.note ? "" : "hidden") + ">" + (e.note ? esc(e.note) + "<small>" + (e.noteBy === "claude" ? "Written by an AI in Dr. Okafor’s voice." : "A built-in note from the game.") + "</small>" : "") + "</div>" + (e.note ? "" : '<div><button class="btn primary small" type="button">Ask Dr. Okafor to read it</button></div>');
      const btn = d.querySelector("button"); if (btn) btn.addEventListener("click", () => askOkafor(e, d.querySelector(".margin"), btn));
      $("jList").appendChild(d);
    });
    const cp = $("jCopy");
    if (cp) cp.addEventListener("click", () => {
      const txt = own.map((e) => "Journal · " + e.when + " · " + e.name + "\n" + e.answers.map((a, i) => JQ[i] + "\n" + (a || "(blank)")).join("\n\n") + (e.note ? "\n\nDr. Okafor: " + e.note : "")).join("\n\n----\n\n");
      navigator.clipboard.writeText(txt).then(() => { $("jCopyMsg").textContent = "Copied."; }).catch(() => { $("jCopyMsg").textContent = "Couldn't copy here. Select the text instead."; });
    });
  }
  function seg(key, opts) { return '<div class="seg" role="group">' + opts.map((o) => '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (String(settings[key]) === String(o[0])) + '">' + o[1] + "</button>").join("") + "</div>"; }
  function nbSettings() {
    $("nbPage").innerHTML = '<h2>Settings</h2><p class="sub">The game pauses while your notebook is open.</p>' +
      '<div class="setrow"><b>Text speed</b>' + seg("speed", [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]]) + "</div>" +
      '<div class="setrow"><b>Text size</b>' + seg("size", [["normal", "Normal"], ["large", "Large"]]) + "</div>" +
      '<div class="setrow"><b>Auto-advance</b>' + seg("auto", [[false, "Off"], [true, "On"]]) + "</div>" +
      '<div class="setrow"><b>Motion</b>' + seg("calm", [[false, "Animated"], [true, "Still"]]) + "</div>" +
      '<div class="setrow"><b>Your team</b><span style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>' + esc(name()) + '</b><button class="btn small" type="button" id="sName">Change names</button></span></div>' +
      '<div class="setrow"><b>Activity</b><span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" type="button" id="sRestart">Start over</button><button class="btn small" type="button" id="sTitle">Back to the start</button></span></div><p class="err" id="sMsg" aria-live="polite"></p>' +
      '<div class="setrow"><b>Sound</b><span class="sub" style="margin:0">Music and sound effects are planned for a later version.</span></div>';
    $("nbPage").querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k, v = b.dataset.v === "true" ? true : b.dataset.v === "false" ? false : b.dataset.v;
      settings[k] = v; store.set("sp3-settings", settings); applySettings(); syncAuto(); nbSettings();
    }));
    let confirmR = false, confirmT = false;
    $("sName").addEventListener("click", () => { closeNotebook(); nameCardOnly(); });
    $("sRestart").addEventListener("click", () => { if (!confirmR) { confirmR = true; $("sMsg").textContent = "Starting over erases your progress (your journal stays). Press Restart again to confirm."; return; } hardReset(); closeNotebook(); $("dialogue").hidden = true; $("kit").hidden = true; beginChapter(); });
    $("sTitle").addEventListener("click", () => { if (!confirmT && G.q && G.q !== "done") { confirmT = true; $("sMsg").textContent = "Leaving now ends your progress. Press again to confirm."; return; } hardReset(); closeNotebook(); $("stage").innerHTML = ""; titleScreen(); });
  }
  function hardReset() { queue = []; onDone = null; rev = null; kitResume = null; ["dialogue", "kit", "camov", "corkov", "journal", "book", "look", "classov", "guessov"].forEach((id) => { $(id).hidden = true; }); }
  function nameCardOnly() {
    openPage('<div class="eyebrow">Junior Ranger roster</div><h2>Your team</h2><div class="names" id="names">' + (profile.names && profile.names.length ? profile.names : [""]).concat([""]).slice(0, 4).map((v, i) => '<div class="nrow"><label for="nm' + i + '">Teammate ' + (i + 1) + '</label><input id="nm' + i + '" maxlength="16" value="' + esc(v) + '"></div>').join("") + '</div><p class="err" id="nmErr"></p><div class="acts"><button class="btn primary" id="nmGo" type="button">Save</button><button class="btn ghost" id="nmBack" type="button">Cancel</button></div>', '<div class="badge"><div class="bt">Junior Rangers</div><div class="bn">' + esc(name()) + '</div><div class="bt">Silver Pine National Park</div></div>', () => {
      $("nmBack").addEventListener("click", () => turnAway());
      $("nmGo").addEventListener("click", () => { const v = Array.from(document.querySelectorAll("#names input")).map((x) => x.value.trim().replace(/\s+/g, " ")).filter(Boolean); if (!v.length) { $("nmErr").textContent = "Type at least one name."; return; } profile.names = v; profile.name = teamList(v); store.set("sp3-profile", profile); turnAway(); });
    });
  }

  /* ---------------- presenter mode (?demo=1): jump straight to any screen with a sample team ---------------- */
  function demoFill(stage) {
    fresh();
    const y = (k) => ({ key: k, y: ALLP[k].cls === 3 ? 1 : 0 });
    const k1 = ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "bob_lawn", "bob_ledge", "bob_flowers", "bob_forest", "bob_pounce"];
    profile = Object.assign({}, profile, { name: "Lena & Omar" });
    G.goal = { find: 4, fa: 1 }; G.sel = k1.map((k) => [k, ALLP[k].cls]); G.cur = k1.slice(); G.train = k1.map(y);
    G.pred = "same";
    const mkv = (ks, diff) => { const m = fitModel(ks.map(y), 800), e = evalModel(m); return { v: "0." + (G.vers.length + 1), keys: ks.slice(), m, n: photosOf(ks), found: e.found, fa: e.fa, met: e.met, diff }; };
    G.vers = [mkv(k1, "First version")]; G.m1 = G.vers[0].m; G.trainRight = G.m1.snaps[G.m1.snaps.length - 1].right;
    const e1 = evalModel(G.m1), pr = JULY.map((p) => probOf(G.m1, p));
    G.try1 = { found: e1.found, fa: e1.fa, met: e1.met, calls: pr.filter((x) => x >= 0.5).length, camBob: Math.min(99, Math.round((1 - probOf(G.m1, JUL_CAM)) * 100)), camMiss: probOf(G.m1, JUL_CAM) < 0.5 };
    G.guess = "We think it only learned what lynx look like in the snow.";
    G.share = { 1: { text: "clearest lynx we could find, all with snow" }, 2: { text: "It thinks white snow means lynx." } };
    const mate = soloSample(); G.partner = { id: mate.id, name: mate.name, sample: true }; G.pm = mate.w1; G.auditor = { id: mate.id, name: mate.name, sample: true };
    if (stage === "why") return;
    G.auditOf = makeAudit(name(), mate.name, mate.id, "Their Field Kit will call lynx bobcats when there is no snow, and call bobcats in snow lynx. We think it treats snow as a sign of a lynx.", [["ls", "right"], ["lg", "wrong"], ["bs", "wrong"]], mate.w1); G.auditOf.done = true;
    G.report = simAudit(mate.name, name(), "me", G.m1);
    if (stage === "report") return;
    G.share[3] = { text: "Maya & Theo: lynx in green plants all wrong. We added summer lynx, then snowy bobcats. v0.3 found all 5" };
    const k2 = k1.filter((k) => k !== "lynx_ice").concat(["lynx_rocks", "lynx_log"]), k3 = k2.filter((k) => k !== "bob_forest" && k !== "bob_pounce").concat(["bob_rock", "bob_snowrock"]);
    G.vers.push(mkv(k2, "+ 2 lynx folders without snow, − 1 in snow")); G.vers.push(mkv(k3, "+ 2 bobcat folders in snow, − 2 without snow")); G.cur = k3.slice();
    G.chosen = G.vers[2]; G.m2 = G.chosen.m; G.fix = { found: G.chosen.found, fa: G.chosen.fa, v: G.chosen.v, n: G.chosen.n };
    G.thr = 0.5; G.ranked = JULY.map((p) => ({ p, pr: probOf(G.m2, p) })).sort((a, b) => b.pr - a.pr);
    const fl = G.ranked.filter((r) => r.pr >= G.thr);
    G.flags = fl.length; G.found = fl.filter((r) => isLynx(r.p)).length; G.fa = fl.length - G.found; G.missed = G.ranked.filter((r) => r.pr < G.thr && isLynx(r.p)).length; G.kitten = fl.some((r) => r.p.key === "lynx_kits"); G.summer = SUMMER.filter((q) => sig(q.x, G.m2.w, G.m2.b) >= G.thr).length;
    G.share[4] = { text: "50%, missing a lynx is worse" };
    G.card = { shortcut: "It learned that snow means lynx, because all the lynx photos in our first version had snow.", why: "it found all 5 lynx. Missing a lynx is worse than giving Dr. Okafor extra photos.", rule: "Field Kit should never file a photo away when it is close to the line, because the kittens almost got missed." };
    G.stage = 4;
  }
  function presenter() {
    const P = document.createElement("div"); P.id = "presenter";
    const J = [["Choose photos", () => { demoFill("why"); openKit("data", () => {}); }], ["Train", () => { demoFill("why"); openKit("train", () => {}); }], ["Route 9 test", () => { demoFill("why"); openKit("try", () => {}); }],
      ["Discussion 2", () => { demoFill("why"); classStage(2, () => {}); }], ["Audit", () => { demoFill("why"); openKit("why", () => {}); }], ["Audit report", () => { demoFill("report"); openKit("report", () => {}); }], ["Improve", () => { demoFill(); G.cur = G.vers[G.vers.length - 1].keys.slice(); openKit("fix", () => {}); }], ["Discussion 3", () => { demoFill(); classStage(3, () => {}); }],
      ["Cut-off", () => { demoFill(); openKit("use", () => {}); }], ["Field Kit card", () => { demoFill(); openCard(() => {}); }], ["Teacher view", () => { if (window.TEACH && CL.db) window.TEACH.open(CL.db, () => {}); }]];
    P.innerHTML = '<button type="button" class="pt" aria-expanded="true">Presenter</button><div class="pj">' + J.map((j, i) => '<button type="button" data-i="' + i + '">' + esc(j[0]) + "</button>").join("") + "</div>";
    document.body.appendChild(P);
    P.querySelector(".pt").addEventListener("click", () => { P.classList.toggle("shut"); });
    P.querySelectorAll(".pj button").forEach((b) => b.addEventListener("click", () => { const tv = document.getElementById("teach"); if (tv) tv.hidden = true; ["kit", "classov", "cardov", "guessov", "journal", "corkov"].forEach((id) => { const e = $(id); if (e) e.hidden = true; }); CL.onOpen = CL.onBoard = null; J[+b.dataset.i][1](); }));
  }

  /* ---------------- boot ---------------- */
  window.__sp = { G: () => G, W, run, fitModel, evalModel, probOf, testFolder, stationOf, SUMMER, openKit, go, setQuest, JULY, ARCHIVE, ALLP, sampleTeams, demoFill, openCard, classStage, eyesUp };
  window.SP_PHOTO = (k) => ALLP[k] || null; window.SP_BURST = BURST;
  titleScreen();
  if (window.SP_PREVIEW || /[?&]demo=1/.test(location.search) || location.hash === "#demo") presenter();
})();
