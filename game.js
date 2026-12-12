var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
;
(() => {
  "use strict";
  const F = 24e3, TAU2 = 2 * Math.PI, len = (t2) => Math.round(t2 * F);
  const clamp = (v2) => Math.min(1, Math.max(0, +v2 || 0));
  const ramp = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const span = (t2) => new Float32Array(len(t2));
  let seed2 = 450780;
  function rnd2() {
    seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0;
    return seed2 / 4294967296;
  }
  const n = () => 2 * rnd2() - 1, between = (a, b) => a + rnd2() * (b - a);
  function normal(x, level, peak = 0.93) {
    let s = 0, m = 1e-8;
    for (let i = 0; i < x.length; i++) {
      s += x[i] * x[i];
      m = Math.max(m, Math.abs(x[i]));
    }
    const k = level ? Math.min(peak / m, level / Math.sqrt(s / x.length)) : peak / m;
    for (let i = 0; i < x.length; i++) x[i] *= k;
    return x;
  }
  function mode(x, at2, hz, peak, decay, glide = 0, rise = 55e-5) {
    const i0 = len(at2), end = Math.min(x.length, i0 + len(decay * 6));
    const k = Math.exp(-1 / (F * decay)), h = Math.exp(-1 / (F * rise));
    let a = peak, attack = 1, ph = 0, step = TAU2 * hz / F, d = glide * step / (F * decay);
    for (let i = i0; i < end; i++) {
      x[i] += a * (1 - attack) * Math.sin(ph);
      step += d;
      ph += step;
      a *= k;
      attack *= h;
    }
  }
  function hit(x, at2, hz, peak, decay) {
    const i0 = len(at2), end = Math.min(x.length, i0 + len(decay * 5));
    let a = peak, q = 0, l2 = 0, k = Math.exp(-1 / (F * decay)), c2 = 1 - Math.exp(-TAU2 * hz / F);
    for (let i = i0; i < end; i++) {
      q += c2 * (n() - q);
      l2 += c2 * 0.21 * (q - l2);
      x[i] += a * (q - l2);
      a *= k;
    }
  }
  function bed(x, bass, low, mid, upper, high) {
    let a = 0, b = 0, c2 = 0, d = 0, e2 = 0, amp = 1, target2 = 1;
    for (let i = 0; i < x.length; i++) {
      if (!(i % 2736)) target2 = 0.87 + rnd2() * 0.26;
      amp += 7e-4 * (target2 - amp);
      const w = n();
      a += 9e-3 * (w - a);
      b += 0.055 * (w - b);
      c2 += 0.19 * (w - c2);
      d += 0.51 * (w - d);
      e2 += 0.79 * (w - e2);
      x[i] += amp * (a * bass + (b - a) * low + (c2 - b) * mid + (d - c2) * upper + (e2 - d) * high);
    }
  }
  function seamless(x) {
    const k = len(0.21), end = x.length - k;
    for (let i = 0; i < k; i++) {
      const f = i * Math.PI / (2 * k);
      x[i] = x[i] * Math.sin(f) + x[i + end] * Math.cos(f);
    }
    return x.subarray(0, end);
  }
  function pane(s) {
    const x = span(s);
    bed(x, 1.52, 1, 0.43, 0.19, 0.07);
    for (let t2 = 1e-3; t2 < s; t2 += between(6e-3, 0.105)) {
      const f = between(560, 2240), a = 0.018 + 0.19 * rnd2() ** 4;
      hit(x, t2, 1.6 * f, a, 5e-3);
      mode(x, t2, f, a * 0.32, 8e-3, -0.032);
      mode(x, t2, 2.17 * f, a * 0.12, 38e-4);
    }
    return normal(seamless(x), 0.1);
  }
  function drops() {
    let x = span(0.22);
    const f = between(410, 1120);
    hit(x, 0, 2500, 0.63, 4e-3);
    hit(x, 4e-3, 1100, 0.24, 0.018);
    mode(x, 0, f, 0.15, 0.013, -0.04);
    mode(x, 0, 2.84 * f, 0.046, 0.018);
    mode(x, 2e-3, 3.9 * f, 0.026, 0.023);
    return normal(x, 0);
  }
  function jet(s) {
    const x = span(s);
    bed(x, 0.14, 0.47, 0.76, 0.39, 0.1);
    for (let t2 = 2e-3; t2 < s; t2 += 4e-4 + 4e-3 * rnd2()) {
      const f = 330 + 3400 * rnd2() ** 1.4, a = between(0.02, 0.14);
      mode(x, t2, f, a, 2e-3 + 5 / f, 0.07, 8e-4);
      hit(x, t2, 2400, a, 4e-3);
    }
    for (let t2 = 0.02; t2 < s; t2 += between(0.04, 0.31)) {
      const f = between(285, 790);
      for (let j = 0; j < 3; j++)
        mode(x, t2 + between(8e-3, 0.034) * j, f * (1 + j * 0.26), 0.052 + rnd2() * 0.066, 0.012, 0.143, 14e-4);
    }
    return normal(seamless(x), 0.1);
  }
  function sponge() {
    const x = span(2.45);
    bed(x, 0.03, 0.66, 1.32, 0.47, 0.18);
    for (let i = 0; i < 880; i++) {
      const t2 = rnd2() * 2.42;
      hit(x, t2, between(1050, 4e3), between(0.17, 0.44), 3e-3);
      mode(x, t2, between(310, 1830), 0.13, 27e-4, 0.14);
    }
    return normal(seamless(x), 0.1);
  }
  function dish(wood2) {
    const x = span(0.92), base = wood2 ? between(660, 810) : between(490, 560);
    const contacts = wood2 ? [[0, 0.76], [0.048, 1], [0.14, 0.34]] : [[0, 1], [0.033, 0.52], [0.078, 0.16]];
    for (const [t2, mag] of contacts) {
      hit(x, t2, wood2 ? 2060 : 1280, 0.72 * mag, 0.01);
      hit(x, t2, 4500, 0.29 * mag, 2e-3);
      mode(x, t2, 169, 0.33 * mag, 0.025, -0.025);
      const modes = wood2 ? [[1, 0.6, 0.021], [1.56, 0.43, 0.014], [2.3, 0.27, 0.032], [3.9, 0.1, 0.04]] : [[1, 0.34, 0.048], [1.24, 0.16, 0.055], [2.71, 0.3, 0.091], [2.74, 0.12, 0.068], [4.61, 0.18, 0.05], [6.44, 0.09, 0.04], [7.8, 0.03, 0.024]];
      for (const [f, v2, d] of modes) mode(x, t2, f * base, v2 * mag, d);
    }
    if (wood2) {
      mode(x, 0.044, 1406, 0.28, 0.083);
      mode(x, 0.044, 3384, 0.1, 0.041);
    }
    return normal(x, 0);
  }
  function vibrate() {
    const x = span(1.04);
    for (const [at2, duration] of [[0.01, 0.344], [0.488, 0.317]]) {
      let p2 = 0, q = 0;
      for (let i = 0; i < len(duration + 0.065); i++) {
        const t2 = i / F, a = ramp(t2 / 0.032) * ramp((duration + 0.065 - t2) / 0.084);
        p2 += TAU2 / F * (132 + 32 * a + 1.9 * Math.sin(t2 * 44));
        q += 0.36 * (n() - q);
        x[i + len(at2)] += a * (Math.sin(p2) + 0.52 * Math.sin(p2 * 2 + 0.72) + 0.15 * Math.sin(3 * p2) + 0.048 * Math.sin(7 * p2) + q * 0.15) * (1 + 0.073 * Math.cos(145 * t2));
      }
      hit(x, at2, 1300, 0.24, 0.016);
      mode(x, at2 + duration, 227, 0.16, 0.034);
      hit(x, at2 + duration, 790, 0.13, 0.018);
    }
    return normal(x, 0);
  }
  function tires() {
    const x = span(6.14);
    bed(x, 1.3, 0.77, 0.38, 0.22, 0.017);
    for (let i = 0; i < x.length; i++) {
      const t2 = i / F;
      x[i] *= ramp(t2 / 1.2) * ramp((6.14 - t2) / 2.9) / (0.86 + 0.65 * (t2 - 2.44) ** 2);
    }
    return normal(x, 0.11);
  }
  function train() {
    const duration = 6.2, x = span(duration);
    bed(x, 2.1, 1.1, 0.5, 0.27, 0.08);
    let p2 = 0, f = 0, h = 0;
    for (let i = 0; i < x.length; i++) {
      const t2 = i / F, shift = 1 - 0.044 * Math.tanh((t2 - 3.06) * 1.14);
      const strength = ramp(t2 / 1.39) * ramp((duration - t2) / 1.6);
      p2 += TAU2 / F * shift * (89 + 1.5 * Math.sin(1.51 * t2));
      f += TAU2 / F * shift * (688 + 17 * Math.sin(2.3 * t2) + 4 * Math.cos(t2 * 19));
      h += TAU2 / F * shift * (1125 + 23 * Math.sin(t2 * 3.11));
      x[i] = strength * ((0.8 + 0.12 * Math.cos(t2 * TAU2 / 0.84)) * x[i] + 0.063 * Math.sin(p2) + 0.059 * Math.sin(2 * p2) + 0.025 * Math.sin(5 * p2) + (0.015 + 0.016 * Math.cos(t2 * 3.92)) * Math.sin(f) + 0.012 * Math.sin(h) * Math.sin(t2 * 5));
    }
    for (let car = 0; car < 7; car++) {
      const enter = 0.414 + car * 0.831;
      const a = (car === 0 || car === 6 ? 0.57 : 0.98) * between(0.84, 1);
      for (const [d, g] of [[0, 0.8], [0.092, 0.51], [0.225, 1], [0.313, 0.63]]) {
        let t2 = enter + d + 2e-3 * n(), k = g * a;
        hit(x, t2, 1540, 0.68 * k, 0.021);
        hit(x, t2 + 5e-3, 410, 0.9 * k, 0.053);
        mode(x, t2, 117, 0.36 * k, 0.046, -0.021);
        mode(x, t2, 253, 0.24 * k, 0.032);
        mode(x, t2, 470, 0.19 * k, 0.031);
        mode(x, t2, 819, 0.091 * k, 0.053);
        mode(x, t2, 1470, 0.092 * k, 0.024);
        mode(x, t2 + 0.012, 2190, 0.049 * k, 0.03);
      }
    }
    mode(x, 1.23, 906, 0.082, 0.24, -8e-3, 0.084);
    mode(x, 1.54, 1189, 0.061, 0.27, -0.012, 0.064);
    for (let i = 0; i < len(0.094); i++) x[x.length - 1 - i] *= ramp(i / len(0.094));
    return normal(x, 0.129);
  }
  function felt() {
    const x = span(6);
    for (const [t2, hz, v2] of [[0, 146.83, 0.74], [0.074, 220, 0.49], [0.163, 329.63, 0.48], [0.235, 369.99, 0.44], [0.31, 554.365, 0.23]]) {
      hit(x, t2, 434, 0.14, 0.039);
      for (let j = 1; j <= 6; j++) {
        const level = v2 * [1, 0.31, 0.18, 0.064, 0.036, 0.014][j - 1];
        const f = hz * j * Math.sqrt(1 + 12e-5 * j * j), d = (1.6 - 105e-5 * hz) / Math.sqrt(j);
        mode(x, t2, f, 0.72 * level, d, 0, 0.012);
        mode(x, t2 + 2e-3, f * 1.002, 0.45 * level, d * 0.82, 0, 0.014);
      }
    }
    for (let i = 0; i < len(0.91); i++) x[x.length - 1 - i] *= ramp(i / len(0.91));
    return normal(x, 0);
  }
  function roomIR(x, rate) {
    for (const [ms, a] of [[8, 0.26], [17, -0.18], [24, 0.155], [37, 0.12], [48, -0.076], [57, 0.054]])
      x[Math.round(rate * 1e-3 * (ms + 1.6 * n()))] = a;
    let b = 0;
    const k = 1 - Math.exp(-0.53 * F / rate);
    for (let i = Math.round(rate * 0.013); i < x.length; i++) {
      b += k * (n() - b);
      x[i] += 0.055 * b * Math.exp(-(i / rate - 0.013) * 15);
    }
    return x;
  }
  const cache = /* @__PURE__ */ new Map(), takes = {
    left: () => pane(6.81),
    right: () => pane(8.17),
    jet: () => jet(4.82),
    loft: () => {
      const a = span(9.32);
      bed(a, 1, 0.14, 0.012, 0, 0);
      return normal(seamless(a), 0.1);
    },
    cloth: sponge,
    buzz: vibrate,
    metro: train,
    car: tires,
    felt
  };
  function take(key) {
    if (!cache.has(key)) cache.set(key, takes[key]());
    return cache.get(key);
  }
  if (window.requestIdleCallback) {
    let warm2 = function() {
      take(todo.shift());
      if (todo.length) window.requestIdleCallback(warm2);
    };
    const todo = Object.keys(takes);
    window.requestIdleCallback(warm2);
  }
  let masterLevel = 0.65, scene = null, muted2 = false, near = 0, far = 0, ringing = false, talking = false;
  function construct(ctx) {
    const bus = (to, v2 = 1) => {
      const a = ctx.createGain();
      a.gain.value = v2;
      a.connect(to);
      return a;
    };
    const filter = (to, type, hz, q = 0.66) => {
      const a = ctx.createBiquadFilter();
      a.type = type;
      a.frequency.value = hz;
      a.Q.value = q;
      a.connect(to);
      return a;
    };
    const pan = (to, value) => {
      const a = ctx.createStereoPanner();
      a.pan.value = value;
      a.connect(to);
      return a;
    };
    function fade(a, v2, dt2 = 0.05) {
      const p2 = a.gain;
      p2.setTargetAtTime(v2, ctx.currentTime, dt2);
    }
    function buffer(...channels) {
      let b = ctx.createBuffer(channels.length, channels[0].length, F);
      channels.forEach((v2, i) => b.copyToChannel(v2, i));
      return b;
    }
    const mixOut = bus(ctx.destination, muted2 || document.hidden ? 0 : masterLevel), master = bus(mixOut, 0), sum = filter(master, "highpass", 41);
    const room2 = bus(sum), ir = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, Math.ceil(0.44 * ctx.sampleRate), ctx.sampleRate);
    for (let i = 0; i < 2; i++) roomIR(impulse.getChannelData(i), ctx.sampleRate);
    ir.normalize = false;
    ir.buffer = impulse;
    ir.connect(sum);
    room2.connect(bus(ir, 0.41));
    const weather = bus(sum), sink = pan(room2, -0.22), cell = bus(pan(room2, 0.53), 0);
    const line2 = filter(filter(cell, "lowpass", 3150, 0.8), "highpass", 318, 0.7);
    const closeWater = bus(sink, 0), farWater = bus(line2, 0), friction = bus(sink, 0);
    const phone2 = bus(pan(room2, 0.39), 0);
    const library = /* @__PURE__ */ new Map();
    function sample(key, make) {
      if (!library.has(key)) library.set(key, buffer(takes[key] ? take(key) : make()));
      return library.get(key);
    }
    function play(b, to, v2 = 1, rate = 1, loop2 = false) {
      const o = ctx.createBufferSource();
      o.buffer = b;
      o.loop = loop2;
      o.playbackRate.value = rate;
      const mix2 = bus(to, v2);
      o.connect(mix2);
      o.onended = () => {
        o.disconnect();
        mix2.disconnect();
      };
      o.start(0, loop2 ? b.duration * rnd2() : 0);
      return o;
    }
    play(sample("left"), pan(weather, -0.89), 0.114, 1, true);
    play(sample("right"), pan(weather, 0.89), 0.114, 1, true);
    play(sample("loft"), filter(weather, "lowpass", 142), 0.127, 1, true);
    const stream = sample("jet");
    play(stream, closeWater, 1, 1, true);
    play(stream, farWater, 1, 0.884, true);
    const cloth = play(sample("cloth"), friction, 1, 1, true);
    let trainEnd = 0, carAt = ctx.currentTime + between(6.3, 12.2), ringAt = 0, buzz = null, shot = 0, rubLevel = 0;
    function tick2() {
      const t2 = ctx.currentTime;
      if (ctx.state !== "running" || muted2) return;
      if (ringing && t2 >= ringAt) {
        buzz = play(sample("buzz"), phone2, 0.172);
        ringAt = t2 + 2.62;
      }
      if (t2 > carAt && t2 > trainEnd + 3) {
        const p2 = pan(weather, -0.83);
        p2.pan.setValueAtTime(-0.83, t2);
        p2.pan.linearRampToValueAtTime(0.42, t2 + 4.92);
        const o = play(sample("car"), p2, 0.151, between(0.84, 1.12));
        const release2 = o.onended;
        o.onended = () => {
          release2();
          p2.disconnect();
        };
        carAt = t2 + between(15, 26);
      }
      if (rnd2() < 0.22 && t2 > trainEnd) {
        const p2 = pan(weather, n() * 0.84);
        const o = play(sample("drip" + shot++ % 9, drops), p2, between(9e-3, 0.039), between(0.89, 1.12));
        const release2 = o.onended;
        o.onended = () => {
          release2();
          p2.disconnect();
        };
      }
    }
    const timer = setInterval(tick2, 134);
    function volume() {
      const quiet = muted2 || document.hidden, level = quiet ? 0 : masterLevel;
      const gain = mixOut.gain, now = ctx.currentTime;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(ctx.state === "running" ? gain.value : level, now);
      gain.linearRampToValueAtTime(level, now + 0.025);
      fade(master, quiet ? 0 : 0.97, 0.036);
    }
    function ring() {
      if (ringing) {
        fade(phone2, 1, 8e-3);
        tick2();
      } else {
        fade(phone2, 0, 0.022);
        ringAt = 0;
        if (buzz) {
          buzz.stop(ctx.currentTime + 0.093);
          buzz = null;
        }
      }
    }
    function water() {
      fade(closeWater, 0.408 * near, 0.054);
      fade(farWater, 0.334 * far, 0.046);
    }
    function call() {
      fade(cell, talking ? 1 : 0, 0.034);
      water();
    }
    function rub(intensity) {
      let v2 = clamp(intensity);
      if (Math.abs(v2 - rubLevel) < 0.012 && !(v2 === 0 && rubLevel)) return;
      if (v2 > 0.21 && rubLevel < 0.11) cloth.playbackRate.setTargetAtTime(between(0.76, 1.18), ctx.currentTime, 0.045);
      fade(friction, 0.407 * Math.sqrt(v2), v2 > rubLevel ? 0.014 : 0.045);
      rubLevel = v2;
    }
    function clink(side, amount) {
      const f = side === "far";
      if (f && !talking || !amount) return;
      const rate = between(0.955, 1.06);
      const key = (f ? "sticks" : "plate") + shot++ % 4;
      play(sample(key, () => dish(f)), f ? line2 : sink, (f ? 0.288 : 0.335) * clamp(amount), rate);
    }
    function rail(side, seconds) {
      const f = side === "far";
      if (f && !talking) return;
      const src = sample("metro");
      const d = Math.max(2.5, Math.min(12, +seconds || 6.2)), t2 = ctx.currentTime;
      const p2 = f ? line2 : pan(room2, -0.73);
      if (!f) {
        p2.pan.setValueAtTime(-0.73, t2);
        p2.pan.linearRampToValueAtTime(0.28, t2 + d);
      }
      const o = play(src, p2, f ? 0.57 : 0.755, src.duration / d);
      if (!f) {
        const release2 = o.onended;
        o.onended = () => {
          release2();
          p2.disconnect();
        };
      }
      trainEnd = t2 + d;
    }
    function chord() {
      play(sample("felt"), room2, 0.177);
    }
    function close() {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", volume);
      fade(mixOut, 0, 0.02);
      fade(master, 0, 0.026);
      setTimeout(() => {
        if (ctx.state !== "closed") ctx.close().catch(() => {
        });
      }, 175);
    }
    document.addEventListener("visibilitychange", volume);
    volume();
    ring();
    call();
    return { ctx, mixOut, volume, ring, water, call, rub, clink, rail, chord, close };
  }
  window.Foley = {
    trainPCM() {
      return take("metro");
    },
    context() {
      return scene == null ? void 0 : scene.ctx;
    },
    output() {
      return scene == null ? void 0 : scene.mixOut;
    },
    setVolume(v2) {
      masterLevel = clamp(v2);
      scene == null ? void 0 : scene.volume();
    },
    start() {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      if (!scene || scene.ctx.state === "closed") scene = construct(new C());
      if (scene.ctx.state !== "running") return scene.ctx.resume().catch(() => {
      });
    },
    mute(v2) {
      muted2 = !!v2;
      scene == null ? void 0 : scene.volume();
    },
    ring(v2) {
      if (ringing === !!v2) return;
      ringing = !!v2;
      scene == null ? void 0 : scene.ring();
    },
    call(v2) {
      talking = !!v2;
      if (talking && ringing) {
        ringing = false;
        scene == null ? void 0 : scene.ring();
      }
      scene == null ? void 0 : scene.call();
    },
    water(a, b) {
      const l2 = clamp(a), r = clamp(b);
      if (l2 === near && r === far) return;
      near = l2;
      far = r;
      scene == null ? void 0 : scene.water();
    },
    rub(v2) {
      scene == null ? void 0 : scene.rub(v2);
    },
    clink(side = "near", v2 = 0.8) {
      scene == null ? void 0 : scene.clink(side, v2);
    },
    train(side = "near", seconds = 6.2) {
      scene == null ? void 0 : scene.rail(side, seconds);
    },
    chord() {
      scene == null ? void 0 : scene.chord();
    },
    stop() {
      ringing = talking = false;
      near = far = 0;
      scene == null ? void 0 : scene.close();
      scene = null;
    }
  };
})();
;
;
(() => {
  "use strict";
  const line2 = {
    a: [[0.34, 69, 0.74, 0.69], [1.15, 71, 0.66, 0.65], [1.96, 74, 2.44, 0.93], [4.67, 66, 1.25, 0.53]],
    echo: [[0.37, 69, 1.55, 0.68], [2.18, 66, 1.28, 0.49], [3.87, 64, 1.54, 0.5]],
    b: [[0.39, 69, 0.63, 0.56], [1.12, 71, 0.7, 0.62], [1.94, 76, 2.39, 0.9], [4.55, 74, 1.46, 0.76]],
    wait: [[0.12, 73, 2.61, 0.72], [3.1, 71, 1.64, 0.46]],
    low: [[0.21, 62, 0.84, 0.56], [1.04, 64, 0.7, 0.48], [1.94, 66, 2.09, 0.68], [4.37, 62, 1.54, 0.43]],
    lift: [[0.18, 64, 1.37, 0.57], [2.1, 69, 2.45, 0.64], [4.65, 71, 0.85, 0.44]],
    climb: [[0.26, 69, 0.77, 0.61], [1.13, 71, 0.65, 0.62], [1.91, 74, 3, 0.79]],
    fall: [[0.03, 73, 1.12, 0.58], [1.46, 71, 1.63, 0.54], [3.23, 69, 2.06, 0.53]],
    leave: [[0.32, 66, 1.54, 0.54], [2.12, 64, 3.72, 0.43]],
    hold: [[0.24, 66, 4.8, 0.54]],
    breath: [[0.15, 69, 3.96, 0.58]],
    light: [[0.17, 74, 4.38, 0.65]],
    shy: [[1.04, 69, 0.62, 0.46], [1.88, 71, 2.85, 0.53]],
    remind: [[0.49, 66, 0.72, 0.5], [1.27, 69, 0.78, 0.5], [2.15, 71, 1.44, 0.62], [4.14, 66, 1.49, 0.47]],
    wave: [[0.13, 76, 0.92, 0.58], [1.09, 78, 1.94, 0.72], [3.66, 74, 2.1, 0.57]],
    last: [[0.15, 62, 5.1, 0.43]],
    rest: []
  };
  const chord = {
    D: [50, 57, 64],
    D6: [50, 59, 66],
    Ds: [38, 57, 64, 66],
    G: [43, 54, 59],
    G6: [43, 59, 64],
    E: [40, 55, 59],
    Bm: [47, 57, 62],
    A: [45, 52, 61],
    As: [45, 55, 62],
    C: [49, 57, 64],
    F: [42, 57, 62],
    M: [47, 54, 64],
    X: []
  };
  const pieces = {
    room: [
      [2.45, "D", "a"],
      [2.43, "G", "echo"],
      [2.39, "E", "b"],
      [2.72, "A", "wait"],
      [2.37, "Bm", ":low"],
      [2.45, "G6", ":lift"],
      [2.54, "As", "fall"],
      [2.55, "D", "hold"]
    ],
    river: [
      [2.23, "G", ":a"],
      [2.17, "F", "echo"],
      [2.26, "E", "climb"],
      [2.4, "As", ":breath"]
    ],
    together: [
      [2.31, "G", "a"],
      [2.29, "F", ":echo"],
      [2.23, "E", "b"],
      [2.48, "C", "fall"],
      [2.41, "Bm", ":remind"],
      [2.3, "G6", "wave"],
      [2.5, "As", "fall"],
      [2.76, "Ds", "light"]
    ],
    apart: [
      [2.44, "D", "a"],
      [2.51, "G", "echo"],
      [2.52, "Bm", ":remind"],
      [2.67, "A", "wait"],
      [2.39, "G6", "low"],
      [2.54, "F", "leave"],
      [2.57, "E", ":shy"],
      [2.91, "As", "breath"]
    ],
    title: [
      [2.53, "D", "a"],
      [2.5, "G", "echo"],
      [2.47, "E", "b"],
      [2.65, "A", "wait"],
      [2.4, "Bm", ":low"],
      [2.49, "G6", ":lift"],
      [2.4, "F", "climb"],
      [2.42, "E", ":echo"],
      [2.53, "As", "fall"],
      [2.64, "D6", "hold"],
      [2.71, "D", ":last"]
    ]
  };
  const counters = {
    room: [[1, 4.65, 59, 1.14, 0.32], [3, 3.26, 57, 1.6, 0.33], [4, 2.85, 74, 2.3, 0.37], [5, 4.1, 67, 2.28, 0.31]],
    river: [[1, 4.44, 57, 1.4, 0.41], [3, 3.03, 64, 2.04, 0.35]],
    together: [[1, 1.84, 62, 3.55, 0.42], [3, 4.06, 64, 2, 0.4], [4, 0.12, 74, 2.03, 0.52], [5, 1.86, 59, 2.8, 0.34], [7, 3.65, 62, 3, 0.48]],
    apart: [[2, 4.26, 62, 1.4, 0.38], [3, 3.19, 64, 1.51, 0.31], [7, 1.76, 64, 2.43, 0.32]],
    title: [[3, 3.03, 57, 1.55, 0.37], [4, 2.04, 74, 2.11, 0.41], [6, 4.12, 66, 1.57, 0.43], [8, 3.4, 57, 2.14, 0.37]]
  };
  const F = 24e3, tau = Math.PI * 2, hz = (k) => 440 * 2 ** ((k - 69) / 12);
  const keys2 = [38, 43, 47, 50, 54, 57, 61, 64, 67, 71, 74, 78];
  let rng = 83107;
  function noise() {
    rng = Math.imul(1664525, rng) + 1013904223 | 0;
    return rng / 2147483648;
  }
  function norm(a) {
    let level = 0;
    for (let i = 0; i < F * 0.38; i++) level += a[i] * a[i];
    let k = 0.22 / Math.sqrt(level / (F * 0.38));
    for (let i = 0; i < a.length; i++) a[i] *= k * Math.min(1, (a.length - i) / 4800);
    return a;
  }
  function body(a, frequency, q, level) {
    let x = 0, y = 0, u = 0, r = Math.exp(-Math.PI * frequency / (q * F));
    const d = 2 * r * Math.cos(tau * frequency / F), e2 = r * r, b = level * (1 - r);
    for (let i = 0; i < a.length; i++) {
      const s = a[i], v2 = s - u + d * x - e2 * y;
      u = s;
      y = x;
      x = v2;
      a[i] += v2 * b;
    }
  }
  function upright(key) {
    const f = hz(key), out2 = new Float32Array(F * 5), stretch = 14e-5 + 8e-7 * (key - 52) ** 2;
    const articulation = key > 68 ? 0.014 : 9e-3;
    const tones = [1, 0.48, 0.235, 0.23, 0.056, 0.054, 0.034, 0.014, 0.017, 0.012, 9e-3, 6e-3, 4e-3, 3e-3];
    for (let j = 0; j < tones.length; j++) {
      let k = j + 1, w = f * k * Math.sqrt(1 + stretch * (k * k - 1));
      if (w > 7e3) break;
      const multi = k === 1 ? 3 : k <= 5 ? 2 : 1;
      for (let a = 0; a < multi; a++) {
        const life = Math.min(2.35, 1.8 * (207 / f) ** 0.46) / k ** 0.78 * (a === 1 ? 0.56 : 1);
        const angle = tau * w / F * (a === 0 ? 1 : a === 1 ? 1.00127 : 0.99948);
        const r = Math.exp(-1 / (F * life)), b = 2 * Math.cos(angle) * r, c2 = r * r;
        let p2 = -Math.sin(angle) * tones[j] * [0.62, 0.35, 0.17][a], u = 0, attack = 1, thud = 1;
        const attackK = Math.exp(-Math.sqrt(k) / F / articulation), fallK = Math.exp(-1 / (0.095 * F));
        for (let i = 0, N = Math.min(out2.length, Math.floor(life * F * 5)); i < N; i++) {
          let s = b * u - c2 * p2;
          p2 = u;
          u = s;
          out2[i] += s * (1 - attack) * (0.76 + 0.49 * thud);
          attack *= attackK;
          thud *= fallK;
        }
      }
    }
    let v2 = 0;
    for (let i = 0; i < 3600; i++) {
      v2 += 0.21 * (noise() - v2);
      out2[i] += v2 * 0.18 * Math.exp(-i / 673) * (1 - Math.exp(-i / 59));
    }
    body(out2, 173, 4, 0.37);
    body(out2, 366, 11, 0.16);
    body(out2, 1174, 4, 0.12);
    return norm(out2);
  }
  function nylon(key) {
    const f = hz(key), out2 = new Float32Array(F * 4.3), delay = F / f - 0.5;
    const L = Math.floor(delay), frac = delay - L, at2 = 0.24 + 0.031 * noise(), strain = 0.993 + 25e-4 * (key - 38) / 40;
    let smooth = 0;
    for (let i = 0; i <= L; i++) {
      let u = i / L;
      smooth += 0.53 * (noise() - smooth);
      out2[i] = Math.min(u / at2, (1 - u) / (1 - at2)) - 0.5 + smooth * 0.093;
    }
    for (let i = L + 2; i < out2.length; i++) {
      const k = i - L;
      out2[i] = strain * 0.5 * (out2[k - 1] + out2[k] * (1 - frac) + out2[k - 2] * frac);
    }
    let dc = 0, s = 0;
    for (let i = 0; i < out2.length; i++) {
      dc += 0.014 * (out2[i] - dc);
      s += 0.66 * (out2[i] - dc - s);
      out2[i] = (s + 0.04 * noise() * Math.exp(-i / 245)) * Math.min(1, i / 76);
    }
    body(out2, 101, 6, 0.41);
    body(out2, 213, 7, 0.49);
    body(out2, 425, 6, 0.38);
    body(out2, 619, 8, 0.33);
    return norm(out2);
  }
  const samples = /* @__PURE__ */ new Map();
  function sample(kind, key) {
    const id = kind + key;
    if (!samples.has(id)) samples.set(id, kind === "g" ? nylon(key) : upright(key));
    return samples.get(id);
  }
  if (window.requestIdleCallback) {
    let warm2 = function() {
      sample(...remaining.shift());
      if (remaining.length) window.requestIdleCallback(warm2);
    };
    let remaining = [].concat(...["p", "g"].map((k) => keys2.map((f) => [k, f])));
    window.requestIdleCallback(warm2);
  }
  let desk, active, muted2 = false;
  function createDesk(ctx) {
    const output = ctx.createGain(), cache = /* @__PURE__ */ new Map();
    output.connect(Foley.output());
    output.gain.value = muted2 || document.hidden ? 0 : 1;
    const response = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 1.96), ctx.sampleRate);
    for (let c2 = 0; c2 < 2; c2++) {
      const b = response.getChannelData(c2);
      for (let [ms, level] of [[12, 0.48], [23, -0.34], [38, 0.23], [47, -0.17], [66, 0.14], [82, 0.08]])
        b[Math.round(ctx.sampleRate * (ms + 3 * noise()) / 1e3)] = level;
      let x = 0;
      for (let i = Math.floor(ctx.sampleRate * 0.026); i < b.length; i++) {
        x += (1 - Math.exp(-16400 / ctx.sampleRate)) * (noise() - x);
        b[i] += 0.035 * x * Math.exp(-i / (ctx.sampleRate * 0.31));
      }
    }
    function instrument(kind, key) {
      let base = keys2.reduce((b, n) => Math.abs(key - n) < Math.abs(key - b) ? n : b), tag = kind + base;
      if (!cache.has(tag)) {
        let x = sample(kind, base), b = ctx.createBuffer(1, x.length, F);
        b.copyToChannel(x, 0);
        cache.set(tag, b);
      }
      return [cache.get(tag), 2 ** ((key - base) / 12)];
    }
    return { ctx, output, response, instrument };
  }
  function volume() {
    if (!desk || desk.ctx.state === "closed") return;
    desk.output.gain.setTargetAtTime(muted2 || document.hidden ? 0 : 1, desk.ctx.currentTime, 0.029);
  }
  document.addEventListener("visibilitychange", volume);
  function fade(seconds = 0.45) {
    if (!active) return;
    const { ctx, mix: mix2, sources } = active;
    active = null;
    if (ctx.state === "closed") return;
    const t2 = ctx.currentTime, d = Math.max(0.01, Number(seconds) || 0.01);
    mix2.gain.cancelScheduledValues(t2);
    mix2.gain.setValueAtTime(mix2.gain.value, t2);
    mix2.gain.linearRampToValueAtTime(0, t2 + d);
    for (const source of sources) source.stop(t2 + d + 0.02);
  }
  function play(name) {
    var _a;
    const ctx = (_a = window.Foley) == null ? void 0 : _a.context(), bars = pieces[name];
    if (!ctx || ctx.state === "closed" || !bars) return;
    fade(0.56);
    if ((desk == null ? void 0 : desk.ctx) !== ctx) desk = createDesk(ctx);
    const bus = ctx.createGain(), mix2 = ctx.createGain(), wet2 = ctx.createGain(), ir = ctx.createConvolver();
    const sources = /* @__PURE__ */ new Set();
    active = { ctx, mix: mix2, sources };
    ir.normalize = false;
    ir.buffer = desk.response;
    bus.connect(mix2);
    bus.connect(ir);
    ir.connect(wet2);
    wet2.gain.value = name === "apart" ? 0.51 : 0.36;
    wet2.connect(mix2);
    mix2.connect(desk.output);
    mix2.gain.value = 1;
    bus.gain.value = { title: 0.318, room: 0.254, river: 0.23, together: 0.34, apart: 0.31 }[name];
    let at2 = 0.08, notes = [];
    function note(kind, t2, pitch, hold, v2, position) {
      const [buf, rate] = desk.instrument(kind, pitch);
      notes.push({ buf, rate, t: t2, pitch, hold, v: v2, position, kind });
    }
    bars.forEach(([span, harmony, mel], i) => {
      const unit = span / 6, guitar = mel.startsWith(":"), notesInChord = chord[harmony];
      notesInChord.forEach((key, j) => {
        const hold = span * (j === 0 ? 0.92 : i % 2 ? 0.74 : 1.06);
        note("p", at2 + [0, 0.041, 0.069, 0.105][j], key, hold, [0.53, 0.35, 0.28, 0.25][j], -0.28 + j * 0.17);
      });
      for (const [u, key, loudTime, velocity] of line2[mel.replace(":", "")])
        note(guitar ? "g" : "p", at2 + unit * u, key, unit * loudTime, velocity, guitar ? 0.29 : -0.12);
      for (const [bar, u, key, d, v2] of counters[name])
        if (bar === i) note(guitar ? "p" : "g", at2 + unit * u, key, unit * d, v2, guitar ? -0.17 : 0.35);
      at2 += span;
    });
    const now = ctx.currentTime + 0.045;
    for (const { buf, rate, t: t2, hold, v: v2, position, kind } of notes) {
      const voice2 = ctx.createBufferSource(), level = ctx.createGain(), pan = ctx.createStereoPanner();
      voice2.buffer = buf;
      voice2.playbackRate.value = rate * (1 + noise() * 45e-5);
      pan.pan.value = position + 0.045 * noise();
      level.gain.value = v2;
      level.gain.setTargetAtTime(0, now + t2 + hold, kind === "g" ? 0.096 : 0.145);
      voice2.connect(level);
      level.connect(pan);
      pan.connect(bus);
      voice2.start(now + t2);
      voice2.stop(now + t2 + hold + 1);
      sources.add(voice2);
      voice2.onended = () => {
        sources.delete(voice2);
        voice2.disconnect();
        level.disconnect();
        pan.disconnect();
      };
    }
    let stopAt = now + at2 + 1.44;
    mix2.gain.setValueAtTime(1, stopAt - 1.4);
    mix2.gain.linearRampToValueAtTime(0, stopAt);
  }
  window.Score = { play, fade, mute(value) {
    muted2 = !!value;
    volume();
  } };
})();
;
"use strict";
const $ = (s) => document.getElementById(s), game = $("game"), out = $("stage"), screen2d = out.getContext("2d", { alpha: false }), W = 1600, H = 800;
function canvas(w, h) {
  let b = document.createElement("canvas");
  b.width = w;
  b.height = h;
  return b;
}
let raw = out, v = screen2d, c = v, t = 0, pixelRatio = 1;
function measureStage() {
  const wanted = Math.max(W, Math.min(2560, Math.round(game.clientWidth * (window.devicePixelRatio || 1) / 2) * 2));
  if (out.width !== wanted) {
    out.width = wanted;
    out.height = wanted / 2;
  }
  pixelRatio = out.width / W;
}
measureStage();
window.addEventListener("resize", measureStage);
let seed = 42, rand = () => (seed = seed * 16807 % 2147483647) / 2147483647, { sin, cos, PI, abs, min, max, sqrt, floor, round } = Math, TAU = 2 * PI;
const rnd = (a, b) => a + rand() * (b - a), one = (a) => a[floor(rand() * a.length)], cl = (a, b = 0, d = 1) => min(d, max(b, a)), ease = (a) => cl(a) ** 2 * (3 - 2 * cl(a)), mix = (a, b, f) => a + (b - a) * f;
const S = () => c.save(), R = () => c.restore(), tr = (x, y) => c.translate(x, y), rot = (a) => c.rotate(a), scale = (x, y = x) => c.scale(x, y);
function rect(k, x, y, w, h) {
  c.fillStyle = k;
  c.fillRect(x, y, w, h);
}
function p(k, d) {
  c.fillStyle = k;
  c.fill(new Path2D(d));
}
function l(k, w, d) {
  c.strokeStyle = k;
  c.lineWidth = w;
  c.stroke(new Path2D(d));
}
function e(k, x, y, w, h = w, a = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, TAU);
  c.fillStyle = k;
  c.fill();
}
function line(k, w, x, y, a, b) {
  c.strokeStyle = k;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}
function grad(g, cols) {
  cols.forEach((u, i) => g.addColorStop(i / (cols.length - 1), u));
  return g;
}
function ver(y, b, ...cols) {
  return grad(c.createLinearGradient(0, y, 0, b), cols);
}
function hor(x, b, ...cols) {
  return grad(c.createLinearGradient(x, 0, b, 0), cols);
}
function glow(x, y, r, k, a = 1, ratio = 1) {
  S();
  tr(x, y);
  scale(1, ratio);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha *= a;
  let g = grad(c.createRadialGradient(0, 0, 0, 0, 0, r), [k, k + "63", k + "18", k + "00"]);
  rect(g, -r, -r, r * 2, r * 2);
  R();
}
function pixels(k, x, y, w, h, n, s = 2) {
  for (let i = 0; i < n; i++) rect(k, rnd(x, x + w), rnd(y, y + h), s, s);
}
function textAt(msg, x, y, font, color, align = "center") {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(msg, x, y);
}
let camera = { x: 0, y: 0, z: 1, dx: 0, dy: 0 };
function depth(d, fn) {
  let a = camera, f = 1 + (a.z - 1) * d;
  S();
  tr(800 - (a.x + a.dx) * d, 400 - (a.y + a.dy) * d);
  scale(f);
  tr(-800, -400);
  fn();
  R();
}
function bake(fn) {
  let b = canvas(2220, 1160), old = c;
  c = b.getContext("2d");
  tr(310, 180);
  fn();
  c = old;
  return b;
}
function layer(b, d) {
  depth(d, () => c.drawImage(b, -310, -180));
}
const navy = "#0d1127", ink = "#11132d", skyblue = "#76ffff", peach = "#ffb481", signal = "#ff6259";
let gaze = 0, bow = 0, voice = 0, warm = 0, raise = 0, blink = 0, hands = 0, speed = 0, pltX = 791, pltY = 620, pressX = -58, pressY = 38, wring = 0, glint = 0;
let ochre = "#ec8261", soft = "#ffad79", skin = "#e9876b", red = "#a8444b", shade = "#842f4c", dark = "#271932", hair = "#12132b", hair2 = "#202044", rim = "#ffb665";
function performancePose() {
  let wave = sin(t * 1.81), a = -0.034 + bow * 0.149 - raise * 0.056 + 6e-3 * wave + 0.012 * voice + 5e-3 * sin(3.7 * t);
  let x = 361 + armsRig.lean * 0.6 + 7 * bow, y = 484 + 2.34 * sin(t * 1.78) + 2 * voice;
  let cs = 0.571 * cos(a), ss = 0.571 * sin(a);
  const point = (u, v2) => [x + cs * (u - 426) - ss * (v2 - 820), y + ss * (u - 426) + cs * (v2 - 820)];
  const begin = () => {
    S();
    tr(x, y);
    rot(a);
    scale(0.571);
    tr(-426, -820);
  };
  return { a, x, y, point, begin };
}
function torso() {
  let pose = performancePose(), art = $("bg-actress");
  pose.begin();
  p(hor(426, 641, "#dbb69d", "#e7c3a6", "#ffddbc"), "M342 1046L499 949L641 1049Q626 1153 628 1278L528 1277L469 1218Z");
  p("#d6aa9247", "M358 1051L502 984Q509 1116 590 1150L559 1162L616 1168L479 1214Z");
  p("#ffebc58a", "M468 1127L576 1170L513 1164L597 1222L526 1183Z");
  l("#87533f", 2, "M646 1071Q622 1132 628 1283");
  S();
  c.clip(new Path2D("M0 0H1024V870L715 976L666 1004L656 1060L636 1132L596 1130Q564 1120 502 992L489 986Q426 993 351 1049L384 1098L493 1224L541 1266L631 1270L669 1536H0Z"));
  c.drawImage(art, 0, 0);
  R();
  faceAct();
  R();
}
function faceAct() {
  const view = cl(0.67 * gaze + 0.35 * bow - 0.24 * raise), close = cl(blink * 1.18), air = sin(t * 1.22 + 0.91) + 0.35 * cos(t * 1.98);
  if (close > 0) {
    let d = close, mid = 349 + d * 24, corner = 376 + 3 * d, inner = 347 + 5 * d;
    let lid = "M570 " + inner + "Q605 " + (mid - 3) + " 627 " + corner + "L634 369Q633 354 601 345L570 340Z";
    p(ver(342, 378, "#f69e67", "#f5ac79", "#ffc48e"), lid);
    p("#562822", "M567 " + (inner - 3) + "Q608 " + mid + " 627 " + corner + "Q600 " + (mid + 5) + " 567 " + (inner - 3) + "Z");
    if (close > 0.81) l("#743325", 2.4, "M574 350Q594 370 626 379");
    p("#efae79", "M659 398Q665 388 674 397L671 " + (402 + close * 12) + "L660 400Z");
    l("#693426", 2, "M659 398Q666 " + (397 + close * 11) + " 671 " + (400 + close * 12));
  } else {
    e("#ffead2cf", 615 + gaze * 1.9, 364 + view * 3.5, 1.5, 1.15);
  }
  let mouth = cl(voice * 1.16);
  if (mouth > 0.08 || warm > 0.21) {
    let u = 479 - 3 * warm;
    p("#802f22", "M596 " + u + "Q613 " + (486 - mouth * 4) + " 627 489L642 497Q633 " + (498 + mouth * 6) + " 619 " + (488 + mouth * 11) + "Z");
    if (mouth > 0.33) p("#fff5d7", "M603 482Q620 485 636 494Q624 " + (489 + mouth * 6) + " 612 " + (486 + mouth * 3) + "Z");
    l("#b05542", 1.25, "M596 " + u + "Q610 485 626 489");
  }
  S();
  tr(306, 389);
  rot(0.033 * air);
  tr(-306, -389);
  l("#532b1da5", 1.86, "M302 348C226 385 168 492 112 509M223 413C209 451 144 455 157 538M355 467C314 569 229 558 192 532");
  l("#fcc967bf", 1.5, "M257 279C197 305 182 389 109 394M181 428Q117 500 109 503");
  R();
  S();
  tr(601, 173);
  rot(0.039 * air);
  tr(-601, -173);
  l("#35211d95", 1.43, "M651 215C688 347 586 290 549 329M577 209Q576 279 491 358");
  R();
  let light2 = 0.5 + 0.5 * sin(t * 2.11);
  e("#ffffde", 414 + light2 * 2, 439, 1.85 + light2);
  l("#ffeda898", 1.9, "M" + (376 + light2 * 51) + " " + (251 - light2 * 7) + "l10 -1");
  if (glint > 0.01) glow(527, 384, 374, "#ff9134", glint * 0.28);
  if (warm > 0.03) glow(559, 420, 98, "#ff7749", 0.043 * warm, 0.6);
}
function tidyCuff() {
  let pose = performancePose();
  pose.begin();
  S();
  c.clip(new Path2D("M221 881Q314 820 433 885L492 935L517 992Q492 977 433 1005Q403 1018 351 1049L310 1087Q269 1037 221 881Z"));
  c.drawImage($("bg-actress"), 0, 0);
  R();
  R();
}
let armsRig = { lean: 0, last: 0, drop: 0 };
function limb(A, B, C, w, far) {
  const u = Math.atan2(B[1] - A[1], B[0] - A[0]), v2 = Math.atan2(C[1] - B[1], C[0] - B[0]), dist = Math.hypot(C[0] - B[0], C[1] - B[1]), depth2 = Math.hypot(B[0] - A[0], B[1] - A[1]);
  function coord(p2, a) {
    return (s, h) => [p2[0] + cos(a) * s + sin(a) * h, p2[1] + sin(a) * s - cos(a) * h];
  }
  const upper = coord(B, u), fore = coord(B, v2), end = coord(C, v2), bend = coord(B, 0.5 * (v2 + u)), U = (s, h) => upper(s * depth2, h * w), F = (s, h) => fore(dist * s, h * w), K = (s, h) => end(s, h * w), J = (s, h) => bend(s, h * w);
  const turn2 = max(0.1, min(0.41, 0.4 * Math.tan(0.5 * cl(u - v2, 0.1, 1.68))));
  const top = performancePose(), inEdge = far ? top.point(707, 972) : top.point(497, 979), outEdge = far ? top.point(632, 1008) : top.point(349, 1046);
  const skinline = "M" + inEdge + " Q" + U(-0.51, 1.035) + " " + U(-turn2 * 0.72, 0.81) + " Q" + J(0, 0.87) + " " + F(turn2 * 0.61, 0.75) + " C" + F(0.38, 0.91) + " " + F(0.61, 0.67) + " " + K(-16, 0.51) + " Q" + K(0, 0.46) + " " + K(16, 0.41) + " L" + K(22, -0.54) + " C" + F(0.73, -0.58) + " " + F(0.45, -1.08) + " " + F(0.02, -0.95) + " Q" + J(0, -1.21) + " " + U(-0.05, -0.99) + " Q" + U(-0.52, -1.13) + " " + outEdge + "Z";
  const P = F(0.35, 1.08), Q2 = F(0.35, -1.05);
  const grad1 = grad(c.createLinearGradient(...P, ...Q2), far ? ["#ffbb84", "#fca573", "#f49868", "#d98360"] : ["#ffdb9b", "#ffc68e", "#ffb982", "#f7ab79", "#d97b5b"]);
  p(grad1, skinline);
  S();
  c.clip(new Path2D(skinline));
  const shade2 = c.createLinearGradient(...U(-0.99, 0), ...U(-0.14, 0));
  shade2.addColorStop(0, far ? "#ac533ff7" : "#ce7658fd");
  shade2.addColorStop(0.42, far ? "#ef9157ed" : "#f5a372ef");
  shade2.addColorStop(0.74, far ? "#f2a46b88" : "#ffba8198");
  shade2.addColorStop(1, "#ffbb8600");
  p(shade2, skinline);
  const seam = c.createLinearGradient(...U(-0.44, -1.18), ...U(-0.44, 0.73));
  seam.addColorStop(0, "#a3563c86");
  seam.addColorStop(0.48, "#da713c14");
  seam.addColorStop(1, "#ffe39e24");
  p(seam, "M" + outEdge + "L" + inEdge + " Q" + U(-0.43, 1.11) + " " + J(8, 1.12) + "Q" + F(0.07, 0.22) + " " + J(6, -1.5) + "Z");
  p("#fff1b763", "M" + F(0.02, 0.61) + " Q" + F(0.32, 0.94) + " " + F(0.69, 0.65) + " Q" + F(0.31, 0.79) + " " + F(0.22, 0.65) + "Z");
  l("#fff2b6", 2.5, "M" + F(0.12, 0.76) + " Q" + F(0.36, 0.87) + " " + F(0.55, 0.73));
  l("#ffebae", 1.9, "M" + inEdge + "Q" + U(-0.49, 1.03) + " " + U(-turn2 * 0.72, 0.81));
  for (let i = 0; i < 230; i++) {
    let q = i * 0.618034 % 1, j = 1.7 * (i * 0.47251 % 1) - 0.85, S2 = i % 2 === 0 ? U(-q, j) : F(q, j);
    rect(i % 3 ? "#ffc49655" : "#9d56252a", S2[0], S2[1], 1.4 + i % 3, 0.65);
  }
  if (!far) {
    l("#d379544e", 1.7, "M" + F(0.16, 0.82) + " Q" + F(0.19, 0.64) + " " + F(0.23, 0.52));
    l("#ad4750", 2.5, "M" + F(0.32, -0.36) + " L" + F(0.34, -0.34));
    l("#fff2b2", 3, "M" + F(0.56, 0.61) + " L" + F(0.67, 0.55));
  }
  R();
  l(far ? "#914c3d" : "#b16b4b", 1.17, skinline);
  if (!far) {
    l("#ffdc93", 3.4, "M" + F(0.35, 0.81) + " Q" + F(0.46, 0.8) + " " + K(-48, 0.57));
    let band = "M" + K(-20, 0.53) + " Q" + K(-12, -0.15) + " " + K(-23, -0.63);
    l("#6f243f", 7.8, band);
    l("#da3137", 4.6, band);
    l("#ff7852", 2.5, "M" + K(-21, 0.56) + "Q" + K(-16, 0.48) + " " + K(-16, 0));
    e("#8f3437", ...K(-17, -0.28), 7);
    e("#f9bb5c", ...K(-17, -0.25), 5);
    rect("#fffacc", ...K(-17, -0.18), 4, 4);
    p("#ffb78c", "M" + F(0.54, -0.05) + "L" + F(0.64, -0.04) + "L" + F(0.65, 0.01) + "L" + F(0.59, 0.04) + "Z");
  }
}
function backArm() {
  let ax = armsRig, h = ax.drop, x = mix(pltX - 133, 666, h), y = mix(pltY - 20, 721, h);
  let B = [533 + 0.29 * (x - 635), 664 - 0.18 * (x - 635) + h * 68];
  limb(performancePose().point(645, 920), B, [x - 11, y], 28, true);
  S();
  tr(x, y);
  rot(0.42 * h);
  scale(1 - 0.16 * h, 1 - 0.09 * h);
  p("#c56759", "M-29 -21L-3 -34L65 -70Q81 -61 61 -46L30 -24L75 -38Q106 -25 81 -8L30 28L1 23L-23 24Z");
  p("#fca97a", "M-28 -22L21 -43L56 -67Q70 -75 67 -62L29 -30L12 -14L4 -13Z");
  l("#813b47", 3, "M17 2Q41 -18 56 -17");
  R();
}
let bubbles = [];
function dirty() {
  bubbles = [];
  for (let i = 0; i < 122; i++) {
    let a = i * 2.399, r = 76 * sqrt(rand());
    bubbles.push([r * cos(a), r * sin(a), 4 + rand() ** 2 * 16, 1]);
  }
}
dirty();
function rinsePlate(x, y, q) {
  if (q < 0.025) return;
  let f = cl(2 * q), dx = pltX - x, hit = cl(1.2 - Math.abs(dx) / 132);
  let length = max(15, mix(152, pltY - 32 - y, hit));
  S();
  tr(x, y);
  c.globalAlpha = f;
  let w = 6.9 * sqrt(q), ss = sin(t * 16), co = cos(t * 12);
  let path = (shift, lean) => "M" + shift + " 0q" + lean * ss + " " + length * 0.67 + " " + co * lean + " " + length;
  l("#99cbd780", 2 * w, path(0, 1));
  l("#5396a9ae", 2.7, path(-w + 1, 1.4));
  l("#e5faf0dc", 2.4, path(0, 1));
  l("#fffecd9f", 2.3, path(w * 0.78, 1.64));
  for (let j = 0; j < 8; j++) rect(j % 3 ? "#e0feffa4" : "#feffdd", w * (j % 2 ? 0.3 : -0.56), (t * 470 + j * 67) % (length - 10), 2.7, 5 + j * 0.48);
  tr(0, length);
  e("#61a2b785", 0, 3, 15 + 3 * co, 5);
  e("#d5f9ee", 0, 0, 11 + 2 * ss, 4);
  for (let j = 0; j < 7; j++) {
    let a = (j * 0.593 + t * 2) % 1;
    let v2 = (j % 2 ? 1 : -1) * a * (19 + j * 1.2), h = -a * (1 - a) * (38 + j * 8) + a * a * 18;
    e(j % 3 ? "#fcffe6" : "#a1dbe1", v2, h, 2.4, 2.5 + j % 3);
  }
  if (hit > 0.16) {
    c.globalAlpha = f * hit;
    l("#f1ffefd6", 3.3, "M-3 2Q-11 7 -6 21T-7 42M2 8Q9 12 4 27");
    e("#8ab3c6ab", -6, 45, 4);
    e("#ffffeb", -6, 43, 2.4);
  }
  R();
}
function china() {
  const release2 = armsRig.drop;
  const roll = -0.23 + wring * 0.12, rx = 1 - 0.29 * release2, ry = 0.84 + 0.035 * release2;
  let X = pltX + 33 * release2, Y = pltY - 11 * release2;
  S();
  e("#19233c52", X - 1, 711, 130 * rx, 13);
  if (!release2) {
    let f = t * 0.95 % 1, d = Y + 118 + 144 * f * f;
    e("#3e7a96", X - 19, Y + 117, 6, 6);
    if (d < 756) {
      e("#7dc7ce", X - 18, d, 4, 6);
      rect("#fff8d6", X - 19, d - 2, 3, 4);
    } else {
      e("#8bbfca", X - 18, 757, f * 21, 4);
      e("#3b5f76", X - 18, 756, f * 18, 3);
    }
  }
  tr(X, Y);
  rot(roll);
  scale(rx, ry);
  e("#4d455b", -7, 8, 143, 143);
  e("#8d8190", -6, 6, 142);
  e("#c4bac0", -1, 1, 141);
  e("#31556b", 0, 0, 140);
  e(ver(-138, 137, "#fffddf", "#ffe6b6", "#bfadb1"), 0, 0, 136);
  e("#427b7e", 0, 0, 126);
  e(ver(-119, 115, "#dbbe9a", "#f2d8b8", "#d4cfc4"), 0, 0, 123);
  for (let j = 0; j < 61; j++) {
    let a = j * 2.34, r = 111 + 3 * cos(j * 3.17);
    if (j % 3 === 0) e("#86665b85", r * sin(a), r * cos(a), 1.5);
  }
  e(ver(-100, 120, "#917586", "#dcc0ae", "#fff8d5"), 0, 0, 98);
  e(ver(-89, 93, "#d9b09a", "#ffe9bd", "#fde4b7"), 1, 5, 91);
  p("#fffad6", "M27 -133Q112 -122 135 -8L128 -19L121 -44L112 -58Q76 -113 27 -133");
  p("#fffae9", "M-107 81Q-66 143 17 138L31 130L-7 131Q-48 122 -76 103Z");
  p("#fffef3", "M86 49L82 34L97 15L107 12L104 24L98 27L95 42ZM-62 -101L-47 -115L-38 -112L-55 -102Z");
  l("#bca59e", 3.4, "M-92 41Q-105 -5 -82 -48");
  l("#496f77", 2.4, "M-60 -78Q-14 -108 38 -90");
  p("#634254", "M50 -132L57 -127L64 -125L61 -119L64 -109L58 -119Z");
  p("#ffdb9f", "M50 -128L57 -127L60 -120Z");
  p("#286286", "M-44 -1Q-23 -28 9 -19L35 -8L54 -26Q44 -5 55 17L29 5Q-11 33 -44 -1Z");
  p("#184973", "M-33 -12L-20 -16L-12 -27L11 -30L5 -20Q33 -9 48 -15L33 -5L20 -6Q1 -17 -33 -12");
  p("#3c93a9", "M-13 -15L4 -14L17 -6Q7 7 -12 9Q-4 -3 -13 -15");
  p("#225679", "M-7 12L12 10L8 17L-2 24L-9 19Z");
  p("#95c3b1", "M-39 3Q-14 13 21 9Q-5 26 -39 3");
  e("#ffe1a3", -30, -4, 5);
  e("#0d3863", -32, -4, 2.8);
  l("#efe1b4", 2.9, "M-20 -14Q-8 -3 -20 10M-6 -10Q2 -5 -7 -1Q3 5 -5 11M7 -8Q16 -1 6 5");
  for (let i2 = 0; i2 < 3; i2++) {
    e("#336581", -55 - i2 * 4, -12 - i2 * 17, 5 + i2);
    e("#ffe9bb", -54 - i2 * 4, -11 - i2 * 17, 3 + i2);
  }
  S();
  c.clip(new Path2D("M-121 0A121 121 0 1 0 121 0A121 121 0 1 0 -121 0Z"));
  tr(41 * wring + (X - 790) * 0.27, 0);
  p("#fffef03d", "M64 -140L135 -140L84 130L17 126Z");
  p("#fffef029", "M29 -140L44 -140L0 140L-11 140Z");
  R();
  const s = 0.5 + 0.5 * cos(t * 3);
  e("#fffde7", 86, -101, 13, 3, 0.67);
  e("#ffffef", 96, -92, 3 + s, 3 + s);
  let i = 0;
  for (let [x2, y2, s2, f] of bubbles) {
    if (f > 0) {
      let r = s2 * min(1, f * 4);
      e("#85aabe", x2, y2, r);
      e(i % 3 ? "#e8efdf" : "#c9e1db", x2, y2 - 2, r * 0.9);
      if (r > 10) {
        e("#fef9d5", x2 + 3, y2 - r * 0.48, r * 0.36);
        e("#f7fff4", x2 - 3, y2 - r * 0.25, r * 0.12);
      } else e("#fffbe1", x2 + 1.3, y2 - r * 0.54, 2);
    }
    i++;
  }
  R();
  if (release2 > 0.01) {
    S();
    c.globalAlpha = release2;
    let vx = X + 6;
    for (let q of [0, 32]) {
      let bar = "M" + (vx + q - 13) + " 689l17 -43q4 -6 9 0l16 42";
      l("#142641", 7, bar);
      l("#91b0b0", 2, bar);
    }
    R();
  }
  rinsePlate(881, 502, waterQ);
  let x = mix(pltX - 124, 674, release2), y = mix(pltY - 33, 709, release2);
  S();
  tr(x, y);
  rot(wring * 0.13 + 0.44 * release2);
  p("#843748", "M-38 -1Q-14 -27 5 -24L26 -18Q41 -12 33 -1Q27 8 9 0L1 7L-6 25L-18 34L-31 38Z");
  p(ver(-25, 39, "#ffc384", "#f6a576", "#df795c"), "M-45 5Q-15 -24 -2 -23L22 -18Q36 -16 34 -8L30 -4L9 -6Q4 -8 -4 13L-10 24L-19 36L-30 45L-62 41L-57 25L-64 24Z");
  p("#ffcb91", "M-42 0Q-19 -21 -3 -23L24 -18L12 -14L-6 -17Z");
  e("#ffdbab", 24, -12, 8, 4, 0.17);
  l("#9c4950", 2.8, "M-17 -7L-11 -8M-1 9Q1 -3 6 -3");
  R();
}
function arm() {
  let x = pltX + pressX, y = pltY + pressY;
  let a = cl(Math.atan2(y - 725, x - 414), -1, 0.21) * 0.44 - 0.13 + wring * 0.047;
  let A = performancePose().point(394, 959), C = [x - 91 * cos(a), y - 91 * sin(a)];
  let B = [425 + 0.41 * (C[0] - 642) + armsRig.lean * 0.4, 702 + 0.48 * (C[1] - 647) - 0.083 * (C[0] - 632)];
  limb(A, B, C, 36.7, false);
  tidyCuff();
  S();
  tr(x, y);
  rot(a);
  scale(1, 0.89);
  let pressure = typeof drag != "undefined" && drag || typeof secondChance != "undefined" && secondChance ? 1 : 0;
  e("#572c3c46", 8, 19, 57, 26, -0.1);
  p("#254854", "M-31 -30L47 -28L52 32L-26 36Z");
  p("#368579", "M-24 12L50 10L49 29L-27 32Z");
  p("#d58433", "M-31 -34L43 -33L50 16L-28 22Z");
  p("#ffcc58", "M-34 -31L42 -33L48 8L-30 16Z");
  p("#ffe399", "M-28 -32L40 -34L41 -30L22 -26Z");
  for (let i = 0; i < 15; i++) rect(i % 3 ? "#df8737" : "#ffe68e", 21 + i * 7 % 23, -29 + i * 11 % 50, 3, 3);
  p("#b45954", "M-98 20L-89 -25L-47 -44Q-28 -48 -10 -39L9 -28L11 -5L2 13L-31 30L-69 33Z");
  p("#f6926c", "M-107 13L-98 -21L-54 -43Q-38 -49 -25 -40L-7 -19L0 2L-19 17L-51 24L-72 26Z");
  p("#ffb584", "M-99 -25L-53 -43Q-36 -47 -10 -39L-29 -24L-47 -4L-61 2L-83 5L-67 9L-89 17L-104 10Z");
  p("#ffdfa5", "M-87 -28L-62 -38L-39 -42L-22 -40L-44 -36L-53 -30Z");
  for (let i = 0; i < 4; i++) {
    S();
    let f = [15, 20, 13, 0][i];
    tr(f, -37 + i * 15.8);
    rot((i - 1.5) * -0.031 + (pressure ? 0.02 : 0));
    let finger2 = "M-55 -4L-22 -6L5 -2Q12 2 13 10L19 21Q18 27 12 27L5 20L1 10L-21 8L-47 10Z";
    p(i < 1 ? "#ffbd8a" : i === 3 ? "#ef916b" : "#fca475", finger2);
    l("#b65c54", 2.7, "M-51 -4Q-30 -9 -18 -6L4 -2Q11 -1 14 11M18 21L16 24");
    l("#ffc78d", 2.8, "M-35 -3L-24 -4M-13 -3L0 -1");
    p("#ffcf9a", "M7 9L13 10L17 17L13 19Z");
    l("#fff0c3", 2.4, "M11 11L13 15");
    l("#e18468", 1.9, "M-20 -4L-19 -1M3 3L5 1");
    R();
  }
  l("#a75654", 2.3, "M-42 25L-13 20L-1 22L8 30Q13 37 18 32");
  l("#e48763", 2, "M-71 -10L-47 -13M-75 -16L-50 -25M-70 5L-48 2");
  if (pressure) {
    e("#f7ffec", 37, 22, 4.2);
    e("#dff4ee", 44, 26, 3.3);
    e("#fffcdb", -58, -18, 2.7);
    let f = t * 1.88 % 1;
    e("#9cd1cca8", 47, 32 + 11 * f * f, 4 * (1 - f) + 2, 5);
    e("#fffeda", 48, 29 + 11 * f * f, 2);
    e("#ffffe7", -22, 6, 2);
  }
  R();
}
function woman() {
  const a = armsRig;
  const release2 = typeof holdPose !== "undefined" && holdPose;
  if (!release2) {
    a.last = t;
    a.drop = 0;
  } else a.drop = ease((t - a.last) / 0.75);
  a.lean = cl((pltX - 791) * 0.19 + pressX * 0.14, -17, 34);
  backArm();
  torso();
  china();
  arm();
}
;
function drawCat(x, y, t2, react = -1) {
  const a = react, active = a >= 0 && a < 4;
  const rise = active ? ease((a - 0.12) / 0.36) * ease((3.7 - a) / 0.87) : 0;
  const purr = 0.7 * sin(t2 * 2.56) + rise * 0.55 * sin(16 * t2), paw = active ? ease((a - 0.55) / 0.43) * ease((3.75 - a) / 0.7) : 0;
  const stripe = "#a64d23", sun = "#ffcb79", outline = "#703426";
  const shape = (color, d, edge = outline, w = 0.89) => {
    p(color, d);
    l(edge, w, d);
  };
  S();
  tr(x, y);
  c.lineJoin = "round";
  c.lineCap = "round";
  e("#49151682", 1, -1, 49, 7);
  e("#451c2480", 3, -2, 39, 5.2);
  p("#56202149", "M-46 -8Q-33 -9 -23 -7L-9 1L-19 14L-44 8Z");
  S();
  tr(-4, 6);
  rot(-0.143);
  shape("#35405a", "M-18 -7H17L18 10H-16Z", "#322434");
  p("#e9cb95", "M-14 -5H14L15 4H-14Z");
  p("#725144", "M-11 7H11L13 10H-12Z");
  for (let i of [-1, 1]) {
    e("#232735", i * 7, 0, 3);
    e("#94998d", i * 7, 0, 1.5);
    e("#dbc796", 16 * i, -5, 0.75);
  }
  rect("#201f2a", -4, -1.5, 9, 3);
  l("#d1b787", 0.67, "M-14 -5H15M-16 -7L15 -7");
  R();
  S();
  scale(1, 1 + purr * 0.029);
  shape(ver(-39, -2, "#f9a440", "#dc732d", "#a34827"), "M-36 -13C-34 -34 -12 -42 10 -39C36 -37 47 -25 44 -12C41 -1 18 0 -4 -2Q-37 1 -36 -13Z");
  p("#f19a48", "M-28 -27Q-1 -45 20 -36Q11 -35 5 -24L4 -30L-5 -23L-3 -29L-20 -20Z");
  p(stripe, "M-19 -34L-14 -35L-11 -24ZM-11 -36L-7 -37L-4 -30ZM-3 -38L4 -39L3 -26ZM10 -38L16 -36L10 -29Z");
  shape(hor(5, 43, "#cf6428", "#ffb655", "#ed8236"), "M15 -5Q4 -13 16 -28C27 -41 42 -31 45 -22Q48 -11 42 -8Q34 -3 15 -5Z", "#b25926", 0.54);
  p("#ffcb85", "M12 -19Q17 -36 36 -31Q27 -31 20 -22L18 -24L12 -14Z");
  p("#c56229", "M15 -22Q31 -28 35 -19Q25 -24 15 -22ZM21 -29Q38 -32 39 -21Q32 -30 21 -29ZM13 -16Q19 -20 29 -15Q19 -17 12 -12ZM37 -31Q45 -27 45 -17L41 -24Z");
  S();
  c.globalAlpha *= 0.5;
  for (let i = 0; i < 14; i++) {
    let tx = -12 + 3.6 * i, ty = -33 + sin(i * 37) * 3;
    l(i % 3 === 0 ? "#933a22" : "#ffe4ae", 0.48, "M" + tx + " " + ty + "l-2 4");
  }
  R();
  l("#ffdb80", 1.2, "M-23 -31Q-11 -41 11 -38M22 -32Q35 -37 42 -26");
  R();
  let swish = active ? 3 * sin(6 * a) * sin(PI * a / 4) : 5 * Math.pow(max(0, sin(1.24 * t2)), 9);
  let tail = "M40 -19Q51 -3 22 -5Q17 -5 11 " + (-6 - swish);
  l("#9d4a24", 11, tail);
  l("#e5873e", 9.6, tail);
  l("#ffbf70", 1.36, "M44 -17Q48 -3 20 -9");
  l("#ac4b21", 3.1, "M36 -10L38 -3M29 -9L29 -1M20 -8L19 -2");
  line("#ffe1ac", 8.5, 14, -5 - swish * 0.73, 10, -6 - swish);
  S();
  tr(-21 + rise * 1.6, -14 - rise * 6 + purr * 0.36);
  rot(-0.31 + rise * 0.27);
  const twitch = (active ? Math.pow(max(0, sin(a * 6.7)), 5) : Math.pow(max(0, sin(t2 * 1.38)), 29)) * 0.29;
  for (let i of [-1, 1]) {
    S();
    tr(12 * i, -7);
    scale(i, 1);
    rot(twitch);
    shape("#e28841", "M-8 -1Q-7 -7 4 -14Q7 -13 4 -3L3 4Z");
    p("#d6806d", "M-4 -5L3 -12L1 0Z");
    l("#ffe0a0", 1.1, "M-7 -4L4 -14");
    R();
  }
  shape(ver(-15, 11, "#f29742", "#ffbe73", "#ffe0a2"), "M-16 -3Q-13 -15 -2 -15Q11 -16 15 -6Q19 1 15 6L16 7Q9 14 0 13Q-13 12 -18 6L-16 5Q-19 3 -16 -3Z");
  p("#fff2ce", "M-13 9Q-10 6 -4 6Q-3 0 0 -5L4 5L14 6Q8 12 1 13Z");
  p(stripe, "M-10 -12L-7 -14L-4 -6ZM-5 -14L0 -15L-2 -6ZM3 -15L7 -14L3 -7ZM9 -12L14 -10L8 -6ZM-15 -4L-9 -2L-16 -1ZM-16 2L-9 4L-16 5ZM9 -1L15 -4L16 -1ZM11 4L16 1L15 4Z");
  l("#f1b96b", 0.53, "M-14 -10L-17 -17M-13 -10L-15 -14M12 -9L14 -14M-14 1L-20 -4M-15 3L-19 1");
  l("#ffe29a", 0.91, "M-15 -6Q-7 -18 7 -13");
  let open = active ? ease((a - 0.24) / 0.22) * ease((2.38 - a) / 0.29) * (1 - ease((a - 0.96) / 0.18) * ease((1.69 - a) / 0.3)) : 0;
  for (let i of [-1, 1]) {
    S();
    scale(i, 1);
    if (open > 0.16) {
      e("#482c21", 6, 1, 2.5, 2.5 * open);
      e("#fff9d9", 5.2, 0.45, 0.73, 0.72 * open);
    } else l("#763624", 1.07, "M3 1Q6 2.7 9 .4");
    l("#fff3cc", 0.46, "M6 6Q14 3 20 6M6 7Q15 6 20 9M5 8L16 11");
    R();
  }
  shape("#d96758", "M-2 5Q0 4 2 5L0 7Z", "#954133", 0.57);
  if (a > 0.52 && a < 1.03) e("#6b3529", 0, 8.5, 1.75, 1.52);
  l("#743722", 0.71, "M0 7Q0 9 -3 8M0 7Q1 9 3 8");
  R();
  S();
  tr(-6, -14);
  rot(-0.27 + paw * 0.19);
  shape(ver(-8, 19, "#be5d28", "#ffaf58", "#ffe2b2"), "M0 -7Q11 -11 13 0Q13 5 5 18Q3 22 -5 19Q-9 18 -6 12L2 0");
  p("#ffebc9", "M-2 8L3 10L8 9Q6 23 -6 18Z");
  p("#c4652b", "M1 -2Q8 -4 12 2L6 -1L1 1ZM0 3Q6 2 11 6L6 5L-1 5Z");
  l("#b17653", 0.63, "M-3 19L-3 16M0 20L1 17");
  R();
  R();
}
function uncoveredTape() {
  const shape = (color, d, edge = "#703426", w = 0.89) => {
    p(color, d);
    l(edge, w, d);
  };
  S();
  tr(345, 528);
  e("#56202166", -5, 10, 23, 6);
  S();
  tr(-4, 6);
  rot(-0.143);
  shape("#35405a", "M-18 -7H17L18 10H-16Z", "#322434");
  p("#e9cb95", "M-14 -5H14L15 4H-14Z");
  p("#725144", "M-11 7H11L13 10H-12Z");
  for (let i of [-1, 1]) {
    e("#232735", i * 7, 0, 3);
    e("#94998d", i * 7, 0, 1.5);
    e("#dbc796", 16 * i, -5, 0.75);
  }
  rect("#201f2a", -4, -1.5, 9, 3);
  l("#d1b787", 0.67, "M-14 -5H15M-16 -7L15 -7");
  R();
  R();
}
;
let player = 478, goal = 478, facing = 1, walk = 0, stride = 0, target = "", pet = -1, stereo = 0, acted = 0, pick = 0, first = 0;
const wood = "#7c4049", light = "#fbae6a", cream = "#ffdf96", cool = "#47acae", night = "#13132b";
function feet() {
  if (!footBus) return;
  const ctx = footBus;
  let src = ctx.createOscillator(), a = ctx.createGain(), now = ctx.currentTime;
  src.frequency.setValueAtTime(104, now);
  src.frequency.exponentialRampToValueAtTime(48, now + 0.08);
  a.gain.setValueAtTime(1e-3, now);
  a.gain.linearRampToValueAtTime(0.032, now + 7e-3);
  a.gain.exponentialRampToValueAtTime(1e-4, now + 0.115);
  src.connect(a);
  a.connect(Foley.output());
  src.start();
  src.stop(now + 0.12);
}
;
const actorScale = 1.5, actorFloor = 701, seatScale = 0.94, seatFloor = 689;
const seatHalf = 50 * seatScale, seatTop = seatFloor - 176 * seatScale;
const pushGap = seatHalf + 55 * actorScale, fridgeStand = 974 - 55 * actorScale;
const stepRadius = 25.1, walkSpeed = 243;
const catStand = 345 + 57 * actorScale;
function fineGirl() {
  const bodyLine = "#47323a", seam = "#27384a", ink2 = "#2d2630";
  const shape = (fill, path, color = bodyLine, w2 = 0.85) => {
    p(fill, path);
    l(color, w2, path);
  };
  const rad = (x, y, r, a2, b2) => grad(c.createRadialGradient(x, y, 0.1, x, y, r), [a2, b2]);
  const clip = (path) => c.clip(new Path2D(path));
  const angle = (x, y) => Math.atan2(-x, y), len = Math.hypot;
  const cap = (v2, a2, d) => Math.min(d, Math.max(a2, v2));
  const pulse = (s, inTime, hold, outTime) => ease(s / inTime) * ease((inTime + hold + outTime - s) / outTime);
  const elapsed = Number.isFinite(fineGirl.lastT) ? t - fineGirl.lastT : 0;
  if (!(elapsed >= 0 && elapsed < 0.15) || fineGirl.pivot == null) fineGirl.pivot = -10;
  else if (fineGirl.direction !== facing && elapsed > 0) fineGirl.pivot = t;
  fineGirl.direction = facing;
  const pivot = 1 - ease((t - fineGirl.pivot) / 0.195);
  if (!(elapsed > 0 && elapsed < 0.15) || abs(player - fineGirl.lastX) > 0.015 || stride !== fineGirl.lastStride) fineGirl.plantedAt = t;
  fineGirl.lastX = player;
  fineGirl.lastStride = stride;
  const feetDown = ease((t - fineGirl.plantedAt - 0.02) / 0.14);
  const q = stride, b = cl(walk) * (1 - 0.81 * pivot) * (1 - feetDown), a = t - pet, air = sin(t * 1.11) + 0.52 * sin(2.56 * t + 0.91), breath = 0.77 * sin(1.82 * t) - 0.23 * cos(3.64 * t);
  const signal2 = typeof roomGesture === "function" ? roomGesture() : null;
  const fromRoom = signal2 && Number.isFinite(signal2.x) && Number.isFinite(signal2.y) && Number.isFinite(signal2.weight);
  const pat = pet >= 0 && facing === -1 && abs(player - catStand) < 17 ? pulse(a, 0.34, 0.49, 0.44) : 0;
  const pc = stereo > t && facing === 1 ? pulse(3 - stereo + t, 0.28, 0.34, 0.34) : 0;
  const call = pick && facing === 1 && player > 1180 ? ease((t - clockIn) / 0.44) : 0;
  let w = fromRoom ? cl(signal2.weight) : max(pat, pc, call) * (1 - b);
  const push = fromRoom && signal2.push ? w : 0;
  const handX = (fromRoom ? (signal2.x - player) * facing : pat ? player - 345 + 4.6 * sin(13.6 * a) : call ? movable("phone").x - player : 735 - player) / actorScale;
  const handY = ((fromRoom ? signal2.y : pat ? 490 + 1.9 * cos(a * 14) : call ? movable("phone").base - 22 : 493) - actorFloor) / actorScale;
  const up = ease((-handY - 205) / 83), down = ease((handY + 152) / 88);
  const outwards = ease((handX - 49) / 48), squat = ease((handY + 92) / 85);
  const endTilt = 0.068 + 0.086 * outwards + 0.352 * down - 0.05 * up + 0.49 * squat;
  const goalX = handX + 0.75 + 5.8 * down - 1.6 * outwards + 4.84 * squat;
  const goalY = handY + 109.75 - 8.8 * down + 3.9 * up - 45 * squat;
  const ax = goalX * cos(endTilt) + goalY * sin(endTilt);
  const ay = -goalX * sin(endTilt) + goalY * cos(endTilt) + 55 + 4.9 * up;
  const distance = len(ax, ay);
  if (signal2 == null ? void 0 : signal2.carry) w *= ease((87 - distance) / 13) * ease((distance - 28) / 10) * ease((ax - 11) / 12) * ease((handX - 10) / 13);
  const observe = fromRoom && !signal2.push && (distance > 88 || distance < 28 || ax < 11 || handX < 9);
  const wonder = observe ? w : 0;
  const high = up * w, low = down * w * (observe ? 0.24 : 1);
  const reachOut = outwards * w * (observe ? 0.15 : 1), crouch = squat * w * (observe ? 0 : 1);
  if (fineGirl.restAt == null || fineGirl.restAt > t || t - fineGirl.lastT > 0.73) {
    fineGirl.restAt = t;
    fineGirl.interrupt = fineGirl.holdStill = 0;
  }
  fineGirl.lastT = t;
  if (b > 0.12 || w > 0.04) {
    if (!fineGirl.interrupt) fineGirl.interrupt = t;
    fineGirl.restAt = t;
  } else fineGirl.interrupt = 0;
  const still = t - fineGirl.restAt;
  const fade = fineGirl.interrupt ? 1 - ease((t - fineGirl.interrupt) / 0.23) : 0;
  if (still > 0) fineGirl.holdStill = still;
  const free = fade ? (1 - w) * fade : (1 - b) * (1 - w) * ease(still / 0.43);
  const time = (fade ? fineGirl.holdStill || 0 : still) % 30;
  const look = free * (pulse(time - 1.36, 0.81, 1.32, 0.8) + pulse(time - 21.6, 0.54, 1.5, 0.83));
  const catHere = look * (1 - ease((abs(player - 345) - 63) / 200));
  const lower = free * pulse(time - 10.08, 0.72, 1.35, 0.74);
  const hairTime = time - 5.25;
  const tuck = free * pulse(hairTime, 0.61, 0.64, 0.72);
  const watch = free * pulse(time - 16, 0.46, 1.4, 0.63);
  const forward = free * pulse(time - 26, 0.65, 1.22, 0.77);
  const shift = free * (pulse(time - 3.7, 0.76, 4.6, 1) - pulse(time - 14.6, 0.92, 5.63, 0.93) + 0.64 * forward);
  const turn2 = 0.69 * pivot + (1 - pivot) * look * (0.855 - (facing * (345 - player) > 0 ? 0.32 * catHere : 0)) + (1 - pivot) * (0.26 * lower + 0.3 * tuck);
  const glance = watch * 0.97 + lower + forward * 0.56 + 0.2 * look + 0.32 * catHere;
  const refrigerator = phase === "intro" && chilly() && abs(player - fridgeStand) < 23;
  let lookAt = byId(target || selectItem || hoverItem);
  if (!lookAt && orange.away && !b && !w && orange.mode !== "sit" && abs(orange.x - player) < 450) lookAt = byId("cat");
  if (refrigerator) {
    if (crisperOpen) lookAt = byId("crisper");
    else if (!lookAt || !isCold(lookAt.id)) lookAt = byId(doors.cold.target ? "leftovers" : "pops");
  }
  if (moving == null ? void 0 : moving.held) lookAt = { x: moving.x, y: moving.base - moving.a.h * 0.5 };
  if (fromRoom && !refrigerator) lookAt = { x: signal2.x, y: signal2.y };
  let sight = 0.036 + 0.057 * sin(0.89 * t) + glance * 0.69 + 0.12 * b;
  if (lookAt && (lookAt.x - player) * facing > 0) {
    let dx = max(45 * actorScale, abs(lookAt.x - player) - 13 * actorScale);
    sight = cap(Math.atan2(lookAt.y - (actorFloor - 198.75 * actorScale), dx), -0.78, 0.89);
  }
  sight = mix(sight, 0.62, push);
  sight = mix(sight, 0.61, pat);
  const attentive = fromRoom || refrigerator || pat > 0 || pc > 0 || !!(moving == null ? void 0 : moving.held);
  const tracking = refrigerator ? 0.055 : attentive ? 0.15 : target || selectItem ? 0.087 : hoverItem ? 0.035 : 0.094;
  const neckAim = cap(sight * tracking * (1 - 0.55 * b), -0.108, 0.142);
  function catchUp(key, dest, rate) {
    const last = fineGirl[key];
    const y = Number.isFinite(last) && elapsed >= 0 && elapsed < 0.21 ? mix(last, dest, 1 - Math.exp(-elapsed * rate)) : dest;
    fineGirl[key] = Number.isFinite(y) ? y : 0;
    return fineGirl[key];
  }
  const gazeAt = catchUp("eyes", sight, 19);
  const orient = catchUp("follow", neckAim, 5.8);
  const soft2 = catchUp("settle", refrigerator ? 0.96 : 0, 4.6) * (1 - b);
  const easy = (1 - b) * (1 - w) * (1 - pivot);
  const restBias = easy * (-0.71 + 0.12 * sin(t * 0.85) + 0.15 * breath) + 0.84 * shift;
  const swingPhase = q - 0.14, armSwing = sin(swingPhase) * b * (1 - 0.6 * push);
  const roll = (sin(q + 0.21) * b * (1 - push) + 0.35 * restBias) * (1 - w);
  const coast = catchUp("inertia", b, 7.3) * (1 - w);
  const brake = coast - b * (1 - w);
  const shoulderLift = 0.56 * breath + 1.85 * high + 0.16 * wonder - 0.43 * soft2 + 0.65 * roll;
  const bounce = (0.43 - 2.35 * cos(2 * q - 0.92) + 0.32 * sin(q - 0.19)) * b;
  const hipX = -0.75 + 1.67 * b * sin(2 * q - 0.27) + 6.45 * restBias - 5.8 * low + 1.6 * reachOut - 4.84 * crouch - 7.5 * push;
  const hipY = -109.75 + 2.05 * pivot + bounce + 0.27 * breath + 1.43 * abs(restBias) + low * 8.8 - 3.9 * high + 45 * crouch + 7.6 * push + 1.54 * brake;
  const torsoTilt = 0.012 + 0.014 * soft2 + 0.048 * b + 0.013 * air + 0.035 * forward - 0.023 * look - 0.037 * restBias + 0.039 * tuck + 0.068 * lower + 0.068 * w - 0.076 * wonder + 0.086 * reachOut + 0.352 * low - 0.05 * high + 0.49 * crouch + push * (0.217 + 0.023 * b * sin(2 * q)) + 0.016 * b * sin(2 * q - 0.86) * (1 - w) - 0.012 * roll + 0.056 * brake;
  const glancePitch = orient + 9e-3 * sin(1.26 * t) + 0.012 * glance - 0.012 * look - 9e-3 * b * cos(2 * q - 0.21);
  const neckFlex = 0.37 * torsoTilt + 9e-3 * push - 0.028 * crouch - 0.022 * high;
  const desiredWorld = cap(glancePitch + neckFlex, -0.105, 0.46);
  const edgeLight = cl(1 - abs(player - 748) / 291) + cl(1 - abs(player - 1260) / 233);
  const sun = 0.16 + 0.56 * edgeLight + 0.19 * sin(player * 0.027) * sin(player * 0.042 + t * 0.39);
  S();
  tr(player, 661);
  scale(facing * actorScale, actorScale);
  c.lineCap = "round";
  c.lineJoin = "round";
  e("#4020294b", -4, -0.3, 32 + 20 * b, 3.56);
  S();
  scale(facing, 1);
  p("#35142335", "M-13 -3L-49 6L-79 9L-24 7L22 -.5Z");
  R();
  function wash(color, x, y, rx, ry, tone = 0) {
    S();
    tr(x, y);
    rot(tone);
    scale(1, ry / rx);
    e(rad(0, 0, rx, color, color.slice(0, 7) + "00"), 0, 0, rx);
    R();
  }
  function shoe(x, y, bend, far) {
    S();
    tr(x, y);
    rot(bend);
    scale(0.96, 1);
    shape(hor(-5, 5, far ? "#967870" : "#d9ac8b", far ? "#b99980" : "#fbe6be", far ? "#d1b196" : "#fff9dc"), "M-4.6 -15H4.5L5 .5L-5 1Z", "#68444a", 0.7);
    l("#a78270", 0.72, "M-4.6 -6L4.8 -6");
    shape(hor(-7, 12, far ? "#732834" : "#ad332c", far ? "#a24136" : "#e95538", far ? "#7d3436" : "#c33a2a"), "M-6 -4Q-4 -1 0 -3L3 -4Q5 -1 10 1C13 2 18 1 18 6.5L16 8L-7 8Q-8 1 -6 -4Z", "#512629be", 0.55);
    p(far ? "#b85749" : "#fb6b4b", "M-6 -3Q-2 0 3 -3L8 1L4 2L0 0L-6 1Z");
    p("#862735", "M-6.5 -1L-3 4L4 6H-7Z");
    shape(far ? "#d9b998" : "#fff9de", "M-7 5.2Q3 6.7 17.7 5.3Q19 8.5 15.4 9L-7 9Z", "#743e32ad", 0.52);
    p(far ? "#e2b493" : "#fff1d0", "M10 1Q16 1 17 5L10 6L8 4Z");
    l("#fff3cf", 1.05, "M2 0L4 -2M4 1.5L6 -.6M6.8 3L8.5 .6");
    l("#b6353099", 0.41, "M-6 7Q7 8.9 17 7");
    l("#ebaa80", 0.52, "M-4 -2Q-5.2 1 -4.6 4M-4 4L6 5");
    l("#ffe5b3", 0.47, "M6 -.74Q9 -5 10 -3Q10 -1 5 -.41Q4 -4 2.5 -3Q1 -2 5 0");
    wash("#ffb05962", -5, -1, 5, 6);
    e(far ? "#bf8160" : "#f2c8a0", -2, 2.25, 1.46);
    R();
  }
  if (fineGirl.lead == null) fineGirl.lead = 1;
  if (b > 0.935) {
    const stopping = push ? 0 : min(79, abs(goal - player)) / (stepRadius * actorScale);
    fineGirl.lead = sin(q + stopping - 0.15) >= 0 ? 1 : -1;
  }
  const lead = fineGirl.lead;
  function leg(d) {
    const far = d < 0, cycle = ((q + (far ? PI : 0) - PI * 0.5) % TAU + TAU) % TAU / TAU;
    const f = cl((cycle - 0.56) / 0.44), pot = free * pulse(time - 19.35, 0.42, 0.34, 0.68) * (d === 1 ? 1 : 0);
    const rise = ease((cycle - 0.37) / 0.24), drop = ease((cycle - 0.61) / 0.197);
    const lifted = ease((cycle - 0.56) / 0.153) * (1 - ease((cycle - 0.713) / 0.287));
    const ankleTurn = -0.137 * (1 - ease(cycle / 0.106)) + 0.53 * (rise - drop) - 0.137 * ease((cycle - 0.786) / 0.182);
    let curl = ankleTurn * b * (1 - 0.38 * push) + 0.18 * pot + high * (far ? 0.2 : 0.12) * (1 - b);
    const sweep = f * f * (3 - 2 * f);
    let X = stepRadius * PI * (0.5 - 2 * cycle + 2 * sweep);
    const contact = max(8.96 * cos(curl) - 6.65 * sin(curl), 8.66 * cos(curl) + 14.93 * sin(curl));
    let Y = -contact - (7.45 - 3.2 * push) * b * lifted;
    const pin = cycle < 0.56 ? curl < 0 ? -6.65 : 14.93 : mix(14.93, -6.65, ease((cycle - 0.68) / 0.21));
    X = X * b * (1 - 0.24 * push) + (1 - b) * (lead * d * (9.65 + 5 * push) - 1.96) + 1.9 * pot + pin * (1 - cos(curl)) + (curl < 0 ? 8.96 : 8.66) * sin(curl);
    let H2 = hipX + 2.65 * d * lead * (1 - b) + 4.43 * d * roll, V = hipY, dx = X - H2, dy = Y - V;
    const D = len(dx, dy), k2 = 52.25 ** 2 - (D * 0.5) ** 2;
    const unweighted = easy * max(0, -restBias * d * lead);
    const bend = sqrt(0.5 * (k2 + sqrt(k2 * k2 + 1670))) * min(1, 0.13 + 0.87 * b + 0.85 * low + 0.5 * push + 0.29 * unweighted);
    let K = (H2 + X) * 0.5 + dy * bend / D - 1.7 * (1 - b) + 2.4 * pot, J = (V + Y) * 0.5 - dx * bend / D;
    K += 1.13 * max(0, -restBias * d * lead);
    S();
    c.globalAlpha *= 1 - ease(lifted * b / 0.78);
    e("#31152972", X + 4, -0.46, 13, 1.83);
    R();
    const side = far ? "#293448" : "#324865", denim = far ? "#3e5671" : "#537d9a", rim2 = far ? "#778293" : "#9eb6bc";
    const jean = (x, y) => hor(x, y, far ? "#65545a" : "#93827a", side, denim, far ? "#405b74" : "#678da7", denim, side);
    shoe(X, Y, curl, far);
    let calf = angle(X - K, Y - J), bottom = len(X - K, Y - J) - 12.3;
    const thigh = angle(K - H2, J - V);
    const folded = ease((calf - thigh - 0.08) / 0.92);
    if (folded > 0.01) {
      S();
      tr(K, J);
      rot((calf + thigh) * 0.5);
      scale(0.91, 0.956);
      e("#344561c7", 0, 0, 10.56, 10.34);
      e(denim, 0, 0, 9.97, 9.86);
      R();
    }
    S();
    tr(K, J);
    rot(calf);
    scale(0.921, 1);
    let legPath = "M-9.7 -5Q-11.8 8 -9.95 16Q-8.6 24 -8.25 " + (bottom - 4) + "L-8.6 " + bottom + "L7.6 " + bottom + "Q7.3 26 9.1 14Q10.1 4 9 -5Z";
    shape(jean(-11, 10), legPath, "#202e416f", 0.52);
    S();
    clip(legPath);
    wash("#13203842", -5, 4, 10, 13, -0.37);
    wash("#15284457", -3, bottom - 4, 17, 6, -0.12);
    wash("#9fcbd22c", 3.4, 17, 5, 20, -0.04);
    l("#adc9cc66", 0.61, "M-3 -2Q-5 16 -3 " + (bottom - 2));
    l("#202d465c", 0.92, "M-4 0Q-6 14 -4 " + (bottom - 2));
    l("#233449b0", 0.81, "M-10 1Q-7 5 -.5 4M-7 5L-5 7M-9 " + (bottom - 9) + "q4 3.1 11 1.7");
    l("#b1c3bf99", 0.67, "M-7 6Q-3 7 -1 6M-8 " + (bottom - 8) + "q4 3.1 8 2.1");
    l("#b8c8be96", 0.88, "M8 6Q7 16 8 28");
    l("#fff09bab", 0.77, "M-10 12L-9 23");
    R();
    tr(0, bottom);
    rot(-0.19 * calf);
    scale(0.96, 1);
    shape(hor(-9, 8, side, far ? "#627383" : "#8ea6b3", far ? "#79818a" : "#abc0bd", denim), "M-9 -3.8L8 -4.3L9 -.14L8.4 1Q0 2 -9 1Z", "#354354a3", 0.41);
    p("#30405b66", "M-8 -3L-3 -3L0 .6L-8 0Z");
    line(far ? "#9a8372" : "#dfd7bb", 0.61, 2, -3, 7, -3.6);
    R();
    S();
    tr(H2, V);
    rot(angle(K - H2, J - V));
    let knee = len(K - H2, J - V);
    scale(0.924, knee / 49);
    let legPath2 = "M-12 -3Q-16 6 -12.3 23L-10.9 41Q-12 45 -9.3 49L-10 50L-4.4 49.2L4 50.3L10 49.1Q11 46 10.1 44L10.4 26L13.1 5L11 -4Z";
    p(jean(-13, 12), legPath2);
    l("#26344897", 0.57, "M-12 -3Q-16 6 -12.3 23L-10.9 41Q-12 45 -9.3 49M10 49.1Q11 46 10.1 44L10.4 26L13.1 5L11 -4");
    S();
    clip(legPath2);
    wash("#0c2039ab", -1, 4, 18, 16, -0.1);
    wash("#13253d61", -6, 40, 12, 7, -0.2);
    wash("#b0c5c936", 4, 24, 7, 19, 0.18);
    p("#24345461", "M-14 1Q-5 9 10 10Q3 11 -7 9L1 14Q-6 11 -10 16Z");
    l("#23354b9a", 0.78, "M-13 43Q-11 45 -3 46.4M-4.8 47.7L-10 49M-6 8Q-5 17 -4 44");
    l("#c2c2aa88", 0.59, "M-5 8Q-4 15 -2.9 43M-8 46L-3 47.25");
    l("#f6bd6e8e", 0.86, "M-13 8Q-13 18 -11.5 28");
    l("#c9d1b769", 0.83, "M10 11Q9.6 22 8.5 38");
    R();
    R();
    S();
    tr(K, J);
    rot((calf + thigh) * 0.5);
    scale(0.91, 0.956);
    wash(far ? "#3c5874f6" : "#6487a0f6", 1.88, 0, 8.43, 7.9, -0.32);
    wash(far ? "#29364bb6" : "#324865a6", -3, 1.44, 5, 3.2, 0.35);
    l("#28384d84", 0.58, "M-9 -1Q-4 .58 -2.3 .63M-6 1.1L-8 2.5");
    R();
    if (folded > 0.01) {
      S();
      tr(K, J);
      rot((calf + thigh) * 0.5);
      scale(0.91, 0.956);
      c.globalAlpha *= folded;
      p(hor(-1, 10, denim, far ? "#415772" : "#6888a1", denim), "M-1 -2L4 -7Q10 -5 9.87 0Q9.57 5 4.4 6L-2 1Z");
      l("#adbdc07a", 0.66, "M3 -5Q9 -2 7 3");
      l(side, 0.79, "M-5 -3L-1 .4L-6 1.6");
      R();
    }
  }
  function arm2(near) {
    const d = near ? 1 : -1;
    const X = (near ? -5 : 6) + w * (near ? 5 : 0) + 2 * tuck - 4.2 * d * roll;
    const Y = -55 - shoulderLift + 0.79 * d * roll - (near ? 2 * high + 1.8 * tuck : 0) + 0.71 * b * cos(2 * q - 0.21);
    const trailing = d * sin(q - 0.34) * b * (1 - push);
    const relaxed = easy * (1 - tuck) * (1 - watch);
    const back = 0.251 + 0.292 * armSwing * d + 0.029 * b * cos(2 * q - 0.8) + 0.023 * breath + 0.117 * relaxed + 0.046 * restBias - 0.08 * brake * d;
    const forearm = -0.346 + 0.345 * trailing - 0.105 * abs(trailing) - 0.065 * b * cos(2 * q - 0.48) - (0.109 + 0.061 * d + 0.043 * air) * relaxed + 0.092 * brake * d;
    let U = X - 37.5 * (sin(back) + sin(forearm)) + (near ? 1.34 * shift : 1.9 * w + 15 * crouch);
    let V = Y + 37.5 * (cos(back) + cos(forearm));
    let aim2 = 0, extend = 0;
    if (near) {
      if (tuck > 0) {
        const comb = ease((hairTime - 0.36) / 0.54);
        U = mix(U, 13 - 12.8 * comb, tuck) + 25.2 * sin(PI * tuck);
        V = mix(V, -74.6 - 3.6 * comb, tuck);
        aim2 = -PI + 0.12 - 0.36 * comb;
        extend = tuck;
      }
      if (watch > 0) {
        U = mix(U, 35, watch) + 6.5 * sin(PI * watch);
        V = mix(V, -38, watch);
        aim2 = -2.44;
        extend = watch;
      }
      if (w > 0 && !push) {
        let u, v2;
        if (observe) {
          const nod = cap(Math.atan2(handY + 190, max(47, handX)) * 0.56, -0.42, 0.53) - 0.055;
          aim2 = -PI - 0.39;
          u = 2.5 + 12.5 * cos(nod) + 13 * sin(aim2);
          v2 = -71.4 + 12.5 * sin(nod) - 13 * cos(aim2);
        } else {
          aim2 = angle(ax, ay);
          if (pat && !fromRoom) aim2 = -1.48 + 0.075 * sin(13.6 * a);
          u = ax + 13.9 * sin(aim2);
          v2 = ay - 13.9 * cos(aim2);
        }
        const tx = observe ? u - X : u, ty = observe ? v2 - Y : v2;
        const startAngle = angle(U - X, V - Y);
        let endAngle = angle(tx, ty);
        if (endAngle > PI * 0.67) endAngle -= TAU;
        const arc = mix(startAngle, endAngle, w);
        const fold = observe ? 12 : 8 * ease(abs(endAngle - startAngle) / 1.75);
        const radius = mix(min(74.7, len(U - X, V - Y)), cap(len(tx, ty), 22, 74.85), w) - fold * sin(PI * w) ** 2;
        U = X - radius * sin(arc);
        V = Y + radius * cos(arc);
        extend = w;
      }
    }
    if (!near && crouch) {
      U = mix(U, 42, crouch);
      V = mix(V, -23, crouch);
    }
    if (push) {
      const xx = handX - hipX + (near ? -2 : 6), yy = handY - hipY + (near ? 5 : -8);
      U = mix(U, xx * cos(torsoTilt) + yy * sin(torsoTilt), push) + 22 * sin(PI * push);
      V = mix(V, -xx * sin(torsoTilt) + yy * cos(torsoTilt), push);
      aim2 = -PI + 0.22 - torsoTilt;
      extend = push;
    }
    const dx = U - X, dy = V - Y, D = cap(len(dx, dy), 0.01, 75);
    let nx = dx / max(len(dx, dy), 0.01), ny = dy / max(len(dx, dy), 0.01);
    U = X + nx * D;
    V = Y + ny * D;
    const along = D * 0.5;
    let bend = sqrt(max(0.02, 37.55 ** 2 - along ** 2));
    if (near) {
      bend *= 1 - 0.31 * tuck;
      if (observe) bend *= 1 - 0.27 * wonder;
      if (!fromRoom && pat) bend *= 1 - 0.78 * pat;
      else if (w && !observe) bend *= 1 - w * (0.55 - 0.55 * ease((D - 20) / 35));
    }
    bend *= 1 - push * (near ? 0.095 : 0.43);
    let E = X + nx * along - ny * bend, F = Y + ny * along + nx * bend;
    const upper2 = angle(E - X, F - Y), fore = angle(U - E, V - F), dist = len(U - E, V - F);
    const skin2 = near ? "#f9b981" : "#df936e", skinLine = near ? "#844233ae" : "#713837a8";
    S();
    tr(X, Y);
    rot(upper2);
    scale(0.966, len(E - X, F - Y) / 37.55);
    shape(near ? hor(-5, 5, "#ffc285", "#d38160", "#f4ab75", "#ffd590") : hor(-5, 5, "#b9664a", "#db8a66", "#ffae7a"), "M-5.7 5Q-5.7 28 -4.4 38Q-.8 44 4.4 39L5.85 15Z", skinLine, 0.54);
    p(ver(19, 33, "#7c362ac6", "#9d472e5d", "#df896800"), "M-5.2 16L5.7 20L4.87 33L-4.3 35Z");
    if (near) l("#ffebbf9d", 0.74, "M4.9 26L3.7 35.3");
    R();
    e(near ? "#ed9e71" : "#d98a66", E, F, 4.45);
    S();
    tr(E, F);
    rot(fore);
    S();
    scale(0.962, dist / 37.55);
    p(near ? hor(-5, 5, "#ffc387", "#df835f", "#f9af80", "#ffcd92", "#ffe0a5") : hor(-5, 5, "#cc7f64", "#e58e68", "#fcbd85"), "M-4.5 .1Q-2.5 -4 3.94 -.7Q6 1 4 14L2.65 37.9L-2.67 37.9Q-6.32 8 -4.5 .1Z");
    l(skinLine, 0.52, "M-4.5 -.5C-5.81 6 -4.3 15 -2.7 37.5M2.66 37.5L4 17Q5.89 4 4 -.21");
    p("#b95f4e41", "M-4.35 1Q-1.94 9 -2 16L-2.5 34Q-5.1 10 -4.35 1Z");
    if (near) {
      l("#fff0ba9e", 0.62, "M4 3L2.2 28");
      l("#ffd689ae", 0.81, "M-4.55 3Q-4 16 -3.1 23");
    }
    if (near) {
      l("#a73935", 1.4, "M-3.1 34Q.4 35.6 3.28 34");
      e("#faac47", 1.37, 34.5, 1.04);
      e("#ffedad", 1.51, 34.14, 0.54);
    }
    R();
    wash(near ? "#ed9b6bff" : "#d6845aff", 0, 0, 4.87, 5.74);
    wash(near ? "#f8a675c9" : "#b56c4696", -0.63, -1, 3.21, 5.6);
    tr(0, dist);
    let rest = 0.24 + 0.052 * sin(t * 1.45) + 0.165 * d * sin(q - 1.06) * b + 0.145 * relaxed - 0.056 * brake;
    let delta = aim2 - fore - rest;
    const hinge = push || tuck ? 1.23 : watch ? 1.1 : 0.74;
    const flex = cap(Math.atan2(sin(delta), cos(delta)), -hinge, hinge);
    rot(rest + extend * flex);
    scale(0.954, 0.99);
    const curlFingers = (1 - extend) * (0.86 + 0.09 * sin(q - 0.92) * b + 0.04 * breath);
    const fingertip = 11.9 + extend * 2.4 - 1.6 * push - 1.25 * wonder - 1.53 * curlFingers;
    const tipX = 0.97 + curlFingers * 2.34;
    shape(skin2, "M-2.59 -1.24C-3.34 1.4 -3.64 4.56 -2.97 7.13Q-2.21 9.3 " + (-1.96 + curlFingers * 1.85) + " " + (11.34 - curlFingers * 0.61) + "Q" + (0.03 + curlFingers) + " " + (12.56 - curlFingers) + " " + tipX + " " + fingertip + "Q" + (tipX + 1.78) + " " + (fingertip + 0.38) + " " + (2.58 + curlFingers * 1.41) + " " + (10.8 - curlFingers * 1.21) + "L2.83 6.25Q5.3 9.62 5.33 7.32L4.13 2.55L2.56 -1.21", skinLine, 0.49);
    l("#aa54499c", 0.46, "M-1.4 6.52Q-.86 9.01 " + (-0.28 + curlFingers * 1.97) + " " + (11.5 - curlFingers * 0.7) + "M.45 6.3L" + (1.11 + curlFingers * 1.72) + " " + (10.65 - curlFingers * 0.69) + "M2.9 5.7L2.39 4.1");
    l("#ffe4ad", 0.8, "M3.2 2.6L4.51 6.62");
    R();
    S();
    tr(X, Y);
    rot(upper2);
    scale(0.9, max(0.81, len(E - X, F - Y) / 37.55) * 0.925);
    const sleeve = "M-10.46 1.2Q-9.28 -8.9 -.9 -9.68Q8.17 -10.31 9.61 -.16C10.84 6.6 10.4 14.4 12.72 20Q7.47 24.01 1 23.1Q-5 23.4 -11.74 21.48Q-12.64 19.7 -11.61 15.9Z";
    const cloth = near ? hor(-12, 12, "#d6a184", "#f2caa6", "#ffedcb", "#fff8de", "#f4d7b8", "#e5b6a2") : "#bc8872";
    p(cloth, sleeve);
    S();
    clip(sleeve);
    wash("#fff8d8e3", -4, -5.5, 13, 11);
    wash("#fbbe7e9e", -11, 7, 5, 17, 0.04);
    wash("#9a5c565c", -7.6, 14.5, 2.27, 13, 0.31);
    wash("#ac6e627d", 6.9, 14, 2.4, 11, -0.16);
    wash("#b7755d99", -3, 21, 19, 4.8, 0.155);
    wash("#fef2d8d9", -0.5, 6, 4.7, 14, 0.22);
    p("#b368532e", "M-9 -2C-6 6 -12 15 -5 19L-3 15L-3.5 21L8 19Q10 15 10 10L14 23L-12 24L-13 13Z");
    l("#a25d4861", 0.57, "M-10 18.9Q.2 22 12.1 17.54M-3.21 4Q-6.8 14 -7.97 14.73M6.42 5Q6.75 11 8.61 16.5");
    l("#fff1c4ab", 0.97, "M-6 -6.88Q-10 -1.58 -10.39 9.4M-5 19.6Q5 21.56 10.3 18");
    R();
    l("#85503e9b", 0.62, "M-8 -4Q-10 0 -10.46 1L-11.74 21.48Q-5 23.4 1 23.1Q7.47 24.01 12.72 20L11.83 14.02");
    l("#75453963", 0.48, "M4.8 -8Q8.1 -6 9.61 -.16L10.73 9.1");
    if (near) l("#ffedaa", 0.92, "M-7 -6Q-10 -3 -10.7 5M-11.09 7L-11.68 14.2");
    R();
  }
  S();
  tr(hipX, hipY);
  rot(torsoTilt);
  arm2(false);
  R();
  leg(-1);
  leg(1);
  tr(hipX, hipY);
  rot(torsoTilt);
  S();
  scale(0.971, 1);
  p(hor(-17, 16, "#514c58", "#29394f", "#3e5e7a", "#527b96"), "M-16.2 -8Q-19 2 -15.3 10L-5.1 13L9.62 9.35L14.83 4.4L14 -10Z");
  wash("#112335b1", -2, 2, 21, 5);
  l("#dcb9848e", 0.55, "M-13 2L-12 7L-7 9L-2 6L-1.4 3M10 -1Q8.1 5 4 6");
  e("#dfb077", 8, 1, 0.96);
  R();
  S();
  scale(0.993, 1 + shoulderLift * 0.014);
  const fall = 1.12 * b * sin(q - 0.49) + 0.38 * air + 0.85 * w;
  let tee = "M-16.4 -4Q-17.1 -8 -15.1 -15C-14.6 -24 -17.6 -34 -16.5 -43C-15.8 -54 -13 -62 -6 -65L9 -67Q16 -60 16.5 -54C17.1 -49 20.8 -46 19.2 -40C17.3 -34 15.8 -29 15.7 -24L15.9 -16Q17.5 -13 16.6 -10L15.8 -7L16 -3Q8.4 .4 4.8 -1Q-1 .3 -9 " + (1.4 + fall) + "Q-13 " + (1.2 + fall) + " -17.7 -.24Z";
  shape(hor(-17, 20, "#d59877", "#deac94", "#e7bfa9", "#f3d6b1", "#fff3cc", "#f5cc9e"), tee, "#733832b0", 0.58);
  S();
  clip(tee);
  wash("#ffd984b1", -16, -33, 5, 38, 0.03);
  wash("#fffee4e8", 10, -49, 17, 21, -0.39);
  wash("#fff8d6d3", 12, -23, 9, 17, 0.37);
  wash("#9b5948a9", -9, -32, 11, 29, 0.36);
  wash("#ad635d75", -3, -30, 18, 5, -0.19);
  wash("#a6685489", 4, -59, 11, 6, 0.18);
  wash("#9856477b", -11, -12, 5, 17, 0.16);
  wash("#93524482", -3, -3, 16, 3.52, 0.08);
  wash("#fff2d3b3", 1, -20, 4.35, 17, -0.61);
  wash("#9f5c5286", 1, -10, 15, 2.78, 0.26);
  wash("#fff0d1b8", 3, -8, 13, 2.44, 0.22);
  wash("#a3554f61", 12, -4, 9, 3.79, -0.3);
  wash("#fff3cb99", 7, -3, 13, 2.18, -0.15);
  p("#ae675030", "M-12 -32Q-4 -29 15 -34Q4 -29 -5 -28Q-7 -22 3 -16L-11 -23Q-7 -32 -12 -32M-10 -13Q0 -7 12 -8Q5 -6 -8 -9Z");
  l("#7e443453", 0.65, "M-17 -2Q-7 .34 1 -2L14 -3M8 -11Q14 -8 17 -10M10 -30L16 -32.4M-13 -14Q-8 -11 -2 -10");
  l("#fff3d2b0", 0.83, "M8 -28Q14 -29 15.7 -31M-8 -9Q-4 -7 3 -6.5M5 -2Q10 -2.9 14 -2.9");
  l("#ffedaf", 1.1, "M-16 -27L-16 -19M16.7 -53Q21 -44 19 -40");
  S();
  c.globalAlpha *= sun;
  wash("#fff7c5dc", 13, -54, 9, 4.4, -0.38);
  wash("#fff1adc7", 11, -23, 10, 4.83, -0.36);
  R();
  R();
  S();
  tr(11.7, -43);
  rot(0.13);
  p("#aa432c", "M-3.25 .16Q-1 -2.76 1 0L3.24 -1.69L3.37 1.54L1 .58Q-1.43 2.88 -3.25 .16");
  e("#ffe0a5", -2, -0.16, 0.38);
  R();
  const factor = 1 + shoulderLift * 0.014;
  const world = catchUp("level", desiredWorld, 13.5);
  const pitch = cap(world - torsoTilt, -0.39, 0.17);
  fineGirl.pitch = pitch;
  const scaleHead = 0.0754, ang = pitch - 0.341;
  const earX = -2.84 - 0.38 * roll + 0.21 * turn2 + 0.24 * push;
  const earY = -78.98 + 0.14 * air + 0.24 * b * sin(2 * q + 0.8);
  const neckTop = 7.02 - 0.44 * roll;
  const neckPath = "M-5.2 -84L" + neckTop + " -84C6.4 -78 5.98 -71.9 8.24 -68.7L11.3 -64.4C9 -61 0 -60 -9 -65Q-4.9 -70 -5.2 -84Z";
  shape(hor(-6, 9, "#c67755", "#ec9467", "#ffc58c", "#ffd99f"), neckPath, "#965443cc", 0.58);
  S();
  clip(neckPath);
  S();
  tr(earX, earY);
  rot(ang);
  p(ver(-0.4, 15, "#793c31cc", "#a94b36a8", "#da815228", "#e3996200"), "M-8 -7H21V19H-8Z");
  wash("#84392aaf", 5, 7.2, 11, 3.9, 0.45);
  R();
  wash("#9c48369d", -3, -70, 5, 8, 0.08);
  wash("#ffd39bc7", 6.8, -67, 4, 5);
  R();
  l("#ffd895dd", 0.52, "M6.8 -70.7Q7 -68.65 9.3 -66.8");
  shape("#2c4262", "M-9.15 -67.9Q4 -61.4 10.55 -66L12.44 -62.6Q5.24 -57 -11.62 -64.6Z", "#26354d", 0.7);
  l("#526e8d", 0.85, "M-.8 -62.5Q7 -61 11.5 -63.5");
  R();
  S();
  tr(earX * 0.993, earY * factor);
  rot(ang);
  scale(scaleHead);
  tr(-421, -411);
  const art = $("bg-actress"), wind = 1.22 * air + 1.1 * sin(t * 3.14) + b * (2.1 * sin(q - 0.42) + 2.6);
  const drift = wind * 4.3, brush = tuck * ease((hairTime - 0.36) / 0.48);
  l("#5b3c3372", 4.2, "M370 138Q210 214 135 361Q114 429 " + (157 - drift) + " 506M246 414Q193 491 " + (233 - drift) + " 581");
  l("#ffcc7da8", 6.7, "M290 185Q168 251 " + (109 - drift) + " 369M210 343Q113 442 " + (202 - drift) + " 556");
  S();
  clip("M16 0H780V672H467Q476 585 505 541Q482 528 457 501Q423 494 398 478L394 542L441 544L419 567L393 561L432 590L388 581L373 613L323 601L300 605L280 631L14 649Z");
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(art, 0, 0, 799, 664, 0, 0, 799, 664);
  R();
  const close = cl(blink * 1.19 + tuck * 0.045 + pat * 0.045);
  p(hor(655, 682, "#f3ab73", "#ffa977", "#fbc083"), "M658 381Q664 372 679 376L675 404L668 418L661 405Z");
  p("#54332b", "M682 364Q683 396 674 413L669 420L665 408Q674 405 674 380Z");
  p(ver(335, 392, "#f7ab72", "#f8ac76", "#fbb884"), "M550 339Q607 330 643 354L640 389Q607 401 560 360Z");
  S();
  tr(601, 362);
  rot(0.295);
  const offset = cap((gazeAt - world) * 7.3, -3.35, 4.48);
  const lift = (1 - close) * (1 - abs(offset) * 0.034);
  const upper = 8 - 26 * lift;
  const eye = "M-30 -2 Q-4 " + (upper - 3) + " 28 " + (5 - 8 * lift) + " Q12 " + (5 + 21 * lift) + " -30 -2Z";
  if (lift > 0.08) {
    p("#f9d7b5", eye);
    S();
    clip(eye);
    e("#4e3027", 9.8, offset + 0.72, 13.8, 16.4);
    e("#2f2021", 11.3, offset - 0.7, 9, 11.5);
    e("#fff6d8", 14.7, offset - 3.4, 3.45, 3.4);
    R();
  }
  l("#4c2d27", 6.6, "M-34 -5Q-7 " + (upper - 4) + " 27 " + (5 - 8 * lift));
  l("#7b3c33", 3.4, "M-30 -4L-37 -9");
  R();
  l("#6d4131", 5.5, "M560 309Q602 305 639 333");
  l("#9f4938", 6.9, "M598 " + (480 - 5 * pat - 3 * look) + "Q619 488 641 496");
  l("#ffcf9a", 4, "M614 513L625 516");
  e("#a3614754", 570, 391, 4.4);
  l("#523023", 5, "M636 195C616 312 473 279 " + (479 - 55 * brush) + " " + (487 - 51 * brush));
  l("#733b26", 4.5, "M510 286C444 352 448 399 " + (516 - 66 * brush - drift * 0.38) + " " + (490 - brush * 48));
  S();
  c.globalAlpha *= 0.24 + 0.51 * edgeLight;
  l("#ffe18a", 5.6, "M138 362Q118 394 126 434M172 262Q207 196 282 155M263 148Q321 91 425 95");
  l("#fff8bd", 2.9, "M113 422Q130 474 184 506M168 291Q190 251 226 214M242 185Q312 123 363 118");
  R();
  l("#ffdc88", 14, "M366 258L451 243");
  l("#fff4bf", 6, "M368 253L404 247");
  const bead = 422 + 14 * b * sin(q - 0.71) + 7 * air + 22 * (ang + torsoTilt);
  line("#e09938", 8, 419, 415, bead, 442);
  e("#a4251c", bead, 443, 17, 18);
  e("#f45024", bead, 441, 13);
  e("#ffeac2", bead - 4.8, 434, 5);
  R();
  arm2(true);
  R();
}
;
function phone() {
  let ring = phase === "intro", buzz = ring && t % 2.62 < 0.36 || noteAge >= 0 && noteAge < 0.39, on = phase !== "out" && phase !== "end";
  let x = 1244 + (buzz ? sin(t * 70) * 2.3 : 0);
  e("#11152cbe", 1282, 726, 111, 21);
  if (on) glow(1237, 726, 175, notice ? "#ef6345" : "#00bdb7", 0.42, 0.41);
  S();
  tr(x, 705);
  rot(0.096);
  c.transform(1, 0.01, -0.084, 1, 0, 0);
  p("#0a0a21", "M-58 0V-208L-48 -219L53 -219L68 -206L68 -5L54 5H-45Z");
  p("#344b6a", "M50 -214L62 -206L63 -7L51 4Z");
  rect("#ffc588", 60, -200, 2, 177);
  rect("#05091e", -53, -212, 106, 209);
  if (on) {
    rect(ver(-205, 1, "#11516c", "#0f334b", "#172036"), -49, -208, 98, 197);
    rect("#12233e", -16, -209, 30, 8);
    for (let i = 0; i < 3; i++) rect("#a4eeef", 30 + i * 4, -202 - i * 1.5, 2, 3 + i * 1.5);
    e("#285b75", 0, -148, 27);
    p("#ffba6f", "M-18 -146L9 -171L19 -137L-9 -125Z");
    p("#155565", "M-24 -151L-9 -157L5 -143L24 -163L21 -132L-5 -122L-25 -139Z");
    S();
    c.beginPath();
    c.arc(0, -148, 27, 0, TAU);
    c.clip();
    let who = $("bg-people");
    c.drawImage(who, 2, 2, who.naturalWidth / 2 - 4, who.naturalHeight / 2 - 4, -27, -175, 54, 54);
    R();
    textAt("陈屿", 0, -93, "bold 21px sans-serif", "#ffebd1");
    if (!ring) textAt(String(floor((t - startTime) / 60)).padStart(2, "0") + ":" + String(floor(t - startTime) % 60).padStart(2, "0"), 0, -68, "16px monospace", "#ace3f9");
    if (ring) {
      e("#f15e5a", -24, -40, 16);
      e("#2fbfa7", 24, -40, 16);
      rect("#fff4d4", -32, -42, 16, 5);
      l("#fff", 5, "M17 -45Q15 -35 28 -34");
    } else {
      e("#e4534e", 0, -40, 16);
      rect("#ffedea", -8, -42, 16, 5);
    }
    if (notice) {
      rect("#f3ca99", -46, -187, 92, 46);
      rect("#ae2a48", -40, -181, 19, 21);
      rect("#68425a", -16, -181, 49, 5);
      rect("#6a5163", -15, -168, 41, 4);
    }
  }
  R();
  if (on) glow(x, 600, 144, notice ? "#ff7540" : "#03d6db", ring ? 0.3 + 0.1 * cos(t * 6) : 0.12, 1.4);
}
function extra() {
  S();
  let tv = cl((t - railTime) * 3) * cl((6 - t + railTime) * 2);
  if (tv) {
    let f = (t - railTime) / 5.9;
    let p2 = cl((f - 0.17) * 7) * cl((0.87 - f) * 7);
    let lum = p2 * (0.7 + 0.22 * cos(t * 12) + 0.07 * sin(t * 63));
    glow(750, 403, 512, "#ff812b", 0.27 * lum, 0.78);
    glow(970, 700, 434, "#ff8d33", 0.34 * lum, 0.5);
    glow(401, 375, 312, "#ff5c20", 0.21 * lum, 1.47);
    for (let i = 0; i < 45; i++) {
      let x = 785 + (i * 97 + t * 298) % 372;
      rect("rgba(255,181,115," + lum * 0.53 + ")", x, 710 + cos(i * 599) * 50, 18, 3);
    }
  }
  R();
}
function droplets() {
  S();
  for (let [x, y, vx, vy, age] of spray) {
    let X = x + vx * age, Y = y + vy * age + 431 * age * age;
    if (Y > 769) continue;
    c.globalAlpha = cl(1 - age * 2);
    rect("#6e9cb4", X, Y, 5, 6);
    rect("#fffed7", X, Y, 3, 3);
  }
  R();
}
;
const livingLight = (() => {
  const dots = [[125, 215], [154, 224], [183, 231], [212, 236], [241, 238], [270, 240], [300, 240], [330, 238], [359, 236], [390, 231], [419, 224], [448, 216]];
  const leaves = [[-0.1, 1225, 211, 29, 6.9, 14.1, 1], [6.3, 1392, 230, 17, 7.3, 19.7, -1]];
  const leaf = new Path2D("M-5 0Q-2 -4.8 5 -.2Q1 4 -5 0Z");
  const windowCut = new Path2D("M1150 237H1306V391L1267 407 1190 404 1164 372 1150 371Z M1325 237H1445V437L1385 448 1325 421Z");
  const mote = Array.from({ length: 19 }, (_, i) => [Math.sin(i * 77), Math.sin(i * 43), 0.57 + 0.38 * Math.cos(i * 17)]);
  const blank = (w2, h2) => {
    const a = document.createElement("canvas");
    a.width = w2;
    a.height = h2;
    return a;
  };
  const make = (w2, h2, x, y, paint) => {
    const a = blank(w2, h2), b = a.getContext("2d");
    b.translate(-x, -y);
    function pool(X, Y, dx, dy, stops) {
      b.save();
      b.translate(X, Y);
      b.scale(dx, dy);
      const g = b.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [r, k] of stops) g.addColorStop(r, k);
      b.fillStyle = g;
      b.fillRect(-1, -1, 2, 2);
      b.restore();
    }
    const fill = (color, path) => {
      b.fillStyle = color;
      b.fill(new Path2D(path));
    };
    const curve = (color, width, path) => {
      b.strokeStyle = color;
      b.lineWidth = width;
      b.stroke(new Path2D(path));
    };
    paint(b, pool, fill, curve);
    return a;
  };
  const base = [565, 182], w = 535, h = 419;
  const slate = make(w, h, ...base, (b, pool, fill, curve) => {
    pool(823, 417, 245, 177, [[0, "#17233941"], [0.58, "#17233c2b"], [1, "#13203900"]]);
    pool(813, 504, 200, 42, [[0, "#23193565"], [0.67, "#231b3547"], [1, "#28192c00"]]);
    pool(837, 309, 82, 54, [[0, "#15212d54"], [0.46, "#20312b3d"], [1, "#15202a00"]]);
  });
  const warm2 = make(w, h, ...base, (b, pool, fill, curve) => {
    for (let row = 307; row < 520; row++) {
      let u = (row - 307) / 213, r = 42 + u * 108, alpha = (1 - u * 0.8) * 0.17;
      let g = b.createLinearGradient(836 - r, 0, 836 + r, 0);
      for (let [edge, mul] of [[0, 0], [0.125, 0.64], [0.4, 1], [0.69, 0.97], [0.91, 0.41], [1, 0]]) g.addColorStop(edge, "rgba(255,188,76," + mul * alpha + ")");
      b.fillStyle = g;
      b.fillRect(836 - r, row, 2 * r, 1);
    }
    pool(836, 306, 119, 88, [[0, "#ffce58b8"], [0.25, "#ffb73663"], [0.69, "#ff872112"], [1, "#d9941100"]]);
    pool(836, 311, 72, 18, [[0, "#ffefaad8"], [0.61, "#ffb01979"], [1, "#ff7e0800"]]);
    pool(836, 342, 107, 95, [[0, "#ffd25f33"], [0.74, "#ffc3480b"], [1, "#ffbe6000"]]);
    b.save();
    b.clip(new Path2D("M555 522L566 502H685L660 506L668 512H779L772 504H814L815 505H837L839 503H861V506H891V504H930L946 521H555Z"));
    pool(815, 510, 164, 16, [[0, "#ffe1a5bf"], [0.31, "#ffd16d94"], [0.66, "#f886304f"], [1, "#ff7d1500"]]);
    pool(834, 509, 89, 8, [[0, "#fffad580"], [0.42, "#ffc25448"], [1, "#ff7d1500"]]);
    b.restore();
    curve("#ffe5b0ab", 1.7, "M689 520L916 520M725 512Q788 510 815 512");
    curve("#ffe396b0", 1.85, "M676 400H795M817 450H837M861 467Q880 465 890 466");
    curve("#fff5cc87", 1.15, "M833 451V469M785 401V405M866 470V490M839 506L861 506M843 507L856 507");
    pool(776, 416, 91, 33, [[0, "#fcd58226"], [1, "#ffdb9200"]]);
    pool(825, 531, 131, 36, [[0, "#ffa83944"], [1, "#ffbd7e00"]]);
  });
  const dot = make(58, 58, 0, 0, (b, pool) => {
    pool(29, 29, 29, 29, [[0, "#fff6acfe"], [0.16, "#ffdf72bf"], [0.42, "#ffa43b4b"], [1, "#ffc24600"]]);
  });
  let strength = -1, last = -10, change = -10, target2 = 0;
  return function livingLight2() {
    const on = keeps.lit ? 1 : 0, elapsed = Math.min(0.16, Math.max(0, t - last));
    if (strength < 0 || last > t || t - last > 1) {
      strength = target2 = on;
      change = -10;
    }
    if (target2 !== on) {
      target2 = on;
      change = t;
    }
    strength += (on - strength) * (1 - Math.exp(-elapsed * (on ? 20 : 11)));
    if (Math.abs(on - strength) < 2e-3) strength = on;
    last = t;
    const flare = on ? Math.max(0, 1 - (t - change) * 2.7) : 0;
    c.save();
    if (strength < 1) {
      c.globalAlpha = 0.37 * (1 - strength);
      c.drawImage(slate, ...base);
    }
    c.globalCompositeOperation = "screen";
    if (strength > 0) {
      c.globalAlpha = Math.min(1, strength * (0.97 + 0.012 * Math.sin(t * 1.36)));
      c.drawImage(warm2, base[0] - pend.theta * 205, base[1]);
      if (flare > 0) {
        c.globalAlpha = flare * 0.45 * strength;
        c.drawImage(warm2, base[0] - pend.theta * 205, base[1]);
      }
      c.fillStyle = "#ffedbb";
      for (let [x, y, f] of mote) {
        const u = 0.5 + 0.5 * Math.sin(t * 0.42 + y * 2.7);
        c.globalAlpha = strength * (0.27 + 0.26 * Math.sin(t * 1.7 + y * 4 + x));
        c.fillRect(836 + x * (31 + 48 * u) + 7 * Math.sin(t * f), 322 + u * 158, f * 1.72, f * 1.9);
      }
    }
    if (!keeps.dimmed) for (let j = 0; j < dots.length; j++) {
      let [x, y] = dots[j];
      c.globalAlpha = 0.31 + 0.2 * Math.sin(j * 2.754 + t * (1.19 + j * 0.046)) + 0.084 * Math.sin(t * 1.97 + j * 0.54);
      c.drawImage(dot, x - 29, y - 29);
    }
    c.globalCompositeOperation = "source-over";
    c.clip(windowCut);
    for (let [delay, x, y, width, dur, repeat, dir] of leaves) {
      const f = (t + delay + repeat) % repeat / dur;
      if (f > 1) continue;
      const a = f * 14.9 + dir;
      c.save();
      c.translate(x + dir * width * Math.sin(a) + 12 * f, y + f * 223 - 7 * Math.cos(a * 1.96));
      c.rotate(0.7 + 0.95 * Math.cos(a));
      c.scale(dir * 1.03, 0.39 + 0.68 * Math.abs(Math.sin(a * 1.72)));
      c.globalAlpha = 0.93 * Math.min(1, f * 7, (1 - f) * 6);
      c.fillStyle = dir === 1 ? "#ffd25f" : "#9daf52";
      c.fill(leaf);
      c.strokeStyle = "#775325a8";
      c.lineWidth = 0.77;
      c.beginPath();
      c.moveTo(-6.5, -0.43);
      c.lineTo(2.2, 0);
      c.stroke();
      c.restore();
    }
    c.restore();
  };
})();
;
const afternoon = (() => {
  const plate = canvas(1600, 800), a = plate.getContext("2d");
  const shade2 = canvas(1600, 800), b = shade2.getContext("2d");
  function bands(ctx, cut, fields, opacity, col = "255,209,116") {
    ctx.save();
    ctx.clip(new Path2D(cut));
    for (const [x, y, w, h, dx, v2] of fields) {
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(1, 0, dx / h, 1, 0, 0);
      const wash = ctx.createLinearGradient(0, 0, w, 0);
      for (const [k, m] of [[0, 0], [0.025, 0.8], [0.064, 1], [0.52, 0.81], [0.86, 0.93], [0.98, 0.56], [1, 0]])
        wash.addColorStop(k, "rgba(" + col + "," + m * opacity * v2 + ")");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    ctx.restore();
  }
  const boards = "M112 674H1510V712H113Z", bed = "M110 438L466 438L487 501L477 625L100 624Z";
  const top = "M566 501H929L947 521H550Z", back = "M103 379H465V435H103Z";
  const cupboards = "M1095 564H1464V656H1095Z";
  bands(b, boards, [[40, 672, 440, 42, -84, 1], [483, 672, 80, 42, -84, 0.57], [793, 672, 201, 42, -84, 0.78], [1286, 672, 356, 42, -84, 1]], 0.34, "18,24,53");
  bands(b, "M570 533H901V672H570Z M119 618H474V675H119Z", [[100, 511, 881, 170, 0, 1]], 0.22, "15,24,48");
  bands(b, bed, [[58, 434, 164, 193, -103, 1], [448, 434, 222, 193, -103, 0.57]], 0.25, "36,22,54");
  bands(a, boards, [[419, 673, 120, 40, -79, 0.43], [552, 673, 93, 40, -79, 0.94], [662, 673, 139, 40, -79, 0.93], [1007, 673, 104, 40, -79, 0.92], [1131, 673, 136, 40, -79, 1], [1278, 673, 48, 40, -79, 0.54]], 0.48);
  bands(a, top, [[596, 498, 122, 26, -37, 0.86], [732, 498, 105, 26, -37, 0.53], [845, 498, 83, 26, -37, 0.7]], 0.46);
  bands(a, bed, [[210, 428, 64, 200, -108, 0.55], [281, 428, 126, 200, -108, 0.88], [419, 428, 72, 200, -108, 0.64]], 0.34);
  bands(a, back, [[255, 378, 128, 62, -35, 0.52], [394, 378, 62, 62, -35, 0.75]], 0.28);
  bands(a, cupboards, [[1206, 563, 48, 95, -74, 0.41], [1263, 563, 59, 95, -74, 0.57], [1389, 563, 95, 95, -74, 0.35]], 0.3);
  bands(a, "M1090 537H1515V550H1090Z", [[1132, 536, 139, 16, -26, 0.56], [1288, 536, 166, 16, -26, 0.78]], 0.54);
  let seed2 = 84627;
  const r = () => (seed2 = seed2 * 16807 % 2147483647) / 2147483647;
  a.globalCompositeOperation = "destination-out";
  for (let [x, y, w, h, count] of [[383, 674, 1e3, 39, 290], [120, 380, 339, 248, 250], [545, 501, 401, 25, 89], [1098, 540, 400, 129, 146]]) {
    for (let j = 0; j < count; j++) {
      let u = x + r() * w, v2 = y + r() * h, z = 4 + r() * 13;
      a.save();
      a.translate(u, v2);
      a.rotate(-0.05 - r() * 0.99);
      a.scale(z, z * (0.26 + r() * 0.35));
      let g = a.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "rgba(0,0,0,.94)");
      g.addColorStop(0.62, "rgba(0,0,0,.67)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      a.fillStyle = g;
      a.fillRect(-1, -1, 2, 2);
      a.restore();
    }
  }
  function roomLight() {
    S();
    c.globalCompositeOperation = "multiply";
    c.drawImage(shade2, 0, 0);
    c.globalCompositeOperation = "screen";
    c.globalAlpha = 0.85 + 0.064 * sin(0.84 * t) + 0.045 * sin(0.53 * t + 0.6);
    c.drawImage(plate, 1.25 * sin(t * 0.52), 0);
    line(hor(567, 928, "#fff5be00", "#fff2a7bd", "#ffd57225", "#fff4cbcc", "#ffe9ad00"), 1.35, 556, 520, 936, 520);
    line(hor(1138, 1459, "#fff6be00", "#fff5bfbd", "#ffeeb615", "#fff7c6cb", "#ffdc7600"), 1.05, 1126, 545, 1469, 545);
    line(hor(608, 912, "#fff1bf00", "#fff5cebd", "#fff5cb2e", "#fff4cb86", "#ffe9ad00"), 1.6, 605, 476, 930, 476);
    line(hor(310, 1257, "#fff2c500", "#ffd27b8a", "#ffe9aa1c", "#fff7ce78", "#fff4d100"), 1, 265, 708, 1310, 708);
    R();
  }
  return roomLight;
})();
function roomFootShadows() {
  S();
  c.clip(new Path2D("M121 674H1492V713H121Z"));
  c.globalCompositeOperation = "multiply";
  const x = deskSeat.x;
  const ink2 = ver(679, 714, "#2f20274d", "#231b2985", "#31213909");
  for (const j of [-1, 1]) {
    const u2 = x + j * seatHalf;
    p(ink2, "M" + (u2 - 6) + " 689l-88 28h19l78 -28Z");
  }
  const d = player < 955 ? player - 779 : player - 1285;
  const length = cl(d * 0.41, -155, 110) - 42;
  const u = player + length;
  p(ver(696, 716, "#381c2355", "#251a2c88", "#20142930"), "M" + (player - 18) + " 699L" + (u - 32) + " 715h62L" + (player + 19) + " 700Z");
  R();
}
;
const drawNearLeaves = (() => {
  let r = 33621;
  const tau = Math.PI * 2;
  const noise = () => (r = Math.imul(16807, r) >>> 0) / 4294967296;
  const coat = [
    ["#152525", "#2c4934", "#5f7439", "#c29e52", "#13312f", "#405834"],
    ["#19302b", "#476638", "#929739", "#e0ba56", "#183534", "#537533"],
    ["#162829", "#234536", "#396147", "#829347", "#162832", "#294535"],
    ["#233325", "#5b792d", "#a7ac34", "#ffdc62", "#213730", "#708339"]
  ];
  const makeCanvas = (w, h) => {
    const z = document.createElement("canvas");
    z.width = w;
    z.height = h;
    return z;
  };
  function blade(kind, shape, blur) {
    const w = 226, h = 194, img = makeCanvas(w, h), a = img.getContext("2d"), p2 = coat[kind];
    a.translate(32, 107);
    const bend = [-22, -8, 11, -34][shape], top = [39, 45, 34, 33][shape], bt = [30, 39, 32, 27][shape];
    const face = (q, v2) => {
      let arc = Math.sin(q * Math.PI), axis = arc * bend + 4 * q;
      let s = v2 < 0 ? top : bt;
      let width = s * Math.max(0, arc) ** 0.79 * (1.34 - 0.76 * q) * (1 + 0.043 * Math.sin(18 * q + v2) + 0.029 * Math.sin(38 * q + 1.5 * v2));
      let x = 168 * q + width * v2 * v2 * (q - 0.55) * 1.01;
      return [x, axis + width * v2];
    };
    const grad2 = (x, y, X2, Y2, colors) => {
      let g = a.createLinearGradient(x, y, X2, Y2);
      colors.forEach((v2, i) => g.addColorStop(i / (colors.length - 1), v2));
      return g;
    };
    function path(side, half = false) {
      let u = new Path2D();
      u.moveTo(0, 0);
      for (let i = 0; i <= 72; i++) u.lineTo(...face(i / 72, side));
      for (let i = 72; i >= 0; i--) u.lineTo(...face(i / 72, half ? 0 : -side));
      u.closePath();
      return u;
    }
    let rim2 = path(-1);
    a.save();
    a.clip(rim2);
    a.fillStyle = grad2(3, 19, 150, -39, [p2[4], p2[0], p2[5], p2[1]]);
    a.fill(rim2);
    a.fillStyle = grad2(4, 19, 116, -73, p2.slice(0, 4));
    a.fill(path(-1, true));
    for (let side of [-1, 1]) {
      for (let i = 0; i < 13; i++) {
        let q = 0.013 + 0.071 * i + 6e-3 * noise(), span = 0.195 * (1 - q) + 0.037;
        const at2 = (t2) => face(q + span * t2, side * Math.sin(t2 * 1.43));
        let f = at2(0), m = at2(0.49), u = at2(1);
        a.lineWidth = 0.5 + noise() * 1.25;
        a.strokeStyle = side < 0 ? "#f9eb9967" : "#e7d86a44";
        a.beginPath();
        a.moveTo(...f);
        a.quadraticCurveTo(m[0] - 3, m[1] - side * 5, ...u);
        a.stroke();
        a.fillStyle = (i + shape) % 3 ? "#18153916" : "#e7db801a";
        a.lineTo(...face(q + span - 0.052, side));
        a.lineTo(...face(q + 0.02, 0));
        a.fill();
        for (let j = 0; j < 3; j++) {
          const start = at2(0.21 + j * 0.19);
          a.lineWidth = 0.41;
          a.strokeStyle = "#edeb9950";
          a.beginPath();
          a.moveTo(...start);
          a.lineTo(...face(q + 0.07 + j * 0.05, side * (0.52 + j * 0.19)));
          a.stroke();
        }
      }
    }
    for (let j = 0; j < 340; j++) {
      let [x, y] = face(noise(), noise() * 2 - 1);
      a.fillStyle = j % 2 ? "#091d2224" : "#eed76426";
      a.beginPath();
      a.ellipse(x, y, 0.68 + noise() * 2.5, 0.43 + noise() * 0.99, -0.5, 0, tau);
      a.fill();
    }
    const spot = (x, y, dx, dy, angle, color) => {
      a.save();
      a.translate(x, y);
      a.rotate(angle);
      a.scale(dx, dy);
      const k = a.createRadialGradient(0, 0, 0, 0, 0, 1);
      k.addColorStop(0, color);
      k.addColorStop(1, "#fff09d00");
      a.fillStyle = k;
      a.fillRect(-1, -1, 2, 2);
      a.restore();
    };
    let [X, Y] = face(0.55, -0.71);
    spot(X, Y, 43, 7, 0.08, "#fffed783");
    spot(X + 7, Y + 1, 14, 3, 0.08, "#fffcd6be");
    spot(...face(0.24, -0.8), 27, 16, -0.6, "#ffca5370");
    spot(...face(0.78, 0.45), 23, 10, -0.67, "#a4cb543d");
    a.restore();
    a.strokeStyle = grad2(0, 0, 168, 0, ["#b89257", "#c3ba66", "#9ba44d", "#fffeb349"]);
    a.lineWidth = 1.65;
    a.beginPath();
    a.moveTo(-3, 2);
    for (let j = 0; j < 33; j++) a.lineTo(...face(j / 32, 0));
    a.stroke();
    a.strokeStyle = grad2(0, 0, 168, 0, ["#9e874c88", "#fff6b0ae", "#ffd788"]);
    a.beginPath();
    a.moveTo(0, 0);
    a.lineWidth = 1.74;
    for (let j = 0; j < 37; j++) a.lineTo(...face(j / 36, -1));
    a.stroke();
    const out2 = makeCanvas(w, h), b = out2.getContext("2d");
    if ("filter" in b) {
      b.filter = "blur(" + blur + "px)";
      b.drawImage(img, 0, 0);
    } else {
      const k = 1 / (1 + blur * 1.4), small = makeCanvas(Math.ceil(w * k), Math.ceil(h * k));
      small.getContext("2d").drawImage(img, 0, 0, small.width, small.height);
      b.drawImage(small, 0, 0, w, h);
    }
    return out2;
  }
  const art = [[1, 0, 1.38], [0, 1, 1.65], [2, 2, 2.2], [1, 3, 1.59], [3, 0, 1.95], [2, 3, 2.77], [0, 2, 3.06], [2, 0, 3.42], [3, 1, 2.21], [1, 2, 2.58], [0, 3, 2.7]].map((k) => blade(...k));
  const roots = [
    [[14, -104, -81, 129, 1, 1], [31, -84, -50, 138, 0.94, 3], [62, -55, -14, 117, 0.83, 0], [59, -40, -87, 114, 1.21, 2], [4, -45, -11, 139, 1.04, 2]],
    [[13, -94, -88, 139, 0.8, 2], [24, -100, -31, 114, 0.88, 1], [31, -61, -9, 138, 0.92, 0], [14, -63, -42, 126, 0.97, 3]],
    [[-8, -66, -74, 135, 1.1, 6], [18, -45, -42, 145, 1.18, 7], [35, -16, -29, 126, 1.17, 6], [28, -17, 17, 185, 1, 5]],
    [[-14, -32, -51, 157, 0.85, 10], [49, -24, -31, 144, 0.87, 7], [77, -4, -2, 141, 0.8, 6], [-17, -48, -17, 136, 1.24, 7], [18, -21, 4, 124, 0.96, 5]]
  ];
  const hang = [[5, -24, 28, 105, 1, 6], [22, 4, 38, 87, 1.03, 9], [86, 16, 38, 84, 0.85, 4], [110, 25, 51, 74, 1.03, 9], [123, 37, 68, 67, 1, 3], [139, 66, 40, 55, 0.87, 4], [151, 106, 72, 54, 0.91, 1], [153, 146, 79, 39, 0.84, 8], [152, 134, 116, 46, 0.88, 0], [18, 63, 49, 113, 1, 7], [11, 101, 63, 78, 1.02, 9], [15, 156, 86, 59, 1.1, 6]];
  function sprig(rows, time, direction, wind) {
    for (let i = 0; i < rows.length; i++) {
      let [x, y, a, l2, b, k] = rows[i];
      let u = time * (0.84 + 0.053 * i) + 1.87 * i + direction;
      const sway = 0.019 * Math.sin(u) + wind * (1 + 0.2 * Math.sin(i));
      c.save();
      c.translate(x, y);
      c.rotate(a * 0.017453293 + sway);
      c.scale(l2 / 168, l2 * b / 168 * (1 + 0.017 * Math.cos(u + 0.8)));
      c.drawImage(art[k], -32, -107);
      c.restore();
    }
  }
  const stem = new Path2D("M-97 -52Q-43 44 39 4C143 -40 159 63 151 143 M-29 -28Q4 76 50 73 M-42 -31Q39 31 15 171 M145 83Q151 104 150 126");
  const stemShine = new Path2D("M-6 11Q27 11 52 -1Q99 -15 124 17 M137 37Q157 68 149 120");
  const branch = [new Path2D("M0 65Q-16 -52 14 -105 M0 51Q2 -70 31 -84 M0 51Q37 -37 62 -55 M17 62Q68 -18 59 -40 M18 41Q11 -26 4 -45"), new Path2D("M-40 33Q-17 -61 13 -94 M7 50Q-6 -41 24 -100 M-20 11Q-6 -44 31 -61 M-5 0Q-6 -17 14 -63")];
  return function drawNearLeaves2() {
    const x = camera.x + (camera.dx || 0), y = camera.y + (camera.dy || 0), z = camera.z - 1;
    let breeze = 0.018 * Math.sin(t * 0.87) + 9e-3 * Math.sin(t * 1.48 + 0.19);
    for (let j = 0; j < 4; j++) {
      const near = j > 1, left = !(j % 2), side = left ? 1 : -1;
      let outer = (800 * z + side * x) * (near ? 1.57 : 1.18);
      const retreat = outer > 0 ? (near ? 110 : 181) * Math.tanh(outer / (near ? 172 : 207)) : 41 * Math.tanh(outer / 70);
      let height = near ? 11 : 35, down = height * Math.tanh((400 * z - y) / (height * 2.8));
      let s = 1 + z * (near ? 0.45 : 0.32);
      c.save();
      c.translate(left ? -retreat : 1600 + retreat, 800 + down);
      c.scale(side * s, s);
      if (!near) {
        c.lineWidth = 3.4;
        c.strokeStyle = "#535c31";
        c.stroke(branch[j]);
      }
      sprig(roots[j], t, side, breeze * (left ? -1 : 1));
      c.restore();
    }
    const sweep = 121 * Math.tanh((z * 800 - x) / 205);
    c.save();
    c.translate(1600 + sweep, -34 - 47 * Math.tanh((400 * z + y) / 153));
    c.scale(-1 - z * 0.42, 1 + z * 0.35);
    c.rotate(0.015 * Math.sin(t * 0.94) + 0.015 * Math.cos(t * 0.63));
    c.strokeStyle = "#414727";
    c.lineWidth = 3.2;
    c.stroke(stem);
    c.strokeStyle = "#cda752a3";
    c.lineWidth = 1.1;
    c.stroke(stemShine);
    sprig(hang, t * 1.23, 1, breeze * 1.34);
    c.restore();
  };
})();
const moveFoley = /* @__PURE__ */ (() => {
  const framesPerSecond = 24e3;
  let memory = /* @__PURE__ */ new Map(), audio = null;
  const recipe = {
    tape: [0.75, 226, 476, 526, 0.05, 0.034],
    mic: [0.54, 288, 649, 1143, 0.046, 0.03],
    pencil: [0.67, 364, 736, 1347, 0.055, 0.034],
    plant: [1, 152, 482, 891, 0.089, 0.056],
    jars: [0.72, 294, 1218, 2149, 0.175, 0.092],
    family: [0.71, 367, 797, 1788, 0.099, 0.068],
    phone: [0.63, 198, 476, 883, 0.034, 0.02]
  };
  function sound2(id, kind) {
    let [body, base, f1, f2, d1, d2] = recipe[id];
    let seed2 = Math.floor(base * 37), rnd2 = () => {
      seed2 = Math.imul(seed2, 1664525) + 1013904223 | 0;
      return seed2 / 2147483648;
    };
    const rate = framesPerSecond, samples = new Float32Array(Math.round(rate * 0.65)), tau = 2 * Math.PI;
    const at2 = (offset, hz, vol, decay) => {
      const start = Math.round(offset * rate), n = Math.min(samples.length, start + Math.round(rate * decay * 6));
      const s = tau * hz / rate, g = Math.exp(-1 / (decay * rate));
      let amp = vol;
      for (let j = start; j < n; j++) {
        samples[j] += Math.sin((j - start) * s) * amp * Math.min(1, (j - start) / 22);
        amp *= g;
      }
    };
    const texture = (offset, d, vol, cut) => {
      let q = 0, b2 = 0;
      for (let j = 0; j < rate * d; j++) {
        q += cut * (rnd2() - q);
        b2 += 0.044 * (q - b2);
        let u = j / (rate * d);
        samples[j + Math.round(offset * rate)] += vol * (q - b2) * Math.sin(Math.PI * u) * (1 - u);
      }
    };
    const lift = kind === "lift", delta = lift ? 0.041 : 6e-3, level = lift ? 0.51 : 1;
    texture(0, lift ? 0.12 : 0.081, lift ? 0.31 : 0.21, id === "phone" ? 0.32 : 0.15);
    texture(delta, 0.024, 0.4 * level, 0.48);
    at2(delta, base, 0.17 * level, 0.019);
    at2(delta, base * 0.59, 0.13 * level, 0.031);
    at2(delta + 5e-3, f1, 0.071 * level, d1);
    at2(delta + 5e-3, f2, 0.046 * level, d2);
    if (!lift) {
      at2(delta + 0.011, 134, 0.18, 0.028);
      texture(delta + 0.014, 0.036, 0.22, 0.29);
    }
    if (id === "pencil") {
      for (let i = 0; i < 7; i++) {
        let s = 0.017 + 0.024 * i + 6e-3 * rnd2();
        texture(s, 0.016, 0.2, 0.69);
        at2(s, 809 + 324 * rnd2(), 0.055, 0.018);
        at2(s, 1546 + 236 * rnd2(), 0.022, 9e-3);
      }
    } else if (id === "jars") {
      at2(0.061, 1471, 0.046, 0.096);
      at2(0.076, 2448, 0.021, 0.088);
      for (let i = 0; i < 14; i++) texture(0.028 + i * 7e-3, 9e-3, 0.076, 0.48);
    } else if (id === "family") {
      for (let i = 0; i < 4; i++) {
        at2(0.032 + 0.027 * i, f2 * (1 + 0.09 * i), 0.021, 0.035);
        texture(0.025 + 0.029 * i, 0.015, 0.103, 0.55);
      }
    } else if (id === "plant") {
      texture(0.044, 0.19, 0.125, 0.47);
      texture(0.113, 0.16, 0.1, 0.31);
      at2(0.093, 487, 0.031, 0.039);
    } else if (id !== "phone") {
      texture(0.043, 0.023, 0.23, 0.42);
      at2(0.049, 637, 0.028, 0.022);
    }
    let volume = (kind === "return" ? 0.69 : 0.86) * (0.68 + body * 0.31);
    for (let i = 0; i < samples.length; i++) samples[i] *= volume * Math.min(1, (samples.length - i) / 838);
    const b = audio.createBuffer(1, samples.length, rate);
    b.copyToChannel(samples, 0);
    return b;
  }
  return function moveFoley2(id, kind) {
    var _a, _b;
    if (muted || document.hidden || !recipe[id]) return;
    const current = (_b = (_a = window.Foley) == null ? void 0 : _a.context) == null ? void 0 : _b.call(_a);
    if (!current || current.state === "closed") return;
    if (current !== audio) {
      memory.clear();
      audio = current;
    }
    const key = id + "-" + kind;
    if (!memory.has(key)) memory.set(key, sound2(id, kind));
    const source = audio.createBufferSource(), pan = audio.createStereoPanner();
    pan.pan.value = { phone: 0.29, tape: -0.24, pencil: 0.16, plant: -0.1, mic: 0.06, jars: 0.21, family: -0.14 }[id];
    source.buffer = memory.get(key);
    source.playbackRate.value = 0.965 + Math.random() * 0.067;
    source.connect(pan);
    pan.connect(Foley.output());
    source.start();
    source.onended = () => {
      source.disconnect();
      pan.disconnect();
    };
  };
})();
;
const wheelChair = (() => {
  const outline = new Path2D(`
   M792.0 582.8 Q792.3 573.4 801 570.4 Q803.6 568.8 812 568.7
   L894.5 568.4 Q904.7 568.1 909.2 576.8 Q911 579.8 910.8 585.5
   L910.2 619.4 Q910 635.7 906.9 636.1 L906.3 654.7
   Q911.1 656.7 910.7 665.2 Q915.2 665.2 912.6 673.4
   Q917.4 679.2 913.6 681.5 L910.6 679.6 L911.1 688.6
   L909.4 689.1 L907.3 681.5 L910.3 718.6 L915.5 749.5
   L913.1 750.3 L914.6 762.2 Q911.8 764.5 904.9 763.1 L903.3 749.9
   L900.9 749.6 L898.6 707.4 L810 707.6 L809.2 749.5
   L805.3 749.6 L803.7 763.6 Q797.4 765.1 793.5 762.8
   L795.1 747.9 L796.6 731.3 L799.8 692.4 L800.3 680.8
   L795.6 690.6 L794.8 690 L796.7 679 L793.2 680.3 L794.3 676.9
   L796.8 674.8 Q793.3 669.7 796.1 665.6 Q796.6 660.3 799.4 657.8
   L798.6 637.4 Q794.5 636.1 794.3 627 L792.1 593 Z
   M808.9 641.7 Q854.4 647.7 896.9 642.5 L896.7 654.4
   Q893 650.6 865 651.8 Q838 649.8 818 651.4 Q811 652.6 810.1 654.2 Z
   M811.4 686.4 L897.6 686.2 L898.8 701.7 L810.7 701.8 Z
   M810 672 Q849 675.1 896.3 672 L895 674.7 L812 674.8 Z`);
  const world = 1600 / 1774;
  function shadow(x, y, w, h, alpha) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    let a = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    a.addColorStop(0, "rgba(31,15,13," + alpha + ")");
    a.addColorStop(0.55, "rgba(42,19,11," + alpha * 0.56 + ")");
    a.addColorStop(1, "rgba(37,16,10,0)");
    c.fillStyle = a;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  return function wheelChair2(x, velocity = 0) {
    const src = $("bg-clear");
    if (!(src == null ? void 0 : src.naturalWidth)) return;
    const lean = 0.016 * Math.tanh((velocity || 0) / 193);
    c.save();
    c.translate(x, seatFloor);
    c.scale(seatScale, seatScale);
    shadow(-10, -5, 87, 14, 0.32);
    shadow(-5, -10, 67, 10, 0.19);
    shadow(-45.5, -12.1, 14, 2.7, 0.46);
    shadow(49.3, -12, 13, 2.4, 0.43);
    shadow(-49.5, -0.17, 13.7, 2.92, 0.68);
    shadow(50.3, -0.3, 13.2, 2.84, 0.61);
    shadow(-49.7, -0.12, 7.4, 1.34, 0.77);
    shadow(50.4, -0.17, 7.3, 1.17, 0.78);
    c.transform(1, 0, lean, 1, 0, 0);
    c.translate(-770, -689);
    c.scale(world, world);
    c.clip(outline, "evenodd");
    c.drawImage(src, 788, 564, 132, 205, 788, 564, 132, 205);
    const lit = cl(1 - abs(x - 750) / 234) + cl(1 - abs(x - 1250) / 204);
    c.globalCompositeOperation = "screen";
    c.globalAlpha = 0.29 + lit * 0.53;
    l(hor(790, 906, "#e89f4661", "#fff2bdb5", "#fffedc59", "#efb85a00"), 2.35, "M793 601L793.3 582Q793.6 569.5 806 569.5H900");
    l("#ffe38a91", 1.2, "M801 651L803 695M908 610V646M813 659Q836 654 867 657");
    p(ver(567, 583, "#ffd38a67", "#ffaa4900"), "M794 566H905V584H794Z");
    c.restore();
  };
})();
const pendant = (() => {
  const casing = new Path2D(`
    M924.4 285.2 L924.9 282.8 L930.6 282.8 L931.2 286.3
    Q934.9 286.7 935.1 289.4 L935.2 297.4 Q938.3 298.5 937.3 303.1
    C957.1 306.1 972.2 316.8 975.5 335.2 L977.3 338.4
    Q975.4 344.0 929.3 344.6 Q889.1 344.4 878.8 340.2
    L878.7 337.8 L880.8 335.5 C885.1 315.1 900 305.1 915.7 303.1
    L915.7 299.7 L918.1 297.7 L918 290.7 Q917.7 287.4 924.4 285.2Z`);
  const flex = new Path2D("M925.5 127.5L928.5 127.5L929.65 284.7L925.0 284.7Z");
  const enamel = new Path2D("M879.7 339.3 Q882.2 335.4 901.8 333.5 Q927 330.8 954 333.35 Q972.8 335.7 976.4 339.1 Q972.6 343.9 928 344.9 Q890 344 879.7 339.3Z");
  const edge = new Path2D("M880 339Q884 334 916 332.3C936.3 331.5 967.6 332.8 976 339");
  const bulb = new Path2D("M917.5 332.8Q920 338.2 926 338.5Q934.1 339.9 937.5 332.8Q927.4 332.4 917.5 332.8Z");
  const world = 1600 / 1774;
  const pivotX = 836, pivotY = 115;
  const corona = document.createElement("canvas");
  corona.width = 294;
  corona.height = 198;
  const b = corona.getContext("2d");
  function shine(x, y, w, h, color) {
    b.save();
    b.translate(x, y);
    b.scale(w, h);
    let g = b.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let [at2, k] of color) g.addColorStop(at2, k);
    b.fillStyle = g;
    b.fillRect(-1, -1, 2, 2);
    b.restore();
  }
  shine(147, 90, 143, 91, [[0, "#ffe79ebf"], [0.32, "#ffb62847"], [0.75, "#ef911010"], [1, "#ffc63f00"]]);
  shine(147, 92, 68, 23, [[0, "#fffab7c4"], [0.55, "#ffbc447d"], [1, "#ffbe3300"]]);
  shine(147, 105, 115, 85, [[0, "#ffb83442"], [0.55, "#ffdb5a12"], [1, "#ffd94400"]]);
  shine(147, 88, 25, 9, [[0, "#fffbd3"], [0.55, "#fff8b9c7"], [1, "#ffe59400"]]);
  return function pendant2(radians = 0) {
    const src = $("bg-clear");
    if (!(src == null ? void 0 : src.naturalWidth)) return;
    c.save();
    c.translate(pivotX, pivotY);
    c.rotate(radians || 0);
    c.translate(-pivotX, -pivotY);
    c.scale(world, world);
    c.save();
    c.clip(flex);
    c.drawImage(src, 922, 125, 11, 164, 922, 125, 11, 164);
    c.fillStyle = "rgba(67,43,25,.61)";
    c.fill(flex);
    c.restore();
    c.save();
    c.clip(casing);
    c.drawImage(src, 875, 280, 106, 69, 875, 280, 106, 69);
    if (!keeps.lit) {
      c.fillStyle = "rgba(10,49,40,.17)";
      c.fill(casing);
      const inner = c.createLinearGradient(928, 332, 928, 345);
      inner.addColorStop(0, "#432e1b");
      inner.addColorStop(0.61, "#766140");
      inner.addColorStop(1, "#b29d68");
      c.fillStyle = inner;
      c.fill(enamel);
      c.strokeStyle = "#513825";
      c.lineWidth = 1.27;
      c.stroke(edge);
      c.fillStyle = "#c8bc9c";
      c.fill(bulb);
      c.fillStyle = "#f0d8a0";
      c.beginPath();
      c.ellipse(922, 335, 1.95, 0.72, 0.41, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
    if (keeps.lit) {
      c.globalCompositeOperation = "screen";
      c.drawImage(corona, 781, 248);
    }
    c.restore();
  };
})();
const woodSound = /* @__PURE__ */ (() => {
  const bank = /* @__PURE__ */ new Map();
  let ctx = null;
  function build(type) {
    const F = 24e3, turn2 = Math.PI * 2, dur = type === "push" ? 0.72 : type === "stop" ? 0.36 : 0.23;
    const n = Math.ceil(F * dur), buf = ctx.createBuffer(1, n, F), a = buf.getChannelData(0);
    let state = 8907;
    const rnd2 = () => {
      state = Math.imul(state, 1664525) + 1013904223 | 0;
      return state / 2147483648;
    };
    function strike(time, hz, amp, life) {
      const start = Math.round(time * F), inc = turn2 * hz / F, k = Math.exp(-1 / (life * F));
      let p2 = 0;
      for (let i = start; i < n; i++) {
        a[i] += Math.sin(p2) * amp * Math.min(1, (i - start) / 14);
        p2 += inc;
        amp *= k;
      }
    }
    function tap(at2, sec, cut, vol) {
      let k = 0, l2 = 0;
      for (let i = 0; i < sec * F; i++) {
        k += cut * (rnd2() - k);
        l2 += 0.064 * (k - l2);
        a[Math.round(at2 * F) + i] += (k - l2) * vol * Math.sin(Math.PI * i / (sec * F)) * (1 - i / sec / F);
      }
    }
    if (type === "push") {
      let a1 = 0, a2 = 0, v2 = 0, phase2 = 0;
      for (let i = 0; i < n; i++) {
        const f = i / n;
        let w = rnd2();
        a1 += 0.28 * (w - a1);
        a2 += 0.047 * (a1 - a2);
        v2 += 3e-3 * (rnd2() - v2);
        phase2 += turn2 * (103 + f * 43 + 8 * Math.sin(f * 11) + 42 * v2) / F;
        const roughness = 0.63 + 0.13 * Math.sin(f * 48) + 0.19 * Math.cos(f * 22) + v2;
        const envelope = Math.sin(f * Math.PI) ** 0.78;
        a[i] = envelope * roughness * ((a1 - a2) * 0.109 + 0.018 * Math.sin(phase2) + 0.012 * Math.sin(phase2 * 2.04) + 8e-3 * Math.sin(phase2 * 3.3));
      }
      for (let i = 0; i < 14; i++) {
        const t2 = 0.026 + i * 0.045 + 0.012 * rnd2();
        tap(t2, 0.018, 0.45, 0.057);
        strike(t2, 181 + 20 * rnd2(), 0.018, 0.024);
      }
      strike(5e-3, 125, 0.043, 0.055);
    } else if (type === "stop") {
      for (const [t2, amp] of [[0, 0.96], [0.021, 0.5], [0.056, 0.21]]) {
        strike(t2, 117, 0.071 * amp, 0.038);
        strike(t2, 232, 0.039 * amp, 0.043);
        strike(t2, 391, 0.018 * amp, 0.021);
        tap(t2, 0.021, 0.32, 0.17 * amp);
      }
    } else {
      for (const [t2, amp] of [[1e-3, 0.47], [0.043, 1], [0.053, 0.37]]) {
        tap(t2, 0.016, 0.72, 0.23 * amp);
        strike(t2, 398, 0.048 * amp, 0.012);
        strike(t2, 1126, 0.041 * amp, 8e-3);
        strike(t2, 2361, 0.019 * amp, 9e-3);
      }
      strike(0.044, 1306, 0.012, 0.037);
    }
    for (let i = n - 240; i < n; i++) a[i] *= (n - i) / 240;
    return buf;
  }
  return function woodSound2(type) {
    var _a, _b;
    if (muted || document.hidden || !["push", "stop", "lamp"].includes(type)) return;
    const next = (_b = (_a = window.Foley) == null ? void 0 : _a.context) == null ? void 0 : _b.call(_a);
    if (!next || next.state === "closed") return;
    if (ctx !== next) {
      ctx = next;
      bank.clear();
    }
    if (!bank.has(type)) bank.set(type, build(type));
    const src = ctx.createBufferSource();
    src.buffer = bank.get(type);
    src.playbackRate.value = 0.965 + Math.random() * 0.067;
    src.connect(Foley.output());
    src.onended = () => src.disconnect();
    src.start();
  };
})();
;
let riverStart = 0, railTime = -20, frame = 0, titleTime = 0;
function carPaint() {
  let b = canvas(364, 64), old = c;
  c = b.getContext("2d");
  c.lineJoin = "round";
  p(ver(1, 62, "#fffeeb", "#e5dbc3", "#d7ccad", "#a09382"), "M3 52L5 12Q6 4 16 4H343Q358 6 359 22L361 55H3Z");
  rect("#4c6166", 5, 16, 354, 23);
  rect("#506264", 3, 56, 357, 6);
  rect("#455158", 39, 60, 48, 4);
  rect("#455158", 288, 60, 43, 4);
  rect("#a94a32", 4, 43, 355, 6);
  rect("#e79e5f", 4, 49, 355, 1);
  rect("#8a8879", 23, 2, 85, 3);
  rect("#96958b", 237, 0, 91, 4);
  for (let j = 0; j < 10; j++) {
    let x = 11 + 35 * j;
    rect("#405562", x - 1, 17, 33, 21);
    rect(hor(x, x + 31, "#5d8c90", "#a9caca", "#649696"), x, 18, 30, 18);
    p("#cde8d952", "M" + x + " 33l12 -15h6l-14 15Z");
    let a = x + 12 + j % 4 * 3;
    e("#3c5459", a, 29, 3, 4);
    e("#46555b", a, 36, 6, 3);
    if (j % 3 === 0) {
      rect("#efdcb5", x - 2, 12, 34, 42);
      rect("#586367", x, 17, 30, 21);
      rect("#83abb0", x + 1, 18, 28, 17);
      rect("#a1503a", x - 2, 43, 34, 6);
      rect("#958e80", x + 14, 12, 1.8, 43);
    }
  }
  rect("#fff9ca", 11, 6, 332, 2);
  rect("#333e4c", 0, 17, 4, 38);
  c = old;
  return b;
}
const express = carPaint();
function railway(x, bottom, s, n = 6) {
  S();
  tr(x, bottom);
  scale(s);
  c.globalAlpha = 0.94;
  for (let i = 0; i < n; i++) {
    c.drawImage(express, 364 * i, -64);
  }
  glow(364 * n - 4, -20, 50, "#ffeeac", 0.6);
  R();
}
const flecks = Array.from({ length: 266 }, () => [rnd(10, 1600), rnd(510, 705), rnd(1, 8), rnd(0, 6)]);
function riverView(cover) {
  let a = cover ? t - titleTime : t - riverStart, bg = $(cover ? "bg-front" : "bg-river") || $("bg-river");
  S();
  c.drawImage(bg, 0, 0, W, H);
  let sx = cover ? 589 : 0;
  S();
  c.clip(new Path2D(cover ? "M615 283H1602V418H593L584 391L596 365Z" : "M0 280H1602V418H0Z"));
  let x = cover ? 1770 - a % 17 * 159 : 1650 - a % 19 * 169;
  railway(x, cover ? 385 : 386, 0.29);
  for (let i = 0; i < 51; i++) {
    let u = x + i * 1553 % 640;
    if (u > sx) rect("#ffffdf40", u, cover ? 363 : 368, 1.6, 13);
  }
  R();
  for (let [x2, y, w, a2] of flecks) if (x2 > sx) {
    c.globalAlpha = (1 + sin(t * (1.6 + w * 0.38) + a2)) * 0.36;
    e("#fffde1", x2 + 3 * sin(t * 0.8 + a2), y + 2 * cos(t + a2), w, w * 0.16, -0.088);
  }
  c.globalAlpha = 1;
  let move = (a * 37 + 690) % 1950;
  for (let j = 0; j < 5; j++) {
    let u = move - 39 * j, v2 = 82 + 25 * sin(j + t * 0.35) + 6 * j + 18 * cos(j * 8 + 0.6);
    if (u < sx || u > 1610) continue;
    S();
    tr(u, v2);
    scale(0.63 + 0.14 * cos(j));
    let yy = -5 + 7 * sin(t * 4.9 + j * 4);
    l("#2f535d", 2.1, "M-15 " + yy + "Q-3 " + (yy - 4) + " 0 0 Q6 " + (yy - 4) + " 16 " + yy);
    R();
  }
  if (!cover) {
    let amount = cl((a - 1) / 7);
    rect(ver(0, H, "#ed935c47", "#ffeeac19", "#71404a68"), 0, 0, W, H);
    glow(289, 141, 280, "#ffd098", 0.1 + amount * 0.07);
  }
  R();
}
function counterView() {
  depth(1, () => {
    c.drawImage($("bg-kitchen"), 0, 0, W, H);
    let f = (t - railTime) / 5.9;
    if (f >= 0 && f < 1) {
      S();
      c.clip(new Path2D("M368 330H692V424H368Z M714 330H1312V425H1033Q1022 393 955 391Q900 391 879 425H714Z M1351 330H1391V425H1351Z"));
      railway(346 - 2580 + f * 3670, 423, 1.18);
      rect("#ffd36f30", 352, 336, 1050, 84);
      for (let j = 0; j < 46; j++) rect("#24282540", 366 + 23 * j, 407, 1.6, 18);
      R();
    }
    S();
    tr(42, -7);
    phone();
    R();
    woman();
    droplets();
    extra();
  });
}
function apartment() {
  depth(1, () => {
    var _a;
    c.drawImage($("bg-empty"), 0, 0, W, H);
    windowsOutside();
    if (outcome) rect(ver(0, 800, "#d970241e", "#ff954124", "#83203031"), 0, 0, W, H);
    afternoon();
    roomFootShadows();
    livingLight();
    pendant(pend.theta);
    paintDiscoveries();
    stationaryProps();
    if (orange.away) uncoveredTape();
    else drawCat(345, 528, t, pet < 0 ? -1 : t - pet);
    if ((_a = keeps.exItems) == null ? void 0 : _a.pc) {
      S();
      tr(735, 444);
      rect("#163956", -31, -33, 62, 65);
      e("#ffd886", 0, -4, 22, 22);
      p("#28607a", "M-18 -5Q-8 -18 9 -7L17 -12L15 -4L17 4L8 -1Q-6 11 -18 -5");
      e("#e7edcd", -11, -7, 1.8);
      for (let j = 0; j < 3; j++) l("#f8dba3", 1.2, "M-31 " + (18 + j * 4) + "q13 -6 31 -2t31 -1");
      R();
      glow(739, 453, 97, "#f4e6ca", 0.1);
    }
    drawCold();
    wheelChair(deskSeat.x, deskSeat.v);
    stationaryProps(true);
    S();
    tr(0, actorFloor - 661);
    fineGirl();
    R();
    orange.paint();
  });
  drawNearLeaves();
  if (phase === "intro" && !viewing && !(moving == null ? void 0 : moving.held)) drawSpots();
  chairIndicator();
  heldProps();
}
function render() {
  c = v;
  c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.imageSmoothingEnabled = true;
  if (phase === "title" || phase === "end" || phase === "coda") riverView(phase === "title");
  else if (room) apartment();
  else counterView();
  if (viewing === "window") panRender();
}
;
function exhibit(id) {
  const el = $("artifact"), s = keeps.exItems || (keeps.exItems = { pc: 0, photos: 0, calendar: 0, book: 0, poster: 0, pencil: 0, dish: 0, back: 0, list: 0, mx: 0, my: 0 });
  const red2 = "#b4402b", ink2 = "#38302a", blue = "#194765", sky = "#7ba99f", milk = "#fff1ce", gray = "#8a6a54", paper = "#f3e4c2";
  const I = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const G = (x, y, html, r = 0, sz = 1, attrs = "") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sz})" ${attrs}>${html}</g>`;
  const P = (d, fill = "none", stroke = "none", w = 1, a = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${a}/>`;
  const R2 = (x, y, w, h, f, r = 0, k = "none", t2 = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${k}" stroke-width="${t2}"/>`;
  const C = (x, y, r, f, k = "none", w = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${k}" stroke-width="${w}"/>`;
  const F = { s: '"Songti SC","STSong","SimSun",serif', h: '"Kaiti SC","STKaiti","KaiTi","FangSong",serif', m: '"Courier New",monospace', a: '"PingFang SC","Microsoft Yahei",sans-serif' };
  const T = (x, y, msg, size = 24, f = ink2, type = "s", weight = 500, anchor = "start", spacing = 1) => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family='${F[type]}' text-anchor="${anchor}" font-weight="${weight}" letter-spacing="${spacing}">${msg}</text>`;
  const mid = (x, y, msg, size, f, type, w, space) => T(x, y, msg, size, f, type, w, "middle", space);
  const L = (x, y, w, f = ink2, t2 = 1) => R2(x, y, w, t2, f);
  const clip = (x, y, w, h, n) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" style="width:${w}px;height:${h}px" viewBox="${(n % 2 ? 630 : 2) + (623 - 623 * Math.min(1, w / h)) / 2} ${(n > 1 ? 630 : 2) + (623 - 623 * Math.min(1, h / w)) / 2} ${623 * Math.min(1, w / h)} ${623 * Math.min(1, h / w)}" overflow="hidden"><use href="#exAtlas"/></svg>`;
  if (!exhibit.stock) {
    let cr = document.createElement("canvas"), g = cr.getContext("2d"), a = cr.width = cr.height = 224, px = g.createImageData(a, a), u = 3943;
    for (let i = 0; i < px.data.length; i += 4) {
      u = Math.imul(u, 1664525) + 1013904223 >>> 0;
      px.data[i] = px.data[i + 1] = px.data[i + 2] = u % 173;
      px.data[i + 3] = Math.floor(u / 4294967296 * 51);
    }
    g.putImageData(px, 0, 0);
    exhibit.stock = cr.toDataURL();
  }
  const grain = (x, y, w, h) => R2(x, y, w, h, "url(#exPaper)");
  const sh = (z) => `<g class="exShadow">${z}</g>`;
  const sheet = (x, y, w, h, f = paper) => R2(x + 3, y + 4, w, h, "#86735f") + R2(x, y, w, h, f) + R2(x, y, w, h, "url(#exAge)");
  const tape = (x, y, a) => G(x, y, P("M-84 -21H84l-5 9 6 6-6 8 6 8-6 5 3 7H-84l5-6-6-7 5-9-4-7 5-6Z", "#e2ca8eac") + I(11, (i) => P(`M${i * 14 - 78} -19l4 39`, "none", "#f9e7bf44", 4)), a);
  const stamp = (x, y, t2, f = red2) => G(x, y, R2(-64, -25, 128, 50, "none", 5, f, 3) + R2(-59, -20, 118, 40, "none", 3, f) + mid(0, 8, t2, 22, f, "s", 800), -9, 1, 'opacity=".84"');
  function fish(x, y, sz = 1, a = 0, step = 3, col = blue) {
    const wash = step > 1 ? col : "none", line2 = step ? col : "#6a8c96";
    let v2 = P("M-158 1Q-117-53-42-41Q-7-73 80-94Q35-63 22-34L55-20Q136-86 216-48Q166-34 133-3Q202 26 204 75Q125 77 57 13L22 28Q49 69 58 91Q-12 71-33 40Q-112 48-158 1Z", step > 1 ? "#6999a2" : "none", line2, 3);
    v2 += P("M-158 1Q-103-58 12-31L65-10Q125-65 194-53Q127-47 80-6Q170 24 190 61Q102 25 61 7Q-15 54-97 29Q-82 16-85-11Q-95 22-111 24Q-144 16-158 1Z", wash, line2, 2);
    v2 += P("M-62 -32Q-33 -62 49 -81Q6 -54-2 -30ZM-48 29Q-31 71 28 75L-6 26Z", wash, line2, 2);
    v2 += C(-123, -3, 10, step > 1 ? milk : "none", line2, 2) + C(-124, -3, 5, line2) + P("M-151 6l13 1M-98 -24Q-77 -11-101 23", "none", step > 1 ? milk : line2, 3);
    if (step) v2 += I(5, (i) => I(i > 2 ? 2 : 3, (j) => P(`M${-77 + i * 23} ${-27 + j * 18 + i * 1.2}q17 8 0 16q11-7 0-16`, step > 1 ? "#d4dab4" : line2, step > 1 ? "#86adb0" : line2, 2, 'class="exScale" pathLength="1"')));
    v2 += I(5, (i) => P(`M67 -4Q120 ${-46 + i * 22} ${158 + i * 5} ${-45 + i * 23}`, "none", step > 1 ? "#d5d29d" : line2, 1.5));
    if (step === 3) v2 += I(3, (i) => `<circle class="exBubble" cx="${-183 - i % 2 * 17}" cy="${-15 - i * 34}" r="${6 + i * 2}" fill="none" stroke="${line2}" stroke-width="3" pathLength="1"/>`);
    return G(x, y, v2, a, sz);
  }
  const labels = { pc: ["换一稿", "换回初稿"], photos: ["翻面", "翻回正面"], calendar: ["翻到明天", "翻回今天"], book: ["抽出票根", "夹回书里"], poster: ["沿江骑一圈", "收起路线"], pencil: ["添鱼鳞", "上蓝色", "点气泡", "换张纸"], fridge: ["移开冰箱贴", "把冰箱贴移回去"], dish: ["看盘底", "翻回正面"] };
  const clickable = (k, h, l2 = "") => `<g data-ex="${k}" class="exActive" role="button" aria-label="${l2 || k}">${h}</g>`;
  const action2 = (k, label2) => `<button type="button" data-ex="${k}"><span aria-hidden="true">${k === "next" ? "›" : k === "prev" ? "‹" : k === "main" && id === "pencil" ? "＋" : "↶"}</span>${label2}</button>`;
  const appt = outcome === "chen" ? "和陈屿吃饭" : outcome === "fang" ? "和方原看电影" : "";
  const cache = /* @__PURE__ */ new Map();
  function node(key) {
    if (!cache.has(key)) cache.set(key, el.querySelector("#ex_" + key));
    return cache.get(key);
  }
  const part = (key, z, a = "") => `<g id="ex_${key}" ${a}>${z}</g>`;
  const set = (key, k, v2) => node(key).setAttribute(k, v2);
  const move = (key, x, y, r = 0, z = 1, sy = z) => set(key, "transform", `translate(${x} ${y}) rotate(${r}) scale(${z} ${sy})`);
  const opacity = (key, v2) => set(key, "opacity", v2);
  function visible(k, v2) {
    let a = node(k).style, b = v2 ? "" : "none";
    if (a.display !== b) a.display = b;
  }
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease2(x, a = 0, b = 1) {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  const lerp = (a, b, q) => a + (b - a) * q, arc = (x) => Math.sin(x * Math.PI);
  function top(k) {
    let q = node(k);
    if (q.parentNode.lastElementChild !== q) q.parentNode.appendChild(q);
  }
  function bottom(k) {
    let q = node(k);
    if (q.parentNode.firstElementChild !== q) q.parentNode.prepend(q);
  }
  function drawLine(path, v2) {
    path.style.strokeDasharray = "1";
    path.style.strokeDashoffset = 1 - clamp(v2);
    path.style.visibility = v2 > 0 ? "visible" : "hidden";
  }
  let pose = () => {
  }, interruption = null, art = "", extra2 = "", duration = 640;
  const caption = () => ({ pc: s.pc ? "二稿" : "初稿", photos: `${s.photos + 1}   /   3`, dish: s.dish ? "跟家里的一样。" : "边上磕了一小块。", book: s.book && outcome === "fang" ? "记在票样上。" : "", fridge: "买了就划掉。" })[id] || "";
  const label = () => id === "book" ? s.book ? "夹回书里" : "抽出票样" : labels[id][id === "photos" ? s.back : id === "fridge" ? s.mx || s.my ? 1 : 0 : s[id]];
  if (id === "pc") {
    let proof2 = function(v2) {
      let z = sheet(-221, -311, 442, 622, "#fffaeb");
      for (let [x, dir] of [[-202, -1], [202, 1]]) for (let [y, d] of [[-291, -1], [291, 1]]) z += P(`M${x} ${y + d * 4}v${d * 12}M${x + 4 * dir} ${y}h${dir * 12}`, "none", ink2);
      z += I(5, (i) => R2(-173 + i * 17, -306, 15, 9, [blue, "#ce5541", "#eeb441", ink2, sky][i])) + T(71, -297, `LX   B5 / 0${v2 + 1}`, 10, ink2, "m");
      if (!v2) {
        z += R2(-202, -291, 404, 582, "#8c3627") + clip(-202, -185, 404, 404, 2);
        z += T(-175, -215, "蓝鱼", 70, milk, "s", 900, "start", 12) + T(48, -245, "江边电影院", 18, milk) + T(48, -216, "星期五放映", 18, milk);
        z += T(-179, 267, "08.08", 38, milk, "m", 600) + T(37, 264, "19:00  大厅", 20, milk, "a");
      } else {
        z += R2(-202, -291, 404, 582, blue) + C(0, -44, 175, "#efbd67") + C(0, -44, 163, milk) + fish(0, -40, 0.83, -12);
        z += I(15, (i) => P(`M-202 ${85 + i * 9}q101 -63 202 -15t202 -12`, "none", i % 3 ? "#639ea5" : milk, 3));
        z += R2(-202, 144, 404, 147, blue) + mid(0, -243, "江 边 电 影 院   ·   星 期 五 放 映", 17, milk) + mid(0, 204, "蓝鱼", 76, milk, "s", 900, 19) + mid(0, 262, "08.08  /  19:00  大厅", 21, milk, "a", 500);
      }
      return z + grain(-221, -311, 442, 622);
    };
    var proof = proof2;
    let proofs = I(2, (i) => {
      let note2 = R2(-100, -69, 200, 138, "#f7d991") + T(-77, -13, i ? "就这张。" : "鱼再大点。", 24, ink2, "h") + T(23, 36, "林夏", 21, blue, "h") + grain(-100, -69, 200, 138) + tape(-14, -71, -4);
      return part("proof" + i, sh(proof2(i) + G(i ? 235 : -235, -109, note2, i ? 8 : -9)));
    });
    art = G(800, 354, proofs);
    duration = 770;
    pose = (u, a, b) => {
      let d = a.pc === b.pc ? 0 : arc(u) ** 2;
      for (let i = 0; i < 2; i++) {
        let q = lerp(+(a.pc === i), +(b.pc === i), ease2(u)), side = i ? -1 : 1;
        move("proof" + i, side * (199 - 59 * q + d * 177), 7 - q * 12 - d * (i ? 14 : 4), side * (8 - q * 4 + d * 4), 0.91 + 0.09 * q);
      }
      top("proof" + (u < 0.5 ? a.pc : b.pc));
    };
  }
  if (id === "photos") {
    let print2 = function(i, b) {
      let z = sheet(-266, -293, 532, 586, b ? "#f5e9cc" : "#fff9e8");
      if (b) {
        z += I(4, (j) => L(-195, -58 + j * 54, 390, "#ab8e6e", 1)) + T(-178, -76, note2[i], 31, blue, "h");
        z += T(-181, 41, date[i], 27, blue, "h") + stamp(106, 157, "江北彩扩") + T(-213, 254, "K   4R     35 mm  /  0" + (i + 1) + "   N N N  +1", 16, gray, "m");
        z += I(32, (j) => R2(45 + j * 5, 225, j % 3 + 1, 33, gray));
      } else z += clip(-244, -270, 488, 488, index[i]) + T(-224, 264, ["午睡", "北岸", "瓷窑"][i], 26, ink2, "h") + T(132, 264, date[i], 23, gray, "m");
      return z + grain(-266, -293, 532, 586);
    };
    var print = print2;
    let index = [1, 0, 3], note2 = ["一放这盘，它就睡。", "补过胎了，能骑。", "左边那只画反了。"], date = ["06.26", "07.13", "06.21"];
    const gloss = P("M-215-267H-89L205 220H74Z", "#fff2ca");
    art = G(800, 354, I(3, (i) => part(
      "print" + i,
      part("photo" + i, sh(part("front" + i, print2(i, 0)) + part("back" + i, print2(i, 1)) + part("tape" + i, tape(-8, -291, 2)) + part("glare" + i, gloss))) + part("rim" + i, R2(-2, -293, 4, 586, "#d9b582"))
    )));
    extra2 = action2("prev", "上一张") + action2("next", "下一张");
    duration = 690;
    pose = (u, a, b, k) => {
      let change = a.photos !== b.photos, w = ease2(u), dir = k === "prev" ? -1 : 1;
      const slot = (i, n) => (i - n + 4) % 3 - 1;
      if (change) bottom("print" + (a.photos - dir + 3) % 3);
      top("print" + (u < 0.51 ? a.photos : b.photos));
      for (let i = 0; i < 3; i++) {
        let from = slot(i, a.photos), to = slot(i, b.photos), across = from * to === -1;
        let q = lerp(from, to, w), d = change ? arc(w) : 0, focus = lerp(1 - Math.abs(from), 1 - Math.abs(to), w);
        let x = 248 * q + (across ? 0 : 208 * d * (from || to)), y = 10 * focus - 10 + (across ? 55 : -18) * d;
        move("print" + i, x, y, q * 12 - 3 * focus + dir * d * 3, 0.75 + 0.25 * focus - 0.09 * (across ? d : 0));
        let rev = lerp(+(from === 0 && a.back), +(to === 0 && b.back), change ? ease2(u, 0.04, 0.69) : w);
        let tilt2 = Math.cos(Math.PI * rev), edge2 = arc(rev);
        move("photo" + i, 0, 0, edge2 * 4, Math.max(4e-3, Math.abs(tilt2)), 1 + edge2 * 0.052);
        move("rim" + i, -262 * Math.abs(tilt2), 0, edge2 * 4, 1, 1 + edge2 * 0.052);
        opacity("rim" + i, edge2);
        opacity("glare" + i, edge2 * 0.19);
        opacity("tape" + i, focus);
        visible("front" + i, tilt2 >= 0);
        visible("back" + i, tilt2 < 0);
      }
    };
  }
  if (id === "calendar") {
    let leaf2 = function(n) {
      let dates = I(7, (i) => G(-203 + i * 68, 151, mid(0, 0, "一二三四五六日"[i], 19, i > 4 ? red2 : gray, "a") + mid(0, 51, 4 + i, 29, i === 3 + n ? red2 : ink2, "m", 700) + (i === 3 + n ? C(0, 42, 25, "none", red2, 2) : "")));
      let cal = sheet(-260, -286, 520, 598, "#d4c6aa") + I(5, (i) => sheet(-259, -286 - i, 518, 592 - i * 2, milk)) + R2(-259, -289, 518, 107, red2);
      cal += mid(0, -224, "八 月", 45, milk, "s", 800, 10) + T(-222, -227, "2025", 26, milk, "m", 800) + T(159, -227, "08", 30, milk, "m", 800);
      cal += mid(0, 36, n ? "08" : "07", 251, red2, "s", 800, 3) + mid(0, 101, n ? "星期五" : "星期四", 36, ink2, "s", 800, 8) + L(-226, 122, 452, red2, 2) + dates + L(-226, 238, 452, red2);
      cal += mid(0, 277, n ? "江边电影院　《蓝鱼》　19:00" : "北岸区电影放映站", 24, red2, "s", 700) + grain(-259, -290, 518, 590);
      return cal;
    }, note2 = function(n) {
      let memo = sheet(-117, -98, 234, 196, "#fae3a6") + I(3, (i) => L(-91, -14 + i * 46, 182, "#a583576b")) + T(-90, -27, n ? "休息" : "明天休息", 28, blue, "h") + T(-90, 21, n ? appt || "买猫砂" : "换灯泡", 27, blue, "h") + tape(1, -90, 2) + grain(-117, -98, 234, 196);
      return memo;
    };
    var leaf = leaf2, note = note2;
    let rings = [-153, 153].map((a) => G(a, -269, C(0, 0, 13, "#291b1b") + P("M0 0q-18-64 5-54Q18-52 16-21", "none", "#312519", 11) + P("M-2-4q-17-60 6-50", "none", "#d9c88c", 4))).join("");
    const masks = `<defs><clipPath id="ex_flat"><path id="ex_stay"/></clipPath><clipPath id="ex_lift"><path id="ex_peel"/></clipPath></defs>`;
    let face = part("cal0", leaf2(0), 'clip-path="url(#ex_flat)"');
    let back = part("calUp", R2(-259, -289, 518, 588, milk) + G(0, 0, leaf2(0), 0, 1, 'opacity=".11"') + grain(-259, -289, 518, 588), 'clip-path="url(#ex_lift)"');
    art = G(764, 352, masks + sh(leaf2(1) + face + part("shade", P("M-259 0h518v17h-518Z", "#6d381b35") + R2(-259, 0, 518, 8, "#67462528")) + back + `<path id="ex_crease" fill="none" stroke="#d2aa7b" stroke-width="3"/>` + rings) + part("memo", sh(part("memo0", note2(0)) + part("memo1", note2(1)))), -3);
    duration = 825;
    pose = (u, a, b) => {
      const q = lerp(a.calendar, b.calendar, ease2(u)), h = arc(q), m = -0.16 * h, y = 300 - 591 * q, k = 0.63 * h;
      const l2 = y - 259 * m, r = y + 259 * m;
      set("stay", "d", `M-259 -290H259V${r}L-259 ${l2}Z`);
      set("peel", "d", `M-259 300H259V${r}L-259 ${l2}Z`);
      set("calUp", "transform", `matrix(1 ${m * (1 + k)} 0 ${-Math.max(1e-3, k)} 0 ${y * (1 + k)})`);
      visible("calUp", q > 0 && q < 1);
      set("crease", "d", `M-259 ${l2}L259 ${r}`);
      opacity("crease", h);
      opacity("shade", h);
      set("shade", "transform", `matrix(1 ${m} 0 1 0 ${y})`);
      move("memo", 337 + 79 * h, -68 - 14 * h, 8 - 12 * h, 1, Math.max(1e-3, Math.abs(Math.cos(Math.PI * q))));
      visible("memo0", q < 0.5);
      visible("memo1", q >= 0.5);
    };
  }
  if (id === "book") {
    let ticket2 = function(row) {
      let tk2 = sheet(-225, -92, 450, 184, "#f5cc98") + R2(-225, -92, 450, 48, red2) + T(-204, -59, "江 边 电 影 院", 23, milk, "s", 700) + T(110, -60, "NO. 067" + row, 16, milk, "m", 600);
      tk2 += T(-205, 8, "蓝鱼", 42, red2, "s", 900) + T(-83, 2, "8 月 8 日   19:00", 22, ink2, "a") + L(-207, 26, 302, red2) + T(-205, 64, row ? "大厅    6 排 " + row + " 座" : "周五放映    工作证", 21, ink2, "s", 700);
      tk2 += P("M115 -92V92", "none", gray, 2, 'stroke-dasharray="6 5"') + I(15, (i) => R2(141 + i * 4, -19, 1 + i % 3, 62, ink2)) + mid(171, 72, row ? "副券" : "样张", 18, red2);
      return tk2 + grain(-225, -92, 450, 184);
    };
    var ticket = ticket2;
    const leaf2 = (a, l2, j) => G(0, 0, P(`M0 0Q${-l2 * 0.29} ${-l2 * 0.5} -4 ${-l2}Q${l2 * 0.31} ${-l2 * 0.48} 0 0`, j % 2 ? "#a0893c" : "#878835", "#78632d", 1.6) + P(`M0 0l-4 -${l2}`, "none", "#bb9a50", 2), a);
    let stalk = P("M4 83Q-12 -8 16 -159", "none", "#806337", 4);
    for (let i = 0; i < 6; i++) stalk += G(1 + Math.max(0, i - 2) * 3, 36 - i * 34, leaf2(44, 142 - i * 9, i) + leaf2(-47, 151 - i * 10, i + 1));
    stalk += G(14, -144, leaf2(-9, 92, 2)) + tape(0, 59, -8);
    let book = R2(-452, -281, 904, 562, "#423d29", 12, "#162c28", 4);
    for (let i = 0; i < 5; i++) book += sheet(-443 + i, -269 - i * 1.5, 886 - i * 2, 546 - i * 2, "#e7d8ae");
    book += sheet(-430, -277, 860, 538) + R2(-87, -277, 173, 538, "url(#exGutter)");
    book += T(-386, -222, "北岸植物志", 23, ink2, "s", 800) + T(-143, -222, "附图  12", 18, ink2) + L(-386, -206, 330, gray) + L(56, -206, 330, gray) + T(59, -222, "卷一　木本", 21, ink2, "s", 700);
    book += G(-215, 81, stalk, -15) + mid(-212, 227, "北岸公园　六月份", 19, gray) + mid(196, 227, "107", 19, gray, "m");
    book += G(220, -28, R2(-152, -140, 304, 322, "#eee0b8", 2, gray) + mid(0, -92, "北岸区图书馆", 25, blue, "s", 700) + mid(0, -51, "还 书 期 限", 18, blue) + I(5, (i) => L(-137, -34 + i * 42, 274, gray)) + R2(0, -34, 1, 168, gray) + T(-125, -4, "05.12", 23, blue, "m") + T(-125, 39, "06.29", 23, blue, "m") + T(-125, 81, "08.15", 23, red2, "m") + stamp(66, 88, "已续借"));
    book += grain(-430, -277, 860, 538);
    let has = outcome === "fang";
    const tk = ticket2(0) + (has ? G(108, 89, sh(sheet(-134, -36, 268, 72, "#fff090") + mid(0, 8, "六排  1、2   靠过道", 21, blue, "h", 600) + tape(-77, -38, 6)), 4) : "");
    const pocket = P("M62 25H322V79Q294 96 322 119V236H62Z", "#bd9061", "#93663c", 2) + P("M61 22H318V76Q290 93 318 116V232H61Z", "#d7b67c") + P("M309 30H71V222H308", "none", "#8e693b", 2, 'stroke-dasharray="5 6"') + grain(76, 30, 210, 189) + fish(182, 129, 0.34, -7, 1, "#9c6737");
    art = G(800, 361, sh(book) + part("slot", part("stub", sh(tk)) + part("pocket", `<g transform="translate(0,50) scale(1 .77)">${pocket}</g>`)), -2);
    duration = 865;
    pose = (u, a, b) => {
      const q = lerp(a.book, b.book, u), pull = ease2(q, 0, 0.4), lift = ease2(q, 0.4, 1), away = arc(q);
      move("stub", 330 + 198 * pull - 462 * lift, 140 - 46 * pull - 77 * lift - 32 * away, -7 + 5 * pull + 4 * lift + 6 * arc(lift), 0.74 + 0.58 * lift);
      move("pocket", 0, 0, 0, 1 + 0.013 * arc(pull), 1);
      if (q < 0.4) top("pocket");
      else top("stub");
    };
  }
  if (id === "poster") {
    let z = sheet(-492, -281, 984, 562, "#f5e8c1");
    z += R2(-472, -261, 944, 85, blue) + T(-442, -201, "北岸骑行图", 46, milk, "s", 800, "start", 10) + T(198, -210, "北岸 — 南岸　往返", 21, milk, "s", 700);
    z += I(13, (i) => P(`M${-420 + i * 67} -170l-45 420`, "none", "#d9c6a2", 3)) + I(7, (i) => P(`M-468 ${-134 + i * 56}l936 -19`, "none", "#d9c6a2", 3));
    let bend = "M-472 45Q-225 5 13 -34T472 15V125Q227 26 13 77T-472 150Z";
    z += P(bend, "#79b4b5", blue, 2) + I(13, (i) => P(`M${-423 + i * 65} ${79 - 57 * Math.sin(0.215 * i)}q13 -5 24 0t25 0`, "none", "#bfddd1", 2));
    z += I(20, (i) => G(i < 10 ? -395 + i * 28 : 65 + (i - 10) * 31, i < 10 ? -35 - i * 4 : 181 + 13 * Math.sin(i), P("M0 0V17", "none", gray, 3) + C(0, -6, i % 2 ? 11 : 9, i % 3 ? "#78925a" : "#bc9c3f")));
    for (let x of [-294, 288]) {
      let y = x > 0 ? 20 : 91;
      z += G(x, y, R2(-13, -86, 26, 172, "#dfc493", 3, ink2, 2) + P("M0 -86V86", "none", milk, 3, 'stroke-dasharray="9 5"') + I(4, (i) => R2(-19, -70 + i * 43, 38, 7, gray)), 14);
    }
    let trail = "M-264 -103L-148 -129L120 -135L307 -88L255 119L106 115L-109 162L-337 213L-264 -103Z";
    z += P(trail, "none", "#bf715d", 3, 'stroke-dasharray="9 9"');
    z += mid(-201, -82, "家", 22, blue, "h", 700) + T(138, -100, "江边电影院", 24, blue, "s", 800) + T(-181, 206, "南岸菜场", 25, blue, "s", 800) + mid(34, 35, "过　江　线", 25, blue, "s", 700);
    z += I(2, (i) => C(i ? 307 : -264, i ? -88 : -103, 9, red2, milk, 4)) + L(-472, 225, 944, gray) + T(-457, 253, "北岸区自行车队", 17, gray) + T(305, 255, "08    夏季版", 18, gray);
    z += I(3, (i) => R2(-255 + i * 249, -281, 21, 562, "url(#exFold)")) + grain(-492, -281, 984, 562);
    let cycle = C(-36, 0, 22, milk, blue, 5) + C(36, 0, 22, milk, blue, 5) + P("M-36 0L-14-29L-4 0H-36M-14-29H23L-4 0M36 0L19-42H33M-14-29L-20-37H-31", "none", red2, 5);
    z += P(trail, "none", red2, 5, 'id="ex_route" pathLength="1"') + part("cycle", G(0, -12, cycle, 0, 0.7));
    art = G(800, 355, sh(z + tape(-416, -267, -24) + tape(406, -271, 23)), -3);
    duration = 4200;
    let travel = s.poster || 0;
    pose = (u, a, b, k) => {
      var _a, _b;
      if (!u) travel = (_a = a.distance) != null ? _a : a.poster;
      let point = node("route");
      let q = lerp((_b = a.distance) != null ? _b : a.poster, b.poster, b.poster ? u * 0.6 + ease2(u) * 0.4 : ease2(u));
      travel = q;
      let d = point.getTotalLength(), p2 = point.getPointAtLength(q * d);
      drawLine(point, q);
      move("cycle", p2.x, p2.y - Math.abs(Math.sin(34 * Math.PI * q)) * 1.9, Math.sin(q * 42 * Math.PI) * 2);
    };
    interruption = () => travel;
  }
  if (id === "pencil") {
    let pad = sheet(-408, -272, 816, 544, "#dfc092") + sheet(-405, -279, 810, 544, "#fff6dc");
    pad += I(18, (i) => G(-361 + i * 42, -259, C(0, 0, 6, gray) + P("M0 0q-7-44 2-40t7 20", "none", ink2, 6) + P("M0 0q-7-44 3-40", "none", "#c9b497", 2)));
    pad += T(-351, -168, "蓝鱼　／　草图", 23, blue, "h") + T(251, -168, "07.31", 21, gray, "m") + L(-352, -156, 700, "#ad9a765e");
    pad += I(4, (i) => P(`M-326 ${-90 + 64 * i}h660`, "none", "#7493a141", 2)) + T(179, 219, "林夏", 27, blue, "h") + grain(-405, -279, 810, 544);
    const mask = '<defs><clipPath id="ex_paint"><path id="ex_sweep"/></clipPath><clipPath id="ex_page"><path id="ex_clean"/></clipPath></defs>';
    const inked = part("color", fish(-6, 30, 1.54, -7, 3), 'clip-path="url(#ex_paint)"');
    const faces = part("p0", fish(-6, 30, 1.54, -7, 0)) + part("p1", fish(-6, 30, 1.54, -7, 1)) + inked;
    let notes = I(4, (i) => part("word" + i, T(-351, 204, ["往左？", "尾巴再长点。", "靛蓝。", "好啦。"][i], 26, blue, "h")));
    let pen = R2(41, -13, 337, 26, blue) + R2(41, -13, 327, 7, "#537898") + R2(41, 6, 327, 7, "#102e45") + P("M0 0L42-13V13Z", "#e5bd84") + P("M0 0L15-5V5Z", blue) + R2(355, -13, 5, 26, "#d2a55d") + T(154, 5, "美 术 铅 笔   2 B", 13, milk);
    art = G(800, 354, mask + sh(pad) + part("fig", faces + notes) + part("fresh", R2(-406, -226, 813, 486, "#fff6dc") + I(4, (i) => P(`M-326 ${-90 + 64 * i}h660`, "none", "#7493a141", 2)) + fish(-6, 30, 1.54, -7, 0) + T(-351, 204, "往左？", 26, blue, "h") + T(179, 219, "林夏", 27, blue, "h") + grain(-405, -226, 810, 486), 'clip-path="url(#ex_page)"') + part("roll", R2(-405, 0, 810, 22, "#a3764944") + R2(-405, -21, 810, 40, "#dbb994") + R2(-405, -20, 810, 32, "#fcecc3") + R2(-405, -14, 810, 15, "#fff8df") + grain(-405, -21, 810, 40)) + part("pen", sh(pen)), -3);
    duration = 1300;
    let lines, rings;
    pose = (u, a, b) => {
      lines != null ? lines : lines = Array.from(node("p1").querySelectorAll(".exScale"));
      rings != null ? rings : rings = Array.from(node("color").querySelectorAll(".exBubble"));
      let q = ease2(u, 0.2, 0.82), draw = clamp((u - 0.2) / 0.62), step = b.pencil, now = a.pencil === step;
      let w = now ? 1 : q, v2 = step === 1 ? w : step > 1 || a.pencil === 3 ? 1 : 0;
      let end = step === 2 ? w : step === 3 || a.pencil === 3 ? 1 : 0;
      let tx = 137, ty = 128;
      function inkStroke(segments, fraction) {
        segments.forEach((path, i) => {
          let t2 = fraction * segments.length - i;
          drawLine(path, t2);
          if (t2 > 0 && t2 < 1) {
            let p2 = path.getPointAtLength(path.getTotalLength() * t2);
            tx = -6 + 1.54 * (0.99255 * p2.x + 0.12187 * p2.y);
            ty = 30 + 1.54 * (-0.12187 * p2.x + 0.99255 * p2.y);
          }
        });
      }
      visible("p0", v2 === 0);
      opacity("p1", v2 > 0 ? 1 : 0);
      inkStroke(lines, step === 1 && !now ? draw : v2);
      let x = -271 + 643 * end;
      let wave = Math.sin(draw * 16 * Math.PI);
      set("sweep", "d", `M-401 -215H${x - 15}l22 175 -9 229H-401Z`);
      visible("color", end > 0);
      if (step === 2 && !now) {
        tx = x;
        let width = ease2(x, -250, -80) * (1 - ease2(x, 237, 348));
        ty = 28 + wave * (22 + 65 * width) - 0.13 * x;
      }
      inkStroke(rings, step === 3 ? now ? 1 : draw : a.pencil === 3 ? 1 : 0);
      let take = ease2(u, 0, 0.21) - ease2(u, 0.8, 1);
      if (step === 0 && !now) {
        let height = 260 - ease2(u) * 486;
        set("clean", "d", `M-406 260H407V${height}H-406Z`);
        move("roll", 0, height, 0, 1, Math.max(0.01, arc(u)));
        tx = 337;
        ty = 182;
      }
      visible("roll", step === 0 && !now && u < 1);
      visible("fresh", step === 0 && !now && u < 1);
      if (!step && u === 1) {
        visible("color", false);
        opacity("p1", 0);
        visible("p0", true);
      }
      if (!now && step && (u < 0.2 || u >= 0.82)) {
        if (step === 2) {
          tx = u < 0.2 ? -244 : 309;
          ty = u < 0.2 ? 62 : -31;
        } else if (step === 1) {
          tx = u < 0.2 ? -129 : 19;
          ty = u < 0.2 ? -2 : 19;
        } else {
          tx = u < 0.2 ? -285 : -294;
          ty = u < 0.2 ? 41 : -65;
        }
      }
      move("pen", lerp(137, tx, take), lerp(128, ty, take) - 34 * arc(take), 20 - take * (46 + 0.4 * wave), 1 + 0.04 * arc(take));
      for (let i = 0; i < 4; i++) opacity("word" + i, lerp(+(a.pencil === i), +(step === i), ease2(u, 0.5, 0.85)));
    };
  }
  if (id === "dish") {
    let edge2 = function(rad, ir = 3) {
      return "M" + I(300, (i) => {
        const a = i * Math.PI / 150, r = rad + Math.sin(14 * a) * ir + Math.cos(7 * a);
        return [r * Math.cos(a), r * Math.sin(a)] + " ";
      }) + "Z";
    }, enamel2 = function(n) {
      let z = G(1, 11, P(edge2(302), "#584c52", ink2, 2)) + P(edge2(303), "url(#exClay)", blue, 6) + P(edge2(292), "none", "#f6f2dd", 5);
      if (!n) {
        z += P(edge2(280), "none", "#5c8995", 4) + C(0, 0, 208, "url(#exRim)") + C(0, 0, 191, "url(#exClay)");
        z += I(8, (i) => G(0, 0, P("M-76 -238Q0 -267 76 -238Q0 -255 -76 -238Z", blue) + P("M-20-249q-19-24-34-12q8 14 34 12M18-248q28-29 34-12q-1 12-34 12", blue) + C(0, -252, 7, blue), i * 45));
        z += fish(1, 8, 0.83, -10) + P("M109 -279l6 18 -11 6 8 17 -7 -7 3 15", "none", "#71482a", 4);
        z += P("M-182 118Q-62 266 87 198L44 207Q-81 225-182 118M-212-129Q-186-180-121-204L-152-190Z", "#fffcee");
      } else {
        z += C(0, 0, 181, "url(#exRim)") + C(0, -4, 165, "#e8dcc6", "#c4a078", 9) + C(0, -4, 151, "url(#exClay)", "#b2946a", 4) + C(0, -4, 127, "none", blue, 3);
        z += stamp(0, -17, "北岸瓷厂", blue) + mid(0, 58, "07 - 2", 21, blue, "m", 700) + P("M-103-278l-14 26 11 6 -14 10", "none", gray, 4);
        z += I(43, (i) => C(Math.cos(i * 4.1) * (160 + i * 2), Math.sin(i * 4.1) * (160 + i * 2), 1 + i % 2, "#967b5899"));
      }
      z += P(edge2(300), "url(#exPaper)") + P("M-272-98Q-202-276-29-291Q-183-252-272-98M168 225Q209 192 235 148L208 174Z", "#fffefaad");
      return z;
    };
    var edge = edge2, enamel = enamel2;
    const side = P("M0-303C-16-285-56-253-63-159L-82-148V152L-63 160Q-63 230 0 303Q16 299 14 282V-282Q8-302 0-303", "url(#exRim)", blue, 4) + P("M-63 -158V158M-9 -293V294", "none", gray, 3);
    art = G(800, 361, sh(part("porcelain", part("wall", side) + part("round", part("front", enamel2(0)) + part("back", enamel2(1)) + part("flash", P("M-12-301Q-103-59-138 265L-74 299Q-33-9 44-299Z", "#fffdf3"))))), 5);
    duration = 880;
    pose = (u, a, b) => {
      let q = lerp(a.dish, b.dish, ease2(u)), c2 = Math.cos(q * Math.PI), w = arc(q);
      move("porcelain", 0, -17 * w, 9 * w, 1 + 0.012 * w);
      move("round", 0, 0, 0, Math.max(1e-3, Math.abs(c2)), 1);
      move("wall", 0, 0, 0, Math.max(1e-3, w), 1);
      visible("wall", w > 0.01);
      visible("front", c2 >= 0);
      visible("back", c2 < 0);
      move("flash", 0, 0, 26 * w);
      opacity("flash", 0.2 * w);
    };
  }
  if (id === "fridge") {
    let z = sheet(-238, -237, 476, 521, "#fae6ac") + R2(-239, -237, 477, 60, "#c65b3b") + mid(0, -196, "北 岸 副 食 店", 26, milk, "s", 800);
    z += T(-184, -123, "下班顺路买", 34, blue, "h") + I(5, (i) => L(-199, -96 + i * 75, 398, "#96764e88", 1.5)) + grain(-238, -237, 476, 521);
    let pin = C(1, 6, 88, "#503c32") + C(0, 0, 88, "#2d6075", milk, 5) + C(0, 0, 77, "none", "#e4bf73", 3) + C(0, 0, 66, "#f6d99f") + fish(0, 4, 0.28, -11) + P("M-73-4Q-64-60-8-72Q-52-48-73-4", "#fff7d087");
    let check = I(4, (i) => clickable("list" + i, G(-185, -52 + i * 75, R2(-10, -37, 392, 67, "#ffffff01") + R2(0, -20, 27, 27, "none", 0, blue, 2) + T(59, 5, ["盐", "猫砂", "洗洁精", "橘子　两斤"][i], 30, blue, "h") + P("M-2 -14l13 15 28 -35M53-6L" + [102, 140, 158, 230][i] + "-14", "none", red2, 4, 'id="ex_check' + i + '" pathLength="1"'))));
    let bill = sheet(-103, -206, 206, 412, "#f3ebd6") + mid(0, -148, "北岸菜场", 24, ink2, "s", 700) + L(-79, -125, 158, gray) + I(3, (i) => T(-79, -72 + i * 53, ["鸡蛋", "豆腐", "青菜"][i], 19, ink2) + T(16, -72 + i * 53, ["8.20", "2.00", "3.80"][i], 20, ink2, "m")) + L(-79, 60, 158, gray) + T(-79, 98, "合计   14.00", 19, ink2, "m") + I(35, (i) => R2(i * 4 - 70, 135, 1 + i % 3, 32, gray)) + grain(-103, -206, 206, 412);
    art = G(810, 350, sh(G(236, -17, bill, 13)) + sh(G(-37, -9, z + check, -5)) + G(293, -187, C(0, 6, 41, gray) + C(0, 0, 41, red2, milk, 4) + mid(0, 8, "北", 30, milk, "s", 700)) + G(s.mx - 53, s.my - 186, sh(pin), -10, 1, 'id="exPin" data-ex="pin" class="exActive"'));
    duration = 540;
    pose = (u, a, b, k) => {
      if (k === "drag") return;
      let q = ease2(u, 0, 0.81), near = arc(q), pull = k === "main" || k === "pin" ? near : 0;
      let rebound = k === "release" ? Math.sin(u * 3 * Math.PI) * (1 - u) : Math.sin(clamp((u - 0.69) * 3.23) * Math.PI);
      let x = lerp(a.mx, b.mx, q), y = lerp(a.my, b.my, q);
      let lift = k === "release" ? rebound : pull;
      el.querySelector("#exPin").setAttribute("transform", `translate(${x - 53 + 4 * lift} ${y - 186 - 30 * lift}) rotate(${-10 + 21 * pull - 4 * rebound}) scale(${1 + 0.08 * lift})`);
      for (let i = 0; i < 4; i++) drawLine(node("check" + i), lerp(+!!(a.list & 1 << i), +!!(b.list & 1 << i), ease2(u)));
    };
  }
  if (id !== "fridge") art = clickable("main", art, label());
  const grad2 = (key, cols, rad = false) => `<${rad ? "radialGradient" : "linearGradient"} id="ex${key}" ${rad ? 'cx=".53" cy=".43" r=".62"' : ""}>${cols.map((col, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${col}"/>`).join("")}</${rad ? "radialGradient" : "linearGradient"}>`;
  let defs = grad2("Gutter", ["#25140800", "#4f2c1b18", "#29170a78", "#4935220d", "#25140800"]) + grad2("Age", ["#28140523", "#c3894206", "#fff4c820", "#754f3026"]) + grad2("Fold", ["#43231000", "#43231041", "#fff7d994", "#fff7d900"]) + grad2("Rim", ["#bea88d", "#e2cbaf", "#a69b92", "#f9efdb"]) + grad2("Clay", ["#fef8e4", "#e3dfd4", "#ffefcf", "#b7b0a0"], true);
  let body = `<defs>${defs}<pattern id="exPaper" patternUnits="userSpaceOnUse" width="180" height="180"><image href="${exhibit.stock}" width="180" height="180"/></pattern><image id="exAtlas" width="1254" height="1254"/></defs>`;
  el.innerHTML = `<style>
 .exWindow{position:absolute;inset:0;pointer-events:none;isolation:isolate}
 .exWindow .exCanvas{display:block;width:100%;height:100%;position:absolute;inset:0;overflow:visible;fill:none;animation:exOpen .3s cubic-bezier(.16,.72,.34,1) both;touch-action:none}
 .exWindow .exCanvas svg{width:revert;height:revert;overflow:hidden}
 .exWindow .exShadow{filter:drop-shadow(1px 4px 3px #22150555) drop-shadow(7px 18px 19px #0a0c1e63)}
 .exWindow .exActive{pointer-events:visiblePainted;cursor:pointer}
 .exWindow #exPin{cursor:grab;pointer-events:visiblePainted;touch-action:none}
 .exWindow #exPin:active{cursor:grabbing}
 .exWindow .exChoices{position:absolute;top:89%;width:100%;display:flex;gap:1cqw;align-items:center;justify-content:center;color:#fff3d8;font:500 1.53cqw/1.55 "PingFang SC","Microsoft YaHei",sans-serif;text-shadow:0 2px 5px #1d100acc;letter-spacing:.06em}
 .exWindow .exChoices button{pointer-events:auto;border:0;border-bottom:1px solid #ffe4be90;display:flex;align-items:center;gap:.42cqw;cursor:pointer;color:#fff3d8;font:inherit;letter-spacing:.06em;background:none;padding:.19cqw .61cqw;text-shadow:inherit}
 .exWindow .exChoices button:hover,.exWindow .exChoices button:focus-visible{border-color:#ffbf7d;color:#ffbf7d}
 .exWindow .exChoices span{font:400 1.93cqw/1 Georgia,serif}
 .exWindow .exCaption{color:#ffedce;padding-right:1.1cqw;font:500 1.6cqw/1.55 "Songti SC","SimSun",serif;letter-spacing:.08em}
 @keyframes exOpen{from{transform:translateY(1.1cqw) rotate(-1deg) scale(.966);opacity:0}to{opacity:1;transform:none}}
 @media(prefers-reduced-motion:reduce){.exWindow *{animation:none!important}}
 </style>
 <section class="exWindow"><svg class="exCanvas " xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800">${body}${art}</svg><div class="exChoices"><div class="exCaption"></div>${action2("main", label())}${extra2}</div></section>`;
  if (id === "pc" || id === "photos") el.querySelector("#exAtlas").setAttribute("href", $("bg-cards").src);
  const win = el.querySelector(".exWindow");
  const buttons = win.querySelector(".exChoices"), main = buttons.querySelector('button[data-ex="main"]');
  function ui() {
    var _a;
    const t2 = caption();
    const c2 = buttons.querySelector(".exCaption");
    c2.textContent = t2;
    c2.hidden = !t2;
    main.lastChild.textContent = label();
    (_a = win.querySelector('[role="button"][data-ex="main"]')) == null ? void 0 : _a.setAttribute("aria-label", label());
  }
  function rustle(k) {
    var _a;
    if (typeof Foley === "undefined" || document.hidden || typeof muted !== "undefined" && muted) return;
    if (id === "dish" || id === "fridge" && !k.startsWith("list")) {
      Foley.clink("near", 0.18);
      return;
    }
    const ctx = (_a = Foley.context) == null ? void 0 : _a.call(Foley);
    if (!ctx || ctx.state !== "running") return;
    const lead = id === "pencil" && s.pencil || k.startsWith("list");
    const d = lead ? id === "pencil" ? 0.74 : 0.21 : id === "poster" ? 0.19 : 0.42;
    const buffer = ctx.createBuffer(1, Math.floor(d * ctx.sampleRate), ctx.sampleRate), x = buffer.getChannelData(0);
    let color = 0, low = 0;
    for (let i = 0; i < x.length; i++) {
      let t2 = i / x.length, env = arc(t2) ** 0.7 * (0.54 + 0.3 * Math.sin(t2 * (lead ? 84 : 15)) + 0.15 * Math.sin(55 * t2));
      color += 0.53 * (Math.random() - 0.5 - color);
      low += 0.19 * (color - low);
      x[i] = env * (color - low) * (lead ? 0.2 : 0.33);
    }
    let source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 0.94 + 0.12 * Math.random();
    source.connect(Foley.output());
    source.onended = () => source.disconnect();
    source.start(ctx.currentTime + (lead && id === "pencil" ? 0.21 : 0.035));
  }
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let raf = 0, queue = [], drag2 = null;
  function run(k) {
    if (drag2) return;
    if (raf) {
      if (interruption) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        if (queue.length < 3) queue.push(k);
        return;
      }
    }
    const a = __spreadProps(__spreadValues({}, s), { distance: interruption == null ? void 0 : interruption() });
    if (k === "next" || k === "prev") {
      s.photos = (s.photos + (k === "next" ? 1 : 2)) % 3;
      s.back = 0;
    } else if (k.startsWith("list")) s.list ^= 1 << Number(k.slice(4));
    else if (k === "release") {
    } else if (id === "fridge") {
      s.mx = s.mx || s.my ? 0 : -273;
      s.my = s.mx ? -34 : 0;
    } else if (id === "photos") s.back ^= 1;
    else s[id] = (s[id] + 1) % labels[id].length;
    let shown = false, start = performance.now(), span = id === "poster" && !s.poster ? 760 : k.startsWith("list") ? 380 : k === "release" ? 320 : duration;
    rustle(k);
    function frame2(time) {
      if (!win.isConnected) return;
      let u = reduced ? 1 : clamp((time - start) / span);
      pose(u, a, s, k);
      if (!shown && u >= (id === "poster" ? 0 : 0.5)) {
        ui();
        shown = true;
      }
      if (u < 1) raf = requestAnimationFrame(frame2);
      else {
        raf = 0;
        if (queue.length) run(queue.shift());
      }
    }
    frame2(start);
  }
  win.addEventListener("click", (e2) => {
    var _a;
    const k = (_a = e2.target.closest("[data-ex]")) == null ? void 0 : _a.dataset.ex;
    if (!k) return;
    e2.stopPropagation();
    if (k !== "pin") run(k);
  });
  win.addEventListener("pointerdown", (e2) => e2.stopPropagation());
  if (id === "fridge") {
    let pin = win.querySelector("#exPin");
    let xy = (e2) => new DOMPoint(e2.clientX, e2.clientY).matrixTransform(win.querySelector("svg").getScreenCTM().inverse());
    pin.onpointerdown = (e2) => {
      if (raf || drag2) return;
      pin.setPointerCapture(e2.pointerId);
      drag2 = { x: s.mx, y: s.my, p: xy(e2), id: e2.pointerId };
    };
    pin.onpointermove = (e2) => {
      if (!drag2 || drag2.id !== e2.pointerId) return;
      let p2 = xy(e2);
      s.mx = Math.max(-429, Math.min(460, drag2.x + p2.x - drag2.p.x));
      s.my = Math.max(-61, Math.min(404, drag2.y + p2.y - drag2.p.y));
      pin.setAttribute("transform", `translate(${s.mx - 53} ${s.my - 186}) rotate(-10)`);
    };
    pin.onpointerup = pin.onpointercancel = (e2) => {
      if (!drag2 || drag2.id !== e2.pointerId) return;
      let clicked = e2.type === "pointerup" && Math.abs(s.mx - drag2.x) + Math.abs(s.my - drag2.y) < 5;
      if (clicked) {
        s.mx = drag2.x;
        s.my = drag2.y;
      }
      drag2 = null;
      run(clicked ? "pin" : "release");
    };
  }
  ui();
  pose(1, s, s, "");
}
;
;
(() => {
  let close = () => {
  };
  window.stopListen = () => {
    close();
    close = () => {
    };
  };
  const css = `
.lsdesk{position:absolute;inset:0;color:#2c3540;pointer-events:none;font:1.54cqw/1.7 "Songti SC",STSong,serif;isolation:isolate;--rust:#a14231;animation:lsIn .44s both}
.lsdesk *{box-sizing:border-box}
.lsdesk button{color:inherit;touch-action:manipulation;pointer-events:auto;letter-spacing:inherit;font-family:inherit;font-weight:inherit;cursor:pointer}
.lsdesk button:focus-visible{outline:2px solid #fdbe77;outline-offset:.3cqw}
.lsdesk svg{display:block;width:100%;height:100%;overflow:visible}
.lsdesk svg text{user-select:none}
.lsobject{position:absolute;width:49cqw;left:7cqw;top:50%;transform:translateY(-50%) rotate(-5deg);transition:rotate .3s;filter:drop-shadow(.7cqw 1.3cqw 1.1cqw #150f1aae);background:none}
.lsobject:hover{rotate:1deg}
.lsobject:active{rotate:-1deg}
.lsmic{width:22cqw;left:22cqw;transform:translateY(-50%) rotate(-9deg)}
.lsobject svg{aspect-ratio:620/460}
.lsmic svg{aspect-ratio:316/560}
.lsstill{width:36.5cqw;left:12.8cqw;transform:translateY(-50%) rotate(-4deg);background:linear-gradient(130deg,#fff7de,#dfc8a3);padding:1.11cqw 1.11cqw 1.7cqw;box-shadow:inset 0 .12cqw #fff8,0 .1cqw #7c6349}
.lsphoto{display:block;position:relative;overflow:hidden;aspect-ratio:1;cursor:grab}
.lsphoto canvas{height:100%;width:100%;image-rendering:auto}
.lsstill:active .lsphoto{cursor:grabbing}
.lsstill:active .lsphoto:after{opacity:.25}
.lsphoto:after{content:"";position:absolute;inset:0;background:linear-gradient(165deg,#ffffff25,transparent 38%,#4f2b2912 86%);box-shadow:inset 0 0 1.5cqw #3e17134d}
.lstitle{display:flex;justify-content:space-between;align-items:center;padding:1.1cqw 1cqw 0;font:1.12cqw/1 "Songti SC",serif;letter-spacing:.2em}
.lstitle i{font:italic 1.19cqw Georgia;letter-spacing:.04em}
.lspaper{position:absolute;left:57cqw;width:32.6cqw;top:51%;transform:translateY(-50%) rotate(2.8deg);padding:3.5cqw 3.25cqw 3cqw 3.75cqw;background:linear-gradient(107deg,#f3e3bc,#fff0c9 62%,#efdcb5);box-shadow:.09cqw .1cqw #a28260,.27cqw .29cqw #efd3a1,.35cqw .36cqw #ad8864,.55cqw .54cqw #efd7ad,.98cqw 1.3cqw 1.8cqw #20131c87}
.lspaper:before,.lsstill:before{content:"";position:absolute;left:31%;top:-.98cqw;width:12cqw;height:2.4cqw;transform:rotate(-7deg);background:repeating-linear-gradient(88deg,#e0b9731e 0 .22cqw,#ffecbd30 .26cqw .3cqw),#eac4859e;box-shadow:0 .1cqw .12cqw #65472f22;clip-path:polygon(1% 0,99% 0,98% 15%,99% 21%,98% 36%,100% 46%,98% 64%,99% 80%,98% 100%,0 100%,2% 82%,0 64%,1.5% 38%,0 23%);z-index:3}
.lsstill:before{left:5%;transform:rotate(-20deg);top:.34cqw;width:11.3cqw}
.lspaper:after,.lsstill:after{content:"";position:absolute;inset:0;pointer-events:none;background:var(--lsgrain);mix-blend-mode:multiply;opacity:.095;z-index:4}
.lspaper h2{font:600 2.68cqw/1.2 "Songti SC",STSong,serif;margin:.8cqw 0 1.6cqw;letter-spacing:.11em}
.lspaper small{font:italic 1.07cqw/1.3 Georgia,"PingFang SC",sans-serif;letter-spacing:.1em;color:#824733}
.lspaper p{font-size:1.42cqw;letter-spacing:.036em;line-height:1.82}
.lspaper b{font-weight:500}
.lspaper .lsmeta{margin:.55cqw 0 1.9cqw;font:1.23cqw/1.7 "PingFang SC",sans-serif;color:#675446}
.lspaper .lsrow{appearance:none;position:relative;display:flex;align-items:center;gap:.9cqw;width:100%;padding:.61cqw .25cqw;font-size:1.52cqw;border:0;border-bottom:.09cqw solid #66543f59;color:#2d3b45;background:none}
.lsrow:first-child{border-top:.09cqw solid #66543f59}
.lsrow:hover,.lsrow:focus-visible,.lsrow[aria-pressed=true]{color:#ab4230}
.lsrow i{font:italic 1.29cqw Georgia;color:#6f5944}
.lsrow time{font:1cqw "Courier New",monospace;margin-left:auto;color:#87634e}
.lsrow em{display:inline-block;width:1.07cqw;color:#ab4230;font:1.02cqw sans-serif}
.lsrow:before{content:"";position:absolute;inset:13% 83% 11% -4%;border:.13cqw solid transparent;border-radius:60% 48% 67% 39%;transform:rotate(-9deg)}
.lsrow[aria-pressed=true]:before{border-color:#b34130a8}
.lspaper .lshand{margin:2cqw 0 0;display:flex;gap:.75cqw;align-items:center;min-height:2.1cqw;letter-spacing:.08em;font:1.18cqw/1.45 "PingFang SC",sans-serif;color:#893826}
.lsdesk .lspaper #lsaction:has(+ #playCat),.lsdesk .lspaper #playCat{display:inline-flex;font-size:max(12px,1.18cqw);min-height:28px}
.lsdesk .lspaper #playCat{margin-left:1.5cqw}
.lspaper button.lshand:hover{color:#b45134;text-decoration:underline;text-underline-offset:.32cqw}
.lshand svg{width:1.23cqw;height:1.23cqw}
.lsstation{width:100%;margin:1.7cqw 0 .7cqw}
.lsstation svg{aspect-ratio:270/53}
.lsroll{transform-box:fill-box;transform-origin:center;animation:lsRoll 2.7s infinite linear;animation-play-state:paused}
.lsdesk[data-play=true] .lsroll{animation-play-state:running}
.lsdesk[data-play=true] .lsstart{transform:translateY(6px)}
.lsdesk[data-play=false] .lsstop{transform:translateY(4px)}
.lsdesk[data-play=true] .lslight{fill:#ffc679;filter:drop-shadow(0 0 6px #ffae53)}
.lsglint{position:absolute;color:#fff5ba;width:2.6cqw;height:2.6cqw;pointer-events:none;animation:lsPop 1.05s both ease-out;z-index:5;filter:drop-shadow(.1cqw .2cqw #a5493866)}
@keyframes lsIn{from{opacity:0;transform:translateY(.9cqw)}to{opacity:1;transform:none}}
@keyframes lsRoll{to{transform:rotate(360deg)}}
@keyframes lsPop{from{opacity:0;transform:scale(.6)}30%{opacity:1}to{opacity:0;transform:translate(.7cqw,-3cqw) rotate(-12deg)}}
`;
  const mono = "Courier New,monospace";
  const grad2 = (id, ...colors) => '<linearGradient id="ls' + id + '" x1="0%" y1="0%" x2="36%" y2="100%">' + colors.map((c2, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="#' + c2 + '"/>').join("") + "</linearGradient>";
  const defs = () => "<defs>" + grad2("steel", "fff4d8", "c8bca7", "efe1c2", "9d978e") + grad2("deep", "3d4852", "222a37", "393743", "181d29") + grad2("sea", "698e92", "456974", "2a475b") + grad2("red", "ec9565", "c86242", "9c493b") + grad2("lcd", "acb597", "dfdbaa", "cdbd97") + '<pattern id="lsmesh" width="6" height="6" patternUnits="userSpaceOnUse"><circle fill="#161d28" cx="2" cy="3" r="1.7"/><circle fill="#f9e3b6" cx="2" cy="4.6" r=".63"/></pattern></defs>';
  const bolt = (x, y, r = 5) => '<g transform="translate(' + x + " " + y + ')"><circle r="' + r + '" stroke="#191f2d" fill="url(#lssteel)"/><path d="M-3 2L3 -2" stroke="#554940" stroke-width="1.8"/></g>';
  const reel = (x) => `<g transform="translate(${x} 202)"><circle r="46" fill="#3b2623" stroke="#161c25" stroke-width="6"/><circle r="32" fill="#c1b79f" stroke="#e8d9bc" stroke-width="2"/><g class="lsroll"><circle r="23" fill="#202737"/>${Array.from({ length: 6 }, (_, i) => '<rect transform="rotate(' + i * 60 + ')" x="-4" y="-25" width="8" height="12" fill="#e9dabc"/>').join("")}<circle r="9" fill="#6b645e" stroke="#b9a788" stroke-width="2"/></g></g>`;
  function deck() {
    return `<svg viewBox="0 0 620 460" xmlns="http://www.w3.org/2000/svg" font-family="${mono}">${defs()}
<path d="M-220 -70Q100 -60 78 32M78 3Q86 -86 147 -69Q201 -54 190 -195" fill="none" stroke="#27202a" stroke-width="11"/>
<path d="M-220 -74Q100 -64 78 30" fill="none" stroke="#786254" stroke-width="2"/>
<rect x="62" y="10" width="34" height="38" rx="8" fill="url(#lsdeep)"/><rect x="57" y="32" width="44" height="17" rx="3" fill="url(#lssteel)"/>
<g fill="url(#lsdeep)" stroke="#121925" stroke-width="3"><rect class="lsstop" x="195" y="22" width="64" height="38" rx="5"/><rect class="lsstart" x="263" y="14" width="81" height="46" rx="5" fill="url(#lsred)"/><rect x="348" y="22" width="61" height="34" rx="5"/><rect x="414" y="22" width="62" height="34" rx="5"/></g>
<rect x="10" y="56" width="603" height="386" rx="26" fill="#132333" stroke="#0c1b25" stroke-width="4"/>
<rect x="5" y="46" width="603" height="382" rx="24" fill="url(#lssteel)" stroke="#332c32" stroke-width="4"/>
<rect x="14" y="53" width="584" height="362" rx="19" fill="url(#lssea)" stroke="#fff0c0" stroke-width="1.5"/>
<path d="M19 350H593V365H19z" fill="#c86847"/><path d="M19 369H593V376H19z" fill="#deb064"/>
<rect x="39" y="73" width="431" height="262" rx="15" fill="url(#lsdeep)" stroke="#16222b" stroke-width="4"/>
<rect x="54" y="88" width="401" height="232" rx="10" fill="#181f29" stroke="#898e8a" stroke-width="2"/>
<rect x="64" y="94" width="380" height="220" rx="10" fill="url(#lssea)" stroke="#bfc0a0" stroke-width="2"/>
<rect x="79" y="108" width="350" height="161" rx="8" fill="#efdfbd"/>
<g fill="#9f5133"><path d="M79 232H429V238H79z"/><path d="M79 243H429V255H79z"/></g>
<rect x="103" y="155" width="302" height="93" rx="42" fill="#2b252b" stroke="#365469" stroke-width="3"/>
<rect x="202" y="177" width="104" height="49" rx="3" fill="#9e927d"/><path d="M202 211H306" stroke="#644945" stroke-width="23"/>
<g fill="#343747">${Array.from({ length: 9 }, (_, i) => '<rect x="' + (211 + i * 10) + '" y="178" width="2" height="' + (i % 2 ? 8 : 12) + '"/>').join("")}</g>${reel(151)}${reel(357)}
<path d="M124 312L135 277H375L386 312Z" fill="#334854" stroke="#193547" stroke-width="2"/>
<g fill="#191d2b"><circle cx="155" cy="297" r="7"/><circle cx="357" cy="297" r="7"/><rect x="194" y="289" width="18" height="12" rx="4"/><rect x="296" y="289" width="18" height="12" rx="4"/></g>
<text id="lsside" x="101" y="144" font-size="30" font-weight="700" fill="#81432b">A</text>
<text id="lslabel" x="155" y="141" font-size="23" font-family="Kaiti SC,STKaiti,Songti SC,serif" letter-spacing="3" transform="rotate(-2 155 141)" fill="#32394c">过江线 ・ 北岸</text><text x="359" y="140" font-size="17" fill="#704a3e">C–60</text>
<path d="M63 97H216L138 313H64ZM237 97H257L178 313H158Z" fill="#fbf4d4" opacity=".092"/>
<g fill="#f7eac9"><text x="43" y="402" font-size="17" letter-spacing="4">STEREO CASSETTE</text>
<path d="M219 64h12v10h-12zm80 -1 12 6-12 6zm70 6 8 5V64zm8 0 8 5V64zm58 -5v10l8 -5zm8 0v10l8 -5z"/></g>
<rect x="493" y="106" width="78" height="210" rx="4" fill="url(#lsmesh)"/>
<circle class="lslight" cx="502" cy="85" r="5" fill="#86453a" stroke="#342a30"/><text x="516" y="90" fill="#f4e4bd" font-size="13">PLAY</text>
<text id="lsdeckclock" x="394" y="401" fill="#f5e8c5" font-size="18">00:00</text>
${bolt(32, 74)}${bolt(580, 74)}${bolt(32, 399)}${bolt(580, 399)}
</svg>`;
  }
  function recorder() {
    return `<svg viewBox="0 0 316 560" xmlns="http://www.w3.org/2000/svg" font-family="${mono}">${defs()}
<rect x="15" y="2" width="286" height="553" rx="29" fill="url(#lsdeep)" stroke="#151828" stroke-width="4"/>
<rect x="26" y="8" width="261" height="529" rx="23" fill="url(#lssteel)" stroke="#fff0d0" stroke-width="2"/>
<rect x="38" y="18" width="236" height="92" rx="15" fill="#494857"/>
<rect x="43" y="23" width="226" height="82" rx="12" fill="url(#lsmesh)"/>
<rect x="139" y="19" width="32" height="90" fill="url(#lsdeep)"/>
<text x="53" y="134" font-size="14" letter-spacing="2" font-weight="700" fill="#212329">FIELD RECORDER</text><circle class="lslight" cx="249" cy="128" r="6" fill="#754c42" stroke="#33242a"/>
<rect x="41" y="146" rx="12" width="230" height="144" fill="url(#lsdeep)"/>
<rect x="51" y="156" rx="5" width="210" height="123" fill="url(#lslcd)" stroke="#343743" stroke-width="2"/>
<g fill="#3c473c"><text id="lsfile" x="64" y="181" font-size="15">F / 01</text><text x="213" y="181" font-size="14">WAV</text><text id="lsclock" x="65" y="226" font-size="39" letter-spacing="1">00:00</text>
<path id="lsstatus" d="M209 205H227V223H209Z"/>
<g id="lswave"></g></g>
<rect x="43" y="307" width="49" height="18" rx="7" fill="url(#lsred)" stroke="#693a31"/><rect x="221" y="307" width="49" height="18" rx="7" fill="url(#lsdeep)"/>
<circle cx="156" cy="392" r="72" fill="url(#lsdeep)" stroke="#fff9dc" stroke-width="3"/>
<circle cx="156" cy="392" r="55" fill="#161b27" stroke="#847969" stroke-width="2"/>
<circle cx="156" cy="392" r="48" fill="url(#lssteel)"/>
<path d="M140 376V407L167 392ZM170 380h5v24h-5z" fill="#3a4144"/>
<path d="M148 336h16m-8 -8v16m-8 105h16m-72 -57 8 -5v10zm8 0 8 -5v10zm115 0 -8 -5v10zm-8 0 -8 -5v10z" fill="#e6d7be" stroke="#e6d7be" stroke-width="2"/>
<text x="79" y="507" fill="#4e515a" letter-spacing="4" font-size="13">STEREO · 02</text>
${bolt(47, 509)}${bolt(264, 509)}
</svg>`;
  }
  const playIcon = '<svg viewBox="0 0 20 20"><path d="M5 2V18L18 10Z" fill="currentColor"/></svg>', stopIcon = '<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" fill="currentColor"/></svg>';
  const sketch = '<div class="lsstation"><svg viewBox="0 0 270 53" fill="none" style="fill:none" stroke="#39536b" stroke-width="1.4" stroke-linecap="round"><path d="M2 32Q84 28 265 32M4 36Q152 32 264 36M30 36L29 45M34 36V43M180 35V47M184 36L183 46M231 36V41M159 12l-16 -9M143 3l-11 8M101 11Q149 7 194 12L207 21Q218 29 204 30L99 29L98 11ZM51 12L94 11L94 29H50ZM17 15l31 -3L47 29L12 31Z"/><path fill="#39536b" d="M187 16L196 16L201 21L189 21Z M176 16H182V21H176ZM164 16H170V21H164ZM152 16H158V21H152ZM140 16H146V21H140ZM128 16H134V21H128ZM116 16H122V21H116ZM104 16H110V21H104ZM80 16H87V21H80ZM64 16H71V21H64ZM31 16H38V21H31Z"/><path d="M227 12l4 3 5 -5M237 16l3 2 4 -4M70 43q6 4 12 0m14 6q8 3 12 -1M125 43q6 4 12 0m18 4q8 3 12 -1"/></svg></div>';
  const clock = (s) => "00:" + String(Math.floor(s)).padStart(2, "0");
  const sourceRate = 24e3;
  function recording(name, d) {
    var _a, _b;
    const f = sourceRate, tau = 2 * Math.PI, l2 = Math.round(d * f), b = new Float32Array(l2);
    let state = 11201, rand2 = () => {
      state = Math.imul(state, 1664525) + 1013904223 | 0;
      return state / 2147483648;
    };
    const note = (at2, hz, v2, half) => {
      let w = tau * hz / f;
      for (let i = 0, j = Math.round(at2 * f); i < half * 7 * f && i + j < l2; i++) b[j + i] += Math.sin(w * i) * v2 * Math.exp(-i / f / half) * Math.min(1, i / 92);
    };
    if (name === "click") {
      note(0, 431, 0.06, 0.01);
      note(0.012, 273, 0.12, 0.014);
      note(0.021, 1055, 0.018, 6e-3);
      for (let i = 0; i < 900; i++) b[i] += rand2() * 0.11 * Math.exp(-i / 175);
    } else if (name === "bike") {
      for (let t2 of [0.64, 1.02, 3.5, 3.97]) {
        for (let [hz, v2, s] of [[1326, 0.068, 0.48], [1330, 0.025, 0.53], [2610, 0.017, 0.18], [3816, 6e-3, 0.11]]) note(t2, hz, t2 > 3 ? v2 * 0.53 : v2, s);
      }
      let p2 = 0;
      for (let i = 0; i < l2; i++) {
        let t2 = i / f;
        p2 += 0.45 * (rand2() - p2);
        b[i] += (0.06 + 0.041 * Math.pow(Math.cos(t2 * 87), 26)) * p2 * Math.exp(-Math.pow((t2 - 1.78) * 0.87, 2));
      }
    } else if (name === "purr") {
      let x = 0, y = 0, h = 0, p2 = 0;
      for (let i = 0; i < l2; i++) {
        let t2 = i / f, m = Math.sin(t2 * 3.99 + 0.16 * Math.cos(t2 * 5)), pulse = 0.45 + 0.55 * Math.abs(m);
        p2 += tau * (24.8 + 1.04 * m + 0.41 * Math.sin(t2 * 7) + rand2() * 0.63) / f;
        x += 0.081 * (rand2() - x);
        y += 0.029 * (x - y);
        h += 0.12 * (Math.pow(0.5 + 0.5 * Math.cos(p2), 7) - h);
        let breath = (x - y) * (0.035 + h * 0.53), tone = h * (0.14 * Math.sin(3 * p2) + 0.095 * Math.sin(5 * p2 + 0.47) + 0.024 * Math.sin(8 * p2));
        b[i] = (breath + tone) * pulse * Math.min(1, t2 * 7, (d - t2) * 2.25);
      }
    } else {
      let r = (_b = (_a = window.Foley) == null ? void 0 : _a.trainPCM) == null ? void 0 : _b.call(_a);
      if (r) b.set(r.subarray(0, l2));
      else {
        let x = 0, y = 0;
        for (let i = 0; i < l2; i++) {
          let t2 = i / f;
          x += 0.06 * (rand2() - x);
          y += 0.25 * (rand2() - y);
          b[i] = (x * 0.71 + y * 0.18 + 0.042 * Math.sin(113 * t2 * tau)) * Math.min(1, t2 / 1.25, (6.2 - t2) / 1.42);
        }
        for (let h = 0; h < 7; h++) for (let n of [0, 0.091, 0.22, 0.32]) for (let k of [128, 226, 591, 850]) note(0.42 + 0.82 * h + n, k, 0.113, 0.029);
      }
    }
    return b;
  }
  window.listenObject = function(id) {
    var _a, _b;
    window.stopListen();
    const parent = $("artifact"), tape = id === "tape", cat = id === "cat", mic = id === "mic";
    const list = tape ? [["北岸", 21.6, "room"], ["南岸", 20.9, "together"]] : cat ? [["橘子", 4.7, "purr"]] : [["江堤上的自行车", 6.5, "bike"], ["橘子打呼噜", 7, "purr"], ["北岸，窗边", 6.2, "train"]];
    if (mic && outcome) list.push(["窗外和听筒里", 13.3, "double"]);
    let index = Math.min(list.length - 1, (tape ? keeps.lsTape : mic ? keeps.lsMic : 0) || 0), playing = false, started = 0, ended = false, frame2 = 0, ctx = (_b = (_a = window.Foley) == null ? void 0 : _a.context) == null ? void 0 : _b.call(_a), master, voices = [], pos = 0, pet2 = 0;
    const grain = document.createElement("canvas");
    grain.width = grain.height = 116;
    let gc = grain.getContext("2d"), pixels2 = gc.createImageData(116, 116);
    for (let i = 0; i < pixels2.data.length; i += 4) pixels2.data.set([20, 13, 14, 255 * Math.random()], i);
    gc.putImageData(pixels2, 0, 0);
    const art = cat ? '<span class="lsphoto"><canvas id="lscat" width="625" height="625"></canvas></span><span class="lstitle">橘子<i>14 : 36</i></span>' : tape ? deck() : recorder();
    const title = cat ? "睡着了。" : tape ? "过江线" : "声音簿";
    const note = cat ? "橘子睡午觉的时候，<br>得拿爪子压着点儿什么。<br><br>今天是我的磁带。" : tape ? "林夏　／　自录带" : "林夏　／　夏天";
    const rows = cat ? "" : "<div>" + list.map(([s, d], i) => '<button class="lsrow" data-i="' + i + '"><i>' + (tape ? "AB"[i] : "0" + (i + 1)) + "</i>　<b>" + s + "</b><time>" + clock(d) + "</time><em></em></button>").join("") + "</div>";
    parent.innerHTML = "<style>" + css + '</style><div class="lsdesk" data-play="false"><button type="button" id="lsdevice" class="lsobject ' + (cat ? "lsstill" : mic ? "lsmic" : "lstape") + '">' + art + '</button><section class="lspaper"><small>' + (cat ? "6 月　·　午后" : tape ? "C–60　 /　 STEREO" : "PCM　 /　 24 kHz") + "</small><h2>" + title + '</h2><p class="' + (cat ? "lswords" : "lsmeta") + '">' + note + "</p>" + rows + (tape ? sketch : "") + '<button class="lshand" id="lsaction"></button></section></div>';
    const box = parent.querySelector(".lsdesk"), device = $("lsdevice"), action2 = $("lsaction"), buttons = Array.from(box.querySelectorAll(".lsrow"));
    if (cat) {
      const run = document.createElement("button");
      run.type = "button";
      run.id = "playCat";
      run.className = "lshand";
      run.textContent = "逗它跑一圈";
      action2.insertAdjacentElement("afterend", run);
      run.onclick = () => {
        closeObject();
        orange.call();
      };
      $("closeThing").textContent = "×　轻轻放下";
    }
    let waves = [], patIndex = -1;
    function trace() {
      if (!mic || patIndex === index) return;
      let [, d, key] = list[index];
      let x = recording(key === "double" ? "train" : key, key === "double" ? 6.2 : d);
      let a = d * sourceRate / 49;
      waves = Array.from({ length: 49 }, (_, i) => {
        let max2 = 0;
        for (let j = Math.floor(a * i); j < a * (i + 1); j += 5) {
          const far = j >= 7.1 * sourceRate;
          max2 = Math.max(max2, Math.abs(x[far ? j - Math.round(7.1 * sourceRate) : j] || 0) * (far ? 0.6 : 1));
        }
        return max2;
      });
      const scale2 = Math.max(1e-5, ...waves);
      waves = waves.map((y) => Math.pow(y / scale2, 0.7) * 22);
      patIndex = index;
    }
    box.style.setProperty("--lsgrain", "url(" + grain.toDataURL() + ")");
    if (cat) {
      let c2 = $("lscat"), a = $("bg-cards"), paint = () => {
        if (c2.isConnected) c2.getContext("2d").drawImage(a, a.naturalWidth / 2 + 1, 1, a.naturalWidth / 2 - 2, a.naturalHeight / 2 - 2, 0, 0, 625, 625);
      };
      if (a.complete && a.naturalWidth) paint();
      else a.addEventListener("load", paint, { once: true });
    }
    if (mic) $("lswave").innerHTML = Array.from({ length: 49 }, (_, i) => '<rect x="' + (64 + i * 3.82) + '" y="251" width="2.25" height="2" />').join("");
    function ensure() {
      var _a2, _b2, _c;
      if (!ctx || ctx.state === "closed") {
        (_a2 = window.Foley) == null ? void 0 : _a2.start();
        ctx = (_c = (_b2 = window.Foley) == null ? void 0 : _b2.context) == null ? void 0 : _c.call(_b2);
      }
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {
      });
      if (!master) {
        master = ctx.createGain();
        master.gain.value = muted || document.hidden ? 0 : 1;
        master.connect(Foley.output());
      }
    }
    function playSample(name, d, vol, pan, delay = 0, far = false) {
      if (!ctx) return;
      let x = recording(name, d), buff = ctx.createBuffer(1, x.length, sourceRate);
      buff.copyToChannel(x, 0);
      let o = ctx.createBufferSource(), a = ctx.createGain(), p2 = ctx.createStereoPanner();
      o.buffer = buff;
      let prev2 = o;
      if (far) for (let [type, hz] of [["highpass", 306], ["lowpass", 2940]]) {
        let f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = hz;
        prev2.connect(f);
        prev2 = f;
      }
      let t2 = ctx.currentTime + delay;
      p2.pan.value = pan;
      if (name === "bike") {
        p2.pan.setValueAtTime(-0.77, t2);
        p2.pan.linearRampToValueAtTime(0.8, t2 + 4.1);
      }
      if (name === "train" && !far) {
        p2.pan.setValueAtTime(-0.64, t2);
        p2.pan.linearRampToValueAtTime(0.23, t2 + 6.2);
      }
      prev2.connect(a);
      a.gain.value = vol;
      a.connect(p2);
      p2.connect(master);
      let v2 = { o, a };
      voices.push(v2);
      o.onended = () => {
        voices = voices.filter((w) => w !== v2);
        o.disconnect();
        a.disconnect();
        p2.disconnect();
      };
      o.start(t2);
    }
    function stop() {
      var _a2;
      if (playing && tape) (_a2 = window.Score) == null ? void 0 : _a2.fade(0.22);
      if (ctx && ctx.state !== "closed") for (let { o, a } of voices) {
        a.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
        o.stop(ctx.currentTime + 0.09);
      }
      voices = [];
      playing = false;
      ended = false;
      pos = 0;
    }
    function sync() {
      box.dataset.play = playing;
      if (tape) {
        $("lsside").textContent = "AB"[index];
        $("lslabel").textContent = "过江线 ・ " + list[index][0];
      }
      if (mic) {
        trace();
        $("lsfile").textContent = "F / 0" + (index + 1);
        $("lsstatus").setAttribute("d", playing ? "M209 204V224L227 214Z" : "M209 205H227V223H209Z");
      }
      buttons.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === index));
        b.querySelector("em").textContent = i === index && playing ? "■" : "";
      });
      let label = cat ? pet2 ? "再摸一下" : "摸摸头" : playing ? "停止播放" : "播放" + (tape ? "　" + "AB"[index] + " 面" : "　" + list[index][0]);
      device.setAttribute("aria-label", label);
      action2.innerHTML = (cat ? "" : playing ? stopIcon : playIcon) + label;
      if (cat) action2.innerHTML = '<span style="border-bottom:.1cqw solid currentColor">' + label + "</span>";
    }
    function choose(i) {
      var _a2, _b2;
      ensure();
      if (cat && playing) return;
      let cancel = playing && i === index;
      stop();
      index = i;
      if (mic) keeps.lsMic = i;
      if (tape) keeps.lsTape = i;
      if (!cat) playSample("click", 0.11, 0.84, -0.18);
      if (cancel) {
        sync();
        return;
      }
      let [label, d, key] = list[i];
      if (tape) {
        (_a2 = window.Score) == null ? void 0 : _a2.mute(muted);
        (_b2 = window.Score) == null ? void 0 : _b2.play(key);
      } else if (key === "train" || key === "double") {
        playSample("train", 6.2, 0.58, 0);
        if (key === "double") playSample("train", 6.2, 0.47, 0.58, 7.1, true);
      } else playSample(key, d, key === "purr" ? 1.63 : 1, 0);
      started = ctx ? ctx.currentTime : performance.now() / 1e3;
      playing = true;
      sync();
    }
    function pat(e2) {
      const b = device.getBoundingClientRect(), posX = (e2 == null ? void 0 : e2.clientX) ? (e2.clientX - b.left) / b.width * 100 : 30, posY = (e2 == null ? void 0 : e2.clientY) ? (e2.clientY - b.top) / b.height * 100 : 41;
      let star = document.createElement("span");
      star.className = "lsglint";
      star.style.left = posX + "%";
      star.style.top = posY + "%";
      star.innerHTML = '<svg viewBox="0 0 50 50"><path d="M5 13Q3 27 24 39Q47 27 44 12Q40 2 25 14Q11 1 5 13Z" fill="#ffe5aa" stroke="#a54d32" stroke-width="2.5"/></svg>';
      device.appendChild(star);
      star.onanimationend = () => star.remove();
      pet2++;
      keeps.lsPet = true;
      choose(0);
      box.querySelector("h2").textContent = pet2 % 3 === 0 ? "嘘。" : "呼噜，呼噜。";
      box.querySelector(".lswords").innerHTML = pet2 === 1 ? "还好没醒。<br>听，开始打呼噜了。<br><br>爪子倒是攥得更紧了。" : pet2 % 3 === 0 ? "耳朵动了一下。<br><br>算了，磁带归你。<br>我去拿另一盘。" : "以前拿录音笔录过它打呼噜。<br>放给它听，它就到处找猫。<br><br>再摸两下。";
    }
    device.onclick = cat ? pat : (e2) => {
      if (e2.detail > 0) {
        const vector = device.querySelector("svg"), q = new DOMPoint(e2.clientX, e2.clientY).matrixTransform(vector.getScreenCTM().inverse());
        if (tape && q.y < 80) {
          if (q.x >= 186 && q.x < 258) {
            if (playing) choose(index);
            return;
          }
          if (q.x >= 341 && q.x < 482) {
            choose(1 - index);
            return;
          }
        }
        if (mic && q.y > 359 && q.y < 422 && (q.x < 110 || q.x > 201)) {
          choose((index + list.length + (q.x < 110 ? -1 : 1)) % list.length);
          return;
        }
      }
      choose(index);
    };
    action2.onclick = cat ? () => pat() : () => choose(index);
    buttons.forEach((b, i) => b.onclick = () => choose(i));
    let lastMute = muted || document.hidden;
    function loop2() {
      let silence = muted || document.hidden;
      if (master && silence !== lastMute) {
        master.gain.setTargetAtTime(silence ? 0 : 1, ctx.currentTime, 0.035);
        lastMute = silence;
      }
      if (playing) {
        pos = (ctx ? ctx.currentTime : performance.now() / 1e3) - started;
        if (pos >= list[index][1]) {
          playing = false;
          ended = true;
          sync();
        }
      }
      if (!cat) {
        let el = $(mic ? "lsclock" : "lsdeckclock"), value = clock(ended ? list[index][1] : pos);
        if (el && el.textContent !== value) el.textContent = value;
        if (mic && $("lswave")) {
          let bars = $("lswave").children;
          for (let i = 0; i < bars.length; i++) {
            let h = 2 + waves[i];
            if (playing && Math.floor(pos / list[index][1] * 49) === i) h = 31;
            bars[i].setAttribute("y", 250 - h / 2);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("opacity", i < pos / list[index][1] * 49 ? 0.94 : 0.45);
          }
        }
      }
      frame2 = requestAnimationFrame(loop2);
    }
    sync();
    loop2();
    close = () => {
      cancelAnimationFrame(frame2);
      stop();
      if (master) {
        const end = master;
        setTimeout(() => end.disconnect(), 135);
      }
      if (box.parentNode === parent) parent.innerHTML = "";
    };
  };
})();
;
const keeps = {}, seen = /* @__PURE__ */ new Set();
let outcome = "", viewing = "", hoverItem = "", selectItem = "", paused = false, autoPause = false, lastInput = performance.now(), inputLock = 0, windowSince = -99;
const spots = [
  ["poster", "骑行图", 200, 300, 121, 112, 237],
  ["calendar", "八月", 321, 292, 71, 86, 271],
  ["photos", "照片墙", 410, 292, 100, 85, 366],
  ["family", "铁皮糖盒", 351, 365, 80, 50, 286],
  ["book", "书架", 521, 401, 77, 343, 456],
  ["tape", "随身听", 201, 502, 104, 73, 269],
  ["cat", "橘子", 345, 501, 124, 68, catStand],
  ["plant", "窗台的绿萝", 611, 449, 107, 133, 556],
  ["pc", "海报文件", 735, 447, 142, 112, 654],
  ["mic", "录音笔", 825, 477, 36, 73, 766],
  ["pencil", "画笔", 875, 469, 54, 88, 826],
  ["drawer", "工作台抽屉", 616, 593, 105, 115, 572],
  ["lamp", "吊灯", 839, 287, 105, 61, 778],
  ["fridge", "冰箱贴", 1040, 394, 86, 74, 958],
  ["list", "冰箱上的便条", 1033, 585, 96, 68, 973],
  ["window", "窗外", 1285, 330, 258, 168, 1219],
  ["jars", "玻璃罐", 1173, 520, 104, 66, 1110],
  ["dish", "沥水架", 1366, 511, 63, 72, 1316],
  ["phone", "遇见", 1419, 518, 46, 74, 1346],
  ["rice", "电饭锅", 1476, 515, 66, 68, 1409]
].map(([id, name, x, y, w, h, stop]) => ({ id, name, x, y, w, h, stop }));
const byId = (id) => spots.find((s) => s.id === id);
function itemAt(x, y) {
  var _a;
  if (orange.hit(x, y)) return "cat";
  let looseHit = nearestLoose(x, y);
  if ((looseHit == null ? void 0 : looseHit.place) === "地板") return looseHit.id;
  let cold = coldHit(x, y);
  if (cold && !chairHere(x, y)) return cold;
  if (looseHit) return looseHit.id;
  if (chairHere(x, y)) return "chair";
  return ((_a = visibleSpots().filter((s) => abs(x - s.x) < s.w * 0.5 + 6 && abs(y - s.y) < s.h * 0.5 + 6).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0]) == null ? void 0 : _a.id) || "";
}
function drawSpots() {
  depth(1, () => {
    for (let s of visibleSpots()) {
      let active = (selectItem || hoverItem || target) === s.id;
      if (!active && !reveal) continue;
      S();
      tr(s.x, s.y);
      let r = 10 + 1.5 * sin(t * 3.5 + s.x);
      e("#2f140f8f", 0, 0, r + 1);
      e(seen.has(s.id) ? "#e4f3ce" : "#fff1bd", 0, 0, active ? 6 : 4);
      c.strokeStyle = seen.has(s.id) ? "#e4f3ce" : "#fff9d6";
      c.lineWidth = active ? 2.4 : 1.45;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
      if (active) glow(0, 0, 46, "#ffbc58", 0.41);
      R();
    }
  });
}
function toggleLocate() {
  reveal = !reveal;
  $("locate").classList.toggle("active", reveal);
  $("locate").lastChild.textContent = reveal ? "收起标记" : "找物件";
  $("locate").setAttribute("aria-pressed", reveal);
}
function markSteps() {
  if (viewing || moving || fixtureHand || phase !== "intro") return;
  if (pushPlan) {
    hint(pushPlan.stage === "approach" ? "走到椅背旁" : "");
    mark("");
    return;
  }
  let active = byId(selectItem || hoverItem || target);
  if (active) mark(active.id === "phone" && !outcome ? "遇见　·　新消息" : active.name + (movable(active.id) || active.id === "chair" ? "　↔" : ""), active.x, active.y - min(68, active.h * 0.5) - 12, 1, stripIDs.includes(active.id) ? active.id : "");
  else if (showFound && t - foundAt < 4 && showing(byId(showFound))) {
    let s = byId(showFound);
    mark(s.name, s.x, s.y - 30, 1, s.id);
  } else if (!chilly() && !outcome && t - lastClick > 5.4) mark("遇见　·　新消息", byId("phone").x, byId("phone").y - 40);
  else mark("");
  let m = "";
  if (chilly()) m = crisperOpen && t - vegAt < 4 ? "妈把葱根包在湿纸巾里了。" : doors.cold.target ? "看看蓝边饭盒　　·　　点门边合上冰箱" : "拆一支冰棍　　·　　点门边合上冰箱";
  else if ((active == null ? void 0 : active.id) === "cold" || (active == null ? void 0 : active.id) === "freeze") m = "拉开冰箱门";
  else if ((active == null ? void 0 : active.id) === "cat") m = orange.away ? "点橘子叫它回来" : "摸摸橘子　·　也可以逗它跑一圈";
  else if ((active == null ? void 0 : active.id) === "chair") m = "点一下推开或归位　·　左右拖动也可以";
  else if ((active == null ? void 0 : active.id) === "lamp") m = "点一下开关灯　·　轻轻拨动灯罩";
  else if (active && movable(active.id)) m = "点一下查看　　·　　按住拖动换个位置";
  else if (!acted && !outcome) m = "点击走动和查看　　·　　拖动物件　　·　　推开桌前的椅子";
  else if (reveal) m = matchMedia("(pointer:coarse)").matches ? "点光点查看　·　长按物件可以搬动" : "点击光点查看　　·　　也可以用 Tab 选择，回车查看";
  else if (outcome && t - lastClick < 7 && !acted) m = "再听听录音笔，或翻到明天的日历";
  else if (t - lastClick > 12 && !outcome) m = "打开手机，看看陈屿发来的消息";
  else if (outcome && t - lastClick > 20) m = "点右上角暂停，可以回到片头";
  hint(m);
  $("shade").classList.toggle("on", !!m);
}
function goItem(id) {
  let s = byId(id);
  if (!s || !showing(s) || phase !== "intro" || viewing || moving || t < inputLock) return;
  if (id === "cat" && orange.away) {
    orange.call();
    hoverItem = selectItem = "";
    mark("");
    lastClick = t;
    return;
  }
  if (handleCold(id)) return;
  if (["chair", "lamp", "bulbs", "curtain"].includes(id)) {
    shutCold();
    roomSwitch(id);
    return;
  }
  selectItem = "";
  hoverItem = "";
  moveTo(s.stop, id);
}
function clickRoom(x, y) {
  if (phase !== "intro" || viewing) return;
  let id = itemAt(x, y);
  if (id) goItem(id);
  else {
    hoverItem = selectItem = "";
    moveTo(x);
  }
}
function arrive(id) {
  let s = byId(id);
  facing = s.x >= player ? 1 : -1;
  if (id === "cold" || id === "freeze") {
    openCold(id);
    return;
  }
  if (id === "cat") pet = t;
  if (id === "pc") stereo = t + 3;
  if (id === "phone") {
    clockIn = t;
    pick = 1;
  }
  if (id === "drawer") drawer.open = true;
  let wait = id === "cat" ? 0.79 : id === "phone" || id === "pc" ? 0.6 : id === "lamp" ? 0.18 : s.y < 415 ? 0.8 : s.y > 607 ? 0.72 : 0.62;
  focusObject = id;
  framing = t;
  handReach(id, wait + 0.31);
  target = "";
  inputLock = t + wait;
  soon(wait, () => {
    if (phase === "intro" && !viewing) {
      pick = 0;
      openObject(id);
    }
  });
}
function openObject(id) {
  if (viewing || phase !== "intro") return;
  if (["chair", "lamp", "bulbs", "curtain"].includes(id)) {
    roomSwitch(id);
    return;
  }
  keys.clear();
  hint("");
  mark("");
  $("shade").classList.remove("on");
  $("locate").hidden = true;
  viewing = id;
  seen.add(id);
  beginInspect(id);
  $("inspect").hidden = false;
  $("artifact").innerHTML = "";
  $("closeThing").textContent = id === "phone" ? "×　放下手机" : "×　放回去";
  hoverItem = selectItem = "";
  Foley.ring(false);
  Foley.clink("near", 0.08);
  if (id === "cassette") {
    Score.fade(0.36);
    listenObject("tape");
  } else if (id === "leftovers") insideDish();
  else if (id === "pops") icePop();
  else if (stripIDs.includes(id)) discoveredObject(id);
  else if (["mic", "tape", "cat"].includes(id)) {
    Score.fade(0.36);
    listenObject(id);
  } else if (id === "phone") platform();
  else if (["plant", "rice", "family", "drawer", "lamp", "window", "jars", "list"].includes(id)) everyday(id);
  else exhibit(id);
}
function closeObject() {
  if (!viewing) return;
  let oldView = viewing;
  if (window.stopListen) stopListen();
  $("inspect").hidden = true;
  $("artifact").innerHTML = "";
  $("locate").hidden = false;
  viewing = "";
  hoverItem = selectItem = "";
  lastClick = t;
  inputLock = t + 0.07;
  keys.clear();
  endInspect(oldView);
}
function everyday(id) {
  let box = $("artifact");
  const notes = {
    plant: [0, "周日下午", "绿萝", "楼下修鞋的阿姨给的。<br>她从自己那盆上剪了三截，<br>说都养活了，就还她一截。", "给它换水", "还有两截生根了。<br>挑根最长的那截，明早带下去。"],
    family: [2, "八月三日　北岸", "糖盒底下", "上周日。妈说要换头像，<br>要我站她边上，拍的时候别笑。", "翻到背面", "“这张好。<br>你把你那半边也留着。”"],
    drawer: [3, "江边电影院　外墙", "试挂", "周师傅站在梯子上问我，<br>鱼往哪边游。<br>我说往售票口，他说那就是往左。", "翻看送货单", "巷口招牌店　　八月六日<br>安装　周遥　　收款　高琦<br>“我爱人周遥在外面爬梯子，<br>尾款转我就行。”"],
    rice: [1, "星期四　下午四点", "剩饭", "我一个人吃，<br>量杯上的刻度还是从两个人起。", "分出一半", "明天早饭。打个蛋，<br>还有昨天买的小葱。"],
    list: [2, "妈的字", "周日买菜", "小葱，鸡蛋，西红柿。<br>小林不要香菜。<br>橘子不要买，家里有。", "掀起一角", "“水果我带了。<br>你不要老是给那只猫吃虾，<br>你也吃。”"],
    jars: [1, "从左往右", "红豆，黄豆，绿豆", "最左边那罐放错了。<br>我昨天泡了一晚上，打出来一锅粉红的豆浆。", "看罐底", "三个盖子都写了字。<br>擦灶台的时候装反了。"]
  };
  if (id === "lamp") {
    keeps.lit = !keeps.lit;
    Foley.clink("near", 0.55);
    closeObject();
    lastClick = t;
    return;
  }
  if (id === "window") {
    windowSince = t;
    box.innerHTML = '<div class="land"><canvas width="1600" height="800" id="panorama"></canvas><button id="pass">等一趟车　→</button></div>';
    const pass = $("pass");
    pass.onclick = () => {
      windowSince = t - 1.75;
      Foley.train("near", 5.9);
      pass.textContent = "北岸　　开往南岸";
      pass.disabled = true;
    };
    $("closeThing").textContent = "×　离开窗边";
    return;
  }
  let a = notes[id], key = "note" + id, flipped = !!keeps[key];
  function showLife() {
    box.innerHTML = '<div class="lfWrap"><div class="lfPrint"><div class="lfPic"></div><span>' + a[1] + '</span></div><section class="lfWrite"><h3>' + a[2] + "</h3><p>" + a[flipped ? 5 : 3] + '</p><button id="leaf">' + (flipped ? "回看　↶" : a[4] + "　→") + "</button></section></div>";
    let pic = box.querySelector(".lfPic");
    pic.style.backgroundImage = "url(" + $("bg-life").src + ")";
    pic.style.backgroundPosition = a[0] % 2 * 100 + "% " + floor(a[0] / 2) * 100 + "%";
    if (id === "rice" && outcome === "chen" && flipped) box.querySelector("p").innerHTML = "明天中午炒饭，放一把小葱。<br>晚上约好了出去吃。";
    if (id === "drawer" && flipped) {
      const writing = box.querySelector(".lfWrite");
      writing.querySelector("h3").textContent = "送货单　0086";
      writing.querySelector("p").innerHTML = "巷口招牌店　　八月六日<br>安装　周遥　　收款　高琦<br>“我爱人在上面装呢，<br>尾款转我就行。”";
      const next = document.createElement("button");
      next.id = "dlSeen";
      next.textContent = "看收款头像　→";
      next.onclick = () => {
        keeps.known = true;
        pic.style.backgroundImage = "url(" + $("bg-people").src + ")";
        pic.style.backgroundPosition = "100% 100%";
        box.querySelector(".lfPrint span").textContent = "高琦　·　家里这两只";
        next.remove();
      };
      writing.append(next);
    }
    if (id === "family" && flipped) box.querySelector(".lfPrint").classList.add("lfTurn");
    $("leaf").onclick = () => {
      flipped = !flipped;
      keeps[key] = flipped;
      if (id === "plant") keeps.watered = true;
      Foley.clink("near", 0.16);
      showLife();
      const paper = box.querySelector(".lfWrite"), photo = box.querySelector(".lfPrint");
      if (paper.animate) {
        paper.animate([{ transform: "translateX(-16%) rotate(-5deg)" }, { transform: "rotate(2deg)" }], { duration: 480, easing: "cubic-bezier(.17,.71,.23,1)" });
        photo.animate([{ transform: "perspective(650px) rotateY(" + (flipped ? -62 : 62) + "deg) rotate(-3deg)" }, { transform: flipped && id === "family" ? "rotate(1deg)" : "rotate(-4.5deg)" }], { duration: 485, easing: "cubic-bezier(.17,.67,.23,1)" });
      }
    };
  }
  showLife();
}
function panRender() {
  let b = $("panorama");
  if (!b) return;
  let old = c;
  c = b.getContext("2d");
  let a = t - windowSince;
  c.drawImage($("bg-river"), 0, 0, W, H);
  railway(2260 - a % 18 * 335, 386, 0.29);
  c = old;
}
$("locate").onclick = toggleLocate;
$("closeThing").onclick = closeObject;
$("artifact").addEventListener("click", (e2) => {
  if (e2.target === $("artifact")) closeObject();
});
const loose = [
  ["tape", 30, 118, 390, 271, 86, 58, 200, 531, "床头"],
  ["pencil", 528, 7, 285, 420, 48, 75, 870, 507, "书桌"],
  ["plant", 894, 13, 418, 421, 111, 113, 611, 509, "书桌"],
  ["mic", 1477, 46, 151, 361, 26, 60, 824, 507, "书桌"],
  ["family", 31, 565, 379, 211, 67, 32, 350, 375, "木搁板"],
  ["jars", 470, 538, 389, 260, 94, 57, 1170, 541, "料理台"],
  ["phone", 1010, 509, 198, 312, 33, 54, 1419, 542, "料理台"]
].map(([id, u, v2, a, b, w, h, x, base, place]) => ({ id, u, v: v2, a, b, w, h, x, base, place, original: { x, base, place }, fall: null }));
let moving = null, arrivals = [], reach = null, cinemaTime = -20, focusOn = null, driftLook = { x: 0, y: 0 }, cameraHold = 0;
const movable = (id) => loose.find((a) => a.id === id);
function restoreSpot(a) {
  let s = byId(a.id);
  s.x = a.x;
  s.y = a.base - a.h / 2;
  s.w = max(37, a.w);
  s.h = max(40, a.h);
  s.stop = a.x + (a.x < 366 ? 1 : -1) * (a.place === "地板" ? 72 : 54 * actorScale);
  if (a.id === "plant") s.name = "绿萝";
}
function restartObjects(stay) {
  moving = null;
  reach = null;
  focusOn = null;
  cinemaTime = -22;
  cameraHold = 0;
  driftLook = { x: 0, y: 0 };
  restartFurniture(stay);
  if (!stay) arrivals = [];
  for (let a of loose) {
    if (!stay) Object.assign(a, a.original);
    a.fall = null;
    a.greeted = 0;
    restoreSpot(a);
  }
  showUndo();
}
function showUndo() {
  $("undo").hidden = !arrivals.length || !!viewing || phase !== "intro";
}
function nearestLoose(x, y) {
  let hits = loose.filter((a) => abs(a.x - x) < max(23, a.w * 0.5 + 4) && a.base - y >= -10 && a.base - y <= a.h + 7);
  return hits.sort((a, b) => Math.hypot(a.x - x, a.base - a.h / 2 - y) - Math.hypot(b.x - x, b.base - b.h / 2 - y))[0];
}
function roomGesture() {
  if (pushPlan && drawChairHand > 1e-3) return { x: deskSeat.x - pushPlan.dir * seatHalf, y: seatTop + 26, push: true, weight: drawChairHand };
  if (moving == null ? void 0 : moving.held) {
    let m = moving, d = min(m.a.h * 0.41, 27) * (m.scale || 1);
    return { carry: true, x: m.x + sin(m.tilt) * d, y: m.base - 8 * (m.raise || 0) - cos(m.tilt) * d, weight: ease((t - m.lift) / 0.23) };
  }
  if (!reach || phase !== "intro") return null;
  let { x, y, start, length } = reach, f = (t - start) / length;
  if (f >= 1 || f < 0) return null;
  return { x, y, weight: ease(f / 0.4) * ease((1 - f) / 0.39) };
}
function moveAudio(id, how) {
  if (typeof moveFoley === "function" && running && !muted) moveFoley(id, how);
}
const surfaces = [
  [132, 291, 529, "床头"],
  [398, 476, 528, "床尾"],
  [552, 673, 509, "书桌"],
  [799, 904, 507, "书桌"],
  [660, 806, 517, "书桌前沿"],
  [312, 392, 375, "木搁板"],
  [154, 272, 376, "木搁板"],
  [1099, 1220, 541, "料理台"],
  [1396, 1443, 542, "料理台"],
  [1221, 1266, 477, "窗台"],
  [1331, 1444, 478, "窗台"],
  [167, 1441, 702, "地板"]
];
function places(a, desired) {
  let ret = [];
  for (let [l2, r, y, label] of surfaces) {
    if (label === "书桌前沿" && a.h > 63) continue;
    if (label === "木搁板" && a.h > 76) continue;
    let pad = (a.id === "plant" ? 0.29 : a.id === "pencil" ? 0.34 : 0.46) * a.w;
    let areas = [[l2 + pad, r - pad]];
    for (let b of loose) {
      if (b === a || y - a.h >= b.base - 1 || y <= b.base - b.h + 1) continue;
      let gap = (a.w + b.w) * 0.47 + 4;
      areas = [].concat(...areas.map(([i, j]) => [[i, min(j, b.x - gap)], [max(i, b.x + gap), j]])).filter(([i, j]) => j >= i);
    }
    for (let [i, j] of areas) {
      if (j < i) continue;
      let x = cl(desired, i, j);
      ret.push({ x, base: y, place: label, left: i - pad, right: j + pad });
    }
  }
  return ret;
}
function snap(a, x, y) {
  let choices = places(a, x), best = null, score = 1e8;
  for (let q of choices) {
    let dy = q.base - y, dx = q.x - x;
    let s = Math.hypot(dx, dy * 1.17);
    if (s < score && abs(dy) < (q.place === "地板" ? 89 : 96) && abs(dx) < 104) {
      best = q;
      score = s;
    }
  }
  return best;
}
function finger(e2) {
  let b = game.getBoundingClientRect();
  return [(e2.clientX - b.left) / b.width * 1600, (e2.clientY - b.top) / b.height * 800];
}
function fingerWorld(x, y) {
  let a = camera;
  return [800 + (x - 800 + a.x + a.dx) / a.z, 400 + (y - 400 + a.y + a.dy) / a.z];
}
function takeStart(e2, a, x, y) {
  shutCold();
  let [u, v2] = finger(e2);
  out.setPointerCapture(e2.pointerId);
  woodAbort();
  moving = { a, pid: e2.pointerId, sx: u, sy: v2, u, v: v2, x: a.x, base: a.base, tilt: 0, vel: 0, start: t, held: false, offsetX: a.x - x, offsetY: a.base - y, originX: player };
  target = hoverItem = selectItem = "";
  goal = player;
  focusOn = null;
  reach = null;
  focusObject = "";
  moving.holdCamera = [camera.x, camera.y, camera.z];
  moving.sample = e2.timeStamp;
  moving.tiltAim = 0;
  moving.a.fall = null;
  mark("");
  keys.clear();
}
function nearEnough(x) {
  return abs(x - player) > 29 * actorScale && abs(x - player) < 94 * actorScale;
}
function takeLift(m) {
  m.lift = t;
  m.held = true;
  acted = 1;
  lastClick = t;
  cameraHold = t;
  hint("拖到亮起的空位　·　松手放下");
  mark("");
  $("shade").classList.add("on");
  out.style.cursor = "grabbing";
  moveAudio(m.a.id, "lift");
  if (nearEnough(m.a.x)) facing = m.a.x >= player ? 1 : -1;
}
function takeMove(e2) {
  let m = moving;
  if (!m || e2.pointerId !== m.pid) return;
  let [u, v2] = finger(e2);
  const diff = e2.timeStamp - m.sample;
  if (diff > 0 && Math.abs(u - m.u) > 0.1) {
    m.tiltAim = cl((u - m.u) / max(7, diff) * 0.019, -0.058, 0.058);
    m.sample = e2.timeStamp;
  }
  m.u = u;
  m.v = v2;
  if (!m.held && Math.hypot(u - m.sx, v2 - m.sy) > (e2.pointerType === "touch" ? 13 : 7)) takeLift(m);
  if (m.held) updateCarry(m);
}
function updateCarry(m) {
  let [x, y] = fingerWorld(m.u, m.v);
  m.x = cl(x + m.offsetX, 45, 1555);
  m.base = cl(y + m.offsetY, m.a.h + 13, 777);
  m.spot = snap(m.a, m.x, m.base);
  m.raise = ease((t - m.lift) / 0.145);
  m.scale = 1 + 0.048 * m.raise;
}
function animateLanding(a, x, y, tilt2, delay = 0, z = 1) {
  let d = Math.hypot(a.x - x, a.base - y);
  a.fall = { x, y, tilt: tilt2, start: t + delay, z, duration: cl(0.17 + d * 38e-5, 0.18, 0.66), height: cl(d * 0.043, 1.4, 19) };
}
function ripple(a, before) {
  if (a.id === "tape" && a.place === "床尾" || a.place === "床头" && abs(a.x - 345) < 100) pet = t;
  if ((a.place === "窗台" || a.place === "书桌") && a.id === "plant") keeps.plantPlaced = true;
}
function placeIt(a, q, x, y, tilt2, undo = false, z = 1) {
  if (!undo) {
    arrivals.push({ a, x: a.x, base: a.base, place: a.place });
    if (arrivals.length > 60) arrivals.shift();
  }
  Object.assign(a, { x: q.x, base: q.base, place: q.place });
  restoreSpot(a);
  animateLanding(a, x, y, tilt2, 0, z);
  let s = byId(a.id);
  reach = null;
  goal = player;
  target = "";
  acted = 1;
  lastClick = t;
  hoverItem = selectItem = "";
  focusOn = null;
  cinemaTime = t + 0.03;
  cameraHold = t + 0.16;
  if (!undo && nearEnough(a.x)) facing = a.x > player ? 1 : -1;
  let duration = a.fall.duration, fall = a.fall;
  soon(duration, () => {
    if (fall === a.fall && (!moving || moving.a !== a)) moveAudio(a.id, "place");
  });
  a.greeted = 0;
  showUndo();
  ripple(a);
  if (!undo) hintFind({ family: "letter", plant: "carbon", tape: "liner" }[a.id]);
}
function takeEnd(e2, cancel = false) {
  let m = moving;
  if (!m || e2 && m.pid !== e2.pointerId) return;
  let a = m.a;
  if (e2 && !cancel) takeMove(e2);
  moving = null;
  out.style.cursor = "default";
  hint("");
  mark("");
  if (!m.held) {
    if (!cancel) goItem(a.id);
    return;
  }
  if (!cancel && m.spot && m.u >= -10 && m.u <= 1610 && m.v >= -10 && m.v <= 810 && Math.hypot(a.x - m.spot.x, a.base - m.spot.base) > 5) {
    placeIt(a, m.spot, m.x, m.base - 8 * m.raise, m.tilt, false, m.scale);
  } else {
    reach = null;
    animateLanding(a, m.x, m.base - 8 * m.raise, m.tilt, 0, m.scale);
    moveAudio(a.id, "return");
    cameraHold = t + 0.25;
    lastClick = t;
  }
}
function undoOne() {
  if (moving || fixtureHand || viewing || paused || phase !== "intro" || !arrivals.length || t < inputLock) return;
  woodAbort();
  let k = arrivals.pop(), a = k.a;
  if (k.chair) {
    showUndo();
    planChair(k.x, false, true);
    return;
  }
  placeIt(a, k, a.x, a.base, -0.06, true);
}
$("undo").onclick = undoOne;
function travelTick() {
  if (moving) {
    if (!moving.held && t - moving.start > 0.47) takeLift(moving);
    if (moving.held) {
      moving.tilt = mix(moving.tilt, moving.tiltAim, 1 - Math.exp(-dt * 15));
      moving.tiltAim *= Math.exp(-dt * 12);
      updateCarry(moving);
    }
  }
}
function drawPortable(a, x, base, tilt2, scaleFactor, light2, shadowAt) {
  let k = a.id;
  S();
  tr(x, base);
  rot(tilt2);
  scale(scaleFactor);
  if (light2 > 0) {
    glow(0, -a.h * 0.55, a.w * 0.6 + 18, "#ffc061", light2 * 0.21);
  }
  if (k === "phone" && !outcome && t % 8 < 0.41) tr(sin(t * 57) * 1.4, 0);
  c.drawImage($("bg-sprites"), a.u, a.v, a.a, a.b, -a.w * 0.5, -a.h, a.w, a.h);
  if (k === "plant" && keeps.watered) {
    for (let i = 0; i < 8; i++) {
      let u = -6 + 34 * cos(i * 2.7), v2 = -65 + 22 * sin(i * 7.2);
      e("#ddf7efa5", u, v2, 1.65, 2.5);
      e("#fffddd", u - 0.5, v2 - 0.8, 0.87);
    }
  }
  if (k === "mic") {
    e("#eb421b", 0, -21, 1.7);
    if (outcome) glow(0, -21, 9, "#ff4135", 0.45 + 0.28 * sin(t * 3.7));
  }
  if (k === "phone") {
    if (outcome) {
      rect("#233337f5", -10, -49, 20, 40);
      rect("#fffcce47", -8, -47, 11, 1);
    } else {
      let j = 0.5 + 0.5 * cos(t * 4.38);
      glow(0, -26, 62, "#95f7e1", 0.2 + j * 0.26);
      e("#9c321b", 11, -46, 5.8);
      e("#ff5538", 11, -47, 5.4);
      e("#fffad3", 11, -47, 1.9);
      if (j > 0.08) {
        S();
        c.globalAlpha = 0.62 * j;
        l("#fff7c9", 1.75, "M19 -42q7 10 0 20M23 -46q11 13 0 28");
        R();
      }
    }
  }
  R();
}
function stationaryProps(onFloor = false) {
  for (let a of loose) {
    if (a.place === "地板" !== onFloor) continue;
    if ((moving == null ? void 0 : moving.held) && a === moving.a) continue;
    let x = a.x, y = a.base, ang = 0, z = 1;
    if (a.fall) {
      let f = (t - a.fall.start) / a.fall.duration;
      if (f < 1) {
        let q = ease(f);
        x = mix(a.fall.x, x, q);
        y = mix(a.fall.y, y, q) - sin(PI * q) * a.fall.height;
        ang = a.fall.tilt * (1 - q) + 0.06 * sin(PI * q);
        z = mix(a.fall.z, 1, q);
      } else if (f < 1.7) {
        ang = -9e-3 * sin((f - 1) * 9) * (1 - (f - 1) / 0.7);
        y -= 0.65 * abs(sin((f - 1) * 5)) * (1 - (f - 1) / 0.7);
      } else a.fall = null;
    }
    let id = a.id;
    if (hoverItem === id && !target && !moving && !viewing) {
      z += 8e-3;
    }
    S();
    c.globalAlpha = cl(1 - abs(a.base - y) / 85, 0, 1);
    e("#31180f47", x - 4, a.base - 1, a.w * 0.58, 4.5);
    e("#2c151295", x, a.base - 1, a.w * 0.43, 2.2);
    R();
    drawPortable(a, x, y, ang, z, hoverItem === id || selectItem === id ? 1 : 0);
  }
}
function heldProps() {
  let m = moving;
  if (!(m == null ? void 0 : m.held)) return;
  let a = m.a, q = m.spot;
  depth(1, () => {
    for (let s of places(a, m.x)) {
      let lit = q && q.base === s.base && q.x === s.x;
      S();
      c.globalAlpha = lit ? 0.96 : 0.37;
      if (lit) {
        glow(s.x, s.base, 1.25 * a.w + 30, "#ffe5a1", 0.33, 0.13);
        e("#4127127f", s.x, s.base, a.w * 0.52, 4);
        l("#fff1ba", 2.9, "M" + (s.x - a.w * 0.38) + " " + s.base + "q" + a.w * 0.38 + " 5 " + a.w * 0.76 + " 0");
      } else line("#fff7c7", 1.7, s.left + 4, s.base, s.right - 4, s.base);
      R();
    }
    drawPortable(a, m.x, m.base - 8 * m.raise, m.tilt, m.scale, 0.62);
  });
  hint(q ? "放到" + q.place + "　·　松手放下" : "拖到亮起的空位　·　松手放回原处");
}
function handReach(id, when) {
  let s = byId(id);
  if (id === "cat" || id === "pc" || id === "window" || id === "lamp") return;
  const a = movable(id);
  reach = { x: s.x, y: a ? a.base - min(a.h * 0.41, 27) : s.y, start: t + 0.04, length: when };
}
let focusObject = "", framing = -20, uncoverAt = -20;
function cameraInRoom() {
  if (phase !== "intro") return;
  if (moving) {
    if (!moving.held || !moving.holdCamera || (moving == null ? void 0 : moving.u) > 69 && (moving == null ? void 0 : moving.u) < 1531) {
      aim(...moving.holdCamera, 6.7);
    } else {
      moving.holdCamera = [0, 8, 1.032];
      aim(...moving.holdCamera, 4.2);
    }
    return;
  }
  if (fixtureHand || reveal) {
    aim(0, 8, 1.032, moving ? 5.8 : 3.35);
    return;
  }
  if (!viewing && chilly()) {
    aim(384, 199, 1.96, 2.7);
    return;
  }
  let focus = byId(viewing || focusObject);
  if (focus && (viewing || t - framing < 0.63)) {
    let z2 = focus.id === "leftovers" || focus.id === "pops" ? 2.11 : focus.id === "window" ? 1.48 : focus.id === "cat" ? 1.36 : 1.3;
    aim(cl((focus.x - 800) * 0.56, -797 * (z2 - 1), 797 * (z2 - 1)), cl((focus.y - 400) * 0.4, 66, 97), z2, 4.6);
    return;
  }
  let walking = cl(abs(goal - player) / 81), post = cl(1 - (t - cinemaTime) / 2.1), wr = cl(1 - (t - uncoverAt) / 2.4);
  let z = 1.059 + 0.1 * max(walk, walking) + 0.047 * max(post, wr);
  let span = (z - 1) * 800 - 5;
  let focusX = (player - 800) * 0.23 + cl(goal - player, -149, 149) * 0.24 + driftLook.x * 13;
  let x = cl(focusX, -span, span);
  let y = 14 + (z - 1) * 260 + driftLook.y * 6;
  if (phase === "intro" && since < 3.2 && !acted) {
    z += 0.05 * (1 - ease(since / 3.2));
    y += 13 * (1 - ease(since / 3.2));
  }
  aim(x, cl(y, 6, (z - 1) * 400 - 4), z, 3.45);
}
function beginInspect(id) {
  focusObject = id;
  framing = t;
  showUndo();
  if (id === "lamp") return;
  let box = $("artifact"), s = byId(id), pos = project(s.x, s.y);
  let x = (pos[0] - 800) / 48, y = (pos[1] - 400) / 24;
  let start = "translate(" + x + "%," + y + "%) scale(.71) rotate(" + (x > 0 ? -1.6 : 1.6) + "deg)";
  if (box.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    box.getAnimations().forEach((a) => a.cancel());
    box.animate([{ transform: start, opacity: 0 }, { opacity: 1, offset: 0.49 }, { transform: "none", opacity: 1 }], { duration: 474, easing: "cubic-bezier(.2,.59,.26,1)", fill: "none" });
  }
}
function endInspect(id) {
  if (id === "drawer") drawer.open = false;
  focusObject = "";
  uncoverAt = t;
  showUndo();
  let s = byId(id);
  if (!s || id === "lamp") return;
  if (movable(id)) {
    let a = movable(id);
    animateLanding(a, a.x, a.base - 5, 0.014);
    moveAudio(id, "place");
  }
}
function windowsOutside() {
  const scene = $("bg-empty");
  let dx = cl(camera.x * 0.11 + 8 * driftLook.x, -23, 23), dy = cl(camera.y * 0.052 + 2 * driftLook.y, -7, 7);
  let fall = 0.05 + 0.045 * (0.4 + sin(0.66 * t) * 0.41);
  function layerCrop(x, y, w, h, mask) {
    S();
    c.clip(new Path2D(mask));
    let z = 1.19 + min(0.076, (camera.z - 1) * 0.3);
    tr(x + w / 2 + dx * 0.56 + sin(0.42 * t) * 1.65, y + h / 2 + dy * 0.46);
    scale(z);
    tr(-x - w / 2, -y - h / 2);
    c.drawImage(scene, 0, 0, W, H);
    R();
  }
  layerCrop(624, 231, 154, 245, "M629 231H777V398H669V473H611L622 319Z");
  layerCrop(792, 231, 116, 245, "M792 231H905V470H800V397H792V231Z");
  layerCrop(1148, 230, 161, 239, "M1148 231H1308V421Q1275 418 1265 457L1217 456Q1195 402 1148 425Z");
  layerCrop(1323, 230, 123, 239, "M1324 231H1444V466H1331L1324 439Z");
}
;
const deskSeat = { x: 770, v: 0 }, pend = { theta: 0, v: 0 }, drawer = { pos: 0, open: false };
const findings = { stub: "chair", letter: "family", carbon: "plant", liner: "tape" };
const stripIDs = ["stub", "letter", "carbon", "liner", "memo"];
let pushPlan = null, fixtureHand = null, chairCoast = 0, drawChairHand = 0, windAt = -90, showFound = "", foundAt = -50;
spots.push(...[
  ["chair", "藤椅", 770, (seatTop + seatFloor) / 2, 109 * seatScale, seatFloor - seatTop, 770 - pushGap],
  ["bulbs", "床头灯串", 279, 222, 342, 32, 224],
  ["curtain", "窗帘", 581, 316, 55, 221, 638],
  ["memo", "口袋本", 918, 504, 40, 36, 854],
  ["stub", "掉在桌下的照片", 771, 666, 66, 39, 707],
  ["letter", "折起来的信", 349, 361, 64, 30, 273],
  ["carbon", "一张复写联", 613, 501, 81, 34, 555],
  ["liner", "磁带内页", 203, 510, 84, 41, 266]
].map(([id, name, x, y, w, h, stop]) => ({ id, name, x, y, w, h, stop })));
function showing(s) {
  if (s.id === "cassette") return orange.away;
  if (s.id === "cat") return true;
  const flag = coldVisible(s);
  if (flag != null) return flag;
  let cover = findings[s.id];
  if (!cover) {
    if ((s.id === "list" || s.id === "drawer") && abs(deskSeat.x - s.x) < seatHalf + 13) return false;
    if (!movable(s.id) && !["lamp", "chair"].includes(s.id) && nearestLoose(s.x, s.y)) return false;
    return true;
  }
  let q = byId(cover);
  if (cover === "chair" && abs(deskSeat.x - s.x) < seatHalf + 30) return false;
  if (cover !== "chair" && abs(q.x - s.x) < 0.48 * (q.w + s.w) && abs(q.y - s.y) < q.h / 2 + s.h / 2) return false;
  return !loose.some((a) => abs(a.x - s.x) < 0.45 * (a.w + s.w) && a.base > s.y - 7 && a.base - a.h < s.y + 7);
}
function visibleSpots() {
  return spots.filter(showing);
}
function hintFind(id) {
  if (!id || seen.has(id) || !showing(byId(id))) return;
  showFound = id;
  foundAt = t;
}
function restartFurniture(stay) {
  if (!stay) {
    deskSeat.x = 770;
    pend.theta = pend.v = 0;
    windAt = -90;
  }
  deskSeat.v = 0;
  fixtureHand = pushPlan = null;
  chairCoast = drawChairHand = 0;
  drawer.pos = 0;
  drawer.open = false;
  showFound = "";
  foundAt = -50;
  framing = -90;
  uncoverAt = -90;
  focusObject = "";
  byId("chair").x = deskSeat.x;
}
function fixtureStart(e2, id) {
  shutCold();
  reach = null;
  let [u, v2] = finger(e2);
  fixtureHand = { id, pid: e2.pointerId, u, v: v2, offset: deskSeat.x - local(e2)[0], xo: deskSeat.x, wander: false };
  if (id === "chair") woodBegin();
  goal = player;
  target = selectItem = hoverItem = "";
  focusOn = focusObject = "";
  keys.clear();
  mark("");
  hint("");
  out.setPointerCapture(e2.pointerId);
}
function fixtureMove(e2) {
  let f = fixtureHand;
  if (!f || e2.pointerId !== f.pid) return;
  let [u, v2] = finger(e2);
  if (abs(u - f.u) > 6) f.wander = true;
  if (!f.wander) return;
  out.style.cursor = "grabbing";
  let x = local(e2)[0];
  if (f.id === "lamp") {
    let r = cl((836 - x) / 186, -0.165, 0.165);
    pend.v = cl((r - pend.theta) * 9, -0.38, 0.38);
    pend.theta = r;
    return;
  }
  f.dest = cl(x + f.offset, 146 + pushGap, 1452 - pushGap);
  if (abs(f.dest - f.xo) >= 12) planChair(f.dest, true);
}
function fixtureEnd(e2, cancel = false) {
  let f = fixtureHand;
  if (!f || e2 && e2.pointerId !== f.pid) return;
  if (e2 && !cancel && f.id === "chair" && f.wander) fixtureMove(e2);
  fixtureHand = null;
  out.style.cursor = "default";
  if (cancel) {
    woodAbort();
    return;
  }
  if (f.id === "lamp") {
    if (!f.wander) lightSwitch();
    return;
  }
  if (!f.wander || !pushPlan) planChair(autoDestination(), false);
  else pushPlan.held = false;
}
function autoDestination() {
  return abs(deskSeat.x - 770) < 85 ? player < deskSeat.x ? 940 : 495 : 770;
}
function woodBegin() {
  if (pushPlan) {
    pushPlan = null;
    drawChairHand = 0;
    deskSeat.v = 0;
    goal = player;
  }
}
function woodAbort() {
  if (pushPlan) {
    pushPlan = null;
    goal = player;
    deskSeat.v = 0;
    drawChairHand = 0;
    hint("");
  }
}
function planChair(dest, hold = false, undo = false) {
  if (phase !== "intro" || viewing) return;
  let direction = dest >= deskSeat.x ? 1 : -1;
  if (pushPlan && hold) {
    pushPlan.dest = dest;
    return;
  }
  woodBegin();
  acted = 1;
  lastClick = t;
  hoverItem = selectItem = target = "";
  focusObject = focusOn = "";
  keys.clear();
  mark("");
  pushPlan = { dest, dir: direction, held: hold, stage: "approach", origin: deskSeat.x, time: t, undo, started: false };
  goal = deskSeat.x - direction * pushGap;
}
function standAside() {
  let task = pushPlan;
  if (!task) return;
  let d = task.dir;
  if (task.stage === "approach") {
    goal = deskSeat.x - d * pushGap;
    if (abs(player - goal) < 1.5) {
      facing = d;
      player = goal;
      task.stage = "set";
      task.time = t;
    }
    return;
  }
  facing = d;
  if (task.stage === "set") {
    drawChairHand = ease((t - task.time) / 0.27);
    if (drawChairHand >= 1) {
      task.stage = "push";
      task.time = t;
    }
  } else if (task.stage === "push") {
    let dx = task.dest - deskSeat.x;
    if (dx * d < -12) {
      drawChairHand = 0;
      task.dir = -d;
      task.stage = "approach";
      task.time = t;
      deskSeat.v = 0;
      return;
    }
    let v2 = cl(dx * 9, -188, 188);
    deskSeat.v = mix(deskSeat.v, v2, 1 - Math.exp(-dt * 12));
    let delta = Math.sign(dx) * min(abs(dx), dt * abs(deskSeat.v));
    if (abs(delta) > 0.025 && !task.started) {
      task.started = true;
      woodSound("push");
      if (!task.undo) {
        arrivals.push({ chair: true, x: task.origin });
        showUndo();
      }
    }
    deskSeat.x += delta;
    byId("chair").x = deskSeat.x;
    player = goal = deskSeat.x - pushGap * d;
    stride += abs(delta) / (stepRadius * actorScale * 0.76);
    if (abs(dx) < 1.35 && !task.held) {
      task.stage = "release";
      task.time = t;
      deskSeat.v = 0;
      woodSound("stop");
      chairCoast = t;
      if (abs(task.origin - 770) < seatHalf + 30) hintFind("stub");
      if (abs(deskSeat.x - 836) < 226) pend.v += 0.038 * d;
    }
    walk = mix(walk, cl(abs(deskSeat.v) / 182), cl(dt * 14));
  } else {
    drawChairHand = 1 - ease((t - task.time) / 0.33);
    if (t - task.time > 0.34) {
      pushPlan = null;
      lastClick = t;
    }
  }
}
function lightSwitch() {
  keeps.lit = !keeps.lit;
  pend.v += pend.theta > 0 ? -0.21 : 0.21;
  woodSound("lamp");
  lastClick = t;
  acted = 1;
  hoverItem = selectItem = "";
  mark("");
}
function roomSwitch(id) {
  if (id === "lamp") {
    lightSwitch();
    return;
  }
  if (id === "chair") {
    planChair(autoDestination());
    return;
  }
  if (id === "bulbs") {
    keeps.dimmed = !keeps.dimmed;
    woodSound("lamp");
  }
  if (id === "curtain") {
    keeps.opened = !keeps.opened;
    windAt = t;
    if (keeps.opened) {
      pend.v -= 0.11;
      Foley.train("near", 6.3);
    } else woodSound("stop");
  }
  mark("");
  lastClick = t;
  acted = 1;
  hoverItem = selectItem = "";
}
function furnitureTick() {
  if (!(fixtureHand == null ? void 0 : fixtureHand.wander) || fixtureHand.id !== "lamp") {
    let u = pend, wind = keeps.opened ? 28e-4 * sin(t * 2.3) + 19e-4 * sin(t * 1.72) : 0;
    const n = Math.ceil(dt / 0.012);
    for (let i = 0; i < n; i++) {
      let f = dt / n;
      u.v += f * (-15.4 * (u.theta - wind) - 1.67 * u.v);
      u.theta += u.v * f;
    }
    if (!wind && abs(u.v) + abs(u.theta) < 3e-4) u.theta = u.v = 0;
  }
  byId("lamp").x = 836 - 175 * sin(pend.theta);
  drawer.pos = mix(drawer.pos, drawer.open ? 1 : 0, 1 - Math.exp(-dt * 9));
  standAside();
}
function chairIndicator() {
  if (!pushPlan && !fixtureHand) return;
  if ((fixtureHand == null ? void 0 : fixtureHand.id) === "lamp") return;
  let dest = pushPlan == null ? void 0 : pushPlan.dest;
  if (dest) depth(1, () => {
    S();
    c.globalAlpha = 0.66;
    for (let dx of [-seatHalf, seatHalf]) {
      e("#482711b3", dest + dx, seatFloor, 13, 4);
      e("#fff6c5", dest + dx, seatFloor - 1, 7, 1.8);
    }
    R();
  });
}
function paintDiscoveries() {
  let closed = keeps.dimmed;
  if (closed) {
    for (let [x, y] of [[125, 215], [154, 224], [183, 231], [212, 236], [241, 238], [270, 240], [300, 240], [330, 238], [359, 236], [390, 231], [419, 224], [448, 216]]) {
      e("#391b0988", x, y, 9, 8.4);
      e("#724023", x, y, 6);
      e("#9e784c", x, y, 4.2, 5);
      e("#cca777", x - 1, y - 1.2, 1.42);
    }
    S();
    tr(280, 221);
    scale(1, 0.24);
    rect(grad(c.createRadialGradient(0, 0, 0, 0, 0, 242), ["#36191642", "#321a135d", "#351b0933", "#24150a00"]), -243, -243, 486, 486);
    R();
  }
  if (keeps.opened || t - windAt < 1.25) {
    let a = ease((t - windAt) / 0.91);
    if (!keeps.opened) a = 1 - a;
    S();
    tr(562, 222);
    c.globalAlpha = 0.94;
    let hem = 16 * a + 2.3 * a * sin(t * 2.1);
    let curtain = "M2 -30L43 -30Q47 67 " + (43 + hem) + " 131T" + (46 + hem * 1.45) + " 251Q" + (18 + hem) + " 262 2 252Z";
    p(hor(2, 71, "#9d7653", "#efd8ad", "#d9b187", "#fff1c5", "#b49978", "#fff2cf"), curtain);
    for (let i = 1; i <= 5; i++) {
      let u = 3 + i * 7.5;
      l("#fff8d452", 1.6, "M" + u + " -18Q" + (u + hem * 0.12) + " 125 " + (u + i * hem * 0.25) + " 248");
    }
    R();
  }
  S();
  tr(922, 506);
  rot(-0.07);
  p("#592310aa", "M-3 2L4 2Q5 9 3 17L.5 14L-3 18Z");
  p("#b33923", "M-4 0L2 0Q5 6 2 15L-1 12L-4 15Q-1 6 -4 0Z");
  l("#fb9163", 1.2, "M-3 .5Q-.5 6 -3 13");
  l("#ffd598", 0.8, "M-1 1L.2 5");
  R();
  for (let id of Object.keys(findings)) {
    let s = byId(id);
    if (!showing(s)) continue;
    S();
    tr(s.x, s.y);
    rot(id === "stub" ? -0.21 : id === "liner" ? 0.077 : -0.046);
    if (id === "stub") {
      e("#26130b9e", 1, 4, 33, 8);
      rect("#f9e8bd", -27, -10, 54, 19);
      let ph = $("bg-life");
      for (let j = 0; j < 3; j++) c.drawImage(ph, 50, 736, 507, 438, -24 + j * 16, -8, 14, 12);
      rect("#ae7632", -23, 6, 36, 1);
    } else if (id === "liner") {
      rect("#31201b83", -31, -10, 65, 27);
      rect("#f9e3b2", -34, -13, 66, 26);
      rect("#3f6561", -34, -13, 11, 26);
      rect("#c33928", -29, -13, 1.5, 26);
      for (let i = 0; i < 3; i++) line("#9f6540", 1, -16, -6 + 6 * i, 26 - i * 6, -6 + 6 * i);
      textAt("A", -29, 3, "bold 9px serif", "#f9e7c7");
    } else if (id === "letter") {
      rect("#976335", -29, -10, 58, 24);
      rect("#f8dfae", -29, -12, 57, 23);
      l("#a57c56", 1, "M-29 -11L0 4L28 -11M-29 10L-10 0M27 10L11 0");
      e("#a5422d", 0, 3, 4);
    } else {
      p("#47332288", "M-32 9l6 -12 49 -5 9 13Z");
      p("#add3c7", "M-34 6L-26 -9L25 -8L31 5Z");
      for (let i = 0; i < 3; i++) line("#4f7470", 0.9, -23, -6 + 4 * i, 19, -5 + 4 * i);
      e("#aa382f9f", 12, 1, 6, 3);
    }
    if (showFound === id && t - foundAt < 4) glow(0, 0, 44, "#ffe58a", 0.43 * ease((4 - t + foundAt) / 1.5), 0.68);
    R();
  }
  if (drawer.pos > 8e-3) {
    let d = drawer.pos;
    S();
    tr(615, 540);
    rect("#281414", -37, -6, 74, 30);
    p("#4d2917", "M-37 -6L38 -6L42 " + d * 25 + "L-41 " + d * 25 + "Z");
    rect("#f6e0c0", -27, -4, 47, 19 * d);
    rect("#c48758", -16, -2, 35, 13 * d);
    tr(0, 24 * d);
    scale(1 + 0.117 * d, 1);
    c.drawImage($("bg-empty"), 639, 590, 85, 39, -38, -8, 76, 34);
    R();
  }
}
;
function discoveredObject(id) {
  const el = $("artifact"), s = keeps.story || (keeps.story = { stub: 0, liner: 0, carbon: 0, letter: 0, memo: 0 });
  const red2 = "#b4402b", ink2 = "#38302a", blue = "#194765", sky = "#7ba99f", milk = "#fff1ce", gray = "#8a6a54", paper = "#f3e4c2";
  const I = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const G = (x, y, html, r = 0, sz = 1, attrs = "") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sz})" ${attrs}>${html}</g>`;
  const P = (d, fill = "none", stroke = "none", w = 1, a = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${a}/>`;
  const R2 = (x, y, w, h, f, r = 0, k = "none", t2 = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${k}" stroke-width="${t2}"/>`;
  const C = (x, y, r, f, k = "none", w = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${k}" stroke-width="${w}"/>`;
  const F = { s: '"Songti SC","STSong","SimSun",serif', h: '"Kaiti SC","STKaiti","KaiTi","FangSong",serif', m: '"Courier New",monospace', a: '"PingFang SC","Microsoft Yahei",sans-serif' };
  const T = (x, y, msg, size = 24, f = ink2, type = "s", weight = 500, anchor = "start", spacing = 1) => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family='${F[type]}' text-anchor="${anchor}" font-weight="${weight}" letter-spacing="${spacing}">${msg}</text>`;
  const mid = (x, y, msg, size, f, type, w, space) => T(x, y, msg, size, f, type, w, "middle", space);
  const L = (x, y, w, f = ink2, t2 = 1) => R2(x, y, w, t2, f);
  if (!discoveredObject.stock) {
    let cr = document.createElement("canvas"), g = cr.getContext("2d"), a = cr.width = cr.height = 224, px = g.createImageData(a, a), u = 3943;
    for (let i = 0; i < px.data.length; i += 4) {
      u = Math.imul(u, 1664525) + 1013904223 >>> 0;
      px.data[i] = px.data[i + 1] = px.data[i + 2] = u % 173;
      px.data[i + 3] = Math.floor(u / 4294967296 * 51);
    }
    g.putImageData(px, 0, 0);
    discoveredObject.stock = cr.toDataURL();
  }
  const grain = (x, y, w, h) => R2(x, y, w, h, "url(#stPaper)");
  const sh = (z) => `<g class="stShadow">${z}</g>`;
  const sheet = (x, y, w, h, f = paper) => R2(x + 3, y + 4, w, h, "#86735f") + R2(x, y, w, h, f) + R2(x, y, w, h, "url(#stAge)");
  const tape = (x, y, a) => G(x, y, P("M-84 -21H84l-5 9 6 6-6 8 6 8-6 5 3 7H-84l5-6-6-7 5-9-4-7 5-6Z", "#e2ca8eac") + I(11, (i) => P(`M${i * 14 - 78} -19l4 39`, "none", "#f9e7bf44", 4)), a);
  const stamp = (x, y, t2, f = red2) => G(x, y, R2(-64, -25, 128, 50, "none", 5, f, 3) + R2(-59, -20, 118, 40, "none", 3, f) + mid(0, 8, t2, 22, f, "s", 800), -9, 1, 'opacity=".84"');
  const cache = /* @__PURE__ */ new Map();
  function node(key) {
    if (!cache.has(key)) cache.set(key, el.querySelector("#st_" + key));
    return cache.get(key);
  }
  const part = (key, z, a = "") => `<g id="st_${key}" ${a}>${z}</g>`;
  const set = (key, k, v2) => node(key).setAttribute(k, v2);
  const move = (key, x, y, r = 0, z = 1, sy = z) => set(key, "transform", `translate(${x} ${y}) rotate(${r}) scale(${z} ${sy})`);
  const opacity = (key, v2) => set(key, "opacity", v2);
  function visible(k, v2) {
    let a = node(k).style, b = v2 ? "" : "none";
    if (a.display !== b) a.display = b;
  }
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease2(x, a = 0, b = 1) {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  const lerp = (a, b, q) => a + (b - a) * q, arc = (x) => Math.sin(x * Math.PI);
  const list = (x, y, rows, size = 29, color = blue, spacing = 51) => I(rows.length, (i) => T(x + 2 * Math.sin(i * 5), y + i * spacing, rows[i], size, color, "h"));
  const ruled = (x, y, w, n, d, f = "#8a8a6350") => I(n, (i) => L(x, y + i * d, w, f, 1.45));
  const chops = (x, y, f = red2) => G(x, y, C(0, 0, 62, "none", f, 3) + C(0, 0, 56, "none", f, 1) + mid(0, -22, "北　岸", 19, f, "s", 700) + L(-50, -13, 100, f, 2) + L(-50, 17, 100, f, 2) + mid(0, 9, "2025.08", 18, f, "m", 600) + mid(0, 40, "营业部", 16, f, "s", 600), -14, 1, 'opacity=".76"');
  const ticketFish = (x, y, z = 1) => G(x, y, P("M-84-3Q-46-48 19-17L49-4Q78-36 112-26Q93-5 87 0Q112 24 113 37Q87 43 50 10Q-36 55-84-3", blue) + P("M-46-15Q-16-47 23-42Q-3-30-12-17M-17 22Q3 43 29 50Q4 33 8 14", "#587c8e") + C(-61, -4, 6, milk) + C(-62, -4, 3, blue) + I(4, (i) => P(`M${-42 + i * 16}-14q15 7 0 17q15 7 0 16`, "none", "#b8ceb4", 2)) + I(3, (i) => C(-92 - 11 * (i % 2), -7 - 19 * i, 5 + i, "none", blue, 2)), 9, z);
  const redline = (x1, y1, x2, y2) => P(`M${x1} ${y1}L${x2} ${y2}`, "none", red2, 2.8);
  const pageTint = "url(#stAge)", paperGrain = "url(#stPaper)";
  const commands = {
    stub: ["翻开右半张", "把照片拼上", "一起翻过来", "重新分开"],
    liner: ["展开内页", "翻到 B 面", "揭开改字条", "折回去"],
    carbon: ["掀起第一联", "看背面", "用铅笔轻轻涂", "收好单子"],
    letter: ["翻到背面", "拆信", "取出信纸", "添一个泡泡", "把信装回去"],
    memo: ["打开本子", "翻开下页", "掀起便签", "合上"]
  }[id];
  const turns = (a, b, u) => lerp(a, b, ease2(u));
  function flip(name, u) {
    let turn2 = Math.cos(u * Math.PI);
    move(name, 0, -9 * arc(u), -3 * arc(u), Math.max(2e-3, Math.abs(turn2)), 1 + 0.025 * arc(u));
  }
  function ripple2(f, x, y, n, step) {
    return I(n, (i) => P(`M${x + i * step} ${y}q8-4 18 0t14 0`, "none", f, 2));
  }
  let art = "", pose = () => {
  }, duration = 820;
  if (id === "stub") {
    const print = R2(-298, -282, 596, 576, "#faf5e6") + `<svg x="-275" y="-257" width="550" height="485" style="width:550px;height:485px" viewBox="4 635 617 544" overflow="hidden"><image id="st_photo" width="1254" height="1254"/></svg>` + T(-263, 270, "北岸　八月三日", 23, gray, "h") + T(154, 268, "08.03", 23, gray, "m") + grain(-298, -282, 596, 576);
    let cut = -21, split = "M-21 -282l3 88 -5 161 6 132 -4 195";
    let masks = `<defs><clipPath id="st_cropL">${P(split + "H-298V-282Z", ink2)}</clipPath><clipPath id="st_cropR">${P(split + "H298V-282Z", ink2)}</clipPath><g id="st_all">${print}</g></defs>`;
    let front = '<use href="#st_all"/>';
    let rear = R2(-298, -282, 596, 576, "#f9eed7") + R2(-298, -282, 596, 576, pageTint) + ruled(-255, -109, 510, 6, 55);
    rear += part("words", list(-237, -117, ["妈说，别笑啊。", "刚数到二，她自己先笑了。", "", "多洗的那张，", "她夹在公交卡套里了。"], 31, blue, 55)) + stamp(175, 215, "加印一张") + grain(-298, -282, 596, 576);
    let right = part("rFront", front, 'clip-path="url(#st_cropR)"') + part("rBack", R2(-21, -282, 319, 576, paper) + R2(-21, -282, 319, 576, pageTint) + G(137, 0, stamp(0, -140, "北岸彩扩") + I(34, (i) => R2(-98 + i * 6, 174, 2 + i % 3, 37, gray)) + mid(0, 229, "4R   N N N    08.03", 17, gray, "m")) + grain(-21, -282, 319, 576));
    let pair = part("pair", part("left", sh(part("mom", front + P(split, "none", "#917b68", 1.5), 'clip-path="url(#st_cropL)"'))) + part("right", sh(right)) + P(split, "none", "#57442e54", 1.3, 'id="st_split"'));
    art = G(800, 350, masks + part("roll", pair + part("rear", sh(rear + tape(0, -241, 87) + tape(0, 206, 90)))), -3);
    pose = (u, a, b) => {
      let r = turns(a === 0 ? 1 : 0, b === 0 ? 1 : 0, u), join = turns(+(a >= 2), +(b >= 2), a === 3 ? ease2(u, 0.42, 1) : u), back = turns(+(a === 3), +(b === 3), a === 3 ? ease2(u, 0, 0.56) : u);
      flip("roll", back);
      visible("pair", back < 0.5);
      visible("rear", back >= 0.5);
      let d = 1 - join, wide = Math.max(2e-3, Math.abs(Math.cos(r * Math.PI)));
      move("left", -55 * d, -8 * d, -3 * d);
      move("right", 75 * d + 139 * (1 - wide), 6 * d - 26 * arc(r), 9 * d, wide, 1);
      visible("rFront", r < 0.5);
      visible("rBack", r >= 0.5);
      opacity("split", join);
    };
  }
  if (id === "liner") {
    let scenic2 = function() {
      let z = R2(-192, -253, 384, 506, blue) + R2(-173, -235, 346, 468, "none", 0, "#c7dabd", 2);
      z += T(-142, -152, "过江线", 54, milk, "s", 800, "start", 13) + T(-142, -102, "林夏　／　自录带", 22, milk, "h");
      z += C(63, 12, 68, "#f1b354") + R2(-192, 59, 384, 97, "#669f9d");
      z += I(8, (i) => ripple2("#c7dabd", -186 + i % 2 * 39, 67 + i * 10, 4, 84));
      z += I(8, (i) => R2(-192 + i * 49, 20, 42, 35, milk, 3) + R2(-188 + i * 49, 25, 33, 14, blue, 2));
      z += I(4, (i) => R2(-165 + i * 95, 56, 7, 77, "#142a3d")) + L(-192, 54, 384, ink2, 6) + R2(-192, 156, 384, 78, blue);
      z += T(-144, 207, "北岸    /    南岸", 23, milk, "s", 600) + T(87, 207, "C60", 25, milk, "m", 600) + grain(-192, -253, 384, 506);
      return z;
    }, page2 = function(side) {
      let accent = side ? red2 : blue;
      let z = R2(-190, -253, 380, 506, "#faeed5") + R2(-190, -253, 380, 506, pageTint) + R2(-156, -214, 69, 68, accent, 8);
      z += mid(-121, -165, side ? "B" : "A", 53, milk, "m", 700) + T(-63, -164, side ? "南岸" : "北岸", 37, accent, "s", 700) + T(84, -175, "30 min", 17, accent, "m", 600);
      z += L(-155, -126, 309, accent, 3) + ruled(-155, -59, 310, 6, 52);
      z += list(-146, -66, side ? ["06.24　南岸", "出站口卖栀子花的阿姨", "下班的人出站", "", "19:08　手机录的", "没发出去。"] : ["06.17　家里", "水龙头滴水", "橘子打呼噜", "", "06.20　桥下", "自行车铃，太近了。"], 24, blue, 52);
      return z + grain(-190, -253, 380, 506);
    };
    var scenic = scenic2, page = page2;
    let middle = R2(-41, -253, 82, 506, "#d9b36f") + R2(-41, -253, 82, 506, "url(#stFold)") + G(0, 0, mid(0, 9, "过 江 线　　林 夏　　06", 26, blue, "s", 700), 90) + grain(-41, -253, 82, 506);
    let soundNote = sheet(-192, -253, 384, 506, "#ebd7aa") + T(-147, -161, "06.24　　19:08", 26, blue, "m", 600) + L(-151, -125, 300, red2, 2);
    soundNote += I(52, (i) => {
      let d = 3 + Math.pow(Math.sin(i * 0.19), 2) * (18 + 14 * Math.sin(i * 3.4));
      return R2(-151 + i * 5.8, -57 - d, 3.4, d * 2, blue, 2);
    });
    soundNote += T(79, 7, "00:09", 22, gray, "m") + list(-150, 81, ["“我今天也到南岸了。", "　你吃饭了没？”"], 28, blue, 53) + grain(-192, -253, 384, 506);
    const patch = R2(-171, -77, 342, 154, "#f9dc94") + T(-136, -6, "空白", 34, gray, "h") + T(-18, 42, "可以重录。", 24, gray, "h") + grain(-171, -77, 342, 154) + tape(0, -76, 1);
    let face = G(-232, 0, scenic2()) + middle + G(231, 0, page2(0));
    let back = G(-232, 0, page2(1)) + middle + G(231, 0, soundNote) + part("patch", sh(patch));
    art = G(800, 356, part("flip", sh(part("front", part("cover", scenic2()) + part("wing", middle + G(231, 0, page2(0)))) + part("back", back))), -3);
    pose = (u, a, b) => {
      let expand = turns(+(a !== 0), +(b !== 0), a === 3 ? ease2(u, 0.39, 1) : u), turn2 = turns(+(a >= 2), +(b >= 2), a === 3 ? ease2(u, 0, 0.56) : u);
      move("cover", -232 * expand, 0);
      move("wing", 192 - 191 * expand, 0, 0, Math.max(1e-3, expand), 1);
      visible("wing", expand > 0);
      flip("flip", turn2);
      visible("front", turn2 < 0.5);
      visible("back", turn2 >= 0.5);
      let v2 = turns(+(a === 3), +(b === 3), u);
      move("patch", -234 - 354 * v2, 162 + 5 * v2 - 52 * arc(v2), -2 - 23 * v2, 0.99 - 0.26 * v2);
    };
  }
  if (id === "carbon") {
    let receipt2 = function(copy) {
      let f = copy ? "#3f5e84" : "#8a4838", z = sheet(-408, -247, 816, 494, copy ? "#cfddce" : "#efe2b9");
      z += I(16, (i) => C(-390, -216 + i * 29, 7, "#766859") + C(389, -216 + i * 29, 7, "#766859"));
      z += P("M-373-241V239M371-241V239", "none", gray, 1.4, 'stroke-dasharray="5 5"');
      z += mid(0, -175, "巷 口 招 牌 店", 43, f, "s", 800) + L(-161, -155, 322, f, 2) + L(-161, -148, 322, f) + T(194, -173, "No. 08064", 22, red2, "m", 600);
      z += T(-340, -100, "北岸区电影放映站", 26, f, "h", 600) + T(130, -100, "八月六日", 24, f, "h");
      z += R2(-342, -74, 682, 207, "none", 0, f, 2) + ruled(-342, -25, 684, 3, 53, f) + R2(11, -74, 1.4, 155, f) + R2(160, -74, 1.4, 155, f);
      z += T(-308, -40, "项目", 22, f) + T(58, -40, "数量", 22, f) + T(218, -40, "备注", 22, f);
      z += T(-311, 13, "《蓝鱼》灯箱画面", 29, f, "h") + T(43, 13, "一张", 27, f, "h") + T(180, 13, "售票口旁", 27, f, "h");
      z += T(-310, 64, "上门安装", 27, f, "h") + T(48, 64, "一次", 27, f, "h") + T(-312, 118, "尾款已结清", 24, f, "h");
      z += T(-337, 193, "安装人　周遥", 29, f, "h") + T(-42, 193, "收款人　高琦", 29, f, "h") + G(261, 149, chops(0, 0, copy ? f : red2), -12, 0.9);
      z += G(346, 29, mid(0, 0, copy ? "第二联　存根" : "第一联　客户", 17, f, "s", 600), 90);
      if (!copy) {
        z += C(-183, 181, 179, "#c4964936", "#ad76343b", 7) + C(-183, 181, 171, "#f8edc840", "#96713e3d", 2) + R2(-356, 141, 523, 78, "#eee1b6a0");
        z = `<svg x="-408" y="-247" width="816" height="494" style="width:816px;height:494px" viewBox="-408 -247 816 494" overflow="hidden">${z}</svg>`;
      }
      return z + grain(-408, -247, 816, 494);
    };
    var receipt = receipt2;
    const note = list(-206, -57, ["老婆，", "小满我接回家了。", "下班别再去宠物店了。", "　　　　　　　遥"], 34, "#494638", 64);
    let trace = I(231, (i) => P(`M${-243 + i * 2.42} ${-93 - 12 * Math.sin(i * 0.51) - 6 * Math.cos(i * 4)}q-13 88 ${-48 + 7 * Math.sin(i * 1.73)} ${247 + 14 * Math.sin(i * 3.4) + 5 * Math.cos(i)}`, "none", i % 3 ? "#615a492b" : "#48332525", 4.8));
    let rear = sheet(-408, -247, 816, 494, "#d8dfc8") + I(16, (i) => C(-390, -216 + i * 29, 7, "#766859") + C(389, -216 + i * 29, 7, "#766859")) + G(0, 0, note, 0, 1, 'opacity=".074"') + grain(-408, -247, 816, 494);
    rear += part("rub", trace + note, 'clip-path="url(#st_scratch)"');
    const pen = P("M0 0L31-10H320V10H31Z", "#c26c39", "#6f422d", 2) + P("M0 0L33-10V10Z", "#f0bd77") + P("M0 0L12-4V4Z", ink2) + L(34, -6, 284, "#f6ab61", 5) + R2(297, -10, 12, 20, "#bb965f");
    art = G(800, 354, `<defs><clipPath id="st_scratch"><path id="st_mark"/></clipPath></defs>` + part("first", sh(receipt2(false))) + part("copy", sh(part("obv", receipt2(true)) + part("rev", rear))) + part("pen", sh(pen)), -3);
    duration = 940;
    pose = (u, a, b) => {
      let v2 = turns(+(a !== 0), +(b !== 0), a === 3 ? ease2(u, 0.45, 1) : u), side = turns(+(a >= 2), +(b >= 2), a === 3 ? ease2(u, 0.1, 0.6) : u);
      let sep = arc(v2), q = turns(+(a === 3), +(b === 3), a === 3 ? ease2(u, 0, 0.49) : u);
      move("first", -16 - 135 * v2 - 350 * sep, 12 + 8 * v2 - 12 * sep, -1 - 7 * v2, 0.98 - 0.16 * v2);
      move("copy", 8 + 79 * v2 + 340 * sep, 3 - 8 * v2, -3 + 5 * v2, Math.max(3e-3, Math.abs(Math.cos(side * Math.PI))), 1);
      visible("obv", side < 0.5);
      visible("rev", side >= 0.5);
      let parent = node("first").parentNode;
      if (v2 < 0.5 && parent.firstElementChild !== node("copy")) parent.insertBefore(node("copy"), node("first"));
      else if (v2 >= 0.5 && parent.firstElementChild !== node("first")) parent.insertBefore(node("first"), node("copy"));
      set("mark", "d", `M-325-200H${-315 + 652 * q}V200H-325Z`);
      visible("pen", b === 3 && q > 0 && q < 1);
      move("pen", -220 + 642 * q, 10 - 118 * Math.sin(q * 19 * Math.PI), -32);
    };
  }
  if (id === "letter") {
    const env = sheet(-373, -214, 746, 428, "#ddb376");
    let addr = env + I(6, (i) => R2(-315 + i * 51, -168, 38, 45, "none", 0, red2, 2)) + T(-290, -35, "北岸区电影放映站", 33, blue, "h") + T(-135, 62, "美工　林夏　收", 39, blue, "h") + L(-293, -16, 446, gray) + L(-145, 85, 418, gray);
    addr += G(256, -127, R2(-68, -65, 136, 130, milk, 0, gray, 5) + R2(-57, -54, 114, 109, sky) + C(0, -5, 46, "#eddbad") + ticketFish(0, 5, 0.45), 4) + chops(177, -119, ink2);
    addr += T(116, 171, "门卫转交", 27, gray, "h") + grain(-373, -214, 746, 428);
    const under = env + P("M-370-206H370V120H-370Z", "#a27346");
    const top = P("M-373-202L-30 24Q0 41 30 24L373-202V214H-373Z", "#dfb779", gray, 1.4) + P("M-371 213L-62-4Q0-38 62-4L373 214Z", "#dfb477", gray, 1.8) + grain(-373, -206, 746, 420);
    const flap = P("M-373 0H373L21 234Q0 246-21 234Z", "#e6bf80", gray, 1.5) + P("M-335 12H335L14 218Q0 228-14 218Z", "#d8a467") + P("M-312 11H312L14 197Q0 207-14 197Z", "#e6bf80") + C(0, 192, 27, red2, milk, 1.8) + mid(0, 200, "吴", 22, milk, "s", 700);
    let letter = sheet(-286, -285, 572, 570, "#fff5d8") + L(-255, -243, 509, red2, 2) + L(-255, -237, 509, red2) + ruled(-254, -168, 508, 7, 50, "#bf593b66");
    letter += list(-224, -178, ["林师傅：", "　门口那张蓝鱼，我外孙女", "天天要去看。她说鱼只吐了", "三个泡泡，她四岁，得有四个。", "　换海报的时候，能不能给她", "留一张？", "　　　　　门口看车的老吴"], 28, blue, 50);
    letter += L(-286, -8, 572, "#76543724", 6) + L(-286, -2, 572, "#fffbe8", 3) + ticketFish(79, 217, 0.96) + grain(-286, -285, 572, 570);
    const extraRing = `<circle id="st_bubble" cx="-40" cy="143" r="10" fill="none" stroke="${blue}" stroke-width="3" pathLength="1"/>`;
    const reply = part("reply", sh(R2(-106, -45, 212, 90, "#ffe58a") + grain(-106, -45, 212, 90) + mid(0, 16, "老吴　留一张", 26, ink2, "h") + tape(-6, -44, 1)));
    const pen = P("M0 0L38 -12H287Q304 0 287 12H38Z", blue) + P("M0 0L35-10V10Z", "#d5b176") + P("M0 0L10 -4V4Z", blue) + L(50, -8, 230, "#658dac", 5) + R2(250, -12, 10, 24, "#cfb66a");
    let sheetGroup = part("letter", sh(letter + extraRing));
    art = G(800, 358, part("turn", part("front", sh(addr)) + part("back", part("envBack", sh(under)) + part("lid", sh(flap)) + sheetGroup + part("open", sh(top)) + part("shut", sh(flap)))) + reply + part("nib", sh(pen)), -2);
    duration = 930;
    pose = (u, a, b) => {
      let ret = a === 4, f = turns(+(a >= 1), +(b >= 1), ret ? ease2(u, 0.54, 1) : u), v2 = turns(+(a >= 2), +(b >= 2), ret ? ease2(u, 0.28, 0.79) : u);
      let q = turns(+(a >= 3), +(b >= 3), ret ? ease2(u, 0, 0.55) : u), p2 = turns(+(a >= 4), +(b >= 4), ret ? ease2(u, 0, 0.31) : u);
      flip("turn", f);
      visible("front", f < 0.5);
      visible("back", f >= 0.5);
      let x = q * 242, y = 93 * v2 - 57 * q, z = 1 - 0.22 * v2 - 0.07 * q, r = 8 * q;
      move("open", x, y, r, z);
      move("envBack", x, y, r, z);
      let tilt2 = Math.cos(v2 * Math.PI), height = z * tilt2;
      let flapX = x + 214 * z * Math.sin(r * Math.PI / 180), flapY = y - 214 * z * Math.cos(r * Math.PI / 180);
      move("lid", flapX, flapY, r, z, height);
      move("shut", flapX, flapY, r, z, height);
      visible("lid", tilt2 < 0);
      visible("shut", tilt2 >= 0);
      let letter2 = node("letter"), panel = node("back"), base = node("open"), rise = arc(q);
      if (q >= 0.46 && panel.lastElementChild !== letter2) panel.appendChild(letter2);
      else if (q < 0.46 && letter2.nextElementSibling !== base) panel.insertBefore(letter2, base);
      move("letter", -203 * q - 112 * rise, y - 35 * v2 - 140 * rise - 48 * q, -7 * rise + 2 * q, 0.67 + 0.35 * q, 0.57 + 0.45 * q);
      const a4 = p2 * Math.PI * 2;
      node("bubble").style.strokeDasharray = "1";
      node("bubble").style.strokeDashoffset = 1 - p2;
      move("nib", -238 + 10 * Math.cos(a4), 142 + 10 * Math.sin(a4), -34, 1);
      visible("nib", b === 4 && p2 > 0 && p2 < 1);
      let tag = ease2(p2, 0.6, 1);
      visible("reply", tag > 0);
      opacity("reply", tag);
      move("reply", 280 + 73 * (1 - tag), 62 - 158 * (1 - tag), -4 + 12 * (1 - tag));
    };
  }
  if (id === "memo") {
    let sea2 = function(i) {
      return R2(-40, -40, 80, 80, "#add7ce", 5) + C(15, -17, 12, "#fff2b3") + R2(-40, -3, 80, 43, blue, 3) + ripple2(sky, -36, 11, 2, 39) + ripple2(sky, -36, 26, 2, 39) + (i ? P("M-26-10L-12-20V-6Z", "#fff4cb") + L(-30, -6, 25, milk, 2) : "");
    }, page2 = function(left) {
      let side = left ? -210 : 210;
      return G(side, 0, sheet(-209, -263, 416, 526, "#faebc8") + ruled(-184, -148, 366, 8, 51, "#4c8a915c") + L(-185, -209, 366, red2, 1.8) + T(-176, -222, left ? "六月　／　遇见" : "六月　／　续", 22, red2, "s", 700) + grain(-209, -263, 416, 526));
    };
    var sea = sea2, page = page2;
    const cover = R2(-219, -274, 438, 548, "#1f3f42", 13, ink2, 4) + R2(-208, -265, 418, 529, "#355952", 11, "#b9b48a", 1.5) + I(18, (i) => L(-177, -242 + i * 29, 357, "#5972694a", 2)) + R2(-143, -182, 286, 139, paper, 4) + R2(-135, -174, 270, 123, "none", 1, red2, 2) + mid(0, -118, "随手记", 38, blue, "h", 600, 10) + mid(0, -72, "林夏　　六月", 19, ink2, "h") + R2(151, -273, 16, 547, "#963428") + R2(151, -273, 4, 547, "#bf5b43") + grain(-219, -274, 438, 548);
    let first2 = G(-211, -48, mid(0, -118, "六　月", 41, blue, "h") + ticketFish(-5, 4, 1.02) + P("M-119 82Q-54 44 23 71T114 70", "none", sky, 3) + mid(0, 201, "周四下午去拿样纸", 23, gray, "h"));
    let notes = list(46, -159, ["6.8　　阿志", "养了只狗，叫饭团。", "怕打雷。", "", "6.9　　大川", "在南岸上班。", "周一休息。"], 27, blue, 51);
    let second = G(-210, 0, list(-168, -156, ["6.11　　昨晚打雷", "我问大川：", "“饭团没吓着吧？”", "", "他说：", "“我没养狗啊。”"], 27, blue, 51));
    second += list(38, -155, ["过了一会儿，他问：", "“你们书店周一开吗？”", "", "我说我在电影院。"], 27, blue, 51);
    second += G(113, 107, sea2(0)) + G(294, 107, sea2(1)) + mid(113, 178, "阿志", 23, gray, "h") + mid(294, 178, "大川", 23, gray, "h") + mid(208, 231, "俩人头像都是海。", 26, blue, "h");
    let pair = R2(-434, -277, 868, 555, "#244742", 12, ink2, 3) + R2(-425, -270, 850, 543, "#a58665", 7) + page2(true) + page2(false);
    let memo = sheet(-172, -85, 344, 170, "#fce096") + list(-138, -12, ["阿志　→　饭团", "大川　→　周一"], 28, blue, 53) + tape(0, -82, 2) + grain(-172, -85, 344, 170);
    art = G(800, 353, sh(part("open", pair + part("first", first2 + notes) + part("second", second) + R2(-33, -263, 66, 526, "url(#stFold)"))) + part("turn", sh(part("cover", cover) + part("other", R2(-209, -263, 418, 526, paper) + ruled(-180, -148, 361, 8, 51) + grain(-209, -263, 418, 526)))) + part("patch", sh(memo)), -4);
    pose = (u, a, b) => {
      let q = turns(+(a !== 0), +(b !== 0), a === 3 ? ease2(u, 0.22, 1) : u);
      let turn2 = turns(+(a >= 2), +(b >= 2), a === 3 ? ease2(u, 0, 0.45) : u);
      let lift = turns(+(a >= 3), +(b >= 3), u);
      move("open", 0, 0, 0, Math.max(1e-3, q), 1);
      visible("open", q > 1e-3);
      visible("first", turn2 < 0.5);
      visible("second", turn2 >= 0.5);
      let flipCover = q < 1, phase2 = flipCover ? q : turn2;
      visible("turn", flipCover || turn2 > 0 && turn2 < 1);
      visible("cover", flipCover && q < 0.5);
      visible("other", !flipCover || q >= 0.5);
      let c2 = Math.cos(Math.PI * phase2);
      move("turn", 206 * c2 * (flipCover ? q : 1), -13 * arc(phase2), -2 * arc(phase2), Math.max(1e-3, Math.abs(c2)), 1);
      opacity("turn", flipCover ? 1 - ease2(q, 0.65, 1) : Math.pow(arc(phase2), 0.55));
      opacity("patch", ease2(turn2, 0.44, 0.86));
      move("patch", 217 - 774 * lift, 139 - 48 * arc(lift) + 7 * lift, 6 - 15 * lift);
      visible("patch", turn2 > 0.4);
    };
  }
  let grad2 = (name, cols) => `<linearGradient id="st${name}">${cols.map((c2, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${c2}"/>`).join("")}</linearGradient>`;
  const defs = grad2("Age", ["#28140520", "#c3894206", "#fff4c825", "#73482824"]) + grad2("Fold", ["#4e352400", "#4e35241a", "#331c0a5f", "#fffeec40", "#9870380e", "#4e352400"]);
  el.innerHTML = `<style>
 .stEvidence{position:absolute;inset:0;pointer-events:none;animation:stArrive .29s ease-out}
 .stEvidence .stPaper{position:absolute;inset:0;width:100%;height:100%;fill:none;overflow:visible}
 .stEvidence .stProp{cursor:pointer;pointer-events:visiblePainted}
 .stEvidence .stShadow{filter:drop-shadow(2px 4px 3px #20130457) drop-shadow(8px 16px 17px #050a1a58)}
 .stEvidence .stNext{position:absolute;top:89%;left:50%;transform:translateX(-50%);border:0;background:transparent;color:#fff3d8;font:500 1.53cqw/1.55 "PingFang SC","Microsoft YaHei",sans-serif;text-shadow:0 2px 5px #1d100acc;letter-spacing:.06em;border-bottom:1px solid #ffe4be90;pointer-events:auto;padding:.2cqw .8cqw}
 .stEvidence .stNext:hover,.stEvidence .stNext:focus-visible{color:#ffbf7d;border-color:currentColor}
 .stEvidence .stNext:after{content:"　↶";font:1.86cqw/1 Georgia,serif}
 @keyframes stArrive{from{opacity:0;transform:translateY(1cqw) scale(.98)}to{opacity:1;transform:none}}
 @media(prefers-reduced-motion:reduce){.stEvidence{animation:none}}
 </style><div class="stEvidence"><svg class="stPaper" viewBox="0 0 1600 800"><defs>${defs}<pattern id="stPaper" patternUnits="userSpaceOnUse" width="170" height="170"><image href="${discoveredObject.stock}" width="170" height="170"/></pattern></defs><g class="stProp">${art}</g></svg><button type="button" class="stNext">${commands[s[id]]}</button></div>`;
  if (id === "stub") node("photo").setAttribute("href", $("bg-life").src);
  const root = el.querySelector(".stEvidence"), button = root.querySelector(".stNext");
  let busy = false, pending = 0;
  function paperNoise() {
    var _a;
    if (typeof Foley === "undefined" || typeof muted !== "undefined" && muted || document.hidden) return;
    let ctx = (_a = Foley.context) == null ? void 0 : _a.call(Foley);
    if (!ctx || ctx.state !== "running") return;
    let pencil = id === "carbon" && s.carbon === 3;
    let buf = ctx.createBuffer(1, ctx.sampleRate * (pencil ? 0.77 : 0.43) | 0, ctx.sampleRate), v2 = buf.getChannelData(0);
    let z = 0, h = 0;
    for (let i = 0; i < v2.length; i++) {
      z += 0.41 * (Math.random() - 0.5 - z);
      h += 0.14 * (z - h);
      let t2 = i / v2.length;
      v2[i] = (z - h) * arc(t2) * (0.12 + 0.085 * Math.cos(t2 * (pencil ? 112 : 14)));
    }
    let source = ctx.createBufferSource();
    source.buffer = buf;
    source.connect(Foley.output());
    source.onended = () => source.disconnect();
    source.start(ctx.currentTime + 0.04);
  }
  function action2() {
    if (busy) {
      pending = Math.min(2, pending + 1);
      return;
    }
    let a = s[id], b = (a + 1) % commands.length;
    s[id] = b;
    busy = true;
    paperNoise();
    let start = performance.now(), reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    function frame2(time) {
      if (!root.isConnected) return;
      const q = reduce ? 1 : clamp((time - start) / duration);
      pose(q, a, b);
      if (q >= 0.5 && button.textContent !== commands[b]) button.textContent = commands[b];
      if (q < 1) requestAnimationFrame(frame2);
      else {
        busy = false;
        if (pending) {
          pending--;
          action2();
        }
      }
    }
    frame2(start);
  }
  root.addEventListener("pointerdown", (e2) => e2.stopPropagation());
  root.addEventListener("click", (e2) => {
    e2.stopPropagation();
    action2();
  });
  pose(1, s[id], s[id]);
}
;
function platform() {
  const box = $("artifact");
  const data = keeps.app || (keeps.app = { index: 0, pairs: [], skip: [], sent: [], contacts: [], lock: false });
  const photos = $("bg-people") ? "people" : "cards";
  let people = [
    ["陈屿", photos, 0, "刚刚", "那我现在打过来？", ["今天　16:38", "你头像后面那家店，还卖糯米藕吗？", "<卖，半斤起。", "<你也爱吃？", "打字好慢。要不语音？", "那我现在打过来？"]],
    ["方原", photos, 1, "星期一", "周五有空吗？", ["星期一　19:30", "江边电影院要重映《蓝鱼》了。", "<你说的那个电影，我也想看。", "<周五有空吗？"]],
    ["阿澈", "cards", 0, "昨天", "你也骑车吗？", ["昨天　21:34", "你好", "<你也骑车吗？"]],
    ["秋天的熊", "life", 0, "星期一", "你好，很高兴认识你", ["星期一　13:03", "<你好，很高兴认识你"]],
    ["七号", "cards", 2, "上周五", "对方已离开", ["上周五　21:03", "我就在你们影院对面上班。", "<哪一家？"]],
    ["程硕", photos, 2, "刚刚", "你们互相喜欢了", ["刚刚", "你好，很高兴认识你"], "29 岁　·　北岸　·　工程师", "周六去白石潭。还差个能把我拍高点的人。"],
    ["周遥", photos, 3, "刚刚", "你们互相喜欢了", ["刚刚", "你好，很高兴认识你"], "31 岁　·　北岸　·　单身", "巷口招牌店。猫叫小满，四岁。"],
    ["木头", "life", 3, "刚刚", "你们互相喜欢了", ["刚刚", "你好，很高兴认识你"], "28 岁　·　南岸　·　剪辑", "自己去电影院，经常会买两个座。"],
    ["狄", "cards", 0, "刚刚", "你们互相喜欢了", ["刚刚", "你好，很高兴认识你"], "27 岁　·　北岸　·　教师", "找周末一起骑车的人。松林路那一段我得推。"]
  ];
  if (outcome) {
    let together = outcome === "chen", len = keeps.duration || 0;
    people[0][4] = together ? "坐车头还是车尾？" : "语音通话";
    people[0][5].push("<好啊。", "●　通话　" + String(floor(len / 60)).padStart(2, "0") + ":" + String(len % 60).padStart(2, "0"));
    if (together) people[0][5].push("坐车头还是车尾？", "我上次从一号口绕了半天。");
    people[1][3] = "刚刚";
    people[1][4] = together ? "明晚那场还有两张票。" : "对了，我给你备注什么名字？";
    people[1][5].push("明晚那场还有两张票。", "七点，靠过道的行吗？");
    if (!together) people[1][5].push("<好，靠过道。", "买好了。六排，一号二号。", "对了，我给你备注什么名字？");
  }
  const av = (i, large = false) => {
    let a = people[i];
    return '<i class="av' + (large ? " wide" : "") + '" data-pic="' + a[1] + '" style="background-position:' + a[2] % 2 * 100 + "% " + floor(a[2] / 2) * 100 + '%"></i>';
  };
  const status = '<div class="ppTop"><span>' + (outcome ? "16:54" : "16:43") + "</span><i></i><span>5G ▰</span></div>";
  let tab = !outcome && !data.opened ? "browse" : "messages", now = -1;
  data.opened = true;
  function view(html, nav = true) {
    box.innerHTML = '<div class="ppBody">' + status + '<div class="ppPage">' + html + "</div>" + (nav ? '<footer><button data-view="browse" class="' + (tab === "browse" ? "on" : "") + '">推荐</button><button data-view="likes" class="' + (tab === "likes" ? "on" : "") + '">喜欢我</button><button data-view="messages" class="' + (tab === "messages" ? "on" : "") + '">消息' + (outcome ? "" : "<em></em>") + "</button></footer>" : "") + "</div>";
    for (let item of box.querySelectorAll("[data-pic]")) item.style.backgroundImage = "url(" + $("bg-" + item.dataset.pic).src + ")";
    for (let b of box.querySelectorAll("[data-view]")) b.onclick = () => {
      tab = b.dataset.view;
      display();
    };
    for (let b of box.querySelectorAll("[data-chat]")) b.onclick = () => chat(+b.dataset.chat);
    if ($("goBack")) $("goBack").onclick = () => {
      tab = "messages";
      display();
    };
  }
  const back = '<button id="goBack" aria-label="返回消息">‹</button>';
  function chat(i) {
    let a = people[i];
    now = i;
    let sent = data.sent.includes(i);
    let body = a[5].slice(1).map((s) => '<div class="ppText' + (s.startsWith("<") ? " mine" : "") + '">' + s.replace(/^</, "") + "</div>").join("");
    let action2 = "";
    if (!i && !outcome) action2 = '<button id="agree" class="ppGo">回「好啊」并接听语音</button>';
    else if (i === 4) action2 = "<small>对方已离开，暂时无法发送消息</small>";
    else if (i === 1 && !outcome) action2 = "<small>送达　·　星期一 19:32</small>";
    else if (i >= 5 && !sent) action2 = '<button id="sendHello" class="ppGo">回「你好，很高兴认识你」</button>';
    else if (outcome && (outcome === "chen" && i === 0 || outcome === "fang" && i === 1) && !sent) action2 = '<button id="sendHello" class="ppGo">回「' + (i === 0 ? "车尾，二号口。" : "林夏。") + "」</button>";
    else action2 = "<small>已送达</small>";
    if (sent) body += '<div class="ppText mine">' + (i === 0 ? "车尾，二号口。" : i === 1 ? "林夏。" : "你好，很高兴认识你") + "</div>";
    view('<header class="ppHeader">' + back + av(i) + a[0] + '</header><div class="ppThread"><small>' + a[5][0] + "</small>" + body + '</div><div class="ppAction">' + action2 + "</div>", false);
    if ($("agree")) $("agree").onclick = () => {
      if (viewing === "phone" && phase === "intro") {
        clockIn = t;
        pick = 1;
        answer();
      }
    };
    if ($("sendHello")) $("sendHello").onclick = () => {
      data.sent.push(i);
      chat(i);
    };
    let m = box.querySelector(".ppThread");
    m.scrollTop = m.scrollHeight;
  }
  function display() {
    if (tab === "messages") {
      let ids = [...outcome === "fang" ? [1, 0] : [0, 1], ...data.pairs, 2, 3, 4];
      let sorted = [.../* @__PURE__ */ new Set([...data.sent.slice().reverse(), ...ids])];
      if (outcome || data.sent.length) ids = sorted;
      const rows = ids.map((i) => {
        let a = people[i];
        return '<button data-chat="' + i + '" class="ppPerson">' + av(i) + "<div><small>" + a[3] + "</small><b>" + a[0] + (i === 0 && !outcome ? "<em></em>" : "") + "</b><p>" + (data.sent.includes(i) ? i === 0 ? "车尾，二号口。" : i === 1 ? "林夏。" : "你好，很高兴认识你" : a[4]) + "</p></div></button>";
      }).join("");
      view('<header><b>消息</b><span>遇见</span></header><div class="ppList">' + rows + "</div>");
    } else if (tab === "browse") {
      let i = 5 + data.index, a = people[i];
      let crd = a ? '<div class="ppProfile">' + av(i, true) + "<b>" + a[0] + "</b><small>" + a[6] + "</small><p>" + a[7] + '</p></div><div class="ppSwipe"><button id="skip">跳过</button><button id="like">喜欢</button></div>' : '<div class="ppEmpty">今天的推荐看完了。<small>明早 8 点，再见。</small><button data-view="messages">回消息</button></div>';
      view("<header><b>今日推荐</b><span>" + min(data.index + 1, 4) + " / 4</span></header>" + crd);
      if (a) {
        if (!outcome && data.index === 0) {
          let v2 = box.querySelector(".ppPage");
          let tip = document.createElement("button");
          tip.id = "appTip";
          tip.innerHTML = "陈屿　　那我现在打过来？　›";
          tip.onclick = () => chat(0);
          v2.append(tip);
        }
        $("skip").onclick = () => {
          data.index++;
          data.skip.push(i);
          display();
        };
        $("like").onclick = () => {
          data.index++;
          if (i === 5 || i === 7) {
            data.pairs.unshift(i);
            Foley.clink("near", 0.14);
            view('<div class="ppPair">' + av(i) + "<b>互相喜欢了</b><small>" + a[0] + '　·　刚刚</small><button data-chat="' + i + '">去打招呼</button><button data-view="browse">再看一个</button></div>');
          } else display();
        };
      }
    } else {
      view('<header><b>喜欢我的人</b><span>12</span></header><div class="ppFog">' + [6, 1, 3, 7, 5, 2].map((i) => av(i)).join("") + '</div><div class="ppLock"><b>12 个人喜欢你</b><small>' + (data.lock ? "本次机会已用完　明天再来" : "今天还可以免费查看 1 人") + '</small><button id="revealOne">' + (data.lock ? "回消息" : "翻开一张") + "</button></div>");
      $("revealOne").onclick = () => {
        if (data.lock) {
          tab = "messages";
          display();
          return;
        }
        data.lock = true;
        view('<div class="ppPair">' + av(2) + '<b>阿澈</b><small>你们昨天已经互相喜欢</small><button data-chat="2">去聊天</button></div>');
      };
    }
  }
  display();
}
;
;
(() => {
  const rate = 24e3, tau = Math.PI * 2, cache = /* @__PURE__ */ new WeakMap(), active = /* @__PURE__ */ new Set();
  let open = false;
  function sample(ctx, kind) {
    if (!cache.has(ctx)) cache.set(ctx, {});
    const bank = cache.get(ctx);
    if (bank[kind]) return bank[kind];
    const air = kind === "air", opening = kind === "open";
    const size = Math.round(rate * (air ? 3.5 : opening ? 0.74 : 0.65)), data = new Float32Array(size);
    let seed2 = opening ? 36169 : 481;
    function random() {
      seed2 = Math.imul(seed2, 1664525) + 1013904223 | 0;
      return seed2 / 2147483648;
    }
    if (air) {
      let a = 0, b = 0, d = 0;
      const join = Math.round(0.18 * rate);
      for (let i = 0; i < size + join; i++) {
        a += 0.19 * (random() - a);
        b += 0.056 * (a - b);
        d += 0.014 * (b - d);
        let h = (a - b) * 0.014 + (b - d) * 0.043;
        if (i < size) data[i] = h;
        else {
          const j = i - size, w = j * tau * 0.25 / join;
          data[j] = data[j] * Math.sin(w) + h * Math.cos(w);
        }
      }
      for (let i = 0; i < size; i++) {
        const t2 = tau * i / size, shaft = 174 * t2 + 0.052 * Math.sin(3 * t2);
        data[i] += (0.92 + 0.08 * Math.sin(t2)) * (9e-3 * Math.sin(shaft) + 84e-4 * Math.sin(2 * shaft + 0.7) + 32e-4 * Math.sin(3 * shaft + 1.4) + 27e-4 * Math.sin(702 * t2) + 18e-4 * Math.sin(958 * t2));
      }
    } else {
      let knock2 = function(at2, hz, amp, life, bend = 0) {
        const k = Math.exp(-1 / (life * rate)), start = Math.round(at2 * rate);
        let phase2 = 0, env = 1;
        for (let i = start; i < size && env > 1e-3; i++) {
          phase2 += tau * (hz + bend * env) / rate;
          data[i] += Math.sin(phase2) * amp * env * Math.min(1, (i - start) / 36);
          env *= k;
        }
      }, rub2 = function(at2, length, cut, amp, pitch = 0, fall = 0) {
        const n = Math.round(length * rate), start = Math.round(at2 * rate);
        let a = 0, b = 0, phase2 = 0, grain = 0;
        for (let i = 0; i < n; i++) {
          const f = i / n, s = Math.sin(Math.PI * f), w = random();
          a += cut * (w - a);
          b += 0.055 * (a - b);
          grain += 9e-3 * (w - grain);
          phase2 += tau * (pitch + fall * f + 8 * Math.sin(13 * f) + 170 * grain) / rate;
          let slip = pitch ? (0.14 + grain) * Math.sin(phase2) + 0.041 * Math.sin(phase2 * 1.98) : 0;
          data[start + i] += (a - b + slip) * amp * s * s;
        }
      }, switchAt2 = function(at2) {
        rub2(at2, 0.013, 0.53, 0.117);
        knock2(at2 + 3e-3, 478, 0.028, 0.012);
        knock2(at2 + 4e-3, 1192, 0.018, 8e-3);
        rub2(at2 + 0.017, 9e-3, 0.44, 0.069);
      };
      var knock = knock2, rub = rub2, switchAt = switchAt2;
      if (opening) {
        knock2(5e-3, 159, 0.029, 0.026);
        rub2(8e-3, 0.048, 0.19, 0.105);
        knock2(0.067, 79, 0.088, 0.061, 87);
        knock2(0.073, 242, 0.038, 0.035, -59);
        rub2(0.049, 0.052, 0.38, 0.21);
        rub2(0.076, 0.15, 0.27, 0.12);
        rub2(0.113, 0.096, 0.19, 0.101, 325, -128);
        rub2(0.196, 0.082, 0.16, 0.074, 224, 72);
        switchAt2(0.167);
        rub2(0.23, 0.27, 0.142, 0.055, 165, -21);
        knock2(0.419, 193, 0.031, 0.042);
        knock2(0.431, 534, 0.012, 0.043);
      } else {
        rub2(2e-3, 0.172, 0.146, 0.067, 177, 79);
        switchAt2(0.093);
        rub2(0.097, 0.095, 0.28, 0.139);
        rub2(0.15, 0.032, 0.38, 0.151);
        knock2(0.156, 75, 0.106, 0.078, 41);
        knock2(0.16, 141, 0.063, 0.06);
        knock2(0.163, 297, 0.028, 0.034, -17);
        knock2(0.181, 112, 0.036, 0.046);
        knock2(0.214, 395, 0.013, 0.037);
        knock2(0.232, 733, 8e-3, 0.032);
      }
    }
    const buf = ctx.createBuffer(2, size, rate);
    for (let side = 0; side < 2; side++) {
      const out2 = buf.getChannelData(side), delay = side ? 366 : 241;
      const gain = air ? side ? 0.91 : 0.86 : side ? 0.84 : 0.72;
      for (let i = 0; i < size; i++) {
        const j = i - delay, tail = j >= 0 ? data[j] : air ? data[j + size] : 0;
        const v2 = gain * (data[i] + 0.13 * tail);
        out2[i] = air ? v2 : v2 * Math.min(1, (size - i) / 360);
      }
    }
    return bank[kind] = buf;
  }
  function play(ctx, kind) {
    const loop2 = kind === "air", source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = sample(ctx, kind);
    source.loop = loop2;
    source.playbackRate.value = loop2 ? 1 : 0.979 + 0.041 * Math.random();
    const now = ctx.currentTime;
    if (loop2) {
      level.gain.value = 0;
      level.gain.setTargetAtTime(1, now + 0.095, 0.128);
    }
    source.connect(level);
    level.connect(Foley.output());
    const voice2 = { ctx, source, level, loop: loop2 };
    source.onended = () => {
      active.delete(voice2);
      source.disconnect();
      level.disconnect();
    };
    active.add(voice2);
    source.start(now, loop2 ? Math.random() * source.buffer.duration : 0);
  }
  function silence(immediate) {
    for (const v2 of active) {
      const { source, level, ctx } = v2, now = ctx.currentTime;
      if (immediate || ctx.state !== "running") {
        source.stop();
        source.onended();
        source.onended = null;
      } else if (!v2.fading) {
        v2.fading = true;
        const p2 = level.gain;
        p2.cancelScheduledValues(now);
        p2.setTargetAtTime(0, now, v2.loop ? 0.036 : 9e-3);
        source.stop(now + (v2.loop ? 0.19 : 0.053));
      }
    }
  }
  window.coldFoley = (trigger) => {
    var _a, _b;
    if (trigger === "reset") {
      open = false;
      silence(true);
      return;
    }
    if (!["open", "close", "mute"].includes(trigger)) return;
    const changed = trigger !== "mute" && open !== (trigger === "open");
    if (changed) open = trigger === "open";
    const ctx = (_b = (_a = window.Foley) == null ? void 0 : _a.context) == null ? void 0 : _b.call(_a);
    if (muted || !ctx || ctx.state === "closed") {
      silence(true);
      return;
    }
    if (changed) {
      silence(false);
      play(ctx, trigger);
    }
    if (open && ![...active].some((v2) => v2.ctx === ctx && v2.loop && !v2.fading)) play(ctx, "air");
  };
})();
;
function insideDish() {
  const el = $("artifact"), story = keeps.lunch || (keeps.lunch = { step: 0, scoops: 0 });
  const red2 = "#b4402b", ink2 = "#38302a", blue = "#194765", sky = "#7ba99f", milk = "#fff1ce", gray = "#8a6a54", paper = "#f3e4c2";
  const I = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const G = (x, y, html, r = 0, sz = 1, attrs = "") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sz})" ${attrs}>${html}</g>`;
  const P = (d, fill = "none", stroke = "none", w = 1, a = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${a}/>`;
  const R2 = (x, y, w, h, f, r = 0, k = "none", t2 = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${k}" stroke-width="${t2}"/>`;
  const C = (x, y, r, f, k = "none", w = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${k}" stroke-width="${w}"/>`;
  const F = { s: '"Songti SC","STSong","SimSun",serif', h: '"Kaiti SC","STKaiti","KaiTi","FangSong",serif', m: '"Courier New",monospace', a: '"PingFang SC","Microsoft Yahei",sans-serif' };
  const T = (x, y, msg, size = 24, f = ink2, type = "s", weight = 500, anchor = "start", spacing = 1) => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family='${F[type]}' text-anchor="${anchor}" font-weight="${weight}" letter-spacing="${spacing}">${msg}</text>`;
  const mid = (x, y, msg, size, f, type, w, space) => T(x, y, msg, size, f, type, w, "middle", space);
  const L = (x, y, w, f = ink2, t2 = 1) => R2(x, y, w, t2, f);
  if (!insideDish.stock) {
    let cr = document.createElement("canvas"), g = cr.getContext("2d"), a = cr.width = cr.height = 224, px = g.createImageData(a, a), u = 3943;
    for (let i = 0; i < px.data.length; i += 4) {
      u = Math.imul(u, 1664525) + 1013904223 >>> 0;
      px.data[i] = px.data[i + 1] = px.data[i + 2] = u % 173;
      px.data[i + 3] = Math.floor(u / 4294967296 * 51);
    }
    g.putImageData(px, 0, 0);
    insideDish.stock = cr.toDataURL();
  }
  const grain = (x, y, w, h) => R2(x, y, w, h, "url(#lnPaper)");
  const sh = (z) => `<g class="lnShadow">${z}</g>`;
  const sheet = (x, y, w, h, f = paper) => R2(x + 3, y + 4, w, h, "#86735f") + R2(x, y, w, h, f) + R2(x, y, w, h, "url(#lnAge)");
  const tape = (x, y, a) => G(x, y, P("M-84 -21H84l-5 9 6 6-6 8 6 8-6 5 3 7H-84l5-6-6-7 5-9-4-7 5-6Z", "#e2ca8eac") + I(11, (i) => P(`M${i * 14 - 78} -19l4 39`, "none", "#f9e7bf44", 4)), a);
  const stamp = (x, y, t2, f = red2) => G(x, y, R2(-64, -25, 128, 50, "none", 5, f, 3) + R2(-59, -20, 118, 40, "none", 3, f) + mid(0, 8, t2, 22, f, "s", 800), -9, 1, 'opacity=".84"');
  const cache = /* @__PURE__ */ new Map();
  function node(key) {
    if (!cache.has(key)) cache.set(key, el.querySelector("#ln_" + key));
    return cache.get(key);
  }
  const part = (key, z, a = "") => `<g id="ln_${key}" ${a}>${z}</g>`;
  const set = (key, k, v2) => node(key).setAttribute(k, v2);
  const move = (key, x, y, r = 0, z = 1, sy = z) => set(key, "transform", `translate(${x} ${y}) rotate(${r}) scale(${z} ${sy})`);
  const opacity = (key, v2) => set(key, "opacity", v2);
  function visible(k, v2) {
    let a = node(k).style, b = v2 ? "" : "none";
    if (a.display !== b) a.display = b;
  }
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease2(x, a = 0, b = 1) {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  const lerp = (a, b, q) => a + (b - a) * q, arc = (x) => Math.sin(x * Math.PI);
  const list = (x, y, rows, size = 29, color = blue, spacing = 51) => I(rows.length, (i) => T(x + 2 * Math.sin(i * 5), y + i * spacing, rows[i], size, color, "h"));
  const ruled = (x, y, w, n, d, f = "#8a8a6350") => I(n, (i) => L(x, y + i * d, w, f, 1.45));
  const chops = (x, y, f = red2) => G(x, y, C(0, 0, 62, "none", f, 3) + C(0, 0, 56, "none", f, 1) + mid(0, -22, "北　岸", 19, f, "s", 700) + L(-50, -13, 100, f, 2) + L(-50, 17, 100, f, 2) + mid(0, 9, "2025.08", 18, f, "m", 600) + mid(0, 40, "营业部", 16, f, "s", 600), -14, 1, 'opacity=".76"');
  const ticketFish = (x, y, z = 1) => G(x, y, P("M-84-3Q-46-48 19-17L49-4Q78-36 112-26Q93-5 87 0Q112 24 113 37Q87 43 50 10Q-36 55-84-3", blue) + P("M-46-15Q-16-47 23-42Q-3-30-12-17M-17 22Q3 43 29 50Q4 33 8 14", "#587c8e") + C(-61, -4, 6, milk) + C(-62, -4, 3, blue) + I(4, (i) => P(`M${-42 + i * 16}-14q15 7 0 17q15 7 0 16`, "none", "#b8ceb4", 2)) + I(3, (i) => C(-92 - 11 * (i % 2), -7 - 19 * i, 5 + i, "none", blue, 2)), 9, z);
  const redline = (x1, y1, x2, y2) => P(`M${x1} ${y1}L${x2} ${y2}`, "none", red2, 2.8);
  const pageTint = "url(#lnAge)", paperGrain = "url(#lnPaper)";
  const nav = "#153d6d", cobalt = "#205081";
  const grad2 = (name, colors, r = false) => `<${r ? "radialGradient" : "linearGradient"} id="ln${name}" ${r ? 'cx=".41" cy=".35" r=".7"' : 'x1="0" x2=".22" y1="0" y2="1"'}>${colors.map((c2, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c2}"/>`).join("")}</${r ? "radialGradient" : "linearGradient"}>`;
  const defs = grad2("Age", ["#78533425", "#fffada16", "#aa6d2633"]) + grad2("Enamel", ["#fffbe6", "#fff9d7", "#dfdfce", "#bdc6bd", "#a5acac"]) + grad2("Base", ["#7d8c98", "#9babae", "#cfc8ad", "#fffbda"]) + grad2("Roots", ["#ffd79b", "#f2ad68", "#bf612b"], true) + grad2("Glaze", ["#923517", "#d37422", "#f1aa4d", "#7c3216"], true) + grad2("Hole", ["#44271f", "#6b3221", "#b4662a"]) + grad2("Bowl", ["#808b8d", "#ecdec1", "#fff1d4"]);
  const enamel = "url(#lnEnamel)", base = "url(#lnBase)", syrup = "url(#lnGlaze)";
  const rounded = (w, h, c2, r = 73, stroke = "none", k = 1) => R2(-w / 2, -h / 2, w, h, c2, r, stroke, k);
  function grainOfRice(x, y, angle) {
    return G(x, y, P("M-4-5Q0-11 5-5Q8 6 3 10Q-5 12-5 3Z", "#f7cb88", "#b66a30", 1) + P("M-3-4Q2-9 4-3L3 2Q2 6 -2 6Z", "#ffebbf") + C(0.5, -2.5, 2, "#fff7d8"), angle);
  }
  const star = (x, y, r, angle) => G(x, y, I(4, (i) => G(0, 0, P("M0 0C-7-6-6-14 2-10Q9-5 0 0Z", i % 2 ? "#ffcd39" : "#feb82c", "#bd6b16", 1), 90 * i)) + C(0, 0, 2.5, "#9e4e1e"), angle, r);
  const filling = grainOfRice(-5, 0, -12) + grainOfRice(5, 4, 17) + grainOfRice(1, -7, 60);
  const slots = I(8, (i) => G(0, 0, G(0, -57, P("M-17-4Q-18-21 2-21Q23-18 15-1L8 17Q1 25-10 16Z", "url(#lnHole)", "#ab5624", 2) + P("M-16-5Q-14-20 8-18", "none", "#78381f", 3)), i * 45));
  function lotus(seed2, hero = false) {
    const rim3 = "M-89-8Q-93-56-50-78Q-17-99 20-92Q64-86 84-42Q104 4 83 42Q64 83 22 94Q-17 100-56 75Q-96 49-89-8Z";
    let food = G(0, 12, P(rim3, "#9b4123", "#752f17", 4)) + P(rim3, "url(#lnRoots)", "#9f4820", 4) + P("M-86-11Q-86-67-28-84M14-88Q46-84 68-60", "none", "#ffe5a6", 5) + slots;
    food += I(8, (i) => G(0, 0, G(0, -57, hero ? part("rice" + i, filling) : filling, i * 6 - 18), 45 * i));
    food += I(5, (i) => G(0, 0, C(0, -12, 3, "#9d542b"), i * 72));
    food += I(54, (i) => {
      let a = i * 2.77, d = 20 + (i + seed2 * 3) * 31 % 68;
      return C(Math.cos(a) * d, Math.sin(a) * d, i % 4 ? 1.45 : 2.35, i % 4 ? "#c6602d66" : "#fff5bd98");
    });
    food += I(4, (i) => G(0, 0, star(0, -32 - i * 14, 0.49 + i * 0.08, 31 * i), i * 93 + seed2 * 52));
    return food;
  }
  function sprig(x, y, rot2) {
    let vine = P("M-87 16Q-30-20 92-10", "none", cobalt, 4);
    vine += I(6, (i) => G(-65 + i * 26, 5 - i * 3, P("M0 0Q-24-8-27-29Q-8-29 0 0Z", i % 2 ? cobalt : "#507e93") + C(4, 2, 3, nav), i % 2 ? 8 : 124));
    return G(x, y, vine, rot2);
  }
  const rim2 = (a, b) => rounded(a, b, enamel, 84, nav, 8) + rounded(a - 13, b - 13, "none", 78, "#2c678b", 5);
  let lid = G(0, 15, rounded(771, 483, nav, 86)) + rim2(772, 483) + rounded(714, 428, base, 66) + rounded(702, 416, enamel, 61, "#fffde4", 3);
  lid += R2(-319, -179, 638, 358, "none", 44, "#6b91a3", 2) + sprig(-179, 131, 18) + sprig(167, -117, 185) + ticketFish(-12, 8, 1.93);
  lid += P("M-345-110Q-344-207-237-210H41L-78-194H-246Q-309-192-345-110Z", "#fffef0") + P("M-304 68L-57-173H30L-202 63Z", "#fff6da41");
  lid += P("M228 230L236 221L252 225L267 216L272 229L260 244H245Z", "#563c31") + P("M244 232L250 226L264 230L255 236Z", "#ae7051");
  lid += G(-242, -144, R2(-75, -29, 150, 58, "#ddd6a5") + grain(-75, -29, 150, 58) + mid(0, 10, "林　夏", 27, blue, "h"), -6);
  let tub = G(0, 28, rounded(760, 477, nav, 85)) + G(0, 19, rounded(760, 477, base, 81)) + rim2(758, 476) + rounded(715, 430, base, 66, gray, 2) + rounded(674, 391, syrup, 59, "#9d5730", 4);
  tub += P("M-305-120Q-278-172-156-169T65-171T291-125", "none", "#fff39a", 7);
  let roots = [[-212, -82, -14, 1.06], [-49, -98, 18, 1.04], [119, -102, -17, 0.94], [227, -26, 7, 1.05], [179, 79, 2, 1.02], [-221, 74, -30, 0.94], [-112, 58, 5, 1.12]];
  roots.forEach(([x, y, a, z], i) => {
    tub += G(x, y, lotus(i), a, z);
  });
  tub += I(34, (i) => star(i * 79 % 618 - 310, i * 119 % 315 - 155, 0.43 + i % 5 * 0.08, 20 * i));
  let plate = C(0, 7, 160, "#544b41") + C(0, 0, 161, enamel, nav, 6) + C(0, 0, 143, "none", cobalt, 4) + C(0, 0, 121, "url(#lnBowl)") + C(0, 2, 108, "#fff2d3") + I(12, (i) => G(0, 0, P("M-17-135Q0-125 17-135Q3-130-17-135Z", nav) + C(1, -132, 3, nav), 30 * i)) + C(-7, 8, 91, "#b655203a");
  let receipt = sheet(-178, -221, 356, 442, "#faeed4") + mid(0, -150, "北岸藕铺", 36, ink2, "s", 700) + mid(0, -107, "桥 西 路 ５ 号", 21, gray, "s") + L(-141, -77, 282, gray, 2) + T(-144, -24, "桂花糯米藕", 26, ink2, "a") + T(-141, 26, "0.250 kg", 24, ink2, "m") + T(61, 26, "12.00", 23, ink2, "m") + L(-141, 58, 282, gray) + T(-139, 107, "实收", 25, ink2, "a") + T(35, 107, "¥ 12.00", 25, ink2, "m", 600) + I(39, (i) => R2(-139 + i * 5, 142, 1 + i % 3, 38, gray)) + stamp(82, 162, "已收款") + grain(-178, -221, 356, 442);
  let message = sheet(-178, -221, 356, 442, "#fff3d3") + ruled(-149, -119, 298, 6, 52) + list(-139, -126, ["夏夏，", "这回可别光把米", "抠了吃。", "", "藕也要吃。", "　　　　妈"], 29, blue, 52) + grain(-178, -221, 356, 442);
  const chop = P("M0 0L10 -3L421 -12Q433-11 428 5L18 5Q-1 5 0 0Z", "#995028", "#523021", 2) + P("M4 0L417-10V-6Z", "#e8b879") + R2(359, -10, 10, 15, nav) + R2(374, -10, 3, 15, milk);
  const sticks = G(0, -11, chop, -2) + G(0, 11, chop, 3);
  let art = part("box", sh(tub)) + part("plate", sh(plate)) + part("piece", lotus(17, true)) + part("lid", sh(lid)) + part("paper", sh(part("a", receipt) + part("b", message))) + part("stick", sh(sticks)) + part("pick", sh(grainOfRice(0, 0, 33)));
  const labels = ["打开饭盒", "抽出小票", "翻到背面", "夹一片出来", "挑一粒米", "把藕夹回去", "盖上饭盒"];
  let step = story.step;
  function draw(u, a, b) {
    let to = (n) => +(n > 0), plate2 = (n) => +(n === 4 || n === 5);
    let w = ease2(u), open = lerp(to(a), to(b), a === 6 ? ease2(u, 0.41, 1) : w), dish = lerp(plate2(a), plate2(b), w);
    let paper2 = lerp(+(a >= 2), +(b >= 2), a === 6 ? ease2(u, 0.02, 0.58) : w), back = lerp(+(a >= 3), +(b >= 3), a === 6 ? ease2(u, 0, 0.51) : w);
    let x = 800 - 221 * open - 170 * dish, y = 353 + 8 * open, z = 1 - open * 0.19 - dish * 0.18, angle = -5 + open * 3;
    move("box", x, y, angle, z);
    let lidZ = 1 - 0.26 * open - 0.09 * dish;
    move("lid", 800 + 352 * open + 100 * dish, 353 - 70 * arc(open) + 24 * arc(paper2), -5 + 102 * open + 5 * paper2, lidZ + 0.032 * arc(open));
    let labelX = 800 + 341 * open + 115 * dish + open * (1 - paper2) * 141 + 144 * arc(paper2);
    move("paper", labelX, 333 + 21 * open - 42 * arc(paper2), -4 + 10 * open - 12 * arc(paper2), Math.max(2e-3, Math.abs(Math.cos(back * Math.PI))) * (0.7 + 0.48 * paper2), 0.7 + 0.48 * paper2);
    visible("a", back < 0.5);
    visible("b", back >= 0.5);
    let pp = node("paper"), ll = node("lid");
    if (paper2 < 0.37) {
      if (pp.nextSibling !== ll) ll.parentNode.insertBefore(pp, ll);
    } else if (ll.nextSibling !== pp) ll.parentNode.insertBefore(pp, ll.nextSibling);
    move("plate", 803 + 28 * dish, 687 - 312 * dish, 0, 0.7 + 0.3 * dish);
    opacity("plate", dish);
    let sx = x + 51 * z, sy = y + 57 * z, plateX = 831, plateY = 374;
    let px = lerp(sx, plateX, dish) - 49 * arc(dish), py = lerp(sy, plateY, dish) - 165 * arc(dish), scale2 = lerp(1.06 * z, 1.04, dish) + 0.21 * arc(dish);
    move("piece", px, py, 12 * arc(dish), scale2);
    let scooping = a === 4 && b === 5, amount = story.scoops;
    for (let i = 0; i < 8; i++) visible("rice" + i, i >= amount || scooping && i === amount - 1 && u < 0.51);
    if (scooping) {
      let angle2 = (amount - 1) * Math.PI / 4, reach2 = ease2(u, 0, 0.5), lift = ease2(u, 0.5, 1);
      let x2 = px + 58 * Math.sin(angle2), y2 = py - 58 * Math.cos(angle2);
      let xx = x2 + 259 * (1 - reach2) + 183 * lift, yy = y2 - 156 * (1 - reach2) - 158 * lift;
      visible("pick", u >= 0.51 && u < 1);
      opacity("pick", 1 - ease2(u, 0.8, 1));
      move("pick", xx, yy, 25, 1.9);
      move("stick", xx, yy, -28);
      opacity("stick", ease2(u, 0, 0.24) - ease2(u, 0.8, 1));
    } else {
      visible("pick", false);
      opacity("stick", arc(dish));
      move("stick", px + 30, py + 14, -18 + 12 * arc(dish), 1, 2.8);
    }
  }
  el.innerHTML = `<style>
 .lnEvidence{position:absolute;inset:0;pointer-events:none;animation:lnArrive .29s ease-out}
 .lnEvidence .lnPaper{position:absolute;inset:0;width:100%;height:100%;fill:none;overflow:visible}
 .lnEvidence .lnProp{cursor:pointer;pointer-events:visiblePainted}
 .lnEvidence .lnShadow{filter:drop-shadow(2px 4px 3px #20130457) drop-shadow(8px 16px 17px #050a1a58)}
 .lnEvidence .lnNext{position:absolute;top:89%;left:50%;transform:translateX(-50%);border:0;background:transparent;color:#fff3d8;font:500 1.53cqw/1.55 "PingFang SC","Microsoft YaHei",sans-serif;text-shadow:0 2px 5px #1d100acc;letter-spacing:.06em;border-bottom:1px solid #ffe4be90;pointer-events:auto;padding:.2cqw .8cqw}
 .lnEvidence .lnNext:hover,.lnEvidence .lnNext:focus-visible{color:#ffbf7d;border-color:currentColor}
 .lnEvidence .lnNext:after{content:"　↶";font:1.86cqw/1 Georgia,serif}
 @keyframes lnArrive{from{opacity:0;transform:translateY(1cqw) scale(.98)}to{opacity:1;transform:none}}
 @media(prefers-reduced-motion:reduce){.lnEvidence{animation:none}}
 </style><div class="lnEvidence"><svg class="lnPaper" viewBox="0 0 1600 800"><defs>${defs}<pattern id="lnPaper" patternUnits="userSpaceOnUse" width="170" height="170"><image href="${insideDish.stock}" width="170" height="170"/></pattern></defs><g class="lnProp">${art}</g></svg><button type="button" class="lnNext">${labels[step]}</button></div>`;
  const root = el.querySelector(".lnEvidence"), button = root.querySelector(".lnNext");
  let busy = false;
  function run() {
    if (busy) return;
    let a = story.step, b = (a + 1) % labels.length;
    if (b === 5) story.scoops = Math.min(8, story.scoops + 1);
    if (b === 4 && story.scoops === 8) story.scoops = 0;
    busy = true;
    story.step = b;
    const start = performance.now(), duration = b === 4 || b === 5 ? 1040 : 760;
    let reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (typeof Foley !== "undefined" && Foley.clink) Foley.clink("near", b === 0 || b === 1 ? 0.35 : 0.12);
    function frame2(now) {
      if (!root.isConnected) return;
      const u = reduced ? 1 : clamp((now - start) / duration);
      draw(u, a, b);
      if (u < 1) requestAnimationFrame(frame2);
      else {
        busy = false;
        button.textContent = labels[b];
      }
    }
    frame2(start);
  }
  const entered = performance.now();
  root.addEventListener("click", (e2) => {
    if (performance.now() - entered < 220) {
      e2.stopPropagation();
      return;
    }
    e2.stopPropagation();
    run();
  });
  root.addEventListener("pointerdown", (e2) => e2.stopPropagation());
  draw(1, step, step);
}
;
function icePop() {
  const el = $("artifact"), cream2 = "#fff1cf", blue = "#1f5769", red2 = "#be3929", sky = "#80b5aa";
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const P = (d, f = "none", s = "none", w = 1) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const R2 = (x, y, w, h, f, r2 = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r2}" fill="${f}"/>`;
  const T = (x, y, z, size, f, b = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${f}" font-weight="${b}" font-family="'Kaiti SC',KaiTi,'Songti SC',serif">${z}</text>`;
  const G = (x, y, a, z) => `<g transform="translate(${x} ${y}) rotate(${a})">${z}</g>`;
  const grad2 = (id, c2) => `<linearGradient id="ip${id}">${c2.map((s, i) => `<stop offset="${i / (c2.length - 1)}" stop-color="${s}"/>`).join("")}</linearGradient>`;
  let seed2 = 3027;
  const r = () => (seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0) / 4294967296;
  if (!icePop.stock) {
    const b = document.createElement("canvas");
    b.width = b.height = 164;
    const g = b.getContext("2d"), d = g.createImageData(164, 164);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = r() * 210;
      d.data[i + 3] = r() * 55;
    }
    g.putImageData(d, 0, 0);
    icePop.stock = b.toDataURL();
  }
  const paper = grad2("Wax", ["#9c7044ad", "#fae7b83a", "#fff9db80", "#ceb48038", "#90614e52", "#fffada59", "#8752338a"]);
  const bridge = R2(-163, 90, 326, 8, blue) + many(5, (i) => G(-165 + 66 * i, 0, 0, P("M0 95H66V129H56C54 95 12 95 10 129H0Z", blue))) + many(4, (i) => G(-123 + i * 53, 63, 0, R2(0, 0, 50, 26, blue, 4) + R2(0, 17, 50, 5, red2) + many(5, (j) => R2(4 + j * 9, 4, 6, 10, cream2))));
  let label = R2(-168, -314, 336, 628, cream2) + R2(-161, -265, 322, 7, red2) + R2(-161, -254, 322, 2, red2) + T(0, -211, "北 岸 冷 饮 厂", 21, blue) + G(0, -107, -6, T(2, 3, "双棒", 122, "#dbb164") + T(0, 0, "双棒", 122, red2)) + T(0, -52, "老　冰　棍", 37, blue) + `<circle cx="60" cy="65" r="88" fill="#e4683b"/>` + P("M-170 50L-125 8L-82 42L-59 24L-9 62L22 39L38 52L93 34L113 42L156 14V127H-165Z", sky) + P("M-161 59L-104 43L-65 59L-18 49L38 74L116 39L168 66V135H-161Z", cream2) + bridge + R2(-163, 129, 326, 74, blue) + many(6, (j) => P(`M-170 ${131 + j * 12}q22 -8 45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0`, "none", j % 2 ? sky : cream2, 3)) + G(-47, 0, -12, P("M-35 1Q-14 -7 0 3Q13 -11 36 -8Q9 -3 0 13Q-13 1 -35 1", blue)) + G(-90, 17, 5, P("M-22 0Q-6 -3 0 2Q6 -9 22 -7Q7 -2 0 9Q-7 0 -22 0", blue)) + T(0, 241, "牛奶味　·　净含量 80 克", 18, blue) + R2(-163, 255, 326, 6, red2);
  label += many(2, (i) => G(0, i ? 285 : -285, 0, R2(-168, -18, 336, 36, "#dec090") + many(50, (j) => R2(-167 + 6.7 * j, -18, 3, 36, "#fff6d47d")))) + R2(-166, -312, 332, 624, "url(#ipWax)") + P("M-151 -280L-75 -182L-138 -244M140 280L43 227L150 268M-160 241L-57 209L-144 246M153 -104L130 -85L142 -56", "#fffdf34d") + R2(-168, -314, 336, 628, "url(#ipGrain)");
  const edges = "M-164 -303" + many(41, () => "l4 6 4 -6") + "L154 -226L160 -128L151 -46L157 100L154 224L164 303" + many(41, () => "l-4 -6 -4 6") + "L-155 224L-157 67L-151 -91L-157 -233Z";
  const seam = "M-173 -210L-125 -207L-107 -215L-89 -211L-63 -219L-28 -214L-4 -220L35 -217L72 -225L119 -220L167 -228";
  const shell = P(edges, "#dfc798", "#61432d", 2) + `<g clip-path="url(#ipBag)">${label}</g>`;
  const wood2 = R2(43, 79, 37, 184, "#ab7540", 17) + R2(44, 78, 34, 181, "url(#ipWood)", 16) + many(5, (i) => P(`M${47 + 6 * i} 110q${r() * 6 - 4} 80 0 ${109 + r() * 24}`, "none", "#72432239", 1.4));
  const bar = "M0 -199L6 -225Q12 -254 51 -255H82Q117 -253 119 -217L125 82Q125 129 100 134L17 131L3 120L0 99Z";
  function twin(i) {
    const ice = wood2 + P(bar, "url(#ipMilk)", "#b38e5a", 2) + P("M6 -203L16 -226Q30 -254 84 -247Q96 -245 101 -239Q36 -247 21 -214L15 79L9 109Z", "#fffef1ae") + P("M7 95Q18 116 46 116L105 113L123 98Q124 136 98 135L18 131Z", "#a77d4340") + P("M1 -190L9 -164L4 -149L11 -115L5 -109L8 -44L2 -41L9 4L6 30L10 88L0 99Z", "#cfad796e") + many(154, () => G(13 + 96 * r(), -224 + 326 * r(), r() * 75, R2(-2, 0, 1 + r() * 6, 1 + r() * 4, r() < 0.66 ? "#ffffff90" : "#c39d593e", 1.5))) + P(bar, "url(#ipGrain)");
    return `<g class="ipHalf ip${i}"><g transform="scale(${i ? 1 : -1} 1)">${ice}</g></g>`;
  }
  const bagged = R2(-78, -264, 161, 420, cream2, 5) + R2(-76, -256, 157, 9, red2) + R2(-76, 132, 157, 7, sky) + R2(-78, -264, 161, 420, "url(#ipWax)") + P("M-78 -264L-49 -232V149L-78 156Z", "#a37f4238") + P("M-77 -264L-44 -219L79 -239L82 -263Z", "#fff5d0") + many(5, (i) => R2(-78, 99 + i * 5, 160, 2, blue)) + G(3, -62, -7, R2(-109, -41, 218, 82, "#ffe397") + T(0, 11, "给你留的", 33, blue, 500) + R2(-40, -55, 84, 22, "#e0c37d95")) + R2(-78, -264, 161, 420, "url(#ipGrain)");
  el.innerHTML = `<style>
 .ipView{position:absolute;inset:0;pointer-events:none;color:#fff0d6}
 .ipView svg{width:100%;height:100%;overflow:visible}
 .ipView .ipProp{cursor:pointer;pointer-events:visiblePainted;filter:drop-shadow(4px 12px 12px #1c0e1594)}
 .ipView .ipHalf,.ipView .ipTop,.ipView .ipBody,.ipView .ipSaved{transition:transform .55s cubic-bezier(.22,.7,.21,1.13),opacity .48s}
 .ipView .ipSaved{opacity:0;transform:translate(70px,440px);pointer-events:none}
 .ipView.ipUnwrap .ipTop{transform:translate(324px,-60px) rotate(22deg);opacity:0}
 .ipView.ipUnwrap .ipBody{transform:translate(-390px,165px) rotate(-22deg) scale(.71);opacity:.89;transition-delay:.14s}
 .ipView.ipUnwrap .ip0,.ipView.ipUnwrap .ip1{transform:scale(1.1)}
 .ipView.ipSplit .ip0{transform:translate(-108px,22px) rotate(-10deg) scale(1.1)}
 .ipView.ipSplit .ip1{transform:translate(110px,-11px) rotate(14deg) scale(1.1)}
 .ipView.ipDone .ipSaved{transform:translate(173px,-19px) rotate(14deg) scale(1.1);opacity:1}
 .ipView.ipDone .ipBody{transform:translate(-374px,277px) rotate(-42deg) scale(.36);opacity:0}
 .ipView.ipUnwrap .ipTop,.ipView.ipDone .ipBody{pointer-events:none}
 .ipView button{position:absolute;top:89%;left:50%;transform:translateX(-50%);font:500 1.53cqw/1.55 "PingFang SC",sans-serif;letter-spacing:.06em;color:#fff3d8;pointer-events:auto;background:transparent;padding:.2cqw .8cqw;border:0;border-bottom:1px solid #ffe4be90;text-shadow:0 2px 5px #1d100acc}
 .ipView button:hover{color:#ffbf7d}
 @media(prefers-reduced-motion:reduce){.ipView g{transition:none!important}}
 </style><div class="ipView"><svg viewBox="0 0 1600 800"><defs>
 ${paper + grad2("Wood", ["#bc8145", "#f2d194", "#e1b677", "#c78044"]) + grad2("Milk", ["#e1bf81", "#fff7d5", "#fff6cd", "#ffefbc", "#f3d697", "#c89b67"])}
 <pattern id="ipGrain" width="164" height="164" patternUnits="userSpaceOnUse"><image href="${icePop.stock}" width="164" height="164"/></pattern>
 <clipPath id="ipBag">${P(edges, cream2)}</clipPath>
 <clipPath id="ipT">${P(seam + "V-320H-173Z", cream2)}</clipPath>
 <clipPath id="ipB">${P(seam + "V320H-173Z", cream2)}</clipPath>
 <g id="ipSheet">${shell}</g></defs>
 <g class="ipProp" transform="translate(800 352) rotate(-4)">
 ${twin(0) + twin(1)}
 <g class="ipBody" clip-path="url(#ipB)"><use href="#ipSheet"/></g>
 <g class="ipTop" clip-path="url(#ipT)"><use href="#ipSheet"/></g>
 <g class="ipSaved">${bagged}</g></g></svg><button type="button"></button></div>`;
  const root = el.querySelector(".ipView"), btn = root.querySelector("button");
  function draw() {
    const n = keeps.popStage || 0;
    root.classList.toggle("ipUnwrap", n > 0);
    root.classList.toggle("ipSplit", n === 2);
    root.classList.toggle("ipDone", n === 2 && !!keeps.popSaved);
    btn.textContent = n === 0 ? "撕开包装" : n === 1 ? "掰成两根" : keeps.popSaved ? "拆开看看" : "包好一根，留着";
  }
  function rustle(snap2) {
    var _a, _b;
    if (muted || document.hidden) return;
    const a = (_b = (_a = window.Foley) == null ? void 0 : _a.context) == null ? void 0 : _b.call(_a);
    if (!a || a.state !== "running") return;
    const b = a.createBuffer(1, snap2 ? 5700 : 11800, 24e3), v2 = b.getChannelData(0);
    let h = 0, l2 = 0;
    for (let i = 0; i < v2.length; i++) {
      h += (r() - 0.5 - h) * 0.65;
      l2 += (h - l2) * 0.17;
      const t2 = i / 24e3;
      if (snap2) v2[i] = (0.46 * (h - l2) + 0.13 * Math.sin(1730 * t2) + 0.057 * Math.sin(617 * t2)) * Math.exp(-t2 * 36) * Math.min(1, i / 16) + 0.19 * (h - l2) * Math.exp(-Math.abs(t2 - 0.043) * 125);
      else v2[i] = (h - l2) * Math.sin(Math.PI * i / v2.length) * (0.14 + 0.094 * Math.cos(41 * t2) + 0.054 * Math.sin(314 * t2));
    }
    const voice2 = a.createBufferSource();
    voice2.buffer = b;
    voice2.connect(Foley.output());
    voice2.onended = () => voice2.disconnect();
    voice2.start();
  }
  draw();
  keeps.popStage = keeps.popStage || 0;
  root.addEventListener("pointerdown", (e2) => e2.stopPropagation());
  const entered = performance.now();
  root.addEventListener("click", (e2) => {
    if (performance.now() - entered < 220) {
      e2.stopPropagation();
      return;
    }
    e2.stopPropagation();
    rustle(keeps.popStage === 1);
    if (keeps.popStage < 2) keeps.popStage++;
    else keeps.popSaved = !keeps.popSaved;
    draw();
  });
}
;
const doors = {
  freeze: { y: 348, h: 97, part: 0, target: 0, name: "冷冻室", spot: "pops", cy: 410 },
  cold: { y: 449, h: 219, part: 0, target: 0, name: "冷藏室", spot: "leftovers", cy: 486 }
};
spots.push(...[
  ["freeze", "拉开冷冻室", 974, 410, 44, 78, fridgeStand],
  ["cold", "拉开冷藏室", 974, 486, 46, 71, fridgeStand],
  ["leftovers", "蓝边搪瓷盒", 1009, 492, 95, 48, 937],
  ["pops", "双棒冰棍", 1024, 399, 98, 54, 945],
  ["crisper", "蔬菜抽屉", 1023, 621, 120, 71, 937]
].map(([id, name, x, y, w, h, stop]) => ({ id, name, x, y, w, h, stop })));
let coldBegan = -10, crisperOpen = false, drawerSlide = 0, vegAt = -30;
const isCold = (id) => ["freeze", "cold", "pops", "leftovers", "crisper"].includes(id);
const chilly = () => doors.cold.target || doors.freeze.target;
const chairHere = (x, y) => abs(deskSeat.x - x) < seatHalf + 5 && y > seatTop - 2 && y < seatFloor;
function coldVisible(s) {
  var _a;
  if (s.id === "list" && doors.cold.part > 0.035 || s.id === "fridge" && doors.freeze.part > 0.035) return false;
  if (s.id === "leftovers" || s.id === "crisper") return doors.cold.target && doors.cold.part > 0.86 && !chairHere(s.x, s.y);
  if (s.id === "pops") return doors.freeze.target && doors.freeze.part > 0.86;
  if (doors[s.id]) return true;
  if (doors.cold.part > 0.55 && s.x > 1091 && s.x < 1189 && s.y > 442 && s.y < 680 && s.base !== 702 && ((_a = movable(s.id)) == null ? void 0 : _a.place) !== "地板") return false;
  if (doors.freeze.part > 0.55 && s.x > 1091 && s.x < 1189 && s.y <= 453 && s.y > 345) return false;
  return null;
}
function coldHit(x, y) {
  if (y < 343 || y > 677 || x < 950 || x > 1197) return "";
  let id = y < 447 ? "freeze" : "cold", d = doors[id];
  if (d.target) {
    if (x >= 1090 && x < 1193) return id;
    if (x > 1090) return "";
    if (d.part < 0.85) return id;
    if (id === "freeze") return "pops";
    if (y < 520) return "leftovers";
    if (y > 578) return "crisper";
    return id;
  }
  if (x > 1093) return "";
  if (x < 996) return id;
  if (id === "freeze") return x >= 1001 && y > 357 && y < 444 ? "fridge" : id;
  if (y >= 550 && y <= 615 && x > 999) return "list";
  if (y < 501 && x >= 1023) return "fridge";
  return "cold";
}
function coldReset() {
  for (let [id, d] of Object.entries(doors)) {
    d.target = 0;
    d.part = 0;
    let s = byId(id);
    s.x = 974;
    s.name = "拉开" + d.name;
  }
  coldBegan = vegAt = -30;
  crisperOpen = false;
  drawerSlide = 0;
  coldFoley("reset");
}
function shutCold(id) {
  if (!chilly()) return;
  let ids = id ? [id] : Object.keys(doors);
  for (let k of ids) {
    let d = doors[k];
    d.target = 0;
    if (k === "cold") crisperOpen = false;
  }
  if (!chilly()) coldFoley("close");
  else woodSound("stop");
  lastClick = t;
  hoverItem = selectItem = "";
  focusObject = "";
  mark("");
}
function handleCold(id) {
  if (!isCold(id)) return false;
  if (doors[id]) {
    if (doors[id].target) {
      shutCold(id);
      return true;
    }
    if (chilly() || abs(player - fridgeStand) < 14) {
      openCold(id);
      return true;
    }
    return false;
  }
  if (id === "crisper") {
    crisperOpen = !crisperOpen;
    vegAt = t;
    woodSound("stop");
    lastClick = t;
    seen.add(id);
    hoverItem = selectItem = "";
    mark("");
    return true;
  }
  if (id === "leftovers" || id === "pops") {
    hoverItem = selectItem = "";
    target = "";
    openObject(id);
    return true;
  }
  return false;
}
function openCold(id) {
  const d = doors[id];
  if (!d || d.target) return;
  target = hoverItem = selectItem = "";
  focusObject = "";
  goal = player;
  facing = 1;
  acted = 1;
  lastClick = t;
  mark("");
  hint("");
  keys.clear();
  reach = { x: 974, y: id === "freeze" ? 405 : 489, start: t + 0.02, length: 0.88 };
  inputLock = t + 0.61;
  soon(0.34, () => {
    if (phase !== "intro" || viewing) return;
    if (!chilly()) coldFoley("open");
    else woodSound("lamp");
    d.target = 1;
    seen.add(id);
    coldBegan = t;
  });
}
function coldTick() {
  for (let id of ["freeze", "cold"]) {
    let d = doors[id], s = byId(id);
    d.part = cl(d.part + dt * (d.target ? 1.35 : -1.88));
    s.x = d.target && d.part > 0.55 ? 1154 : 974;
    s.name = (d.target ? "合上" : "拉开") + d.name;
  }
  drawerSlide = mix(drawerSlide, crisperOpen ? 1 : 0, 1 - Math.exp(-dt * 7));
}
function coldWrapper(saved) {
  const w = saved ? 58 : 82, k = saved ? 29 : 41;
  S();
  tr(saved ? 1012 : 1023, saved ? 402 : 400.8);
  rot(saved ? 0.077 : -0.069);
  const wrapper = "M-" + k + " -15L-" + (k - 6) + " -13.4Q-14 -16 10 -14L" + (k - 6) + " -13.8L" + k + " -15L" + (k - 1) + " -1L" + k + " 14.8L" + (k - 6) + " 13Q0 15 -" + (k - 6) + " 13.1L-" + k + " 14.6L-" + (k - 1) + " .6Z";
  e("#1227387c", 2, 14, w * 0.55, 3.8);
  S();
  tr(1.8, 2.1);
  p("#172b3978", wrapper);
  R();
  p(ver(-15, 15, "#8a998e", "#f1deb0", "#fffbd8", "#fff6ca", "#f6e3af", "#ad986a", "#596766"), wrapper);
  l("#584f3a", 0.5, wrapper);
  S();
  c.clip(new Path2D(wrapper));
  const blue = "#23576b", red2 = "#ac3221";
  rect("#c04829", -k, -11, w, 1.13);
  rect("#cf5934", -k, -9, w, 0.43);
  rect(blue, -k, 7, w, 6);
  for (let i = 0; i < 3; i++) l(i === 2 ? "#f2d9a7" : "#bfd2b2", 0.44, "M-42 " + (7.75 + i * 1.84) + "q2 -1 4 0" + "t4 0".repeat(20));
  if (!saved) {
    S();
    tr(22, 1);
    e("#d7643d", 1.2, -2.1, 6.1);
    p("#61998c", "M-11 1L-5 -3L0 1L6 -1L10 -4L14 2V7H-11Z");
    p("#fff3cf", "M-11 3L-4 -.2L0 3L8 1L15 2V6H-11Z");
    p(blue, "M-12 2H15V7H12Q9 -.1 6 7H4Q1 -.1 -2 7H-4Q-7 -.1 -10 7H-12Z");
    for (let j = 0; j < 3; j++) {
      rect(blue, j * 5.85 - 9, -0.9, 5.45, 2.6);
      rect("#eea24f", j * 5.85 - 8.5, 0.63, 4, 0.53);
      for (let m = 0; m < 3; m++) rect("#fff8ce", j * 5.85 - 8.5 + m * 1.46, -0.58, 1, 0.76);
    }
    R();
    textAt("北岸冰棍", -10.9, 4.97, '900 11.48px "Songti SC",SimSun,serif', "#c8904f");
    textAt("北岸冰棍", -11.3, 4.34, '900 11.48px "Songti SC",SimSun,serif', red2);
  } else {
    S();
    rot(-0.052);
    p("#755a3866", "M-22 -6L23 -5L21 9L-21 9Z");
    p(ver(-7, 7, "#fff3b2", "#f8e09b", "#edcc79"), "M-22 -7L22 -6L20 8L-22 7Z");
    textAt("给你留的", -0.25, 4.1, '600 9.83px "Kaiti SC",KaiTi,serif', blue);
    rect("#e2af63a8", -5.1, -8.6, 11.2, 3.64);
    R();
  }
  for (let side of [-1, 1]) {
    S();
    scale(side, 1);
    rect(hor(k - 7, k, "#908369bb", "#e7cd9b", "#f0ebcc", "#b8ae89"), k - 6, -16, 6, 32);
    for (let i = 2; i < 6; i += 1.42) {
      line("#79684dc8", 0.5, k - i, -14, k - i, 14);
      line("#fffae1d1", 0.43, k - i + 0.6, -15, k - i + 0.6, 14);
    }
    tr(k - 6, 0);
    p("#80654c6d", "M0 -12L-9 -7L-.4 -9L-1 5L-7 12L-1 9L1 15Z");
    p("#fffbe4a0", "M-1 -9L-9 -6L-1 -7L-4 2L1 4L-2 -1Z");
    R();
  }
  rect(hor(-k, k, "#a87d4760", "#fce7b900", "#ffffed58", "#e8a06900", "#996b3927", "#fffde53c", "#aa662a44"), -k, -15, w, 30);
  p("#fff9dbaa", "M-29 -12L-4 -13L9 -12L-9 -11L-20 -11Z");
  p("#fffaff45", "M-25 -12L-18 8L-14 13L-17 -12ZM12 -14L17 7L18 -14Z");
  R();
  R();
}
function drawCold() {
  if (!doors.cold.part && !doors.freeze.part) return;
  const plate = $("bg-pantry");
  function tile(sx, sy, sw, sh, x, y, w, h) {
    c.drawImage(plate, sx, sy, sw, sh, x, y, w, h);
  }
  function curve(x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
  }
  function drawer2(progress) {
    const x = 960.2, y = 585.85, w = 126.1, h = 70.8;
    const a = ease(progress), X = x - 6.1 * a, Y = y + 14.3 * a, W2 = w + 12.2 * a, H2 = h + 3.1 * a;
    if (a < 3e-4) return;
    S();
    e("#311a1180", 1023, Y + H2 + 2.6, 63 * a, 4.15 * a);
    rect(ver(y, Y + 2, "#24332e", "#3d4430", "#243733"), x, y, w, H2);
    p(
      hor(X, X + W2, "#d8ded0", "#354a43", "#71887b", "#344535", "#eee8c4"),
      "M" + x + " " + y + "h" + w + "L" + (X + W2) + " " + Y + "H" + X + "Z"
    );
    const shadow = ver(y, Y, "#163031c9", "#38553054", "#1f352541");
    S();
    c.beginPath();
    c.moveTo(x + 4, y + 1);
    c.lineTo(x + w - 4, y + 1);
    c.lineTo(X + W2 - 4, Y + 1);
    c.lineTo(X + 4, Y + 1);
    c.closePath();
    c.clip();
    tile(48, 1073, 529, 195, x - 3, y - 3, w + 6, 31);
    rect(shadow, x - 4, y, w + 8, 26);
    R();
    line("#fff9d6c2", 0.65, x + 1, y + 1.7, X + 1, Y + 1.4);
    line("#fffbd784", 0.92, x + w - 1, y + 1.6, X + W2 - 1, Y + 2.4);
    curve(X, Y, W2, H2, 3.8);
    c.clip();
    tile(32, 1049, 558, 344, X, Y, W2, H2);
    rect(ver(Y, Y + H2, "#fff7ce44", "#fffcea09", "#e1954700", "#2c352a24"), X, Y, W2, H2);
    let q = X + W2 * (0.59 + 0.25 * a);
    p("#fffdde21", "M" + q + " " + Y + "h6l-25 " + H2 + "h-6Z");
    line("#fffbddbf", 0.85, X + 4, Y + 2.8, X + W2 - 5, Y + 2.8);
    R();
  }
  function inside(d, id) {
    const y = d.y, h = d.h, isFreezer = id === "freeze";
    S();
    curve(952.8, y, 139.9, h, 4.3);
    c.clip();
    tile(1, isFreezer ? 1 : 383, 618, isFreezer ? 380 : 1063, 952.7, y, 140.2, h);
    if (isFreezer) {
      coldWrapper(!!keeps.popSaved);
      glow(1021, 363, 44, "#c7eaff", 0.12, 0.42);
    } else {
      glow(1024, 458.5, 48, "#fff0b0", 0.12, 0.5);
    }
    const f = ease(d.part);
    if (f < 1) {
      let edge = 953 + 139 * (1 - f);
      rect(hor(edge - 8, edge + 69, "#20170c71", "#2419122b", "#39261500"), 953, y, 140, h);
    }
    rect("rgba(22,20,14," + 0.8 * (1 - ease(f / 0.59)) + ")", 952, y, 142, h);
    R();
    if (!isFreezer) drawer2(drawerSlide * ease((d.part - 0.77) / 0.19));
  }
  function door(d, id) {
    if (d.part <= 0) return;
    const topDoor = id === "freeze", y = d.y, h = d.h, alpha = ease(d.part), angle = alpha * 2.26;
    const dx = -139 * cos(angle), z = sin(angle), thick = 10 * z;
    const pivot = 1092, top = y - (topDoor ? 4.3 : 1.1) * z, th = h + (topDoor ? 5.7 : 5.9) * z;
    inside(d, id);
    S();
    tr(pivot, top);
    if (dx < 0) {
      S();
      tr(dx, 0);
      scale(-dx / 139, th / h);
      let a = $("bg-empty");
      c.drawImage(a, 953 * a.width / W, y * a.height / H, 139 * a.width / W, h * a.height / H, 0, 0, 139, h);
      rect("rgba(36,26,11," + 0.29 * z + ")", 0, 0, 139, h);
      R();
      curve(dx - thick, -0.5, thick + 0.12, th, 1.7);
      c.fillStyle = hor(dx - thick, dx, "#474832", "#aea574", "#756e4e", "#cabb8d");
      c.fill();
    } else {
      const side = thick * (1 - 0.67 * dx / 89);
      curve(-side, 0, side + 0.5, th, 1.9);
      c.fillStyle = hor(-side, 0.5, "#34382b", "#adab7f", "#605a31", "#28332d");
      c.fill();
      if (dx > 0.07) {
        S();
        scale(dx / 106, th / h);
        curve(-1, 0, 107, h, 5);
        c.clip();
        tile(622, topDoor ? 1 : 382, 463, topDoor ? 378 : 1064, -1.1, 0, 107.5, h);
        rect(hor(0, 106, "#191e146c", "#5c452108", "#fcdb7220"), -1, 0, 108, h);
        rect("rgba(26,21,18," + 0.38 * (1 - dx / 89) + ")", -1, 0, 108, h);
        R();
      }
    }
    R();
  }
  S();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  if (doors.cold.part > 0.16) {
    const f = ease(doors.cold.part);
    S();
    c.globalAlpha = f;
    glow(1012, 666, 114, "#ffce82", 0.21, 0.24);
    e("#2818117c", 1134, 675, 58 * f, 6.5);
    R();
  }
  const opened = ease(max(doors.cold.part, doors.freeze.part) * 4);
  S();
  c.globalAlpha *= opened;
  rect(ver(444, 450, "#85714b", "#3f3928", "#625233", "#a9a579", "#7d704b"), 953, 444, 139, 6);
  rect(hor(953, 1092, "#3527167c", "#f5daa122", "#3527126d"), 953, 445, 139, 4);
  line("#ecd7acbb", 0.48, 959, 448.6, 1078, 448.6);
  R();
  door(doors.freeze, "freeze");
  door(doors.cold, "cold");
  R();
}
;
function drawTabby(x, y, dir, cycle, pose, phase2, t2) {
  const ink2 = "#713728", dark2 = "#a94e24", gold = "#ffcf83", white = "#fff1cd";
  const run = pose === "run", leap = pose === "leap", sit = pose === "sit", q = cl(phase2 || 0);
  const ramp = (a, b) => ease((q - a) / (b - a)), air = leap ? ramp(0, 0.24) * (1 - ramp(0.72, 1)) : 0;
  const crouch = leap ? 1 - air : pose === "stand" ? 1 - q : 0;
  const stride2 = cycle || 0, ext = run ? cos(stride2 + 0.59) : 0, bob = run ? sin(2 * stride2 - 0.5) : 0;
  const pitch = leap ? air * (2 * q - 1) * 24 : 0, breath = sin(3.21 * t2) * 0.52;
  const ax = sit ? -16 : -24 - 4.9 * ext - 5 * air, ay = sit ? -17 : -28 + 8 * crouch - 2 * bob + 3 * ext - pitch * 0.6;
  const bx = sit ? 12 : 17 + 3.8 * ext + 4 * air, by = sit ? -31 + breath : -28 + 10 * crouch - 1.85 * bob - 2.1 * ext + pitch * 0.61 + breath;
  const arch = sit ? 1 : cl(0.34 - 0.54 * ext - 0.2 * air + 0.12 * crouch);
  const shape = (k, d, color = ink2, w = 0.89) => {
    p(k, d);
    l(color, w, d);
  };
  const segment = (s, a, b) => a + (b - a) * s;
  S();
  tr(x, y);
  scale(dir, 1);
  c.lineJoin = "round";
  c.lineCap = "round";
  function tail(front) {
    let d;
    if (front) {
      d = "M-30 -16C-41 -2 -22 -4 -9 -5Q9 -7 14 " + (-6 - 4 * Math.pow(max(0, sin(2.6 * t2)), 4));
    } else {
      let lift = run ? 12 + 7 * sin(stride2 - 0.9) : leap ? 10 - 13 * air * cos(PI * q) : 26 - 23 * crouch;
      let tip = run ? 9 * sin(stride2 - 2) : 4 * sin(t2 * 2.73) + 3 * sin(t2 * 1.39);
      let length = run || leap ? 52 - 5 * arch : 45;
      d = "M" + (ax - 9) + " " + (ay - 5) + " C" + (ax - 35) + " " + (ay - 1) + " " + (ax - 33) + " " + (ay - lift - 7) + " " + (ax - length) + " " + (ay - lift + tip);
    }
    l(ink2, 10.8, d);
    l("#e48538", 9.2, d);
    S();
    c.lineCap = "butt";
    c.setLineDash([3.6, 6]);
    l(dark2, 9, d);
    R();
    S();
    tr(0, -2.75);
    l("#ffcb7ba8", 1.39, d);
    R();
    S();
    c.lineCap = "butt";
    c.setLineDash([1.4, 8.2]);
    l("#ffb5554d", 8.6, d);
    R();
    let pair = d.split(" ").slice(-2).map(Number);
    e("#ffe2a6", pair[0], pair[1], 4.68, 4.5);
  }
  if (!sit) tail(false);
  function foot2(front, far) {
    let off = far ? -1 : 1;
    let X = (front ? 23 : -23) + off * (front ? -5 : 5), Y = far ? -4.6 : -3.4;
    let lift = 0;
    if (run) {
      const u = ((stride2 / (PI * 2) + (front ? 0 : 0.54) + (far ? 0.108 : 0)) % 1 + 1) % 1, h = 0.286;
      const a = cl((u - h) / (1 - h));
      let dx = u < h ? 105 * (h * 0.5 - u) : 105 * (h * (ease(a) - 0.5) - (1 - h) * sin(a * PI * 2) / (PI * 2));
      lift = sin(PI * a);
      X = (front ? 21 : -25) + dx;
      Y -= (front ? 12.7 : 12) * lift * (1 + (front ? 0.27 : -0.29) * cos(PI * a));
    }
    if (leap) {
      let reach2 = front ? ramp(0.03, 0.28) * (1 - ramp(0.68, 0.96)) : ramp(0.04, 0.31) * (1 - ramp(0.52, 0.92));
      let spread = air * (far ? 4 : -3);
      X += front ? reach2 * 34 + spread : -reach2 * 30 + spread + 15 * ramp(0.48, 0.8) * (1 - ramp(0.84, 1));
      lift = front ? ramp(0, 0.28) * (1 - ramp(0.57, 0.94)) : ramp(0.16, 0.47) * (1 - ramp(0.76, 1));
      Y -= lift * (far ? 17 : 14);
    }
    if (sit) X = front ? far ? 23 : 12 : -5;
    return { X, Y, lift };
  }
  function leg(front, far) {
    let { X, Y, lift } = foot2(front, far);
    let hx3 = front ? bx : ax, hy3 = front ? by : ay;
    const knee = front ? -1 : 1;
    let dx = X - hx3, dy = Y - hy3, d = Math.hypot(dx, dy);
    let fold = Math.sqrt(max(0, 1 - (d / 34) ** 2));
    let kx = hx3 + dx * 0.44 + knee * fold * (front ? 10 : 14);
    let ky = hy3 + dy * 0.46 + fold * (front ? -0.4 : 1.8);
    let ankle = X - (front ? 2.3 + lift * 3 : 5.1 + fold * 3.8), ankleY = Y - (front ? 4.2 : 4.9);
    if (!front && sit) {
      kx = -7;
      ky = -11;
      ankle = -18;
      ankleY = -6.3;
    }
    const path = "M" + hx3 + " " + hy3 + " L" + kx + " " + ky + " L" + ankle + " " + ankleY + " L" + X + " " + Y;
    const sock = "M" + segment(0.75, kx, ankle) + " " + segment(0.75, ky, ankleY) + " L" + ankle + " " + ankleY + " L" + X + " " + Y;
    const base = far ? "#bc5f2c" : "#f29b4a", milk = far ? "#efc293" : white;
    let paw = "M-4 -2Q-3 -5 1 -4L4 -3Q7 -2 6 1Q5 3 0 3Q-5 3 -5 1Z";
    l(ink2, 10.1, path);
    l(base, 8.45, path);
    l(milk, 8.27, sock);
    S();
    tr(X, Y);
    rot(lift * (front ? 0.41 : -0.38));
    shape(milk, paw, "#82432b", 0.8);
    p(milk, "M-7 -5L-2 -5L0 1L-4 1Z");
    l("#bc845d", 0.59, "M3.6 2.4L3.5 .3M1 2.8L.8 .9");
    R();
    if (!far) {
      S();
      tr(hx3, hy3);
      const angle = Math.atan2(hx3 - kx, ky - hy3);
      rot(angle);
      let h = Math.max(7, Math.hypot(kx - hx3, ky - hy3));
      if (front) {
        shape(ver(-7, h, "#ffa951", "#f19b47", "#ffe4ad"), "M-6 -6Q-9 2 -5 " + h + "Q0 " + (h + 5) + " 4 " + h + "Q8 1 7 -7", "#b75f2c", 0.71);
        p("#c3692b", "M-6 .8L-.7 3L-6 4ZM-6 6L1 7L-5 9Z");
      } else {
        shape(hor(-14, 12, "#dd762f", "#ffb55c", "#fda151"), "M-12 -2C-14 -17 7 -18 11 -5Q14 2 6 " + h + "Q2 " + (h + 4) + " -4 " + h + "L-9 7", "#a75125", 0.75);
        p("#bc5d27", "M-11 -6Q-3 -8 5 -2Q-4 -5 -11 -2ZM-11 .4Q-3 -2 3 2Q-4 .8 -10 4ZM-8 6Q-3 4 2 7Q-3 6 -6 9Z");
        l("#ffd888", 0.98, "M-11 -7Q-6 -16 5 -11");
      }
      R();
    }
  }
  leg(false, true);
  leg(true, true);
  S();
  tr(ax, ay);
  rot(Math.atan2(by - ay, bx - ax));
  scale(Math.hypot(bx - ax, by - ay) / 42, 1);
  let top = -18 - 10 * arch, belly = 10 + 4 * air - 7 * arch;
  let body = "M-16 2C-20 -11 -7 -15 1 -16C16 " + top + " 29 " + (top + 3) + " 43 -14Q59 -13 61 0Q58 15 45 14C29 " + belly + " 24 " + belly + " 7 14Q-15 18 -16 2Z";
  shape(ver(top, 16, "#ffb54f", "#ec8934", "#cc6226"), body);
  S();
  c.clip(new Path2D(body));
  p("#ffb556", "M-15 -26H57V-12L42 -7L39 -11L31 -4L31 -10L21 -5L22 -10L6 0L11 -9L-15 -4Z");
  for (let i = 0; i < 7; i++) {
    let u = i * 6.4, vv = -15 - sin(i * 0.5) * (1 + 7 * arch);
    S();
    tr(u, vv);
    p(i % 2 ? dark2 : "#b85b22", "M-1 -4L4 -4Q4 2 " + i * 0.86 + " " + (i % 2 ? 7 : 11) + "Q1 7 -1 -4Z");
    R();
  }
  p("#ffdaad", "M-7 5L2 10Q16 " + (belly - 4) + " 27 " + (belly - 1) + "L26 6L40 9L45 -6L65 -10L63 19H-7Z");
  l("#ffe097", 1.6, "M-7 -13Q-2 -15 1 -15C16 " + (top + 1) + " 29 " + (top + 4) + " 43 -13");
  R();
  R();
  leg(false, false);
  leg(true, false);
  if (sit) tail(true);
  let hx2 = bx + (sit ? 4 : 15 + 3 * air + 2 * ext), hy2 = by - (sit ? 13.1 : 9 + air * 2) + 0.73 * bob;
  S();
  tr(hx2, hy2);
  p("#ffebb9", "M-13 0L11 4L6 15L4 12L0 20L-1 17L-6 21L-9 4Z");
  rot((leap ? pitch * 0.023 : run ? 0.066 + 0.037 * sin(stride2) : 0.034 * sin(2 * t2)) + 0.083 * crouch);
  const twitch = 0.19 * Math.pow(max(0, sin(2.37 * t2)), 18);
  for (let i of [-1, 1]) {
    S();
    tr(i * 11, -7);
    scale(i, 1);
    rot(i < 0 ? twitch + air * 0.43 + (run ? 0.34 : 0) : -0.1);
    shape(i < 0 ? "#f59649" : "#d97139", "M-8 1Q-6 -9 5 -14Q7 -13 4 -1L3 4Z");
    p("#da8061", "M-4 -4L3 -11L2 0Z");
    l("#ffe39b", 1, "M-6 -5L4 -13");
    R();
  }
  shape(ver(-15, 11, "#f29641", "#ffbd73", "#ffe1a6"), "M-16 -4Q-13 -16 1 -15Q14 -15 16 -5L18 3L16 4L17 6Q10 14 1 13Q-9 14 -17 7L-15 6L-19 3L-16 2Z");
  let gaze2 = sit ? 1.3 + 1.2 * sin(0.96 * t2) : 5.2;
  p("#fff2ce", "M-13 9L-4 5L4 5L" + (gaze2 + 2) + " -4L11 4L17 5Q11 13 2 13Q-9 12 -13 9Z");
  p(dark2, "M-8 -12L-3 -14L0 -7ZM0 -14L5 -14L4 -6ZM8 -13L12 -11L8 -7ZM-16 -4L-6 -1L-16 -.6ZM-16 1L-7 4L-15 5ZM13 -5L16 -4L14 -2Z");
  l("#ffe095", 0.97, "M-15 -6Q-7 -17 7 -13");
  l("#ffc474", 0.62, "M-14 -10L-17 -16M-13 -10L-16 -13M-14 3L-19 -.3");
  S();
  tr(gaze2, 0);
  let blinkNow = 1 - 0.98 * Math.pow(max(0, sin(t2 * 1.87 + 0.5)), 148);
  for (let i of [-1, 1]) {
    S();
    scale(i, 1);
    let u = i === 1 ? 6.38 : 5.66;
    if (blinkNow < 0.26) l("#763624", 1.06, "M3 .3Q6 2 9 0");
    else {
      e("#462627", u, 0, i === 1 ? 2.12 : 2.62, 2.85 * blinkNow);
      e("#fffae2", u - 0.66, -0.67 * blinkNow, 0.8, 0.82 * blinkNow);
    }
    l("#fff7de", 0.56, "M5 5Q12 2 18 4M5 6Q12 5 19 8M5 7L15 11");
    R();
  }
  shape("#df7262", "M-2 4Q0 3.2 2 4L0 6Z", "#904232", 0.6);
  l("#723826", 0.72, "M0 6Q0 8 -3 7M0 6Q1 8 3 7");
  R();
  R();
  R();
}
;
spots.push({ id: "cassette", name: "蓝色磁带", x: 341, y: 534, w: 50, h: 34, stop: 423 });
const orange = (() => {
  const cat = byId("cat"), floorY = 707;
  let mode = "bed", age = 0, span = 0, cycle = 0, dir = 1, x = 345, y = 528, end = 1185;
  let pose = "stand", part = 0, sleep = 0, away = false, excursion = 0, returnSoon = false;
  function enter(next, duration) {
    mode = next;
    age = 0;
    span = duration;
  }
  function align() {
    cat.x = x;
    cat.y = y - (away ? 28 : 23);
    cat.w = away ? 104 : 105;
    cat.h = away ? 66 : 58;
    cat.name = !away ? "橘子" : mode === "sit" ? "叫橘子回来" : "橘子";
    cat.stop = away ? cl(x - 80, 154, 1450) : catStand;
  }
  function reset2() {
    x = 345;
    y = 528;
    cycle = 0;
    dir = 1;
    part = 0;
    away = returnSoon = false;
    excursion = 0;
    sleep = 5.55;
    enter("bed", 0);
    align();
  }
  function spot() {
    const candidates = excursion % 2 === 0 ? [1231, 1350, 1140, 657, 574] : [630, 569, 866, 1162, 1304];
    return candidates.find((j) => abs(j - deskSeat.x) > 114 && abs(player - j) > 98 && !loose.some((a) => a.place === "地板" && abs(a.x - j) < a.w * 0.5 + 60)) || candidates[0];
  }
  function stir() {
    if (mode !== "bed") return;
    end = spot();
    excursion++;
    returnSoon = false;
    pet = t;
    enter("wake", 0.52);
  }
  function call() {
    if (!away) {
      stir();
      return;
    }
    returnSoon = true;
    if (mode === "sit") age = max(age, span - 0.19);
  }
  function paws(gain) {
    const ac = Foley.context();
    if (!ac || muted || ac.state !== "running") return;
    let a = ac.createOscillator(), v2 = ac.createGain(), when = ac.currentTime;
    a.frequency.setValueAtTime(138, when);
    a.frequency.exponentialRampToValueAtTime(56, when + 0.053);
    v2.gain.setValueAtTime(1e-4, when);
    v2.gain.linearRampToValueAtTime(gain, when + 8e-3);
    v2.gain.exponentialRampToValueAtTime(1e-4, when + 0.085);
    a.connect(v2);
    v2.connect(Foley.output());
    a.start(when);
    a.stop(when + 0.1);
    a.onended = () => {
      a.disconnect();
      v2.disconnect();
    };
  }
  function tick2() {
    if (phase !== "intro" || viewing || paused) return;
    if (mode === "bed") {
      if (target === "cat" || focusObject === "cat" && t - framing < 1 || fixtureHand || moving || pushPlan || chilly() || t < inputLock || reveal) return;
      sleep -= dt;
      if (sleep <= 0) stir();
      return;
    }
    if (mode === "wake" && (target === "cat" || t < inputLock)) {
      sleep = 4.2;
      enter("bed", 0);
      return;
    }
    if (mode === "sit" && (target === "cassette" || t < inputLock)) return;
    age += dt;
    const f = cl(age / span);
    if (mode === "wake") {
      if (f >= 1) {
        away = true;
        pose = "stand";
        dir = 1;
        part = 0.3;
        enter("gather", 0.33);
        if (hoverItem === "cat") hoverItem = "";
      }
    } else if (mode === "gather") {
      x = 345 + 22 * ease(f);
      part = 0.32 + 0.6 * sin(PI * f) - 0.32 * f;
      if (f >= 1) enter("down", 0.58);
    } else if (mode === "down" || mode === "up") {
      const u = mode === "down" ? f : 1 - f;
      pose = "leap";
      part = f;
      x = 367 + 139 * u;
      y = 528 + (floorY - 528) * u - 4 * 102 * u * (1 - u);
      if (f >= 1) {
        paws(mode === "down" ? 0.031 : 0.014);
        enter(mode === "down" ? "land" : "tuck", mode === "down" ? 0.14 : 0.54);
      }
    } else if (mode === "land") {
      pose = "stand";
      part = ease(f);
      x = 506 + 9 * f * f;
      if (f >= 1) enter("out", (end - 515) / 339);
    } else if (mode === "out" || mode === "back") {
      const out2 = mode === "out";
      const u = out2 ? f : 1 - f;
      const travel = u < 0.83 ? u / 0.915 : 1 - (1 - u) ** 2 / (0.34 * 0.915);
      const nx = 515 + (end - 515) * travel;
      if (out2 && x <= player + 85 && nx > player + 85 && facing === -1 && !target && !moving && !pushPlan && !fixtureHand && walk < 0.05 && abs(goal - player) < 2 && player < 560 && t > inputLock) facing = 1;
      const old = cycle;
      cycle += abs(nx - x) * TAU / 105;
      if (floor(old / PI) !== floor(cycle / PI)) paws(55e-4);
      x = nx;
      pose = "run";
      part = 1;
      y = floorY;
      if (f >= 1) enter(out2 ? "settle" : "spring", out2 ? 0.26 : 0.21);
    } else if (mode === "settle") {
      pose = "stand";
      part = 1 - 0.29 * ease(f);
      if (f >= 1) enter("sit", returnSoon ? 0.35 : 6.4);
    } else if (mode === "sit") {
      pose = "sit";
      if (f >= 1 || abs(x - deskSeat.x) < 65 || loose.some((a) => a.place === "地板" && abs(a.x - x) < 63)) enter("turn", 0.43);
    } else if (mode === "turn") {
      pose = "stand";
      part = 0.52 + 0.48 * ease(f);
      if (f > 0.4) dir = -1;
      if (f >= 1) enter("back", (end - 515) / 339);
    } else if (mode === "spring") {
      pose = "stand";
      part = 1 - ease(f);
      x = 515 - 9 * ease(f);
      if (f >= 1) enter("up", 0.63);
    } else if (mode === "tuck") {
      pose = "stand";
      part = 0.44 * sin(PI * f);
      x = 367 - 22 * ease(f);
      if (f >= 1) {
        enter("bed", 0);
        away = returnSoon = false;
        pet = -1;
        sleep = 27 + 9 * sin(excursion * 4.2);
      }
    }
    align();
  }
  function paint() {
    if (!away) return;
    S();
    const h = floorY - y, near = cl(1 - h / 194);
    if (near > 0.01) {
      c.globalAlpha = near * 0.67;
      e("#351e2179", x - 4, floorY - 2, 51 - 19 * near, 4.2);
      e("#38181452", x - 18, floorY - 1, 58 - 16 * near, 6.3);
    }
    R();
    drawTabby(x, y, dir, cycle, pose, part, t);
  }
  reset2();
  return {
    reset: reset2,
    tick: tick2,
    paint,
    call,
    get away() {
      return away;
    },
    get mode() {
      return mode;
    },
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    hit(u, v2) {
      return away && abs(u - cat.x) < cat.w * 0.51 && abs(v2 - cat.y) < cat.h * 0.5;
    }
  };
})();
let room = true, phase = "title", noteAge = -1, notice = false, startTime = 0, spray = [], waterQ = 1, footBus = null;
let muted = false, running = false, keys = /* @__PURE__ */ new Set(), touching = false, dt = 0, prev = performance.now(), since = 0, at = 0, lastClick = -10, holdMode = false, reveal = false, read = false;
let Q = [], saying = false, wordEnd = 0, wordT = 0, lookX = 0, tilt = 1, faceUp = 0, soften = 0, wet = 1, drag = null, carrying = false, handled = false, kept = false, completion = -1, waitAt = -1, secondChance = false, gesture = 0, prevBlink = 0, nextBlink = 3.1, foot = 0;
let gx = 791, gy = 620, hx = -58, hy = 38, turn = 0, beforeMove = 0, holdPose = 0, dragDist = 0, lastX = 0, lastY = 0, waterLevel = 0, taskHint = "", clockIn = 0;
let camAim = [0, 0, 1], camSmooth = 2.7, locked = false, mediaFocus = false;
const action = (m) => {
  phase = m;
  at = t;
  since = 0;
  Q = [];
  hint("");
  mark("");
  drag = null;
  gesture = 0;
  stageCursor();
};
function soon(n, f) {
  Q.push([t + n, f]);
}
function aim(x, y, z, s = 2.7) {
  camAim = [x, y, z];
  camSmooth = s;
}
function sound() {
  if (!running) {
    running = true;
    try {
      Foley.start();
      footBus = Foley.context();
      Foley.mute(muted);
      Score.mute(muted);
    } catch (e2) {
    }
  }
}
function text(el, str) {
  if (el.innerText !== str) el.textContent = str;
}
function hint(s) {
  if (s !== taskHint) {
    $("hint").textContent = s;
    $("hint").style.opacity = s ? 1 : 0;
    taskHint = s;
  }
}
function mark(s, x, y, d = 1, link = "") {
  let g = $("guide");
  if (!s) {
    g.style.opacity = 0;
    g.dataset.hit = "";
    return;
  }
  let [u, j] = project(x, y, d);
  g.style.left = cl(u / 16, s.length > 6 ? 7.7 : 5.2, s.length > 6 ? 92.3 : 94.8) + "%";
  g.dataset.hit = phase === "intro" && (s.startsWith("遇见") || link) ? "yes" : "";
  g.dataset.item = link || "phone";
  g.style.top = j / 8 + "%";
  g.style.opacity = 1;
  if (g.getAttribute("data-m") !== s) {
    g.dataset.m = s;
    g.innerHTML = "<span>" + s + "</span>";
  }
}
function project(x, y, d = 1) {
  let a = camera, f = 1 + (a.z - 1) * d;
  return [800 - (a.x + a.dx) * d + (x - 800) * f, 400 - (a.y + a.dy) * d + (y - 400) * f];
}
function local(e2, d = 1) {
  let b = game.getBoundingClientRect(), x = (e2.clientX - b.left) / b.width * 1600, y = (e2.clientY - b.top) / b.height * 800, a = camera, f = 1 + (a.z - 1) * d;
  return [800 + (x - 800 + (a.x + a.dx) * d) / f, 400 + (y - 400 + (a.y + a.dy) * d) / f];
}
function say(far, str, duration) {
  wordT = t;
  wordEnd = t + duration;
  saying = !far;
  $("sub").classList.toggle("far", far);
  $("sub").textContent = str;
  $("sub").style.opacity = 1;
  hint("");
}
function he(str, dur = 2.05) {
  say(true, str, dur);
}
function she(str, dur = 1.7) {
  say(false, str, dur);
}
function sil() {
  wordEnd = t;
  saying = false;
  $("sub").style.opacity = 0;
}
function stageCursor() {
  out.style.cursor = room ? "pointer" : ["wash", "carry", "notice"].includes(phase) ? "grab" : "default";
}
function moveTo(x, a = "") {
  if (!isCold(a)) shutCold();
  reach = null;
  woodAbort();
  focusOn = focusObject = "";
  target = a;
  goal = cl(x, 146, 1452);
  acted = 1;
  lastClick = t;
  hint("");
  pick = 0;
}
let pace = 0, lastStep = 0;
function walkIn() {
  if (viewing || t < inputLock) {
    pace = 0;
    walk *= Math.exp(-dt * 21);
    return;
  }
  if (pushPlan && pushPlan.stage !== "approach") {
    markSteps();
    return;
  }
  let direct = +(keys.has("ArrowRight") || keys.has("KeyD")) - (keys.has("ArrowLeft") || keys.has("KeyA"));
  if (direct && phase === "intro") {
    hoverItem = selectItem = "";
    moveTo(player + 24 * direct);
  }
  let dx = goal - player, go = abs(dx) > 0.8;
  if (lastStep < t - 0.14) pace = 0;
  lastStep = t;
  let dir = dx > 0 ? 1 : -1;
  if (go && dir !== facing) pace = 0;
  let limit = go ? min(walkSpeed, direct ? walkSpeed : sqrt(2 * 788 * abs(dx))) : 0;
  pace = go ? min(limit, pace + dt * 855) : 0;
  walk = mix(walk, pace / walkSpeed, 1 - Math.exp(-dt * 15));
  if (go) {
    facing = dir;
    let delta = min(pace * dt, abs(dx));
    player += delta * facing;
    stride += delta / (stepRadius * actorScale);
    let i = floor((stride + 1.55) / PI);
    if (i > foot) {
      foot = i;
      if (!muted) feet();
    }
  } else if (target && phase === "intro") {
    arrive(target);
  }
  if (phase === "intro") {
    markSteps();
  }
}
function answer() {
  coldReset();
  closeObject();
  $("undo").hidden = true;
  $("locate").hidden = true;
  Score.fade(0.6);
  action("cut");
  Foley.ring(false);
  aim(cl((byId("phone").x - 800) * 0.48, -284, 284), 91, 1.42, 4.4);
  keys.clear();
  clockIn = t;
  soon(0.61, () => {
    Foley.call(true);
    Foley.water(0.6, 0.24);
  });
  soon(0.81, () => {
    room = false;
    action("opening");
    clockIn = t - 0.61;
    startTime = t;
    tilt = 0.55;
    bow = 0.43;
    lookX = 0.55;
    gaze = 0.53;
    gx = 788;
    gy = 601;
    camera.x = 14;
    camera.y = 22;
    camera.z = 1.04;
    aim(0, 13, 1.044);
    soon(0.62, () => he("喂，林夏？", 1.63));
    soon(2.61, () => {
      she("嗯。", 1.05);
      tilt = 1;
    });
    soon(4.2, () => he("现在方便吗？", 1.97));
    soon(6.55, () => {
      she("嗯，正洗碗呢。就剩一个盘子。", 2.4);
      tilt = 1.18;
    });
    soon(8.93, washStart);
  });
}
function washStart() {
  action("wash");
  lookX = 0.96;
  tilt = 1.26;
  aim(-23, 78, 1.214, 1.72);
  soon(0.85, () => {
    if (!handled) hint("在盘子上来回擦洗　　·　　也可以按住空格");
  });
  soon(3.9, () => {
    if (!handled) mark("按住拖动", pltX + pressX, pltY + pressY - 53);
  });
}
function wipe(x, y) {
  if (phase !== "wash") return;
  if (!handled) {
    handled = true;
    hint("");
    mark("");
    Foley.clink("near", 0.27);
  }
  let d = Math.hypot(x - pltX, y - pltY), r = d > 93 ? 93 / d : 1;
  hx = (x - pltX) * r;
  hy = (y - pltY) * r;
  turn = cl(hx / 110, -1, 1);
}
function scrub() {
  let j = 0;
  for (let a of bubbles) {
    let [x, y, s, f] = a, ss = sin(-0.23 + wring * 0.12), cs = cos(-0.23 + wring * 0.12);
    if (handled && Math.hypot(x * cs - y * 0.84 * ss - pressX, y * 0.84 * cs + x * ss - pressY) < 42 + s * 0.53 && f > 0) {
      a[3] = max(0, f - dt * 17);
      if (f === 1 && rand() < 0.26) spray.push([x + pltX, y + pltY, rnd(-94, 139), rnd(-120, 20), 0]);
    }
    if (a[3] > 0.1) j++;
  }
  if (handled && t - lastClick > 4.5 && since > 6) hint("把剩下的泡沫擦掉　　·　　也可以按住空格");
  if (j < 14 || dragDist > 1550) {
    for (let a of bubbles) a[3] = 0;
    hx = -74;
    hy = 68;
    turn = 0;
    speed = 0;
    Foley.rub(0);
    action("rail");
    aim(9, 3, 1.027, 1.95);
    gy = 631;
    gx = 780;
    tilt = 0.75;
    lookX = 0.63;
    Foley.clink("near", 0.39);
    Foley.water(0.17, 0.28);
    wet = 0.21;
    soon(0.41, () => {
      Foley.clink("far", 0.85);
      lookX = 0.46;
    });
    soon(1.28, () => {
      railTime = t;
      tilt = 0.16;
      faceUp = 0.25;
      Foley.train("near", 5.9);
    });
    soon(2.48, () => {
      he("你刚说什么？", 1.88);
      lookX = -0.42;
      faceUp = 0.74;
    });
    soon(4.8, () => she("等一下，车过去。", 2.18));
    soon(7.5, () => {
      tilt = 0.45;
      faceUp = 0;
      lookX = 0.52;
      she("好了。", 1.3);
    });
    soon(9.14, () => Foley.train("far", 5.9));
    soon(10.24, () => {
      lookX = 0.17;
      tilt = 0.13;
      faceUp = 0.6;
    });
    soon(11.22, () => she("又一趟？", 1.72));
    soon(13.53, () => {
      Score.play("river");
      he("这回是我这边。", 2.28);
      aim(-31, 3, 1.09, 1.1);
      soften = 0.48;
    });
    soon(16.3, () => {
      tilt = 0.37;
      faceUp = 0.18;
      lookX = 0.51;
      she("你也住过江线边上啊？", 2.3);
    });
    soon(18.98, () => he("嗯，南岸。", 1.77));
    soon(21.12, () => {
      soften = 0.78;
      she("我在北岸。", 1.91);
    });
    soon(23.52, () => {
      placeReady();
    });
  }
}
function placeReady() {
  action("carry");
  aim(-10, 50, 1.16);
  Foley.clink("far", 0.8);
  Foley.water(0, 0);
  wet = 0;
  gx = 892;
  gy = 607;
  lookX = 0.59;
  tilt = 0.57;
  faceUp = 0;
  soften = 0.13;
  hx = -86;
  hy = 43;
  soon(0.34, () => {
    tilt = 0.88;
    lookX = 1;
  });
  soon(1.32, () => he("你洗完了？", 1.88));
  soon(3.52, () => {
    carrying = true;
    hint("←　再洗一会儿　　　　　拖动盘子　　　　　放上沥水架　→");
  });
}
function moveDish(x) {
  if (!carrying || phase !== "carry") return;
  gx = cl(x, 769, 1026);
  gy = 603 + abs(gx - 890) * 0.16;
  turn = (gx - 890) / 168;
  if (x < 810 || x > 984) settle(x < 810);
}
function settle(back) {
  if (phase !== "carry") return;
  kept = back;
  action("stay");
  carrying = false;
  tilt = 0.94;
  lookX = 0.89;
  turn = 0;
  aim(-67, 24, 1.11);
  if (back) {
    gx = 785;
    gy = 617;
    wet = 0.7;
    Foley.water(0.57, 0);
    soon(0.34, () => {
      she("还有一点。", 1.5);
      secondChance = true;
    });
    soon(2.65, () => {
      Foley.water(0.5, 0.6);
      Foley.clink("far", 0.38);
      lookX = 0.46;
    });
    soon(3.52, () => {
      soften = 0.96;
      tilt = 0.34;
      he("哦。", 1.65);
    });
    soon(5.37, () => {
      secondChance = false;
      lookX = 0.66;
      gy = 629;
      hx = -59;
      hy = 53;
      wet = 0.05;
      Foley.water(0, 0.22);
    });
  } else {
    gx = 1002;
    gy = 580;
    hx = -110;
    hy = 64;
    turn = 0.9;
    soon(0.49, () => {
      Foley.clink("near", 0.96);
      she("嗯。", 1.31);
      holdPose = 1;
    });
    soon(2.62, () => {
      tilt = 0.36;
      lookX = 0.43;
      he("我也刚洗完。", 2.17);
      soften = 0.36;
    });
  }
  soon(5.97, () => {
    tilt = 0.21;
    lookX = 0.52;
    he("明晚有空吗？一起吃个饭？", 2.57);
  });
  soon(8.8, newMessage);
}
function newMessage() {
  action("notice");
  notice = true;
  noteAge = 0;
  Foley.ring(true);
  $("post").style.opacity = 1;
  $("post").innerHTML = '<article><button id="peek"><small>遇见　·　方原</small><b>查看　›</b><p>明晚那场还有两张票。</p></button><div class="decision"><button id="keep">跟陈屿说「好啊，在哪儿吃？」</button></div></article>';
  $("peek").onclick = readMessage;
  $("keep").onclick = () => chooseDate("chen");
  aim(33, 23, 1.086);
  soon(0.21, () => {
    lookX = 0.64;
    soften = 0;
    faceUp = 0.24;
  });
  soon(0.49, () => Foley.ring(false));
  soon(6.7, () => {
    he("……林夏？", 1.66);
    faceUp = 0.36;
  });
  soon(10.2, () => hint("可以点开消息，也可以接着聊"));
}
function readMessage() {
  if (!notice || read) return;
  action("reading");
  read = true;
  sil();
  Foley.ring(false);
  Foley.water(0, 0.06);
  aim(70, 39, 1.125);
  lookX = 0.7;
  tilt = 0.48;
  $("post").innerHTML = '<article><div class="old"><small>星期一　19:32　·　我</small><p>你说的那个电影，我也想看。<br>周五有空吗？</p></div><small>刚刚　·　方原</small><p>明晚那场还有两张票。</p></article>';
  soon(1.6, () => {
    let a = document.createElement("div");
    a.style.animation = "appear .45s both";
    a.innerHTML = '<p>七点，靠过道的行吗？</p><div class="decision"><button id="ticket">回「好，靠过道」</button><button id="keep">跟陈屿约饭</button></div>';
    $("post").firstChild.append(a);
    $("ticket").onclick = () => chooseDate("fang");
    $("keep").onclick = () => chooseDate("chen");
  });
  soon(5.47, () => {
    he("……喂？", 1.84);
    faceUp = 0.48;
  });
}
function chooseDate(v2) {
  if (outcome) return;
  outcome = v2;
  action("talk");
  sil();
  Foley.ring(false);
  notice = false;
  Foley.water(0, 0);
  $("post").style.opacity = 0;
  $("post").innerHTML = "";
  faceUp = 0;
  aim(-30, 12, 1.096, 1.44);
  lookX = 0.45;
  tilt = 0.53;
  if (v2 === "chen") {
    soon(0.6, () => {
      she(read ? "嗯。一起吃吧。" : "好啊。在哪儿吃？", 2.05);
      soften = 0.42;
    });
    soon(3.24, () => he("北岸二号口有家面馆，还开吗？", 2.85));
    soon(6.58, () => {
      she("开着呢。老板刚换了个招牌。", 2.62);
      tilt = 0.06;
      faceUp = 0.36;
      soften = 0.73;
    });
    soon(9.76, () => he("那我坐过来。六点半？", 2.28));
    soon(12.47, () => {
      she("行。我到站口接你。", 2.16);
      soften = 1;
    });
    soon(15.25, endCall);
  } else {
    Foley.clink("near", 0.17);
    soon(0.6, () => she("明天约了人看电影。", 2.1));
    soon(3.33, () => {
      tilt = 0.78;
      he("哦。", 1.14);
    });
    soon(5.08, () => {
      he("那，改天？", 1.7);
      lookX = 0.44;
    });
    soon(7.49, () => {
      she("好。", 1.25);
      soften = 0.31;
      tilt = 0.21;
      faceUp = 0.32;
    });
    soon(10.05, endCall);
  }
}
function endCall() {
  action("out");
  aim(0, 0, 1.026, 1.45);
  sil();
  notice = false;
  wet = 0;
  Foley.rub(0);
  Foley.water(0, 0);
  keeps.duration = Math.floor(t - startTime);
  soon(0.37, () => {
    Foley.call(false);
    Score.play(outcome === "chen" ? "together" : "apart");
  });
  soon(2.1, () => {
    action("coda");
    riverStart = t;
    $("tape").style.transition = "opacity 1.4s";
    $("tape").style.opacity = 0;
    soon(1.66, () => Foley.train("near", 6.5));
    soon(5.82, () => {
      action("end");
      $("after").hidden = false;
      $("tape").style.transition = "";
      $("result").innerHTML = outcome === "chen" ? "<small>陈屿　　16:54</small><strong>坐车头还是车尾？</strong><br>我上次从一号口绕了半天。" : "<small>方原　　16:54</small><strong>买好了。六排，一号二号。</strong><br>对了，我给你备注什么名字？";
    });
  });
}
function reset(home = false) {
  roomSound.open(false);
  coldReset();
  fineGirl.level = 0;
  fineGirl.follow = 0;
  fineGirl.eyes = 0;
  fineGirl.settle = 0;
  fineGirl.lead = 1;
  fineGirl.inertia = 0;
  fineGirl.pitch = 0;
  fineGirl.lastT = t;
  fineGirl.restAt = t;
  fineGirl.plantedAt = t;
  fineGirl.pivot = -10;
  fineGirl.direction = home ? -1 : 1;
  fineGirl.interrupt = 0;
  fineGirl.holdStill = 0;
  if (viewing) closeObject();
  if (paused) pauseGame(false);
  autoPause = false;
  $("sleep").hidden = true;
  Q = [];
  keys.clear();
  room = true;
  reveal = false;
  read = handled = kept = secondChance = carrying = false;
  holdPose = 0;
  notice = false;
  if (!home) {
    Object.keys(keeps).forEach((n) => delete keeps[n]);
    seen.clear();
    outcome = "";
  }
  $("cover").hidden = $("after").hidden = true;
  $("locate").hidden = $("pauseBtn").hidden = false;
  $("locate").classList.remove("active");
  $("locate").lastChild.textContent = "找物件";
  $("locate").setAttribute("aria-pressed", false);
  sil();
  action("intro");
  $("tape").style.transition = "";
  $("tape").style.opacity = 1;
  $("post").innerHTML = "";
  $("post").style.opacity = 0;
  pace = 0;
  player = goal = home ? 1277 : 478;
  acted = 0;
  walk = 0;
  stride = 0;
  foot = 0;
  pet = -1;
  stereo = 0;
  pick = 0;
  facing = home ? -1 : 1;
  target = hoverItem = selectItem = "";
  dragDist = 0;
  railTime = t - 25;
  gx = pltX = 791;
  gy = pltY = 620;
  hx = pressX = -58;
  hy = pressY = 38;
  tilt = bow = 1;
  glint = raise = faceUp = soften = warm = turn = 0;
  wet = waterQ = 1;
  noteAge = -1;
  dirty();
  restartObjects(home);
  orange.reset();
  camera.x = home ? 126 : -137;
  camera.y = 66;
  camera.z = 1.23;
  inputLock = t + 0.1;
  clockIn = -25;
  lastClick = t;
  armsRig.lean = 0;
  voice = 0;
  drag = null;
  gesture = 0;
  spray = [];
  sound();
  Foley.ring(false);
  Foley.call(false);
  Foley.water(0, 0);
  Foley.rub(0);
  Score.play("room");
  if (!home) {
    soon(4.2, () => {
      if (!viewing) Foley.ring(true);
    });
    soon(4.68, () => Foley.ring(false));
  }
}
function menu() {
  coldReset();
  moving = fixtureHand = pushPlan = null;
  $("undo").hidden = true;
  if (viewing) closeObject();
  if (paused) pauseGame(false);
  autoPause = false;
  keys.clear();
  release();
  sil();
  action("title");
  $("undo").hidden = true;
  titleTime = t;
  if (running) {
    Score.fade(0.3);
    Foley.stop();
    running = false;
    footBus = null;
  }
  $("shade").classList.remove("on");
  $("cover").hidden = false;
  $("after").hidden = $("locate").hidden = $("pauseBtn").hidden = $("sleep").hidden = true;
  $("post").innerHTML = "";
  $("tape").style.transition = "";
  $("tape").style.opacity = 0;
  lastInput = performance.now();
}
$("again").onclick = () => reset();
$("backHome").onclick = () => reset(true);
$("begin").onclick = () => {
  if (ready) reset();
};
const roomSound = (() => {
  const storeKey = "riverline.audio.v1", panel = $("audioPanel"), button = $("sound");
  const strips = [...document.querySelectorAll(".mixStrip")], waves = $("wave").getAttribute("d");
  let level = 65;
  try {
    const v2 = JSON.parse(localStorage.getItem(storeKey));
    if (v2 && Number.isInteger(v2.level) && v2.level > 0 && v2.level <= 100) {
      level = v2.level;
      muted = v2.muted === true;
    }
  } catch (e2) {
  }
  function apply(save) {
    const n = muted ? 0 : level;
    Foley.setVolume(level / 100);
    Foley.mute(muted);
    Score.mute(muted);
    if (running) coldFoley("mute");
    $("wave").setAttribute("d", muted ? "M15 8l7 7-2 2-7-7zm0 9l7-7-2-2-7 7z" : level < 40 ? "M15 8h2v8h-2z" : waves);
    button.title = muted ? "音量 · 已静音" : "音量 · " + n + "%";
    button.setAttribute("aria-label", button.title);
    for (const strip of strips) {
      const input = strip.querySelector("input"), mute = strip.querySelector("button");
      input.value = n;
      input.style.setProperty("--fill", n + "%");
      strip.querySelector("output").textContent = n + "%";
      mute.textContent = muted ? "恢复" : "静音";
      mute.title = muted ? "恢复至 " + level + "%　M" : "静音　M";
    }
    if (save) try {
      localStorage.setItem(storeKey, JSON.stringify({ level, muted }));
    } catch (e2) {
    }
  }
  function toggle() {
    muted = !muted;
    apply(true);
  }
  function open(show) {
    panel.hidden = !show;
    button.parentElement.classList.toggle("audioOpen", show);
    button.setAttribute("aria-expanded", String(show));
    if (show) {
      keys.clear();
      panel.querySelector("input").focus({ preventScroll: true });
    }
  }
  for (const strip of strips) {
    strip.querySelector("input").oninput = (e2) => {
      const value = Number(e2.currentTarget.value);
      if (value > 0) level = value;
      muted = value === 0;
      apply(true);
    };
    strip.querySelector("button").onclick = toggle;
  }
  button.onclick = () => open(panel.hidden);
  const outside = (e2) => {
    if (!panel.hidden && !panel.contains(e2.target) && !button.contains(e2.target)) open(false);
  };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("focusin", outside);
  apply(false);
  return { toggle, open, button, panel };
})();
$("zoom").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {
  });
  else if (document.documentElement.webkitRequestFullscreen) document.documentElement.webkitRequestFullscreen();
};
out.addEventListener("pointerdown", (e2) => {
  e2.preventDefault();
  if (phase === "title") {
    if (ready) reset();
    return;
  }
  if (paused || viewing || t < inputLock) return;
  sound();
  if (room) {
    if (phase !== "intro" || moving || fixtureHand || e2.button !== 0) return;
    let [x2, y2] = local(e2), a = nearestLoose(x2, y2);
    if (orange.hit(x2, y2)) {
      goItem("cat");
      return;
    }
    if ((a == null ? void 0 : a.place) !== "地板" && coldHit(x2, y2) && !chairHere(x2, y2)) clickRoom(x2, y2);
    else if (a) takeStart(e2, a, x2, y2);
    else if (["chair", "lamp"].includes(itemAt(x2, y2))) fixtureStart(e2, itemAt(x2, y2));
    else clickRoom(x2, y2);
    return;
  }
  let [x, y] = local(e2);
  if (phase === "notice" && x > 1105 && y > 379 && notice) {
    readMessage();
    return;
  }
  if (phase === "wash" || phase === "carry" && carrying) {
    if (Math.hypot(x - pltX, y - pltY) > 238) return;
    out.setPointerCapture(e2.pointerId);
    drag = { x, y, x0: x, init: pltX, id: e2.pointerId };
    out.style.cursor = "grabbing";
    if (phase === "wash") wipe(x, y);
  }
});
out.addEventListener("pointermove", (e2) => {
  if (room && phase === "intro" && !viewing && !paused) {
    if (fixtureHand) {
      fixtureMove(e2);
      return;
    }
    if (moving) {
      takeMove(e2);
      return;
    }
    let [u, v2] = finger(e2);
    driftLook.x = cl((u - 800) / 800, -1, 1);
    driftLook.y = cl((v2 - 400) / 400, -1, 1);
    hoverItem = itemAt(...local(e2));
    selectItem = "";
    out.style.cursor = movable(hoverItem) || ["chair", "lamp"].includes(hoverItem) ? "grab" : hoverItem ? "pointer" : "default";
  }
  if (!drag || drag.id !== e2.pointerId) return;
  let [x, y] = local(e2);
  if (phase === "wash") {
    dragDist += Math.hypot(x - drag.x, y - drag.y);
    wipe(x, y);
  }
  if (phase === "carry") moveDish(drag.init + x - drag.x0);
  if (drag) {
    drag.x = x;
    drag.y = y;
  }
});
function release() {
  if (phase === "carry" && drag) {
    gx = 891;
    gy = 608;
  }
  drag = null;
  stageCursor();
}
out.onpointerup = (e2) => {
  if (fixtureHand) fixtureEnd(e2);
  else if (moving) takeEnd(e2);
  else release();
};
out.onlostpointercapture = out.onpointercancel = (e2) => {
  if (fixtureHand) fixtureEnd(e2, true);
  else if (moving) takeEnd(e2, true);
  else release();
};
out.onpointerleave = (e2) => {
  var _a, _b;
  if ((_b = (_a = e2.relatedTarget) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, "#guide")) return;
  hoverItem = "";
};
$("guide").onpointerdown = (e2) => {
  if (phase === "intro" && !paused && !viewing && t >= inputLock) {
    e2.preventDefault();
    goItem($("guide").dataset.item);
  }
};
$("guide").onpointerleave = () => {
  hoverItem = "";
};
function audioPause() {
  let f = Foley.context();
  if (!f || f.state === "closed") return;
  if (paused || autoPause || document.hidden) {
    if (f.state === "running") f.suspend().catch(() => {
    });
  } else if (f.state !== "running") f.resume().catch(() => {
  });
}
function pauseGame(v2) {
  roomSound.open(false);
  if (fixtureHand) fixtureEnd(null, true);
  if (moving) takeEnd(null, true);
  paused = v2;
  $("pause").hidden = !v2;
  keys.clear();
  release();
  audioPause();
}
$("pauseBtn").onclick = () => pauseGame(true);
$("resume").onclick = () => pauseGame(false);
$("restart").onclick = menu;
function checkIdle(n) {
  if (phase === "title") return;
  let diff = (n - lastInput) / 1e3;
  if (diff > 132 || phase === "end" && since > 52 && diff > 38) {
    menu();
    return;
  }
  if (!autoPause && diff > 120) {
    autoPause = true;
    $("sleep").hidden = false;
    audioPause();
  }
}
for (let type of ["pointerdown", "keydown", "pointermove", "wheel"]) document.addEventListener(type, (e2) => {
  if (type === "pointermove" && autoPause) return;
  lastInput = performance.now();
  if (autoPause) {
    e2.preventDefault();
    e2.stopPropagation();
    autoPause = false;
    $("sleep").hidden = true;
    audioPause();
  }
}, true);
document.addEventListener("visibilitychange", () => {
  lastInput = performance.now();
  audioPause();
});
document.addEventListener("keydown", (e2) => {
  let k = e2.code;
  if (!roomSound.panel.hidden) {
    if (k === "Escape") {
      e2.preventDefault();
      roomSound.open(false);
      roomSound.button.focus({ preventScroll: true });
      return;
    }
    if (k === "Tab") return;
    if (e2.target.matches("input[type=range]") && k !== "KeyM" && k !== "KeyP") return;
  }
  if (fixtureHand) {
    if (k === "Escape") fixtureEnd(null, true);
    e2.preventDefault();
    return;
  }
  if (moving) {
    if (k === "Escape") takeEnd(null, true);
    e2.preventDefault();
    return;
  }
  if (k === "KeyZ" && !e2.repeat && phase === "intro" && !viewing) {
    e2.preventDefault();
    undoOne();
    return;
  }
  if (k === "Escape" || k === "KeyP") {
    if (!e2.repeat && phase !== "title") {
      if (viewing) closeObject();
      else if (!paused && k === "Escape" && chilly()) shutCold();
      else pauseGame(!paused);
    }
    e2.preventDefault();
    return;
  }
  if (k === "KeyM" && !e2.repeat) {
    roomSound.toggle();
    return;
  }
  if (k === "KeyF" && !e2.repeat) {
    $("zoom").click();
    return;
  }
  if (k === "Tab" && (viewing || paused || phase === "notice" || phase === "reading" || phase === "end")) {
    let parent = paused ? $("pause") : viewing ? $("inspect") : phase === "end" ? $("after") : $("post");
    let btns = [...parent.querySelectorAll("button:not(:disabled),input[type=range]")].filter((b) => b.offsetWidth && getComputedStyle(b).visibility !== "hidden");
    e2.preventDefault();
    if (btns.length) {
      let n = btns.indexOf(document.activeElement);
      btns[n < 0 ? 0 : (n + btns.length + (e2.shiftKey ? -1 : 1)) % btns.length].focus({ preventScroll: true });
    }
    return;
  }
  if (e2.target.matches("button") && (k === "Enter" || k === "Space")) return;
  if (viewing || paused) return;
  if (phase === "title") {
    if ((k === "Enter" || k === "Space") && !e2.repeat && ready) {
      e2.preventDefault();
      reset();
    }
    return;
  }
  if (t < inputLock) return;
  if (phase === "intro") {
    if (k === "KeyH" && !e2.repeat) {
      toggleLocate();
      return;
    }
    if (k === "Tab") {
      e2.preventDefault();
      let spots2 = visibleSpots();
      let i = spots2.findIndex((a) => a.id === selectItem);
      selectItem = spots2[i < 0 ? 0 : (i + (e2.shiftKey ? -1 : 1) + spots2.length) % spots2.length].id;
      return;
    }
    if (k === "KeyE") {
      if (!e2.repeat) goItem(selectItem || hoverItem || visibleSpots().sort((a, b) => abs(player - a.x) - abs(player - b.x))[0].id);
      return;
    }
  }
  if (!["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Space", "Enter"].includes(k)) return;
  e2.preventDefault();
  sound();
  keys.add(k);
  if (e2.repeat) return;
  if (k === "Space" || k === "Enter") {
    if (phase === "intro") goItem(selectItem || hoverItem || (chilly() ? doors.cold.target ? "leftovers" : "pops" : "phone"));
    if (phase === "notice") readMessage();
    if (phase === "end") reset(true);
  }
  if (phase === "carry" && carrying && ["KeyA", "ArrowLeft", "KeyD", "ArrowRight"].includes(k)) settle(["KeyA", "ArrowLeft"].includes(k));
});
document.addEventListener("keyup", (e2) => keys.delete(e2.code));
window.addEventListener("blur", () => {
  keys.clear();
  if (fixtureHand) fixtureEnd(null, true);
  if (moving) takeEnd(null, true);
  release();
});
document.addEventListener("click", (e2) => {
  var _a;
  if (e2.detail && ((_a = document.activeElement) == null ? void 0 : _a.matches("button"))) document.activeElement.blur();
});
function tick() {
  since = t - at;
  let run = Q.filter((q) => q[0] <= t);
  Q = Q.filter((q) => q[0] > t);
  run.forEach((q) => q[1]());
  if (phase === "title" || phase === "end" || phase === "coda") return;
  if (room) {
    orange.tick();
    coldTick();
    furnitureTick();
    travelTick();
    if (!moving) walkIn();
    cameraInRoom();
  }
  if (noteAge >= 0) noteAge += dt;
  if (t >= nextBlink) {
    prevBlink = t;
    nextBlink = t + rnd(2.2, 5.8);
  }
  blink = max(0, 1 - abs(t - prevBlink - 0.084) / 0.092);
  let d = camAim, fast = 1 - Math.exp(-dt * camSmooth);
  camera.x = mix(camera.x, d[0], fast);
  camera.y = mix(camera.y, d[1], fast);
  camera.z = mix(camera.z, d[2], fast);
  camera.dx = sin(t * 0.36) * (room ? 3 : 4);
  camera.dy = cos(t * 0.54) * (room ? 1 : 3);
  let fade = phase === "cut" ? ease((since - 0.49) / 0.27) : phase === "opening" ? 1 - ease(since / 0.42) : phase === "out" ? ease((since - 0.6) / 1.42) : phase === "intro" ? 1 - ease(since / 0.72) : 0;
  $("tape").style.opacity = fade;
  if (room) return;
  if (phase === "wash") {
    if (keys.has("Space") || keys.has("Enter")) {
      gesture += dt;
      wipe(pltX + 79 * sin(gesture * 7), pltY + 62 * cos(gesture * 4));
      dragDist += dt * 283;
    }
    scrub();
  }
  if (secondChance) {
    hx = 41 * sin(t * 5.3);
    hy = 38 * cos(t * 5.3);
  }
  if (!handled && phase === "opening") {
    hx = -34 + sin(t * 2.3) * 4;
    hy = 53;
  }
  if (holdPose) {
    hx = -187;
    hy = 113;
  }
  let oldX = pressX, oldY = pressY;
  for (let q of spray) q[4] += dt;
  spray = spray.filter((q) => q[4] < 0.48);
  let toward = (a, b, k) => mix(a, b, 1 - Math.exp(-dt * k));
  pressX = toward(pressX, hx, 16);
  pressY = toward(pressY, hy, 16);
  wring = toward(wring, turn, 6);
  pltX = toward(pltX, gx, 9);
  pltY = toward(pltY, gy, 9) + sin(t * 2.05) * 0.19;
  waterQ = toward(waterQ, wet, 12);
  let friction = cl(Math.hypot(pressX - oldX, pressY - oldY) / (max(1e-3, dt) * 535));
  Foley.rub(phase === "wash" || secondChance ? friction : 0);
  if (friction > 0.46 && t - lastClick > 0.53) {
    Foley.clink("near", 0.13);
    lastClick = t;
  }
  gaze = toward(gaze, lookX, 17);
  bow = toward(bow, tilt, 4.6);
  raise = toward(raise, faceUp, 3.7);
  warm = toward(warm, soften, 3);
  glint = cl((t - railTime - 1.12) * 4) * cl((5.24 - t + railTime) * 3) * (0.33 + 0.14 * sin(t * 12));
  let hello = t < wordEnd;
  voice = hello && saying && t < wordEnd - 0.43 ? max(0, 0.29 + 0.45 * sin(25 * t) + 0.14 * sin(t * 17)) : 0;
  if (!hello) $("sub").style.opacity = 0;
  $("shade").classList.toggle("on", hello || taskHint !== "");
}
let ready = false;
(function() {
  const start = $("begin"), cover = $("cover"), pane = $("introLoad");
  const guard = window.roomBootGuard;
  const first2 = $("bg-front");
  const images = Array.from(document.querySelectorAll("body>img"));
  const originalLabel = start.innerHTML;
  window.addEventListener("resize", () => {
    if (preview && !ready && !failed) render();
  });
  const sources = /* @__PURE__ */ new Map(), jobs = /* @__PURE__ */ new Map(), loaded = /* @__PURE__ */ new Set();
  let preview = false, failed = false, generation = 0;
  const delay = (ms) => new Promise((ok) => setTimeout(ok, ms));
  for (const im of images) sources.set(im, im.getAttribute("src") || "");
  start.disabled = true;
  cover.style.visibility = "hidden";
  cover.classList.add("bootPreview");
  pane.setAttribute("role", "status");
  pane.setAttribute("aria-live", "polite");
  function progress() {
    const counter = loaded.size + " / " + images.length;
    const fraction = Math.max(4, 100 * loaded.size / Math.max(images.length, 1)) + "%";
    pane.style.setProperty("--prog", fraction);
    start.style.setProperty("--prog", fraction);
    if (!ready && preview && !failed) start.textContent = "准备房间　" + counter;
  }
  function showFailure(kind, detail) {
    failed = true;
    ready = false;
    start.disabled = true;
    pane.hidden = false;
    pane.className = "bootProblem" + (preview ? " bootOverTitle" : "");
    pane.setAttribute("data-issue", kind);
    const media = kind === "image";
    if (media && detail && detail.id) pane.setAttribute("data-asset", detail.id);
    const local2 = location.protocol === "file:" || location.protocol === "content:";
    let title = media ? "有张画没能加载" : "游戏画面没能显示";
    let tip = media ? local2 ? "请确认文件已经完整下载，再用浏览器打开。" : "请检查网络后重试。已经加载的画面会保留。" : "请刷新页面，或用系统浏览器打开。";
    pane.innerHTML = '<span></span><small></small><button type="button"></button>';
    pane.querySelector("span").textContent = title;
    pane.querySelector("small").textContent = tip;
    const retry = pane.querySelector("button");
    retry.textContent = media ? "再试一次" : "刷新页面";
    retry.onclick = () => media ? loadGame() : location.reload();
    if (window.console && console.warn) console.warn("Game startup:", kind, media ? detail && detail.id : detail);
  }
  function attempt(im, retry) {
    return new Promise((ok, no) => {
      let done = false, decoding = false;
      const source = sources.get(im);
      const inline = /^(data|blob|file|content):/i.test(source) || location.protocol === "file:";
      const timer = setTimeout(() => finish(false), inline ? 9e4 : 4e4);
      function finish(success) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        im.removeEventListener("load", onload);
        im.removeEventListener("error", onerror);
        if (success && im.naturalWidth > 0 && im.naturalHeight > 0) ok();
        else no(im);
      }
      function onerror() {
        finish(false);
      }
      function onload() {
        if (done || decoding) return;
        if (!im.naturalWidth || !im.naturalHeight) {
          finish(false);
          return;
        }
        if (typeof im.decode !== "function") {
          finish(true);
          return;
        }
        decoding = true;
        const fallback = setTimeout(() => finish(im.complete && im.naturalWidth > 0), 1800);
        Promise.resolve().then(() => im.decode()).then(() => {
          clearTimeout(fallback);
          finish(true);
        }, () => {
          clearTimeout(fallback);
          finish(im.complete && im.naturalWidth > 0);
        });
      }
      im.addEventListener("load", onload);
      im.addEventListener("error", onerror);
      if (retry) {
        if (!source) {
          finish(false);
          return;
        }
        if (inline) {
          im.removeAttribute("src");
          im.setAttribute("src", source);
        } else {
          const url = source.split("#")[0];
          im.setAttribute("src", url + (url.indexOf("?") < 0 ? "?" : "&") + "retry=" + Date.now());
        }
      }
      if (im.complete) {
        if (im.naturalWidth) onload();
        else if (!retry) finish(false);
      }
    });
  }
  function imageReady(im, manual) {
    if (!im) return Promise.reject(im);
    if (loaded.has(im)) return Promise.resolve();
    if (jobs.has(im)) return jobs.get(im);
    const job = attempt(im, manual).catch(() => delay(750).then(() => attempt(im, true))).then(() => {
      jobs.delete(im);
      loaded.add(im);
      progress();
    }, () => {
      jobs.delete(im);
      throw im;
    });
    jobs.set(im, job);
    return job;
  }
  async function loadGame() {
    const version = ++generation;
    const manual = failed;
    failed = false;
    pane.className = "";
    pane.removeAttribute("data-issue");
    pane.removeAttribute("data-asset");
    pane.innerHTML = "<span>过江线</span><i></i>";
    pane.hidden = preview;
    progress();
    try {
      await imageReady(first2, manual);
    } catch (im) {
      showFailure("image", im);
      return;
    }
    if (!preview) {
      try {
        render();
      } catch (err) {
        showFailure("render", err);
        return;
      }
      preview = true;
      progress();
      cover.style.visibility = "visible";
      pane.hidden = true;
    }
    try {
      await Promise.all(images.map((im) => imageReady(im, manual)));
    } catch (im) {
      if (generation === version) showFailure("image", im);
      return;
    }
    if (version !== generation) return;
    start.innerHTML = originalLabel;
    cover.classList.remove("bootPreview");
    start.style.removeProperty("--prog");
    pane.hidden = true;
    ready = true;
    start.disabled = false;
    if (guard) guard.finish();
  }
  if (guard) guard.start();
  loadGame().catch((err) => showFailure("render", err));
})();
if (location.protocol === "https:") {
  const share = $("share"), label = share.querySelector("span");
  share.hidden = false;
  share.onclick = async () => {
    const url = (location.hostname === "wangtingzheng.github.io" ? new URL("play.html", location.href).href : location.origin + location.pathname) + "?v=20261212i";
    if (navigator.share) try {
      await navigator.share({ title: "改天 · 过江线", url });
      return;
    } catch (e2) {
      if (e2.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = "链接已复制";
      setTimeout(() => label.textContent = "分享给朋友", 2300);
    } catch (e2) {
      window.prompt("复制游戏链接", url);
    }
  };
}
stageCursor();
function loop(n) {
  dt = cl((n - prev) * 1e-3, 0, 0.12);
  prev = n;
  if (!document.hidden && ready) {
    checkIdle(n);
    if (!paused && !autoPause) {
      t += dt;
      tick();
      if (!viewing || viewing === "window" || t - framing < 0.62 || frame++ % 10 === 0) render();
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
