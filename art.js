(function (root) {
  "use strict";
  var ART = root.ART = root.ART || {};
  var C = {
    ink: "#2b3330", cream: "#f4ead2", paper: "#efe4c8",
    pineD: "#2e4b42", pineM: "#3e6253", pineL: "#5a856a", sage: "#8fa98a",
    meadow: "#a9b77e", moss: "#84a065", earth: "#b88d62", path: "#dcc69a",
    water: "#6f9fae", waterL: "#b6d6d8", ochre: "#d9a648", rust: "#b8643f", plum: "#7d5f7a", rose: "#d4908a",
    wood: "#8a5e3c", woodD: "#5e3f28", woodL: "#b0825a", roof: "#4f6b55", stone: "#a49e92"
  };
  ART.C = C;
  function f(n) { return Math.round(n * 10) / 10; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function mix(a, b, t) { return ART.mix ? ART.mix(a, b, t) : a; }
  function line(col, w, op) { return ' stroke="' + col + '" stroke-width="' + (w || 1.4) + '"' + (op != null ? ' stroke-opacity="' + op + '"' : "") + ' stroke-linejoin="round" stroke-linecap="round"'; }

  /* ---------------- nature kit ---------------- */
  function pine(x, y, h, col, r, o) {
    o = o || {};
    var w = h * (o.w || 0.36), tiers = o.tiers || 5, s = "", dark = mix(col, "#14201b", 0.45), lite = mix(col, "#f4ead2", 0.18);
    s += '<path d="M' + f(x - h * 0.025) + "," + f(y) + " L" + f(x - h * 0.02) + "," + f(y - h * 0.16) + " L" + f(x + h * 0.02) + "," + f(y - h * 0.16) + " L" + f(x + h * 0.025) + "," + f(y) + ' Z" fill="' + C.woodD + '"/>';
    for (var i = 0; i < tiers; i++) {
      var t = i / tiers, by = y - h * 0.12 - t * h * 0.72, tw = w * (1 - t * 0.78), th = h * 0.3;
      var d = "M" + f(x) + "," + f(by - th);
      d += " C" + f(x - tw * 0.3) + "," + f(by - th * 0.55) + " " + f(x - tw * 0.8) + "," + f(by - th * 0.15) + " " + f(x - tw) + "," + f(by);
      var sc = 3 + Math.round(tw / 14);
      for (var k = 0; k < sc; k++) { var x0 = x - tw + (2 * tw) * k / sc, x1 = x - tw + (2 * tw) * (k + 1) / sc; d += " Q" + f((x0 + x1) / 2) + "," + f(by + th * 0.13) + " " + f(x1) + "," + f(by); }
      d += " C" + f(x + tw * 0.8) + "," + f(by - th * 0.15) + " " + f(x + tw * 0.3) + "," + f(by - th * 0.55) + " " + f(x) + "," + f(by - th) + " Z";
      s += '<path d="' + d + '" fill="' + col + '"' + (o.outline === false ? "" : line(dark, 1.2, 0.8)) + "/>";
      if (!o.plain) {
        var lc = o.pattern || lite;
        for (var k2 = 1; k2 < 4; k2++) { var px = x - tw * 0.55 + k2 * tw * 0.27; s += '<path d="M' + f(px - tw * 0.12) + "," + f(by - th * 0.14) + " L" + f(px) + "," + f(by - th * 0.32) + " L" + f(px + tw * 0.12) + "," + f(by - th * 0.14) + '" fill="none"' + line(lc, 1, 0.55) + "/>"; }
      }
      if (o.snow) s += '<path d="M' + f(x - tw * 0.7) + "," + f(by - th * 0.05) + " Q" + f(x) + "," + f(by - th * 0.4) + " " + f(x + tw * 0.7) + "," + f(by - th * 0.05) + '" fill="none"' + line("#f6f3ec", 2.4) + "/>";
    }
    return s;
  }
  function fir(x, y, h, col, r, o) { o = o || {}; o.w = 0.22; o.tiers = 7; return pine(x, y, h, col, r, o); }
  function roundTree(x, y, rad, col, r) {
    var dark = mix(col, "#14201b", 0.4), s = '<path d="M' + f(x - rad * 0.08) + "," + f(y) + " L" + f(x - rad * 0.06) + "," + f(y - rad) + " L" + f(x + rad * 0.06) + "," + f(y - rad) + " L" + f(x + rad * 0.08) + "," + f(y) + ' Z" fill="' + C.woodD + '"/>';
    var cy = y - rad * 1.6, d = "", n = 11;
    for (var i = 0; i <= n; i++) { var a = (i / n) * Math.PI * 2, rr = rad * (0.92 + r() * 0.16), px = x + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.9; d += (i ? " Q" + f(x + Math.cos(a - Math.PI / n) * rr * 1.18) + "," + f(cy + Math.sin(a - Math.PI / n) * rr * 1.06) + " " : "M") + f(px) + "," + f(py); }
    s += '<path d="' + d + ' Z" fill="' + col + '"' + line(dark, 1.3, 0.8) + "/>";
    for (var k = 0; k < 9; k++) { var lx = x + (r() - 0.5) * rad * 1.3, ly = cy + (r() - 0.5) * rad * 1.1; s += '<path d="M' + f(lx) + "," + f(ly) + " q3,-5 6,0" + '" fill="none"' + line(mix(col, "#f4ead2", 0.3), 1.2, 0.7) + "/>"; }
    return s;
  }
  function fern(x, y, s, col, r) {
    var out = "", dark = mix(col, "#14201b", 0.35);
    for (var k = 0; k < 5; k++) {
      var ang = -Math.PI / 2 + (k - 2) * 0.42 + (r() - 0.5) * 0.1, L = s * (0.75 + r() * 0.35), ex = x + Math.cos(ang) * L, ey = y + Math.sin(ang) * L * 0.9;
      var cx = x + Math.cos(ang) * L * 0.5 + (k - 2) * s * 0.12, cy = y + Math.sin(ang) * L * 0.5;
      out += '<path d="M' + f(x) + "," + f(y) + " Q" + f(cx) + "," + f(cy) + " " + f(ex) + "," + f(ey) + '" fill="none"' + line(dark, 1.4) + "/>";
      for (var l = 1; l < 9; l++) {
        var t = l / 9, it = 1 - t, lx = it * it * x + 2 * it * t * cx + t * t * ex, ly = it * it * y + 2 * it * t * cy + t * t * ey, ll = s * 0.15 * (1 - t * 0.75);
        out += '<path d="M' + f(lx) + "," + f(ly) + " q" + f(-ll * 0.5) + "," + f(-ll * 0.1) + " " + f(-ll) + "," + f(-ll * 0.75) + " q" + f(ll * 0.2) + "," + f(ll * 0.5) + " " + f(ll) + "," + f(ll * 0.75) + " M" + f(lx) + "," + f(ly) + " q" + f(ll * 0.5) + "," + f(-ll * 0.1) + " " + f(ll) + "," + f(-ll * 0.75) + " q" + f(-ll * 0.2) + "," + f(ll * 0.5) + " " + f(-ll) + "," + f(ll * 0.75) + '" fill="' + col + '"/>';
      }
    }
    return out;
  }
  function grass(x, y, h, col, r) {
    var s = "";
    for (var b = 0; b < 6; b++) { var bx = x + (r() - 0.5) * h * 0.5, lean = (r() - 0.5) * h * 0.6; s += '<path d="M' + f(bx - 2) + "," + f(y) + " Q" + f(bx + lean * 0.3) + "," + f(y - h * 0.5) + " " + f(bx + lean) + "," + f(y - h * (0.7 + r() * 0.4)) + " Q" + f(bx + lean * 0.2 + 1) + "," + f(y - h * 0.45) + " " + f(bx + 2) + "," + f(y) + ' Z" fill="' + col + '"/>'; }
    return s;
  }
  function flower(x, y, col, r, sz) {
    sz = sz || 1;
    var s = '<path d="M' + f(x) + "," + f(y) + " q" + f(-2 * sz) + "," + f(-8 * sz) + " 0," + f(-16 * sz) + '" fill="none"' + line(C.moss, 1.2) + "/>";
    for (var p = 0; p < 5; p++) { var a = p / 5 * Math.PI * 2; s += '<ellipse cx="' + f(x + Math.cos(a) * 3.2 * sz) + '" cy="' + f(y - 16 * sz + Math.sin(a) * 3.2 * sz) + '" rx="' + f(2.6 * sz) + '" ry="' + f(2 * sz) + '" transform="rotate(' + f(a * 57.3) + " " + f(x + Math.cos(a) * 3.2 * sz) + " " + f(y - 16 * sz + Math.sin(a) * 3.2 * sz) + ')" fill="' + col + '"/>'; }
    return s + '<circle cx="' + f(x) + '" cy="' + f(y - 16 * sz) + '" r="' + f(1.8 * sz) + '" fill="' + C.ochre + '"/>';
  }
  function rock(x, y, w, col, r) {
    var h = w * (0.45 + r() * 0.2), dark = mix(col, "#1d2321", 0.45);
    var d = "M" + f(x - w / 2) + "," + f(y) + " C" + f(x - w / 2) + "," + f(y - h * 0.7) + " " + f(x - w * 0.25) + "," + f(y - h) + " " + f(x + w * 0.05) + "," + f(y - h) + " C" + f(x + w * 0.35) + "," + f(y - h) + " " + f(x + w / 2) + "," + f(y - h * 0.5) + " " + f(x + w / 2) + "," + f(y) + " Z";
    var s = '<path d="' + d + '" fill="' + col + '"' + line(dark, 1.3, 0.8) + '/><path d="M' + f(x - w * 0.1) + "," + f(y - h * 0.9) + " q" + f(w * 0.1) + "," + f(h * 0.3) + " " + f(w * 0.05) + "," + f(h * 0.55) + '" fill="none"' + line(dark, 1, 0.6) + "/>";
    for (var k = 0; k < 6; k++) s += '<circle cx="' + f(x - w * 0.3 + r() * w * 0.6) + '" cy="' + f(y - h * (0.4 + r() * 0.5)) + '" r="' + f(1 + r() * 1.8) + '" fill="' + (r() < 0.5 ? "#c9c27a" : "#d9a648") + '" opacity=".8"/>';
    return s;
  }
  function mountains(y, n, h, col, r, o) {
    o = o || {};
    var pts = [[-20, y]], x = -20, s = "", dark = mix(col, "#1d2321", 0.3), lite = mix(col, "#f4ead2", 0.35);
    for (var i = 0; i < n; i++) { var w = 1640 / n; pts.push([x + w * (0.35 + r() * 0.3), y - h * (0.55 + r() * 0.45)]); x += w; pts.push([x, y - h * (0.15 + r() * 0.25)]); }
    pts.push([1620, y]);
    var d = "M" + pts.map(function (p) { return f(p[0]) + "," + f(p[1]); }).join(" L") + " L1620,920 L-20,920 Z";
    s += '<path d="' + d + '" fill="' + col + '"' + line(dark, 1.3, 0.55) + "/>";
    for (i = 1; i < pts.length - 1; i += 2) {
      var pk = pts[i], lft = pts[i - 1], rgt = pts[i + 1];
      for (var k = 1; k < 5; k++) { var t = k / 5; s += '<path d="M' + f(pk[0] + (rgt[0] - pk[0]) * t * 0.5) + "," + f(pk[1] + (rgt[1] - pk[1]) * t * 0.5) + " Q" + f(pk[0] + (rgt[0] - pk[0]) * t * 0.4) + "," + f(pk[1] + h * 0.3 * t + 10) + " " + f(pk[0] + (rgt[0] - pk[0]) * t * 0.2) + "," + f(pk[1] + h * 0.55 * t + 20) + '" fill="none"' + line(dark, 1, 0.35) + "/>"; }
      if (o.snow && pk[1] < y - h * 0.62) {
        var sn = "M" + f(pk[0]) + "," + f(pk[1]) + " L" + f(pk[0] + (rgt[0] - pk[0]) * 0.22) + "," + f(pk[1] + (rgt[1] - pk[1]) * 0.22);
        for (var z = 0; z < 4; z++) sn += " L" + f(pk[0] + (rgt[0] - pk[0]) * (0.18 - z * 0.1)) + "," + f(pk[1] + (rgt[1] - pk[1]) * 0.22 + (z % 2 ? -4 : 8));
        sn += " L" + f(pk[0] + (lft[0] - pk[0]) * 0.2) + "," + f(pk[1] + (lft[1] - pk[1]) * 0.2) + " Z";
        s += '<path d="' + sn + '" fill="#f5f1e7"' + line(lite, 1, 0.7) + "/>";
      }
    }
    return s;
  }
  function hillBand(y, amp, col, r, o) {
    o = o || {};
    var d = "M-20," + f(y), pts = [], dark = mix(col, "#14201b", 0.35);
    for (var x = -20; x <= 1640; x += 80) { var yy = y - amp * (0.5 + 0.5 * Math.sin(x / 260 + (o.ph || 0))) - r() * amp * 0.25; pts.push([x, yy]); }
    pts.forEach(function (p, i) { if (i) { var q = pts[i - 1]; d += " Q" + f(q[0] + 40) + "," + f(q[1]) + " " + f((q[0] + p[0]) / 2 + 20) + "," + f((q[1] + p[1]) / 2); } else d = "M" + f(p[0]) + "," + f(p[1]); });
    d += " L1640,920 L-20,920 Z";
    var s = '<path d="' + d + '" fill="' + col + '"' + line(dark, 1.2, 0.5) + "/>";
    if (o.contours) for (var c = 1; c < 4; c++) { var dd = ""; pts.forEach(function (p, i) { dd += (i ? " L" : "M") + f(p[0]) + "," + f(p[1] + c * 16 + Math.sin(p[0] / 90 + c) * 4); }); s += '<path d="' + dd + '" fill="none"' + line(dark, 1, 0.22) + "/>"; }
    return { svg: s, pts: pts };
  }
  function yAt(pts, x) { for (var i = 1; i < pts.length; i++) if (pts[i][0] >= x) { var a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return pts[pts.length - 1][1]; }
  function cloud(x, y, w, col, o) {
    o = o || {};
    var h = w * 0.16, d = "M" + f(x - w / 2) + "," + f(y) + " Q" + f(x - w * 0.42) + "," + f(y - h * 1.2) + " " + f(x - w * 0.25) + "," + f(y - h * 0.8) + " Q" + f(x - w * 0.12) + "," + f(y - h * 2.2) + " " + f(x + w * 0.08) + "," + f(y - h * 1.2) + " Q" + f(x + w * 0.28) + "," + f(y - h * 1.9) + " " + f(x + w * 0.36) + "," + f(y - h * 0.6) + " Q" + f(x + w * 0.5) + "," + f(y - h * 0.5) + " " + f(x + w / 2) + "," + f(y) + " Z";
    var s = '<g class="drift"' + (o.dur ? ' style="animation-duration:' + o.dur + 's"' : "") + '><path d="' + d + '" fill="' + col + '"' + line(mix(col, "#7d6f80", 0.35), 1.2, 0.55) + "/>";
    s += '<path d="M' + f(x - w * 0.3) + "," + f(y - h * 0.35) + " q" + f(w * 0.08) + "," + f(-h * 0.5) + " " + f(w * 0.18) + "," + f(-h * 0.1) + " q" + f(w * 0.06) + "," + f(h * 0.3) + " " + f(-w * 0.02) + "," + f(h * 0.25) + '" fill="none"' + line(mix(col, "#7d6f80", 0.35), 1.1, 0.45) + "/>";
    return s + "</g>";
  }
  function sun(x, y, rad, col) {
    var s = "";
    for (var i = 4; i >= 1; i--) s += '<circle cx="' + x + '" cy="' + y + '" r="' + f(rad * (1 + i * 0.45)) + '" fill="' + col + '" opacity="' + f(0.07 + (4 - i) * 0.03) + '"/>';
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + col + '"/>';
    for (i = 0; i < 3; i++) s += '<circle cx="' + x + '" cy="' + y + '" r="' + f(rad * (1.25 + i * 0.35)) + '" fill="none"' + line(col, 1.2, 0.5 - i * 0.12) + ' stroke-dasharray="' + (2 + i * 2) + " " + (6 + i * 3) + '"/>';
    return s;
  }
  function stars(n, maxY, r) { var s = ""; for (var i = 0; i < n; i++) { var x = r() * 1600, y = r() * maxY, z = 0.8 + r() * 1.8, o = (0.3 + r() * 0.6) * (1 - y / maxY); s += r() < 0.15 ? '<path d="M' + f(x) + "," + f(y - z * 2.5) + " L" + f(x + z * 0.6) + "," + f(y - z * 0.6) + " L" + f(x + z * 2.5) + "," + f(y) + " L" + f(x + z * 0.6) + "," + f(y + z * 0.6) + " L" + f(x) + "," + f(y + z * 2.5) + " L" + f(x - z * 0.6) + "," + f(y + z * 0.6) + " L" + f(x - z * 2.5) + "," + f(y) + " L" + f(x - z * 0.6) + "," + f(y - z * 0.6) + ' Z" fill="#fff6dc" opacity="' + f(o) + '"/>' : '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(z * 0.6) + '" fill="#fff6dc" opacity="' + f(o) + '"/>'; } return s; }
  function mist(y, h, col, op) { return '<g class="mist"><path d="M-40,' + f(y) + " C300," + f(y - h) + " 600," + f(y + h) + " 900," + f(y) + " S1400," + f(y - h) + " 1660," + f(y) + " L1660," + f(y + h * 0.9) + " C1300," + f(y + h * 1.8) + " 900," + f(y + h * 0.2) + " 600," + f(y + h * 1.1) + " S100," + f(y + h * 1.4) + " -40," + f(y + h * 0.8) + ' Z" fill="' + col + '" opacity="' + (op || 0.35) + '"/></g>'; }
  function water(x, y, w, h, col, r) {
    var s = '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(w / 2) + '" ry="' + f(h / 2) + '" fill="' + col + '"' + line(mix(col, "#14201b", 0.35), 1.3, 0.6) + "/>";
    for (var i = 0; i < 14; i++) { var px = x + (r() - 0.5) * w * 0.8, py = y + (r() - 0.5) * h * 0.7, l = 10 + r() * 30; s += '<path d="M' + f(px - l / 2) + "," + f(py) + " q" + f(l / 4) + ",-3 " + f(l / 2) + ",0 t" + f(l / 2) + ',0" fill="none"' + line("#f4f1e6", 1.2, 0.55) + "/>"; }
    return s;
  }

  /* ---------------- built things ---------------- */
  function cabin(x, y, sc, o) {
    o = o || {};
    var dusk = o.dusk, s = '<g transform="translate(' + x + "," + y + ") scale(" + sc + ')">';
    var glow = dusk ? "#ffd27e" : "#f2e3b8";
    s += '<path d="M-260,0 L-260,-170 L260,-170 L260,0 Z" fill="' + C.wood + '"' + line(C.woodD, 2) + "/>";
    for (var i = 0; i < 9; i++) { var ly = -10 - i * 18.5; s += '<path d="M-262,' + ly + " L262," + ly + '"' + line(C.woodD, 1.4, 0.7) + '/><circle cx="-262" cy="' + (ly - 9) + '" r="9" fill="' + C.woodL + '"' + line(C.woodD, 1.3) + '/><circle cx="262" cy="' + (ly - 9) + '" r="9" fill="' + C.woodL + '"' + line(C.woodD, 1.3) + "/>"; }
    s += '<path d="M180,-170 L180,-300 L230,-300 L230,-170 Z" fill="' + C.stone + '"' + line(C.woodD, 1.6) + "/>";
    for (i = 0; i < 6; i++) s += '<path d="M' + (182 + (i % 2) * 12) + "," + (-180 - i * 20) + " h22" + '"' + line("#7c766b", 1.2, 0.8) + "/>";
    s += '<g class="smoke"><circle cx="205" cy="-320" r="14" fill="#efe9dc" opacity=".55"/><circle cx="220" cy="-350" r="18" fill="#efe9dc" opacity=".4"/><circle cx="240" cy="-385" r="22" fill="#efe9dc" opacity=".25"/></g>';
    s += '<path d="M-300,-160 L0,-300 L300,-160 Z" fill="' + C.roof + '"' + line("#2c3d31", 2) + "/>";
    for (i = 1; i < 6; i++) { var t = i / 6; s += '<path d="M' + f(-300 + 300 * t * 0.0 - 300 * (1 - t) * 0 + (-300) * (1 - t) * 0) + "," + 0 + '"/>'; s += '<path d="M' + f(-300 * (1 - t)) + "," + f(-160 - 140 * t) + " L" + f(300 * (1 - t)) + "," + f(-160 - 140 * t) + '"' + line("#2c3d31", 1.2, 0.5) + ' stroke-dasharray="14 6"/>'; }
    s += '<path d="M-300,-160 L0,-300 L300,-160" fill="none"' + line("#2c3d31", 5) + "/>";
    s += '<rect x="-150" y="-268" width="300" height="56" rx="6" fill="#4a3322"' + line("#2b1d12", 2) + '/><rect x="-142" y="-260" width="284" height="40" rx="4" fill="none"' + line("#d9c08a", 1.5) + "/>";
    s += '<text x="0" y="-241" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="21" fill="#f1e2bc" letter-spacing="2">SILVER PINE</text><text x="0" y="-222" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="600" font-size="13" fill="#e6d3a6" letter-spacing="3">RANGER STATION</text>';
    [[-185, -125], [100, -125]].forEach(function (w) {
      s += '<rect x="' + w[0] + '" y="' + w[1] + '" width="86" height="70" fill="' + glow + '"' + line(C.woodD, 3) + '/><path d="M' + (w[0] + 43) + "," + w[1] + " v70 M" + w[0] + "," + (w[1] + 35) + " h86" + '"' + line(C.woodD, 2.4) + "/>";
      s += '<path d="M' + (w[0] - 8) + "," + (w[1] + 76) + " h102" + '"' + line(C.woodD, 5) + "/>";
      for (var fl = 0; fl < 5; fl++) s += flower(w[0] + 8 + fl * 18, w[1] + 76, [C.rose, C.ochre, "#f4ead2"][fl % 3], rng(fl + 3), 0.8);
    });
    s += '<rect x="-38" y="-140" width="76" height="140" rx="3" fill="#6b4630"' + line(C.woodD, 2.4) + '/><rect x="-28" y="-128" width="56" height="50" fill="' + glow + '" opacity=".8"' + line(C.woodD, 1.6) + '/><circle cx="24" cy="-66" r="4" fill="' + C.ochre + '"/>';
    s += '<path d="M-300,0 L300,0 L300,16 L-300,16 Z" fill="' + C.woodL + '"' + line(C.woodD, 1.6) + "/>";
    [-290, -120, 120, 290].forEach(function (px) { s += '<rect x="' + (px - 6) + '" y="-176" width="12" height="176" fill="' + C.woodL + '"' + line(C.woodD, 1.6) + "/>"; });
    s += '<path d="M-310,-176 L310,-176 L330,-158 L-330,-158 Z" fill="#5f7a63"' + line("#2c3d31", 1.6) + "/>";
    if (dusk) s += '<ellipse cx="0" cy="40" rx="260" ry="30" fill="#ffd27e" opacity=".18"/>';
    return s + "</g>";
  }
  function signpost(x, y, items) {
    var s = '<g transform="translate(' + x + "," + y + ')"><rect x="-6" y="-170" width="12" height="170" fill="' + C.woodL + '"' + line(C.woodD, 1.6) + "/>";
    items.forEach(function (it, i) {
      var yy = -160 + i * 42, dir = it[1];
      var d = dir > 0 ? "M-8," + yy + " L120," + yy + " L138," + (yy + 15) + " L120," + (yy + 30) + " L-8," + (yy + 30) + " Z" : "M8," + yy + " L-120," + yy + " L-138," + (yy + 15) + " L-120," + (yy + 30) + " L8," + (yy + 30) + " Z";
      s += '<path d="' + d + '" fill="#6d4a30"' + line("#3a2618", 1.6) + '/><text x="' + (dir > 0 ? 56 : -56) + '" y="' + (yy + 20) + '" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="600" font-size="13" fill="#f1e2bc">' + it[0] + "</text>";
    });
    return s + "</g>";
  }
  function board(x, y) {
    var s = '<g transform="translate(' + x + "," + y + ')"><rect x="-6" y="-200" width="10" height="200" fill="' + C.woodD + '"/><rect x="146" y="-200" width="10" height="200" fill="' + C.woodD + '"/>';
    s += '<path d="M-24,-226 L176,-226 L190,-208 L-38,-208 Z" fill="' + C.roof + '"' + line("#2c3d31", 1.6) + '/><rect x="-14" y="-206" width="178" height="120" fill="#c69e6a"' + line(C.woodD, 2) + "/>";
    s += '<rect x="-2" y="-196" width="70" height="90" fill="#f6efdc" transform="rotate(-3 33 -150)"' + line("#a89878", 1) + '/><text x="33" y="-176" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="11" font-weight="700" fill="#2b3330" transform="rotate(-3 33 -150)">ROUTE 9</text><text x="33" y="-162" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="8" fill="#2b3330" transform="rotate(-3 33 -150)">public vote</text><text x="33" y="-150" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="8" fill="#2b3330" transform="rotate(-3 33 -150)">Dec 9 · 7 pm</text>';
    s += '<rect x="78" y="-194" width="74" height="54" fill="#e9dcc0" transform="rotate(4 115 -167)"' + line("#a89878", 1) + '/><path d="M86,-182 h56 M86,-172 h50 M86,-162 h54 M86,-152 h40" transform="rotate(4 115 -167)"' + line("#8a7e66", 1.4) + "/>";
    s += '<rect x="84" y="-134" width="60" height="40" fill="#f2d7b8" transform="rotate(-2 114 -114)"' + line("#a89878", 1) + '/><text x="114" y="-110" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="9" font-weight="700" fill="#7a3f22" transform="rotate(-2 114 -114)">BEAR AWARE</text>';
    [[33, -194], [115, -192], [114, -132]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + C.rust + '"/>'; });
    return s + "</g>";
  }
  function flagpole(x, y, dusk) { return '<g transform="translate(' + x + "," + y + ')"><rect x="-3" y="-330" width="6" height="330" fill="#cfccc2"' + line("#8a877e", 1) + '/><circle cx="0" cy="-334" r="6" fill="' + C.ochre + '"/><g class="flag"><path d="M3,-326 C40,-336 70,-316 104,-326 L104,-268 C70,-258 40,-278 3,-268 Z" fill="#4d6a86"' + line("#2d3f52", 1.4) + '/><path d="M3,-305 C40,-315 70,-295 104,-305" fill="none"' + line("#f4ead2", 2.4, 0.7) + "/></g></g>"; }
  function bin(x, y) { return '<g transform="translate(' + x + "," + y + ')"><rect x="-26" y="-62" width="52" height="62" rx="4" fill="#5d6b5a"' + line("#2f3a2e", 1.6) + '/><rect x="-30" y="-70" width="60" height="12" rx="3" fill="#4b5848"' + line("#2f3a2e", 1.4) + '/><path d="M-14,-40 h28" ' + line("#cfd7c6", 2) + '/><text x="0" y="-22" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="7" fill="#e6eadf">BEAR-PROOF</text></g>'; }

  function cameraTrap(x, y, sc, o) {
    o = o || {};
    var s = '<g class="hot cam" data-act="camera" transform="translate(' + x + "," + y + ") scale(" + sc + ')" tabindex="0" role="button" aria-label="Open trail camera ' + (o.id || "") + '">';
    s += '<rect x="-46" y="-6" width="92" height="18" rx="4" fill="#2f3127"' + line("#1a1b15", 1.4) + "/>";
    s += '<rect x="-34" y="-60" width="68" height="96" rx="10" fill="#5a603f"' + line("#2b2e1e", 2) + "/>";
    for (var i = 0; i < 6; i++) s += '<path d="M' + (-30 + i * 12) + ",-56 l8,10 M" + (-28 + i * 12) + ",14 l8,10" + '"' + line("#4a5034", 2, 0.8) + "/>";
    s += '<rect x="-24" y="-46" width="48" height="26" rx="5" fill="#2b2b22"/>';
    for (i = 0; i < 12; i++) s += '<circle cx="' + (-18 + (i % 6) * 7.2) + '" cy="' + (-40 + Math.floor(i / 6) * 12) + '" r="2.4" fill="#4a3a3a"/>';
    s += '<circle cx="0" cy="2" r="13" fill="#1a1a16"' + line("#7a7f62", 2.4) + '/><circle cx="-4" cy="-2" r="4" fill="#6d8aa0" opacity=".7"/>';
    s += '<circle class="led" cx="22" cy="-8" r="3.6" fill="#ff4a3a"/>';
    s += '<rect x="-14" y="22" width="28" height="8" rx="2" fill="#3c4128"/>';
    if (o.label !== false) s += '<g transform="translate(0,60)"><rect x="-40" y="-14" width="80" height="24" rx="12" fill="#f4ead2"' + line(C.ink, 1.4) + '/><text x="0" y="3" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="500" fill="#2b3330">' + (o.id || "") + "</text></g>";
    if (o.done) s += '<g transform="translate(34,-62)"><circle r="14" fill="#7a9a5a"' + line("#2f3a2e", 1.6) + '/><path d="M-6,0 l4,5 l8,-9" fill="none"' + line("#f4ead2", 2.6) + "/></g>";
    return s + "</g>";
  }

  /* ---------------- scenes ---------------- */
  function svgWrap(inner, defs, cls) { return '<svg class="scene ' + (cls || "") + '" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>' + (defs || "") + "</defs>" + inner + "</svg>"; }
  function skyDefs(id, stops) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join("") + "</linearGradient>"; }

  function titleScene() {
    var r = rng(11), s = "";
    s += '<rect width="1600" height="900" fill="url(#skyT)"/>' + stars(90, 300, r);
    s += sun(1060, 470, 70, "#ffe4b0");
    s += cloud(260, 210, 300, "#f1d2c8", { dur: 90 }) + cloud(1320, 160, 360, "#f3d9cc", { dur: 120 }) + cloud(820, 300, 220, "#efcbbf", { dur: 100 });
    s += mountains(560, 6, 300, "#9aa9b6", r, { snow: true });
    s += mountains(600, 8, 190, "#7d8fa0", r, { snow: true });
    s += mist(540, 14, "#f6dccb", 0.5) + mist(575, 10, "#f2d3c6", 0.4);
    var h1 = hillBand(640, 70, "#5f7f78", r, { contours: true, ph: 1 }); s += h1.svg;
    for (var x = -10; x < 1620; x += 13 + r() * 10) s += pine(x, yAt(h1.pts, x) + 26 + r() * 30, 40 + r() * 30, r() < 0.5 ? "#456b62" : "#3d5f58", r, { plain: true });
    s += water(800, 760, 900, 120, "#7aa6b3", r);
    s += '<path d="M380,760 Q800,690 1220,760" fill="none"' + line("#f6e3c6", 2, 0.5) + "/>";
    s += cabin(1130, 712, 0.16, {});
    var h2 = hillBand(770, 60, "#4e6e5e", r, { ph: 2.5 }); s += '<g>' + h2.svg.replace(/L1640,920 L-20,920 Z/, "L1640,920 L-20,920 Z") + "</g>";
    for (x = -20; x < 520; x += 22 + r() * 14) s += pine(x, yAt(h2.pts, x) + 40 + r() * 40, 90 + r() * 60, r() < 0.5 ? C.pineM : C.pineD, r);
    for (x = 1180; x < 1640; x += 22 + r() * 14) s += pine(x, yAt(h2.pts, x) + 40 + r() * 40, 90 + r() * 60, r() < 0.5 ? C.pineM : C.pineD, r);
    s += mist(800, 30, "#f6e3d0", 0.3);
    s += '<path d="M-20,860 Q400,820 800,850 T1620,840 L1620,920 L-20,920 Z" fill="#3c5a49"/>';
    s += '<g class="sway">' + pine(80, 940, 520, "#2c4a40", r) + pine(230, 950, 380, "#36574a", r) + pine(1500, 950, 560, "#2c4a40", r) + pine(1360, 960, 360, "#36574a", r) + "</g>";
    for (var i = 0; i < 30; i++) s += '<g class="sway s' + (i % 3) + '">' + fern(r() * 1600, 905 + r() * 10, 60 + r() * 60, i % 2 ? "#7a9c5e" : "#68895a", r) + "</g>";
    for (i = 0; i < 30; i++) s += flower(r() * 1600, 890 + r() * 14, [C.rose, "#f4ead2", C.ochre, "#c9b8d8"][i % 4], r, 0.9 + r() * 0.5);
    s += '<g class="birds"><path d="M600,240 q8,-8 16,0 q8,-8 16,0 M660,270 q6,-6 12,0 q6,-6 12,0 M560,280 q5,-5 10,0 q5,-5 10,0" fill="none"' + line("#4a4e63", 1.8) + "/></g>";
    return svgWrap(s, skyDefs("skyT", [[0, "#2f3d63"], [0.32, "#6e6a8f"], [0.55, "#d79e98"], [0.72, "#f3cfa8"], [1, "#f7e2c0"]]), "title");
  }

  function trailheadScene(o) {
    o = o || {};
    var dusk = !!o.dusk, r = rng(23), s = "";
    s += '<rect width="1600" height="900" fill="url(#' + (dusk ? "skyD" : "skyM") + ')"/>';
    if (dusk) { s += stars(70, 260, r) + sun(300, 470, 60, "#ffcf98"); } else s += sun(1340, 170, 52, "#fff1cc");
    s += cloud(420, 170, 280, dusk ? "#e7b7aa" : "#f8f2e6", { dur: 110 }) + cloud(1100, 120, 330, dusk ? "#e3aea2" : "#fbf6ec", { dur: 140 });
    s += mountains(430, 5, 240, dusk ? "#8c88a6" : "#a7b8bf", r, { snow: true });
    s += mist(420, 12, dusk ? "#e8b7a4" : "#f4f0e4", 0.5);
    var h1 = hillBand(500, 50, dusk ? "#566a72" : "#6d8f80", r, { contours: true }); s += h1.svg;
    for (var x = -10; x < 1620; x += 16 + r() * 10) s += pine(x, yAt(h1.pts, x) + 30 + r() * 30, 70 + r() * 40, dusk ? (r() < 0.5 ? "#3d4f55" : "#34464c") : (r() < 0.5 ? "#4a7262" : "#3f6556"), r, { plain: true });
    s += '<path d="M-20,600 Q800,560 1620,600 L1620,920 L-20,920 Z" fill="' + (dusk ? "#6c7a5c" : "#a6b57c") + '"' + line("#4b5a3e", 1.4, 0.5) + "/>";
    for (var c = 0; c < 4; c++) s += '<path d="M-20,' + (640 + c * 50) + " Q800," + (610 + c * 50) + " 1620," + (640 + c * 50) + '" fill="none"' + line(dusk ? "#56634a" : "#8a9c66", 1.2, 0.5) + ' stroke-dasharray="3 9"/>';
    s += '<path d="M700,900 C760,780 820,700 760,620 C740,600 700,596 640,598 L700,598 C800,600 860,640 880,700 C900,780 900,860 960,900 Z" fill="' + (dusk ? "#a99a7a" : C.path) + '"' + line("#9c8460", 1.3, 0.6) + "/>";
    for (x = -10; x < 400; x += 30 + r() * 20) s += pine(x, 610 + r() * 20, 150 + r() * 80, dusk ? "#30434a" : C.pineM, r);
    s += cabin(470, 640, 0.92, { dusk: dusk });
    s += flagpole(820, 650, dusk);
    for (x = 1380; x < 1640; x += 34 + r() * 20) s += pine(x, 640 + r() * 30, 180 + r() * 90, dusk ? "#30434a" : C.pineD, r);
    for (var t2 = 0; t2 < 160; t2++) { var gx2 = r() * 1600, gy2 = 620 + r() * 270; s += '<path d="M' + f(gx2) + "," + f(gy2) + " q2,-7 4,0 q2,-6 4,0" + '" fill="none"' + line(dusk ? "#56634a" : "#7f9150", 1.2, 0.7) + "/>"; }
    s += '<g class="hot" data-act="look" data-msg="board" tabindex="0" role="button" aria-label="Read the bulletin board">' + board(1210, 690) + "</g>";
    s += signpost(1050, 720, [["Lake Agnes 1.2 mi", 1], ["Pika Rocks 3.4 mi", 1], ["Route 9 2.1 mi", -1]]);
    s += '<g class="hot" data-act="look" data-msg="bertha" tabindex="0" role="button" aria-label="Look at the thermos on the porch rail">' + '<g transform="translate(250,560)"><rect x="-10" y="-34" width="20" height="34" rx="4" fill="#3d6b8c"' + line("#203a4c", 1.4) + '/><rect x="-11" y="-40" width="22" height="8" rx="2" fill="#2c4f68"/><path d="M-6,-24 h12" ' + line("#f4ead2", 2) + "/></g></g>";
    s += bin(1470, 760);
    for (var i = 0; i < 30; i++) s += '<g class="sway s' + (i % 3) + '">' + grass(r() * 1600, 880 + r() * 30, 30 + r() * 30, dusk ? "#56633f" : (i % 2 ? "#7f9a52" : "#94a964"), r) + "</g>";
    for (i = 0; i < 26; i++) s += flower(r() * 1600, 860 + r() * 40, [C.rose, "#f4ead2", C.ochre, "#c9b8d8"][i % 4], r, 1 + r() * 0.4);
    if (dusk) for (i = 0; i < 30; i++) s += '<circle class="firefly f' + (i % 4) + '" cx="' + f(r() * 1600) + '" cy="' + f(560 + r() * 320) + '" r="' + f(2 + r() * 2) + '" fill="#ffe89a"/>';
    return svgWrap(s, skyDefs("skyM", [[0, "#8fb7cf"], [0.45, "#cfe0de"], [0.7, "#f3ecd8"]]) + skyDefs("skyD", [[0, "#24304f"], [0.4, "#6f5f84"], [0.62, "#d58f7f"], [0.75, "#f0bd90"]]), "trailhead");
  }

  function stationScene(o) {
    o = o || {};
    var r = rng(31), s = "";
    s += '<rect width="1600" height="900" fill="#b8875a"/>';
    for (var x = 0; x < 1600; x += 64) { s += '<rect x="' + x + '" y="0" width="64" height="660" fill="' + (x % 128 ? "#b5845a" : "#bb8b60") + '"' + line("#6e4a2e", 1.4, 0.6) + "/>"; for (var k = 0; k < 4; k++) s += '<path d="M' + f(x + 10 + r() * 44) + "," + f(r() * 600) + " q" + f((r() - 0.5) * 10) + ",40 0,80" + '" fill="none"' + line("#8a6040", 1, 0.45) + "/>"; s += '<circle cx="' + f(x + 32) + '" cy="' + f(40 + r() * 560) + '" r="' + f(3 + r() * 4) + '" fill="none"' + line("#7a5236", 1.2, 0.5) + "/>"; }
    s += '<rect x="0" y="0" width="1600" height="40" fill="#7a5236"/><rect x="0" y="640" width="1600" height="26" fill="#6e4a2e"/>';
    s += '<path d="M0,666 L1600,666 L1600,900 L0,900 Z" fill="#8a603e"/>';
    for (var y = 690; y < 900; y += 38) s += '<path d="M0,' + y + " H1600" + '"' + line("#5e3f28", 1.4, 0.6) + "/>";
    s += '<ellipse cx="800" cy="800" rx="520" ry="80" fill="#7d5f7a"' + line("#4a3448", 2) + '/><ellipse cx="800" cy="800" rx="470" ry="62" fill="none"' + line("#d9a648", 3, 0.8) + ' stroke-dasharray="18 10"/><ellipse cx="800" cy="800" rx="380" ry="44" fill="#a3627a" opacity=".6"/>';
    /* window */
    s += '<g transform="translate(110,120)"><rect x="0" y="0" width="300" height="250" fill="#cfe2e2"/><clipPath id="winC"><rect x="0" y="0" width="300" height="250"/></clipPath><g clip-path="url(#winC)"><rect width="300" height="250" fill="#bcd6dc"/>';
    s += '<path d="M0,170 L60,90 L110,140 L170,70 L240,150 L300,110 L300,250 L0,250 Z" fill="#9fb5bf"/><path d="M160,80 L170,70 L182,84 L174,82 L166,88 Z" fill="#f6f3ec"/>';
    for (x = -10; x < 320; x += 26) s += pine(x, 260, 90 + r() * 60, r() < 0.5 ? C.pineM : C.pineD, r, { plain: true });
    s += '</g><rect x="0" y="0" width="300" height="250" fill="none"' + line("#5e3f28", 12) + '/><path d="M150,0 v250 M0,125 h300" ' + line("#5e3f28", 8) + "/>";
    s += '<path d="M-20,-20 C40,40 30,180 -10,270" fill="#c5664a"' + line("#7a3a26", 1.6) + '/><path d="M320,-20 C260,40 270,180 310,270" fill="#c5664a"' + line("#7a3a26", 1.6) + '/><rect x="-30" y="-30" width="360" height="14" rx="7" fill="#5e3f28"/>';
    for (k = 0; k < 6; k++) s += '<path d="M' + (-14 + k * 3) + "," + (20 + k * 40) + " q8,6 0,12" + '" fill="none"' + line("#f4ead2", 1.4, 0.7) + "/>";
    s += "</g>";
    /* corkboard */
    s += '<g class="hot" data-act="look" data-msg="cork" tabindex="0" role="button" aria-label="Look at the corkboard"><g transform="translate(560,110)"><rect x="0" y="0" width="460" height="300" rx="6" fill="#c9a06c"' + line("#5e3f28", 10) + "/>";
    for (k = 0; k < 120; k++) s += '<circle cx="' + f(10 + r() * 440) + '" cy="' + f(10 + r() * 280) + '" r="1.2" fill="#a77f4f" opacity=".7"/>';
    s += '<rect x="22" y="22" width="200" height="150" fill="#efe4c8" transform="rotate(-2 122 97)"' + line("#8a7e66", 1) + '/><g transform="rotate(-2 122 97)">' + '<path d="M40,150 Q80,60 140,110 T210,60" fill="none"' + line("#6f9fae", 6, 0.8) + '/><ellipse cx="110" cy="110" rx="34" ry="18" fill="#9cc2c8"/><path d="M40,40 L60,30 L80,50 M120,40 l10,-12 l12,14" fill="none"' + line("#7d8fa0", 2) + '/><text x="122" y="164" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="11" font-weight="700" fill="#2b3330">SILVER PINE</text></g>';
    s += '<g transform="rotate(4 330 90)"><rect x="262" y="26" width="140" height="120" fill="#fbf8ef"' + line("#8a7e66", 1) + '/><rect x="270" y="34" width="124" height="90" fill="#2e2e2e"/>' + (ART.cat ? '<g transform="translate(326,118) scale(0.62)" style="filter:grayscale(1)">' + ART.cat("lynx", { legs: 0.78, paws: 0.84, tufts: 0.86, spots: 0.14, coat: 0.22 }, { night: true, pose: 0.2, seed: 5 }).svg + '</g><circle cx="359" cy="79" r="3" fill="#fff"/><circle cx="356" cy="79" r="2.4" fill="#fff"/>' : "") + '<text x="332" y="140" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-style="italic" font-size="11" fill="#5a5340">Juniper · Feb 2019</text></g>';
    s += '<rect x="250" y="176" width="90" height="70" fill="#f6dfa8" transform="rotate(-5 295 211)"/><path d="M262,196 h60 M262,208 h50 M262,220 h56" transform="rotate(-5 295 211)" ' + line("#8a6a35", 1.4) + "/>";
    s += '<rect x="360" y="170" width="76" height="96" fill="#fbf8ef" transform="rotate(3 398 218)"' + line("#8a7e66", 1) + '/><rect x="366" y="176" width="64" height="58" fill="#7f8f73" transform="rotate(3 398 218)"/>';
    s += '<rect x="40" y="200" width="160" height="80" fill="#e9dcc0" transform="rotate(1 120 240)"/><text x="120" y="230" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="14" font-weight="700" fill="#2b3330" transform="rotate(1 120 240)">LYNX WATCH</text><text x="120" y="250" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="10" fill="#2b3330" transform="rotate(1 120 240)">last confirmed: 2019</text>';
    [[122, 26], [332, 30], [295, 180], [398, 172], [120, 204]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + C.rust + '"' + line("#5a2a18", 1) + "/>"; });
    s += "</g></g>";
    /* shelves */
    s += '<g transform="translate(1100,90)"><rect x="0" y="120" width="400" height="16" fill="#6e4a2e"/><rect x="0" y="260" width="400" height="16" fill="#6e4a2e"/>';
    for (k = 0; k < 7; k++) s += '<rect x="' + (20 + k * 26) + '" y="' + (40 + (k % 3) * 8) + '" width="22" height="' + (80 - (k % 3) * 8) + '" fill="' + [C.rust, C.roof, C.ochre, C.plum, "#4d6a86", C.rust, C.sage][k] + '"' + line(C.ink, 1.2, 0.7) + "/>";
    s += '<g class="hot" data-act="look" data-msg="jars" tabindex="0" role="button" aria-label="Look at the jars of SD cards">';
    for (k = 0; k < 3; k++) { var jx = 230 + k * 56; s += '<rect x="' + jx + '" y="186" width="44" height="74" rx="8" fill="#d8e6e2" opacity=".75"' + line("#5a6b66", 1.4) + '/><rect x="' + (jx - 2) + '" y="178" width="48" height="12" rx="3" fill="' + C.ochre + '"/>'; for (var q = 0; q < 6; q++) s += '<rect x="' + (jx + 6 + (q % 3) * 11) + '" y="' + (226 + Math.floor(q / 3) * 14) + '" width="9" height="12" rx="1" fill="' + ["#2b3330", "#4d6a86", "#b8643f"][q % 3] + '"/>'; }
    s += "</g>";
    s += '<path d="M20,256 C30,200 60,190 80,256 Z" fill="' + C.pineM + '"/><rect x="34" y="226" width="34" height="32" rx="4" fill="' + C.rust + '"/></g>';
    /* desk */
    s += '<g transform="translate(1040,520)"><rect x="0" y="0" width="520" height="30" fill="#7a5236"' + line("#3e2a1a", 2) + '/><rect x="20" y="30" width="24" height="230" fill="#6e4a2e"/><rect x="476" y="30" width="24" height="230" fill="#6e4a2e"/><rect x="300" y="30" width="190" height="120" fill="#7a5236"' + line("#3e2a1a", 1.6) + '/><rect x="310" y="60" width="170" height="2" fill="#3e2a1a"/><circle cx="395" cy="48" r="5" fill="' + C.ochre + '"/>';
    s += '<g class="hot" data-act="kit" tabindex="0" role="button" aria-label="Open Field Kit on the tablet"><rect x="120" y="-70" width="150" height="74" rx="10" fill="#2b2f2a" transform="rotate(-6 195 -33)"' + line("#14170f", 2) + '/><rect x="130" y="-62" width="130" height="58" rx="5" fill="' + (o.kitGlow ? "#f0b25a" : "#6a7e6e") + '" transform="rotate(-6 195 -33)"/><text x="195" y="-28" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" fill="#1e1a0f" transform="rotate(-6 195 -33)">FIELD KIT</text></g>';
    s += '<rect x="20" y="-80" width="70" height="80" rx="6" fill="#4b5848"' + line("#2f3a2e", 1.6) + '/><circle cx="55" cy="-46" r="16" fill="#2f3a2e"/><circle cx="55" cy="-46" r="10" fill="none"' + line("#a3b096", 1.4) + '/><rect x="70" y="-130" width="4" height="54" fill="#2f3a2e"/><circle class="led" cx="36" cy="-70" r="3" fill="#ff5a3a"/>';
    s += '<path d="M330,-46 L360,-46 L356,0 L334,0 Z" fill="' + C.cream + '"' + line(C.ink, 1.4) + '/><path d="M360,-36 q14,4 0,22" fill="none"' + line(C.ink, 2) + '/><path d="M338,-60 q4,-8 0,-14 M348,-60 q4,-8 0,-14" fill="none"' + line("#efe9dc", 2, 0.8) + "/>";
    s += '<path d="M410,-140 L470,-140 L450,-170 L430,-170 Z" fill="' + C.ochre + '"' + line("#7a5a20", 1.4) + '/><rect x="437" y="-140" width="6" height="140" fill="#3e2a1a"/><ellipse cx="440" cy="0" rx="28" ry="6" fill="#3e2a1a"/>';
    s += "</g>";
    s += '<g transform="translate(800,0)"><path d="M0,0 v60" ' + line("#2b2b22", 2) + '/><path d="M-40,60 L40,60 L24,100 L-24,100 Z" fill="' + C.ochre + '"' + line("#7a5a20", 1.6) + '/><ellipse cx="0" cy="112" rx="70" ry="20" fill="#ffe7a8" opacity=".25"/></g>';
    return svgWrap(s, "", "station");
  }

  function mapScene(state) {
    state = state || {};
    var r = rng(41), s = "";
    s += '<rect width="1600" height="900" fill="#3c4a43"/>';
    s += '<path d="M90,60 L1510,48 L1530,836 L76,850 Z" fill="#efe2c2"' + line("#a08a62", 3) + "/>";
    for (var k = 0; k < 160; k++) s += '<circle cx="' + f(100 + r() * 1400) + '" cy="' + f(70 + r() * 760) + '" r="' + f(1 + r() * 2) + '" fill="#d8c79f" opacity=".6"/>';
    s += '<path d="M110,80 L1490,70 L1508,816 L98,830 Z" fill="none"' + line("#8a7550", 1.6) + ' stroke-dasharray="2 6"/>';
    s += '<path d="M90,150 C400,120 700,170 1000,140 S1400,110 1520,140 L1520,186 C1400,156 1000,190 700,210 S300,170 90,196 Z" fill="#8a8679"' + line("#4a463c", 1.6) + "/>";
    s += '<path d="M90,173 C400,145 700,192 1000,163 S1400,134 1520,163" fill="none"' + line("#f1d36a", 2.4) + ' stroke-dasharray="14 10"/>';
    s += '<text x="300" y="132" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="22" fill="#4a463c" letter-spacing="3">ROUTE 9</text>';
    s += '<g transform="translate(620,172)"><rect x="-16" y="-8" width="32" height="16" rx="5" fill="#b8643f"/></g><g transform="translate(1180,150)"><rect x="-16" y="-8" width="32" height="16" rx="5" fill="#4d6a86"/></g>';
    for (var x = 120; x < 1500; x += 70 + r() * 40) { var y = 236 + r() * 60, h = 50 + r() * 40; s += '<path d="M' + f(x - h * 0.7) + "," + f(y + 20) + " L" + f(x) + "," + f(y + 20 - h) + " L" + f(x + h * 0.7) + "," + f(y + 20) + ' Z" fill="#b9b2a0"' + line("#6d6656", 1.6) + '/><path d="M' + f(x - h * 0.2) + "," + f(y + 20 - h * 0.7) + " L" + f(x) + "," + f(y + 20 - h) + " L" + f(x + h * 0.22) + "," + f(y + 20 - h * 0.68) + '" fill="#f6f2e8"/>'; }
    s += '<text x="1120" y="236" font-family="Zilla Slab, Georgia, serif" font-style="italic" font-size="20" fill="#4a463c">North Ridge</text>';
    function forest(cx, cy, w, hh, n) { var o = ""; for (var i = 0; i < n; i++) { var px = cx + (r() - 0.5) * w, py = cy + (r() - 0.5) * hh, z = 14 + r() * 10; o += '<path d="M' + f(px) + "," + f(py - z) + " L" + f(px - z * 0.45) + "," + f(py) + " L" + f(px + z * 0.45) + "," + f(py) + ' Z" fill="' + (r() < 0.5 ? "#4f7562" : "#5e8670") + '"' + line("#2e4b42", 1, 0.7) + "/>"; } return o; }
    s += forest(330, 470, 380, 230, 90) + forest(1180, 450, 420, 200, 90) + forest(760, 690, 400, 120, 40) + forest(260, 720, 260, 140, 40) + forest(1300, 700, 280, 160, 46);
    s += '<path d="M940,330 C900,400 960,470 880,540 C820,590 780,600 760,620" fill="none"' + line("#6f9fae", 7) + "/>";
    s += '<g transform="translate(944,330)"><path d="M-10,-30 l20,0 l-6,30 l-8,0 Z" fill="#b6d6d8"' + line("#4f7c8a", 1.4) + '/><text x="16" y="-12" font-family="Zilla Slab, Georgia, serif" font-style="italic" font-size="16" fill="#3c5a66">Hollow Falls</text></g>';
    s += water(720, 610, 240, 120, "#8fb9c2", r) + '<text x="720" y="616" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-style="italic" font-size="20" fill="#2f5560">Lake Agnes</text>';
    var st = [480, 690];
    var cams = { "SP-07": [270, 440, "Fern Hollow"], "SP-12": [700, 230, "Route 9 culvert"], "SP-21": [1240, 330, "Pika Rocks"] };
    Object.keys(cams).forEach(function (id) { var c = cams[id]; s += '<path d="M' + st[0] + "," + st[1] + " C" + f((st[0] + c[0]) / 2) + "," + f(st[1] - 40) + " " + f((st[0] + c[0]) / 2 + 40) + "," + f(c[1] + 60) + " " + c[0] + "," + (c[1] + 30) + '" fill="none"' + line("#8a5a36", 3, 0.75) + ' stroke-dasharray="2 10"/>'; });
    s += '<g class="hot mapstop" data-go="station" tabindex="0" role="button" aria-label="Go to the ranger station"><g transform="translate(' + st[0] + "," + st[1] + ')"><circle r="42" fill="#efe2c2" opacity=".01"/><path d="M-26,0 L-26,-26 L0,-44 L26,-26 L26,0 Z" fill="' + C.wood + '"' + line(C.woodD, 1.8) + '/><path d="M-32,-24 L0,-50 L32,-24" fill="none"' + line(C.roof, 6) + '/><rect x="-6" y="-16" width="12" height="16" fill="#f2e3b8"/><g transform="translate(0,30)"><rect x="-74" y="-14" width="148" height="26" rx="13" fill="#f6efdc"' + line(C.ink, 1.4) + '/><text y="4" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="15" fill="#2b3330">Ranger Station</text></g></g></g>';
    Object.keys(cams).forEach(function (id) {
      var c = cams[id], done = state.got && state.got[id], active = state.active;
      s += '<g class="hot mapstop' + (done ? " done" : "") + (active ? " pulse" : "") + '" data-go="' + id + '" tabindex="0" role="button" aria-label="Go to camera ' + id + ", " + c[2] + '"><g transform="translate(' + c[0] + "," + c[1] + ')">';
      s += '<circle r="44" fill="#efe2c2" opacity=".01"/><circle class="ring" r="26" fill="none"' + line(C.rust, 2.4) + "/>";
      s += '<path d="M0,22 C-18,0 -20,-8 -20,-16 A20,20 0 1 1 20,-16 C20,-8 18,0 0,22 Z" fill="' + (done ? "#7a9a5a" : C.rust) + '"' + line("#4a2414", 1.8) + "/>";
      s += done ? '<path d="M-8,-16 l5,6 l11,-12" fill="none"' + line("#f4ead2", 3) + "/>" : '<rect x="-9" y="-24" width="18" height="16" rx="3" fill="#f4ead2"/><circle cx="0" cy="-16" r="4" fill="' + C.rust + '"/>';
      s += '<g transform="translate(0,46)"><rect x="-70" y="-14" width="140" height="40" rx="10" fill="#f6efdc"' + line(C.ink, 1.4) + '/><text y="2" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="13" fill="#2b3330">' + id + '</text><text y="18" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-style="italic" font-size="13" fill="#5a5340">' + c[2] + "</text></g></g></g>";
    });
    s += '<g transform="translate(1380,710)"><circle r="56" fill="#f4ead2"' + line("#8a7550", 2) + '/><circle r="46" fill="none"' + line("#8a7550", 1, 0.6) + ' stroke-dasharray="3 5"/><path d="M0,-50 L10,0 L0,50 L-10,0 Z" fill="' + C.rust + '"' + line("#4a2414", 1.4) + '/><path d="M-50,0 L0,-8 L50,0 L0,8 Z" fill="#8a7550" opacity=".7"/><text y="-60" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="18" fill="#4a2414">N</text></g>';
    s += '<g transform="translate(230,810)"><rect x="-150" y="-36" width="300" height="56" rx="6" fill="#6d4a30"' + line("#3a2618", 2) + '/><rect x="-142" y="-28" width="284" height="40" rx="4" fill="none"' + line("#d9c08a", 1.4) + '/><text y="-4" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="19" fill="#f1e2bc" letter-spacing="2">SILVER PINE</text><text y="12" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-size="12" fill="#e6d3a6" letter-spacing="3">NATIONAL PARK · NORTH UNIT</text></g>';
    s += '<g transform="translate(1100,812)" font-family="IBM Plex Mono, monospace" font-size="11" fill="#5a5340"><path d="M0,0 h120" ' + line("#5a5340", 2) + '/><path d="M0,-5 v10 M60,-4 v8 M120,-5 v10" ' + line("#5a5340", 1.6) + '/><text y="18">0</text><text x="112" y="18">1 mi</text></g>';
    return svgWrap(s, "", "map");
  }

  function siteScene(id, done) {
    var r = rng(id === "SP-07" ? 51 : id === "SP-12" ? 61 : 71), s = "", x, i;
    if (id === "SP-07") {
      s += '<rect width="1600" height="900" fill="url(#skyF)"/>';
      for (i = 0; i < 9; i++) { x = r() * 1600; s += '<path d="M' + f(x) + ",0 L" + f(x + 120) + ",0 L" + f(x - 160) + ",900 L" + f(x - 260) + ',900 Z" fill="#fff6d6" opacity=".09"/>'; }
      for (i = 0; i < 26; i++) { x = r() * 1600; var w = 18 + r() * 40, d = r(); s += '<rect x="' + f(x) + '" y="0" width="' + f(w) + '" height="760" fill="' + mix("#7c8a6e", "#3e4a3a", d) + '" opacity="' + f(0.5 + d * 0.5) + '"/>'; }
      for (i = 0; i < 40; i++) s += '<ellipse cx="' + f(r() * 1600) + '" cy="' + f(r() * 300) + '" rx="' + f(50 + r() * 90) + '" ry="' + f(24 + r() * 36) + '" fill="' + (r() < 0.5 ? "#6b8a58" : "#58764c") + '" opacity=".6"/>';
      s += '<path d="M-20,700 Q800,640 1620,700 L1620,920 L-20,920 Z" fill="#5f6a43"/>';
      s += '<g transform="translate(240,760)"><path d="M-220,0 C-200,-50 200,-60 260,-20 L250,16 C180,-10 -160,-6 -220,30 Z" fill="#6e5236"' + line("#3a2a1a", 1.6) + '/><ellipse cx="-218" cy="16" rx="16" ry="24" fill="#a17a52"' + line("#3a2a1a", 1.4) + '/>';
      for (i = 0; i < 20; i++) s += '<ellipse cx="' + f(-180 + r() * 400) + '" cy="' + f(-34 + r() * 14) + '" rx="' + f(10 + r() * 16) + '" ry="5" fill="#7d9a52"/>';
      s += '<g transform="translate(160,-30)"><ellipse cx="0" cy="0" rx="14" ry="7" fill="#c8643f"/><rect x="-3" y="0" width="6" height="12" fill="#efe4c8"/><circle cx="-4" cy="-2" r="2" fill="#f4ead2"/></g></g>';
      s += '<g class="hot" data-act="look" data-msg="tracks7" tabindex="0" role="button" aria-label="Look at the mud by the log"><ellipse cx="760" cy="790" rx="110" ry="26" fill="#4d4330"/>' + [0, 1, 2].map(function (k) { return '<path d="M' + (700 + k * 50) + "," + (782 + (k % 2) * 10) + " q-5,10 -2,16 q4,2 6,-6 z M" + (710 + k * 50) + "," + (782 + (k % 2) * 10) + " q5,10 2,16 q-4,2 -6,-6 z" + '" fill="#2e271c"/>'; }).join("") + "</g>";
      for (i = 0; i < 22; i++) s += '<g class="sway s' + (i % 3) + '">' + fern(r() * 1600, 760 + r() * 60, 70 + r() * 70, i % 2 ? "#7d9f5c" : "#6a8c50", r) + "</g>";
    } else if (id === "SP-12") {
      s += '<rect width="1600" height="900" fill="url(#skyR)"/>';
      s += mountains(380, 6, 160, "#a9b6bc", r, { snow: true });
      var h = hillBand(440, 30, "#6d8f80", r); s += h.svg;
      for (x = -10; x < 1620; x += 18 + r() * 12) s += pine(x, yAt(h.pts, x) + 20 + r() * 20, 60 + r() * 50, r() < 0.5 ? "#4a7262" : "#3f6556", r, { plain: true });
      s += '<path d="M-20,470 L1620,450 L1620,560 L-20,580 Z" fill="#6e6b66"' + line("#3c3a36", 2) + '/><path d="M-20,525 L1620,505" ' + line("#f1d36a", 3) + ' stroke-dasharray="40 30"/>';
      s += '<path d="M-20,470 L1620,450" ' + line("#d8d4cc", 3) + "/>";
      for (x = 0; x < 1620; x += 120) s += '<rect x="' + x + '" y="' + f(456 - x * 0.012) + '" width="8" height="34" fill="#b9b6ae"/>';
      s += '<path d="M-20,450 L1620,430" ' + line("#c9c6be", 8) + "/>";
      s += '<g transform="translate(300,440)"><rect x="-4" y="-120" width="8" height="120" fill="#7a7a72"/><rect x="-56" y="-150" width="112" height="44" rx="6" fill="#3c6b4a"' + line("#1d3a26", 2) + '/><text y="-122" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="20" fill="#f4f4ea">ROUTE 9</text></g>';
      s += '<path d="M-20,575 Q800,560 1620,560 L1620,920 L-20,920 Z" fill="#9aa86f"/>';
      s += '<g transform="translate(980,600)"><ellipse cx="0" cy="0" rx="110" ry="80" fill="#bdb8ac"' + line("#6d6a62", 2.4) + '/><ellipse cx="0" cy="6" rx="80" ry="58" fill="#3a3a36"/><path d="M-80,40 Q0,80 80,40" fill="none"' + line("#6f9fae", 6, 0.8) + "/></g>";
      s += '<g class="hot" data-act="look" data-msg="culvert" tabindex="0" role="button" aria-label="Look into the culvert"><ellipse cx="980" cy="606" rx="80" ry="58" fill="#000" opacity=".01"/></g>';
      for (i = 0; i < 40; i++) s += '<g class="sway s' + (i % 3) + '">' + grass(r() * 1600, 900, 50 + r() * 60, i % 2 ? "#7f9a52" : "#94a964", r) + "</g>";
      for (i = 0; i < 30; i++) s += flower(r() * 1600, 760 + r() * 140, [C.rose, "#f4ead2", C.ochre, "#c9b8d8"][i % 4], r, 1.2 + r() * 0.5);
      s += '<g class="hot" data-act="look" data-msg="road" tabindex="0" role="button" aria-label="Look at the road"><rect x="1200" y="455" width="300" height="100" fill="#000" opacity=".01"/></g>';
    } else {
      s += '<rect width="1600" height="900" fill="url(#skyP)"/>' + sun(1300, 200, 40, "#fff3d6");
      s += cloud(500, 160, 300, "#fbf6ec", { dur: 130 });
      s += mountains(520, 4, 360, "#9aa9b6", r, { snow: true });
      s += mountains(600, 6, 220, "#7d8fa0", r, { snow: true });
      s += '<path d="M-20,620 L500,560 L1100,640 L1620,600 L1620,920 L-20,920 Z" fill="#a39d8e"' + line("#5c5a50", 1.6, 0.6) + "/>";
      for (i = 0; i < 70; i++) s += rock(r() * 1600, 640 + r() * 280, 30 + r() * 90, mix("#b8b2a2", "#8a8578", r()), r);
      for (x = 1180; x < 1640; x += 50 + r() * 30) s += fir(x, 720 + r() * 40, 200 + r() * 120, r() < 0.5 ? "#36574a" : "#2e4b42", r);
      s += '<g class="hot" data-act="look" data-msg="hare" tabindex="0" role="button" aria-label="Look at the droppings between the rocks"><ellipse cx="560" cy="850" rx="60" ry="18" fill="#000" opacity=".01"/>' + [0, 1, 2, 3, 4].map(function (k) { return '<circle cx="' + (530 + k * 12) + '" cy="' + (848 + (k % 2) * 6) + '" r="5" fill="#6b5336"/>'; }).join("") + "</g>";
    }
    /* the camera tree */
    var tx = 790, base = 900;
    s += '<path d="M' + (tx - 150) + "," + (base + 10) + " C" + (tx - 100) + "," + (base - 30) + " " + (tx - 70) + "," + (base - 50) + " " + (tx - 64) + "," + (base - 140) + " C" + (tx - 58) + ",500 " + (tx - 52) + ",200 " + (tx - 46) + ",-20 L" + (tx + 46) + ",-20 C" + (tx + 52) + ",200 " + (tx + 58) + ",500 " + (tx + 66) + "," + (base - 140) + " C" + (tx + 72) + "," + (base - 50) + " " + (tx + 110) + "," + (base - 30) + " " + (tx + 160) + "," + (base + 10) + ' Z" fill="#6b4a32"' + line("#3a2618", 2.4) + "/>";
    s += '<path d="M' + (tx - 46) + ",-20 C" + (tx - 40) + ",300 " + (tx - 30) + ",600 " + (tx - 40) + "," + (base - 100) + " L" + (tx - 64) + "," + (base - 140) + " C" + (tx - 58) + ",500 " + (tx - 52) + ",200 " + (tx - 46) + ',-20 Z" fill="#4e3423" opacity=".7"/>';
    for (i = 0; i < 26; i++) { var by = -10 + i * 34, bx = tx - 40 + r() * 70; s += '<path d="M' + f(bx) + "," + f(by) + " q" + f((r() - 0.5) * 12) + ",16 " + f((r() - 0.5) * 6) + "," + f(28 + r() * 10) + '" fill="none"' + line("#3a2618", 1.6, 0.75) + "/>"; if (r() < 0.4) s += '<ellipse cx="' + f(bx + 6) + '" cy="' + f(by + 14) + '" rx="' + f(4 + r() * 4) + '" ry="2.5" fill="none"' + line("#3a2618", 1.1, 0.6) + "/>"; }
    for (i = 0; i < 16; i++) s += '<ellipse cx="' + f(tx - 70 + r() * 60) + '" cy="' + f(base - 120 + r() * 110) + '" rx="' + f(6 + r() * 12) + '" ry="' + f(4 + r() * 5) + '" fill="' + (r() < 0.5 ? "#7d9a52" : "#94a964") + '" opacity=".85"/>';
    s += '<path d="M' + (tx - 56) + ",520 Q" + tx + ",546 " + (tx + 58) + ',520" fill="none"' + line("#2b2b22", 8) + "/>";
    s += cameraTrap(tx, 560, 1.6, { id: id, done: done });
    if (id === "SP-07") for (i = 0; i < 10; i++) s += '<g class="sway s' + (i % 3) + '">' + fern(i < 5 ? r() * 520 : 1080 + r() * 520, 905, 150 + r() * 110, i % 2 ? "#86a865" : "#6f9456", r) + "</g>";
    if (id === "SP-21") for (i = 0; i < 6; i++) s += rock(i < 3 ? 80 + i * 170 : 1100 + (i - 3) * 170, 905, 160 + r() * 80, mix("#c2bcac", "#9a9585", r()), r);
    if (id === "SP-12") for (i = 0; i < 18; i++) s += '<g class="sway s' + (i % 3) + '">' + grass(r() < 0.5 ? r() * 560 : 1040 + r() * 560, 910, 110 + r() * 80, i % 2 ? "#7f9a52" : "#94a964", r) + "</g>";
    return svgWrap(s, skyDefs("skyF", [[0, "#cfdcc0"], [0.6, "#9cb08a"], [1, "#6f8459"]]) + skyDefs("skyR", [[0, "#9fc2d4"], [0.6, "#e6ecdf"]]) + skyDefs("skyP", [[0, "#7fa9c9"], [0.55, "#d6e3e6"], [0.8, "#f1ecdf"]]), "site");
  }

  /* close-up of the opened camera with the SD card */
  function cameraOpen(id) {
    var s = '<svg viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg" class="camopen">';
    s += '<rect x="40" y="20" width="520" height="380" rx="36" fill="#5a603f"' + line("#2b2e1e", 4) + "/>";
    s += '<rect x="70" y="50" width="460" height="320" rx="20" fill="#2c2e26"' + line("#14150f", 3) + "/>";
    for (var i = 0; i < 8; i++) s += '<g transform="translate(' + (98 + (i % 4) * 46) + "," + (80 + Math.floor(i / 4) * 140) + ')"><rect width="34" height="118" rx="10" fill="#c0bdb2"' + line("#6d6a60", 2) + '/><rect y="0" width="34" height="24" rx="10" fill="#d9a648"/><text x="17" y="80" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#4a463c" transform="rotate(-90 17 80)">AA 1.5V</text></g>';
    s += '<rect x="300" y="80" width="200" height="130" rx="8" fill="#3c3e34"/><text x="400" y="110" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#9aa883">' + id + '</text><rect x="320" y="124" width="160" height="40" rx="4" fill="#b5c98c"/><text x="400" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" fill="#23301a" id="camCount">PHOTOS 0000</text>';
    s += '<rect x="330" y="300" width="160" height="40" rx="4" fill="#14150f"/><text x="410" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#9aa883">SD SLOT</text>';
    s += '<g id="sdcard" class="sd-drag" style="cursor:grab"><rect x="372" y="236" width="76" height="96" rx="6" fill="#2a3e5c"' + line("#0f1a2a", 2) + '/><path d="M372,250 L386,236" ' + line("#0f1a2a", 2) + '/><rect x="382" y="248" width="56" height="40" rx="3" fill="#f4ead2"/><text x="410" y="266" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="500" fill="#2b3330">32 GB</text><text x="410" y="280" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#2b3330">' + id + '</text>' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<rect x="' + (382 + k * 10) + '" y="300" width="6" height="14" fill="#d9a648"/>'; }).join("") + "</g>";
    return s + "</svg>";
  }

  ART.scene = function (name, o) {
    if (name === "title") return titleScene();
    if (name === "trailhead") return trailheadScene(o);
    if (name === "dusk") return trailheadScene({ dusk: true });
    if (name === "station") return stationScene(o);
    if (name === "map") return mapScene(o);
    if (name === "site") return siteScene(o.id, o.done);
    return "";
  };
  ART.cameraOpen = cameraOpen;
  ART.kit = { pine: pine, fern: fern, flower: flower, rock: rock, rng: rng, line: line };

  /* ---------------- floating season islands (world map) ---------------- */
  var ISLE = {
    summer: { top: "#9fbf6a", topD: "#6f9448", edge: "#7e6448", rock: "#8f7a62", rockD: "#5e4c3c" },
    fall: { top: "#d9a85a", topD: "#a9783a", edge: "#7a5838", rock: "#8a7464", rockD: "#5a4636" },
    winter: { top: "#f3f4f6", topD: "#c9d3dc", edge: "#8a8f98", rock: "#8d93a0", rockD: "#5c6270" },
    council: { top: "#55708a", topD: "#3a5068", edge: "#4a4a5a", rock: "#6c6a78", rockD: "#3e3c4a" }
  };
  function island(kind) {
    var P = ISLE[kind], r = rng(kind.length * 131 + 7), s = "", i;
    var cx = 160, ty = 150, rx = 132, ry = 44;
    /* underside */
    s += '<path d="M' + (cx - rx) + "," + ty + " C" + (cx - rx + 10) + "," + (ty + 60) + " " + (cx - 60) + "," + (ty + 110) + " " + (cx - 18) + "," + (ty + 140) + " L" + cx + "," + (ty + 152) + " L" + (cx + 22) + "," + (ty + 136) + " C" + (cx + 70) + "," + (ty + 100) + " " + (cx + rx - 6) + "," + (ty + 58) + " " + (cx + rx) + "," + ty + ' Z" fill="' + P.rock + '"' + line(P.rockD, 1.8) + "/>";
    for (i = 0; i < 6; i++) { var yy = ty + 16 + i * 20, ww = rx * (1 - i * 0.15); s += '<path d="M' + f(cx - ww + 6) + "," + f(yy) + " Q" + cx + "," + f(yy + 10 + r() * 6) + " " + f(cx + ww - 6) + "," + f(yy - 2) + '" fill="none"' + line(P.rockD, 1.2, 0.55) + "/>"; }
    for (i = 0; i < 14; i++) { var px = cx - rx * 0.8 + r() * rx * 1.6, py = ty + 20 + r() * 90; if (Math.abs(px - cx) > rx * (1 - (py - ty) / 170)) continue; s += '<path d="M' + f(px) + "," + f(py) + " l" + f(6 + r() * 8) + "," + f(-2 + r() * 4) + '"' + line(P.rockD, 1.4, 0.6) + "/>"; }
    for (i = 0; i < 5; i++) { var rxp = cx - 90 + i * 45 + r() * 10; s += '<path d="M' + f(rxp) + "," + (ty + 30) + " q" + f((r() - 0.5) * 16) + "," + f(30 + r() * 30) + " " + f((r() - 0.5) * 10) + "," + f(50 + r() * 40) + '" fill="none"' + line(kind === "winter" ? "#9aa3ad" : "#5e4c3c", 1.6, 0.8) + "/>"; }
    s += '<ellipse cx="' + (cx + 96) + '" cy="' + (ty + 118) + '" rx="12" ry="8" fill="' + P.rock + '"' + line(P.rockD, 1.2) + '/><ellipse cx="' + (cx - 104) + '" cy="' + (ty + 96) + '" rx="8" ry="5" fill="' + P.rock + '"' + line(P.rockD, 1.2) + "/>";
    /* rim and top */
    s += '<ellipse cx="' + cx + '" cy="' + (ty + 8) + '" rx="' + rx + '" ry="' + ry + '" fill="' + P.edge + '"' + line(P.rockD, 1.6) + "/>";
    s += '<ellipse cx="' + cx + '" cy="' + ty + '" rx="' + rx + '" ry="' + ry + '" fill="' + P.top + '"' + line(P.topD, 1.6) + "/>";
    for (i = 0; i < 3; i++) s += '<ellipse cx="' + cx + '" cy="' + ty + '" rx="' + (rx - 20 - i * 26) + '" ry="' + (ry - 8 - i * 9) + '" fill="none"' + line(P.topD, 1, 0.35) + ' stroke-dasharray="3 7"/>';
    var items = [];
    function at(dx, dy) { return [cx + dx, ty + dy]; }
    if (kind === "summer") {
      s += '<ellipse cx="' + (cx + 44) + '" cy="' + (ty + 10) + '" rx="40" ry="14" fill="#7aa6b3"' + line("#4f7c8a", 1.4) + '/><path d="M' + (cx + 22) + "," + (ty + 10) + " q8,-3 16,0 M" + (cx + 46) + "," + (ty + 14) + ' q8,-3 14,0" fill="none"' + line("#f4f1e6", 1.2, 0.7) + "/>";
      items.push([ty - 6, cabin(cx - 34, ty - 2, 0.12, {})]);
      [[-100, -6, 64], [-80, 10, 50], [-112, 14, 44], [90, -14, 70], [110, 4, 56], [-8, -26, 54], [66, -24, 46]].forEach(function (p) { items.push([ty + p[1], pine(cx + p[0], ty + p[1], p[2], r() < 0.5 ? C.pineM : C.pineD, r)]); });
      for (i = 0; i < 12; i++) items.push([ty + 30, flower(cx - 90 + r() * 180, ty + 14 + r() * 20, [C.rose, "#f4ead2", C.ochre][i % 3], r, 0.6)]);
    } else if (kind === "fall") {
      s += '<path d="M' + (cx - rx + 8) + "," + (ty + 18) + " L" + (cx + rx - 8) + "," + (ty - 18) + '"' + line("#5f5d5a", 13) + '/><path d="M' + (cx - rx + 14) + "," + (ty + 17) + " L" + (cx + rx - 14) + "," + (ty - 17) + '"' + line("#f1d36a", 1.6) + ' stroke-dasharray="7 6"/>';
      items.push([ty + 4, '<path d="M' + (cx - 26) + "," + (ty + 8) + " C" + (cx - 16) + "," + (ty - 26) + " " + (cx + 16) + "," + (ty - 34) + " " + (cx + 28) + "," + (ty - 2) + " L" + (cx + 20) + "," + (ty + 2) + " C" + (cx + 10) + "," + (ty - 22) + " " + (cx - 8) + "," + (ty - 18) + " " + (cx - 18) + "," + (ty + 8) + ' Z" fill="#8aa060"' + line("#4b5a3e", 1.4) + "/>"]);
      [[-96, -8], [-70, 16], [-110, 20], [86, -22], [104, 0], [60, 12], [-30, -28], [36, -30]].forEach(function (p) { items.push([ty + p[1], roundTree(cx + p[0], ty + p[1], 14 + r() * 8, ["#d9822b", "#c55a2a", "#e0a63a", "#b8462b"][Math.floor(r() * 4)], r)]); });
      for (i = 0; i < 20; i++) s += '<ellipse cx="' + f(cx - 110 + r() * 220) + '" cy="' + f(ty - 30 + r() * 60) + '" rx="2.6" ry="1.6" fill="' + ["#c55a2a", "#e0a63a", "#b8462b"][i % 3] + '"/>';
    } else if (kind === "winter") {
      for (i = 0; i < 9; i++) s += '<ellipse cx="' + f(cx - 70 + i * 16) + '" cy="' + f(ty + 18 - i * 3 + (i % 2) * 5) + '" rx="3.2" ry="2.4" fill="#8f9aa8"/>';
      [[-98, -4, 70], [-76, 14, 56], [-112, 16, 50], [92, -12, 76], [112, 6, 58], [-20, -26, 64], [44, -24, 60], [70, 14, 46]].forEach(function (p) { items.push([ty + p[1], fir(cx + p[0], ty + p[1], p[2], r() < 0.5 ? "#36574a" : "#2e4b42", r, { snow: true })]); });
      items.push([ty + 10, '<g transform="translate(' + (cx + 16) + "," + (ty + 12) + ')"><ellipse cx="0" cy="0" rx="9" ry="6" fill="#f6f4ef"' + line("#9aa3ad", 1.2) + '/><ellipse cx="7" cy="-5" rx="4" ry="4" fill="#f6f4ef"' + line("#9aa3ad", 1.2) + '/><path d="M6,-9 l-2,-9 M9,-9 l1,-9" ' + line("#9aa3ad", 2) + "/></g>"]);
    } else {
      var hall = '<g transform="translate(' + (cx - 8) + "," + (ty + 2) + ') scale(.42)"><rect x="-110" y="-110" width="220" height="110" fill="#d9d2bf"' + line("#5a5446", 3) + '/><path d="M-126,-108 L0,-170 L126,-108 Z" fill="#9c4a3a"' + line("#5a2a1a", 3) + '/><rect x="-24" y="-210" width="48" height="50" fill="#e6dfcc"' + line("#5a5446", 3) + '/><path d="M-30,-210 Q0,-246 30,-210 Z" fill="#6f8e7a"' + line("#2f4a3a", 3) + "/>";
      for (i = -2; i <= 2; i++) hall += '<rect x="' + (i * 40 - 14) + '" y="-86" width="28" height="44" fill="#ffd27e"/><rect x="' + (i * 40 - 6) + '" y="-110" width="10" height="110" fill="#efe9da" opacity=".85"/>';
      hall += '<rect x="-20" y="-50" width="40" height="50" fill="#5a3a26"/></g>';
      items.push([ty, hall]);
      s += '<ellipse cx="' + cx + '" cy="' + (ty + 6) + '" rx="80" ry="22" fill="#ffd27e" opacity=".22"/>';
      [[-90, 4], [90, -4], [-50, 22], [56, 20]].forEach(function (p) { items.push([ty + p[1], '<path d="M' + (cx + p[0]) + "," + (ty + p[1]) + " v-26" + '"' + line("#2a2a2a", 2) + '/><circle cx="' + (cx + p[0]) + '" cy="' + (ty + p[1] - 28) + '" r="5" fill="#ffd38a"/><circle cx="' + (cx + p[0]) + '" cy="' + (ty + p[1] - 28) + '" r="12" fill="#ffd38a" opacity=".25"/>']); });
      [[-108, 14], [110, 10]].forEach(function (p) { items.push([ty + p[1], roundTree(cx + p[0], ty + p[1], 14, "#4f7a4a", r)]); });
    }
    items.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (it) { s += it[1]; });
    return '<svg viewBox="0 0 320 310" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + s + "</svg>";
  }

  /* ---------------- the world map: four seasons left to right ---------------- */
  function worldMap() {
    var r = rng(77), s = "", i, x, y;
    s += '<defs><linearGradient id="wmz" x1="0" x2="1"><stop offset="0" stop-color="#c9dba0"/><stop offset=".22" stop-color="#cbd99b"/><stop offset=".34" stop-color="#e8c784"/><stop offset=".5" stop-color="#e6bf7e"/><stop offset=".6" stop-color="#e6ecef"/><stop offset=".74" stop-color="#e9eef2"/><stop offset=".84" stop-color="#b9c4d2"/><stop offset="1" stop-color="#a9b6c9"/></linearGradient>' +
      '<radialGradient id="wmv" cx=".5" cy=".5" r=".75"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5a3d1e" stop-opacity=".35"/></radialGradient></defs>';
    s += '<rect width="1600" height="1000" fill="#efe2c2"/>';
    s += '<rect x="30" y="30" width="1540" height="940" rx="10" fill="url(#wmz)" opacity=".85"/>';
    for (i = 0; i < 400; i++) s += '<circle cx="' + f(r() * 1600) + '" cy="' + f(r() * 1000) + '" r="' + f(0.8 + r() * 1.6) + '" fill="#8a7550" opacity="' + f(0.06 + r() * 0.1) + '"/>';
    /* mountains along the top */
    for (x = 60; x < 1560; x += 46 + r() * 30) {
      var h = 50 + r() * 50, yb = 180 + Math.sin(x / 180) * 20, snow = x > 760 && x < 1240;
      s += '<path d="M' + f(x - h * 0.7) + "," + f(yb) + " L" + f(x) + "," + f(yb - h) + " L" + f(x + h * 0.7) + "," + f(yb) + ' Z" fill="' + (snow ? "#c9d0d8" : "#b9b2a0") + '"' + line("#6d6656", 1.6) + '/><path d="M' + f(x - h * 0.22) + "," + f(yb - h * 0.68) + " L" + f(x) + "," + f(yb - h) + " L" + f(x + h * 0.24) + "," + f(yb - h * 0.66) + ' Z" fill="#fbf8f0"/>';
      s += '<path d="M' + f(x) + "," + f(yb - h) + " l" + f(h * 0.16) + "," + f(h * 0.5) + '"' + line("#6d6656", 1, 0.5) + "/>";
    }
    /* Route 9 */
    s += '<path d="M30,262 C300,230 600,290 900,250 S1350,220 1570,256" fill="none"' + line("#6d6a62", 16) + '/><path d="M30,262 C300,230 600,290 900,250 S1350,220 1570,256" fill="none"' + line("#f1d36a", 2.4) + ' stroke-dasharray="14 12"/>';
    s += '<text x="120" y="236" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="22" fill="#5a5446" letter-spacing="4">ROUTE 9</text>';
    /* river */
    s += '<path d="M40,880 C260,820 300,700 520,720 S800,860 1000,780 S1300,640 1560,700" fill="none"' + line("#7aa6b3", 14) + '/><path d="M40,880 C260,820 300,700 520,720 S800,860 1000,780 S1300,640 1560,700" fill="none"' + line("#b6d6d8", 4, 0.8) + ' stroke-dasharray="20 18"/>';
    s += water(260, 470, 220, 110, "#8fb9c2", r) + '<text x="260" y="476" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-style="italic" font-size="20" fill="#2f5560">Lake Agnes</text>';
    /* forests by season */
    var cols = [["#4f7562", "#5e8670"], ["#c8642e", "#d98a34", "#b0482a"], ["#3c5b50", "#4a6b5e"], ["#4a6278", "#56708a"]];
    for (i = 0; i < 520; i++) {
      x = 50 + r() * 1500; y = 300 + r() * 620;
      if (Math.hypot(x - 260, y - 470) < 140) continue;
      var zone = Math.min(3, Math.floor(x / 400)), cc = cols[zone], c = cc[Math.floor(r() * cc.length)], z = 12 + r() * 10;
      if (zone === 1 && r() < 0.6) s += '<circle cx="' + f(x) + '" cy="' + f(y - z * 0.5) + '" r="' + f(z * 0.5) + '" fill="' + c + '"' + line("#6a3a1a", 0.8, 0.7) + "/>";
      else s += '<path d="M' + f(x) + "," + f(y - z) + " L" + f(x - z * 0.42) + "," + f(y) + " L" + f(x + z * 0.42) + "," + f(y) + ' Z" fill="' + c + '"' + line("#24332d", 0.8, 0.7) + "/>" + (zone === 2 ? '<path d="M' + f(x - z * 0.2) + "," + f(y - z * 0.55) + " L" + f(x) + "," + f(y - z) + " L" + f(x + z * 0.2) + "," + f(y - z * 0.55) + '" fill="#fbf8f0"/>' : "");
    }
    /* the lantern path between chapters */
    var A = [[200, 600], [600, 520], [1000, 600], [1400, 520]];
    for (i = 0; i < 3; i++) s += '<path class="wm-path p' + i + '" d="M' + A[i][0] + "," + A[i][1] + " C" + (A[i][0] + 140) + "," + (A[i][1] + 120) + " " + (A[i + 1][0] - 140) + "," + (A[i + 1][1] + 120) + " " + A[i + 1][0] + "," + A[i + 1][1] + '" fill="none"' + line("#8a5a36", 4, 0.8) + ' stroke-dasharray="3 14"/>';
    A.forEach(function (a) { s += '<ellipse cx="' + a[0] + '" cy="' + (a[1] + 6) + '" rx="120" ry="34" fill="#2b2418" opacity=".18"/>'; });
    /* season names */
    [["SUMMER", 200], ["FALL", 600], ["WINTER", 1000], ["COUNCIL NIGHT", 1400]].forEach(function (t) { s += '<text x="' + t[1] + '" y="940" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="26" letter-spacing="8" fill="#5a4a32" opacity=".7">' + t[0] + "</text>"; });
    /* compass + border */
    s += '<g transform="translate(1490,880)"><circle r="46" fill="#f4ead2"' + line("#8a7550", 2) + '/><path d="M0,-42 L9,0 L0,42 L-9,0 Z" fill="#b8643f"' + line("#4a2414", 1.4) + '/><path d="M-42,0 L0,-7 L42,0 L0,7 Z" fill="#8a7550" opacity=".7"/><text y="-50" text-anchor="middle" font-family="Zilla Slab, Georgia, serif" font-weight="700" font-size="16" fill="#4a2414">N</text></g>';
    s += '<rect x="18" y="18" width="1564" height="964" rx="14" fill="none"' + line("#8a7550", 3) + '/><rect x="30" y="30" width="1540" height="940" rx="10" fill="none"' + line("#8a7550", 1.4, 0.6) + ' stroke-dasharray="2 8"/>';
    for (i = 1; i < 4; i++) s += '<path d="M' + i * 400 + ',20 V980"' + line("#7a6440", 1.4, 0.25) + "/>";
    s += '<rect width="1600" height="1000" fill="url(#wmv)"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">' + s + "</svg>";
  }
  ART.island = island;
  ART.worldMap = worldMap;
  ART.MAP_ANCHORS = [[12.5, 60], [37.5, 52], [62.5, 60], [87.5, 52]];
})(this);
