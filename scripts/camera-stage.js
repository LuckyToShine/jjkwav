/* ==========================================================================
   jjkwav: camera + performance helpers (deterministic, GSAP 3)
   Every helper ADDS tweens or sets to a paused timeline you own, at an
   absolute time local to that timeline. Nothing plays, loops or reads the
   clock; random-looking motion comes from a seeded hash.

   CameraStage.pose(tl, group, name, at)          1-frame snap pose: show the child
                                                  [data-p=name] of group, hide its siblings
   CameraStage.lipflap(tl, mouth, words, o)       stepped mouth flaps over word times
                                                  (mouth = group with [data-p=closed|mid|open])
   CameraStage.blinks(tl, eyes, times, o)         1-2 frame blinks (eyes = pose group open|shut)
   CameraStage.shake(tl, target, at, dur, o)      3 px, 12 fps stepped micro-shake
   CameraStage.push(tl, cam, at, dur, o)          slow push-in / drift on a camera <g>
   CameraStage.dutch(tl, cam, at, deg, o)         set a Dutch tilt that still covers the frame
   CameraStage.pop(tl, target, at, o)             1-frame snap entrance (scale overshoot, stepped)
   CameraStage.progress(tl, fill, dur)            wavy progress fill across the whole skit
   ========================================================================== */
(function (g) {
  "use strict";

  function hash(n, seed) {
    var x = Math.sin(n * 127.1 + (seed || 1) * 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }
  function els(target) {
    if (typeof target === "string") return Array.prototype.slice.call(document.querySelectorAll(target));
    return target.length !== undefined ? Array.prototype.slice.call(target) : [target];
  }

  var CS = {
    hash: hash,

    pose: function (tl, group, name, at) {
      els(group).forEach(function (grp) {
        Array.prototype.forEach.call(grp.children, function (c) {
          if (!c.hasAttribute("data-p")) return;
          tl.set(c, { opacity: c.getAttribute("data-p") === name ? 1 : 0 }, at);
        });
      });
      return at;
    },

    /* words: [{s, e}] (or [s, e] pairs) in seconds local to tl.
       o.fps (12), o.offset (0), o.cycle (["open", "mid"]), o.rest ("closed"). */
    lipflap: function (tl, mouth, words, o) {
      o = o || {};
      var fps = o.fps || 12, off = o.offset || 0, cycle = o.cycle || ["open", "mid"], rest = o.rest || "closed";
      var step = 1 / fps, n = 0;
      CS.pose(tl, mouth, rest, 0);
      words.forEach(function (w, i) {
        var s = (w.s !== undefined ? w.s : w[0]) + off, e = (w.e !== undefined ? w.e : w[1]) + off;
        var next = words[i + 1];
        var ns = next ? (next.s !== undefined ? next.s : next[0]) + off : Infinity;
        for (var t = s; t < e - step * 0.5; t += step) CS.pose(tl, mouth, cycle[n++ % cycle.length], t);
        if (ns - e > step * 1.5) CS.pose(tl, mouth, rest, e);
      });
      return tl;
    },

    blinks: function (tl, eyes, times, o) {
      o = o || {};
      var hold = (o.frames || 2) / 30;
      times.forEach(function (t) {
        CS.pose(tl, eyes, o.shut || "shut", t);
        CS.pose(tl, eyes, o.open || "open", t + hold);
      });
      return tl;
    },

    /* Stepped micro-shake: re-poses every 1/fps; returns to rest at the end. */
    shake: function (tl, target, at, dur, o) {
      o = o || {};
      var amp = o.amp === undefined ? 3 : o.amp, fps = o.fps || 12, seed = o.seed || 1, rot = o.rot || 0;
      var n = Math.max(1, Math.round(dur * fps));
      for (var k = 0; k < n; k++) {
        tl.set(target, { x: hash(k * 3, seed) * amp, y: hash(k * 3 + 1, seed) * amp, rotation: hash(k * 3 + 2, seed) * rot }, at + k / fps);
      }
      tl.set(target, { x: 0, y: 0, rotation: 0 }, at + dur);
      return at + dur;
    },

    /* o.from / o.to scale, o.x / o.y end offset (px), o.rot end rotation, o.ease ("none"),
       o.origin (svgOrigin "500 625" by default for a 1000 x 1250 shot). */
    push: function (tl, cam, at, dur, o) {
      o = o || {};
      var origin = o.origin || "500 625";
      tl.fromTo(
        cam,
        { scale: o.from || 1, x: o.x0 || 0, y: o.y0 || 0, rotation: o.rot0 || 0, svgOrigin: origin },
        { scale: o.to || 1.08, x: o.x || 0, y: o.y || 0, rotation: o.rot === undefined ? o.rot0 || 0 : o.rot, svgOrigin: origin, duration: dur, ease: o.ease || "none", immediateRender: false },
        at,
      );
      return at + dur;
    },

    /* Dutch tilt that still covers the 1000 x 1250 frame: scale grows with the angle. */
    dutch: function (tl, cam, at, deg, o) {
      o = o || {};
      var r = (Math.abs(deg) * Math.PI) / 180, w = 1000, h = 1250;
      var cover = Math.max((w * Math.cos(r) + h * Math.sin(r)) / w, (w * Math.sin(r) + h * Math.cos(r)) / h);
      tl.set(cam, { rotation: deg, scale: cover * (o.extra || 1), svgOrigin: o.origin || "500 625" }, at);
      return cover;
    },

    /* Stepped "on twos" snap entrance: big, overshoot, settle, in 3 held frames. */
    pop: function (tl, target, at, o) {
      o = o || {};
      var s = o.scale || 1, fr = 1 / (o.fps || 15);
      tl.set(target, { opacity: 1, scale: s * 1.25, transformOrigin: o.origin || "50% 50%" }, at);
      tl.set(target, { scale: s * 0.94 }, at + fr);
      tl.set(target, { scale: s }, at + fr * 2);
      return at + fr * 2;
    },

    progress: function (tl, fill, dur) {
      tl.fromTo(fill, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, transformOrigin: "0% 50%", duration: dur, ease: "none" }, 0);
      return tl;
    },
  };

  g.CameraStage = CS;
})(window);
