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
    G = { scene: "title", q: "", part: 1, got: {}, lab: null, labChecked: false, labRight: 0, m1: null, m2: null, fix: null, try1: null, goal: null, share: {}, stage: 0, vers: [], cur: null, sel: null, train: null, guess: null, pred: null, featGuess: null, words: new Set(G ? G.words : []), log: G ? G.log : [], thr: 0.5, done: false, skip: new Set() };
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
    trainingdata: ["Training data", "The labeled examples a program learns from. Field Kit's first ten came from you."],
    feature: ["Feature", "One thing a program measures about each example, like \"snow on the ground\" or \"ear tufts.\" Field Kit measures nine."],
    training: ["Training", "Adjusting how much each feature counts, in small steps, until the program makes fewer mistakes on its training data."],
    model: ["Model", "What training produces: the settings a program uses to make its guesses."],
    newdata: ["Testing on new data", "Checking a model on examples it never trained on. A perfect score on its own training photos proves very little."],
    shortcut: ["Shortcut", "When a model learns an easy pattern that happens to match the labels (like snow) instead of the thing you meant (like ear tufts)."],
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
  const PARTS = ["Build Field Kit", "Test it on new photos", "Look inside and improve", "Use it"];
  const QUESTS = {
    meet: "Say hello to Ranger Mari by the trail sign",
    cards: () => "Collect the SD cards from SP-07, SP-12 and SP-21 (" + Object.keys(G.got).length + " of 3)",
    return: "Bring the SD cards to Sam at the ranger station",
    kit: "Sit down with Sam at Field Kit",
    learn: "Teach Field Kit to tell lynx from bobcats",
    try: "Test Field Kit on the July photos",
    fix: "Find out what Field Kit learned, and improve it",
    find: "Find the lynx in the July photos",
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
    startShell('<div class="eyebrow">A classroom activity about how machines learn</div><h1 class="sth1">Silver Pine</h1><p class="stlead">The county may widen Route 9 through the park. Canada lynx are a threatened species, and they live in this park, so the road plan has to protect them. The rangers have thousands of trail-camera photos to check, far too many to look through by hand. <b>Your team will build Field Kit</b>, a program that learns from photos you choose to tell a lynx from a bobcat, and find out what it really learns.</p><p class="stmeta">Grades 6–8 · teams of 2–3 at one device · two class periods</p>' +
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
      say("sam", "Field Kit already threw out the empty frames and the deer. That leaves thirteen photos of wild cats."),
      say("okafor", "I'll check these thirteen myself, so we'll know which ones are lynx. That makes them a good first test."),
      say("okafor", "If Field Kit passes, it gets the rest of the summer from all forty cameras. That's about three hundred fifty cat photos."),
      say("sam", "Now we teach Field Kit the hard part: lynx or bobcat. This is version 0.1, and right now it knows nothing about it."),
      say("sam", "It learns from examples. Show it photos with the right answers, and it works out the difference by itself."),
      say("okafor", "Which means somebody has to know the difference first. {name}, can you tell a lynx from a bobcat?"),
      say("okafor", "Most people can't tell a lynx from a bobcat. Here's a cheat sheet you can use when you label."),
      kitStep("learn"),
      say("okafor", "Before we start: what do you need Field Kit to do? Your team decides what counts as good enough."),
      kitStep("goal"),
      say("okafor", "Now the part that matters most. Field Kit learns only from the photos you give it. Our archive has six years of them. You choose."),
      { t: "word", k: "label" }, { t: "word", k: "trainingdata" },
      kitStep("data"),
      say("okafor", () => labReaction()),
      say("sam", "Now the training. Field Kit can't see a cat the way you do. It measures things in each photo and turns them into numbers."),
      { t: "word", k: "feature" },
      kitStep("train"),
      { t: "word", k: "training" }, { t: "word", k: "model" },
      say("sam", () => G.trainRight === G.train.length ? "All " + G.train.length + " right! Field Kit got every training photo right!" : G.trainRight + " of " + G.train.length + " right on its training photos. Not bad!"),
      say("okafor", "On the photos it studied. That's like grading a quiz when you already know the answer key."),
      say("okafor", "The real test is photos it has never seen. Like this month's thirteen cats."),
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
      say("okafor", "Good. Hold on to that guess. We'll check it."),
      checkpoint(2),
      { t: "fn", f: () => setQuest("fix", 3) },
      say("okafor", "Let's audit Field Kit. Real AI auditors can't open a program and ask it. They test it from the outside, so that's what we'll do."),
      kitStep("why"),
      { t: "if", f: () => G.m1.w[0] > 2, then: [
        say("sam", "So snow was a big part of it?"),
        say("okafor", () => { const c = comp(G.cur); return c.sl + " of your " + (c.sl + c.ul) + " lynx photos had snow in them, and only " + c.sb + " of your " + (c.sb + c.ub) + " bobcats did. Field Kit noticed that before it noticed any ears."; }),
        { t: "word", k: "shortcut" },
        say("mari", "That's on our archive, not on {name}. We survey lynx in winter, because snow shows their tracks. Most of our lynx photos have snow in them.")
      ], else: [
        say("okafor", "Snow didn't fool it much. Your photo choices made it harder to take that shortcut."),
        { t: "word", k: "shortcut" },
        say("okafor", "Still, look at what it leans on. Could you make it lean even more on the cat itself?")
      ] },
      say("okafor", "We can't tell Field Kit what to ignore. We can only change what it learns from."),
      say("mari", "And you're not stuck with our archive. North Ridge Research Station surveys in summer, and the county's road cameras run all winter. Ask them for photos."),
      { t: "word", k: "variety" },
      kitStep("fix"),
      say("sam", () => "You trained " + G.vers.length + " versions. Silver Pine will use v" + G.chosen.v + ": it found " + G.chosen.found + " of 5 grown lynx with " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s") + "."),
      say("okafor", () => G.m2.w[0] < 1.5 ? "Look at the bars now. Snow hardly counts anymore. The marks on the cat itself count much more." : "Snow still counts quite a lot in this version. Keep that in mind when you choose which photos I check."),
      checkpoint(3),
      { t: "fn", f: () => setQuest("find", 4) },
      say("sam", "One more thing. Field Kit doesn't only say lynx or bobcat. It also says how sure it is."),
      say("sam", "And I've loaded the rest of the summer from all forty cameras. Three hundred fifty cat photos. Nobody has checked them yet."),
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
  const STEPS = [["learn", "Learn"], ["goal", "Goal"], ["data", "Data"], ["train", "Train"], ["try", "Test"], ["why", "Audit"], ["fix", "Improve"], ["use", "Use it"], ["check", "Check"]];
  let kitResume = null;
  function openKit(mode, resume) {
    kitResume = resume; $("kit").hidden = false; $("hud").hidden = true; $("lightbox").hidden = true;
    const idx = STEPS.findIndex((s) => s[0] === mode);
    $("ksteps").innerHTML = STEPS.map((s, i) => '<span class="' + (i === idx ? "on" : i < idx ? "done" : "") + '">' + s[1] + "</span>").join("");
    $("kver").textContent = G.chosen ? "v" + G.chosen.v + " · in use" : G.vers.length ? "v0." + G.vers.length + " · lynx or bobcat?" : "v0.1 · not trained yet";
    $("kitbody").scrollTop = 0;
    ({ learn: kitLearn, goal: kitGoal, data: () => kitData(false), train: kitTrain, try: kitTry, why: kitWhy, fix: kitFix, use: kitUse, check: kitCheck })[mode]();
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
  // Silver Pine's own archive: like the real thing, most lynx photos come from winter surveys.
  const ARCHIVE = [["lynx_white", "SP-21", "2021-02-03 03:41:12", 14], ["bob_lawn", "SP-07", "2021-06-19 14:22:05", 74], ["lynx_rocks", "SP-21", "2021-08-22 06:58:03", 54], ["deer_snow2", "SP-12", "2021-12-28 09:12:40", 21], ["lynx_walk", "SP-21", "2022-01-18 07:55:31", 9], ["bob_ledge", "SP-12", "2022-05-30 09:10:44", 61], ["bob_flowers", "SP-07", "2022-07-04 16:05:09", 77], ["bob_rock", "SP-21", "2022-12-09 10:22:31", 18], ["lynx_ice", "SP-21", "2023-03-02 11:31:50", 22], ["deer_doe", "SP-07", "2023-06-02 06:31:18", 63], ["lynx_log", "SP-07", "2023-07-14 05:40:12", 50], ["bob_pounce", "SP-07", "2023-08-08 08:17:36", 68], ["bob_forest", "SP-12", "2023-09-12 19:48:02", 55], ["bob_snowrock", "SP-12", "2024-01-30 13:37:10", 20], ["lynx_snow", "SP-12", "2024-02-11 05:02:27", 12], ["bob_grass", "SP-07", "2024-06-25 12:02:51", 79], ["bob_log", "SP-12", "2025-07-21 12:40:13", 72]].map(mk("Silver Pine archive"));
  const NORTH = [["lynx_road", "NR-07", "2025-07-02 19:15:48", 63], ["lynx_face", "NR-09", "2025-07-23 08:20:37", 58], ["lynx_autumn", "NR-11", "2025-10-03 17:44:26", 44]].map(mk("North Ridge Research Station"));
  const COUNTY = [["bob_face", "RT9-01", "2025-01-09 08:03:55", 15], ["bob_snowwalk", "RT9-05", "2025-02-02 09:41:07", 12], ["bob_gray", "RT9-04", "2025-02-17 07:12:44", 9]].map(mk("County road cameras"));
  const SOURCES = [["Silver Pine archive", ARCHIVE, "Our own cameras, 2021–2025. Sam pulled these from six years of photos."], ["North Ridge Research Station", NORTH, "A partner station one valley over. They survey in summer."], ["County road cameras", COUNTY, "Cameras along Route 9. They run all winter."]];
  const ALLP = {}; ARCHIVE.concat(NORTH, COUNTY).forEach((p) => { ALLP[p.key] = p; });
  const JULY = [["bob_stump", "SP-07", "07-03 15:22:10", 71], ["lynx_branch", "SP-21", "07-08 06:41:55", 52], ["bob_cam", "SP-12", "07-09 22:14:03", 55], ["bob_tall", "SP-07", "07-12 10:02:47", 66], ["lynx_grass", "SP-07", "07-14 05:50:19", 49], ["bob_road", "SP-12", "07-15 18:31:40", 70], ["lynx_fireweed", "SP-12", "07-18 07:12:08", 57], ["bob_prey", "SP-07", "07-20 23:47:55", 53], ["bob_sky", "SP-21", "07-22 13:05:31", 68], ["lynx_gravel", "SP-12", "07-24 06:08:22", 51], ["lynx_cam", "SP-21", "07-26 20:52:09", 61], ["bob_ir", "SP-12", "07-28 03:09:14", 47], ["lynx_kits", "SP-21", "07-29 02:14:41", 46, true]].map((r) => photo(r[0], { cam: r[1], stamp: "2026-" + r[2], temp: r[3], night: r[4] }));
  const JUL_CAM = JULY.find((p) => p.key === "lynx_cam"), JUL_KITS = JULY.find((p) => p.key === "lynx_kits");
  const GROWN = JULY.filter((p) => p.cls === 3 && p.key !== "lynx_kits"), JBOB = JULY.filter((p) => p.cls === 2);
  const isLynx = (p) => p.cls === 3, isCat = (p) => p.cls >= 2, isSnow = (p) => PH.feat(p.key)[0] > 0.3;

  // The rest of the summer: 350 cat photos from all forty cameras, which nobody has checked yet.
  // Students only see the thirteen July photos. These are measurement rows made from the July photos with
  // small changes (seeded, so every class gets the same set), and Field Kit scores them in the cut-off step.
  const SUMMER = (() => {
    const r = SP.rng(4242), out = [], jit = (v, a) => Math.max(0, Math.min(1, v + (r() * 2 - 1) * a));
    const make = (p, n) => { const f = PH.feat(p.key); for (let k = 0; k < n; k++) out.push({ lynx: p.cls === 3, x: [jit(f[0], 0.05), jit(f[1], 0.2), r() < 0.35 ? 1 : 0].concat(f.slice(3).map((v) => jit(v, 0.07))) }); };
    JULY.forEach((p) => { if (p.key === "lynx_kits") return; make(p, p.cls === 3 ? 14 : 40); });
    return out;
  })();
  const sure = (pr) => Math.min(99, pr >= 0.5 ? Math.round(pr * 100) : Math.round((1 - pr) * 100));
  const verdict = (pr) => (pr >= 0.5 ? "Lynx" : "Bobcat") + ", " + sure(pr) + "% sure";
  const dateOf = (p) => p.archive ? "archive" : p.stamp.slice(0, 10);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const seasonOf = (p) => { const m = +p.stamp.slice(5, 7); return m === 12 || m <= 3 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "fall"; };
  const when = (p) => MON[+p.stamp.slice(5, 7) - 1] + " " + p.stamp.slice(0, 4);
  const comp = (keys) => { const ps = keys.map((k) => ALLP[k]).filter(Boolean); return { sl: ps.filter((p) => isLynx(p) && isSnow(p)).length, ul: ps.filter((p) => isLynx(p) && !isSnow(p)).length, sb: ps.filter((p) => !isLynx(p) && isSnow(p)).length, ub: ps.filter((p) => !isLynx(p) && !isSnow(p)).length }; };
  function evalModel(m, goal) {
    const found = GROWN.filter((p) => probOf(m, p) >= 0.5).length, fa = JBOB.filter((p) => probOf(m, p) >= 0.5).length;
    const g = goal || G.goal || { find: 4, fa: 1 };
    return { found, fa, met: found >= g.find && fa <= g.fa };
  }
  const goalTxt = () => G.goal ? "find at least " + G.goal.find + " of 5 lynx, at most " + G.goal.fa + " false alarm" + (G.goal.fa === 1 ? "" : "s") : "";

  /* ---- the model: logistic regression on the nine measurements, trained here in the browser ---- */
  function fitModel(items, steps) {
    const X = items.map((it) => PH.feat(it.key)), y = items.map((it) => it.y), n = X.length, d = X[0].length, snaps = [];
    const w = new Array(d).fill(0); let b = 0;
    for (let s = 1; s <= steps; s++) {
      const gw = new Array(d).fill(0); let gb = 0;
      for (let i = 0; i < n; i++) { let z = b; for (let j = 0; j < d; j++) z += w[j] * X[i][j]; const e = 1 / (1 + Math.exp(-z)) - y[i]; for (let j = 0; j < d; j++) gw[j] += e * X[i][j]; gb += e; }
      for (let j = 0; j < d; j++) w[j] -= gw[j] / n; b -= gb / n;
      if (s === 1 || s % 16 === 0) snaps.push({ s, w: w.slice(), b, right: X.filter((x, i) => ((sig(x, w, b) >= 0.5) ? 1 : 0) === y[i]).length });
    }
    return { w, b, snaps, n };
  }
  function sig(x, w, b) { let z = b; for (let j = 0; j < x.length; j++) z += w[j] * x[j]; return 1 / (1 + Math.exp(-z)); }
  const probOf = (m, p) => sig(PH.feat(p.key), m.w, m.b);
  const FN = PH.FNAMES;
  function weightsHTML(w, hl) {
    const max = Math.max(6, ...w.map(Math.abs));
    const row = (j) => { const v = w[j], pc = Math.min(50, Math.abs(v) / max * 50); return '<div class="dial' + (hl === j ? " hl" : "") + '"><span>' + FN[j][1] + '</span><span class="track"><i class="' + (v >= 0 ? "l" : "b") + '" data-j="' + j + '" style="width:' + pc.toFixed(1) + '%"></i></span></div>'; };
    return '<div class="dialkey"><span></span><div><span>&larr; says bobcat</span><span>says lynx &rarr;</span></div></div><div class="fgrp">The whole picture</div><div class="dials">' + [0, 1, 2].map(row).join("") + '</div><div class="fgrp">The animal</div><div class="dials">' + [3, 4, 5, 6, 7, 8].map(row).join("") + "</div>";
  }
  function setWeights(host, w) {
    const max = Math.max(6, ...w.map(Math.abs));
    host.querySelectorAll("i[data-j]").forEach((el) => { const v = w[+el.dataset.j]; el.className = v >= 0 ? "l" : "b"; el.style.width = Math.min(50, Math.abs(v) / max * 50).toFixed(1) + "%"; });
  }
  const topClue = (w) => { let j = 0; w.forEach((v, i) => { if (Math.abs(v) > Math.abs(w[j])) j = i; }); return j; };
  function animateTraining(m, host, onFrame, done) {
    let i = 0;
    const tick = () => {
      const s = m.snaps[Math.min(i, m.snaps.length - 1)];
      setWeights(host, s.w); onFrame(s);
      if (i < m.snaps.length - 1 && !calm()) { i += 1; setTimeout(tick, 45); } else { setWeights(host, m.w); onFrame(m.snaps[m.snaps.length - 1]); done(); }
    };
    tick();
  }

  /* ---- K1: learn the field marks ---- */
  function kitLearn() {
    body('<div><h2 class="kh">A cheat sheet for labeling</h2><p class="kp">You don\'t need to become cat experts. You need just enough to label photos for Field Kit. These three field marks tell the two cats apart. The cheat sheet stays in your notebook.</p></div>' + PH.compare({ rows: ["Ears", "Tail", "Paws"] }) + ptalk("Take turns: point to each field mark on both cats and say it out loud."));
    nextBtn("Got it");
  }

  /* ---- K2: the team decides what "good enough" means ---- */
  function kitGoal() {
    G.goal = G.goal || { find: null, fa: null };
    const seg2 = (k, opts) => '<div class="gopts" data-k="' + k + '">' + opts.map((o) => '<button type="button" class="choice" data-v="' + o[0] + '" aria-pressed="' + (G.goal[k] === o[0]) + '">' + o[1] + "</button>").join("") + "</div>";
    body('<div><h2 class="kh">What should Field Kit be able to do?</h2><p class="kp">Dr. Okafor checks every cat photo herself, close to two hundred a month. Field Kit should help her. Before you build anything, decide what “good enough” means. You’ll judge your own Field Kit against it.</p></div>' + ptalk("Talk about what matters more for Silver Pine: catching every lynx, or not bothering Dr. Okafor with bobcats.") + '<div class="split"><div class="card"><h3>Lynx it must find</h3><p class="kp" style="font-size:14.5px">In a month with five lynx photos, Field Kit should find at least…</p>' + seg2("find", [[3, "3 of 5. Most of them is fine."], [4, "4 of 5. Almost all."], [5, "All 5. Never miss one."]]) + '</div><div class="card"><h3>False alarms allowed</h3><p class="kp" style="font-size:14.5px">In a month with seven bobcat photos, it may call at most…</p>' + seg2("fa", [[0, "0 bobcats a lynx."], [1, "1 bobcat a lynx."], [2, "2 bobcats a lynx."]]) + "</div></div>");
    document.querySelectorAll(".gopts").forEach((g) => g.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { G.goal[g.dataset.k] = +b.dataset.v; g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); })));
    nextBtn("This is our goal", () => { if (G.goal.find == null || G.goal.fa == null) { $("kHint").textContent = "Pick one of each."; $("kHint").className = "hint err"; return; } closeKit(); });
  }

  /* ---- K3: choose and label the training photos ---- */
  function kitData(improve) {
    const cap = improve ? 16 : 10, chosen = new Map(improve ? G.cur.map((k) => [k, ALLP[k].cls]) : (G.sel || []));
    const verified = new Set(improve ? G.cur : []);
    let src = 0, season = "all";
    body('<div><h2 class="kh">' + (improve ? "Change what Field Kit learns from" : "Choose Field Kit’s training photos") + '</h2><p class="kp">' + (improve ? "Add, remove or swap photos, then train a new version. You can now ask two other stations for photos too. Every version you train is saved below, so you can compare." : "This is Silver Pine’s photo archive. Pick the photos Field Kit will learn from and label each one. Dr. Okafor only has time to check ten labels today, so <b>choose at most ten</b>. Choose carefully: Field Kit will learn from exactly what you give it.") + "</p></div>" +
      ptalk(improve ? "Before each version, agree on one change and say why you expect it to help. Afterwards, check whether it did." : "For every photo you put in, say why it belongs there. Take turns labeling: point to the field mark that tells you lynx or bobcat. If a photo shows neither cat, mark it <b>Not a cat</b>. It stays out of training, because you are teaching Field Kit only lynx and bobcat.") +
      '<div class="dpick"><div class="dmain"><div class="dtabs" id="dTabs"></div><p class="kp dsrc" id="dSrc"></p><div class="dfil" id="dFil"></div><div class="review lab" id="dGrid"></div></div><aside class="card dset"><h3>Training photos · <span id="dN"></span></h3><div id="dSet"></div>' + (improve ? '<h3 style="margin-top:6px">What kinds of photos?</h3><div id="dBal"></div>' : "") + "</aside></div>" + (improve ? '<div id="dRes"></div><div class="card"><h3>Your versions</h3><div id="vLog"></div></div>' : ""));
    $("dTabs").innerHTML = (improve ? SOURCES : SOURCES.slice(0, 1)).map((s, i) => '<button type="button" class="btn small" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + s[0] + "</button>").join("");
    $("dTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { src = +b.dataset.i; $("dTabs").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); grid(); }));
    $("dFil").innerHTML = '<span>Season:</span>' + [["all", "All"], ["winter", "Winter"], ["spring", "Spring"], ["summer", "Summer"], ["fall", "Fall"]].map((f) => '<button type="button" class="btn small" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "all") + '">' + f[1] + "</button>").join("");
    $("dFil").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { season = b.dataset.f; $("dFil").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); grid(); }));
    function grid() {
      const S = SOURCES[src]; $("dSrc").textContent = S[2];
      const list = S[1].filter((p) => season === "all" || seasonOf(p) === season);
      $("dGrid").innerHTML = list.length ? "" : '<p class="kp">No photos from that season here.</p>';
      list.forEach((p) => {
        const d = document.createElement("div"); d.className = "rv" + (chosen.has(p.key) ? " in" : "") + (G.skip.has(p.key) ? " out" : ""); d.dataset.k = p.key;
        const im = img(p); im.addEventListener("click", () => lightbox(p, p.cam + " · " + when(p) + " · " + seasonOf(p))); d.appendChild(im);
        const v = chosen.get(p.key), lock = verified.has(p.key);
        d.insertAdjacentHTML("beforeend", '<div class="meta">' + p.cam + " · " + when(p) + '</div><div class="yn" role="group" aria-label="Label for ' + p.cam + " " + when(p) + '"><button type="button" data-v="3" aria-pressed="' + (v === 3) + '">Lynx</button><button type="button" data-v="2" aria-pressed="' + (v === 2) + '">Bobcat</button><button type="button" class="nc" data-v="0" aria-pressed="' + (G.skip.has(p.key)) + '">Not a cat</button></div>' + (lock ? '<div class="truth good">In training · checked</div>' : G.skip.has(p.key) ? '<div class="truth">Left out: not a lynx or a bobcat</div>' : ""));
        d.querySelectorAll(".yn button").forEach((b) => b.addEventListener("click", () => {
          const val = +b.dataset.v;
          if (val === 0) { if (G.skip.has(p.key)) G.skip.delete(p.key); else { G.skip.add(p.key); chosen.delete(p.key); verified.delete(p.key); } grid(); side(); return; }
          G.skip.delete(p.key);
          if (chosen.get(p.key) === val) { chosen.delete(p.key); verified.delete(p.key); }
          else { if (!chosen.has(p.key) && chosen.size >= cap) { $("kHint").textContent = "That's " + cap + " already. Take one out first."; $("kHint").className = "hint err"; return; } chosen.set(p.key, val); if (verified.has(p.key) && val !== p.cls) verified.delete(p.key); }
          grid(); side();
        }));
        $("dGrid").appendChild(d);
      });
    }
    function side() {
      const keys = Array.from(chosen.keys()), nL = keys.filter((k) => chosen.get(k) === 3).length, nB = keys.length - nL;
      $("dN").textContent = keys.length + " of " + cap;
      const th = (k) => '<span class="dth" title="' + ALLP[k].cam + '">' + PH.html(ALLP[k], { noStamp: true }) + "</span>";
      $("dSet").innerHTML = '<div class="dgrp"><b>Lynx · ' + nL + '</b><div class="dths">' + keys.filter((k) => chosen.get(k) === 3).map(th).join("") + '</div></div><div class="dgrp"><b>Bobcat · ' + nB + '</b><div class="dths">' + keys.filter((k) => chosen.get(k) === 2).map(th).join("") + "</div></div>";
      if (improve) balance(keys.filter((k) => isCat(ALLP[k])));
      const ok = nL >= 3 && nB >= 3;
      if (!improve) foot('<span class="hint" id="kHint">' + (ok ? "Ready when you are." : "Pick at least 3 lynx and 3 bobcats.") + '</span><button class="btn primary" id="kGo" type="button"' + (ok ? "" : " disabled") + ">Check labels with Dr. Okafor</button>");
      else foot('<span class="hint" id="kHint">' + (ok ? "" : "Keep at least 3 lynx and 3 bobcats.") + '</span>' + (G.vers.length > 1 ? '<button class="btn" id="kDone" type="button">Choose a version</button>' : "") + '<button class="btn primary" id="kGo" type="button"' + (ok ? "" : " disabled") + ">Train v0." + (G.vers.length + 1) + "</button>");
      $("kGo").addEventListener("click", improve ? trainNext : checkLabels);
      if ($("kDone")) $("kDone").addEventListener("click", choose);
    }
    function balance(keys) {
      const c = comp(keys), cell = (n) => '<td class="' + (n === 0 ? "zero" : n < 2 ? "low" : "") + '"><b>' + n + "</b></td>";
      $("dBal").innerHTML = '<table class="bal"><tr><th></th><th>In snow</th><th>No snow</th></tr><tr><th>Lynx</th>' + cell(c.sl) + cell(c.ul) + "</tr><tr><th>Bobcat</th>" + cell(c.sb) + cell(c.ub) + "</tr></table>";
    }
    // Dr. Okafor checks labels: wrong labels are fixed, photos that aren't cats are taken out.
    function okaforCheck() {
      const notes = []; let right = 0, total = 0;
      Array.from(chosen.keys()).forEach((k) => {
        if (verified.has(k)) return;
        const p = ALLP[k], v = chosen.get(k); total++;
        if (!isCat(p)) { chosen.delete(k); notes.push([k, "Not a cat: a " + (p.cls === 1 ? "deer" : "photo with no animal") + ". Taken out."]); return; }
        if (v !== p.cls) { chosen.set(k, p.cls); notes.push([k, "Dr. Okafor: this is a " + LBL[p.cls].toLowerCase() + ". Fixed."]); } else right++;
        verified.add(k);
      });
      return { notes, right, total };
    }
    function checkLabels() {
      const r = okaforCheck(); G.labRight = r.right; G.labTotal = r.total; G.sel = Array.from(chosen.entries());
      G.cur = Array.from(chosen.keys()); G.train = G.cur.map((k) => ({ key: k, y: chosen.get(k) === 3 ? 1 : 0 }));
      const nL = G.train.filter((t) => t.y).length;
      body('<div><h2 class="kh">Dr. Okafor checked your labels</h2><p class="kp">You agreed on ' + r.right + " of " + r.total + ". " + (r.notes.length ? "She fixed the rest before training, because Field Kit copies whatever its labels say." : "Nothing to fix.") + "</p></div>" + (r.notes.length ? '<div class="review">' + r.notes.map((n) => '<div class="rv">' + PH.html(ALLP[n[0]]) + '<div class="truth bad">' + esc(n[1]) + "</div></div>").join("") + "</div>" : "") + '<div class="card"><h3>Field Kit will learn from ' + G.train.length + " photos</h3><p class=\"kp\" style=\"font-size:15px\">" + nL + " lynx and " + (G.train.length - nL) + ' bobcats.</p><div class="strip">' + G.cur.map((k) => '<div class="sth">' + PH.html(ALLP[k], { noStamp: true }) + "</div>").join("") + "</div></div>");
      if (nL < 3 || G.train.length - nL < 3) { foot('<span class="hint err">After the fixes you need at least 3 lynx and 3 bobcats.</span><button class="btn primary" id="kGo" type="button">Back to the archive</button>'); $("kGo").addEventListener("click", () => kitData(false)); return; }
      nextBtn("Use these to teach Field Kit");
    }
    function trainNext() {
      const r = okaforCheck(), keys = Array.from(chosen.keys()).filter((k) => isCat(ALLP[k]));
      const prev = G.vers[G.vers.length - 1], m = fitModel(keys.map((k) => ({ key: k, y: chosen.get(k) === 3 ? 1 : 0 })), 800), e = evalModel(m);
      const add = keys.filter((k) => prev.keys.indexOf(k) < 0), rem = prev.keys.filter((k) => keys.indexOf(k) < 0);
      const desc = (ks) => { const c = comp(ks), out = []; if (c.sl) out.push(c.sl + " snowy lynx"); if (c.ul) out.push(c.ul + " lynx without snow"); if (c.sb) out.push(c.sb + " snowy bobcat" + (c.sb > 1 ? "s" : "")); if (c.ub) out.push(c.ub + " bobcat" + (c.ub > 1 ? "s" : "") + " without snow"); return out.join(", "); };
      const diff = (add.length ? "+ " + desc(add) : "") + (add.length && rem.length ? "; " : "") + (rem.length ? "− " + desc(rem) : "") || "No change in photos";
      const v = { v: "0." + (G.vers.length + 1), keys, m, n: keys.length, found: e.found, fa: e.fa, met: e.met, diff, fixes: r.notes.length };
      G.vers.push(v); G.cur = keys; G.fixTries = G.vers.length - 1;
      $("kver").textContent = "v" + v.v + " · lynx or bobcat?";
      $("dRes").innerHTML = '<div class="card"><h3>Training v' + v.v + " · " + keys.length + ' photos</h3><div class="split"><div><div id="wtsN">' + weightsHTML(prev.m.w) + '</div></div><div id="dOut"><p class="kp">Training…</p></div></div></div>';
      $("dRes").scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
      foot('<span class="hint">Training…</span>');
      animateTraining(m, $("wtsN"), () => {}, () => {
        $("dOut").innerHTML = (r.notes.length ? '<p class="note" style="margin:0 0 8px">Dr. Okafor fixed ' + r.notes.length + " label" + (r.notes.length > 1 ? "s" : "") + " first.</p>" : "") + '<div class="score2"><div class="stat"><span>July lynx found</span><b>' + e.found + ' of 5</b></div><div class="stat"><span>July bobcats called lynx</span><b>' + e.fa + ' of 7</b></div></div><p class="kp" style="font-size:15px">' + (e.met ? "<b>This version meets your goal.</b> " : "<b>Not yet at your goal</b> (" + goalTxt() + "). ") + "Field Kit leans hardest on <b>" + FN[topClue(m.w)][1] + "</b>.</p>";
        log(); grid(); side();
      });
    }
    function log() {
      $("vLog").innerHTML = '<table class="vlog"><tr><th>Version</th><th>Photos</th><th>What changed</th><th>Lynx found</th><th>False alarms</th><th>Goal</th></tr>' + G.vers.map((v) => "<tr><td><b>v" + v.v + "</b></td><td>" + v.n + "</td><td>" + esc(v.diff) + "</td><td>" + v.found + " of 5</td><td>" + v.fa + " of 7</td><td>" + (v.met ? "✓ met" : "–") + "</td></tr>").join("") + "</table>";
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
  function labReaction() {
    const r = G.labRight, t = G.labTotal;
    if (r === t) return "All " + t + " of your labels match my calls. You'd make good field biologists.";
    if (t - r <= 2) return "We agreed on " + r + " of " + t + ". I fixed the others. Even experts disagree on some of these.";
    return "We agreed on " + r + " of " + t + ". That's normal on a first try. I fixed the rest, because Field Kit will copy whatever the labels say, mistakes included.";
  }

  /* ---- K4: measure and train ---- */
  function kitTrain() {
    const L = G.cur.filter((k) => ALLP[k].cls === 3), B = G.cur.filter((k) => ALLP[k].cls === 2), demo = [L[0], B[0], L[1], B[1]].filter(Boolean).map((k) => ALLP[k]), N = G.train.length;
    body('<div><h2 class="kh">How Field Kit sees a photo</h2><p class="kp">Field Kit can\'t see a cat. It measures nine things in every photo and turns each one into a number from 0 to 100. Pick one of your photos.</p></div><div class="split w"><div class="card"><div id="tImg"></div><div class="pick" id="tPick"></div></div><div class="card"><h3>Field Kit\'s nine measurements</h3><div id="tBars"></div><p class="note">Nobody told Field Kit which of these matter. Training decides how much each one counts.</p></div></div>');
    demo.forEach((p, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Photo " + (i + 1)); b.appendChild(img(p, { noStamp: true })); b.addEventListener("click", () => sel(i)); $("tPick").appendChild(b); });
    function sel(i) {
      $("tPick").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      $("tImg").innerHTML = PH.html(demo[i]);
      const x = PH.feat(demo[i].key);
      const row = (j) => '<div class="clue"><span>' + FN[j][1] + '</span><span class="bar"><i style="width:0%" data-w="' + Math.round(x[j] * 100) + '"></i></span><span class="v">' + Math.round(x[j] * 100) + "</span></div>";
      $("tBars").innerHTML = '<div class="fgrp">The whole picture</div><div class="clues">' + [0, 1, 2].map(row).join("") + '</div><div class="fgrp">The animal <span class="muted">(higher = more lynx-like)</span></div><div class="clues">' + [3, 4, 5, 6, 7, 8].map(row).join("") + "</div>";
      requestAnimationFrame(() => requestAnimationFrame(() => $("tBars").querySelectorAll("i[data-w]").forEach((el) => { el.style.width = el.dataset.w + "%"; })));
    }
    sel(0);
    $("kitbody").insertAdjacentHTML("beforeend", ptalk("Before you train: which measurement does your team think will count the most?" + '<div class="fpick" id="fPick">' + FN.map((f, j) => '<button type="button" class="btn small" data-j="' + j + '" aria-pressed="' + (G.featGuess === j) + '">' + f[1] + "</button>").join("") + "</div>"));
    $("fPick").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { G.featGuess = +b.dataset.j; $("fPick").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("kHint").textContent = ""; }));
    nextBtn("Train Field Kit", () => { if (G.featGuess == null) { $("kHint").textContent = "Agree on a prediction first."; $("kHint").className = "hint err"; $("fPick").scrollIntoView({ block: "nearest" }); return; } train(); });
    function train() {
      G.m1 = fitModel(G.train, 800);
      const e = evalModel(G.m1);
      G.vers = [{ v: "0.1", keys: G.cur.slice(), m: G.m1, n: N, found: e.found, fa: e.fa, met: e.met, diff: "First version" }];
      $("kver").textContent = "v0.1 · lynx or bobcat?";
      body('<div><h2 class="kh">Training Field Kit</h2><p class="kp">Field Kit starts with every measurement counting zero. It guesses each of your ' + N + ' photos, checks your label, and nudges each measurement a little toward the right answer. Then it does it again. 800 rounds.</p></div><div class="split w"><div class="card"><h3>How much each measurement counts</h3><div id="wts">' + weightsHTML(new Array(9).fill(0)) + '</div></div><div class="card"><h3>Progress</h3><div class="readout">Round <b id="tStep">0</b> of 800</div><div class="big" id="tRight">0<small>of ' + N + ' right</small></div><p class="kp" id="tNote" style="font-size:14px"></p></div></div>');
      foot('<span class="hint">Training…</span>');
      animateTraining(G.m1, $("wts"), (s) => { $("tStep").textContent = s.s; $("tRight").innerHTML = s.right + "<small>of " + N + " right</small>"; }, () => {
        G.trainRight = G.m1.snaps[G.m1.snaps.length - 1].right;
        $("tNote").innerHTML = "Field Kit leans hardest on: <b>" + FN[topClue(G.m1.w)][1] + "</b>." + (G.featGuess != null ? " Your team predicted: <b>" + FN[G.featGuess][1] + "</b>." : "");
        nextBtn("Done");
      });
    }
  }

  /* ---- K5: try it on July ---- */
  function kitTry() {
    body('<div><h2 class="kh">The July photos</h2><p class="kp">Thirteen wild cats from three cameras. Field Kit has never seen any of them. Your goal: ' + goalTxt() + ".</p></div><div class=\"review\" id=\"try\"></div>");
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
        $("kitbody").insertAdjacentHTML("beforeend", '<div class="card"><h3>Dr. Okafor checked the answers</h3><div class="score2"><div class="stat"><span>Grown lynx found</span><b>' + e.found + ' of 5</b></div><div class="stat"><span>Bobcats called lynx</span><b>' + e.fa + ' of 7</b></div></div><p class="kp" style="font-size:15px">' + (e.met ? "<b>That meets your goal.</b>" : "<b>That misses your goal</b> (" + goalTxt() + ").") + "</p></div>");
        nextBtn("Done");
      }, calm() ? 0 : JULY.length * 120 + 300);
    });
  }

  /* ---- K6: look inside, then audit Field Kit in five steps (after Morales-Navarro et al., 2025) ---- */
  const AUDIT = ["Hypothesis", "Test photos", "Run", "Count", "Report"];
  const HYPS = [["snow", "Field Kit thinks snow means lynx."], ["place", "Field Kit looks at the background, not the cat."], ["cat", "Field Kit really learned the cat's field marks."]];
  function kitWhy() {
    const m = G.m1, top = topClue(m.w), place = top < 3, ks = G.cur, L = ks.filter((k) => ALLP[k].cls === 3), B = ks.filter((k) => ALLP[k].cls === 2);
    const POOL = NORTH.concat(COUNTY);
    G.audit = G.audit || { hyp: null, keys: [], right: null, total: null, support: null, text: "" };
    const A = G.audit;
    const strip = (a) => a.map((k) => '<div class="sth' + (isSnow(ALLP[k]) ? " snowy" : "") + '">' + PH.html(ALLP[k], { noStamp: true }) + "</div>").join("");
    const stepper = (i) => '<ol class="astep">' + AUDIT.map((s, j) => '<li class="' + (j < i ? "done" : j === i ? "on" : "") + '"><b>' + (j + 1) + "</b>" + s + "</li>").join("") + "</ol>";
    body('<div><div class="eyebrow">Part 3 · Audit your Field Kit</div><h2 class="kh">What did Field Kit really learn?</h2><p class="kp">Real AI auditors can’t just ask a program what it learned. They make a hypothesis, choose inputs that test it, and watch what comes out. You will do the same thing in five steps.</p></div><div id="aStep">' + stepper(0) + "</div>" + (G.guess ? '<div class="myguess"><span>Our guess from last class</span>' + esc(G.guess) + "</div>" : "") +
      '<div class="split w"><div class="card"><h3>Inside Field Kit 0.1</h3>' + weightsHTML(m.w, top) + '</div><div class="card"><h3>It leans hardest on: ' + FN[top][1] + '</h3><p class="kp" style="font-size:15px">Is that a mark on the cat, or something about where the photo was taken?</p><div class="opts" id="wQ"><button type="button" class="btn" data-a="cat">The cat</button><button type="button" class="btn" data-a="place">The place</button></div><p class="kp" id="wFb" aria-live="polite" style="font-size:15px"></p></div></div><div id="wMore"></div>');
    foot('<span class="hint">Pick an answer.</span>');
    $("wQ").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      const ok = (b.dataset.a === "place") === place;
      $("wQ").querySelectorAll("button").forEach((x) => { x.disabled = true; }); b.classList.add("primary");
      $("wFb").innerHTML = place ? (ok ? "<b>Right, the place.</b> " : "<b>Look again.</b> ") + FN[top][1] + " tells you where and when the photo was taken, not which cat is in it." : (ok ? "<b>Right, the cat.</b> " : "<b>Look again.</b> ") + FN[top][1] + " is a real field mark.";
      foot('<span class="hint">Work through the five audit steps.</span>');
      step1();
    }));
    const go = (id) => { const el = $(id); if (el) el.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); };
    function step1() {
      const c = comp(ks);
      $("wMore").innerHTML = '<div class="card"><h3>Your lynx photos · ' + c.sl + " of " + L.length + ' in snow</h3><div class="strip">' + strip(L) + '</div></div><div class="card"><h3>Your bobcat photos · ' + c.sb + " of " + B.length + ' in snow</h3><div class="strip">' + strip(B) + "</div></div>" +
        '<div class="card astage" id="a1"><div class="anum">1</div><h3>Make a hypothesis</h3>' + ptalk("Look at your training photos together. Agree on one sentence: what do you think Field Kit learned?") + '<div class="tmopts" id="aHyp">' + HYPS.map((h) => '<button type="button" class="choice" data-v="' + h[0] + '" aria-pressed="' + (A.hyp === h[0]) + '">' + esc(h[1]) + "</button>").join("") + "</div></div><div id=\"a2wrap\"></div>";
      $("aHyp").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { A.hyp = b.dataset.v; $("aHyp").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("aStep").innerHTML = stepper(1); step2(); }));
      go("a1");
    }
    function step2() {
      if ($("a2")) return;
      const want = A.hyp === "cat" ? "If you are right, Field Kit should get all of them right, even the tricky ones." : "If you are right, which photos should fool Field Kit? Pick those, and a few that shouldn’t.";
      $("a2wrap").innerHTML = '<div class="card astage" id="a2"><div class="anum">2</div><h3>Choose your test photos</h3><p class="kp" style="font-size:15px">Field Kit has never seen these six photos: summer lynx from North Ridge Research Station and winter bobcats from the county’s road cameras. ' + want + ' Pick at least two.</p><div class="apool" id="aPool"></div><div class="row"><span class="msg" id="aMsg"></span><button type="button" class="btn primary" id="aRun">Run the test</button></div></div><div id="a3wrap"></div>';
      POOL.forEach((p) => {
        const d = document.createElement("button"); d.type = "button"; d.className = "apick"; d.setAttribute("aria-pressed", A.keys.indexOf(p.key) >= 0);
        d.appendChild(img(p, { noStamp: true }));
        d.insertAdjacentHTML("beforeend", '<span class="atag">' + (p.cls === 3 ? "Lynx" : "Bobcat") + " · " + (isSnow(p) ? "snow" : "no snow") + "</span>");
        d.addEventListener("click", () => { const i = A.keys.indexOf(p.key); if (i >= 0) A.keys.splice(i, 1); else A.keys.push(p.key); d.setAttribute("aria-pressed", i < 0); $("aMsg").textContent = A.keys.length + " chosen"; $("aMsg").className = "msg"; });
        $("aPool").appendChild(d);
      });
      $("aRun").addEventListener("click", () => { if (A.keys.length < 2) { $("aMsg").className = "msg err"; $("aMsg").textContent = "Pick at least two photos."; return; } step3(); });
      go("a2");
    }
    function step3() {
      $("aRun").disabled = true; $("aPool").querySelectorAll("button").forEach((b) => { b.disabled = true; });
      $("aStep").innerHTML = stepper(2);
      const tests = A.keys.map((k) => { const p = ALLP[k], pr = probOf(m, p); return { p, pr, ok: (pr >= 0.5) === isLynx(p) }; });
      A.right = tests.filter((t) => t.ok).length; A.total = tests.length;
      G.snowFooled = tests.filter((t) => !isLynx(t.p) && isSnow(t.p) && !t.ok).length;
      $("a3wrap").innerHTML = '<div class="card astage" id="a3"><div class="anum">3</div><h3>Run Field Kit on your test photos</h3><div class="vs" id="aRes"></div></div><div id="a4wrap"></div>';
      tests.forEach((t, i) => {
        const d = document.createElement("div"); d.className = "rv"; d.appendChild(img(t.p));
        d.insertAdjacentHTML("beforeend", '<div class="meta">' + (isLynx(t.p) ? "Lynx" : "Bobcat") + " · " + t.p.cam + '</div><div class="fk" hidden></div>');
        $("aRes").appendChild(d);
        setTimeout(() => { const f = d.querySelector(".fk"); f.hidden = false; f.className = "fk " + (t.pr >= 0.5 ? "l" : "b"); f.textContent = "Field Kit: " + verdict(t.pr) + (t.ok ? "  ✓" : "  ✗"); if (!t.ok) d.classList.add("flagme"); }, calm() ? 0 : 250 + i * 260);
      });
      setTimeout(step4, calm() ? 0 : 450 + tests.length * 260);
      go("a3");
    }
    function step4() {
      $("aStep").innerHTML = stepper(3);
      const wrong = A.total - A.right;
      $("a4wrap").innerHTML = '<div class="card astage" id="a4"><div class="anum">4</div><h3>Count what happened</h3><div class="score2"><div class="stat"><span>Right</span><b>' + A.right + " of " + A.total + '</b></div><div class="stat"><span>Wrong</span><b>' + wrong + "</b></div></div>" + ptalk("Look at the photos Field Kit got wrong. Do they fit your hypothesis? " + '<div class="tmopts" id="aSup"><button type="button" class="choice" data-v="yes">Yes, the test supports our hypothesis.</button><button type="button" class="choice" data-v="no">No, we need a new hypothesis.</button><button type="button" class="choice" data-v="unsure">Not sure yet. We need more test photos.</button></div>') + "</div><div id=\"a5wrap\"></div>";
      $("aSup").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { A.support = b.dataset.v; $("aSup").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); step5(); }));
      go("a4");
    }
    function step5() {
      if ($("a5")) return;
      $("aStep").innerHTML = stepper(4);
      const hyp = { snow: "learned that snow means lynx", place: "looks at the background, not the cat", cat: "learned the cat's field marks" }[A.hyp] || "learned something we still need to test";
      const draft = A.text || ("We tested " + A.total + " new photos. Field Kit got " + (A.total - A.right) + " wrong. We think it " + hyp + ".");
      $("a5wrap").innerHTML = '<div class="card astage" id="a5"><div class="anum">5</div><h3>Report your finding</h3><p class="kp" style="font-size:15px">One or two sentences the class can check. Say what you tested, what happened, and what you think it means. It goes on your Field Kit card.</p><textarea id="aTxt" maxlength="240">' + esc(draft) + "</textarea></div>";
      nextBtn("Save our audit", () => { const v = $("aTxt").value.trim(); if (v.length < 8) { $("kHint").textContent = "Write your finding first."; $("kHint").className = "hint err"; return; } A.text = v; closeKit(); });
      if (G.guess) $("a5").insertAdjacentHTML("beforeend", '<div class="myguess after"><span>Look back at our guess</span>' + esc(G.guess) + "<em>What did it get right? What would you change now?</em></div>");
      go("a5");
    }
  }

  /* ---- K7: improve it, version by version ---- */
  function kitFix() { kitData(true); }

  /* ---- K7: choose a cut-off ---- */
  function kitUse() {
    const rows = JULY.map((p) => ({ p, pr: probOf(G.m2, p) })).sort((a, b) => b.pr - a.pr);
    G.ranked = rows;
    body('<div><h2 class="kh">Which photos should Dr. Okafor check?</h2><p class="kp">Field Kit gives every photo a number: how sure it is that the photo shows a lynx. Use the July photos, where you know the answers, to pick a cut-off. Photos at or above it go to Dr. Okafor. Photos below it get filed as bobcats, and nobody looks at them again.</p></div>' + ptalk("Each of you picks a number on your own first. Then explain your choice to each other and agree on one.") + '<div class="split w"><div class="card"><h3>July photos, most lynx-like first</h3><div class="rank" id="rank"></div></div><div class="card thresh"><h3>Your cut-off</h3><div class="val" id="thrV"></div><input type="range" id="thr" min="5" max="95" step="5" value="50" aria-label="Cut-off"><div class="readout">July · to Dr. Okafor: <b id="thrN"></b> &nbsp; Filed as bobcat: <b id="thrF"></b></div><p class="kp" style="font-size:14.5px;margin-top:10px"><b>The rest of the summer:</b> Field Kit also scored the 350 summer cat photos that nobody has checked. At this cut-off, <b id="thrS"></b> go to Dr. Okafor and <b id="thrS2"></b> are filed as bobcats without anyone looking.</p><p class="kp" id="thrNote" style="font-size:14.5px"></p></div></div>');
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
    ov.innerHTML = '<div class="paper gpaper" role="dialog" aria-labelledby="gT"><div class="eyebrow">Field notebook</div><h2 id="gT">Our guess</h2><p>Field Kit found ' + (G.try1 ? G.try1.found : 0) + ' of the 5 grown lynx in the July photos. What does your team think Field Kit actually learned from your photos? Agree on one idea and write it down. It\'s fine to be unsure.</p><textarea id="gTxt" maxlength="240" placeholder="We think Field Kit…">' + esc(G.guess || "") + '</textarea><div class="row"><span class="msg" id="gMsg"></span><button class="btn primary" id="gGo" type="button">Write it down</button></div></div>';
    ov.hidden = false; $("hud").hidden = true; $("gTxt").focus();
    $("gGo").addEventListener("click", () => {
      const v = $("gTxt").value.trim();
      if (v.length < 3) { $("gMsg").className = "msg err"; $("gMsg").textContent = "Write your team's idea first. A short one is fine."; return; }
      G.guess = v; ov.hidden = true; $("hud").hidden = false; resume();
    });
  }

  /* ---------------- class mode: checkpoints the teacher opens ---------------- */
  const dbP = (window.SPHOST && typeof window.SPHOST.use === "function") ? window.SPHOST.use("db").catch(() => null) : Promise.resolve(null);
  const CL = { code: store.get("sp3-class", ""), team: store.get("sp3-team", ""), open: -1, show: -1, spot: [], teams: [], help: false, db: null, unsub: null, unsubT: null, onOpen: null, onBoard: null, chain: Promise.resolve() };
  const inClass = () => !!(CL.code && CL.db);
  const isOpen = (n) => !inClass() || CL.open >= n;
  function watchClass() {
    if (CL.unsub) CL.unsub();
    if (CL.unsubT) CL.unsubT();
    CL.unsub = CL.db.doc("classes/" + CL.code).onSnapshot((s) => {
      const d = s.exists ? s.data() : {};
      CL.open = +d.open || 0; CL.show = d.show == null ? -1 : +d.show; CL.spot = d.spot || []; CL.demo = !!d.demo; eyesUp(!!d.eyes);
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
    return { cls: CL.code || "", name: name(), stage, t: Date.now(), help: !!CL.help, goal: G.goal && G.goal.find != null ? G.goal : null, pred: G.pred || null, feat: G.featGuess != null ? FN[G.featGuess][1] : null, top1: G.m1 ? FN[topClue(G.m1.w)][1] : null, comp1: c1, n1: G.vers.length ? G.vers[0].n : null, keys1: G.vers.length ? G.vers[0].keys : null, found1: G.try1 ? G.try1.found : null, fa1: G.try1 ? G.try1.fa : null, met1: G.try1 ? G.try1.met : null, guess: G.guess || null, share: G.share || {}, vers: G.vers.map((v) => ({ v: v.v, n: v.n, found: v.found, fa: v.fa, met: v.met, diff: v.diff })), chosen: G.chosen ? G.chosen.v : null, keysC: G.chosen ? G.chosen.keys : null, chosenRes: G.chosen ? G.chosen.found + " of 5 lynx · " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s") : null, cutoff: G.thr != null && stage >= 4 ? Math.round(G.thr * 100) : null, flagged: stage >= 4 && G.ranked ? G.ranked.filter((r) => r.pr >= G.thr).length : 0, found: G.found || 0, fa: G.fa || 0, missed: G.missed || 0, kitten: stage >= 5 ? !!G.kitten : null, audit: G.audit && G.audit.text ? { hyp: G.audit.hyp, text: G.audit.text, right: G.audit.right, total: G.audit.total, support: G.audit.support } : null, card: G.card || null };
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
      ["Maya & Theo", { find: 4, fa: 1 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "bob_lawn", "bob_ledge", "bob_flowers", "bob_forest", "bob_pounce"], [["lynx_road", "lynx_face"], ["bob_face", "bob_gray"]], 50, "same", "It only knows what lynx look like in winter.", "Maya", ["We picked the clearest lynx we could find, and they were all in winter.", "It thinks white snow means lynx.", "Adding summer lynx from North Ridge fixed the most.", "50%, because Dr. Okafor can only check a few photos."], ["snow", ["bob_snowwalk", "bob_gray", "lynx_road", "lynx_face"], "We tested two winter bobcats and two summer lynx.", "So it learned snow, not lynx.", "yes"], ["It learned that snow means lynx, because all our lynx photos were from winter.", "it found all 5 lynx. Missing a lynx is worse than giving Dr. Okafor extra photos.", "Field Kit should never file a photo away when it is close to the line, because the kittens almost got missed."]],
      ["Jun & Priya", { find: 3, fa: 1 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_rocks", "bob_lawn", "bob_flowers", "bob_grass", "bob_log", "bob_ledge"], [["bob_rock", "bob_snowrock"]], 40, "bitworse", "It looks at the background more than the cat.", "Priya", ["We tried to get lots of different bobcats.", "It looks at the background more than the cat.", "Snowy bobcats helped, because then snow didn't mean lynx anymore.", "40%, because missing a lynx is worse than a false alarm."], ["place", ["bob_face", "lynx_autumn", "lynx_road"], "We tested one bobcat in snow and two lynx from summer and fall.", "We think it looks at the background more than the cat.", "yes"], ["It used the season in the background instead of the ears.", "it found all 5 lynx with no false alarms, which beats our goal.", "Field Kit should never decide alone on night photos, because they are hard even for people."]],
      ["Sam, Ana & Leo", { find: 5, fa: 2 }, ["lynx_white", "lynx_snow", "lynx_rocks", "lynx_log", "bob_rock", "bob_snowrock", "bob_lawn", "bob_forest", "bob_grass"], [["lynx_road"]], 35, "bitworse", "It learned the ear tufts and the big paws.", "Ana", ["We made sure both cats were in snow and not in snow.", "It learned the ear tufts and the big paws.", "Our first one already worked. Adding more made one more false alarm.", "35%. We'd rather check more photos than miss the kittens."], ["cat", ["bob_snowwalk", "bob_gray", "lynx_road", "lynx_autumn"], "We picked photos that could trick it: snowy bobcats and summer lynx.", "We think it learned mostly ear tufts and paws.", "yes"], ["Ours didn't take the snow shortcut much, but adding more photos still gave us one more false alarm.", "it found all 5 lynx and still stayed inside our goal, even with one more false alarm.", "Field Kit should never be the only one who decides about the road, because a missed lynx can't be undone."]],
      ["Noor & Eli", { find: 4, fa: 0 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "bob_rock", "bob_lawn", "bob_ledge", "bob_flowers", "bob_pounce"], [["lynx_road", "lynx_face", "lynx_autumn"]], 60, "same", "Lynx photos are always white.", "Eli", ["We picked the photos where you could see the ears best.", "Lynx photos are always white.", "We added three summer lynx. That changed everything.", "60%, because we didn't want any false alarms."], ["snow", ["lynx_face", "lynx_autumn"], "We only tested two summer lynx.", "We should have tested a snowy bobcat too.", "unsure"], ["Lynx photos are white, so it learned white means lynx.", "it found all 5 lynx. Its 2 false alarms miss our goal, but v0.1 found only 1 lynx.", "Field Kit should never be trusted in a new season until someone tests it."]],
      ["Kai & Ruby", { find: 4, fa: 1 }, ["lynx_white", "lynx_walk", "lynx_ice", "lynx_snow", "lynx_log", "bob_flowers", "bob_forest", "bob_pounce", "bob_grass"], [["bob_face", "bob_snowwalk"], ["lynx_road"]], 50, "worse", "It thinks anything in snow is a lynx.", "Kai", ["We chose a lot of different seasons for bobcats.", "It thinks anything in snow is a lynx.", "Bobcats in snow from the county cameras.", "50% because it's the middle."], ["snow", ["bob_face", "bob_snowwalk", "bob_gray"], "We tested three bobcats from the winter road cameras.", "Snow means lynx to it.", "yes"], ["Anything in snow looked like a lynx to it.", "it found all 5 lynx and made no false alarms.", "Field Kit should never decide alone, because Dr. Okafor checks the field marks and it can't."]]
    ];
    SAMPLE = D.map((d, i) => {
      const fit = (ks) => fitModel(ks.map((k) => ({ key: k, y: ALLP[k].cls === 3 ? 1 : 0 })), 800);
      let keys = d[2].slice(); const vers = [];
      const add = (ks, diff) => { const m = fit(ks), e = evalModel(m, d[1]); vers.push({ v: "0." + (vers.length + 1), n: ks.length, found: e.found, fa: e.fa, met: e.met, diff, m, keys: ks.slice() }); };
      add(keys, "First version");
      d[3].forEach((a) => { keys = keys.concat(a); const c = comp(a), out = []; if (c.ul) out.push(c.ul + " lynx without snow"); if (c.sb) out.push(c.sb + " snowy bobcats"); add(keys, "+ " + out.join(", ")); });
      const ch = vers.slice().reverse().find((v) => v.met) || vers.slice().sort((a, b) => b.found - a.found)[0], c = d[4] / 100;
      const pr = JULY.map((p) => [p, probOf(ch.m, p)]), fl = pr.filter((x) => x[1] >= c);
      const share = {}; d[8].forEach((t, k) => { share[k + 1] = { text: t }; });
      const v1m = vers[0].m, tests = d[9][1].map((k) => { const p = ALLP[k], pr = probOf(v1m, p); return (pr >= 0.5) === isLynx(p); }), right = tests.filter(Boolean).length;
      const audit = { hyp: d[9][0], right, total: tests.length, support: d[9][4], text: d[9][2] + " Field Kit got " + (tests.length - right) + " of " + tests.length + " wrong. " + d[9][3] }, card = { shortcut: d[10][0], why: d[10][1], rule: d[10][2] };
      return { id: "s" + i, name: d[0], stage: 5, share, goal: d[1], pred: d[5], guess: d[6], top1: FN[topClue(vers[0].m.w)][1], comp1: comp(d[2]), n1: d[2].length, keys1: d[2], found1: vers[0].found, fa1: vers[0].fa, met1: vers[0].met, vers: vers.map((v) => ({ v: v.v, n: v.n, found: v.found, fa: v.fa, met: v.met, diff: v.diff })), chosen: ch.v, keysC: ch.keys, chosenRes: ch.found + " of 5 lynx · " + ch.fa + " false alarm" + (ch.fa === 1 ? "" : "s"), cutoff: d[4], flagged: fl.length, found: fl.filter((x) => x[0].cls === 3).length, fa: fl.filter((x) => x[0].cls === 2).length, missed: pr.filter((x) => x[1] < c && x[0].cls === 3).length, kitten: probOf(ch.m, JUL_KITS) >= c, audit, card };
    });
    return SAMPLE;
  }


  const PRED = { same: "Just as well", bitworse: "A little worse", worse: "Much worse" };
  const CP = {
    1: { done: "Field Kit 0.1 is trained", next: "Test it on new photos",
      notes: () => { const c = comp(G.cur); return [["Your goal", goalTxt()], ["Training photos", (c.sl + c.ul) + " lynx, " + (c.sb + c.ub) + " bobcats"], ["Labels that matched Dr. Okafor", G.labRight + " of " + G.labTotal], ["Right on its own training photos", G.trainRight + " of " + G.train.length], ["Leans hardest on", FN[topClue(G.m1.w)][1]], ["You predicted it would lean on", G.featGuess != null ? FN[G.featGuess][1] : "?"]]; },
      task: "Next, Field Kit sorts thirteen July photos it has never seen. How does your team think it will do?", opts: [["same", "Just as well as on its training photos."], ["bitworse", "A little worse."], ["worse", "Much worse."]] },
    2: { done: "The July test", next: "Look inside and improve", nextNote: "Next class",
      notes: () => [["Your goal", goalTxt()], ["Grown lynx found", G.try1.found + " of 5"], ["Bobcats called lynx", G.try1.fa + " of 7"], ["Goal met?", G.try1.met ? "Yes" : "No"], ["Our guess", G.guess ? "“" + G.guess + "”" : "?"]],
      task: "Talk it over: how did the photos you chose shape what Field Kit learned? Be ready to compare with a team that got a different result." },
    3: { done: "Your best version", next: "Choose the line",
      notes: () => { const c = comp(G.chosen.keys); return [["Versions trained", String(G.vers.length)], ["Version you chose", "v" + G.chosen.v + ": " + G.chosen.found + " of 5 lynx, " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s")], ["Its training photos", c.sl + " snowy lynx, " + c.ul + " other lynx, " + c.sb + " snowy bobcats, " + c.ub + " other bobcats"], ["Counts most now", G.m2.w.map((v, j) => [Math.abs(v), j]).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => FN[x[1]][1]).join(", ")]]; },
      task: "Talk it over: which change made the biggest difference, and why do you think it did?" },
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
      if (!sent || (inClass() && CL.open >= n + 1)) { d.innerHTML = ""; return; }
      if (inClass()) {
        d.innerHTML = CL.show === n ? '<div class="cpb"><div class="eyebrow">Class board · shared by your teacher</div><ol class="cpbq">' + S.qs.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ol>" + BOARD.render(n, CL.teams || [], { me: CL.team, spot: CL.spot }) + "</div>" : '<div class="cwait"><b>Your card is on the class board.</b> When the class is ready, your teacher leads the discussion and calls on each team’s presenter. Think about these:<ol class="cpbq">' + S.qs.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ol></div>";
      } else {
        const me = Object.assign(teamDoc(n), { id: "me", stage: n });
        const all = sampleTeams().concat([me]), other = sampleTeams().filter((t) => n === 2 ? t.met1 !== me.met1 : true)[0];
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
      '<label>The shortcut we found<textarea id="cS" maxlength="160" placeholder="Our first Field Kit learned that …">' + esc(G.card.shortcut) + "</textarea></label>" +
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
        say("sam", "Field Kit 0.3 is getting a name. \"Granola.\" No one can stop me."),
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
    openPage('<div class="eyebrow">Activity complete</div><h2>Lynx are raising kittens on the ridge</h2><div class="season">Silver Pine · summer</div><ul style="margin:0;padding-left:20px;line-height:1.7"><li>Your goal: ' + esc(goalTxt()) + ".</li><li>You chose " + G.vers[0].n + " training photos (" + (c1.sl + c1.ul) + " lynx, " + (c1.sb + c1.ub) + " bobcats). Field Kit 0.1 leaned on " + FN[topClue(G.m1.w)][1].toLowerCase() + " and found " + G.try1.found + " of 5 lynx in July.</li><li>You trained " + G.vers.length + " versions and chose v" + G.chosen.v + ": " + G.chosen.found + " of 5 lynx, " + G.chosen.fa + " false alarm" + (G.chosen.fa === 1 ? "" : "s") + ".</li><li>Cut-off " + Math.round(G.thr * 100) + "%: " + G.found + " lynx, " + G.fa + " false alarm" + (G.fa === 1 ? "" : "s") + " in July" + (G.summer != null ? ", and " + G.summer + " of the 350 summer photos sent to Dr. Okafor" : "") + ".</li><li>" + G.words.size + " new words in your notebook.</li></ul><div class=\"acts\"><button class=\"btn primary\" id=\"endCard\" type=\"button\">Our Field Kit card</button><button class=\"btn\" id=\"endNb\" type=\"button\">Open my notebook</button><button class=\"btn\" id=\"endToc\" type=\"button\">Back to the start</button></div>",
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
    return G.m1 ? { labRight: G.labRight, labTotal: G.labTotal, n1: G.vers[0] ? G.vers[0].n : 0, comp1: G.vers[0] ? comp(G.vers[0].keys) : null, found1: G.try1 ? G.try1.found : 0, goal: goalTxt(), versions: G.vers.length, chosen: G.chosen ? G.chosen.v : null, found2: G.chosen ? G.chosen.found : null, top1: FN[topClue(G.m1.w)][1], cutoff: Math.round((G.thr || 0.5) * 100), flagged: G.flags || 0, found: G.found || 0, fa: G.fa || 0, kitten: !!G.kitten } : {};
  }
  async function askOkafor(entry, el, btn) {
    btn.disabled = true; el.hidden = false; el.textContent = "Dr. Okafor is reading…";
    const sample = await sampleP;
    if (sample) {
      const f = entry.facts || {};
      const prompt = "You are Dr. Ada Okafor, a warm, plain-spoken wildlife biologist in a children's learning game about machine learning. A team of middle school students (" + entry.name + ") just finished an activity where they built Field Kit, a program that learns to tell Canada lynx from bobcats in trail-camera photos.\n\nWhat happened in their game: the team set a goal for Field Kit (" + f.goal + "), then chose and labeled " + f.n1 + " photos from the park's archive (" + f.labRight + " of " + f.labTotal + " labels matched the biologist). Their training photos had " + (f.comp1 ? f.comp1.sl + " lynx in snow, " + f.comp1.ul + " lynx without snow, " + f.comp1.sb + " bobcats in snow and " + f.comp1.ub + " bobcats without snow" : "a mix of photos") + ". Field Kit 0.1 leaned hardest on \"" + f.top1 + "\" and found " + f.found1 + " of 5 grown lynx in 13 new July photos. (The park's archive is mostly winter lynx photos, so many teams' first Field Kit learns the shortcut \"snow means lynx.\") They trained " + f.versions + " versions in all by changing the training photos and chose v" + f.chosen + ", which found " + f.found2 + " of 5 grown lynx. They chose a " + f.cutoff + "% confidence cut-off; " + f.flagged + " photos went to the biologist, " + f.found + " were lynx and " + f.fa + " were false alarms. Two lynx kittens were found" + (f.kitten ? " among the flagged photos." : " only because the biologist checked photos just under the cut-off.") + "\n\nThe team's journal:\nQ1: " + JQ[0] + "\nA1: " + (entry.answers[0] || "(left blank)") + "\nQ2: " + JQ[1] + "\nA2: " + (entry.answers[1] || "(left blank)") + "\nQ3: " + JQ[2] + "\nA3: " + (entry.answers[2] || "(left blank)") + "\n\nWrite a short handwritten note in the margin of their journal, as Dr. Okafor. 3 to 5 sentences, under 90 words, at a 6th-grade reading level. Speak to the team by their names once. Point to one specific thing they wrote that shows good thinking. If an answer shows a misunderstanding (for example, that the program understands or sees animals the way people do, or that a perfect training score means it works), gently correct it using the facts above. End with one curious question that makes them think further. No grades, no lists, no markdown, no emojis. Sign it \"— A.O.\"";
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
    if (/same|already|seen|studied|new|never|memor|only those|those ten|training/.test(a1)) out.push("yes: ten out of ten only means Field Kit learned its own ten photos. New photos are the real test.");
    else if (a1) out.push("here's the trick: Field Kit was graded on the same ten photos it studied. That's why the July photos were the real test.");
    if (/snow|background|ground|white|winter|grass|green/.test(a2)) out.push("You spotted the shortcut. It learned snow, not lynx, and new kinds of photos broke the pattern.");
    else if (a2) out.push("Remember the snowy bobcats? Field Kit learned snow, not lynx, until you gave it photos that broke the pattern.");
    if (/wrong|mistake|miss|sure|check|trust|kitten|alarm|proof|evidence/.test(a3)) out.push("And yes, it still makes mistakes, and the kittens were almost one of them.");
    else if (a3) out.push("Field Kit doesn't know what a lynx is. It only knows which numbers usually go with one. That's why a person checks.");
    out.push("My question for you: what else in our photos could turn into a shortcut? — A.O.");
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
    profile = Object.assign({}, profile, { name: "Maya & Theo" });
    G.goal = { find: 4, fa: 1 }; G.sel = k1.map((k) => [k, ALLP[k].cls]); G.cur = k1.slice(); G.train = k1.map(y);
    G.labRight = 9; G.labTotal = 10; G.featGuess = Math.max(0, FN.findIndex((f) => /tuft/i.test(f[1]))); G.pred = "same";
    const mkv = (ks, diff) => { const m = fitModel(ks.map(y), 800), e = evalModel(m); return { v: "0." + (G.vers.length + 1), keys: ks.slice(), m, n: ks.length, found: e.found, fa: e.fa, met: e.met, diff }; };
    G.vers = [mkv(k1, "First version")]; G.m1 = G.vers[0].m; G.trainRight = G.m1.snaps[G.m1.snaps.length - 1].right;
    const e1 = evalModel(G.m1), pr = JULY.map((p) => probOf(G.m1, p));
    G.try1 = { found: e1.found, fa: e1.fa, met: e1.met, calls: pr.filter((x) => x >= 0.5).length, camBob: Math.min(99, Math.round((1 - probOf(G.m1, JUL_CAM)) * 100)), camMiss: probOf(G.m1, JUL_CAM) < 0.5 };
    G.guess = "We think it only learned what lynx look like in winter.";
    G.share = { 1: { text: "clearest lynx we could find, all winter" }, 2: { text: "It thinks white snow means lynx." } };
    if (stage === "why") return;
    const tk = ["bob_snowwalk", "bob_gray", "lynx_road", "lynx_face"], tr = tk.map((k) => (probOf(G.m1, ALLP[k]) >= 0.5) === isLynx(ALLP[k])).filter(Boolean).length;
    G.audit = { hyp: "snow", keys: tk, right: tr, total: tk.length, support: "yes", text: "We tested two winter bobcats and two summer lynx. Field Kit got " + (tk.length - tr) + " of " + tk.length + " wrong. So it learned snow, not lynx." };
    G.share[3] = { text: "added summer lynx, then snowy bobcats. v0.3 found all 5" };
    const k2 = k1.concat(["lynx_road", "lynx_face"]), k3 = k2.concat(["bob_face", "bob_gray"]);
    G.vers.push(mkv(k2, "+ 2 lynx without snow")); G.vers.push(mkv(k3, "+ 2 snowy bobcats")); G.cur = k3.slice();
    G.chosen = G.vers[2]; G.m2 = G.chosen.m; G.fix = { found: G.chosen.found, fa: G.chosen.fa, v: G.chosen.v, n: G.chosen.n };
    G.thr = 0.5; G.ranked = JULY.map((p) => ({ p, pr: probOf(G.m2, p) })).sort((a, b) => b.pr - a.pr);
    const fl = G.ranked.filter((r) => r.pr >= G.thr);
    G.flags = fl.length; G.found = fl.filter((r) => isLynx(r.p)).length; G.fa = fl.length - G.found; G.missed = G.ranked.filter((r) => r.pr < G.thr && isLynx(r.p)).length; G.kitten = fl.some((r) => r.p.key === "lynx_kits");
    G.share[4] = { text: "50%, missing a lynx is worse" };
    G.card = { shortcut: "It learned that snow means lynx, because all our lynx photos were from winter.", why: "it found all 5 lynx. Missing a lynx is worse than giving Dr. Okafor extra photos.", rule: "Field Kit should never file a photo away when it is close to the line, because the kittens almost got missed." };
    G.stage = 4;
  }
  function presenter() {
    const P = document.createElement("div"); P.id = "presenter";
    const J = [["Label photos", () => { demoFill("why"); openKit("data", () => {}); }], ["Train", () => { demoFill("why"); openKit("train", () => {}); }], ["Test on July", () => { demoFill("why"); openKit("try", () => {}); }],
      ["Discussion 2", () => { demoFill("why"); classStage(2, () => {}); }], ["Audit", () => { demoFill("why"); openKit("why", () => {}); }], ["Improve", () => { demoFill(); G.cur = G.vers[G.vers.length - 1].keys.slice(); openKit("fix", () => {}); }],
      ["Cut-off", () => { demoFill(); openKit("use", () => {}); }], ["Field Kit card", () => { demoFill(); openCard(() => {}); }], ["Teacher view", () => { if (window.TEACH && CL.db) window.TEACH.open(CL.db, () => {}); }]];
    P.innerHTML = '<button type="button" class="pt" aria-expanded="true">Presenter</button><div class="pj">' + J.map((j, i) => '<button type="button" data-i="' + i + '">' + esc(j[0]) + "</button>").join("") + "</div>";
    document.body.appendChild(P);
    P.querySelector(".pt").addEventListener("click", () => { P.classList.toggle("shut"); });
    P.querySelectorAll(".pj button").forEach((b) => b.addEventListener("click", () => { const tv = document.getElementById("teach"); if (tv) tv.hidden = true; ["kit", "classov", "cardov", "guessov", "journal", "corkov"].forEach((id) => { const e = $(id); if (e) e.hidden = true; }); CL.onOpen = CL.onBoard = null; J[+b.dataset.i][1](); }));
  }

  /* ---------------- boot ---------------- */
  window.__sp = { G: () => G, W, run, openKit, go, setQuest, JULY, ARCHIVE, ALLP, sampleTeams, demoFill, openCard, classStage, eyesUp };
  window.SP_PHOTO = (k) => ALLP[k] || null;
  titleScreen();
  if (window.SP_PREVIEW || /[?&]demo=1/.test(location.search) || location.hash === "#demo") presenter();
})();
