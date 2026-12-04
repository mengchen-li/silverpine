(function (root) {
  "use strict";
  var ART = root.ART = root.ART || {};
  var INK = "#2b3330";
  function L(col, w, op) { return ' stroke="' + (col || INK) + '" stroke-width="' + (w || 2) + '"' + (op != null ? ' stroke-opacity="' + op + '"' : "") + ' stroke-linejoin="round" stroke-linecap="round"'; }

  var CAST = {
    mari: { skin: "#b07a55", skinD: "#8a5a3c", hair: "#2f2520", streak: "#b9b2a8", bun: true, hat: "campaign", top: "#99a184", topD: "#6f775c", pants: "#4f5b3f", boots: "#4a3324", badge: true, prop: "thermos", cheek: "#c9705e" },
    okafor: { skin: "#6b4430", skinD: "#4e3020", hair: "#1c1612", wrap: "#d9a648", wrapD: "#9a6a1e", glasses: true, top: "#efe9dc", topD: "#c9c1ad", vest: "#b5a27a", vestD: "#7d6c4a", pants: "#5b6648", boots: "#3a2b20", prop: "notebook", binos: true, cheek: "#8e4f3a" },
    sam: { skin: "#f0c8a8", skinD: "#d39e7c", hair: "#c46a35", freckles: true, hat: "beanie", hatC: "#d8723e", top: "#3f7f7c", topD: "#2c5b58", pants: "#4c6582", boots: "#efe9dc", phones: true, prop: "tablet", cheek: "#e58f7a" },
    walt: { skin: "#e8bfa0", skinD: "#c49678", hair: "#d9d6cf", beard: "#e4e1da", glasses: true, top: "#7d5f7a", topD: "#5a4258", cheek: "#e09a86", bald: true },
    priya: { skin: "#a8724d", skinD: "#86573a", hair: "#1e1714", braid: true, top: "#d9a648", topD: "#a77c2c", cheek: "#c06a55" }
  };

  function face(c, y0) {
    var s = "", y = y0 || -322;
    s += '<ellipse cx="-30" cy="' + (y + 4) + '" rx="6" ry="8" fill="' + c.skin + '"' + L(c.skinD, 1.6) + '/><ellipse cx="30" cy="' + (y + 4) + '" rx="6" ry="8" fill="' + c.skin + '"' + L(c.skinD, 1.6) + "/>";
    if (c.braid || c.bun || c.wrap || (!c.bald && !c.hat)) {}
    s += '<path d="M-30,' + (y - 6) + " C-31," + (y - 40) + " 31," + (y - 40) + " 30," + (y - 6) + " C30," + (y + 22) + " 16," + (y + 36) + " 0," + (y + 36) + " C-16," + (y + 36) + " -30," + (y + 22) + " -30," + (y - 6) + ' Z" fill="' + c.skin + '"' + L(c.skinD, 2) + "/>";
    s += '<circle cx="-18" cy="' + (y + 14) + '" r="6" fill="' + c.cheek + '" opacity=".35"/><circle cx="18" cy="' + (y + 14) + '" r="6" fill="' + c.cheek + '" opacity=".35"/>';
    s += '<ellipse class="eye" cx="-11" cy="' + y + '" rx="2.8" ry="3.8" fill="' + INK + '"/><ellipse class="eye" cx="11" cy="' + y + '" rx="2.8" ry="3.8" fill="' + INK + '"/><circle cx="-10" cy="' + (y - 1.4) + '" r=".9" fill="#fff"/><circle cx="12" cy="' + (y - 1.4) + '" r=".9" fill="#fff"/>';
    s += '<path d="M-17,' + (y - 9) + " q6,-4 11,-1 M6," + (y - 10) + " q6,-3 11,1" + '" fill="none"' + L(c.hair === "#d9d6cf" ? "#8a8680" : c.hair, 2.2) + "/>";
    s += '<path d="M-1,' + (y + 4) + " q3,6 -1,9" + '" fill="none"' + L(c.skinD, 1.8) + "/>";
    s += '<path d="M-8,' + (y + 19) + " q8,6 16,0" + '" fill="none"' + L("#6e3a2c", 2) + "/>";
    if (c.freckles) for (var i = 0; i < 9; i++) s += '<circle cx="' + ((i % 2 ? 1 : -1) * (10 + (i * 3) % 10)) + '" cy="' + (y + 8 + (i % 3) * 3) + '" r="1" fill="#b8643f" opacity=".7"/>';
    if (c.glasses) s += '<circle cx="-11" cy="' + y + '" r="8.5" fill="#fff" fill-opacity=".12"' + L("#e9dfc5", 2) + '/><circle cx="11" cy="' + y + '" r="8.5" fill="#fff" fill-opacity=".12"' + L("#e9dfc5", 2) + '/><path d="M-2.5,' + y + " h5" + '"' + L("#e9dfc5", 2) + "/>";
    if (c.beard) s += '<path d="M-28,' + (y + 6) + " C-26," + (y + 40) + " 26," + (y + 40) + " 28," + (y + 6) + " C20," + (y + 22) + " 8," + (y + 26) + " 0," + (y + 26) + " C-8," + (y + 26) + " -20," + (y + 22) + " -28," + (y + 6) + ' Z" fill="' + c.beard + '"' + L("#a8a49c", 1.6) + '/><path d="M-8,' + (y + 18) + " q8,4 16,0" + '" fill="none"' + L("#8a8680", 2) + "/>";
    return s;
  }
  function hairBack(c, y) {
    var s = "";
    if (c.bun) s += '<circle cx="0" cy="' + (y + 2) + '" r="14" fill="' + c.hair + '"' + L("#1a1411", 1.6) + "/>";
    if (c.braid) s += '<path d="M18,' + (y - 6) + " C34," + (y + 20) + " 30," + (y + 70) + " 22," + (y + 100) + '" fill="none"' + L(c.hair, 12) + '/><path d="M24,' + (y + 30) + " l8,4 M26," + (y + 50) + " l8,4 M24," + (y + 70) + ' l8,4"' + L("#3a2e28", 1.6) + "/>";
    return s;
  }
  function hairFront(c, y) {
    var s = "";
    if (c.wrap) {
      s += '<path d="M-33,' + (y - 4) + " C-36," + (y - 52) + " 36," + (y - 52) + " 33," + (y - 4) + " C20," + (y - 14) + " -20," + (y - 14) + " -33," + (y - 4) + ' Z" fill="' + c.wrap + '"' + L(c.wrapD, 2) + "/>";
      s += '<path d="M18,' + (y - 40) + " q18,-10 22,4 q-8,10 -18,4 z" + '" fill="' + c.wrap + '"' + L(c.wrapD, 1.6) + "/>";
      for (var i = 0; i < 8; i++) s += '<circle cx="' + (-24 + i * 7) + '" cy="' + (y - 24 - (i % 2) * 6) + '" r="2" fill="' + c.wrapD + '"/>';
      s += '<path d="M-30,' + (y - 6) + " q4,6 0,12 M30," + (y - 6) + ' q-4,6 0,12"' + L(c.hair, 4) + "/>";
      return s;
    }
    if (c.bald) return '<path d="M-30,' + (y - 2) + " C-32," + (y - 16) + " -26," + (y - 20) + " -22," + (y - 18) + " M30," + (y - 2) + " C32," + (y - 16) + " 26," + (y - 20) + " 22," + (y - 18) + '" fill="none"' + L(c.hair, 6) + "/>";
    if (c.hat === "beanie") {
      s += '<path d="M-31,' + (y - 2) + " C-32," + (y - 54) + " 32," + (y - 54) + " 31," + (y - 2) + ' Z" fill="' + c.hatC + '"' + L("#8a4220", 2) + "/>";
      s += '<rect x="-34" y="' + (y - 12) + '" width="68" height="16" rx="6" fill="' + c.hatC + '"' + L("#8a4220", 2) + "/>";
      for (i = 0; i < 7; i++) s += '<path d="M' + (-28 + i * 9) + "," + (y - 10) + " v12" + '"' + L("#8a4220", 1.4, 0.7) + "/>";
      s += '<path d="M-28,' + (y - 24) + " h56" + '"' + L("#f4ead2", 4) + '/><circle cx="0" cy="' + (y - 50) + '" r="8" fill="#f4ead2"' + L("#8a4220", 1.6) + "/>";
      s += '<path d="M-30,' + (y + 2) + " q-4,8 2,14 M30," + (y + 2) + ' q4,8 -2,14"' + L(c.hair, 6) + "/>";
      return s;
    }
    s += '<path d="M-31,' + (y + 4) + " C-34," + (y - 44) + " 34," + (y - 44) + " 31," + (y + 4) + " C26," + (y - 14) + " 10," + (y - 22) + " -4," + (y - 16) + " C-14," + (y - 12) + " -26," + (y - 10) + " -31," + (y + 4) + ' Z" fill="' + c.hair + '"' + L("#1a1411", 1.6) + "/>";
    if (c.streak) s += '<path d="M-18,' + (y - 28) + " q10,-6 22,2" + '" fill="none"' + L(c.streak, 3) + "/>";
    if (c.hat === "campaign") {
      s += '<ellipse cx="0" cy="' + (y - 26) + '" rx="60" ry="13" fill="#8a7448"' + L("#4a3c22", 2) + "/>";
      s += '<path d="M-27,' + (y - 28) + " C-28," + (y - 60) + " -14," + (y - 74) + " -8," + (y - 66) + " L0," + (y - 76) + " L8," + (y - 66) + " C14," + (y - 74) + " 28," + (y - 60) + " 27," + (y - 28) + ' Z" fill="#9a8352"' + L("#4a3c22", 2) + "/>";
      s += '<path d="M0,' + (y - 74) + " L0," + (y - 40) + '"' + L("#4a3c22", 1.4, 0.6) + '/><rect x="-27" y="' + (y - 38) + '" width="54" height="9" fill="#3a2e1b"/>';
      [["#b8643f", -16, -48], ["#4d6a86", 14, -52], ["#d9a648", -4, -58], ["#7a9a5a", 20, -42]].forEach(function (p) { s += '<circle cx="' + p[1] + '" cy="' + (y + p[2]) + '" r="3.6" fill="' + p[0] + '"' + L("#3a2e1b", 1) + "/>"; });
    }
    return s;
  }

  function figure(id) {
    var c = CAST[id], s = "", y = -322;
    s += '<ellipse cx="0" cy="2" rx="56" ry="9" fill="#14201b" opacity=".22"/>';
    s += hairBack(c, y);
    /* legs and boots */
    s += '<path d="M-36,-156 L-30,-16 L-6,-16 L-2,-156 Z M36,-156 L30,-16 L6,-16 L2,-156 Z" fill="' + c.pants + '"' + L(INK, 2) + "/>";
    s += '<path d="M-18,-140 L-18,-30 M18,-140 L18,-30" fill="none"' + L("#000", 1.2, 0.18) + ' stroke-dasharray="4 4"/>';
    s += '<path d="M-34,-18 L-4,-18 L0,0 L-40,0 Q-42,-10 -34,-18 Z M34,-18 L4,-18 L0,0 L40,0 Q42,-10 34,-18 Z" fill="' + c.boots + '"' + L(INK, 2) + "/>";
    if (c.boots === "#efe9dc") s += '<path d="M-36,-6 h34 M36,-6 h-34" ' + L("#b8643f", 2.4) + "/>";
    /* torso */
    var torso = "M-52,-268 C-56,-282 -40,-288 -18,-288 L18,-288 C40,-288 56,-282 52,-268 L46,-160 L50,-146 L-50,-146 L-46,-160 Z";
    s += '<g class="breathe">';
    s += '<path d="' + torso + '" fill="' + c.top + '"' + L(INK, 2) + "/>";
    if (id === "mari") {
      s += '<path d="M0,-288 L0,-150" ' + L(c.topD, 2) + '/><circle cx="0" cy="-260" r="2.4" fill="' + c.topD + '"/><circle cx="0" cy="-230" r="2.4" fill="' + c.topD + '"/><circle cx="0" cy="-200" r="2.4" fill="' + c.topD + '"/>';
      s += '<path d="M-38,-250 h24 v22 h-24 z M14,-250 h24 v22 h-24 z" fill="none"' + L(c.topD, 2) + '/><path d="M-38,-250 l12,6 l12,-6 M14,-250 l12,6 l12,-6" fill="none"' + L(c.topD, 1.6) + "/>";
      s += '<path d="M20,-268 l6,-4 l6,4 l-1,10 l-5,4 l-5,-4 z" fill="#d9a648"' + L("#7a5a20", 1.4) + "/>";
      s += '<path d="M-58,-262 q-4,18 4,28 q10,-6 10,-26 z" fill="#6d4a30"' + L("#3a2618", 1.4) + '/><path d="M-52,-252 l2,10" ' + L("#d9c08a", 1.6) + "/>";
      s += '<path d="M-22,-288 L0,-262 L22,-288" fill="none"' + L(c.topD, 2.2) + "/>";
      s += '<path d="M-46,-160 L46,-160" ' + L("#3a2e1b", 8) + '/><rect x="-8" y="-165" width="16" height="10" fill="#d9a648"' + L("#7a5a20", 1.2) + "/>";
    }
    if (id === "okafor") {
      s += '<path d="M-14,-288 L0,-270 L14,-288" fill="none"' + L(c.topD, 2) + "/>";
      s += '<path d="M-52,-268 C-56,-282 -40,-288 -18,-288 L-12,-288 L-14,-150 L-50,-146 L-46,-160 Z" fill="' + c.vest + '"' + L(INK, 2) + '/><path d="M52,-268 C56,-282 40,-288 18,-288 L12,-288 L14,-150 L50,-146 L46,-160 Z" fill="' + c.vest + '"' + L(INK, 2) + "/>";
      [[-44, -236], [-44, -196], [20, -236], [20, -196]].forEach(function (p) { s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="24" height="26" rx="3" fill="' + c.vest + '"' + L(c.vestD, 1.8) + '/><path d="M' + p[0] + "," + (p[1] + 8) + " h24" + '"' + L(c.vestD, 1.6) + "/>"; });
      s += '<path d="M-44,-216 h24 M20,-216 h24" ' + L(c.vestD, 1, 0.6) + ' stroke-dasharray="3 3"/>';
    }
    if (id === "sam") {
      s += '<path d="M-24,-288 C-20,-262 20,-262 24,-288" fill="' + c.topD + '"' + L(INK, 2) + '/><path d="M-8,-268 l-2,24 M8,-268 l2,24" ' + L("#f4ead2", 2) + "/>";
      s += '<path d="M-30,-200 h60 v32 h-60 z" fill="' + c.topD + '"' + L(INK, 1.6) + "/>";
      for (var i = 0; i < 9; i++) s += '<path d="M' + (-46 + i * 11) + ",-158 l5,-8 l5,8" + '" fill="none"' + L("#d9a648", 2) + "/>";
      s += '<path d="M-26,-282 C-34,-266 -20,-256 -12,-268 M26,-282 C34,-266 20,-256 12,-268" fill="none"' + L("#2b2b2b", 5) + '/><circle cx="-24" cy="-272" r="9" fill="#2b2b2b"/><circle cx="24" cy="-272" r="9" fill="#2b2b2b"/><circle cx="-24" cy="-272" r="4" fill="#d8723e"/><circle cx="24" cy="-272" r="4" fill="#d8723e"/>';
    }
    if (c.binos) s += '<path d="M-14,-288 C-20,-260 20,-260 14,-288" fill="none"' + L("#3a2b20", 2) + '/><g transform="translate(0,-246)"><rect x="-17" y="-12" width="14" height="26" rx="5" fill="#2f2f2a"' + L("#14140f", 1.6) + '/><rect x="3" y="-12" width="14" height="26" rx="5" fill="#2f2f2a"' + L("#14140f", 1.6) + '/><rect x="-4" y="-6" width="8" height="8" fill="#14140f"/></g>';
    s += "</g>";
    /* arms */
    var armL = "M-50,-272 C-66,-250 -70,-200 -66,-160 L-48,-160 C-50,-200 -46,-240 -40,-258 Z";
    var armR = "M50,-272 C66,-250 70,-200 66,-160 L48,-160 C50,-200 46,-240 40,-258 Z";
    var sleeve = c.vest ? c.top : c.top;
    s += '<path d="' + armL + '" fill="' + sleeve + '"' + L(INK, 2) + '/><path d="' + armR + '" fill="' + sleeve + '"' + L(INK, 2) + "/>";
    if (id === "okafor") s += '<path d="M-66,-196 L-48,-196 M66,-196 L48,-196" ' + L(c.topD, 2) + "/>";
    s += '<circle cx="-57" cy="-152" r="11" fill="' + c.skin + '"' + L(c.skinD, 1.8) + '/><circle cx="57" cy="-152" r="11" fill="' + c.skin + '"' + L(c.skinD, 1.8) + "/>";
    /* props */
    if (c.prop === "thermos") s += '<g transform="translate(62,-150) rotate(-6)"><rect x="-11" y="-26" width="22" height="52" rx="6" fill="#3d6b8c"' + L("#203a4c", 1.8) + '/><rect x="-12" y="-34" width="24" height="10" rx="3" fill="#2c4f68"' + L("#203a4c", 1.6) + '/><path d="M-6,-6 h12 M-6,2 h12" ' + L("#f4ead2", 1.6) + "/></g>";
    if (c.prop === "notebook") s += '<g transform="translate(-60,-150) rotate(8)"><rect x="-18" y="-24" width="34" height="44" rx="3" fill="#5e7f62"' + L("#2e4b42", 1.8) + '/><path d="M-12,-14 h20 M-12,-6 h18 M-12,2 h20" ' + L("#d9e2c8", 1.4) + '/><rect x="-20" y="-24" width="5" height="44" fill="#2e4b42"/></g>';
    if (c.prop === "tablet") s += '<g transform="translate(40,-176) rotate(-10)"><rect x="-34" y="-24" width="68" height="48" rx="7" fill="#2b2f2a"' + L("#14170f", 2) + '/><rect x="-28" y="-18" width="56" height="36" rx="3" fill="#f0b25a"/><path d="M-20,8 l10,-10 l8,6 l12,-14" fill="none"' + L("#1e1a0f", 2) + "/></g>";
    /* head */
    s += '<rect x="-10" y="-298" width="20" height="16" fill="' + c.skin + '"' + L(c.skinD, 1.8) + "/>";
    s += '<g class="head">' + face(c, y) + hairFront(c, y) + "</g>";
    return s;
  }

  ART.figure = function (id, x, y, sc, o) {
    o = o || {};
    return '<g class="person' + (o.hot ? " hot" : "") + '" data-who="' + id + '"' + (o.hot ? ' data-act="talk" tabindex="0" role="button" aria-label="Talk to ' + (o.label || id) + '"' : "") + ' transform="translate(' + x + "," + y + ") scale(" + (o.flip ? -sc : sc) + "," + sc + ')">' + figure(id) + (o.quest ? '<g transform="translate(0,-440)"><g class="quest-mark"><circle r="22" fill="#e8904f"' + L("#5a2a10", 2.4) + '/><text y="9" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="28" fill="#1e1408">!</text></g></g>' : "") + "</g>";
  };
  ART.portrait = function (id) {
    if (!CAST[id]) return "";
    return '<svg viewBox="-75 -410 150 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + figure(id) + "</svg>";
  };
  ART.head = function (id) {
    var c = CAST[id];
    return '<svg viewBox="-48 -380 96 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M-40,-268 C-40,-288 -20,-292 0,-292 C20,-292 40,-288 40,-268 Z" fill="' + c.top + '"' + L(INK, 2) + "/>" + hairBack(c, -322) + face(c, -322) + hairFront(c, -322) + "</svg>";
  };

  /* Junior Ranger field patches */
  var PATCH = {
    fox: function () { return '<path d="M-26,-18 L-14,6 L0,22 L14,6 L26,-18 L12,-6 L0,-10 L-12,-6 Z" fill="#d8723e"' + L("#6a2e12", 2) + '/><path d="M-10,8 L0,22 L10,8 Q0,12 -10,8 Z" fill="#f4ead2"/><circle cx="-7" cy="-1" r="2.6" fill="' + INK + '"/><circle cx="7" cy="-1" r="2.6" fill="' + INK + '"/><circle cx="0" cy="19" r="2.4" fill="' + INK + '"/>'; },
    owl: function () { return '<path d="M-22,24 C-28,0 -24,-22 -14,-26 L-8,-16 L8,-16 L14,-26 C24,-22 28,0 22,24 Z" fill="#9a7a52"' + L("#4a3420", 2) + '/><circle cx="-9" cy="-4" r="9" fill="#f4ead2"' + L("#4a3420", 1.6) + '/><circle cx="9" cy="-4" r="9" fill="#f4ead2"' + L("#4a3420", 1.6) + '/><circle cx="-9" cy="-4" r="4" fill="' + INK + '"/><circle cx="9" cy="-4" r="4" fill="' + INK + '"/><path d="M-3,6 L0,12 L3,6 Z" fill="#d9a648"/><path d="M-12,16 q4,3 8,0 M4,16 q4,3 8,0" fill="none"' + L("#4a3420", 1.4) + "/>"; },
    trout: function () { return '<path d="M-26,0 C-14,-16 12,-16 22,0 C12,16 -14,16 -26,0 Z" fill="#8fa98a"' + L("#2e4b42", 2) + '/><path d="M22,0 L32,-10 L32,10 Z" fill="#8fa98a"' + L("#2e4b42", 2) + '/><path d="M-14,2 C-4,-2 8,-2 16,2" fill="none"' + L("#d48e8a", 4) + '/><circle cx="-16" cy="-3" r="2.4" fill="' + INK + '"/>' + [[-4, -8], [4, -9], [10, -6], [0, 8], [8, 7]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#2e4b42"/>'; }).join(""); },
    fern: function () { var s = '<path d="M0,26 C2,6 -2,-10 6,-26" fill="none"' + L("#2e4b42", 2.4) + "/>"; for (var i = 0; i < 6; i++) { var y = 18 - i * 8, w = 16 - i * 2; s += '<path d="M' + (1 + i * 0.6) + "," + y + " q" + (-w * 0.6) + ",-2 " + (-w) + ",-8 q" + (w * 0.5) + ",0 " + w + ",8 M" + (1 + i * 0.6) + "," + y + " q" + (w * 0.6) + ",-2 " + w + ",-8 q" + (-w * 0.5) + ",0 " + (-w) + ',8" fill="#5a856a"/>'; } return s; }
  };
  ART.patch = function (kind, size) {
    return '<svg viewBox="-50 -50 100 100" width="' + (size || 64) + '" height="' + (size || 64) + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle r="46" fill="#2e4b42"/><circle r="40" fill="#efe4c8"/><circle r="43" fill="none" stroke="#d9a648" stroke-width="2.4" stroke-dasharray="3 3"/>' + (PATCH[kind] || PATCH.fern)() + "</svg>";
  };
  ART.PATCHES = Object.keys(PATCH);
})(this);
