(function (root) {
  "use strict";

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { var u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  var CLASSES = ["Empty", "Deer", "Bobcat", "Lynx"];
  /* The clues Field Kit v0.3 measures on every photo. */
  var CLUES = [
    { key: "legs", name: "Leg length", lo: "short", hi: "long" },
    { key: "paws", name: "Paw size", lo: "small", hi: "huge" },
    { key: "tufts", name: "Ear tufts", lo: "none", hi: "long" },
    { key: "spots", name: "Spots", lo: "none", hi: "bold" },
    { key: "coat", name: "Coat color", lo: "grey", hi: "tawny" },
    { key: "size", name: "Body size", lo: "small", hi: "big" },
    { key: "night", name: "Taken at night", lo: "day", hi: "night" }
  ];

  /* Appearance of each animal (mean, spread) in daylight, and how often each is caught at night.
     Lynx: long legs, huge paws, long black tufts, faint spots, grey coat, mostly nocturnal.
     Bobcat: shorter legs, small paws, short tufts, bold spots, tawny coat. */
  var SPEC = {
    0: { legs: [0.08, 0.06], paws: [0.06, 0.05], tufts: [0.06, 0.05], spots: [0.12, 0.08], coat: [0.5, 0.18], size: [0.05, 0.04], night: 0.45 },
    1: { legs: [0.9, 0.05], paws: [0.12, 0.05], tufts: [0.03, 0.03], spots: [0.1, 0.06], coat: [0.84, 0.06], size: [0.88, 0.06], night: 0.3 },
    2: { legs: [0.5, 0.08], paws: [0.38, 0.09], tufts: [0.34, 0.1], spots: [0.78, 0.09], coat: [0.76, 0.08], size: [0.43, 0.07], night: 0.55 },
    3: { legs: [0.71, 0.08], paws: [0.74, 0.09], tufts: [0.76, 0.1], spots: [0.2, 0.08], coat: [0.26, 0.08], size: [0.47, 0.07], night: 0.88 }
  };

  var CAMS = {
    "SP-07": { place: "Fern Hollow" },
    "SP-12": { place: "Route 9 culvert" },
    "SP-21": { place: "Pika Rocks" }
  };

  function makePhoto(r, cls, o) {
    o = o || {};
    var s = SPEC[cls];
    var night = o.night != null ? !!o.night : r() < (o.nightRate != null ? o.nightRate : s.night);
    var look = {};
    ["legs", "paws", "tufts", "spots", "coat", "size"].forEach(function (k) { look[k] = clamp(s[k][0] + gauss(r) * s[k][1]); });
    if (o.look) for (var k in o.look) look[k] = o.look[k];
    var partial = cls > 0 && (o.partial != null ? o.partial : r() < 0.2);
    var hidden = partial ? ["legs", "paws", "tufts"][Math.floor(r() * 3)] : null;
    /* What the measuring step reads off the photo. */
    var m = {};
    for (k in look) m[k] = look[k];
    if (night) {
      m.spots = clamp(0.5 + gauss(r) * 0.13);
      m.coat = clamp(0.5 + gauss(r) * 0.1);
      m.tufts = clamp(0.5 + (look.tufts - 0.5) * 0.4 + gauss(r) * 0.13);
      m.paws = clamp(0.5 + (look.paws - 0.5) * 0.45 + gauss(r) * 0.12);
      m.legs = clamp(look.legs + gauss(r) * 0.12);
      m.size = clamp(look.size + gauss(r) * 0.05);
    }
    if (hidden) m[hidden] = clamp(0.42 + gauss(r) * 0.1);
    var hour = night ? [21, 22, 23, 0, 1, 2, 3, 4][Math.floor(r() * 8)] : 6 + Math.floor(r() * 14);
    var month = o.month || "07", day = o.day || 1 + Math.floor(r() * 31);
    return {
      cls: cls, night: night ? 1 : 0, partial: !!hidden, hidden: hidden, look: look,
      x: [m.legs, m.paws, m.tufts, m.spots, m.coat, m.size, night ? 1 : 0],
      seed: o.seed != null ? o.seed : Math.floor(r() * 1e9),
      cam: o.cam || "SP-" + pad(1 + Math.floor(r() * 40)),
      stamp: o.stamp || ("2026-" + month + "-" + pad(day) + " " + pad(hour) + ":" + pad(Math.floor(r() * 60)) + ":" + pad(Math.floor(r() * 60))),
      temp: night ? 44 + Math.floor(r() * 10) : 58 + Math.floor(r() * 22),
      src: o.src || "Silver Pine",
      by: o.by || null,
      extra: o.extra || null
    };
  }

  function shuffle(r, a) { for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(r() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function makeSet(seed, counts, o) {
    var r = rng(seed), out = [];
    for (var c = 0; c < counts.length; c++) for (var i = 0; i < counts[c]; i++) out.push(makePhoto(r, c, o));
    return shuffle(r, out);
  }

  /* ---------- the full Field Kit model: one score per answer, softmax ---------- */
  function Trainer(data, lr) {
    var D = data[0].x.length, K = CLASSES.length, n = data.length;
    var mu = new Array(D).fill(0), sd = new Array(D).fill(0);
    data.forEach(function (p) { for (var d = 0; d < D; d++) mu[d] += p.x[d] / n; });
    data.forEach(function (p) { for (var d = 0; d < D; d++) sd[d] += Math.pow(p.x[d] - mu[d], 2) / n; });
    sd = sd.map(function (v) { return Math.sqrt(v) || 1; });
    var Z = data.map(function (p) { return p.x.map(function (v, d) { return (v - mu[d]) / sd[d]; }).concat([1]); });
    var W = []; for (var k = 0; k < K; k++) W.push(new Array(D + 1).fill(0));
    this.epoch = 0; this.model = { W: W, mu: mu, sd: sd };
    this.step = function (steps) {
      var loss = 0;
      for (var s = 0; s < steps; s++) {
        var G = W.map(function (row) { return row.map(function () { return 0; }); }); loss = 0;
        for (var i = 0; i < n; i++) {
          var z = Z[i], lg = W.map(function (row) { var a = 0; for (var d = 0; d <= D; d++) a += row[d] * z[d]; return a; });
          var mx = Math.max.apply(null, lg), ex = lg.map(function (l) { return Math.exp(l - mx); }), sum = ex.reduce(function (a, b) { return a + b; }, 0), y = data[i].cls;
          loss -= Math.log(ex[y] / sum + 1e-12);
          for (var kk = 0; kk < K; kk++) { var g = ex[kk] / sum - (kk === y ? 1 : 0); for (var dd = 0; dd <= D; dd++) G[kk][dd] += g * z[dd]; }
        }
        for (var a = 0; a < K; a++) for (var b = 0; b <= D; b++) W[a][b] -= (lr || 0.6) * G[a][b] / n;
        this.epoch++;
      }
      return loss / n;
    };
  }
  function predict(model, x) {
    var z = x.map(function (v, d) { return (v - model.mu[d]) / model.sd[d]; }).concat([1]);
    var lg = model.W.map(function (row) { var a = 0; for (var d = 0; d < z.length; d++) a += row[d] * z[d]; return a; });
    var mx = Math.max.apply(null, lg), ex = lg.map(function (l) { return Math.exp(l - mx); }), sum = ex.reduce(function (a, b) { return a + b; }, 0);
    var probs = ex.map(function (e) { return e / sum; }), best = 0;
    for (var k = 1; k < probs.length; k++) if (probs[k] > probs[best]) best = k;
    return { label: best, probs: probs };
  }
  /* "Which clues push toward lynx instead of bobcat?" in units of one typical spread of the clue. */
  function dials(model) { return CLUES.map(function (c, d) { return model.W[3][d] - model.W[2][d]; }); }
  function evaluate(model, set) {
    var K = CLASSES.length, correct = 0, conf = [];
    for (var i = 0; i < K; i++) conf.push(new Array(K).fill(0));
    var preds = set.map(function (p) { var pr = predict(model, p.x); conf[p.cls][pr.label]++; if (pr.label === p.cls) correct++; return pr; });
    var per = CLASSES.map(function (_, c) {
      var total = conf[c].reduce(function (a, b) { return a + b; }, 0), called = conf.reduce(function (a, row) { return a + row[c]; }, 0);
      return { total: total, found: conf[c][c], falseAlarms: called - conf[c][c] };
    });
    return { acc: correct / set.length, correct: correct, conf: conf, per: per, preds: preds };
  }
  /* Flag a photo for a person to check when P(lynx) is at least t. */
  function flagged(model, set, t) {
    var out = [];
    set.forEach(function (p, i) { var pr = predict(model, p.x); if (pr.probs[3] >= t) out.push({ i: i, p: p, conf: pr.probs[3] }); });
    out.sort(function (a, b) { return b.conf - a.conf; });
    return out;
  }

  /* ---------- the two-clue practice line ---------- */
  /* line: w0 + w1*tufts + w2*legs > 0 means "lynx side" */
  function lineScore(line, set) {
    var lynxIn = 0, bobIn = 0, lynx = 0, bob = 0;
    set.forEach(function (p) {
      var s = line[0] + line[1] * p.x[2] + line[2] * p.x[0], isL = p.cls === 3;
      if (isL) { lynx++; if (s > 0) lynxIn++; } else { bob++; if (s > 0) bobIn++; }
    });
    return { lynxIn: lynxIn, lynx: lynx, bobIn: bobIn, bob: bob, mistakes: (lynx - lynxIn) + bobIn };
  }
  function LineTrainer(set, start) {
    var w = start ? start.slice() : [0, 0, 0];
    this.w = w; this.epoch = 0;
    this.step = function (lr) {
      var g = [0, 0, 0], loss = 0, n = set.length;
      set.forEach(function (p) {
        var x1 = (p.x[2] - 0.5) * 4, x2 = (p.x[0] - 0.5) * 4;
        var s = w[0] + w[1] * x1 + w[2] * x2, y = p.cls === 3 ? 1 : 0, pr = 1 / (1 + Math.exp(-s));
        loss -= y ? Math.log(pr + 1e-9) : Math.log(1 - pr + 1e-9);
        g[0] += (pr - y); g[1] += (pr - y) * x1; g[2] += (pr - y) * x2;
      });
      for (var i = 0; i < 3; i++) w[i] -= (lr || 0.5) * g[i] / n;
      this.epoch++;
      return loss / n;
    };
    /* convert to the raw-unit line used by lineScore */
    this.line = function () { return [w[0] - 2 * w[1] - 2 * w[2], 4 * w[1], 4 * w[2]]; };
  }

  /* ---------- the world's photo collections ---------- */
  function buildWorld() {
    var W = {};
    /* Dr. Okafor's reference set: 20 lynx, 20 bobcats, half at night */
    var r = rng(4040), practice = [];
    for (var i = 0; i < 20; i++) practice.push(makePhoto(r, 3, { night: i % 2 === 0, partial: false, src: "Okafor reference set" }));
    for (i = 0; i < 20; i++) practice.push(makePhoto(r, 2, { night: i % 2 === 0, partial: false, src: "Okafor reference set" }));
    practice.forEach(function (p) { p.archive = true; });
    W.practice = shuffle(r, practice);

    /* 1,000 photos labeled by volunteers */
    W.train = makeSet(13, [640, 230, 118, 12], { src: "Silver Pine" });
    var who = ["Walt", "Priya", "Mari"], quota = [614, 251, 135], q = 0, used = 0;
    W.train.forEach(function (p) { if (used >= quota[q]) { q++; used = 0; } p.by = who[q]; used++; p.archive = true; });

    /* 500 checked photos held back for testing */
    W.test = makeSet(119, [320, 115, 53, 12], { src: "Silver Pine" });
    W.test.forEach(function (p) { p.archive = true; });

    /* the North Ridge Research Station folder */
    W.north = makeSet(217, [0, 0, 0, 150], { nightRate: 0.6, src: "North Ridge" });
    W.north.forEach(function (p, k) { p.archive = true; p.cam = "NR-" + pad(1 + (k % 12)); });

    /* six new photos from SP-07 for the student to label */
    var r2 = rng(777);
    var kidPh = [["empty_3"], ["deer_path"], ["bob_lawn"], ["lynx_rocks"], ["bob_ir"], ["lynx_cam", 0, 1.1]];
    W.kid = [[0, 0], [1, 0], [2, 0], [3, 1], [2, 1], [3, 0]].map(function (cn, k) { var p = makePhoto(r2, cn[0], { night: !!cn[1], cam: ["SP-07", "SP-12", "SP-21", "SP-21", "SP-07", "SP-12"][k], partial: false, src: "unlabeled archive" }); p.archive = true; p.ph = kidPh[k][0]; p.mirror = !!kidPh[k][1]; p.zoom = kidPh[k][2] || 1; return p; });

    /* the July SD cards: 10,253 photos */
    var counts = { "SP-07": [2210, 820, 382, 0], "SP-12": [2010, 640, 330, 0], "SP-21": [2420, 860, 575, 6] };
    W.cardCounts = {};
    W.cards = [];
    var r3 = rng(9090);
    Object.keys(counts).forEach(function (cam) {
      var c = counts[cam], n = 0;
      for (var cl = 0; cl < 3; cl++) for (var j = 0; j < c[cl]; j++) { W.cards.push(makePhoto(r3, cl, { cam: cam, src: cam + " card" })); n++; }
      W.cardCounts[cam] = n + c[3];
    });
    /* SP-21: one lynx at dusk (color), and a night visit by two lynx */
    var jun = { legs: 0.78, paws: 0.84, tufts: 0.86, spots: 0.14, coat: 0.22, size: 0.5 };
    [["2026-07-26 20:52:08", 0], ["2026-07-26 20:52:09", 0], ["2026-07-26 20:52:10", 0]].forEach(function (s, k) {
      var pj = makePhoto(r3, 3, { cam: "SP-21", night: false, partial: false, stamp: s[0], look: jun, src: "SP-21 card", extra: { juniper: true, burst: k } });
      pj.ph = "lynx_cam"; pj.zoom = [1, 1.1, 1.2][k]; pj.mirror = false; W.cards.push(pj);
    });
    [["2026-07-29 02:14:41", 0], ["2026-07-29 02:14:42", 0], ["2026-07-29 02:14:43", 0]].forEach(function (s, k) {
      var p = makePhoto(r3, 3, { cam: "SP-21", night: true, partial: false, stamp: s[0], look: jun, src: "SP-21 card", extra: { juniper: true, kitten: true, burst: k } });
      /* two cats overlapping in infrared: the clues read muddier than one cat alone */
      p.x = [[0.66, 0.58, 0.56, 0.5, 0.5, 0.45, 1], [0.62, 0.56, 0.52, 0.52, 0.5, 0.44, 1], [0.6, 0.52, 0.5, 0.5, 0.5, 0.44, 1]][k];
      p.ph = "lynx_kits"; p.zoom = [1, 1.1, 1.05][k]; p.mirror = k === 2;
      W.cards.push(p);
    });
    W.cards = shuffle(r3, W.cards);
    W.cardTotal = W.cards.length;
    return W;
  }

  var API = { rng: rng, CLASSES: CLASSES, CLUES: CLUES, CAMS: CAMS, SPEC: SPEC, makePhoto: makePhoto, makeSet: makeSet, Trainer: Trainer, predict: predict, evaluate: evaluate, dials: dials, flagged: flagged, lineScore: lineScore, LineTrainer: LineTrainer, buildWorld: buildWorld };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.SP = API;
})(this);
