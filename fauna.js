(function (root) {
  "use strict";
  var ART = root.ART = root.ART || {};
  var INK = "#2b3330";

  function f(n) { return Math.round(n * 10) / 10; }
  function P(pts) { return pts.map(function (p, i) { return (i ? "" : "M") + p; }).join(" "); }
  function mix(a, b, t) {
    var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    var r = Math.round(((A >> 16) & 255) * (1 - t) + ((B >> 16) & 255) * t), g = Math.round(((A >> 8) & 255) * (1 - t) + ((B >> 8) & 255) * t), bl = Math.round((A & 255) * (1 - t) + (B & 255) * t);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function rngOf(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------------- cats ----------------
     Side view facing right, ground at y = 0, units ~ cm.
     Lynx: tall legs, rump higher than shoulders, huge round paws, long black ear tufts,
           flared facial ruff with black bars, grey frosted coat with faint spots,
           stubby tail with a fully black tip.
     Bobcat: shorter legs, level back, small paws, short tufts, tawny coat with bold spots,
           barred legs, white belly, short tail black on top and white underneath. */
  function cat(kind, look, o) {
    o = o || {};
    var lynx = kind === "lynx", r = rngOf(o.seed || 7);
    var legs = look.legs, paws = look.paws, tufts = look.tufts, spots = look.spots, coat = look.coat;
    var pal = lynx
      ? { base: mix("#b3ad9f", "#b8936a", coat * 0.7), far: mix("#8f897c", "#8c6a48", coat * 0.7), light: "#e9e3d4", belly: "#ece6d8", spot: "#57524a", line: "#3b3833", leg: mix("#b9ab92", "#b8936a", coat * 0.5) }
      : { base: mix("#b0a48e", "#c98c52", Math.min(1, coat * 1.05)), far: mix("#8a7f6b", "#9a6638", coat), light: "#f2e6cc", belly: "#f6eedd", spot: "#2e1e12", line: "#3a281a", leg: mix("#b0a48e", "#cc945e", coat) };
    if (o.night) pal = { base: "#a9a9a9", far: "#7e7e7e", light: "#cdcdcd", belly: "#c2c2c2", spot: "#8a8a8a", line: "#3e3e3e", leg: "#a4a4a4" };
    var sh = 34 + legs * 40;                 /* withers height */
    var hh = sh * (lynx ? 1.14 : 1.0);      /* hip height: a lynx's rump sits higher */
    var dp = lynx ? 23 : 24;                 /* chest depth */
    var pw = 5.5 + paws * 7, ph = 3.4 + paws * 2.8;
    var sw = Math.sin((o.pose || 0) * Math.PI * 2);
    var S = ' stroke="' + pal.line + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
    var out = [];

    function limb(pts, w0, w1, col, far, bars) {
      /* a tapered limb through points [[x,y],...], width w0 at top to w1 at bottom */
      var L = [], R = [], n = pts.length;
      for (var i = 0; i < n; i++) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        var w = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -dy / len * w, ny = dx / len * w;
        L.push([pts[i][0] + nx, pts[i][1] + ny]); R.push([pts[i][0] - nx, pts[i][1] - ny]);
      }
      function curve(arr) { var d = "M" + f(arr[0][0]) + "," + f(arr[0][1]); for (var k = 1; k < arr.length; k++) { var m0 = arr[k - 1], m1 = arr[k]; d += " Q" + f(m0[0]) + "," + f(m0[1]) + " " + f((m0[0] + m1[0]) / 2) + "," + f((m0[1] + m1[1]) / 2); } d += " L" + f(arr[arr.length - 1][0]) + "," + f(arr[arr.length - 1][1]); return d; }
      var fill = curve(L) + " " + curve(R.slice().reverse()).replace("M", "L") + " Z";
      var s = '<path d="' + fill + '" fill="' + col + '"/>';
      s += '<path d="' + curve(L.slice(1)) + '" fill="none"' + S + '/><path d="' + curve(R.slice(1)) + '" fill="none"' + S + "/>";
      if (bars && !far && !o.night) {
        var a0 = pts[1], a1 = pts[n - 2];
        for (var b2 = 0; b2 < 3; b2++) {
          var t = 0.25 + b2 * 0.24, cx = a0[0] + (a1[0] - a0[0]) * t, cy = a0[1] + (a1[1] - a0[1]) * t, ww = (w0 + (w1 - w0) * (0.3 + t * 0.6)) / 2 - 1;
          s += '<path d="M' + f(cx - ww) + "," + f(cy) + " q" + f(ww) + ",2.4 " + f(ww * 2) + ',0" stroke="' + pal.spot + '" stroke-width="2.3" fill="none" stroke-linecap="round"/>';
        }
      }
      return s;
    }
    function frontLeg(x0, swing, col, far) {
      var top = -sh + dp - 10, wr = [x0 + 2 + swing * 5, -ph * 1.6];
      var pts = [[x0 - 1, top], [x0, -sh + dp + 2], [x0 + 1 + swing * 2, (-sh + dp) * 0.55], [x0 + 1.5 + swing * 4, -ph * 3.2], wr];
      return limb(pts, 13, lynx ? 8.5 : 7.5, col, far, !lynx) + paw(wr[0] + 2, col);
    }
    function hindLeg(x0, swing, col, far) {
      var stifle = [x0 + 10, -hh + dp + 4], hock = [x0 - 6 + swing * 4, -hh * (lynx ? 0.3 : 0.26)], ft = [x0 - 1 + swing * 7, -ph * 1.6];
      var pts = [[x0 + 6, -hh + dp - 12], stifle, [(stifle[0] + hock[0]) / 2, (stifle[1] + hock[1]) / 2], hock, [(hock[0] + ft[0]) / 2, (hock[1] + ft[1]) / 2], ft];
      return limb(pts, 16, lynx ? 8.5 : 7.5, col, far, !lynx) + paw(ft[0] + 2, col);
    }
    function paw(x, col) {
      var s = '<path d="M' + f(x - pw) + "," + f(-0.5) + " C" + f(x - pw) + "," + f(-ph * 2.2) + " " + f(x + pw) + "," + f(-ph * 2.2) + " " + f(x + pw * 1.05) + "," + f(-0.5) + ' Z" fill="' + col + '"' + S + "/>";
      for (var t = 1; t < 3; t++) s += '<path d="M' + f(x - pw + t * pw * 0.66 + 1) + ",-0.5 l0.6," + f(-ph * 0.7) + '" stroke="' + pal.line + '" stroke-width="1" opacity=".6"/>';
      if (lynx && !o.night) for (t = 0; t < 5; t++) s += '<path d="M' + f(x - pw + t * pw * 0.48) + ",0 l-1.2,1.6" + '" stroke="' + pal.light + '" stroke-width="1.1"/>';
      return s;
    }

    /* far legs, darker, out of phase */
    out.push(hindLeg(-26, -sw, pal.far, true));
    out.push(frontLeg(27, -sw, pal.far, true));

    /* tail */
    var tl = lynx ? 11 : 22, tx = -44, ty = -hh - 1;
    var tang = lynx ? 0.55 : 0.15;
    var ex = tx - Math.cos(tang) * tl, ey = ty - Math.sin(tang) * tl;
    var tw = lynx ? 5.5 : 4.6;
    var tailD = "M" + f(tx + 4) + "," + f(ty - tw) + " Q" + f((tx + ex) / 2) + "," + f((ty + ey) / 2 - tw - 2) + " " + f(ex) + "," + f(ey - tw * 0.7) + " Q" + f(ex - tw * 1.3) + "," + f(ey) + " " + f(ex + 0.5) + "," + f(ey + tw * 0.9) + " Q" + f((tx + ex) / 2 + 2) + "," + f((ty + ey) / 2 + tw) + " " + f(tx + 4) + "," + f(ty + tw + 2) + " Z";
    var tcid = "t" + Math.floor(r() * 1e9);
    out.push('<clipPath id="' + tcid + '"><path d="' + tailD + '"/></clipPath><path d="' + tailD + '" fill="' + pal.base + '"/>');
    out.push('<g clip-path="url(#' + tcid + ')">');
    var tip = o.night ? "#5e5e5e" : "#1d1a17";
    if (lynx) out.push('<circle cx="' + f(ex) + '" cy="' + f(ey) + '" r="' + f(tw * 1.9) + '" fill="' + tip + '"/>');
    else {
      out.push('<path d="M' + f(tx + 6) + "," + f(ty + 1) + " L" + f(ex - 4) + "," + f(ey + 1) + " L" + f(ex - 4) + "," + f(ey + 12) + " L" + f(tx + 6) + "," + f(ty + 12) + ' Z" fill="' + (o.night ? "#ededed" : "#fbf6ea") + '"/>');
      out.push('<path d="M' + f(ex - 4) + "," + f(ey - 8) + " L" + f(ex + 5) + "," + f(ey - 8) + " L" + f(ex + 4) + "," + f(ey + 0.5) + " L" + f(ex - 4) + "," + f(ey + 0.5) + ' Z" fill="' + tip + '"/>');
      for (var bb = 1; bb < 3; bb++) { var bx = tx - tl * (0.25 + bb * 0.22); out.push('<path d="M' + f(bx) + "," + f(ty - 9) + " L" + f(bx - 1) + "," + f(ty - 1) + '" stroke="' + pal.spot + '" stroke-width="2.2"/>'); }
    }
    out.push('</g><path d="' + tailD + '" fill="none"' + S + "/>");

    /* torso */
    var wx = 20, wy = -sh - 5, hx = -30, hy = -hh - 4;
    var body = "M" + f(40) + "," + f(-sh + 6) +
      " C" + f(40) + "," + f(-sh - 4) + " " + f(32) + "," + f(wy - 2) + " " + f(wx) + "," + f(wy) +
      " C" + f(4) + "," + f(wy + 2) + " " + f(-12) + "," + f(hy + 1) + " " + f(hx) + "," + f(hy) +
      " C" + f(-42) + "," + f(hy - 1) + " " + f(-50) + "," + f(hy + 7) + " " + f(-49) + "," + f(-hh + 13) +
      " C" + f(-48) + "," + f(-hh + 22) + " " + f(-42) + "," + f(-hh + dp) + " " + f(-32) + "," + f(-hh + dp + (lynx ? 1 : 3)) +
      " C" + f(-20) + "," + f(-sh + dp + (lynx ? -3 : 1)) + " " + f(6) + "," + f(-sh + dp + 1) + " " + f(22) + "," + f(-sh + dp) +
      " C" + f(34) + "," + f(-sh + dp - 1) + " " + f(41) + "," + f(-sh + 16) + " " + f(40) + "," + f(-sh + 6) + " Z";
    out.push('<path d="' + body + '" fill="' + pal.base + '"' + S + "/>");
    var cid = "c" + Math.floor(r() * 1e9);
    out.push('<clipPath id="' + cid + '"><path d="' + body + '"/></clipPath><g clip-path="url(#' + cid + ')">');
    out.push('<path d="M-52,' + f(-hh + dp - 5) + " C-26," + f(-sh + dp - 5) + " 10," + f(-sh + dp - 7) + " 44," + f(-sh + dp - 9) + ' L44,10 L-52,10 Z" fill="' + pal.belly + '"/>');
    out.push('<path d="M' + f(hx) + "," + f(hy + 1) + " C" + f(-14) + "," + f(hy + 4) + " " + f(6) + "," + f(wy + 2) + " " + f(wx + 6) + "," + f(wy + 1) + '" stroke="' + pal.far + '" stroke-width="9" fill="none" opacity=".35" stroke-linecap="round"/>');
    if (!o.night) {
      var nSp = lynx ? Math.round(6 + spots * 28) : Math.round(14 + spots * 34);
      for (var i = 0; i < nSp; i++) {
        var sx = -50 + r() * 90, sy = Math.min(-hh, -sh) - 4 + r() * (dp + 6);
        if (lynx) out.push('<ellipse cx="' + f(sx) + '" cy="' + f(sy) + '" rx="' + f(1 + r() * 0.9) + '" ry="' + f(0.8 + r() * 0.6) + '" fill="' + pal.spot + '" opacity="' + f(0.12 + spots * 0.5) + '"/>');
        else out.push('<path d="M' + f(sx) + "," + f(sy) + " q" + f(1.6 + r() * 1.6) + "," + f(-1.6 - r()) + " " + f(3 + r() * 2) + "," + f(r() * 1.2) + '" stroke="' + pal.spot + '" stroke-width="' + f(2.2 + spots * 1.4) + '" stroke-linecap="round" fill="none" opacity="' + f(0.5 + spots * 0.45) + '"/>');
      }
      if (lynx) for (var g2 = 0; g2 < 90; g2++) { var gx = -50 + r() * 90, gy = -hh - 6 + r() * (dp + 4); out.push('<path d="M' + f(gx) + "," + f(gy) + " l" + f(0.8 + r() * 1.6) + "," + f(1.6 + r() * 2) + '" stroke="#f6f2e8" stroke-width=".9" opacity=".6"/>'); }
    }
    out.push("</g>");

    /* near legs on top */
    out.push(hindLeg(-33, sw, pal.leg, false));
    out.push(frontLeg(31, sw, pal.leg, false));
    /* muscle lines: shoulder blade and thigh */
    out.push('<path d="M' + f(26) + "," + f(-sh - 2) + " C" + f(18) + "," + f(-sh + 6) + " " + f(20) + "," + f(-sh + dp - 6) + " " + f(28) + "," + f(-sh + dp - 2) + '" stroke="' + pal.line + '" stroke-width="1" fill="none" opacity=".45"/>');
    out.push('<path d="M' + f(-22) + "," + f(-hh + 2) + " C" + f(-14) + "," + f(-hh + 10) + " " + f(-18) + "," + f(-hh + dp - 2) + " " + f(-25) + "," + f(-hh + dp + 4) + '" stroke="' + pal.line + '" stroke-width="1" fill="none" opacity=".45"/>');

    /* head */
    var Hx = lynx ? 51 : 50, Hy = -sh - (lynx ? 2 : 4), hr = lynx ? 12.5 : 12;
    var head = [];
    /* neck */
    head.push('<path d="M' + f(30) + "," + f(wy + 2) + " C" + f(42) + "," + f(wy - 4) + " " + f(Hx - 6) + "," + f(Hy - hr + 2) + " " + f(Hx) + "," + f(Hy - 4) + " L" + f(Hx - 2) + "," + f(Hy + 10) + " C" + f(46) + "," + f(-sh + 12) + " " + f(44) + "," + f(-sh + 14) + " " + f(40) + "," + f(-sh + 16) + ' Z" fill="' + pal.base + '"/>');
    /* ruff: flared beard below and behind the cheek */
    var rN = lynx ? 10 : 6, rL = lynx ? 12 : 5.5;
    var ruff = "";
    for (var k = 0; k < rN; k++) {
      var a = Math.PI * (0.38 + (k / (rN - 1)) * 0.62), bx2 = Hx - 3 + Math.cos(a) * (hr - 3), by2 = Hy + 3 + Math.sin(a) * (hr - 3);
      ruff += '<path d="M' + f(bx2 - 3) + "," + f(by2 - 1) + " L" + f(Hx - 3 + Math.cos(a) * (hr + rL)) + "," + f(Hy + 3 + Math.sin(a) * (hr + rL * (lynx ? 1.15 : 1))) + " L" + f(bx2 + 3) + "," + f(by2 + 1) + ' Z"/>';
    }
    head.push('<g fill="' + pal.light + '" stroke="' + pal.line + '" stroke-width="1" stroke-linejoin="round">' + ruff + "</g>");
    if (lynx && !o.night) head.push('<path d="M' + f(Hx - 6) + "," + f(Hy + hr + 2) + " l-2.5,8 M" + f(Hx) + "," + f(Hy + hr + 3) + " l0.5,8" + '" stroke="#1d1a17" stroke-width="2.4" stroke-linecap="round"/>');
    /* ears */
    var earH = lynx ? 15 : 12;
    [[-5, -0.18, true], [4, 0.1, false]].forEach(function (e) {
      var ex2 = Hx + e[0], ey2 = Hy - hr + 4, tipx = ex2 + e[1] * 12, tipy = ey2 - earH;
      head.push('<path d="M' + f(ex2 - 6.5) + "," + f(ey2 + 3) + " L" + f(tipx) + "," + f(tipy) + " L" + f(ex2 + 6.5) + "," + f(ey2 + 3) + ' Z" fill="' + (e[2] ? pal.far : pal.base) + '"' + S + "/>");
      if (!e[2]) head.push('<path d="M' + f(ex2 - 3) + "," + f(ey2 + 1) + " L" + f(tipx + 0.4) + "," + f(tipy + 5) + " L" + f(ex2 + 3.2) + "," + f(ey2 + 1) + ' Z" fill="' + (o.night ? "#c4c4c4" : (lynx ? "#e4ddd0" : "#ead7b8")) + '"/>');
      head.push('<path d="M' + f(tipx - 3) + "," + f(tipy + 5) + " L" + f(tipx) + "," + f(tipy) + " L" + f(tipx + 3) + "," + f(tipy + 5) + '" fill="' + (o.night ? "#6e6e6e" : "#1d1a17") + '"/>');
      var tlen = 1.5 + tufts * 15;
      head.push('<path d="M' + f(tipx) + "," + f(tipy + 0.5) + " q" + f(e[1] * 5 + 0.8) + "," + f(-tlen * 0.55) + " " + f(e[1] * 8 + 1.6) + "," + f(-tlen) + '" stroke="' + (o.night ? "#6e6e6e" : "#1d1a17") + '" stroke-width="' + f(1.2 + tufts * 1.3) + '" fill="none" stroke-linecap="round"/>');
    });
    head.push('<path d="M' + f(Hx - hr) + "," + f(Hy) + " C" + f(Hx - hr) + "," + f(Hy - hr * 1.05) + " " + f(Hx + hr * 0.7) + "," + f(Hy - hr * 1.05) + " " + f(Hx + hr * 0.95) + "," + f(Hy - 3) +
      " C" + f(Hx + hr + 4) + "," + f(Hy - 2) + " " + f(Hx + hr + 7) + "," + f(Hy + 1) + " " + f(Hx + hr + 7) + "," + f(Hy + 4) +
      " C" + f(Hx + hr + 6) + "," + f(Hy + 9) + " " + f(Hx + 4) + "," + f(Hy + hr) + " " + f(Hx - 4) + "," + f(Hy + hr - 1) +
      " C" + f(Hx - hr + 1) + "," + f(Hy + hr - 3) + " " + f(Hx - hr) + "," + f(Hy + 5) + " " + f(Hx - hr) + "," + f(Hy) + ' Z" fill="' + pal.base + '"' + S + "/>");
    head.push('<path d="M' + f(Hx + 6) + "," + f(Hy + 1) + " C" + f(Hx + 12) + "," + f(Hy - 2) + " " + f(Hx + hr + 6) + "," + f(Hy) + " " + f(Hx + hr + 6) + "," + f(Hy + 5) + " C" + f(Hx + hr + 3) + "," + f(Hy + 9) + " " + f(Hx + 8) + "," + f(Hy + 9) + " " + f(Hx + 4) + "," + f(Hy + 6) + ' Z" fill="' + pal.light + '"/>');
    head.push('<path d="M' + f(Hx + hr + 4.5) + "," + f(Hy + 1.2) + " l2.6,0.4 l-1.4,2.2 z" + '" fill="' + (o.night ? "#6e6e6e" : "#5a3a2e") + '"/>');
    head.push('<path d="M' + f(Hx + hr + 5) + "," + f(Hy + 4) + " q-1,2.4 -4,2.2" + '" stroke="' + pal.line + '" stroke-width="1" fill="none"/>');
    if (!o.night) {
      head.push('<path d="M' + f(Hx - 8) + "," + f(Hy + 3) + " q5,-1.2 9,1 M" + f(Hx - 9) + "," + f(Hy + 7) + " q5,0 9,2" + '" stroke="' + (lynx ? "#2a2622" : pal.spot) + '" stroke-width="1.3" fill="none" opacity=".75"/>');
      head.push('<ellipse cx="' + f(Hx + 5.5) + '" cy="' + f(Hy - 2.5) + '" rx="2.8" ry="2.3" fill="' + (lynx ? "#c7b347" : "#c9a03a") + '" stroke="' + pal.line + '" stroke-width=".9"/><ellipse cx="' + f(Hx + 6) + '" cy="' + f(Hy - 2.5) + '" rx=".9" ry="2" fill="#141008"/>');
      head.push('<path d="M' + f(Hx + 2.5) + "," + f(Hy - 2) + " q-1.5,3 -0.5,5" + '" stroke="#f7f3ea" stroke-width="1" fill="none" opacity=".9"/>');
    }
    for (var w = 0; w < 3; w++) head.push('<path d="M' + f(Hx + hr + 3) + "," + f(Hy + 5 + w * 1.4) + " q7," + f(-1 + w) + " 13," + f(w * 2 - 1) + '" stroke="#f7f3ea" stroke-width=".6" fill="none" opacity=".85"/>');
    out.push('<g transform="rotate(' + f(o.headTilt || 0) + " " + f(Hx - 6) + " " + f(Hy + 8) + ')">' + head.join("") + "</g>");
    return { svg: out.join(""), eye: [Hx + 5.5, Hy - 2.5], eye2: [Hx + 1, Hy - 3], box: [-65, -hh - 40, 80, 4], head: [Hx, Hy] };
  }

  /* ---------------- white-tailed deer (summer coat) ---------------- */
  function deer(look, o) {
    o = o || {};
    var pal = o.night ? { base: "#bdbdbd", far: "#929292", light: "#dedede", line: "#4a4a4a", nose: "#4a4a4a" } : { base: "#b26f3e", far: "#8a512b", light: "#f4ecdc", line: "#3a2414", nose: "#1d140c" };
    var S = ' stroke="' + pal.line + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
    var sh = 78 + look.legs * 12, dp = 34, sw = Math.sin((o.pose || 0) * Math.PI * 2), out = [];
    function leg(x0, swing, col, hind) {
      var top = -sh + 10, mid = hind ? [x0 + 8, -sh * 0.48] : [x0 + 1, -sh * 0.42], hk = hind ? [x0 - 6 + swing * 4, -sh * 0.28] : [x0 + 2 + swing * 4, -sh * 0.25], ft = [x0 + swing * 8, -5];
      var d = "M" + f(x0 - 8) + "," + f(top) + " C" + f(x0 - 9) + "," + f(top + 18) + " " + f(mid[0] - 5) + "," + f(mid[1] - 4) + " " + f(mid[0] - 3) + "," + f(mid[1]) + " L" + f(hk[0] - 2.4) + "," + f(hk[1]) + " L" + f(ft[0] - 1.8) + "," + f(ft[1]) +
        " L" + f(ft[0] + 2.4) + "," + f(ft[1]) + " L" + f(hk[0] + 2.4) + "," + f(hk[1]) + " L" + f(mid[0] + 3) + "," + f(mid[1]) + " C" + f(mid[0] + 6) + "," + f(mid[1] - 6) + " " + f(x0 + 10) + "," + f(top + 16) + " " + f(x0 + 9) + "," + f(top) + " Z";
      return '<path d="' + d + '" fill="' + col + '"' + S + '/><path d="M' + f(ft[0] - 2.4) + "," + f(ft[1]) + " l-0.6,5 l6,0 l-0.8,-5 z" + '" fill="#2a1d14"/>';
    }
    out.push(leg(-44, -sw, pal.far, true), leg(36, -sw, pal.far, false));
    var wy = -sh - dp + 2;
    var body = "M52," + f(-sh + 6) + " C50," + f(wy - 2) + " 34," + f(wy - 2) + " 18," + f(wy) + " C-6," + f(wy + 2) + " -30," + f(wy - 1) + " -46," + f(wy) +
      " C-60," + f(wy + 1) + " -66," + f(wy + 14) + " -62," + f(-sh + 2) + " C-58," + f(-sh + 14) + " -46," + f(-sh + 14) + " -32," + f(-sh + 8) +
      " C-10," + f(-sh + 4) + " 20," + f(-sh + 6) + " 36," + f(-sh + 8) + " C46," + f(-sh + 10) + " 52," + f(-sh + 10) + " 52," + f(-sh + 6) + " Z";
    out.push('<path d="M-60,' + f(wy + 4) + " q-10,0 -12,10 q8,2 13,-4 z" + '" fill="' + pal.base + '"' + S + '/><path d="M-72,' + f(wy + 14) + " q6,2 12,-3 l-1,-3 q-5,4 -11,6 z" + '" fill="' + pal.light + '"/>');
    out.push('<path d="' + body + '" fill="' + pal.base + '"' + S + "/>");
    out.push('<path d="M-36,' + f(-sh + 9) + " C-10," + f(-sh + 6) + " 20," + f(-sh + 8) + " 40," + f(-sh + 9) + '" stroke="' + pal.light + '" stroke-width="4" fill="none" opacity=".75"/>');
    out.push(leg(-38, sw, pal.base, true), leg(42, sw, pal.base, false));
    var nx = 46, ny = wy + 8, Hx = nx + 30, Hy = ny - 46;
    out.push('<path d="M' + f(nx - 12) + "," + f(ny + 4) + " C" + f(nx - 4) + "," + f(ny - 20) + " " + f(Hx - 14) + "," + f(Hy + 14) + " " + f(Hx - 8) + "," + f(Hy + 2) + " L" + f(Hx + 4) + "," + f(Hy + 8) + " C" + f(Hx - 2) + "," + f(Hy + 26) + " " + f(nx + 16) + "," + f(ny + 6) + " " + f(nx + 8) + "," + f(ny + 22) + ' Z" fill="' + pal.base + '"' + S + "/>");
    out.push('<path d="M' + f(Hx - 3) + "," + f(Hy + 10) + " q-3,7 -5,12 l4,-1 q3,-5 5,-10 z" + '" fill="' + pal.light + '"/>');
    out.push('<path d="M' + f(Hx - 11) + "," + f(Hy - 2) + " C" + f(Hx - 8) + "," + f(Hy - 10) + " " + f(Hx + 14) + "," + f(Hy - 7) + " " + f(Hx + 22) + "," + f(Hy + 3) + " C" + f(Hx + 19) + "," + f(Hy + 8) + " " + f(Hx) + "," + f(Hy + 11) + " " + f(Hx - 9) + "," + f(Hy + 6) + ' Z" fill="' + pal.base + '"' + S + "/>");
    out.push('<ellipse cx="' + f(Hx + 21) + '" cy="' + f(Hy + 3) + '" rx="2.6" ry="2.2" fill="' + pal.nose + '"/><path d="M' + f(Hx + 12) + "," + f(Hy + 7) + " q4,2 8,0" + '" stroke="' + pal.light + '" stroke-width="1.8" fill="none"/>');
    [[-6, 0], [-1, 1]].forEach(function (e, i) { out.push('<path d="M' + f(Hx + e[0]) + "," + f(Hy - 4) + " q" + f(-12 + i * 5) + "," + f(-8) + " " + f(-15 + i * 7) + "," + f(-18) + " q" + f(9) + "," + f(4) + " " + f(14 - i * 3) + "," + f(17) + ' z" fill="' + (i ? pal.base : pal.far) + '"' + S + "/>"); });
    if (o.antlers) out.push('<path d="M' + f(Hx + 1) + "," + f(Hy - 6) + " q-1,-12 9,-18 m-5,5 q1,-5 5,-7 M" + f(Hx + 4) + "," + f(Hy - 6) + " q4,-10 12,-13" + '" stroke="' + (o.night ? "#dcdcdc" : "#9a7a5a") + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>');
    if (!o.night) out.push('<circle cx="' + f(Hx + 7) + '" cy="' + f(Hy) + '" r="2.1" fill="#120c06"/><circle cx="' + f(Hx + 7.6) + '" cy="' + f(Hy - 0.7) + '" r=".6" fill="#fff"/>');
    return { svg: out.join(""), eye: [Hx + 7, Hy], eye2: [Hx + 4, Hy - 1], box: [-80, Hy - 30, Hx + 30, 4], head: [Hx, Hy] };
  }

  /* ---------------- trail camera photo ---------------- */
  var SITES = {
    "SP-07": { sky: "#7f8f73", ground: "#5d5539", far: "#4e5c48", plant: "fern" },
    "SP-12": { sky: "#93998a", ground: "#6c6649", far: "#5b6450", plant: "grass" },
    "SP-21": { sky: "#8c958e", ground: "#6c6a5c", far: "#5a6461", plant: "rock" }
  };
  function photo(p, o) {
    o = o || {};
    var r = rngOf(p.seed), n = !!p.night, W = 400, H = 300;
    var site = SITES[p.cam] || [SITES["SP-07"], SITES["SP-12"], SITES["SP-21"]][Math.floor(r() * 3)];
    var id = "ph" + (p.seed % 1e7) + (o.uid || "");
    var g = [];
    var gy = 214 + r() * 22;
    /* backdrop */
    g.push('<rect width="400" height="300" fill="' + (n ? "#1b1b1b" : site.sky) + '"/>');
    if (!n) g.push('<rect width="400" height="160" fill="url(#' + id + 'sky)"/>');
    for (var i = 0; i < 9; i++) {
      var d = r(), x = r() * 400, w = 6 + d * 26, c = n ? "rgb(" + Math.round(46 + d * 70) + "," + Math.round(46 + d * 70) + "," + Math.round(46 + d * 70) + ")" : mix(site.far, "#2c2a20", d * 0.7);
      g.push('<path d="M' + f(x) + ",0 L" + f(x + w) + ",0 L" + f(x + w * 1.12) + "," + f(gy + 4) + " L" + f(x - w * 0.12) + "," + f(gy + 4) + ' Z" fill="' + c + '" opacity="' + f(0.5 + d * 0.5) + '"/>');
      if (d > 0.55) for (var k = 0; k < 4; k++) { var bx = x + r() * w; g.push('<path d="M' + f(bx) + "," + f(r() * gy) + " l" + f((r() - 0.5) * 2) + "," + f(10 + r() * 20) + '" stroke="' + (n ? "#2a2a2a" : "#2a251b") + '" stroke-width="1" opacity=".5"/>'); }
    }
    for (i = 0; i < 26; i++) { var lx = r() * 400, ly = r() * 130; g.push('<ellipse cx="' + f(lx) + '" cy="' + f(ly) + '" rx="' + f(12 + r() * 26) + '" ry="' + f(6 + r() * 12) + '" fill="' + (n ? "rgba(90,90,90,.35)" : "rgba(70,92,52,.45)") + '"/>'); }
    g.push('<path d="M0,' + f(gy) + " Q200," + f(gy - 10) + " 400," + f(gy + 4) + ' L400,300 L0,300 Z" fill="' + (n ? "#3a3a3a" : site.ground) + '"/>');
    for (i = 0; i < 70; i++) { var sx = r() * 400, sy = gy + r() * (300 - gy); g.push('<path d="M' + f(sx) + "," + f(sy) + " l" + f(2 + r() * 5) + "," + f(r() * 1.5) + '" stroke="' + (n ? "#777" : r() < 0.5 ? "#8a7a52" : "#4a4230") + '" stroke-width="1.4" opacity=".7"/>'); }
    if (site.plant === "rock") for (i = 0; i < 4; i++) { var rx = r() * 400, rw = 20 + r() * 40; g.push('<path d="M' + f(rx) + "," + f(gy + 8 + r() * 20) + " q" + f(rw * 0.2) + "," + f(-rw * 0.6) + " " + f(rw * 0.6) + "," + f(-rw * 0.5) + " q" + f(rw * 0.4) + "," + f(rw * 0.1) + " " + f(rw * 0.4) + "," + f(rw * 0.5) + ' z" fill="' + (n ? "#5a5a5a" : "#8b877a") + '" stroke="' + (n ? "#444" : "#5c5a50") + '"/>'); }

    /* animal */
    var eyes = [];
    if (p.cls > 0) {
      var a, dir = r() < 0.5 ? 1 : -1, dist = 0.82 + r() * 0.42, cx = 120 + r() * 160;
      var pose = r();
      if (p.cls === 1) a = deer(p.look, { night: n, pose: pose, antlers: p.seed % 3 === 0 });
      else a = cat(p.cls === 3 ? "lynx" : "bobcat", p.look, { night: n, pose: pose, seed: p.seed, headTilt: (r() - 0.5) * 10 });
      var scl = (p.cls === 1 ? 1.3 : 1.75) * dist;
      if (p.hidden === "tufts") { cx = dir > 0 ? 330 + r() * 20 : 70 - r() * 20; }
      var tr = "translate(" + f(cx) + "," + f(gy + 14 * dist) + ") scale(" + f(dir * scl) + "," + f(scl) + ")";
      var blur = n && r() < 0.5 ? ' filter="url(#' + id + 'mb)"' : "";
      g.push('<g transform="' + tr + '"' + blur + ">" + a.svg + "</g>");
      if (p.extra && p.extra.kitten) {
        var k2 = cat("lynx", { legs: 0.62, paws: 0.7, tufts: 0.5, spots: 0.3, coat: 0.3 }, { night: n, pose: 0.3, seed: p.seed + 3 });
        var kx = cx - dir * 120 * dist;
        g.push('<g transform="translate(' + f(kx) + "," + f(gy + 18 * dist) + ") scale(" + f(dir * scl * 0.62) + "," + f(scl * 0.62) + ')">' + k2.svg + "</g>");
        eyes.push([kx + dir * k2.eye[0] * scl * 0.62, gy + 18 * dist + k2.eye[1] * scl * 0.62, 4], [kx + dir * k2.eye2[0] * scl * 0.62, gy + 18 * dist + k2.eye2[1] * scl * 0.62, 3.4]);
      }
      eyes.push([cx + dir * a.eye[0] * scl, gy + 14 * dist + a.eye[1] * scl, 6], [cx + dir * a.eye2[0] * scl, gy + 14 * dist + a.eye2[1] * scl, 5]);
      if (p.hidden === "legs" || p.hidden === "paws") {
        for (i = 0; i < 9; i++) { var fx = cx - 90 + r() * 180; g.push(plant(fx, 300, 46 + r() * 36, n, site.plant === "rock" ? "grass" : site.plant, r)); }
      }
    } else if (r() < 0.5) {
      for (i = 0; i < 6; i++) g.push('<ellipse cx="' + f(260 + r() * 140) + '" cy="' + f(r() * 160) + '" rx="' + f(20 + r() * 30) + '" ry="' + f(8 + r() * 10) + '" fill="' + (n ? "rgba(230,230,230,.4)" : "rgba(100,128,64,.6)") + '" transform="rotate(' + f(r() * 40 - 20) + ')"/>');
    }
    /* foreground plants */
    for (i = 0; i < (n ? 7 : 5); i++) g.push(plant(r() * 400, 304, 28 + r() * 40, n, site.plant === "rock" ? "grass" : site.plant, r));
    /* night flash and eyeshine */
    var defs = '<defs><linearGradient id="' + id + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6cf" stop-opacity=".55"/><stop offset="1" stop-color="#e9e6cf" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + 'fl" cx=".5" cy=".62" r=".72"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".55" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>' +
      '<radialGradient id="' + id + 'vg" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' +
      '<radialGradient id="' + id + 'eye"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + id + 'mb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4 0.4"/></filter>' +
      '<filter id="' + id + 'gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="' + (p.seed % 97) + '"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0"/></filter></defs>';
    if (n) {
      g.push('<rect width="400" height="300" fill="url(#' + id + 'fl)"/>');
      eyes.forEach(function (e) { g.push('<circle cx="' + f(e[0]) + '" cy="' + f(e[1]) + '" r="' + f(e[2]) + '" fill="url(#' + id + 'eye)"/>'); });
      if (!o.light) g.push('<rect width="400" height="300" filter="url(#' + id + 'gr)" opacity=".7"/>');
    } else g.push('<rect width="400" height="300" fill="url(#' + id + 'vg)"/>');
    /* camera stamp */
    if (!o.noStamp) {
      g.push('<rect y="276" width="400" height="24" fill="#000" opacity=".8"/>');
      g.push('<g font-family="IBM Plex Mono, ui-monospace, monospace" font-size="12" fill="#f0f0f0">' +
        '<text x="10" y="292">' + p.cam + '</text>' +
        '<circle cx="74" cy="288" r="5" fill="#f0f0f0"/><circle cx="76.5" cy="286.5" r="4.4" fill="#000"/>' +
        '<text x="86" y="292">' + p.temp + '&#176;F</text>' +
        '<text x="390" y="292" text-anchor="end">' + p.stamp + (n ? "  IR" : "") + "</text></g>");
    }
    var inner = (n ? '<g style="filter:grayscale(1)">' : "<g>") + g.join("") + "</g>";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">' + defs + inner + "</svg>";
  }
  function plant(x, y, h, n, kind, r) {
    var col = n ? "#d6d6d6" : (kind === "fern" ? mix("#5f7f3e", "#87a35a", r()) : mix("#7f8f4c", "#a6a668", r()));
    var s = "";
    if (kind === "fern") {
      for (var k = 0; k < 4; k++) {
        var ang = -Math.PI / 2 + (k - 1.5) * 0.4, L = h * (0.8 + r() * 0.3), ex = x + Math.cos(ang) * L, ey = y + Math.sin(ang) * L;
        s += '<path d="M' + f(x) + "," + f(y) + " Q" + f(x + Math.cos(ang) * L * 0.5 + 6) + "," + f(y + Math.sin(ang) * L * 0.5) + " " + f(ex) + "," + f(ey) + '" stroke="' + col + '" stroke-width="1.8" fill="none"/>';
        for (var l = 1; l < 7; l++) { var t = l / 7, lx = x + (ex - x) * t, ly = y + (ey - y) * t, ll = h * 0.16 * (1 - t * 0.8); s += '<path d="M' + f(lx) + "," + f(ly) + " q" + f(-ll * 0.6) + "," + f(-ll * 0.2) + " " + f(-ll) + "," + f(-ll * 0.7) + " M" + f(lx) + "," + f(ly) + " q" + f(ll * 0.6) + "," + f(-ll * 0.2) + " " + f(ll) + "," + f(-ll * 0.7) + '" stroke="' + col + '" stroke-width="1.6" fill="none"/>'; }
      }
    } else {
      for (var b = 0; b < 7; b++) { var bx = x + (r() - 0.5) * 20; s += '<path d="M' + f(bx) + "," + f(y) + " q" + f((r() - 0.5) * 12) + "," + f(-h * 0.6) + " " + f((r() - 0.5) * 24) + "," + f(-h * (0.7 + r() * 0.4)) + '" stroke="' + col + '" stroke-width="2" fill="none" stroke-linecap="round"/>'; }
    }
    return s;
  }

  /* Field-guide portrait: a cat or deer on a paper card, no camera effects. */
  function guide(kind, o) {
    o = o || {};
    var look = kind === "lynx" ? { legs: 0.74, paws: 0.8, tufts: 0.85, spots: 0.18, coat: 0.22 } : kind === "bobcat" ? { legs: 0.46, paws: 0.32, tufts: 0.28, spots: 0.85, coat: 0.8 } : { legs: 0.8 };
    var a = kind === "deer" ? deer(look, { pose: 0.1, antlers: true }) : cat(kind, look, { pose: 0.15, seed: kind === "lynx" ? 11 : 23 });
    var vb = o.vb || (kind === "deer" ? "-95 -170 200 180" : "-80 -112 175 120");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" role="img" aria-label="' + kind + '"><ellipse cx="0" cy="2" rx="95" ry="5" fill="#2b3330" opacity=".12"/>' + a.svg + "</svg>";
  }

  ART.cat = cat; ART.deer = deer; ART.photo = photo; ART.guide = guide; ART.mix = mix; ART.rngOf = rngOf;
})(this);
