/* ==========================================================================
   jjkwav: Gege ink kit (deterministic)
   window.GegeBoil.run(tl, turb, at, dur)   8 fps line boil: steps an <feTurbulence>
                                            seed through [1, 7, 19] on a paused timeline.
   window.GegeInk.apply(scope)              fills declarative ink paths once at setup:
     <path data-taper="x y x y ..." data-w="4.5" [data-ends="both|start|end"]>
         G-pen / brush stroke: a filled polygon, fat in the middle, pointed tips.
     <path data-hatch="x y w h angleDeg gap" [data-seed] [data-jit]>
         dry-brush hatching: parallel strokes with seeded ragged ends (stroke it).
     <path data-radial="cx cy r0 r1 count" [data-seed] [data-wmax]>
         shuchusen focus lines: thin wedges pointing at (cx, cy) (fill it).
     <path data-speed="x y w h angleDeg count" [data-seed] [data-wmax]>
         speed lines: thin tapered wedges along angleDeg (fill it).
   Nothing reads the clock or Math.random(): every shape is a pure function of
   its attributes and seed, so every render and every seek is identical.
   ========================================================================== */
(function (g) {
  "use strict";

  var SEEDS = [1, 7, 19];

  /* Seeded hash -> [-1, 1]. Pure function of (n, seed). */
  function hash(n, seed) {
    var x = Math.sin(n * 127.1 + (seed || 1) * 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function nums(s) {
    return String(s).trim().split(/[\s,]+/).map(Number);
  }
  function f(n) {
    return Math.round(n * 100) / 100;
  }

  /* Catmull-Rom through the control points, `per` samples per span. */
  function smooth(pts, per) {
    if (pts.length < 3) return pts.slice();
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var k = 0; k < per; k++) {
        var t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /* Tapered brush stroke along a polyline -> closed polygon path data. */
  function taper(flat, wMax, ends) {
    var pts = [];
    for (var i = 0; i + 1 < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
    var s = smooth(pts, 10);
    var n = s.length;
    if (n < 2) return "";
    var left = [], right = [];
    for (var j = 0; j < n; j++) {
      var a = s[Math.max(0, j - 1)], b = s[Math.min(n - 1, j + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len;
      var t = j / (n - 1);
      var prof;
      if (ends === "start") prof = Math.pow(Math.min(1, t * 2.2), 0.7);
      else if (ends === "end") prof = Math.pow(Math.min(1, (1 - t) * 2.2), 0.7);
      else prof = Math.pow(Math.sin(Math.PI * t), 0.55);
      var w = (wMax / 2) * Math.max(0.06, prof);
      left.push([s[j][0] + nx * w, s[j][1] + ny * w]);
      right.push([s[j][0] - nx * w, s[j][1] - ny * w]);
    }
    var d = "M" + f(left[0][0]) + " " + f(left[0][1]);
    for (var k = 1; k < n; k++) d += "L" + f(left[k][0]) + " " + f(left[k][1]);
    for (var m = n - 1; m >= 0; m--) d += "L" + f(right[m][0]) + " " + f(right[m][1]);
    return d + "Z";
  }

  /* Parallel hatch strokes filling a w x h box rotated by angle about its centre. */
  function hatch(x, y, w, h, ang, gap, seed, jit) {
    var cx = x + w / 2, cy = y + h / 2, r = (ang * Math.PI) / 180;
    var ux = Math.cos(r), uy = Math.sin(r), vx = -uy, vy = ux;
    var half = Math.hypot(w, h) / 2, d = "", i = 0;
    for (var o = -half; o <= half; o += gap, i++) {
      var a = -half * (0.55 + 0.45 * Math.abs(hash(i, seed))) + jit * hash(i + 50, seed);
      var b = half * (0.55 + 0.45 * Math.abs(hash(i + 99, seed))) + jit * hash(i + 150, seed);
      var x1 = cx + vx * o + ux * a, y1 = cy + vy * o + uy * a;
      var x2 = cx + vx * o + ux * b, y2 = cy + vy * o + uy * b;
      d += "M" + f(x1) + " " + f(y1) + "L" + f(x2) + " " + f(y2);
    }
    return d;
  }

  /* Focus lines: thin wedges from radius r1 inward to a jittered r0. */
  function radial(cx, cy, r0, r1, count, seed, wmax) {
    var d = "";
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 + hash(i, seed) * (Math.PI / count) * 0.8;
      var inner = r0 * (1 + 0.35 * Math.abs(hash(i + 31, seed)));
      var half = (wmax * (0.35 + 0.65 * Math.abs(hash(i + 77, seed)))) / 2 / r1;
      var tx = cx + Math.cos(a) * inner, ty = cy + Math.sin(a) * inner;
      var ax = cx + Math.cos(a - half) * r1, ay = cy + Math.sin(a - half) * r1;
      var bx = cx + Math.cos(a + half) * r1, by = cy + Math.sin(a + half) * r1;
      d += "M" + f(tx) + " " + f(ty) + "L" + f(ax) + " " + f(ay) + "L" + f(bx) + " " + f(by) + "Z";
    }
    return d;
  }

  /* Speed lines: thin wedges along angle, spread across a w x h box. */
  function speed(x, y, w, h, ang, count, seed, wmax) {
    var cx = x + w / 2, cy = y + h / 2, r = (ang * Math.PI) / 180;
    var ux = Math.cos(r), uy = Math.sin(r), vx = -uy, vy = ux, d = "";
    var span = Math.abs(w * vx) + Math.abs(h * vy), len = Math.abs(w * ux) + Math.abs(h * uy);
    for (var i = 0; i < count; i++) {
      var o = (hash(i, seed) * span) / 2;
      var a = (-len / 2) * (0.3 + 0.7 * Math.abs(hash(i + 13, seed)));
      var b = (len / 2) * (0.3 + 0.7 * Math.abs(hash(i + 29, seed)));
      var hw = (wmax * (0.3 + 0.7 * Math.abs(hash(i + 61, seed)))) / 2;
      var mx = cx + vx * o, my = cy + vy * o;
      d += "M" + f(mx + ux * a) + " " + f(my + uy * a);
      d += "L" + f(mx + ux * b + vx * hw) + " " + f(my + uy * b + vy * hw);
      d += "L" + f(mx + ux * b - vx * hw) + " " + f(my + uy * b - vy * hw) + "Z";
    }
    return d;
  }

  g.GegeInk = {
    hash: hash,
    taper: taper,
    hatch: hatch,
    radial: radial,
    speed: speed,
    /* Fill every declarative ink path under scope. Call once, before building the timeline. */
    apply: function (scope) {
      var root = scope || document;
      root.querySelectorAll("path[data-taper]").forEach(function (p) {
        p.setAttribute("d", taper(nums(p.getAttribute("data-taper")), Number(p.getAttribute("data-w") || 4), p.getAttribute("data-ends") || "both"));
      });
      root.querySelectorAll("path[data-hatch]").forEach(function (p) {
        var v = nums(p.getAttribute("data-hatch"));
        p.setAttribute("d", hatch(v[0], v[1], v[2], v[3], v[4], v[5] || 8, Number(p.getAttribute("data-seed") || 1), Number(p.getAttribute("data-jit") || 4)));
      });
      root.querySelectorAll("path[data-radial]").forEach(function (p) {
        var v = nums(p.getAttribute("data-radial"));
        p.setAttribute("d", radial(v[0], v[1], v[2], v[3], v[4] || 80, Number(p.getAttribute("data-seed") || 1), Number(p.getAttribute("data-wmax") || 14)));
      });
      root.querySelectorAll("path[data-speed]").forEach(function (p) {
        var v = nums(p.getAttribute("data-speed"));
        p.setAttribute("d", speed(v[0], v[1], v[2], v[3], v[4], v[5] || 40, Number(p.getAttribute("data-seed") || 1), Number(p.getAttribute("data-wmax") || 6)));
      });
    },
  };

  g.GegeBoil = {
    SEEDS: SEEDS,
    /* Step the seed of `turb` (an <feTurbulence> element or selector) through
       SEEDS at `fps` (default 8) from `at` for `dur` seconds. */
    run: function (tl, turb, at, dur, o) {
      o = o || {};
      var fps = o.fps || 8, seeds = o.seeds || SEEDS, n = Math.ceil(dur * fps);
      for (var k = 0; k <= n; k++) tl.set(turb, { attr: { seed: seeds[k % seeds.length] } }, at + k / fps);
      return at + dur;
    },
  };
})(window);
