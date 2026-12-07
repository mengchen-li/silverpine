/* The class board: every team's work in one view. The teacher projects it; it also appears on
   each team's screen during class discussions. STEPS are the lesson's whole-class moments. */
(function () {
  "use strict";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var PRED = [["same", "Just as well"], ["bitworse", "A little worse"], ["worse", "Much worse"]];
  var STEPS = [
    { t: "Opening · 5 min", h: "How can a computer learn?", gate: 1, open: "Open Part 1",
      qs: ["Think of an app or device that seems to learn. What examples might it have learned from?", "If you wanted a computer to tell these two cats apart, what would you give it?"],
      idea: "Today nobody writes rules for the computer. Each team will teach it with examples, and then find out what it really learned.",
      notes: "Show the two photos (A is a lynx, B a bobcat) and take a few answers. Don't explain machine learning yet. Put the class code on the board so teams can join. Then open Part 1: teams set a goal, choose up to ten folders (about 300 photos) from the park archive, which Dr. Okafor has already sorted, and train Field Kit (about 12 minutes). Walk around and answer raised hands." },
    { t: "Class discussion 1 · 5 min", h: "What did you teach Field Kit?", gate: 2, open: "Open Part 2",
      share: "Which photos did you choose, and why those?", kw: "e.g. clear photos, mostly winter, lots of bobcats…",
      qs: ["Each team’s presenter: which photos did your team choose, and why those?", "Field Kit got its own training photos right. Does that mean it works?", "How will it do on sixteen July photos it has never seen?"],
      idea: "A machine learning model learns its rules from training data, and people choose that data. Doing well on its own training photos doesn’t prove it works.",
      notes: "Ask each team to choose a presenter, then call on three or four of them. Point out on the table that teams chose very different photos. Take the prediction poll before you show the chart, and ask for reasons. Don't say who is right. Then open Part 2: teams test Field Kit on new July photos and write a guess about what it learned (about 5 minutes)." },
    { t: "Class discussion 2 · 5 min", h: "Why did teams get different results?", gate: 3, open: "Open Part 3",
      share: "What do you think Field Kit actually learned?", kw: "e.g. snow, background, ear tufts…",
      qs: ["How did the results on the new photos differ between teams?", "Look at two teams with different results. How were their training photos different?", "What do you think each Field Kit actually learned?"],
      idea: "A model can learn a pattern that fits its training photos but is not what people meant. Testing it on new photos shows what it really learned.",
      notes: "This is the key comparison. Star two teams with different results: their training photos appear side by side. Ask the class to find the difference (usually how many lynx were in snow). Read some guesses aloud without confirming them. Then open Part 3: teams audit Field Kit in five steps, then go back to the archive and train new versions (about 10 minutes). If time is short, one hypothesis and one new version are enough." },
    { t: "Class discussion 3 · 5 min", h: "What changed Field Kit?", gate: 4, open: "Open Part 4",
      share: "What did you change, and what happened?", kw: "e.g. added summer lynx, v0.2 found 3, more false alarms…",
      qs: ["Presenters: what did your audit test, and what did it show?", "What did your team change, and what happened?", "Did any change make Field Kit worse? Why might that be?", "Where else could a computer learn the wrong pattern, like “snow means lynx”?"],
      idea: "Changing the training data changes what the model learns. Training data that covers the situations the model will really meet helps it learn the pattern people meant.",
      notes: "Ask two or three teams to walk through their version history. Ask how the choice of training photos shaped what Field Kit learned. If students need a start on the last question, offer an imagined case, such as a program that learned “dog” from photos mostly taken in parks. Then open Part 4: teams choose a cut-off and check Field Kit's picks (about 5 minutes)." },
    { t: "Class discussion 4 · closing, 8 min", h: "How should people use Field Kit?", gate: 5, open: "Wrap up",
      share: "Where did you put the line, and why?", kw: "e.g. 40%, missing a lynx is worse, Dr. Okafor’s time…",
      qs: ["What cut-off did your team choose? Which teams found the kittens?", "Which mistake costs more here: a false alarm or a missed lynx?", "Should Field Kit ever make the final call by itself?", "What do you know now about how AI learns that you didn’t know before?"],
      idea: "A model gives a score, not an answer. People decide how to use it, and every choice trades one kind of mistake for another.",
      notes: "Connect each team's cut-off to whether they caught the kittens. There is no single right number; push for reasons tied to the story. Close by naming the three ideas from today: a model learns patterns from the data people choose, and these may not be the patterns people meant; a high score on training data does not show how a model will do on new data; people decide how far to rely on a model. Then press Wrap up: every team sees the takeaway and makes its Field Kit card (about 3 minutes), which you can read under Field Kit cards." }
  ];

  /* What the teacher does while teams work on each part. Indexed by part number (1–4). */
  var WORK = {
    1: { min: 12, where: "Walk the room. Start with any raised hand, then visit every team once before anyone reaches the discussion screen.",
      look: ["Every teammate chooses at least two folders and says why out loud.", "Teams that pick only the clearest lynx photos. Don't correct them: this is the mistake the lesson is built on.", "Teams that use the season filter or count how many lynx folders have snow. Ask what they noticed.", "Teams that fill all ten slots without a reason. Ask which folder they would drop and why."],
      ask: ["Why did you choose these photos and not others?", "Before you train: from these photos alone, how would you describe a lynx? A bobcat?"] },
    2: { min: 5, where: "Stand where you can see most screens. This part is short; your job is to read guesses and pick the two teams to star.",
      look: ["Teams whose Field Kit missed lynx on new photos. Ask them to write a guess even if they're unsure.", "Two teams with different results and different training photos. Those are your starred pair for the next discussion."],
      ask: ["What do you think Field Kit actually learned from your photos?", "Is that a mark on the cat, or something about the photo?"] },
    3: { min: 10, where: "Sit with one team at a time for two or three minutes. Visit flagged teams first.",
      look: ["Hypotheses that are sentences someone could test.", "Teams that only choose test folders that will confirm their guess. Ask which folders could show whether their guess is right.", "Teams retraining over and over without saying what they changed."],
      ask: ["Which test folders could show whether your hypothesis is right?", "What did you change in v0.2, and what do you expect to happen?", "Did any change make Field Kit worse? Why might that be?"] },
    4: { min: 5, where: "Listen in on how teams agree on one number. You are listening for reasons, not numbers.",
      look: ["Each teammate picks a number alone before the team agrees.", "Reasons that name a cost: Dr. Okafor's time, or a lynx family nobody sees.", "Teams that chose a very high or very low line. Ask them to defend it in the discussion."],
      ask: ["Who on your team wanted a different number? Why?", "Which mistake costs Silver Pine more here?"] }
  };
  var HYPN = { snow: "snow means lynx", place: "it looks at the background", cat: "it learned the cat's field marks" };
  function snowyShare(t) { var c = t.comp1; if (!c) return 0; var l = c.sl + c.ul; return l ? c.sl / l : 0; }
  // Which teams the teacher should walk to now, and why.
  function visits(n, teams) {
    var out = [];
    teams.forEach(function (t) {
      var r = [];
      if (t.help) r.push("asked for help");
      var st = t.stage || 0;
      if (n === 1 && st < 1) r.push("still building");
      if (n === 1 && st >= 1 && snowyShare(t) === 1) r.push("every lynx is in snow. Don't tell them; ask what their lynx photos share");
      if (n === 2 && st >= 2 && t.met1 === false) r.push("missed their goal on new photos. Ask for their guess");
      if (n === 3 && st >= 2 && st < 3) r.push("still auditing and improving");
      if (n === 3 && t.audit && t.audit.support === "no") r.push("their test didn't support their hypothesis. Ask what they'll try next");
      if (n === 3 && (t.vers || []).length >= 5) r.push((t.vers || []).length + " versions. Ask what each change was for");
      if (n === 4 && t.cutoff != null && (t.cutoff <= 25 || t.cutoff >= 75)) r.push("chose " + t.cutoff + "%. Ask them to defend it");
      if (n === 4 && t.kitten === false) r.push("missed the kittens");
      if (r.length) out.push([t, r]);
    });
    return out;
  }
  // A suggested pair to star in discussion 2: met the goal vs didn't, with the most different snow share.
  function pair(teams) {
    var met = teams.filter(function (t) { return (t.stage || 0) >= 2 && t.met1; }), not = teams.filter(function (t) { return (t.stage || 0) >= 2 && t.met1 === false; });
    if (!met.length || !not.length) return null;
    met.sort(function (a, b) { return snowyShare(a) - snowyShare(b); }); not.sort(function (a, b) { return snowyShare(b) - snowyShare(a); });
    return [met[0], not[0]];
  }

  /* The Field Kit card: the thing each team makes. A model card a 7th grader can write. */
  function tally(keys) {
    var c = { sl: 0, ul: 0, sb: 0, ub: 0 };
    (keys || []).forEach(function (k) { var p = window.SP_PHOTO && window.SP_PHOTO(k); if (!p) return; var sn = window.PH.feat(k)[0] > 0.3; var w = window.SP_BURST ? window.SP_BURST(k) : 1; if (p.cls === 3) c[sn ? "sl" : "ul"] += w; else c[sn ? "sb" : "ub"] += w; });
    return c;
  }
  // Background of the training photos for each cat: things about where and when a photo was taken, not about the cat.
  function bgTally(keys) {
    var c = { l: [0, 0, 0, 0], b: [0, 0, 0, 0] };
    (keys || []).forEach(function (k) { var p = window.SP_PHOTO && window.SP_PHOTO(k); if (!p) return; var f = window.PH.feat(k), w = window.SP_BURST ? window.SP_BURST(k) : 1, r = c[p.cls === 3 ? "l" : "b"]; r[0] += w; if (f[0] > 0.3) r[1] += w; if (f[1] > 0.3) r[2] += w; if (f[2] > 0.5) r[3] += w; });
    return c;
  }
  function bgTable(keys, cls) {
    var c = bgTally(keys), row = function (n, r) { return "<tr><th>" + n + "</th><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td><td>" + r[3] + "</td></tr>"; };
    return '<table class="' + (cls || "fkt") + '"><tr><th></th><th>all</th><th>snow</th><th>green plants</th><th>night</th></tr>' + row("Lynx", c.l) + row("Bobcat", c.b) + "</table>";
  }
  // Seasons of the training photos for each cat. Used on the card of a team that never ran into snow.
  function seasonTable(keys) {
    var S = ["winter", "spring", "summer", "fall"], c = { l: [0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0] };
    (keys || []).forEach(function (k) { var p = window.SP_PHOTO && window.SP_PHOTO(k); if (!p || !p.stamp) return; var m = +p.stamp.slice(5, 7), i = m === 12 || m <= 2 ? 0 : m <= 5 ? 1 : m <= 8 ? 2 : 3, w = window.SP_BURST ? window.SP_BURST(k) : 1, r = c[p.cls === 3 ? "l" : "b"]; r[0] += w; r[i + 1] += w; });
    var row = function (n, r) { return "<tr><th>" + n + "</th>" + r.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr>"; };
    return '<table class="fkt"><tr><th></th><th>all</th>' + S.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>" + row("Lynx", c.l) + row("Bobcat", c.b) + "</table>";
  }
  function cardHTML(t, o) {
    o = o || {};
    var c = t.keysC ? tally(t.keysC) : (t.comp1 || { sl: 0, ul: 0, sb: 0, ub: 0 }), k = t.card || {}, a = t.audit, vs = t.vers || [];
    var blank = function (s, ph) { return s ? esc(s) : '<span class="fkph">' + esc(ph) + "</span>"; };
    return '<article class="fkcard' + (o.small ? " small" : "") + '"><header><div><div class="fkk">Field Kit card · Silver Pine wildlife program</div><h3>' + esc(t.name || "Our team") + '</h3></div><div class="fkstamp">v' + esc(t.chosen || "0.1") + "<small>in use</small></div></header>" +
      '<div class="fkjob"><b>Job:</b> tell lynx from bobcat in photos of wild cats. Photos with no wild cat are set aside first. A person checks every photo it flags.</div>' +
      '<div class="fkgrid"><section><h4>1 · Our goal</h4><p>' + (t.goal ? "Find at least " + t.goal.find + " of 5 lynx, at most " + t.goal.fa + " false alarm" + (t.goal.fa === 1 ? "" : "s") : "?") + "</p></section>" +
      '<section><h4>2 · What it learned from (photos)</h4>' + (t.trap === false ? seasonTable(t.keysC || t.keys1 || []) : bgTable(t.keysC || t.keys1 || [])) + "</section>" +
      '<section><h4>3 · Our audit</h4><p>' + blank(a && a.text, "Write what you tested and what happened.") + (a && a.total ? ' <span class="fkn">(' + a.right + " of " + a.total + " test photos right)</span>" : "") + "</p></section>" +
      '<section><h4>4 · What we found it learned</h4><p>' + blank(k.shortcut, "What did your tests show Field Kit learned?") + "</p></section>" +
      '<section class="wide"><h4>5 · Versions</h4><div class="fkv">' + (vs.length ? vs.map(function (v) { return '<span class="' + (String(v.v) === String(t.chosen) ? "on" : "") + '"><b>v' + esc(v.v) + "</b> " + v.found + "/5 lynx · " + v.fa + " false alarm" + (v.fa === 1 ? "" : "s") + "</span>"; }).join("<i>→</i>") : "?") + '</div><p><b>We use v' + esc(t.chosen || "?") + " because</b> " + blank(k.why, "…") + "</p></section>" +
      '<section><h4>6 · How people use it</h4><p>Cut-off <b>' + (t.cutoff != null ? t.cutoff + "%" : "?") + "</b>: " + (t.cutoff != null ? (t.found || 0) + " lynx, " + (t.fa || 0) + " false alarm" + (t.fa === 1 ? "" : "s") + ", kittens " + (t.kitten ? "found" : "missed") + (t.summer != null ? ". Summer: " + t.summer + " of 350 photos to Dr. Okafor" : "") : "") + "</p></section>" +
      '<section><h4>7 · Our rule for people</h4><p>' + blank(k.rule, "Field Kit should never … because …") + "</p></section></div></article>";
  }

  function at(teams, n) { return teams.filter(function (t) { return (t.stage || 0) >= n; }); }
  function bars(rows, total) {
    var max = Math.max(1, total);
    return '<div class="tvbars">' + rows.map(function (r) { return '<div class="tvbar"><span>' + esc(r[0]) + '</span><span class="tr"><i style="width:' + (r[1] / max * 100).toFixed(1) + '%"></i></span><b>' + r[1] + "</b></div>"; }).join("") + "</div>";
  }
  function table(head, rows, o) {
    if (!rows.length) return "";
    return '<div class="tvtw"><table class="tvt"><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr>" + rows.map(function (r) {
      var t = r[0], me = o.me && t.id === o.me;
      return '<tr class="' + (me ? "me" : "") + '">' + r.slice(1).map(function (c, i) { return "<td>" + esc(c) + (i === 0 && me ? ' <span class="youtag">your team</span>' : "") + "</td>"; }).join("") + "</tr>";
    }).join("") + "</table></div>";
  }
  function strip(keys) {
    if (!keys || !window.SP_PHOTO) return "";
    return '<div class="bstrip">' + keys.map(function (k) { var p = window.SP_PHOTO(k); if (!p) return ""; return '<div class="sth' + (window.PH.feat(k)[0] > 0.3 ? " snowy" : "") + '"><span class="bl ' + (p.cls === 3 ? "l" : "b") + '">' + (p.cls === 3 ? "Lynx" : "Bobcat") + "</span>" + window.PH.html(p, { noStamp: true }) + "</div>"; }).join("") + "</div>";
  }
  function fact(t, n) {
    if (n === 1) return t.comp1 ? t.n1 + " photos: " + (t.comp1.sl + t.comp1.ul) + " lynx (" + t.comp1.sl + " in snow), " + (t.comp1.sb + t.comp1.ub) + " bobcats (" + t.comp1.sb + " in snow)" : "";
    if (n === 2) return t.found1 == null ? "" : "New photos: " + t.found1 + " of 5 lynx found, " + t.fa1 + " false alarm" + (t.fa1 === 1 ? "" : "s") + " · goal " + (t.met1 ? "met" : "not met");
    if (n === 3) return t.chosen ? (t.vers || []).length + " versions · using v" + t.chosen + ": " + (t.chosenRes || "") : "";
    if (n === 4) return t.cutoff == null ? "" : "Cut-off " + t.cutoff + "% · " + t.found + " lynx, " + t.fa + " false alarm" + (t.fa === 1 ? "" : "s") + " · kittens " + (t.kitten ? "found" : "missed");
    return "";
  }
  // Each team's share card: who speaks, what they say, and the numbers behind it.
  function cards(list, n, o) {
    var withShare = list.filter(function (t) { return t.share && t.share[n]; });
    if (!withShare.length) return '<p class="tvwait">Share cards appear here as teams send them.</p>';
    var spot = o.spot || [];
    var one = function (t) {
      var s = t.share[n], on = spot.indexOf(t.id) >= 0, me = o.me && t.id === o.me;
      return '<div class="scard' + (on ? " on" : "") + (me ? " me" : "") + '">' + (o.teacher ? '<button type="button" class="spotb" data-spot="' + esc(t.id) + '" aria-pressed="' + on + '" title="Put this team on everyone’s screen">' + (on ? "★" : "☆") + "</button>" : "") + "<h5>" + esc(t.name) + (me ? ' <span class="youtag">your team</span>' : "") + "</h5><p>" + esc(s.text || "") + '</p><div class="fact">' + esc(fact(t, n)) + "</div></div>";
    };
    var top = spot.map(function (id) { return withShare.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
    return (top.length ? '<div class="bspot">' + top.map(function (t) { return '<div class="bsp">' + one(t) + (n === 1 || n === 2 ? strip(t.keys1) : n === 3 ? strip(t.keysC) : "") + "</div>"; }).join("") + (n <= 3 ? '<p class="bkey">Blue outline = snow in the photo.</p>' : "") + "</div>" : "") +
      '<div class="scards">' + withShare.filter(function (t) { return top.indexOf(t) < 0; }).map(one).join("") + "</div>";
  }
  var cp = function (c) { return c ? c.sl + " / " + c.ul + " / " + c.sb + " / " + c.ub : "?"; };
  var KEY = '<p class="tvwait" style="font-size:13px">* photos of lynx in snow / other lynx / bobcats in snow / other bobcats</p>';
  function data(n, here, o) {
    if (n === 1) return '<h4>How will Field Kit do on new photos?</h4>' + bars(PRED.map(function (p) { return [p[1], here.filter(function (t) { return t.pred === p[0]; }).length]; }), here.length) + '<h4>Training photos each team chose</h4>' + table(["Team", "Photos", "Training photos*", "Right on training photos"], here.map(function (t) { return [t, t.name, t.n1, cp(t.comp1), t.tr1 != null ? t.tr1 + " of " + t.n1 : "–"]; }), o) + KEY;
    if (n === 2) return '<h4>The test on new photos</h4>' + table(["Team", "Goal (lynx / false alarms)", "Training photos*", "Lynx found", "False alarms", "Goal met"], here.map(function (t) { return [t, t.name, t.goal ? t.goal.find + " / " + t.goal.fa : "?", cp(t.comp1), t.found1 + " of 5", t.fa1 + " of 10", t.met1 ? "Yes" : "No"]; }), o) + KEY;
    if (n === 3) return '<h4>Each team’s versions</h4>' + table(["Team", "Versions", "Using"], here.map(function (t) { return [t, t.name, (t.vers || []).map(function (v) { return "v" + v.v + ": " + v.found + "/5, " + v.fa + " FA" + (v.met ? " ✓" : ""); }).join("  →  "), t.chosen ? "v" + t.chosen : "?"]; }), o);
    var dots = here.filter(function (t) { return t.cutoff != null; });
    return '<h4>Each team’s cut-off</h4><div class="tvline"><div class="ax"><span>0%</span><span>50%</span><span>100%</span></div><div class="tk">' + dots.map(function (t, i) { return '<span class="dot' + (o.me && t.id === o.me ? " me" : "") + '" style="left:' + t.cutoff + "%;bottom:" + (4 + (i % 4) * 26) + 'px" title="' + esc(t.name) + '">' + esc(t.cutoff) + "</span>"; }).join("") + "</div></div>" + table(["Team", "Cut-off", "Lynx found", "False alarms", "Lynx below the line", "Kittens"], dots.map(function (t) { return [t, t.name, t.cutoff + "%", t.found, t.fa, t.missed, t.kitten ? "Found" : "Missed"]; }), o);
  }
  function render(n, teams, o) {
    o = o || {};
    if (n === 0) {
      var L = window.PH.gdata("lynx"), B = window.PH.gdata("bobcat");
      return '<div class="tvpair"><figure><img src="' + L.f + '" alt="Cat A"><figcaption>A</figcaption></figure><figure><img src="' + B.f + '" alt="Cat B"><figcaption>B</figcaption></figure></div>';
    }
    var here = at(teams, n);
    if (!here.length) return '<p class="tvwait">Nothing yet. Teams appear here as they finish Part ' + n + ".</p>";
    return '<h4>Share cards</h4>' + cards(here, n, o) + data(n, here, o);
  }
  window.BOARD = { bgTable: bgTable, STEPS: STEPS, render: render, esc: esc, WORK: WORK, visits: visits, pair: pair, cardHTML: cardHTML, HYPN: HYPN };
})();
