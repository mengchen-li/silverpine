(function (root) {
  "use strict";
  /* Real wildlife photos, shown as trail-camera frames.
     fx/fy: where the animal sits in the photo (percent), so crops keep it in view.
     snow: the photo shows snow, so its archive date falls in winter. */
  /* s: season the photo shows (w = snow, f = fall, s = summer). night: only shown as a night photo.
     real: a genuine trail-camera frame. */
  var LIB = {}, RAW = [
    ["lynx_walk", 3, 50, 55, "w", "Canada lynx walking through snow"],
    ["lynx_snow", 3, 56, 52, "w", "Canada lynx standing in snow"],
    ["lynx_stride", 3, 55, 45, "w", "Canada lynx striding across snow"],
    ["lynx_white", 3, 50, 55, "w", "Canada lynx on open snow"],
    ["lynx_ice", 3, 55, 50, "w", "Canada lynx at the edge of a frozen river"],
    ["lynx_autumn", 3, 35, 35, "f", "Canada lynx on a rock in autumn woods"],
    ["lynx_branch", 3, 54, 50, "s", "Canada lynx climbing a branch"],
    ["lynx_cam", 3, 68, 62, "s", "Canada lynx walking past a trail camera", { real: 1 }],
    ["lynx_face", 3, 40, 40, "s", "Canada lynx close up"],
    ["lynx_fireweed", 3, 35, 55, "s", "Canada lynx sitting by fireweed"],
    ["lynx_grass", 3, 50, 45, "s", "Canada lynx walking through grass"],
    ["lynx_gravel", 3, 45, 60, "s", "Canada lynx on a gravel bar"],
    ["lynx_green", 3, 55, 45, "s", "Canada lynx in a green meadow"],
    ["lynx_log", 3, 55, 45, "s", "Canada lynx on a log"],
    ["lynx_road", 3, 40, 50, "s", "Canada lynx crossing a gravel road"],
    ["lynx_rocks", 3, 45, 50, "s", "Canada lynx walking over rocks"],
    ["lynx_kits", 3, 40, 58, "s", "Two Canada lynx kittens on a log", { kits: 1 }],
    ["lynx_frost", 3, 25, 45, "w", "Canada lynx walking through frosted willows"],
    ["lynx_slope", 3, 50, 50, "w", "Canada lynx walking down a snowy slope"],
    ["lynx_drift", 3, 45, 45, "w", "Canada lynx crossing deep snow"],
    ["lynx_trot", 3, 55, 50, "w", "Grey Canada lynx trotting on snow"],
    ["lynx_pine", 3, 30, 45, "w", "Canada lynx under snowy pines"],
    ["lynx_meadow", 3, 50, 50, "s", "Canada lynx walking by green grass"],
    ["lynx_ir", 3, 60, 50, "s", "Canada lynx in a night trail-camera photo", { night: 1 }],
    ["bob_rock", 2, 38, 52, "w", "Bobcat on a snowy rock"],
    ["bob_face", 2, 55, 42, "w", "Bobcat crouching in snow"],
    ["bob_snowrock", 2, 45, 35, "w", "Bobcat on rocks and snow"],
    ["bob_snowwalk", 2, 50, 50, "w", "Grey bobcat walking on snow"],
    ["bob_gray", 2, 45, 45, "w", "Grey bobcat on snow"],
    ["bob_log", 2, 62, 55, "f", "Bobcat standing on a log"],
    ["bob_grass", 2, 50, 50, "f", "Bobcat in dry grass"],
    ["bob_side", 2, 50, 50, "f", "Bobcat walking through dry grass"],
    ["bob_flowers", 2, 50, 45, "s", "Bobcat among wildflowers"],
    ["bob_forest", 2, 45, 55, "s", "Bobcat walking at the forest edge"],
    ["bob_lawn", 2, 55, 45, "s", "Bobcat standing in grass"],
    ["bob_ledge", 2, 55, 40, "s", "Bobcat stepping down a rock ledge"],
    ["bob_pounce", 2, 35, 45, "s", "Bobcat pouncing"],
    ["bob_road", 2, 40, 60, "s", "Bobcat far down a dirt road"],
    ["bob_sky", 2, 50, 55, "s", "Bobcat crouched on a rock"],
    ["bob_stump", 2, 50, 45, "s", "Bobcat by a stump"],
    ["bob_tall", 2, 50, 50, "s", "Bobcat in tall grass"],
    ["bob_cam", 2, 40, 60, "s", "Bobcat in a trail camera's flash", { real: 1, night: 1 }],
    ["bob_ir", 2, 30, 45, "s", "Bobcat in a night trail-camera photo", { real: 1, night: 1 }],
    ["bob_prey", 2, 55, 45, "s", "Bobcat on a path at night", { night: 1 }],
    ["bob_kits", 2, 35, 50, "s", "Two bobcat kittens on a rock", { kits: 1 }],
    ["bob_leaves", 2, 50, 40, "f", "Bobcat sitting among autumn leaves"],
    ["bob_boulder", 2, 40, 45, "s", "Grey bobcat on a boulder"],
    ["bob_moss", 2, 55, 50, "s", "Bobcat stepping over mossy rocks"],
    ["bob_dry", 2, 50, 50, "s", "Bobcat walking through dry grass"],
    ["bob_verge", 2, 45, 50, "s", "Bobcat walking along a road edge"],
    ["bob_hedge", 2, 50, 50, "s", "Bobcat sitting by green bushes"],
    /* research-station audit photos: used only in the audit folders */
    ["bob_greenwalk", 2, 30, 45, "s", "Bobcat walking across a green meadow", { audit: 1 }],
    ["bob_wildflower", 2, 55, 50, "s", "Bobcat in green grass with wildflowers", { audit: 1 }],
    ["lynx_fallrock", 3, 55, 45, "f", "Canada lynx on a rock among autumn leaves", { audit: 1 }],
    ["bob_drygrass", 2, 45, 55, "f", "Bobcat walking through dry grass", { audit: 1 }],
    ["lynx_irpair", 3, 55, 55, "s", "Two Canada lynx in a night trail-camera photo", { audit: 1, night: 1, real: 1 }],
    ["lynx_irpath", 3, 55, 65, "s", "Canada lynx on a forest track in a black-and-white trail-camera photo", { audit: 1, night: 1, real: 1 }],
    ["bob_irwalk", 2, 30, 70, "s", "Bobcat crossing a field in a night trail-camera photo", { audit: 1, night: 1, real: 1 }],
    ["bob_irlog", 2, 45, 45, "s", "Bobcat on a fallen log in a night trail-camera photo", { audit: 1, night: 1, real: 1 }],
    ["bob_irstep", 2, 55, 55, "s", "Bobcat walking past a night trail camera", { audit: 1, night: 1, real: 1 }],
    ["deer_herd", 1, 45, 55, "w", "Three white-tailed deer in snow"],
    ["deer_snow2", 1, 45, 55, "w", "White-tailed deer in snowy woods"],
    ["deer_doe", 1, 38, 50, "s", "White-tailed deer doe and fawn"],
    ["deer_fawn", 1, 55, 56, "s", "White-tailed deer fawn"],
    ["deer_buck", 1, 62, 50, "s", "White-tailed deer buck"],
    ["deer_buck2", 1, 45, 50, "s", "White-tailed buck in a meadow"],
    ["deer_buck3", 1, 55, 50, "s", "White-tailed buck at the woods' edge"],
    ["deer_fawn2", 1, 55, 50, "s", "Spotted fawn in tall grass"],
    ["deer_graze", 1, 55, 55, "s", "Deer grazing"],
    ["deer_path", 1, 55, 45, "s", "Deer beside a trail"],
    ["empty_1", 0, 50, 50, "s", "Empty frame: grass and a log"],
    ["empty_2", 0, 50, 50, "s", "Empty frame: blurry leaves"],
    ["empty_3", 0, 50, 50, "s", "Empty frame: tall grass"],
    ["empty_4", 0, 50, 50, "w", "Empty frame: snowy trees"],
    ["empty_5", 0, 50, 50, "w", "Empty frame: a dead branch"],
    ["empty_6", 0, 50, 50, "s", "Empty frame: branches"],
    ["empty_7", 0, 50, 50, "s", "Empty frame: grass"]
  ];
  RAW.forEach(function (r) { var o = r[6] || {}; LIB[r[0]] = { f: "photos/" + r[0] + ".jpg", cls: r[1], fx: r[2], fy: r[3], s: r[4], snow: r[4] === "w" ? 1 : 0, alt: r[5], real: !!o.real, nightOnly: !!o.night, kits: !!o.kits, audit: !!o.audit }; });
  /* pools[archive?1:0][night?1:0][cls] */
  var POOLS = [[[[], [], [], []], [[], [], [], []]], [[[], [], [], []], [[], [], [], []]]];
  Object.keys(LIB).forEach(function (k) {
    var L = LIB[k]; if (L.kits || L.audit) return;
    [0, 1].forEach(function (ar) { [0, 1].forEach(function (nt) {
      if (L.nightOnly && !nt) return;
      if (!ar && L.s !== "s") return;
      POOLS[ar][nt][L.cls].push(k);
    }); });
  });
  var NAMES = ["empty", "deer", "bobcat", "lynx"];

  function pick(p) {
    var pool = POOLS[p.archive ? 1 : 0][p.night ? 1 : 0][p.cls], key = p.ph || pool[(p.seed >> 2) % pool.length], L = LIB[key], s = p.seed;
    var mirror = p.ph ? !!p.mirror : ((s >> 3) & 1) === 1;
    var zoom = p.ph ? (p.zoom || 1) : 1 + ((s >> 5) % 16) / 100;
    var fx = Math.max(10, Math.min(90, L.fx + (p.ph ? 0 : ((s >> 7) % 9) - 4))), fy = Math.max(10, Math.min(90, L.fy + (p.ph ? 0 : ((s >> 9) % 7) - 3)));
    return { key: key, L: L, mirror: mirror, zoom: zoom, fx: fx, fy: fy };
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function stampFor(p, L) {
    if (!p.archive) return p.stamp;
    var s = p.seed, months = L.s === "w" ? [12, 1, 2, 3] : L.s === "f" ? [10, 11] : [5, 6, 7, 8, 9], m = months[s % months.length], y = 2023 + ((s >> 4) % 3);
    return y + "-" + pad(m) + "-" + pad(1 + ((s >> 6) % 28)) + " " + p.stamp.slice(11);
  }
  function tempFor(p, L) { return p.archive && L.snow ? 14 + (p.seed % 18) : p.temp; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function html(p, o) {
    o = o || {};
    var c = pick(p), L = c.L, night = !!p.night;
    var tf = "scale(" + c.zoom + ")";
    var label = (night ? "Infrared night photo" : "Photo") + (o.tell ? " of " + NAMES[p.cls] : "") + ", camera " + p.cam;
    var st = o.noStamp ? "" : '<span class="st"><b>' + esc(p.cam) + '</b><span>&#9790; ' + tempFor(p, L) + '&#176;F</span><span>' + esc(stampFor(p, L)) + (night ? " IR" : "") + "</span></span>";
    return '<div class="cf' + (night ? " night" : "") + (o.cls ? " " + o.cls : "") + '" role="img" aria-label="' + esc(label) + '">' + (c.mirror ? '<span class="mi">' : "") + '<img src="' + L.f + '" alt="" decoding="async" style="object-position:' + c.fx + "% " + c.fy + "%;transform:" + tf + ';transform-origin:' + c.fx + "% " + c.fy + '%">' + (c.mirror ? "</span>" : "") + '<i class="ir"></i>' + st + "</div>";
  }
  function el(p, o) { var d = document.createElement("div"); d.innerHTML = html(p, o); return d.firstChild; }

  /* Field-guide photos with numbered marks on the field marks that matter.
     Both cats are shown walking side-on, so the same marks line up. */
  var GUIDE = {
    lynx: { f: "photos/lynx_green.jpg", alt: "Canada lynx standing in a meadow, seen from the side", name: "Canada lynx", latin: "Lynx canadensis",
      marks: [[78, 6, "Long black ear tufts, like antennae"], [74, 32, "Big, flared face ruff"], [65, 93, "Huge, furry paws, like snowshoes"], [20, 66, "Long legs; the back legs are longest"], [11, 38, "Stubby tail, black all the way around the tip"], [45, 42, "Silver-grey coat, spots faint or missing"]],
      more: ["Eats mostly snowshoe hares", "Lives where snow is deep", "Threatened species in the lower 48 states"] },
    bobcat: { f: "photos/bob_side.jpg", alt: "Bobcat walking through dry grass, seen from the side", name: "Bobcat", latin: "Lynx rufus",
      marks: [[25, 11, "Short ear tufts"], [17, 38, "Plain cat-like face, short ruff"], [15, 86, "Smaller paws"], [21, 70, "Shorter legs, with black bars"], [93, 16, "Longer tail: black on top, white underneath, with bands"], [78, 66, "Tawny or brown coat with bold spots"]],
      more: ["Eats rabbits, rodents, birds, even deer", "Common across most of the U.S.", "Struggles in deep snow"] },
    deer: { f: "photos/deer_doe.jpg", alt: "White-tailed deer doe and fawn", name: "White-tailed deer", latin: "Odocoileus virginianus",
      marks: [], more: ["Long thin legs and hooves", "Reddish coat in summer; fawns are spotted", "White under the tail", "The most common visitor on our cameras", "Not a cat. If one turns up in your photos, mark it Not a cat."] }
  };
  function guide(kind, o) {
    o = o || {};
    var g = GUIDE[kind], pins = g.marks.map(function (m, i) { return '<span class="pin" style="left:' + m[0] + "%;top:" + m[1] + '%">' + (i + 1) + "</span>"; }).join("");
    var list = g.marks.length ? "<ol>" + g.marks.map(function (m) { return "<li>" + m[2] + "</li>"; }).join("") + "</ol>" : "";
    var more = o.short ? "" : "<ul>" + g.more.map(function (m) { return "<li>" + m + "</li>"; }).join("") + "</ul>";
    return '<figure class="gcard"><div class="gph"><img src="' + g.f + '" alt="' + g.alt + '">' + pins + '</div><figcaption><b>' + g.name + '</b> <i>' + g.latin + "</i>" + list + more + "</figcaption></figure>";
  }

  /* Close-ups of the same body part on each cat, side by side. [cx, cy, zoom] on the guide photo. */
  var ASPECT = { lynx: 900 / 609, bobcat: 700 / 467 };
  var COMPARE = [
    ["Ears", [78, 11, 4], "Long black tufts", [18, 13, 5], "Short tufts"],
    ["Tail", [11, 38, 4.4], "Stubby. Tip black all the way round", [92, 18, 4], "Longer. Black on top, white below"],
    ["Paws", [64, 91, 3.6], "Huge, furry snowshoes", [15, 86, 4.2], "Small, cat-sized"],
    ["Body", [50, 50, 1], "Long legs, big feet", [50, 50, 1], "Shorter legs, smaller feet", 1.5],
    ["Coat", [45, 42, 4], "Silver-grey, faint spots", [76, 70, 3.4], "Bold spots, barred legs"]
  ];
  function crop(kind, c, box) {
    var a = ASPECT[kind], g = GUIDE[kind], b = box || 1, z = Math.max(c[2], a / b);
    var h = z * b / a, left = Math.max(100 - z * 100, Math.min(0, 50 - c[0] * z)), top = Math.max(100 - h * 100, Math.min(0, 50 - c[1] * h));
    return '<span class="cmp-c' + (box ? " wide" : "") + '"><img src="' + g.f + '" alt="" style="width:' + (z * 100).toFixed(1) + "%;left:" + left.toFixed(1) + "%;top:" + top.toFixed(1) + '%"></span>';
  }
  function compare(o) {
    o = o || {};
    var rows = (o.rows ? COMPARE.filter(function (r) { return o.rows.indexOf(r[0]) >= 0; }) : COMPARE).map(function (r) {
      return '<div class="cmp-r"><b class="cmp-k">' + r[0] + '</b><figure>' + crop("lynx", r[1], r[5]) + "<figcaption>" + r[2] + '</figcaption></figure><figure>' + crop("bobcat", r[3], r[5]) + "<figcaption>" + r[4] + "</figcaption></figure></div>";
    }).join("");
    return '<div class="cmp' + (o.compact ? " compact" : "") + '"><div class="cmp-h"><span></span><span class="l">' + (o.compact ? "Lynx" : "Canada lynx") + '</span><span class="b">Bobcat</span></div>' + rows + "</div>";
  }

  /* What Field Kit measures in each photo (0 to 1). The first three describe the whole picture,
     the rest describe the animal; for those, 1 means "looks like a lynx". */
  var FNAMES = [["snow", "Snow on the ground", "scene"], ["green", "Green plants", "scene"], ["night", "Dark (night photo)", "scene"], ["tufts", "Ear tufts", "animal"], ["tail", "Tail tip", "animal"], ["paws", "Paw size", "animal"], ["legs", "Leg length", "animal"], ["faint", "Faint spots", "animal"], ["grey", "Grey coat", "animal"]];
  var FEAT = {"bob_greenwalk":[0, 0.7, 0, 0.36, 0.3, 0.4, 0.43, 0.28, 0.3],"bob_wildflower":[0, 0.62, 0, 0.38, 0.32, 0.41, 0.45, 0.3, 0.33],"lynx_fallrock":[0, 0.05, 0, 0.75, 0.55, 0.72, 0.68, 0.6, 0.55],"bob_drygrass":[0, 0.04, 0, 0.42, 0.3, 0.42, 0.44, 0.29, 0.4],"lynx_irpair":[0, 0.05, 1, 0.62, 0.58, 0.62, 0.6, 0.58, 0.5],"lynx_irpath":[0, 0.02, 1, 0.6, 0.62, 0.66, 0.6, 0.6, 0.55],"bob_irwalk":[0, 0.03, 1, 0.45, 0.33, 0.43, 0.45, 0.34, 0.45],"bob_irlog":[0, 0.06, 1, 0.42, 0.36, 0.42, 0.44, 0.36, 0.48],"bob_irstep":[0, 0.04, 1, 0.4, 0.3, 0.44, 0.43, 0.32, 0.47],"lynx_frost":[0.85, 0, 0, 0.74, 0.55, 0.7, 0.62, 0.66, 0.72],"lynx_slope":[0.9, 0, 0, 0.62, 0.6, 0.68, 0.6, 0.62, 0.45],"lynx_drift":[0.9, 0, 0, 0.7, 0.52, 0.72, 0.62, 0.6, 0.55],"lynx_trot":[0.9, 0, 0, 0.7, 0.62, 0.74, 0.66, 0.66, 0.7],"lynx_pine":[0.85, 0.05, 0, 0.72, 0.6, 0.66, 0.6, 0.58, 0.66],"lynx_meadow":[0, 0.6, 0, 0.72, 0.58, 0.66, 0.62, 0.62, 0.4],"lynx_ir":[0, 0.1, 1, 0.68, 0.6, 0.64, 0.6, 0.6, 0.5],"bob_leaves":[0, 0.1, 0, 0.42, 0.35, 0.42, 0.42, 0.3, 0.4],"bob_boulder":[0, 0, 0, 0.45, 0.4, 0.45, 0.44, 0.36, 0.55],"bob_moss":[0, 0.25, 0, 0.4, 0.33, 0.42, 0.45, 0.3, 0.32],"bob_dry":[0, 0.05, 0, 0.4, 0.3, 0.4, 0.44, 0.28, 0.38],"bob_verge":[0, 0.45, 0, 0.42, 0.36, 0.44, 0.47, 0.33, 0.34],"bob_hedge":[0, 0.6, 0, 0.38, 0.32, 0.4, 0.42, 0.3, 0.25],"bob_cam":[0,0.12,1,0.458,0.299,0.456,0.438,0.337,0.46],"bob_face":[0.8,0.02,0,0.423,0.499,0.525,0.412,0.312,0.346],"bob_flowers":[0,0.66,0,0.339,0.379,0.377,0.444,0.29,0.285],"bob_forest":[0,0.26,0,0.444,0.304,0.43,0.455,0.353,0.409],"bob_grass":[0,0.03,0,0.406,0.497,0.411,0.423,0.303,0.496],"bob_gray":[0.8,0,0,0.491,0.517,0.428,0.53,0.346,0.647],"bob_ir":[0,0.04,1,0.525,0.502,0.433,0.515,0.443,0.576],"bob_lawn":[0,0.62,0,0.34,0.287,0.388,0.446,0.261,0.277],"bob_ledge":[0,0.19,0,0.407,0.39,0.451,0.42,0.315,0.386],"bob_log":[0,0,0,0.402,0.357,0.455,0.427,0.381,0.454],"bob_pounce":[0,0.26,0,0.417,0.34,0.435,0.48,0.359,0.471],"bob_prey":[0,0.07,1,0.339,0.291,0.41,0.41,0.285,0.267],"bob_road":[0.05,0.08,0,0.483,0.481,0.512,0.484,0.52,0.523],"bob_rock":[0.7,0,0,0.404,0.425,0.446,0.457,0.378,0.459],"bob_side":[0,0.03,0,0.38,0.289,0.345,0.356,0.291,0.38],"bob_sky":[0,0.1,0,0.378,0.421,0.438,0.449,0.215,0.229],"bob_snowrock":[0.6,0,0,0.428,0.361,0.449,0.444,0.274,0.359],"bob_snowwalk":[0.9,0,0,0.475,0.474,0.485,0.528,0.408,0.669],"bob_stump":[0,0.48,0,0.41,0.302,0.434,0.424,0.294,0.268],"bob_tall":[0,0.57,0,0.412,0.475,0.403,0.516,0.309,0.333],"lynx_autumn":[0,0,0,0.726,0.493,0.489,0.474,0.546,0.517],"lynx_branch":[0,0.07,0,0.637,0.486,0.731,0.646,0.588,0.683],"lynx_cam":[0,0.61,0,0.762,0.562,0.734,0.622,0.656,0.543],"lynx_face":[0,0,0,0.769,0.479,0.477,0.487,0.598,0.621],"lynx_fireweed":[0,0.45,0,0.693,0.568,0.629,0.583,0.615,0.558],"lynx_grass":[0,0.11,0,0.638,0.56,0.727,0.67,0.597,0.541],"lynx_gravel":[0.05,0.18,0,0.616,0.634,0.645,0.711,0.627,0.483],"lynx_green":[0,0.6,0,0.71,0.64,0.71,0.71,0.64,0.71],"lynx_ice":[0.75,0,0,0.651,0.719,0.633,0.624,0.559,0.523],"lynx_kits":[0,0.22,1,0.551,0.47,0.586,0.454,0.517,0.541],"lynx_log":[0,0.05,0,0.564,0.665,0.734,0.702,0.665,0.704],"lynx_road":[0.05,0.11,0,0.629,0.64,0.666,0.613,0.524,0.375],"lynx_rocks":[0,0,0,0.639,0.523,0.752,0.615,0.597,0.639],"lynx_snow":[0.8,0.02,0,0.697,0.529,0.66,0.571,0.669,0.712],"lynx_stride":[0.85,0,0,0.75,0.793,0.8,0.771,0.693,0.754],"lynx_walk":[0.7,0,0,0.682,0.623,0.758,0.736,0.611,0.713],"lynx_white":[0.95,0,0,0.653,0.566,0.699,0.663,0.594,0.721]};
  function feat(key) { return FEAT[key]; }

  /* warm the cache so photos are ready before the lessons need them */
  if (root.addEventListener) root.addEventListener("load", function () { setTimeout(function () { Object.keys(LIB).forEach(function (k) { var i = new Image(); i.decoding = "async"; i.src = LIB[k].f; }); }, 1200); });
  root.PH = { gdata: function (k) { return GUIDE[k]; }, feat: feat, FNAMES: FNAMES, key: function (p) { return pick(p).key; }, LIB: LIB, html: html, el: el, guide: guide, compare: compare, pick: pick };
})(this);
