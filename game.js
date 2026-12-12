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
    if (!window.dreamPlate) roomFootShadows();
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
    if (!window.dreamPlate) fineGirl();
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
  if (paused || autoPause || document.hidden || (window.whaleBridge && window.whaleBridge.busy)) {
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
    const url = (location.hostname === "wangtingzheng.github.io" ? new URL("play.html", location.href).href : location.origin + location.pathname) + "?v=20261212w3";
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
  if (!document.hidden && ready && !(window.whaleBridge && window.whaleBridge.busy)) {
    checkIdle(n);
    if (!paused && !autoPause) {
      t += dt;
      tick();
      if (!viewing || viewing === "window" || t - framing < 0.62 || frame++ % 10 === 0) render();
    }
  }
  if (window.whaleBridge) window.whaleBridge.sync();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

;;
(() => {
  const spot = byId("photos");
  const level = roomSound.panel.querySelector("input[type=range]");
  const storage = "riverline.whale.print.v1";
  const marker = document.createElement("button");
  const pin = document.createElement("div");
  let busy = false, approaching = false, lastShot = "", mounted = null;
  marker.id = "whaleDoor";
  marker.type = "button";
  marker.hidden = pin.hidden = true;
  marker.setAttribute("aria-label", "鲸过，走到照片墙前，进入水下梦境");
  marker.innerHTML = '<svg viewBox="0 0 56 46" fill="none" aria-hidden="true"><g stroke="currentColor"><ellipse class="seaHalo" cx="28" cy="34" rx="25" ry="7"/><ellipse cx="28" cy="34" rx="16" ry="4.2" stroke-width="1.25"/></g><path d="M28 15C22 7 17 9 5 5c2 7 6 11 12 13 6 2 9 7 9 16h4c0-9 3-14 9-16 6-2 10-6 12-13-12 4-17 2-23 10Z" fill="currentColor"/></svg><span>鲸过</span>';
  pin.id = "whalePin";
  pin.setAttribute("aria-hidden", "true");
  pin.innerHTML = '<img alt="">';
  game.append(pin, marker);
  const valid = (data) => typeof data === "string" && data.startsWith("data:image/jpeg;base64,");
  function keepShot(data, save) {
    if (!valid(data)) return;
    lastShot = data;
    pin.firstChild.src = data;
    if (save) {
      try {
        localStorage.setItem(storage, data);
      } catch (_) {
      }
      pin.classList.remove("fresh");
      requestAnimationFrame(() => pin.classList.add("fresh"));
    }
  }
  try {
    keepShot(localStorage.getItem(storage), false);
  } catch (_) {
  }
  function volume() {
    return muted || document.hidden ? 0 : cl(Number(level.value) / 100);
  }
  function enter() {
    if (busy || phase !== "intro" || paused || autoPause || moving || fixtureHand || viewing && viewing !== "photos") return false;
    approaching = false;
    busy = true;
    if (viewing) closeObject();
    mounted = null;
    marker.hidden = pin.hidden = true;
    roomSound.open(false);
    keys.clear();
    release();
    reach = null;
    target = selectItem = hoverItem = focusObject = "";
    goal = player;
    hint("");
    mark("");
    $("shade").classList.remove("on");
    game.classList.add("whaleAway");
    audioPause();
    return true;
  }
  function exit(shot) {
    if (!busy) return;
    keepShot(shot, true);
    roomSound.open(false);
    game.classList.remove("whaleAway");
    busy = false;
    lastInput = prev = performance.now();
    inputLock = t + 0.18;
    lastClick = t;
    keys.clear();
    audioPause();
    render();
    sync();
  }
  function openDream() {
    if (!busy && viewing === "photos" && window.tide) window.tide.open();
  }
  marker.addEventListener("click", () => {
    if (busy || approaching || phase !== "intro" || viewing || paused || autoPause || moving || fixtureHand || pushPlan || t < inputLock) return;
    keys.clear();
    hoverItem = selectItem = "";
    moveTo(spot.stop, "photos");
    approaching = true;
    marker.hidden = true;
  });
  function showPrint(button) {
    if ($("whaleProof") || viewing !== "photos") return;
    const close = $("closeThing"), oldLabel = close.textContent;
    const deck = $("artifact").querySelector(".exWindow");
    const sheet = document.createElement("section");
    sheet.id = "whaleProof";
    sheet.innerHTML = '<figure><img alt="我在鲸过拍下的照片"><figcaption>鲸过<small>08.07</small></figcaption></figure><button type="button">回到照片墙</button>';
    sheet.querySelector("img").src = lastShot;
    deck.hidden = true;
    button.hidden = true;
    close.textContent = "×　回到照片墙";
    $("artifact").appendChild(sheet);
    const fold = (e) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      close.removeEventListener("click", fold, true);
      window.removeEventListener("keydown", shortcut, true);
      if (!sheet.isConnected) return;
      sheet.remove();
      deck.hidden = button.hidden = false;
      close.textContent = oldLabel;
      if ((e == null ? void 0 : e.type) === "keydown") button.focus({ preventScroll: true });
    };
    function shortcut(e) {
      if (e.code === "Escape" || e.code === "KeyP") fold(e);
    }
    sheet.addEventListener("click", fold);
    close.addEventListener("click", fold, true);
    window.addEventListener("keydown", shortcut, true);
    mounted.fold = fold;
    if (!muted) Foley.clink("near", 0.05);
  }
  function mountPhotos() {
    const root = $("artifact"), choices = root.querySelector(".exChoices");
    if (!choices || (mounted == null ? void 0 : mounted.choices) === choices) return;
    mounted = { choices };
    const open = document.createElement("button");
    open.type = "button";
    open.id = "whaleAgain";
    open.textContent = lastShot ? "再去鲸过" : "鲸过";
    open.onclick = openDream;
    choices.appendChild(open);
    if (!lastShot) return;
    const print = document.createElement("button");
    print.id = "whalePrint";
    print.type = "button";
    print.setAttribute("aria-label", "放大查看自己拍的鲸过照片");
    print.innerHTML = '<img alt=""><span>鲸过<small>08.07</small></span>';
    print.firstChild.src = lastShot;
    print.onclick = () => showPrint(print);
    root.appendChild(print);
  }
  function position(node, x, y) {
    const [u, v] = project(x, y);
    node.style.left = u / 16 + "%";
    node.style.top = v / 8 + "%";
  }
  function sync() {
    var _a;
    if (busy) return;
    const home = phase === "intro" && room;
    if (!home || moving || fixtureHand || target && target !== "photos" || viewing && viewing !== "photos") approaching = false;
    if (approaching && !viewing && target !== "photos" && focusObject !== "photos") approaching = false;
    if (home && viewing === "photos") {
      if (approaching) {
        approaching = false;
        openDream();
        if (busy) return;
      }
      mountPhotos();
    } else if (mounted) {
      (_a = mounted.fold) == null ? void 0 : _a.call(mounted);
      mounted = null;
    }
    const visible = home && !viewing && !paused && !autoPause && !chilly() && since > 0.28;
    marker.hidden = !visible || approaching || !!moving || !!fixtureHand || !!pushPlan || t < inputLock;
    pin.hidden = !visible || !lastShot;
    if (!marker.hidden) position(marker, spot.x, spot.y - 111);
    if (!pin.hidden) {
      position(pin, spot.x + 26, spot.y + 6);
      pin.style.width = 3.76 * camera.z + "%";
    }
  }
  function background() {
    const stage = $("stage"), ctx = stage.getContext("2d");
    function copy() {
      const c = document.createElement("canvas");
      c.width = stage.width;
      c.height = stage.height;
      c.getContext("2d").drawImage(stage, 0, 0);
      return c;
    }
    const now = copy();
    window.dreamPlate = true;
    try {
      render();
      return copy();
    } finally {
      window.dreamPlate = false;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(now, 0, 0);
      ctx.restore();
    }
  }
  window.whaleBridge = { enter, exit, volume, sync, background, get busy() {
    return busy;
  } };
})();
;
(() => {
  "use strict";
  const F = 24e3, PI = Math.PI, T = PI * 2, { sin, cos, exp, min, max, abs } = Math;
  const clamp = (x) => min(1, max(0, +x || 0)), fade = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const frames = (s) => Math.round(s * F), array = (s) => new Float32Array(frames(s));
  let gain = 0.7, rack = null;
  function start(ctx) {
    stop();
    if (!ctx || ctx.state === "closed") return;
    const offline = typeof ctx.startRendering === "function";
    let seed = 531804;
    const rnd = () => (seed = Math.imul(1664525, seed) + 1013904223 | 0) / 2147483648;
    const to = (node, target2) => {
      node.connect(target2);
      return node;
    };
    function bus(target2, v = 1) {
      let a = to(ctx.createGain(), target2);
      a.gain.value = v;
      return a;
    }
    function filter(target2, f, q = 0.6, type = "lowpass") {
      let a = to(ctx.createBiquadFilter(), target2);
      a.type = type;
      a.frequency.value = f;
      a.Q.value = q;
      return a;
    }
    function pan(target2, x = 0) {
      if (!ctx.createStereoPanner) return bus(target2);
      const a = to(ctx.createStereoPanner(), target2);
      a.pan.value = x;
      return a;
    }
    function buffer(data) {
      const b = ctx.createBuffer(1, data.length, F);
      b.getChannelData(0).set(data);
      return b;
    }
    function normalize(x, rms, peak = 0.84) {
      let sum = 0, top = 1e-6;
      for (let v of x) {
        sum += v * v;
        top = max(top, abs(v));
      }
      let k = min(rms / Math.sqrt(sum / x.length), peak / top);
      for (let i = 0; i < x.length; i++) x[i] *= k;
      return x;
    }
    function loopBuffer(x) {
      let n = frames(0.64), offset = x.length - n;
      for (let i = 0; i < n; i++) {
        const k = i * PI / (2 * n);
        x[i] = x[i + offset] * cos(k) + x[i] * sin(k);
      }
      return buffer(x.subarray(0, offset));
    }
    const sources = /* @__PURE__ */ new Set();
    function play(b, out, when, vol = 1, speed = 1, loop = false, hold = 0, release2 = 0.33) {
      const a = ctx.createBufferSource(), v = bus(out, vol);
      a.buffer = b;
      a.loop = loop;
      a.playbackRate.value = speed;
      sources.add(a);
      a.onended = () => {
        sources.delete(a);
        a.disconnect();
        v.disconnect();
      };
      a.connect(v);
      a.start(when);
      if (hold) {
        v.gain.setTargetAtTime(0, when + hold, release2);
        a.stop(when + hold + release2 * 5);
      }
      return a;
    }
    function tone(x, start2, f, v, life, rise = 5e-3, phase2 = 0) {
      const r = exp(-1 / (life * F)), w = T * f / F, b = 2 * cos(w) * r, c = r * r, k = exp(-1 / (rise * F));
      let y = sin(phase2 - w) * v / r, u = sin(phase2) * v, attack = 1;
      for (let i = frames(start2), end = min(x.length, i + frames(life * 7)); i < end; i++) {
        x[i] += u * (1 - attack);
        attack *= k;
        const a = b * u - c * y;
        y = u;
        u = a;
      }
    }
    function glass() {
      const x = array(3.7);
      for (let [f, v, d] of [[1175, 0.64, 0.63], [1178, 0.28, 0.81], [2351, 0.16, 0.41], [3048, 0.09, 0.29], [4356, 0.063, 0.14], [581, 0.12, 0.048]])
        tone(x, 2e-3, f, v, d, 4e-3);
      for (let i = 0; i < 630; i++) x[i] += rnd() * 0.061 * exp(-i / 149);
      return buffer(normalize(x, 0.109));
    }
    function summer(seconds) {
      const data = array(seconds);
      let a = 0, b = 0, c = 0, band = 0, old = 0, blade = 0, cycle = 0, cricket = 0;
      let hz = 3380 + 225 * rnd(), rate = 4.8 + rnd() * 0.49;
      const t0 = 5.4 + rnd() * 0.8;
      for (let i = 0; i < data.length; i++) {
        const t2 = i / F, n = rnd();
        a += 0.013 * (n - a);
        b += 0.078 * (n - b);
        c += 0.27 * (n - c);
        const pass = 1 / (1 + (t2 - t0) ** 2 * 0.39);
        blade += T / F * (91 + 3.8 * Math.tanh((t0 - t2) * 0.86));
        let sound = (0.78 * a + 0.24 * b + 0.032 * c) * (0.76 + 0.17 * sin(1.58 * t2)) + pass * (a + 0.25 * b + 0.023 * sin(blade) + 0.011 * sin(2 * blade));
        const sw = 0.46 + 0.4 * sin(1.61 * t2 + 0.8 * sin(0.7 * t2)) + 0.1 * cos(t2 * rate);
        cycle += T / F * (80 + 10 * sw + 3 * sin(6 * t2));
        cricket += T / F * (hz + 127 * sw + 30 * cos(16 * t2));
        const edge = c - b;
        const z = edge + 1.234 * band - 0.935 * old;
        old = band;
        band = z;
        sound += sw * (0.18 + 0.82 * (0.5 + 0.5 * cos(cycle)) ** 2) * (0.048 * band + 0.014 * sin(cricket));
        data[i] = sound;
      }
      return loopBuffer(normalize(data, 0.096));
    }
    function seaBed(seconds) {
      const x = array(seconds);
      let a = 0, b = 0, c = 0, d = 0;
      for (let i = 0; i < x.length; i++) {
        const t2 = i / F, r = rnd();
        a += 8e-3 * (r - a);
        b += 0.012 * (a - b);
        c += 0.09 * (r - c);
        d += 0.25 * (c - d);
        x[i] = (a - b + 0.164 * (d - b)) * (0.72 + 0.18 * cos(1.67 * t2) + 0.16 * sin(0.84 * t2 + 0.49));
      }
      return loopBuffer(normalize(x, 0.143));
    }
    function pulse() {
      const x = array(0.65);
      for (let [a, f, v] of [[5e-3, 54, 1], [0.026, 109, 0.39], [0.154, 67, 0.63], [0.171, 133, 0.21]]) {
        tone(x, a, f, v, 0.053, 8e-3);
        tone(x, a, f * 2.8, v * 0.21, 0.023, 5e-3);
      }
      return buffer(normalize(x, 0.127));
    }
    function surge() {
      const x = array(3.45);
      let slow = 0, med = 0, hi = 0, p = 0;
      for (let i = 0; i < x.length; i++) {
        const t2 = i / F, n = rnd(), en = fade(t2 / 0.43) * exp(-max(0, t2 - 0.59) * 1.64);
        slow += 0.017 * (n - slow);
        med += 0.12 * (n - med);
        hi += 0.57 * (n - hi);
        p += (48 + 63 * exp(-t2 * 4.5)) * T / F;
        x[i] = en * (slow + 0.19 * med + 0.021 * hi + 0.034 * sin(p) + 0.022 * sin(2.02 * p));
      }
      for (let i = 0; i < 104; i++) {
        const a = 0.08 + 1.18 * abs(rnd()), f = 275 + 2150 * rnd() ** 2;
        tone(x, a, f, 0.018 * (1.43 - a), 4e-3 + 6 / f, 67e-5);
      }
      return buffer(normalize(x, 0.117));
    }
    const N = 8192, table = new Float32Array(N + 1);
    for (let i = 0; i <= N; i++) table[i] = sin(T * i / N);
    function wave(p) {
      let i = p | 0, d = p - i;
      i &= N - 1;
      return table[i] + d * (table[i + 1] - table[i]);
    }
    function whale(high) {
      const length = high ? 5.57 : 6.79, x = array(length);
      let p = 0, v = 0, flutter = 0, hz = 0, air2 = 0, bend = 0, mix = 0;
      for (let i = 0; i < x.length; i++) {
        if (!(i & 31)) {
          const t2 = i / F, u = t2 / length;
          const crest = fade((u - 0.065) / 0.39) * (1 - fade((u - 0.51) / 0.42));
          hz = (high ? 149 + 137 * crest - 29 * u : 79 + 109 * crest - 16 * u) + 3.1 * sin(4.3 * t2 + 0.23 * sin(7.4 * t2)) + 1.52 * sin(16.15 * t2);
          air2 = fade(u / 0.2) * fade((1 - u) / 0.32) * (0.81 + 0.1 * sin(2.3 * t2)) * (0.95 + 0.049 * sin(39 * t2));
          bend = N + 0.56 * N / T * sin(5 * t2);
          mix = 0.18 + 0.11 * crest;
        }
        flutter += 16e-4 * (rnd() - flutter);
        v += 0.068 * (rnd() - v);
        p += (hz + flutter * 59) * N / F;
        const reed = 0.6 * wave(p) + 0.32 * wave(2 * p + 0.6 * N / T) + mix * wave(3 * p + bend) + 0.097 * wave(4 * p) + 0.045 * wave(5 * p) + 0.032 * wave(N + 7 * p + v * N / T);
        x[i] = air2 * (reed * (1 + 1.8 * flutter) + v * 0.184);
      }
      return buffer(normalize(x, 0.176));
    }
    function piano(key) {
      const x = array(6.4), f = 440 * 2 ** ((key - 69) / 12);
      [1, 0.47, 0.21, 0.136, 0.049, 0.046, 0.021, 9e-3, 5e-3].forEach((v, i) => {
        let k = i + 1, a = f * k * Math.sqrt(1 + 166e-6 * (k * k - 1));
        let life = min(2.53, 1.76 * (235 / f) ** 0.39) / k ** 0.79;
        tone(x, 0, a, 0.68 * v, life, 0.015 / Math.sqrt(k));
        tone(x, 0, a * 1.00131, 0.32 * v, life * 0.79, 0.011 / Math.sqrt(k));
      });
      let b = 0;
      for (let i = 0; i < 3400; i++) {
        b += 0.21 * (rnd() - b);
        x[i] += b * 0.164 * exp(-i / 810) * min(1, i / 90);
      }
      return buffer(normalize(x, 0.109));
    }
    function bow(key) {
      const x = array(8.32), f = 440 * 2 ** ((key - 69) / 12);
      for (let j = 0; j < 3; j++) {
        let ph = N + N * rnd(), hiss = 0, last = 0, step = 0, weight2 = 0;
        for (let i = 0; i < x.length; i++) {
          if (!(i & 31)) {
            const t2 = i / F, life = fade((t2 - j * 0.18) / (1 + j * 0.37)) * fade((8.3 - t2) / 2);
            weight2 = life * (0.82 + 0.12 * sin(t2 * (2.4 + j * 0.1) + j) + 0.035 * cos(t2 * 14 + j));
            step = N * f / F * (1 + (j - 1) * 31e-4 + 183e-5 * sin((27.6 + j) * t2 + j) + 11e-4 * sin(5 * t2 + j));
          }
          ph += step;
          hiss += 0.067 * (rnd() - hiss);
          const s = wave(ph), a = 2 * wave(ph + N / 4), b = a * s, c = a * b - s;
          last += 0.36 * (s + 0.43 * b + 0.26 * c + 0.11 * (a * c - b) + 0.16 * hiss - last);
          x[i] += weight2 * last;
        }
      }
      return buffer(normalize(x, 0.156));
    }
    const master = bus(ctx.destination, 0), output = filter(master, 32, 0.69, "highpass");
    const air = filter(output, 12500), dry = bus(air, 0.21), bellBus = pan(air, -0.35);
    const under = filter(output, 880, 0.66), water = bus(under, 0);
    const near = pan(output), weight = bus(near, 0), heart = bus(output, 0);
    const space = bus(output, 0.38), verb = to(ctx.createConvolver(), space);
    const impulse = ctx.createBuffer(2, Math.round(4.78 * ctx.sampleRate), ctx.sampleRate);
    for (let side = 0; side < 2; side++) {
      const x = impulse.getChannelData(side);
      let a = 0, b = 0;
      for (let i = 0; i < x.length; i++) {
        const t2 = i / ctx.sampleRate;
        a += 0.295 * (rnd() - a);
        b += 0.31 * (a - b);
        x[i] = b * fade((t2 - 0.043) / 0.086) * exp(-t2 / 0.815) * 0.038 * Math.sqrt(48e3 / ctx.sampleRate);
      }
      for (const [at, amp] of [[0.052, 0.28], [0.086, -0.22], [0.168, 0.18], [0.29, -0.105]])
        x[Math.round((at + 0.013 * rnd()) * ctx.sampleRate)] += amp;
    }
    verb.normalize = false;
    verb.buffer = impulse;
    const song = bus(output, 0), wet = bus(verb, 0.92);
    song.connect(wet);
    const felt = pan(song, -0.19), treble = pan(song, 0.17), left = pan(song, -0.39), right = pan(song, 0.39);
    const call = pan(output, 0.22), send = bus(verb, 1.92);
    call.connect(send);
    const roll = filter(near, 713, 0.64);
    roll.connect(wet);
    const own = pan(output, -0.13);
    const bell = glass(), beat = pulse(), wake = surge(), loops = [
      [summer(9.7), pan(dry, -0.69), 1],
      [summer(11.4), pan(dry, 0.66), 0.96],
      [seaBed(8.6), pan(water, -0.61), 1],
      [seaBed(10.2), pan(water, 0.63), 0.89],
      [seaBed(7.13), filter(weight, 236, 0.81), 1]
    ];
    const samples = /* @__PURE__ */ new Map();
    function cached(tag, create) {
      if (!samples.has(tag)) samples.set(tag, create());
      return samples.get(tag);
    }
    const prepare = ["low", "s60", "p45", "s65", "p60", "p70", "p75", "s55", "p40", "high", "p65", "p50", "p55", "p80"];
    let warmAt = 0.16;
    const origin = offline ? 0 : ctx.currentTime;
    for (let [buf, node, v] of loops) play(buf, node, origin, v, 1, true);
    master.gain.setValueAtTime(0, origin);
    master.gain.linearRampToValueAtTime(gain, origin + 0.46);
    const bars = [
      [43, 59, 66, [[0.85, 69, 2, 0.65], [2.32, 71, 1.6, 0.68], [3.43, 74, 4.2, 0.94]]],
      [42, 57, 62, [[2.18, 69, 1.6, 0.57], [4.12, 66, 2.46, 0.65]]],
      [40, 55, 62, [[0.81, 64, 1.04, 0.55], [1.94, 66, 1.57, 0.59], [3.46, 71, 3.04, 0.74]]],
      [45, 57, 64, [[0.14, 69, 3.56, 0.65], [3.85, 61, 1.72, 0.45]]],
      [47, 54, 62, [[0.2, 66, 2.6, 0.57], [2.79, 69, 1.53, 0.6], [4.12, 74, 2.95, 0.82]]],
      [43, 59, 64, [[1.45, 76, 2.17, 0.85], [3.47, 74, 1.48, 0.61], [5.12, 71, 1.49, 0.57]]],
      [50, 57, 66, [[0.33, 69, 3.68, 0.74], [4.07, 64, 1.76, 0.51]]],
      [49, 57, 64, [[0.89, 61, 3.73, 0.48], [4.28, 69, 1.15, 0.53], [5.31, 71, 1.17, 0.62]]],
      [47, 54, 62, [[0.29, 74, 2.07, 0.76], [2.12, 76, 1.32, 0.69], [3.25, 78, 4.48, 0.88]]],
      [43, 59, 66, [[1.27, 76, 2.45, 0.7], [3.63, 74, 2.95, 0.8]]],
      [40, 55, 64, [[0.48, 71, 2.3, 0.61], [2.68, 69, 1.66, 0.6], [4.38, 67, 2.57, 0.53]]],
      [45, 55, 62, [[1.2, 64, 2.4, 0.53], [3.61, 61, 2.57, 0.56]]],
      [38, 57, 66, [[0.38, 62, 4.61, 0.66], [4.62, 64, 1.67, 0.38]]],
      [42, 57, 62, [[1.01, 66, 3.06, 0.42]]],
      [43, 59, 64, [[1.08, 69, 1.57, 0.41], [2.75, 71, 3.27, 0.48]]],
      [45, 57, 64, []]
    ];
    function bar(i, at) {
      let j = i % bars.length, [bass, a, b, phrase] = bars[j], unit = 0.58;
      const dynamic = [0.7, 0.76, 0.72, 0.63, 0.76, 0.79, 0.76, 0.74, 0.93, 0.88, 0.79, 0.66, 0.61, 0.55, 0.45, 0.31][j];
      function key(node, k, n, v, u, d) {
        let base = Math.round(n / 5) * 5;
        const buf = cached(k + base, () => k === "p" ? piano(base) : bow(base));
        play(buf, node, at + unit * u, v, 2 ** ((n - base) / 12), false, unit * d, k === "p" ? 0.36 : 0.71);
      }
      key(felt, "p", bass, 0.243 * dynamic, 0.04, 4.84);
      key(treble, "p", a, 0.129 * dynamic, 0.49, 4.21);
      if (j < 14) key(left, "s", a, 0.188 * dynamic, 0.07, 4.54);
      if (j < 13) key(right, "s", b, 0.151 * dynamic, 0.34, 4.84);
      if (j >= 4 && j <= 11) key(felt, "p", bass + 12, 0.118 * dynamic, 3.02, 2.58);
      for (let [u, n, d, v] of phrase) key(treble, "p", n, v * 0.287, u, d);
    }
    let nextChime = 0.77, nextHeart = 0, nextBar = Infinity, measure = 0, nextSong = Infinity;
    let inWater = false, crossing = false, lastRush = -10, songNumber = 0, previous = -1;
    function update(time, sea, pass, x, energy) {
      let s = max(0, +time || 0), o = clamp(sea), p = clamp(pass), speed = clamp(energy);
      if (ctx.state === "closed" || s < previous) return;
      if (prepare.length && s >= warmAt) {
        const k = prepare.shift();
        cached(k, () => k === "low" || k === "high" ? whale(k === "high") : (k[0] === "p" ? piano : bow)(Number(k.slice(1))));
        warmAt = s + 0.22;
      }
      const at = offline ? origin + s : ctx.currentTime;
      const slew = (param, val, d) => param == null ? void 0 : param.setTargetAtTime(val, at, d);
      const sub = fade((p - 0.05) / 0.4), depth = max(o, sub), push = fade(p);
      slew(air.frequency, 138 + 12600 * (1 - depth) ** 4, 0.048);
      slew(dry.gain, 0.21 * (1 - o) ** 2 * (1 - 0.86 * sub), 0.061);
      slew(near.pan, (clamp(x) - 0.5) * 0.92, 0.17);
      slew(weight.gain, 0.76 * push ** 0.72 + 0.067 * o * speed, 0.14);
      slew(heart.gain, 0.57 * fade(p * 1.67), 0.085);
      slew(water.gain, 0.151 * o + 0.064 * sub + 0.072 * speed * o, 0.21);
      slew(under.frequency, 650 + 470 * speed + 544 * push, 0.23);
      slew(song.gain, fade(o * 1.86) * (0.93 - 0.27 * push), 0.37);
      if (s >= nextChime && o < 0.38 && p < 0.19) {
        play(bell, bellBus, at + 0.012, 0.238, nextChime < 1 ? 1 : 0.751);
        play(bell, bellBus, at + 0.396, 0.136, 1.1225);
        play(bell, bellBus, at + 0.907, 0.09, 1.004);
        nextChime = s + 4.4 + 1.2 * rnd();
      }
      if (p < 0.078) crossing = false;
      if (!crossing && p > 0.15 && s - lastRush > 1.4) {
        crossing = true;
        lastRush = s;
        nextHeart = s + 0.17;
        play(wake, roll, at + 0.015, 0.492, 0.91 + 0.061 * rnd());
        play(wake, own, at + 0.33, 0.15, 0.659);
        play(cached("low", () => whale(false)), call, at + 0.03, 0.19, 0.81 + 0.044 * rnd());
      }
      if (p > 0.09 && s >= nextHeart) {
        play(beat, heart, at + 0.012, 1, 0.936 + 0.046 * rnd());
        nextHeart = s + 0.981 - 0.181 * push + 0.03 * rnd();
      }
      if (o > 0.055 && !inWater) {
        inWater = true;
        nextBar = s + 0.31;
        nextSong = s + 6.1;
      }
      if (inWater && s + 0.58 >= nextBar) {
        bar(measure++, at + max(8e-3, nextBar - s));
        nextBar = max(nextBar, s - 0.08) + 3.48;
      }
      if (s >= nextSong) {
        let high = songNumber++ % 2 === 0;
        if (s - lastRush > 5.6) {
          play(cached(high ? "high" : "low", () => whale(high)), call, at + 0.042, high ? 0.132 : 0.154, 1 + 0.079 * rnd());
          slew(call.pan, high ? -0.37 : 0.34, 1.6);
        }
        nextSong = s + 15.4 + 4.1 * rnd();
      }
      previous = s;
    }
    rack = { ctx, master, verb, sources, update };
  }
  function volume(n) {
    gain = clamp(n);
    if (!rack || rack.ctx.state === "closed") return;
    let now = rack.ctx.currentTime, v = rack.master.gain;
    v.cancelScheduledValues(now);
    v.setTargetAtTime(gain, now, 0.025);
  }
  function stop() {
    if (!rack) return;
    const { ctx, master, verb, sources } = rack;
    rack = null;
    if (ctx.state === "closed") return;
    let t2 = ctx.currentTime, a = master.gain;
    a.cancelScheduledValues(t2);
    a.setTargetAtTime(0, t2, 0.019);
    let n = sources.size;
    function dispose() {
      master.disconnect();
      verb.disconnect();
    }
    if (!n) dispose();
    for (let node of sources) {
      const ended = node.onended;
      node.onended = () => {
        ended();
        if (!--n) dispose();
      };
      node.stop(t2 + 0.133);
    }
  }
  window.DreamSound = { start, volume, stop, update(...args) {
    rack == null ? void 0 : rack.update(...args);
  } };
})();

;window.__oceanArt={"sea":"sea.webp?v=20261212w3","whale":"whale.webp?v=20261212w3","lin":"lin.webp?v=20261212w3"};
/* Three.js
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
;(()=>{var dc=0,Co=1,fc=2;var Cs=1,pc=2,Yi=3,ni=0,Bt=1,Vt=2,Mn=0,ii=1,Ro=2,Io=3,Po=4,mc=5;var yi=100,gc=101,_c=102,xc=103,vc=104,yc=200,Sc=201,Mc=202,bc=203,Lo=204,Do=205,wc=206,Tc=207,Ac=208,Ec=209,Cc=210,Rc=211,Ic=212,Pc=213,Lc=214,gr=0,_r=1,xr=2,Gi=3,vr=4,yr=5,Sr=6,Mr=7,No=0,Dc=1,Nc=2,un=0,Uo=1,Fo=2,Oo=3,Bo=4,zo=5,ko=6,Vo=7;var Go=300,si=301,Si=302,Jr=303,$r=304,Rs=306,br=1e3,xn=1001,wr=1002,wt=1003,Uc=1004;var Is=1005;var xt=1006,Kr=1007;var ri=1008;var Jt=1009,Ho=1010,Wo=1011,Zi=1012,Qr=1013,dn=1014,fn=1015,pn=1016,jr=1017,ea=1018,Ji=1020,Xo=35902,qo=35899,Yo=1021,Zo=1022,jt=1023,vn=1026,ai=1027,Jo=1028,ta=1029,oi=1030,na=1031;var ia=1033,Ps=33776,Ls=33777,Ds=33778,Ns=33779,sa=35840,ra=35841,aa=35842,oa=35843,la=36196,ca=37492,ha=37496,ua=37488,da=37489,Us=37490,fa=37491,pa=37808,ma=37809,ga=37810,_a=37811,xa=37812,va=37813,ya=37814,Sa=37815,Ma=37816,ba=37817,wa=37818,Ta=37819,Aa=37820,Ea=37821,Ca=36492,Ra=36494,Ia=36495,Pa=36283,La=36284,Fs=36285,Da=36286;var us=2300,Tr=2301,pr=2302,So=2303,Mo=2400,bo=2401,wo=2402;var Fc=3200;var $o=0,Oc=1,Fn="",Xt="srgb",ds="srgb-linear",fs="linear",Qe="srgb";var mr=7680;var Bc=519,zc=512,kc=513,Vc=514,Na=515,Gc=516,Hc=517,Ua=518,Wc=519,Xc=35044,Ko=35048;var Qo="300 es",cn=2e3,ps=2001;function Kh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Qh(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ms(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function qc(){let i=ms("canvas");return i.style.display="block",i}var Xl={},Hi=null;function jo(...i){let e="THREE."+i.shift();Hi?Hi("log",e,...i):console.log(e,...i)}function Yc(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Pe(...i){i=Yc(i);let e="THREE."+i.shift();if(Hi)Hi("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Le(...i){i=Yc(i);let e="THREE."+i.shift();if(Hi)Hi("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function _i(...i){let e=i.join(" ");e in Xl||(Xl[e]=!0,Pe(...i))}function Zc(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Jc={[gr]:_r,[xr]:Sr,[vr]:Mr,[Gi]:yr,[_r]:gr,[Sr]:xr,[Mr]:vr,[yr]:Gi},yn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Pt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Qa=Math.PI/180,Ar=180/Math.PI;function Os(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Pt[i&255]+Pt[i>>8&255]+Pt[i>>16&255]+Pt[i>>24&255]+"-"+Pt[e&255]+Pt[e>>8&255]+"-"+Pt[e>>16&15|64]+Pt[e>>24&255]+"-"+Pt[t&63|128]+Pt[t>>8&255]+"-"+Pt[t>>16&255]+Pt[t>>24&255]+Pt[n&255]+Pt[n>>8&255]+Pt[n>>16&255]+Pt[n>>24&255]).toLowerCase()}function We(i,e,t){return Math.max(e,Math.min(t,i))}function jh(i,e){return(i%e+e)%e}function ja(i,e,t){return(1-t)*i+t*e}function as(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function kt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var sl=class sl{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};sl.prototype.isVector2=!0;var Xe=sl,Sn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],f=n[s+3],h=r[a+0],m=r[a+1],_=r[a+2],S=r[a+3];if(f!==S||c!==h||l!==m||u!==_){let p=c*h+l*m+u*_+f*S;p<0&&(h=-h,m=-m,_=-_,S=-S,p=-p);let d=1-o;if(p<.9995){let E=Math.acos(p),P=Math.sin(E);d=Math.sin(d*E)/P,o=Math.sin(o*E)/P,c=c*d+h*o,l=l*d+m*o,u=u*d+_*o,f=f*d+S*o}else{c=c*d+h*o,l=l*d+m*o,u=u*d+_*o,f=f*d+S*o;let E=1/Math.sqrt(c*c+l*l+u*u+f*f);c*=E,l*=E,u*=E,f*=E}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],f=r[a],h=r[a+1],m=r[a+2],_=r[a+3];return e[t]=o*_+u*f+c*m-l*h,e[t+1]=c*_+u*h+l*f-o*m,e[t+2]=l*_+u*m+o*h-c*f,e[t+3]=u*_-o*f-c*h-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),f=o(r/2),h=c(n/2),m=c(s/2),_=c(r/2);switch(a){case"XYZ":this._x=h*u*f+l*m*_,this._y=l*m*f-h*u*_,this._z=l*u*_+h*m*f,this._w=l*u*f-h*m*_;break;case"YXZ":this._x=h*u*f+l*m*_,this._y=l*m*f-h*u*_,this._z=l*u*_-h*m*f,this._w=l*u*f+h*m*_;break;case"ZXY":this._x=h*u*f-l*m*_,this._y=l*m*f+h*u*_,this._z=l*u*_+h*m*f,this._w=l*u*f-h*m*_;break;case"ZYX":this._x=h*u*f-l*m*_,this._y=l*m*f+h*u*_,this._z=l*u*_-h*m*f,this._w=l*u*f+h*m*_;break;case"YZX":this._x=h*u*f+l*m*_,this._y=l*m*f+h*u*_,this._z=l*u*_-h*m*f,this._w=l*u*f-h*m*_;break;case"XZY":this._x=h*u*f-l*m*_,this._y=l*m*f-h*u*_,this._z=l*u*_+h*m*f,this._w=l*u*f+h*m*_;break;default:Pe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],f=t[10],h=n+o+f;if(h>0){let m=.5/Math.sqrt(h+1);this._w=.25/m,this._x=(u-c)*m,this._y=(r-l)*m,this._z=(a-s)*m}else if(n>o&&n>f){let m=2*Math.sqrt(1+n-o-f);this._w=(u-c)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+l)/m}else if(o>f){let m=2*Math.sqrt(1+o-n-f);this._w=(r-l)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(c+u)/m}else{let m=2*Math.sqrt(1+f-n-o);this._w=(a-s)/m,this._x=(r+l)/m,this._y=(c+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(We(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},rl=class rl{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ql.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ql.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),u=2*(o*t-r*s),f=2*(r*n-a*t);return this.x=t+c*l+a*f-o*u,this.y=n+c*u+o*l-r*f,this.z=s+c*f+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return eo.copy(this).projectOnVector(e),this.sub(eo)}reflect(e){return this.sub(eo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};rl.prototype.isVector3=!0;var Y=rl,eo=new Y,ql=new Sn,al=class al{constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],f=n[7],h=n[2],m=n[5],_=n[8],S=s[0],p=s[3],d=s[6],E=s[1],P=s[4],y=s[7],M=s[2],b=s[5],R=s[8];return r[0]=a*S+o*E+c*M,r[3]=a*p+o*P+c*b,r[6]=a*d+o*y+c*R,r[1]=l*S+u*E+f*M,r[4]=l*p+u*P+f*b,r[7]=l*d+u*y+f*R,r[2]=h*S+m*E+_*M,r[5]=h*p+m*P+_*b,r[8]=h*d+m*y+_*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],f=u*a-o*l,h=o*c-u*r,m=l*r-a*c,_=t*f+n*h+s*m;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let S=1/_;return e[0]=f*S,e[1]=(s*l-u*n)*S,e[2]=(o*n-s*a)*S,e[3]=h*S,e[4]=(u*t-s*c)*S,e[5]=(s*r-o*t)*S,e[6]=m*S,e[7]=(n*c-l*t)*S,e[8]=(a*t-n*r)*S,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return _i("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(to.makeScale(e,t)),this}rotate(e){return _i("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(to.makeRotation(-e)),this}translate(e,t){return _i("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(to.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};al.prototype.isMatrix3=!0;var De=al,to=new De,Yl=new De().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Zl=new De().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function eu(){let i={enabled:!0,workingColorSpace:ds,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Qe&&(s.r=Nn(s.r),s.g=Nn(s.g),s.b=Nn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Qe&&(s.r=Vi(s.r),s.g=Vi(s.g),s.b=Vi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fn?fs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return _i("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return _i("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ds]:{primaries:e,whitePoint:n,transfer:fs,toXYZ:Yl,fromXYZ:Zl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Xt},outputColorSpaceConfig:{drawingBufferColorSpace:Xt}},[Xt]:{primaries:e,whitePoint:n,transfer:Qe,toXYZ:Yl,fromXYZ:Zl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Xt}}}),i}var Ge=eu();function Nn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Vi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ci,Er=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ci===void 0&&(Ci=ms("canvas")),Ci.width=e.width,Ci.height=e.height;let s=Ci.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ci}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=ms("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Nn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Nn(t[n]/255)*255):t[n]=Nn(t[n]);return{data:t,width:e.width,height:e.height}}else return Pe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},tu=0,Wi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:tu++}),this.uuid=Os(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement!="undefined"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame!="undefined"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(no(s[a].image)):r.push(no(s[a]))}else r=no(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function no(i){return typeof HTMLImageElement!="undefined"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&i instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&i instanceof ImageBitmap?Er.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Pe("Texture: Unable to serialize Texture."),{})}var nu=0,io=new Y,Nt=class i extends yn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=xn,s=xn,r=xt,a=ri,o=jt,c=Jt,l=i.DEFAULT_ANISOTROPY,u=Fn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:nu++}),this.uuid=Os(),this.name="",this.source=new Wi(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Xe(0,0),this.repeat=new Xe(1,1),this.center=new Xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new De,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(io).x}get height(){return this.source.getSize(io).y}get depth(){return this.source.getSize(io).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Pe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Pe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Go)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case br:e.x=e.x-Math.floor(e.x);break;case xn:e.x=e.x<0?0:1;break;case wr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case br:e.y=e.y-Math.floor(e.y);break;case xn:e.y=e.y<0?0:1;break;case wr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Nt.DEFAULT_IMAGE=null;Nt.DEFAULT_MAPPING=Go;Nt.DEFAULT_ANISOTROPY=1;var ol=class ol{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],u=c[4],f=c[8],h=c[1],m=c[5],_=c[9],S=c[2],p=c[6],d=c[10];if(Math.abs(u-h)<.01&&Math.abs(f-S)<.01&&Math.abs(_-p)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+S)<.1&&Math.abs(_+p)<.1&&Math.abs(l+m+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let P=(l+1)/2,y=(m+1)/2,M=(d+1)/2,b=(u+h)/4,R=(f+S)/4,x=(_+p)/4;return P>y&&P>M?P<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(P),s=b/n,r=R/n):y>M?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=x/s):M<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),n=R/r,s=x/r),this.set(n,s,r,t),this}let E=Math.sqrt((p-_)*(p-_)+(f-S)*(f-S)+(h-u)*(h-u));return Math.abs(E)<.001&&(E=1),this.x=(p-_)/E,this.y=(f-S)/E,this.z=(h-u)/E,this.w=Math.acos((l+m+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this.w=We(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this.w=We(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};ol.prototype.isVector4=!0;var ht=ol,Cr=class extends yn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ht(0,0,e,t),this.scissorTest=!1,this.viewport=new ht(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:n.depth},r=new Nt(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Wi(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ut=class extends Cr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},gs=class extends Nt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=wt,this.minFilter=wt,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Rr=class extends Nt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=wt,this.minFilter=wt,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Zr=class Zr{constructor(e,t,n,s,r,a,o,c,l,u,f,h,m,_,S,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,u,f,h,m,_,S,p)}set(e,t,n,s,r,a,o,c,l,u,f,h,m,_,S,p){let d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=c,d[2]=l,d[6]=u,d[10]=f,d[14]=h,d[3]=m,d[7]=_,d[11]=S,d[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zr().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Ri.setFromMatrixColumn(e,0).length(),r=1/Ri.setFromMatrixColumn(e,1).length(),a=1/Ri.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){let h=a*u,m=a*f,_=o*u,S=o*f;t[0]=c*u,t[4]=-c*f,t[8]=l,t[1]=m+_*l,t[5]=h-S*l,t[9]=-o*c,t[2]=S-h*l,t[6]=_+m*l,t[10]=a*c}else if(e.order==="YXZ"){let h=c*u,m=c*f,_=l*u,S=l*f;t[0]=h+S*o,t[4]=_*o-m,t[8]=a*l,t[1]=a*f,t[5]=a*u,t[9]=-o,t[2]=m*o-_,t[6]=S+h*o,t[10]=a*c}else if(e.order==="ZXY"){let h=c*u,m=c*f,_=l*u,S=l*f;t[0]=h-S*o,t[4]=-a*f,t[8]=_+m*o,t[1]=m+_*o,t[5]=a*u,t[9]=S-h*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let h=a*u,m=a*f,_=o*u,S=o*f;t[0]=c*u,t[4]=_*l-m,t[8]=h*l+S,t[1]=c*f,t[5]=S*l+h,t[9]=m*l-_,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let h=a*c,m=a*l,_=o*c,S=o*l;t[0]=c*u,t[4]=S-h*f,t[8]=_*f+m,t[1]=f,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=m*f+_,t[10]=h-S*f}else if(e.order==="XZY"){let h=a*c,m=a*l,_=o*c,S=o*l;t[0]=c*u,t[4]=-f,t[8]=l*u,t[1]=h*f+S,t[5]=a*u,t[9]=m*f-_,t[2]=_*f-m,t[6]=o*u,t[10]=S*f+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(iu,e,su)}lookAt(e,t,n){let s=this.elements;return Ht.subVectors(e,t),Ht.lengthSq()===0&&(Ht.z=1),Ht.normalize(),Hn.crossVectors(n,Ht),Hn.lengthSq()===0&&(Math.abs(n.z)===1?Ht.x+=1e-4:Ht.z+=1e-4,Ht.normalize(),Hn.crossVectors(n,Ht)),Hn.normalize(),Ys.crossVectors(Ht,Hn),s[0]=Hn.x,s[4]=Ys.x,s[8]=Ht.x,s[1]=Hn.y,s[5]=Ys.y,s[9]=Ht.y,s[2]=Hn.z,s[6]=Ys.z,s[10]=Ht.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],f=n[5],h=n[9],m=n[13],_=n[2],S=n[6],p=n[10],d=n[14],E=n[3],P=n[7],y=n[11],M=n[15],b=s[0],R=s[4],x=s[8],T=s[12],L=s[1],U=s[5],w=s[9],I=s[13],C=s[2],D=s[6],z=s[10],V=s[14],X=s[3],k=s[7],W=s[11],Q=s[15];return r[0]=a*b+o*L+c*C+l*X,r[4]=a*R+o*U+c*D+l*k,r[8]=a*x+o*w+c*z+l*W,r[12]=a*T+o*I+c*V+l*Q,r[1]=u*b+f*L+h*C+m*X,r[5]=u*R+f*U+h*D+m*k,r[9]=u*x+f*w+h*z+m*W,r[13]=u*T+f*I+h*V+m*Q,r[2]=_*b+S*L+p*C+d*X,r[6]=_*R+S*U+p*D+d*k,r[10]=_*x+S*w+p*z+d*W,r[14]=_*T+S*I+p*V+d*Q,r[3]=E*b+P*L+y*C+M*X,r[7]=E*R+P*U+y*D+M*k,r[11]=E*x+P*w+y*z+M*W,r[15]=E*T+P*I+y*V+M*Q,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],f=e[6],h=e[10],m=e[14],_=e[3],S=e[7],p=e[11],d=e[15],E=c*m-l*h,P=o*m-l*f,y=o*h-c*f,M=a*m-l*u,b=a*h-c*u,R=a*f-o*u;return t*(S*E-p*P+d*y)-n*(_*E-p*M+d*b)+s*(_*P-S*M+d*R)-r*(_*y-S*b+p*R)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],u=e[10];return t*(a*u-o*l)-n*(r*u-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],f=e[9],h=e[10],m=e[11],_=e[12],S=e[13],p=e[14],d=e[15],E=t*o-n*a,P=t*c-s*a,y=t*l-r*a,M=n*c-s*o,b=n*l-r*o,R=s*l-r*c,x=u*S-f*_,T=u*p-h*_,L=u*d-m*_,U=f*p-h*S,w=f*d-m*S,I=h*d-m*p,C=E*I-P*w+y*U+M*L-b*T+R*x;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/C;return e[0]=(o*I-c*w+l*U)*D,e[1]=(s*w-n*I-r*U)*D,e[2]=(S*R-p*b+d*M)*D,e[3]=(h*b-f*R-m*M)*D,e[4]=(c*L-a*I-l*T)*D,e[5]=(t*I-s*L+r*T)*D,e[6]=(p*y-_*R-d*P)*D,e[7]=(u*R-h*y+m*P)*D,e[8]=(a*w-o*L+l*x)*D,e[9]=(n*L-t*w-r*x)*D,e[10]=(_*b-S*y+d*E)*D,e[11]=(f*y-u*b-m*E)*D,e[12]=(o*T-a*U-c*x)*D,e[13]=(t*U-n*T+s*x)*D,e[14]=(S*P-_*M-p*E)*D,e[15]=(u*M-f*P+h*E)*D,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,f=o+o,h=r*l,m=r*u,_=r*f,S=a*u,p=a*f,d=o*f,E=c*l,P=c*u,y=c*f,M=n.x,b=n.y,R=n.z;return s[0]=(1-(S+d))*M,s[1]=(m+y)*M,s[2]=(_-P)*M,s[3]=0,s[4]=(m-y)*b,s[5]=(1-(h+d))*b,s[6]=(p+E)*b,s[7]=0,s[8]=(_+P)*R,s[9]=(p-E)*R,s[10]=(1-(h+S))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Ri.set(s[0],s[1],s[2]).length(),o=Ri.set(s[4],s[5],s[6]).length(),c=Ri.set(s[8],s[9],s[10]).length();r<0&&(a=-a),rn.copy(this);let l=1/a,u=1/o,f=1/c;return rn.elements[0]*=l,rn.elements[1]*=l,rn.elements[2]*=l,rn.elements[4]*=u,rn.elements[5]*=u,rn.elements[6]*=u,rn.elements[8]*=f,rn.elements[9]*=f,rn.elements[10]*=f,t.setFromRotationMatrix(rn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=cn,c=!1){let l=this.elements,u=2*r/(t-e),f=2*r/(n-s),h=(t+e)/(t-e),m=(n+s)/(n-s),_,S;if(c)_=r/(a-r),S=a*r/(a-r);else if(o===cn)_=-(a+r)/(a-r),S=-2*a*r/(a-r);else if(o===ps)_=-a/(a-r),S=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=f,l[9]=m,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=S,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=cn,c=!1){let l=this.elements,u=2/(t-e),f=2/(n-s),h=-(t+e)/(t-e),m=-(n+s)/(n-s),_,S;if(c)_=1/(a-r),S=a/(a-r);else if(o===cn)_=-2/(a-r),S=-(a+r)/(a-r);else if(o===ps)_=-1/(a-r),S=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=h,l[1]=0,l[5]=f,l[9]=0,l[13]=m,l[2]=0,l[6]=0,l[10]=_,l[14]=S,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Zr.prototype.isMatrix4=!0;var ut=Zr,Ri=new Y,rn=new ut,iu=new Y(0,0,0),su=new Y(1,1,1),Hn=new Y,Ys=new Y,Ht=new Y,Jl=new ut,$l=new Sn,Jn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],f=s[2],h=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(We(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-We(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(We(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,m),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-We(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(We(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-We(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,m),this._y=0);break;default:Pe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Jl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Jl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return $l.setFromEuler(this),this.setFromQuaternion($l,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Jn.DEFAULT_ORDER="XYZ";var _s=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},ru=0,Kl=new Y,Ii=new Sn,Rn=new ut,Zs=new Y,os=new Y,au=new Y,ou=new Sn,Ql=new Y(1,0,0),jl=new Y(0,1,0),ec=new Y(0,0,1),tc={type:"added"},lu={type:"removed"},Pi={type:"childadded",child:null},so={type:"childremoved",child:null},qt=class i extends yn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=Os(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new Y,t=new Jn,n=new Sn,s=new Y(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ut},normalMatrix:{value:new De}}),this.matrix=new ut,this.matrixWorld=new ut,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _s,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.multiply(Ii),this}rotateOnWorldAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.premultiply(Ii),this}rotateX(e){return this.rotateOnAxis(Ql,e)}rotateY(e){return this.rotateOnAxis(jl,e)}rotateZ(e){return this.rotateOnAxis(ec,e)}translateOnAxis(e,t){return Kl.copy(e).applyQuaternion(this.quaternion),this.position.add(Kl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ql,e)}translateY(e){return this.translateOnAxis(jl,e)}translateZ(e){return this.translateOnAxis(ec,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Rn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Zs.copy(e):Zs.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Rn.lookAt(os,Zs,this.up):Rn.lookAt(Zs,os,this.up),this.quaternion.setFromRotationMatrix(Rn),s&&(Rn.extractRotation(s.matrixWorld),Ii.setFromRotationMatrix(Rn),this.quaternion.premultiply(Ii.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Le("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(tc),Pi.child=e,this.dispatchEvent(Pi),Pi.child=null):Le("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(lu),so.child=e,this.dispatchEvent(so),so.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Rn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Rn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Rn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(tc),Pi.child=e,this.dispatchEvent(Pi),Pi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(os,e,au),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(os,ou,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let f=c[l];r(e.shapes,f)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),f=a(e.shapes),h=a(e.skeletons),m=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),m.length>0&&(n.animations=m),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};qt.DEFAULT_UP=new Y(0,1,0);qt.DEFAULT_MATRIX_AUTO_UPDATE=!0;qt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var gi=class extends qt{constructor(){super(),this.isGroup=!0,this.type="Group"}},cu={type:"move"},Xi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let S of e.hand.values()){let p=t.getJointPose(S,n),d=this._getHandJoint(l,S);p!==null&&(d.matrix.fromArray(p.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=p.radius),d.visible=p!==null}let u=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],h=u.position.distanceTo(f.position),m=.02,_=.005;l.inputState.pinching&&h>m+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&h<=m-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(cu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new gi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},$c={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},Js={h:0,s:0,l:0};function ro(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var qe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ge.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ge.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ge.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ge.workingColorSpace){if(e=jh(e,1),t=We(t,0,1),n=We(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ro(a,r,e+1/3),this.g=ro(a,r,e),this.b=ro(a,r,e-1/3)}return Ge.colorSpaceToWorking(this,s),this}setStyle(e,t=Xt){function n(r){r!==void 0&&parseFloat(r)<1&&Pe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Pe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Pe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xt){let n=$c[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Pe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Nn(e.r),this.g=Nn(e.g),this.b=Nn(e.b),this}copyLinearToSRGB(e){return this.r=Vi(e.r),this.g=Vi(e.g),this.b=Vi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xt){return Ge.workingToColorSpace(Lt.copy(this),e),Math.round(We(Lt.r*255,0,255))*65536+Math.round(We(Lt.g*255,0,255))*256+Math.round(We(Lt.b*255,0,255))}getHexString(e=Xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ge.workingColorSpace){Ge.workingToColorSpace(Lt.copy(this),t);let n=Lt.r,s=Lt.g,r=Lt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let f=a-o;switch(l=u<=.5?f/(a+o):f/(2-a-o),a){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=Ge.workingColorSpace){return Ge.workingToColorSpace(Lt.copy(this),t),e.r=Lt.r,e.g=Lt.g,e.b=Lt.b,e}getStyle(e=Xt){Ge.workingToColorSpace(Lt.copy(this),e);let t=Lt.r,n=Lt.g,s=Lt.b;return e!==Xt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Wn),this.setHSL(Wn.h+e,Wn.s+t,Wn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Wn),e.getHSL(Js);let n=ja(Wn.h,Js.h,t),s=ja(Wn.s,Js.s,t),r=ja(Wn.l,Js.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Lt=new qe;qe.NAMES=$c;var Un=class extends qt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Jn,this.environmentIntensity=1,this.environmentRotation=new Jn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},an=new Y,In=new Y,ao=new Y,Pn=new Y,Li=new Y,Di=new Y,nc=new Y,oo=new Y,lo=new Y,co=new Y,ho=new ht,uo=new ht,fo=new ht,Zn=class i{constructor(e=new Y,t=new Y,n=new Y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),an.subVectors(e,t),s.cross(an);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){an.subVectors(s,t),In.subVectors(n,t),ao.subVectors(e,t);let a=an.dot(an),o=an.dot(In),c=an.dot(ao),l=In.dot(In),u=In.dot(ao),f=a*l-o*o;if(f===0)return r.set(0,0,0),null;let h=1/f,m=(l*c-o*u)*h,_=(a*u-o*c)*h;return r.set(1-m-_,_,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Pn)===null?!1:Pn.x>=0&&Pn.y>=0&&Pn.x+Pn.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Pn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Pn.x),c.addScaledVector(a,Pn.y),c.addScaledVector(o,Pn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return ho.setScalar(0),uo.setScalar(0),fo.setScalar(0),ho.fromBufferAttribute(e,t),uo.fromBufferAttribute(e,n),fo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(ho,r.x),a.addScaledVector(uo,r.y),a.addScaledVector(fo,r.z),a}static isFrontFacing(e,t,n,s){return an.subVectors(n,t),In.subVectors(e,t),an.cross(In).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return an.subVectors(this.c,this.b),In.subVectors(this.a,this.b),an.cross(In).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Li.subVectors(s,n),Di.subVectors(r,n),oo.subVectors(e,n);let c=Li.dot(oo),l=Di.dot(oo);if(c<=0&&l<=0)return t.copy(n);lo.subVectors(e,s);let u=Li.dot(lo),f=Di.dot(lo);if(u>=0&&f<=u)return t.copy(s);let h=c*f-u*l;if(h<=0&&c>=0&&u<=0)return a=c/(c-u),t.copy(n).addScaledVector(Li,a);co.subVectors(e,r);let m=Li.dot(co),_=Di.dot(co);if(_>=0&&m<=_)return t.copy(r);let S=m*l-c*_;if(S<=0&&l>=0&&_<=0)return o=l/(l-_),t.copy(n).addScaledVector(Di,o);let p=u*_-m*f;if(p<=0&&f-u>=0&&m-_>=0)return nc.subVectors(r,s),o=(f-u)/(f-u+(m-_)),t.copy(s).addScaledVector(nc,o);let d=1/(p+S+h);return a=S*d,o=h*d,t.copy(n).addScaledVector(Li,a).addScaledVector(Di,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},$n=class{constructor(e=new Y(1/0,1/0,1/0),t=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(on.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(on.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=on.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,on):on.fromBufferAttribute(r,a),on.applyMatrix4(e.matrixWorld),this.expandByPoint(on);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$s.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$s.copy(n.boundingBox)),$s.applyMatrix4(e.matrixWorld),this.union($s)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,on),on.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ls),Ks.subVectors(this.max,ls),Ni.subVectors(e.a,ls),Ui.subVectors(e.b,ls),Fi.subVectors(e.c,ls),Xn.subVectors(Ui,Ni),qn.subVectors(Fi,Ui),di.subVectors(Ni,Fi);let t=[0,-Xn.z,Xn.y,0,-qn.z,qn.y,0,-di.z,di.y,Xn.z,0,-Xn.x,qn.z,0,-qn.x,di.z,0,-di.x,-Xn.y,Xn.x,0,-qn.y,qn.x,0,-di.y,di.x,0];return!po(t,Ni,Ui,Fi,Ks)||(t=[1,0,0,0,1,0,0,0,1],!po(t,Ni,Ui,Fi,Ks))?!1:(Qs.crossVectors(Xn,qn),t=[Qs.x,Qs.y,Qs.z],po(t,Ni,Ui,Fi,Ks))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,on).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(on).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ln),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ln=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],on=new Y,$s=new $n,Ni=new Y,Ui=new Y,Fi=new Y,Xn=new Y,qn=new Y,di=new Y,ls=new Y,Ks=new Y,Qs=new Y,fi=new Y;function po(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){fi.fromArray(i,r);let o=s.x*Math.abs(fi.x)+s.y*Math.abs(fi.y)+s.z*Math.abs(fi.z),c=e.dot(fi),l=t.dot(fi),u=n.dot(fi);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var _t=new Y,js=new Xe,hu=0,Et=class extends yn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Xc,this.updateRanges=[],this.gpuType=fn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)js.fromBufferAttribute(this,t),js.applyMatrix3(e),this.setXY(t,js.x,js.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_t.fromBufferAttribute(this,t),_t.applyMatrix3(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_t.fromBufferAttribute(this,t),_t.applyMatrix4(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_t.fromBufferAttribute(this,t),_t.applyNormalMatrix(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_t.fromBufferAttribute(this,t),_t.transformDirection(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=as(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=kt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=as(t,this.array)),t}setX(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=as(t,this.array)),t}setY(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=as(t,this.array)),t}setZ(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=as(t,this.array)),t}setW(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),s=kt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),s=kt(s,this.array),r=kt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}};var xs=class extends Et{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var vs=class extends Et{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Qt=class extends Et{constructor(e,t,n){super(new Float32Array(e),t,n)}},uu=new $n,cs=new Y,mo=new Y,xi=class{constructor(e=new Y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):uu.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;cs.subVectors(e,this.center);let t=cs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(cs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(mo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(cs.copy(e.center).add(mo)),this.expandByPoint(cs.copy(e.center).sub(mo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},du=0,Kt=new ut,go=new qt,Oi=new Y,Wt=new $n,hs=new $n,bt=new Y,Yt=class i extends yn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:du++}),this.uuid=Os(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Kh(e)?vs:xs)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new De().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Kt.makeRotationFromQuaternion(e),this.applyMatrix4(Kt),this}rotateX(e){return Kt.makeRotationX(e),this.applyMatrix4(Kt),this}rotateY(e){return Kt.makeRotationY(e),this.applyMatrix4(Kt),this}rotateZ(e){return Kt.makeRotationZ(e),this.applyMatrix4(Kt),this}translate(e,t,n){return Kt.makeTranslation(e,t,n),this.applyMatrix4(Kt),this}scale(e,t,n){return Kt.makeScale(e,t,n),this.applyMatrix4(Kt),this}lookAt(e){return go.lookAt(e),go.updateMatrix(),this.applyMatrix4(go.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Oi).negate(),this.translate(Oi.x,Oi.y,Oi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Qt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Pe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $n);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Wt.setFromBufferAttribute(r),this.morphTargetsRelative?(bt.addVectors(this.boundingBox.min,Wt.min),this.boundingBox.expandByPoint(bt),bt.addVectors(this.boundingBox.max,Wt.max),this.boundingBox.expandByPoint(bt)):(this.boundingBox.expandByPoint(Wt.min),this.boundingBox.expandByPoint(Wt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Le('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new Y,1/0);return}if(e){let n=this.boundingSphere.center;if(Wt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];hs.setFromBufferAttribute(o),this.morphTargetsRelative?(bt.addVectors(Wt.min,hs.min),Wt.expandByPoint(bt),bt.addVectors(Wt.max,hs.max),Wt.expandByPoint(bt)):(Wt.expandByPoint(hs.min),Wt.expandByPoint(hs.max))}Wt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)bt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(bt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)bt.fromBufferAttribute(o,l),c&&(Oi.fromBufferAttribute(e,l),bt.add(Oi)),s=Math.max(s,n.distanceToSquared(bt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Le('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Le("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Et(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[];for(let x=0;x<n.count;x++)o[x]=new Y,c[x]=new Y;let l=new Y,u=new Y,f=new Y,h=new Xe,m=new Xe,_=new Xe,S=new Y,p=new Y;function d(x,T,L){l.fromBufferAttribute(n,x),u.fromBufferAttribute(n,T),f.fromBufferAttribute(n,L),h.fromBufferAttribute(r,x),m.fromBufferAttribute(r,T),_.fromBufferAttribute(r,L),u.sub(l),f.sub(l),m.sub(h),_.sub(h);let U=1/(m.x*_.y-_.x*m.y);isFinite(U)&&(S.copy(u).multiplyScalar(_.y).addScaledVector(f,-m.y).multiplyScalar(U),p.copy(f).multiplyScalar(m.x).addScaledVector(u,-_.x).multiplyScalar(U),o[x].add(S),o[T].add(S),o[L].add(S),c[x].add(p),c[T].add(p),c[L].add(p))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let x=0,T=E.length;x<T;++x){let L=E[x],U=L.start,w=L.count;for(let I=U,C=U+w;I<C;I+=3)d(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let P=new Y,y=new Y,M=new Y,b=new Y;function R(x){M.fromBufferAttribute(s,x),b.copy(M);let T=o[x];P.copy(T),P.sub(M.multiplyScalar(M.dot(T))).normalize(),y.crossVectors(b,T);let U=y.dot(c[x])<0?-1:1;a.setXYZW(x,P.x,P.y,P.z,U)}for(let x=0,T=E.length;x<T;++x){let L=E[x],U=L.start,w=L.count;for(let I=U,C=U+w;I<C;I+=3)R(e.getX(I+0)),R(e.getX(I+1)),R(e.getX(I+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Et(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,m=n.count;h<m;h++)n.setXYZ(h,0,0,0);let s=new Y,r=new Y,a=new Y,o=new Y,c=new Y,l=new Y,u=new Y,f=new Y;if(e)for(let h=0,m=e.count;h<m;h+=3){let _=e.getX(h+0),S=e.getX(h+1),p=e.getX(h+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,S),a.fromBufferAttribute(t,p),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),o.fromBufferAttribute(n,_),c.fromBufferAttribute(n,S),l.fromBufferAttribute(n,p),o.add(u),c.add(u),l.add(u),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(S,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let h=0,m=t.count;h<m;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)bt.fromBufferAttribute(e,t),bt.normalize(),e.setXYZ(t,bt.x,bt.y,bt.z)}toNonIndexed(){function e(o,c){let l=o.array,u=o.itemSize,f=o.normalized,h=new l.constructor(c.length*u),m=0,_=0;for(let S=0,p=c.length;S<p;S++){o.isInterleavedBufferAttribute?m=c[S]*o.data.stride+o.offset:m=c[S]*u;for(let d=0;d<u;d++)h[_++]=l[m++]}return new Et(h,u,f)}if(this.index===null)return Pe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,f=l.length;u<f;u++){let h=l[u],m=e(h,n);c.push(m)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let f=0,h=l.length;f<h;f++){let m=l[f];u.push(m.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],f=r[l];for(let h=0,m=f.length;h<m;h++)u.push(f[h].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,u=a.length;l<u;l++){let f=a[l];this.addGroup(f.start,f.count,f.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var _o=new Y,fu=new Y,pu=new De,ln=class{constructor(e=new Y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=_o.subVectors(n,t).cross(fu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(_o),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||pu.getNormalMatrix(e),s=this.coplanarPoint(_o).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},mu=0,Kn=class extends yn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Os(),this.name="",this.type="Material",this.blending=ii,this.side=ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Lo,this.blendDst=Do,this.blendEquation=yi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=Gi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Bc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mr,this.stencilZFail=mr,this.stencilZPass=mr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Pe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Pe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new ln().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Xe().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Xe().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Dn=new Y,xo=new Y,er=new Y,tr=new Y,ys=class{constructor(e=new Y,t=new Y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Dn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Dn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Dn.copy(this.origin).addScaledVector(this.direction,t),Dn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){xo.copy(e).add(t).multiplyScalar(.5),er.copy(t).sub(e).normalize(),tr.copy(this.origin).sub(xo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(er),o=tr.dot(this.direction),c=-tr.dot(er),l=tr.lengthSq(),u=Math.abs(1-a*a),f,h,m,_;if(u>0)if(f=a*c-o,h=a*o-c,_=r*u,f>=0)if(h>=-_)if(h<=_){let S=1/u;f*=S,h*=S,m=f*(f+a*h+2*o)+h*(a*f+h+2*c)+l}else h=r,f=Math.max(0,-(a*h+o)),m=-f*f+h*(h+2*c)+l;else h=-r,f=Math.max(0,-(a*h+o)),m=-f*f+h*(h+2*c)+l;else h<=-_?(f=Math.max(0,-(-a*r+o)),h=f>0?-r:Math.min(Math.max(-r,-c),r),m=-f*f+h*(h+2*c)+l):h<=_?(f=0,h=Math.min(Math.max(-r,-c),r),m=h*(h+2*c)+l):(f=Math.max(0,-(a*r+o)),h=f>0?r:Math.min(Math.max(-r,-c),r),m=-f*f+h*(h+2*c)+l);else h=a>0?-r:r,f=Math.max(0,-(a*h+o)),m=-f*f+h*(h+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(xo).addScaledVector(er,h),m}intersectSphere(e,t){if(e.radius<0)return null;Dn.subVectors(e.center,this.origin);let n=Dn.dot(this.direction),s=Dn.dot(Dn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return l>=0?(n=(e.min.x-h.x)*l,s=(e.max.x-h.x)*l):(n=(e.max.x-h.x)*l,s=(e.min.x-h.x)*l),u>=0?(r=(e.min.y-h.y)*u,a=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,a=(e.min.y-h.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(e.min.z-h.z)*f,c=(e.max.z-h.z)*f):(o=(e.max.z-h.z)*f,c=(e.min.z-h.z)*f),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Dn)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,f=e.x-a.x,h=e.y-a.y,m=e.z-a.z,_=t.x-a.x,S=t.y-a.y,p=t.z-a.z,d=n.x-a.x,E=n.y-a.y,P=n.z-a.z,y=Math.abs(c),M=Math.abs(l),b=Math.abs(u),R,x,T,L,U,w,I,C,D,z,V,X;if(y>=M&&y>=b?(T=c,w=f,D=_,X=d,c>=0?(R=l,x=u,L=h,U=m,I=S,C=p,z=E,V=P):(R=u,x=l,L=m,U=h,I=p,C=S,z=P,V=E)):M>=b?(T=l,w=h,D=S,X=E,l>=0?(R=u,x=c,L=m,U=f,I=p,C=_,z=P,V=d):(R=c,x=u,L=f,U=m,I=_,C=p,z=d,V=P)):(T=u,w=m,D=p,X=P,u>=0?(R=c,x=l,L=f,U=h,I=_,C=S,z=d,V=E):(R=l,x=c,L=h,U=f,I=S,C=_,z=E,V=d)),T===0)return null;let k=R/T,W=x/T,Q=1/T,ge=L-k*w,ue=U-W*w,He=I-k*D,Ce=C-W*D,Ne=z-k*X,J=V-W*X,$=Ne*Ce-J*He,re=ge*J-ue*Ne,de=He*ue-Ce*ge;if(s){if($<0||re<0||de<0)return null}else if(($<0||re<0||de<0)&&($>0||re>0||de>0))return null;let se=$+re+de;if(se===0)return null;let Fe=Q*($*w+re*D+de*X);return(se>0?Fe<0:Fe>0)?null:this.at(Fe/se,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ss=class extends Kn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Jn,this.combine=No,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ic=new ut,pi=new ys,nr=new xi,sc=new Y,ir=new Y,sr=new Y,rr=new Y,vo=new Y,ar=new Y,rc=new Y,or=new Y,Tt=class extends qt{constructor(e=new Yt,t=new Ss){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){ar.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=o[c],f=r[c];u!==0&&(vo.fromBufferAttribute(f,e),a?ar.addScaledVector(vo,u):ar.addScaledVector(vo.sub(t),u))}t.add(ar)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),nr.copy(n.boundingSphere),nr.applyMatrix4(r),pi.copy(e.ray).recast(e.near),!(nr.containsPoint(pi.origin)===!1&&(pi.intersectSphere(nr,sc)===null||pi.origin.distanceToSquared(sc)>(e.far-e.near)**2))&&(ic.copy(r).invert(),pi.copy(e.ray).applyMatrix4(ic),!(n.boundingBox!==null&&pi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,pi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,S=h.length;_<S;_++){let p=h[_],d=a[p.materialIndex],E=Math.max(p.start,m.start),P=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let y=E,M=P;y<M;y+=3){let b=o.getX(y),R=o.getX(y+1),x=o.getX(y+2);s=lr(this,d,e,n,l,u,f,b,R,x),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let _=Math.max(0,m.start),S=Math.min(o.count,m.start+m.count);for(let p=_,d=S;p<d;p+=3){let E=o.getX(p),P=o.getX(p+1),y=o.getX(p+2);s=lr(this,a,e,n,l,u,f,E,P,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let _=0,S=h.length;_<S;_++){let p=h[_],d=a[p.materialIndex],E=Math.max(p.start,m.start),P=Math.min(c.count,Math.min(p.start+p.count,m.start+m.count));for(let y=E,M=P;y<M;y+=3){let b=y,R=y+1,x=y+2;s=lr(this,d,e,n,l,u,f,b,R,x),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let _=Math.max(0,m.start),S=Math.min(c.count,m.start+m.count);for(let p=_,d=S;p<d;p+=3){let E=p,P=p+1,y=p+2;s=lr(this,a,e,n,l,u,f,E,P,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function gu(i,e,t,n,s,r,a,o){let c;if(e.side===Bt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===ni,o),c===null)return null;or.copy(o),or.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(or);return l<t.near||l>t.far?null:{distance:l,point:or.clone(),object:i}}function lr(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,ir),i.getVertexPosition(c,sr),i.getVertexPosition(l,rr);let u=gu(i,e,t,n,ir,sr,rr,rc);if(u){let f=new Y;Zn.getBarycoord(rc,ir,sr,rr,f),s&&(u.uv=Zn.getInterpolatedAttribute(s,o,c,l,f,new Xe)),r&&(u.uv1=Zn.getInterpolatedAttribute(r,o,c,l,f,new Xe)),a&&(u.normal=Zn.getInterpolatedAttribute(a,o,c,l,f,new Y),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:c,c:l,normal:new Y,materialIndex:0};Zn.getNormal(ir,sr,rr,h.normal),u.face=h,u.barycoord=f}return u}var Ir=class extends Nt{constructor(e=null,t=1,n=1,s,r,a,o,c,l=wt,u=wt,f,h){super(null,a,o,c,l,u,s,r,f,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var mi=new xi,_u=new Xe(.5,.5),cr=new Y,Ms=class{constructor(e=new ln,t=new ln,n=new ln,s=new ln,r=new ln,a=new ln){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=cn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],f=r[5],h=r[6],m=r[7],_=r[8],S=r[9],p=r[10],d=r[11],E=r[12],P=r[13],y=r[14],M=r[15];if(s[0].setComponents(l-a,m-u,d-_,M-E).normalize(),s[1].setComponents(l+a,m+u,d+_,M+E).normalize(),s[2].setComponents(l+o,m+f,d+S,M+P).normalize(),s[3].setComponents(l-o,m-f,d-S,M-P).normalize(),n)s[4].setComponents(c,h,p,y).normalize(),s[5].setComponents(l-c,m-h,d-p,M-y).normalize();else if(s[4].setComponents(l-c,m-h,d-p,M-y).normalize(),t===cn)s[5].setComponents(l+c,m+h,d+p,M+y).normalize();else if(t===ps)s[5].setComponents(c,h,p,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),mi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),mi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(mi)}intersectsSprite(e){mi.center.set(0,0,0);let t=_u.distanceTo(e.center);return mi.radius=.7071067811865476+t,mi.applyMatrix4(e.matrixWorld),this.intersectsSphere(mi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(cr.x=s.normal.x>0?e.max.x:e.min.x,cr.y=s.normal.y>0?e.max.y:e.min.y,cr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(cr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Pr=class extends Kn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ac=new ut,To=new ys,hr=new xi,ur=new Y,bs=class extends qt{constructor(e=new Yt,t=new Pr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),hr.copy(n.boundingSphere),hr.applyMatrix4(s),hr.radius+=r,e.ray.intersectsSphere(hr)===!1)return;ac.copy(s).invert(),To.copy(e.ray).applyMatrix4(ac);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,f=n.attributes.position;if(l!==null){let h=Math.max(0,a.start),m=Math.min(l.count,a.start+a.count);for(let _=h,S=m;_<S;_++){let p=l.getX(_);ur.fromBufferAttribute(f,p),oc(ur,p,c,s,e,t,this)}}else{let h=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let _=h,S=m;_<S;_++)ur.fromBufferAttribute(f,_),oc(ur,_,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function oc(i,e,t,n,s,r,a){let o=To.distanceSqToPoint(i);if(o<t){let c=new Y;To.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ws=class extends Nt{constructor(e=[],t=si,n,s,r,a,o,c,l,u){super(e,t,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var Qn=class extends Nt{constructor(e,t,n=dn,s,r,a,o=wt,c=wt,l,u=vn,f=1){if(u!==vn&&u!==ai)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:f};super(h,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Wi(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Lr=class extends Qn{constructor(e,t=dn,n=si,s,r,a=wt,o=wt,c,l=vn){let u={width:e,height:e,depth:1},f=[u,u,u,u,u,u];super(e,e,t,n,s,r,a,o,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ts=class extends Nt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},qi=class i extends Yt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],f=[],h=0,m=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Qt(l,3)),this.setAttribute("normal",new Qt(u,3)),this.setAttribute("uv",new Qt(f,2));function _(S,p,d,E,P,y,M,b,R,x,T){let L=y/R,U=M/x,w=y/2,I=M/2,C=b/2,D=R+1,z=x+1,V=0,X=0,k=new Y;for(let W=0;W<z;W++){let Q=W*U-I;for(let ge=0;ge<D;ge++){let ue=ge*L-w;k[S]=ue*E,k[p]=Q*P,k[d]=C,l.push(k.x,k.y,k.z),k[S]=0,k[p]=0,k[d]=b>0?1:-1,u.push(k.x,k.y,k.z),f.push(ge/R),f.push(1-W/x),V+=1}}for(let W=0;W<x;W++)for(let Q=0;Q<R;Q++){let ge=h+Q+D*W,ue=h+Q+D*(W+1),He=h+(Q+1)+D*(W+1),Ce=h+(Q+1)+D*W;c.push(ge,ue,Ce),c.push(ue,He,Ce),X+=6}o.addGroup(m,X,T),m+=X,h+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var hn=class i extends Yt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,f=e/o,h=t/c,m=[],_=[],S=[],p=[];for(let d=0;d<u;d++){let E=d*h-a;for(let P=0;P<l;P++){let y=P*f-r;_.push(y,-E,0),S.push(0,0,1),p.push(P/o),p.push(1-d/c)}}for(let d=0;d<c;d++)for(let E=0;E<o;E++){let P=E+l*d,y=E+l*(d+1),M=E+1+l*(d+1),b=E+1+l*d;m.push(P,y,b),m.push(y,M,b)}this.setIndex(m),this.setAttribute("position",new Qt(_,3)),this.setAttribute("normal",new Qt(S,3)),this.setAttribute("uv",new Qt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};function Mi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(lc(s))s.isRenderTargetTexture?(Pe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(lc(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Ft(i){let e={};for(let t=0;t<i.length;t++){let n=Mi(i[t]);for(let s in n)e[s]=n[s]}return e}function lc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function xu(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function el(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ge.workingColorSpace}var Kc={clone:Mi,merge:Ft},vu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vt=class extends Kn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vu,this.fragmentShader=yu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Mi(e.uniforms),this.uniformsGroups=xu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new qe().setHex(s.value);break;case"v2":this.uniforms[n].value=new Xe().fromArray(s.value);break;case"v3":this.uniforms[n].value=new Y().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ht().fromArray(s.value);break;case"m3":this.uniforms[n].value=new De().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ut().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Dr=class extends vt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Nr=class extends Kn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ur=class extends Kn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Bi(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function yo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var jn=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Fr=class extends jn{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Mo,endingEnd:Mo}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case bo:r=e,o=2*t-n;break;case wo:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case bo:a=e,c=2*n-t;break;case wo:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,m=this._weightNext,_=(n-t)/(s-t),S=_*_,p=S*_,d=-h*p+2*h*S-h*_,E=(1+h)*p+(-1.5-2*h)*S+(-.5+h)*_+1,P=(-1-m)*p+(1.5+m)*S+.5*_,y=m*p-m*S;for(let M=0;M!==o;++M)r[M]=d*a[u+M]+E*a[l+M]+P*a[c+M]+y*a[f+M];return r}},Or=class extends jn{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=(n-t)/(s-t),f=1-u;for(let h=0;h!==o;++h)r[h]=a[l+h]*f+a[c+h]*u;return r}},Br=class extends jn{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},zr=class extends jn{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this.inTangents,f=this.outTangents;if(!u||!f){let _=(n-t)/(s-t),S=1-_;for(let p=0;p!==o;++p)r[p]=a[l+p]*S+a[c+p]*_;return r}let h=o*2,m=e-1;for(let _=0;_!==o;++_){let S=a[l+_],p=a[c+_],d=m*h+_*2,E=f[d],P=f[d+1],y=e*h+_*2,M=u[y],b=u[y+1],R=Mu(n,t,E,M,s);r[_]=Qc(R,S,P,b,p)}return r}};function Qc(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Su(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Mu(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Qc(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Su(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Zt=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Bi(t,this.TimeBufferType),this.values=Bi(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Bi(e.times,Array),values:Bi(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),yo(e.settings)&&(n.settings={inTangents:Bi(e.settings.inTangents,Array),outTangents:Bi(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Br(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Or(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Fr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new zr(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case us:t=this.InterpolantFactoryMethodDiscrete;break;case Tr:t=this.InterpolantFactoryMethodLinear;break;case pr:t=this.InterpolantFactoryMethodSmooth;break;case So:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Pe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return us;case this.InterpolantFactoryMethodLinear:return Tr;case this.InterpolantFactoryMethodSmooth:return pr;case this.InterpolantFactoryMethodBezier:return So}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;yo(this.settings)&&(cc(this.settings.inTangents,e),cc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Le("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Le("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Le("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Le("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Qh(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Le("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===pr,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],u=e[o+1];if(l!==u&&(o!==1||l!==e[0]))if(s)c=!0;else{let f=o*n,h=f-n,m=f+n;for(let _=0;_!==n;++_){let S=t[f+_];if(S!==t[h+_]||S!==t[m+_]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let f=o*n,h=a*n;for(let m=0;m!==n;++m)t[h+m]=t[f+m]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,yo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function cc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Zt.prototype.ValueTypeName="";Zt.prototype.TimeBufferType=Float32Array;Zt.prototype.ValueBufferType=Float32Array;Zt.prototype.DefaultInterpolation=Tr;var ei=class extends Zt{constructor(e,t,n){super(e,t,n)}};ei.prototype.ValueTypeName="bool";ei.prototype.ValueBufferType=Array;ei.prototype.DefaultInterpolation=us;ei.prototype.InterpolantFactoryMethodLinear=void 0;ei.prototype.InterpolantFactoryMethodSmooth=void 0;var kr=class extends Zt{constructor(e,t,n,s){super(e,t,n,s)}};kr.prototype.ValueTypeName="color";var Vr=class extends Zt{constructor(e,t,n,s){super(e,t,n,s)}};Vr.prototype.ValueTypeName="number";var Gr=class extends jn{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let u=l+o;l!==u;l+=4)Sn.slerpFlat(r,0,a,l-o,a,l,c);return r}},As=class extends Zt{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Gr(this.times,this.values,this.getValueSize(),e)}};As.prototype.ValueTypeName="quaternion";As.prototype.InterpolantFactoryMethodSmooth=void 0;var ti=class extends Zt{constructor(e,t,n){super(e,t,n)}};ti.prototype.ValueTypeName="string";ti.prototype.ValueBufferType=Array;ti.prototype.DefaultInterpolation=us;ti.prototype.InterpolantFactoryMethodLinear=void 0;ti.prototype.InterpolantFactoryMethodSmooth=void 0;var Hr=class extends Zt{constructor(e,t,n,s){super(e,t,n,s)}};Hr.prototype.ValueTypeName="vector";var Wr=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,f){return l.push(u,f),this},this.removeHandler=function(u){let f=l.indexOf(u);return f!==-1&&l.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=l.length;f<h;f+=2){let m=l[f],_=l[f+1];if(m.global&&(m.lastIndex=0),m.test(u))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},jc=new Wr,Xr=class{constructor(e){this.manager=e!==void 0?e:jc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Xr.DEFAULT_MATERIAL_NAME="__DEFAULT";var dr=new Y,fr=new Sn,_n=new Y,vi=class extends qt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ut,this.projectionMatrix=new ut,this.projectionMatrixInverse=new ut,this.coordinateSystem=cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(dr,fr,_n),_n.x===1&&_n.y===1&&_n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dr,fr,_n.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(dr,fr,_n),_n.x===1&&_n.y===1&&_n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dr,fr,_n.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Yn=new Y,hc=new Xe,uc=new Xe,Dt=class extends vi{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ar*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Qa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ar*2*Math.atan(Math.tan(Qa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Yn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Yn.x,Yn.y).multiplyScalar(-e/Yn.z),Yn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Yn.x,Yn.y).multiplyScalar(-e/Yn.z)}getViewSize(e,t){return this.getViewBounds(e,hc,uc),t.subVectors(uc,hc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Qa*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Es=class extends vi{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var zi=-90,ki=1,qr=class extends qt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Dt(zi,ki,e,t);s.layers=this.layers,this.add(s);let r=new Dt(zi,ki,e,t);r.layers=this.layers,this.add(r);let a=new Dt(zi,ki,e,t);a.layers=this.layers,this.add(a);let o=new Dt(zi,ki,e,t);o.layers=this.layers,this.add(o);let c=new Dt(zi,ki,e,t);c.layers=this.layers,this.add(c);let l=new Dt(zi,ki,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ps)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,f=e.getRenderTarget(),h=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let S=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.generateMipmaps=S,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(f,h,m),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},Yr=class extends Dt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var tl="\\[\\]\\.:\\/",bu=new RegExp("["+tl+"]","g"),nl="[^"+tl+"]",wu="[^"+tl.replace("\\.","")+"]",Tu=/((?:WC+[\/:])*)/.source.replace("WC",nl),Au=/(WCOD+)?/.source.replace("WCOD",wu),Eu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",nl),Cu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",nl),Ru=new RegExp("^"+Tu+Au+Eu+Cu+"$"),Iu=["material","materials","bones","map"],Ao=class{constructor(e,t,n){let s=n||ot.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ot=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(bu,"")}static parseTrackName(e){let t=Ru.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Iu.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Pe("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Le("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Le("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Le("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Le("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Le("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Le("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ot.Composite=Ao;ot.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ot.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ot.prototype.GetterByBindingType=[ot.prototype._getValue_direct,ot.prototype._getValue_array,ot.prototype._getValue_arrayElement,ot.prototype._getValue_toArray];ot.prototype.SetterByBindingTypeAndVersioning=[[ot.prototype._setValue_direct,ot.prototype._setValue_direct_setNeedsUpdate,ot.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_array,ot.prototype._setValue_array_setNeedsUpdate,ot.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_arrayElement,ot.prototype._setValue_arrayElement_setNeedsUpdate,ot.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_fromArray,ot.prototype._setValue_fromArray_setNeedsUpdate,ot.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Dg=new Float32Array(1);var ll=class ll{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};ll.prototype.isMatrix2=!0;var Eo=ll;function il(i,e,t,n){let s=Pu(n);switch(t){case Yo:return i*e;case Jo:return i*e/s.components*s.byteLength;case ta:return i*e/s.components*s.byteLength;case oi:return i*e*2/s.components*s.byteLength;case na:return i*e*2/s.components*s.byteLength;case Zo:return i*e*3/s.components*s.byteLength;case jt:return i*e*4/s.components*s.byteLength;case ia:return i*e*4/s.components*s.byteLength;case Ps:case Ls:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ds:case Ns:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ra:case oa:return Math.max(i,16)*Math.max(e,8)/4;case sa:case aa:return Math.max(i,8)*Math.max(e,8)/2;case la:case ca:case ua:case da:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ha:case Us:case fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ma:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ga:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case _a:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case xa:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case va:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ya:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Sa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ma:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ba:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case wa:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ta:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Aa:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Ea:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ca:case Ra:case Ia:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Pa:case La:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Fs:case Da:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Pu(i){switch(i){case Jt:case Ho:return{byteLength:1,components:1};case Zi:case Wo:case pn:return{byteLength:2,components:1};case jr:case ea:return{byteLength:2,components:4};case dn:case Qr:case fn:return{byteLength:4,components:1};case Xo:case qo:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window!="undefined"&&(window.__THREE__?Pe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function Sh(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Du(i){let e=new WeakMap;function t(o,c){let l=o.array,u=o.usage,f=l.byteLength,h=i.createBuffer();i.bindBuffer(c,h),i.bufferData(c,l,u),o.onUploadCallback();let m;if(l instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array!="undefined"&&l instanceof Float16Array)m=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=i.SHORT;else if(l instanceof Uint32Array)m=i.UNSIGNED_INT;else if(l instanceof Int32Array)m=i.INT;else if(l instanceof Int8Array)m=i.BYTE;else if(l instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,c,l){let u=c.array,f=c.updateRanges;if(i.bindBuffer(l,o),f.length===0)i.bufferSubData(l,0,u);else{f.sort((m,_)=>m.start-_.start);let h=0;for(let m=1;m<f.length;m++){let _=f[h],S=f[m];S.start<=_.start+_.count+1?_.count=Math.max(_.count,S.start+S.count-_.start):(++h,f[h]=S)}f.length=h+1;for(let m=0,_=f.length;m<_;m++){let S=f[m];i.bufferSubData(l,S.start*u.BYTES_PER_ELEMENT,u,S.start,S.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Nu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Uu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Fu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ou=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ku=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Vu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Hu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Yu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Zu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Ju=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,$u=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ku=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ju=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ed=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,td=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,nd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,id=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,sd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,rd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,ad=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,od=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ld=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,cd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,hd="gl_FragColor = linearToOutputTexel( gl_FragColor );",ud=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,dd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,fd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,pd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,md=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,gd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,_d=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,xd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,vd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Md=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,bd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,wd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Td=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Ad=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Ed=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Cd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Rd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Id=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Pd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ld=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Dd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Nd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ud=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fd=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Od=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Bd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Gd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Hd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Wd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Yd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Zd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Jd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$d=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Kd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,jd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ef=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,sf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,rf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,af=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,of=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,lf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,uf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,df=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ff=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,mf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_f=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,xf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,vf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,yf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Sf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Mf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,bf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Tf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Af=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ef=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,If=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Pf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Lf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Df=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Nf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Uf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ff=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Of=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Gf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Hf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Wf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Xf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,$f=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ep=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,np=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ip=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ap=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,op=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,hp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,up=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,fp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Be={alphahash_fragment:Nu,alphahash_pars_fragment:Uu,alphamap_fragment:Fu,alphamap_pars_fragment:Ou,alphatest_fragment:Bu,alphatest_pars_fragment:zu,aomap_fragment:ku,aomap_pars_fragment:Vu,batching_pars_vertex:Gu,batching_vertex:Hu,begin_vertex:Wu,beginnormal_vertex:Xu,bsdfs:qu,iridescence_fragment:Yu,bumpmap_pars_fragment:Zu,clipping_planes_fragment:Ju,clipping_planes_pars_fragment:$u,clipping_planes_pars_vertex:Ku,clipping_planes_vertex:Qu,color_fragment:ju,color_pars_fragment:ed,color_pars_vertex:td,color_vertex:nd,common:id,cube_uv_reflection_fragment:sd,defaultnormal_vertex:rd,displacementmap_pars_vertex:ad,displacementmap_vertex:od,emissivemap_fragment:ld,emissivemap_pars_fragment:cd,colorspace_fragment:hd,colorspace_pars_fragment:ud,envmap_fragment:dd,envmap_common_pars_fragment:fd,envmap_pars_fragment:pd,envmap_pars_vertex:md,envmap_physical_pars_fragment:Ad,envmap_vertex:gd,fog_vertex:_d,fog_pars_vertex:xd,fog_fragment:vd,fog_pars_fragment:yd,gradientmap_pars_fragment:Sd,lightmap_pars_fragment:Md,lights_lambert_fragment:bd,lights_lambert_pars_fragment:wd,lights_pars_begin:Td,lights_toon_fragment:Ed,lights_toon_pars_fragment:Cd,lights_phong_fragment:Rd,lights_phong_pars_fragment:Id,lights_physical_fragment:Pd,lights_physical_pars_fragment:Ld,lights_fragment_begin:Dd,lights_fragment_maps:Nd,lights_fragment_end:Ud,lightprobes_pars_fragment:Fd,logdepthbuf_fragment:Od,logdepthbuf_pars_fragment:Bd,logdepthbuf_pars_vertex:zd,logdepthbuf_vertex:kd,map_fragment:Vd,map_pars_fragment:Gd,map_particle_fragment:Hd,map_particle_pars_fragment:Wd,metalnessmap_fragment:Xd,metalnessmap_pars_fragment:qd,morphinstance_vertex:Yd,morphcolor_vertex:Zd,morphnormal_vertex:Jd,morphtarget_pars_vertex:$d,morphtarget_vertex:Kd,normal_fragment_begin:Qd,normal_fragment_maps:jd,normal_pars_fragment:ef,normal_pars_vertex:tf,normal_vertex:nf,normalmap_pars_fragment:sf,clearcoat_normal_fragment_begin:rf,clearcoat_normal_fragment_maps:af,clearcoat_pars_fragment:of,iridescence_pars_fragment:lf,opaque_fragment:cf,packing:hf,premultiplied_alpha_fragment:uf,project_vertex:df,dithering_fragment:ff,dithering_pars_fragment:pf,roughnessmap_fragment:mf,roughnessmap_pars_fragment:gf,shadowmap_pars_fragment:_f,shadowmap_pars_vertex:xf,shadowmap_vertex:vf,shadowmask_pars_fragment:yf,skinbase_vertex:Sf,skinning_pars_vertex:Mf,skinning_vertex:bf,skinnormal_vertex:wf,specularmap_fragment:Tf,specularmap_pars_fragment:Af,tonemapping_fragment:Ef,tonemapping_pars_fragment:Cf,transmission_fragment:Rf,transmission_pars_fragment:If,uv_pars_fragment:Pf,uv_pars_vertex:Lf,uv_vertex:Df,worldpos_vertex:Nf,background_vert:Uf,background_frag:Ff,backgroundCube_vert:Of,backgroundCube_frag:Bf,cube_vert:zf,cube_frag:kf,depth_vert:Vf,depth_frag:Gf,distance_vert:Hf,distance_frag:Wf,equirect_vert:Xf,equirect_frag:qf,linedashed_vert:Yf,linedashed_frag:Zf,meshbasic_vert:Jf,meshbasic_frag:$f,meshlambert_vert:Kf,meshlambert_frag:Qf,meshmatcap_vert:jf,meshmatcap_frag:ep,meshnormal_vert:tp,meshnormal_frag:np,meshphong_vert:ip,meshphong_frag:sp,meshphysical_vert:rp,meshphysical_frag:ap,meshtoon_vert:op,meshtoon_frag:lp,points_vert:cp,points_frag:hp,shadow_vert:up,shadow_frag:dp,sprite_vert:fp,sprite_frag:pp},pe={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new De},alphaMap:{value:null},alphaMapTransform:{value:new De},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new De}},envmap:{envMap:{value:null},envMapRotation:{value:new De},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new De}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new De}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new De},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new De},normalScale:{value:new Xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new De},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new De}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new De}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new De}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new Y},probesMax:{value:new Y},probesResolution:{value:new Y}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new De},alphaTest:{value:0},uvTransform:{value:new De}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new Xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new De},alphaMap:{value:null},alphaMapTransform:{value:new De},alphaTest:{value:0}}},wn={basic:{uniforms:Ft([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:Be.meshbasic_vert,fragmentShader:Be.meshbasic_frag},lambert:{uniforms:Ft([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new qe(0)},envMapIntensity:{value:1}}]),vertexShader:Be.meshlambert_vert,fragmentShader:Be.meshlambert_frag},phong:{uniforms:Ft([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Be.meshphong_vert,fragmentShader:Be.meshphong_frag},standard:{uniforms:Ft([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag},toon:{uniforms:Ft([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new qe(0)}}]),vertexShader:Be.meshtoon_vert,fragmentShader:Be.meshtoon_frag},matcap:{uniforms:Ft([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:Be.meshmatcap_vert,fragmentShader:Be.meshmatcap_frag},points:{uniforms:Ft([pe.points,pe.fog]),vertexShader:Be.points_vert,fragmentShader:Be.points_frag},dashed:{uniforms:Ft([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Be.linedashed_vert,fragmentShader:Be.linedashed_frag},depth:{uniforms:Ft([pe.common,pe.displacementmap]),vertexShader:Be.depth_vert,fragmentShader:Be.depth_frag},normal:{uniforms:Ft([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:Be.meshnormal_vert,fragmentShader:Be.meshnormal_frag},sprite:{uniforms:Ft([pe.sprite,pe.fog]),vertexShader:Be.sprite_vert,fragmentShader:Be.sprite_frag},background:{uniforms:{uvTransform:{value:new De},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Be.background_vert,fragmentShader:Be.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new De}},vertexShader:Be.backgroundCube_vert,fragmentShader:Be.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Be.cube_vert,fragmentShader:Be.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Be.equirect_vert,fragmentShader:Be.equirect_frag},distance:{uniforms:Ft([pe.common,pe.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Be.distance_vert,fragmentShader:Be.distance_frag},shadow:{uniforms:Ft([pe.lights,pe.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:Be.shadow_vert,fragmentShader:Be.shadow_frag}};wn.physical={uniforms:Ft([wn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new De},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new De},clearcoatNormalScale:{value:new Xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new De},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new De},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new De},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new De},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new De},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new De},transmissionSamplerSize:{value:new Xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new De},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new De},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new De},anisotropyVector:{value:new Xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new De}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag};var Fa={r:0,b:0,g:0},mp=new ut,Mh=new De;Mh.set(-1,0,0,0,1,0,0,0,1);function gp(i,e,t,n,s,r){let a=new qe(0),o=s===!0?0:1,c,l,u=null,f=0,h=null;function m(E){let P=E.isScene===!0?E.background:null;if(P&&P.isTexture){let y=E.backgroundBlurriness>0;P=e.get(P,y)}return P}function _(E){let P=!1,y=m(E);y===null?p(a,o):y&&y.isColor&&(p(y,1),P=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||P)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function S(E,P){let y=m(P);y&&(y.isCubeTexture||y.mapping===Rs)?(l===void 0&&(l=new Tt(new qi(1,1,1),new vt({name:"BackgroundCubeMaterial",uniforms:Mi(wn.backgroundCube.uniforms),vertexShader:wn.backgroundCube.vertexShader,fragmentShader:wn.backgroundCube.fragmentShader,side:Bt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(M,b,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=y,l.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(mp.makeRotationFromEuler(P.backgroundRotation)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Mh),l.material.toneMapped=Ge.getTransfer(y.colorSpace)!==Qe,(u!==y||f!==y.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=y,f=y.version,h=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new Tt(new hn(2,2),new vt({name:"BackgroundMaterial",uniforms:Mi(wn.background.uniforms),vertexShader:wn.background.vertexShader,fragmentShader:wn.background.fragmentShader,side:ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,c.material.toneMapped=Ge.getTransfer(y.colorSpace)!==Qe,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||f!==y.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=y,f=y.version,h=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null))}function p(E,P){E.getRGB(Fa,el(i)),t.buffers.color.setClear(Fa.r,Fa.g,Fa.b,P,r)}function d(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(E,P=1){a.set(E),o=P,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,p(a,o)},render:_,addToRenderList:S,dispose:d}}function _p(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,a=!1;function o(U,w,I,C,D){let z=!1,V=f(U,C,I,w);r!==V&&(r=V,l(r.object)),z=m(U,C,I,D),z&&_(U,C,I,D),D!==null&&e.update(D,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,y(U,w,I,C),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(D).buffer))}function c(){return i.createVertexArray()}function l(U){return i.bindVertexArray(U)}function u(U){return i.deleteVertexArray(U)}function f(U,w,I,C){let D=C.wireframe===!0,z=n[w.id];z===void 0&&(z={},n[w.id]=z);let V=U.isInstancedMesh===!0?U.id:0,X=z[V];X===void 0&&(X={},z[V]=X);let k=X[I.id];k===void 0&&(k={},X[I.id]=k);let W=k[D];return W===void 0&&(W=h(c()),k[D]=W),W}function h(U){let w=[],I=[],C=[];for(let D=0;D<t;D++)w[D]=0,I[D]=0,C[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:w,enabledAttributes:I,attributeDivisors:C,object:U,attributes:{},index:null}}function m(U,w,I,C){let D=r.attributes,z=w.attributes,V=0,X=I.getAttributes();for(let k in X)if(X[k].location>=0){let Q=D[k],ge=z[k];if(ge===void 0&&(k==="instanceMatrix"&&U.instanceMatrix&&(ge=U.instanceMatrix),k==="instanceColor"&&U.instanceColor&&(ge=U.instanceColor)),Q===void 0||Q.attribute!==ge||ge&&Q.data!==ge.data)return!0;V++}return r.attributesNum!==V||r.index!==C}function _(U,w,I,C){let D={},z=w.attributes,V=0,X=I.getAttributes();for(let k in X)if(X[k].location>=0){let Q=z[k];Q===void 0&&(k==="instanceMatrix"&&U.instanceMatrix&&(Q=U.instanceMatrix),k==="instanceColor"&&U.instanceColor&&(Q=U.instanceColor));let ge={};ge.attribute=Q,Q&&Q.data&&(ge.data=Q.data),D[k]=ge,V++}r.attributes=D,r.attributesNum=V,r.index=C}function S(){let U=r.newAttributes;for(let w=0,I=U.length;w<I;w++)U[w]=0}function p(U){d(U,0)}function d(U,w){let I=r.newAttributes,C=r.enabledAttributes,D=r.attributeDivisors;I[U]=1,C[U]===0&&(i.enableVertexAttribArray(U),C[U]=1),D[U]!==w&&(i.vertexAttribDivisor(U,w),D[U]=w)}function E(){let U=r.newAttributes,w=r.enabledAttributes;for(let I=0,C=w.length;I<C;I++)w[I]!==U[I]&&(i.disableVertexAttribArray(I),w[I]=0)}function P(U,w,I,C,D,z,V){V===!0?i.vertexAttribIPointer(U,w,I,D,z):i.vertexAttribPointer(U,w,I,C,D,z)}function y(U,w,I,C){S();let D=C.attributes,z=I.getAttributes(),V=w.defaultAttributeValues;for(let X in z){let k=z[X];if(k.location>=0){let W=D[X];if(W===void 0&&(X==="instanceMatrix"&&U.instanceMatrix&&(W=U.instanceMatrix),X==="instanceColor"&&U.instanceColor&&(W=U.instanceColor)),W!==void 0){let Q=W.normalized,ge=W.itemSize,ue=e.get(W);if(ue===void 0)continue;let He=ue.buffer,Ce=ue.type,Ne=ue.bytesPerElement,J=Ce===i.INT||Ce===i.UNSIGNED_INT||W.gpuType===Qr;if(W.isInterleavedBufferAttribute){let $=W.data,re=$.stride,de=W.offset;if($.isInstancedInterleavedBuffer){for(let se=0;se<k.locationSize;se++)d(k.location+se,$.meshPerAttribute);U.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let se=0;se<k.locationSize;se++)p(k.location+se);i.bindBuffer(i.ARRAY_BUFFER,He);for(let se=0;se<k.locationSize;se++)P(k.location+se,ge/k.locationSize,Ce,Q,re*Ne,(de+ge/k.locationSize*se)*Ne,J)}else{if(W.isInstancedBufferAttribute){for(let $=0;$<k.locationSize;$++)d(k.location+$,W.meshPerAttribute);U.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let $=0;$<k.locationSize;$++)p(k.location+$);i.bindBuffer(i.ARRAY_BUFFER,He);for(let $=0;$<k.locationSize;$++)P(k.location+$,ge/k.locationSize,Ce,Q,ge*Ne,ge/k.locationSize*$*Ne,J)}}else if(V!==void 0){let Q=V[X];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(k.location,Q);break;case 3:i.vertexAttrib3fv(k.location,Q);break;case 4:i.vertexAttrib4fv(k.location,Q);break;default:i.vertexAttrib1fv(k.location,Q)}}}}E()}function M(){T();for(let U in n){let w=n[U];for(let I in w){let C=w[I];for(let D in C){let z=C[D];for(let V in z)u(z[V].object),delete z[V];delete C[D]}}delete n[U]}}function b(U){if(n[U.id]===void 0)return;let w=n[U.id];for(let I in w){let C=w[I];for(let D in C){let z=C[D];for(let V in z)u(z[V].object),delete z[V];delete C[D]}}delete n[U.id]}function R(U){for(let w in n){let I=n[w];for(let C in I){let D=I[C];if(D[U.id]===void 0)continue;let z=D[U.id];for(let V in z)u(z[V].object),delete z[V];delete D[U.id]}}}function x(U){for(let w in n){let I=n[w],C=U.isInstancedMesh===!0?U.id:0,D=I[C];if(D!==void 0){for(let z in D){let V=D[z];for(let X in V)u(V[X].object),delete V[X];delete D[z]}delete I[C],Object.keys(I).length===0&&delete n[w]}}}function T(){L(),a=!0,r!==s&&(r=s,l(r.object))}function L(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:T,resetDefaultState:L,dispose:M,releaseStatesOfGeometry:b,releaseStatesOfObject:x,releaseStatesOfProgram:R,initAttributes:S,enableAttribute:p,disableUnusedAttributes:E}}function xp(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),t.update(l,n,u))}function o(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let h=0;for(let m=0;m<u;m++)h+=l[m];t.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function vp(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==jt&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let x=R===pn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==Jt&&R!==fn&&!x&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(Pe("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let f=t.logarithmicDepthBuffer===!0,h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&h===!1&&Pe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),E=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),P=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),M=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:m,maxVertexTextures:_,maxTextureSize:S,maxCubemapSize:p,maxAttributes:d,maxVertexUniforms:E,maxVaryings:P,maxFragmentUniforms:y,maxSamples:M,samples:b}}function yp(i){let e=this,t=null,n=0,s=!1,r=!1,a=new ln,o=new De,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let m=f.length!==0||h||n!==0||s;return s=h,n=f.length,m},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){t=u(f,h,0)},this.setState=function(f,h,m){let _=f.clippingPlanes,S=f.clipIntersection,p=f.clipShadows,d=i.get(f);if(!s||_===null||_.length===0||r&&!p)r?u(null):l();else{let E=r?0:n,P=E*4,y=d.clippingState||null;c.value=y,y=u(_,h,P,m);for(let M=0;M!==P;++M)y[M]=t[M];d.clippingState=y,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=E}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(f,h,m,_){let S=f!==null?f.length:0,p=null;if(S!==0){if(p=c.value,_!==!0||p===null){let d=m+S*4,E=h.matrixWorldInverse;o.getNormalMatrix(E),(p===null||p.length<d)&&(p=new Float32Array(d));for(let P=0,y=m;P!==S;++P,y+=4)a.copy(f[P]).applyMatrix4(E,o),a.normal.toArray(p,y),p[y+3]=a.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,p}}var Ki=4,Sp=6,Mp=20,bp=256,Bs=new Es,eh=new qe,cl=null,hl=0,ul=0,dl=!1,wp=new Y,bi=new Y,Ba=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=wp}=r;cl=this._renderer.getRenderTarget(),hl=this._renderer.getActiveCubeFace(),ul=this._renderer.getActiveMipmapLevel(),dl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ih(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(cl,hl,ul),this._renderer.xr.enabled=dl,e.scissorTest=!1,$i(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===si||e.mapping===Si?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),cl=this._renderer.getRenderTarget(),hl=this._renderer.getActiveCubeFace(),ul=this._renderer.getActiveMipmapLevel(),dl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:xt,minFilter:xt,generateMipmaps:!1,type:pn,format:jt,colorSpace:ds,depthBuffer:!1},s=th(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=th(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Tp(r)),this._blurMaterial=Ep(r,e,t),this._ggxMaterial=Ap(r,e,t)}return s}_compileMaterial(e){let t=new Tt(new Yt,e);this._renderer.compile(t,Bs)}_sceneToCubeUV(e,t,n,s,r){let c=new Dt(90,1,t,n),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,m=f.toneMapping;f.getClearColor(eh),f.toneMapping=un,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Tt(new qi,new Ss({name:"PMREM.Background",side:Bt,depthWrite:!1,depthTest:!1})));let S=this._backgroundBox,p=S.material,d=!1,E=e.background;E?E.isColor&&(p.color.copy(E),e.background=null,d=!0):(p.color.copy(eh),d=!0);for(let P=0;P<6;P++){let y=P%3;y===0?(c.up.set(0,l[P],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+u[P],r.y,r.z)):y===1?(c.up.set(0,0,l[P]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+u[P],r.z)):(c.up.set(0,l[P],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+u[P]));let M=this._cubeSize;$i(s,y*M,P>2?M:0,M,M),f.setRenderTarget(s),d&&f.render(S,c),f.render(e,c)}f.toneMapping=m,f.autoClear=h,e.background=E}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===si||e.mapping===Si;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ih()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=nh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;$i(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Bs)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let c=a.uniforms,l=n/(this._lodMeshes.length-1),u=t/(this._lodMeshes.length-1),f=Math.sqrt(l*l-u*u),h=l*1.25,m=f*h,{_lodMax:_}=this,S=this._sizeLods[n],p=3*S*(n>_-Ki?n-_+Ki:0),d=4*(this._cubeSize-S);c.envMap.value=e.texture,c.roughness.value=m,c.mipInt.value=_-t,$i(r,p,d,3*S,2*S),s.setRenderTarget(r),s.render(o,Bs),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=_-n,$i(e,p,d,3*S,2*S),s.setRenderTarget(e),s.render(o,Bs)}_blur(e,t,n,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(e,r,t,n,a),this._blurPass(r,e,n,n,a)}_blurPass(e,t,n,s,r){let a=this._renderer,o=this._blurMaterial,c=this._lodMeshes[s];c.material=o;let l=o.uniforms;l.envMap.value=e.texture,l.sigma.value=r,l.mipInt.value=this._lodMax-n;let u=this._sizeLods[s],f=3*u*(s>this._lodMax-Ki?s-this._lodMax+Ki:0),h=4*(this._cubeSize-u);$i(t,f,h,3*u,2*u),a.setRenderTarget(t),a.render(c,Bs)}};function Tp(i){let e=[],t=[],n=i,s=i-Ki+1+Sp;for(let r=0;r<s;r++){let a=Math.pow(2,n);e.push(a);let o=1/(a-2),c=-o,l=1+o,u=[c,c,l,c,l,l,c,c,l,l,c,l],f=6,h=6,m=3,_=new Float32Array(m*h*f),S=new Float32Array(m*h*f);for(let d=0;d<f;d++){let E=d%3*2/3-1,P=d>2?0:-1,y=[E,P,0,E+2/3,P,0,E+2/3,P+1,0,E,P,0,E+2/3,P+1,0,E,P+1,0];_.set(y,m*h*d);for(let M=0;M<h;M++){let b=u[M*2]*2-1,R=u[M*2+1]*2-1;d===0?bi.set(1,R,b):d===1?bi.set(-b,1,-R):d===2?bi.set(-b,R,1):d===3?bi.set(-1,R,-b):d===4?bi.set(-b,-1,R):bi.set(b,R,-1),bi.toArray(S,(d*h+M)*m)}}let p=new Yt;p.setAttribute("position",new Et(_,m)),p.setAttribute("outputDirection",new Et(S,m)),t.push(new Tt(p,null)),n>Ki&&n--}return{lodMeshes:t,sizeLods:e}}function th(i,e,t){let n=new Ut(i,e,t);return n.texture.mapping=Rs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function $i(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Ap(i,e,t){return new vt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:bp,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Va(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function Ep(i,e,t){return new vt({name:"SphericalGaussianBlur",defines:{SAMPLES:Mp,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Va(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function nh(){return new vt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Va(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function ih(){return new vt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Va(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function Va(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var za=class extends Ut{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ws(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new qi(5,5,5),r=new vt({name:"CubemapFromEquirect",uniforms:Mi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Bt,blending:Mn});r.uniforms.tEquirect.value=t;let a=new Tt(s,r),o=t.minFilter;return t.minFilter===ri&&(t.minFilter=xt),new qr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}};function Cp(i){let e=new WeakMap,t=new WeakMap,n=null;function s(h,m=!1){return h==null?null:m?a(h):r(h)}function r(h){if(h&&h.isTexture){let m=h.mapping;if(m===Jr||m===$r)if(e.has(h)){let _=e.get(h).texture;return o(_,h.mapping)}else{let _=h.image;if(_&&_.height>0){let S=new za(_.height);return S.fromEquirectangularTexture(i,h),e.set(h,S),h.addEventListener("dispose",l),o(S.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture){let m=h.mapping,_=m===Jr||m===$r,S=m===si||m===Si;if(_||S){let p=t.get(h),d=p!==void 0?p.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==d)return n===null&&(n=new Ba(i)),p=_?n.fromEquirectangular(h,p):n.fromCubemap(h,p),p.texture.pmremVersion=h.pmremVersion,t.set(h,p),p.texture;if(p!==void 0)return p.texture;{let E=h.image;return _&&E&&E.height>0||S&&E&&c(E)?(n===null&&(n=new Ba(i)),p=_?n.fromEquirectangular(h):n.fromCubemap(h),p.texture.pmremVersion=h.pmremVersion,t.set(h,p),h.addEventListener("dispose",u),p.texture):null}}}return h}function o(h,m){return m===Jr?h.mapping=si:m===$r&&(h.mapping=Si),h}function c(h){let m=0,_=6;for(let S=0;S<_;S++)h[S]!==void 0&&m++;return m===_}function l(h){let m=h.target;m.removeEventListener("dispose",l);let _=e.get(m);_!==void 0&&(e.delete(m),_.dispose())}function u(h){let m=h.target;m.removeEventListener("dispose",u);let _=t.get(m);_!==void 0&&(t.delete(m),_.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function Rp(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&_i("WebGLRenderer: "+n+" extension not supported."),s}}}function Ip(i,e,t,n){let s={},r=new WeakMap;function a(f){let h=f.target;h.index!==null&&e.remove(h.index);for(let _ in h.attributes)e.remove(h.attributes[_]);h.removeEventListener("dispose",a),delete s[h.id];let m=r.get(h);m&&(e.remove(m),r.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function o(f,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,t.memory.geometries++),h}function c(f){let h=f.attributes;for(let m in h)e.update(h[m],i.ARRAY_BUFFER)}function l(f){let h=[],m=f.index,_=f.attributes.position,S=0;if(_===void 0)return;if(m!==null){let E=m.array;S=m.version;for(let P=0,y=E.length;P<y;P+=3){let M=E[P+0],b=E[P+1],R=E[P+2];h.push(M,b,b,R,R,M)}}else{let E=_.array;S=_.version;for(let P=0,y=E.length/3-1;P<y;P+=3){let M=P+0,b=P+1,R=P+2;h.push(M,b,b,R,R,M)}}let p=new(_.count>=65535?vs:xs)(h,1);p.version=S;let d=r.get(f);d&&e.remove(d),r.set(f,p)}function u(f){let h=r.get(f);if(h){let m=f.index;m!==null&&h.version<m.version&&l(f)}else l(f);return r.get(f)}return{get:o,update:c,getWireframeAttribute:u}}function Pp(i,e,t){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,h){i.drawElements(n,h,r,f*a),t.update(h,n,1)}function l(f,h,m){m!==0&&(i.drawElementsInstanced(n,h,r,f*a,m),t.update(h,n,m))}function u(f,h,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,f,0,m);let S=0;for(let p=0;p<m;p++)S+=h[p];t.update(S,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Lp(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Le("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Dp(i,e,t){let n=new WeakMap,s=new ht;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0,h=n.get(o);if(h===void 0||h.count!==f){let T=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",T)};h!==void 0&&h.texture.dispose();let m=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,S=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],E=o.morphAttributes.color||[],P=0;m===!0&&(P=1),_===!0&&(P=2),S===!0&&(P=3);let y=o.attributes.position.count*P,M=1;y>e.maxTextureSize&&(M=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let b=new Float32Array(y*M*4*f),R=new gs(b,y,M,f);R.type=fn,R.needsUpdate=!0;let x=P*4;for(let L=0;L<f;L++){let U=p[L],w=d[L],I=E[L],C=y*M*4*L;for(let D=0;D<U.count;D++){let z=D*x;m===!0&&(s.fromBufferAttribute(U,D),b[C+z+0]=s.x,b[C+z+1]=s.y,b[C+z+2]=s.z,b[C+z+3]=0),_===!0&&(s.fromBufferAttribute(w,D),b[C+z+4]=s.x,b[C+z+5]=s.y,b[C+z+6]=s.z,b[C+z+7]=0),S===!0&&(s.fromBufferAttribute(I,D),b[C+z+8]=s.x,b[C+z+9]=s.y,b[C+z+10]=s.z,b[C+z+11]=I.itemSize===4?s.w:1)}}h={count:f,texture:R,size:new Xe(y,M)},n.set(o,h),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let m=0;for(let S=0;S<l.length;S++)m+=l[S];let _=o.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function Np(i,e,t,n,s){let r=new WeakMap;function a(l){let u=s.render.frame,f=l.geometry,h=e.get(l,f);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let m=l.skeleton;r.get(m)!==u&&(m.update(),r.set(m,u))}return h}function o(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}var Up={[Uo]:"LINEAR_TONE_MAPPING",[Fo]:"REINHARD_TONE_MAPPING",[Oo]:"CINEON_TONE_MAPPING",[Bo]:"ACES_FILMIC_TONE_MAPPING",[ko]:"AGX_TONE_MAPPING",[Vo]:"NEUTRAL_TONE_MAPPING",[zo]:"CUSTOM_TONE_MAPPING"};function Fp(i,e,t,n,s,r){let a=new Ut(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=new Yt;l.setAttribute("position",new Qt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new Qt([0,2,0,0,2,0],2));let u=new Dr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Tt(l,u),h=new Es(-1,1,1,-1,0,1),m=null,_=null,S=!1,p,d=null,E=[],P=!1;this.setSize=function(y,M){a.setSize(y,M),o!==null&&o.setSize(y,M),c!==null&&c.setSize(y,M);for(let b=0;b<E.length;b++){let R=E[b];R.setSize&&R.setSize(y,M)}},this.setEffects=function(y){E=y,P=E.length>0&&E[0].isRenderPass===!0;let M=a.width,b=a.height;E.length>0&&o===null&&(o=new Ut(M,b,{type:pn,depthBuffer:!1,stencilBuffer:!1}),c=new Ut(M,b,{type:pn,depthBuffer:!1,stencilBuffer:!1}));for(let R=0;R<E.length;R++){let x=E[R];x.setSize&&x.setSize(M,b)}},this.begin=function(y,M){if(S||y.toneMapping===un&&E.length===0)return!1;if(d=M,M!==null){let b=M.width,R=M.height;(a.width!==b||a.height!==R)&&this.setSize(b,R)}return P===!1&&y.setRenderTarget(a),p=y.toneMapping,y.toneMapping=un,!0},this.hasRenderPass=function(){return P},this.end=function(y,M){y.toneMapping=p,S=!0;let b=a,R=o;for(let x=0;x<E.length;x++){let T=E[x];T.enabled!==!1&&(T.render(y,R,b,M),T.needsSwap!==!1&&(b=R,R=R===o?c:o))}if(m!==y.outputColorSpace||_!==y.toneMapping){m=y.outputColorSpace,_=y.toneMapping,u.defines={},Ge.getTransfer(m)===Qe&&(u.defines.SRGB_TRANSFER="");let x=Up[_];x&&(u.defines[x]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=b.texture,y.setRenderTarget(d),y.render(f,h),d=null,S=!1},this.isCompositing=function(){return S},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var bh=new Nt,ml=new Qn(1,1),wh=new gs,Th=new Rr,Ah=new ws,sh=[],rh=[],ah=new Float32Array(16),oh=new Float32Array(9),lh=new Float32Array(4);function ji(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=sh[s];if(r===void 0&&(r=new Float32Array(s),sh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function yt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function St(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ga(i,e){let t=rh[e];t===void 0&&(t=new Int32Array(e),rh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Op(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Bp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2fv(this.addr,e),St(t,e)}}function zp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yt(t,e))return;i.uniform3fv(this.addr,e),St(t,e)}}function kp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4fv(this.addr,e),St(t,e)}}function Vp(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),St(t,e)}else{if(yt(t,n))return;lh.set(n),i.uniformMatrix2fv(this.addr,!1,lh),St(t,n)}}function Gp(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),St(t,e)}else{if(yt(t,n))return;oh.set(n),i.uniformMatrix3fv(this.addr,!1,oh),St(t,n)}}function Hp(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),St(t,e)}else{if(yt(t,n))return;ah.set(n),i.uniformMatrix4fv(this.addr,!1,ah),St(t,n)}}function Wp(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Xp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2iv(this.addr,e),St(t,e)}}function qp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3iv(this.addr,e),St(t,e)}}function Yp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4iv(this.addr,e),St(t,e)}}function Zp(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Jp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2uiv(this.addr,e),St(t,e)}}function $p(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3uiv(this.addr,e),St(t,e)}}function Kp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4uiv(this.addr,e),St(t,e)}}function Qp(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ml.compareFunction=t.isReversedDepthBuffer()?Ua:Na,r=ml):r=bh,t.setTexture2D(e||r,s)}function jp(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Th,s)}function em(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Ah,s)}function tm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||wh,s)}function nm(i){switch(i){case 5126:return Op;case 35664:return Bp;case 35665:return zp;case 35666:return kp;case 35674:return Vp;case 35675:return Gp;case 35676:return Hp;case 5124:case 35670:return Wp;case 35667:case 35671:return Xp;case 35668:case 35672:return qp;case 35669:case 35673:return Yp;case 5125:return Zp;case 36294:return Jp;case 36295:return $p;case 36296:return Kp;case 35678:case 36198:case 36298:case 36306:case 35682:return Qp;case 35679:case 36299:case 36307:return jp;case 35680:case 36300:case 36308:case 36293:return em;case 36289:case 36303:case 36311:case 36292:return tm}}function im(i,e){i.uniform1fv(this.addr,e)}function sm(i,e){let t=ji(e,this.size,2);i.uniform2fv(this.addr,t)}function rm(i,e){let t=ji(e,this.size,3);i.uniform3fv(this.addr,t)}function am(i,e){let t=ji(e,this.size,4);i.uniform4fv(this.addr,t)}function om(i,e){let t=ji(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function lm(i,e){let t=ji(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function cm(i,e){let t=ji(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function hm(i,e){i.uniform1iv(this.addr,e)}function um(i,e){i.uniform2iv(this.addr,e)}function dm(i,e){i.uniform3iv(this.addr,e)}function fm(i,e){i.uniform4iv(this.addr,e)}function pm(i,e){i.uniform1uiv(this.addr,e)}function mm(i,e){i.uniform2uiv(this.addr,e)}function gm(i,e){i.uniform3uiv(this.addr,e)}function _m(i,e){i.uniform4uiv(this.addr,e)}function xm(i,e,t){let n=this.cache,s=e.length,r=Ga(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=ml:a=bh;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function vm(i,e,t){let n=this.cache,s=e.length,r=Ga(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Th,r[a])}function ym(i,e,t){let n=this.cache,s=e.length,r=Ga(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Ah,r[a])}function Sm(i,e,t){let n=this.cache,s=e.length,r=Ga(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),St(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||wh,r[a])}function Mm(i){switch(i){case 5126:return im;case 35664:return sm;case 35665:return rm;case 35666:return am;case 35674:return om;case 35675:return lm;case 35676:return cm;case 5124:case 35670:return hm;case 35667:case 35671:return um;case 35668:case 35672:return dm;case 35669:case 35673:return fm;case 5125:return pm;case 36294:return mm;case 36295:return gm;case 36296:return _m;case 35678:case 36198:case 36298:case 36306:case 35682:return xm;case 35679:case 36299:case 36307:return vm;case 35680:case 36300:case 36308:case 36293:return ym;case 36289:case 36303:case 36311:case 36292:return Sm}}var gl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=nm(t.type)}},_l=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Mm(t.type)}},xl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},fl=/(\w+)(\])?(\[|\.)?/g;function ch(i,e){i.seq.push(e),i.map[e.id]=e}function bm(i,e,t){let n=i.name,s=n.length;for(fl.lastIndex=0;;){let r=fl.exec(n),a=fl.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){ch(t,l===void 0?new gl(o,i,e):new _l(o,i,e));break}else{let f=t.map[o];f===void 0&&(f=new xl(o),ch(t,f)),t=f}}}var Qi=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);bm(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function hh(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var wm=37297,Tm=0;function Am(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var uh=new De;function Em(i){Ge._getMatrix(uh,Ge.workingColorSpace,i);let e=`mat3( ${uh.elements.map(t=>t.toFixed(4))} )`;switch(Ge.getTransfer(i)){case fs:return[e,"LinearTransferOETF"];case Qe:return[e,"sRGBTransferOETF"];default:return Pe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function dh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Am(i.getShaderSource(e),o)}else return r}function Cm(i,e){let t=Em(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var Rm={[Uo]:"Linear",[Fo]:"Reinhard",[Oo]:"Cineon",[Bo]:"ACESFilmic",[ko]:"AgX",[Vo]:"Neutral",[zo]:"Custom"};function Im(i,e){let t=Rm[e];return t===void 0?(Pe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Oa=new Y;function Pm(){Ge.getLuminanceCoefficients(Oa);let i=Oa.x.toFixed(4),e=Oa.y.toFixed(4),t=Oa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Lm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ks).join(`
`)}function Dm(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Nm(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ks(i){return i!==""}function fh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ph(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Um=/^[ \t]*#include +<([\w\d./]+)>/gm;function vl(i){return i.replace(Um,Om)}var Fm=new Map;function Om(i,e){let t=Be[e];if(t===void 0){let n=Fm.get(e);if(n!==void 0)t=Be[n],Pe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return vl(t)}var Bm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mh(i){return i.replace(Bm,zm)}function zm(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function gh(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var km={[Cs]:"SHADOWMAP_TYPE_PCF",[Yi]:"SHADOWMAP_TYPE_VSM"};function Vm(i){return km[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Gm={[si]:"ENVMAP_TYPE_CUBE",[Si]:"ENVMAP_TYPE_CUBE",[Rs]:"ENVMAP_TYPE_CUBE_UV"};function Hm(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":Gm[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var Wm={[Si]:"ENVMAP_MODE_REFRACTION"};function Xm(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Wm[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var qm={[No]:"ENVMAP_BLENDING_MULTIPLY",[Dc]:"ENVMAP_BLENDING_MIX",[Nc]:"ENVMAP_BLENDING_ADD"};function Ym(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":qm[i.combine]||"ENVMAP_BLENDING_NONE"}function Zm(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Jm(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Vm(t),l=Hm(t),u=Xm(t),f=Ym(t),h=Zm(t),m=Lm(t),_=Dm(r),S=s.createProgram(),p,d,E=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(ks).join(`
`),p.length>0&&(p+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(ks).join(`
`),d.length>0&&(d+=`
`)):(p=[gh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ks).join(`
`),d=[gh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==un?"#define TONE_MAPPING":"",t.toneMapping!==un?Be.tonemapping_pars_fragment:"",t.toneMapping!==un?Im("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Be.colorspace_pars_fragment,Cm("linearToOutputTexel",t.outputColorSpace),Pm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ks).join(`
`)),a=vl(a),a=fh(a,t),a=ph(a,t),o=vl(o),o=fh(o,t),o=ph(o,t),a=mh(a),o=mh(o),t.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,d=["#define varying in",t.glslVersion===Qo?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Qo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let P=E+p+a,y=E+d+o,M=hh(s,s.VERTEX_SHADER,P),b=hh(s,s.FRAGMENT_SHADER,y);s.attachShader(S,M),s.attachShader(S,b),t.index0AttributeName!==void 0?s.bindAttribLocation(S,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(S,0,"position"),s.linkProgram(S);function R(U){if(i.debug.checkShaderErrors){let w=s.getProgramInfoLog(S)||"",I=s.getShaderInfoLog(M)||"",C=s.getShaderInfoLog(b)||"",D=w.trim(),z=I.trim(),V=C.trim(),X=!0,k=!0;if(s.getProgramParameter(S,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,S,M,b);else{let W=dh(s,M,"vertex"),Q=dh(s,b,"fragment");Le("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(S,s.VALIDATE_STATUS)+`

Material Name: `+U.name+`
Material Type: `+U.type+`

Program Info Log: `+D+`
`+W+`
`+Q)}else D!==""?Pe("WebGLProgram: Program Info Log:",D):(z===""||V==="")&&(k=!1);k&&(U.diagnostics={runnable:X,programLog:D,vertexShader:{log:z,prefix:p},fragmentShader:{log:V,prefix:d}})}s.deleteShader(M),s.deleteShader(b),x=new Qi(s,S),T=Nm(s,S)}let x;this.getUniforms=function(){return x===void 0&&R(this),x};let T;this.getAttributes=function(){return T===void 0&&R(this),T};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(S,wm)),L},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(S),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Tm++,this.cacheKey=e,this.usedTimes=1,this.program=S,this.vertexShader=M,this.fragmentShader=b,this}var $m=0,yl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Sl(e),t.set(e,n)),n}},Sl=class{constructor(e){this.id=$m++,this.code=e,this.usedTimes=0}};function Km(i){return i===oi||i===Us||i===Fs}function Qm(i,e,t,n,s,r){let a=new _s,o=new yl,c=new Set,l=[],u=new Map,f=n.logarithmicDepthBuffer,h=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(x){return c.add(x),x===0?"uv":`uv${x}`}function S(x,T,L,U,w,I){let C=U.fog,D=w.geometry,z=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?U.environment:null,V=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,X=e.get(x.envMap||z,V),k=X&&X.mapping===Rs?X.image.height:null,W=m[x.type];x.precision!==null&&(h=n.getMaxPrecision(x.precision),h!==x.precision&&Pe("WebGLProgram.getParameters:",x.precision,"not supported, using",h,"instead."));let Q=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,ge=Q!==void 0?Q.length:0,ue=0;D.morphAttributes.position!==void 0&&(ue=1),D.morphAttributes.normal!==void 0&&(ue=2),D.morphAttributes.color!==void 0&&(ue=3);let He,Ce,Ne,J;if(W){let st=wn[W];He=st.vertexShader,Ce=st.fragmentShader}else{He=x.vertexShader,Ce=x.fragmentShader;let st=o.getVertexShaderStage(x),$e=o.getFragmentShaderStage(x);o.update(x,st,$e),Ne=st.id,J=$e.id}let $=i.getRenderTarget(),re=i.state.buffers.depth.getReversed(),de=w.isInstancedMesh===!0,se=w.isBatchedMesh===!0,Fe=!!x.map,dt=!!x.matcap,ze=!!X,Je=!!x.aoMap,it=!!x.lightMap,Ve=!!x.bumpMap&&x.wireframe===!1,lt=!!x.normalMap,Mt=!!x.displacementMap,zt=!!x.emissiveMap,ct=!!x.metalnessMap,mt=!!x.roughnessMap,O=x.anisotropy>0,Rt=x.clearcoat>0,et=x.dispersion>0,A=x.retroreflectivity>0,g=x.iridescence>0,B=x.sheen>0,q=x.transmission>0,K=O&&!!x.anisotropyMap,ie=Rt&&!!x.clearcoatMap,ae=Rt&&!!x.clearcoatNormalMap,j=Rt&&!!x.clearcoatRoughnessMap,te=g&&!!x.iridescenceMap,oe=g&&!!x.iridescenceThicknessMap,Te=B&&!!x.sheenColorMap,fe=B&&!!x.sheenRoughnessMap,le=!!x.specularMap,Ae=!!x.specularColorMap,Ie=!!x.specularIntensityMap,Ue=q&&!!x.transmissionMap,F=q&&!!x.thicknessMap,ce=!!x.gradientMap,ee=!!x.alphaMap,he=x.alphaTest>0,xe=!!x.alphaHash,ne=!!x.extensions,Ee=un;x.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(Ee=i.toneMapping);let be={shaderID:W,shaderType:x.type,shaderName:x.name,vertexShader:He,fragmentShader:Ce,defines:x.defines,customVertexShaderID:Ne,customFragmentShaderID:J,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:h,batching:se,batchingColor:se&&w._colorsTexture!==null,instancing:de,instancingColor:de&&w.instanceColor!==null,instancingMorph:de&&w.morphTexture!==null,outputColorSpace:$===null?i.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Ge.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Fe,matcap:dt,envMap:ze,envMapMode:ze&&X.mapping,envMapCubeUVHeight:k,aoMap:Je,lightMap:it,bumpMap:Ve,normalMap:lt,displacementMap:Mt,emissiveMap:zt,normalMapObjectSpace:lt&&x.normalMapType===Oc,normalMapTangentSpace:lt&&x.normalMapType===$o,packedNormalMap:lt&&x.normalMapType===$o&&Km(x.normalMap.format),metalnessMap:ct,roughnessMap:mt,anisotropy:O,anisotropyMap:K,clearcoat:Rt,clearcoatMap:ie,clearcoatNormalMap:ae,clearcoatRoughnessMap:j,dispersion:et,retroreflection:A,iridescence:g,iridescenceMap:te,iridescenceThicknessMap:oe,sheen:B,sheenColorMap:Te,sheenRoughnessMap:fe,specularMap:le,specularColorMap:Ae,specularIntensityMap:Ie,transmission:q,transmissionMap:Ue,thicknessMap:F,gradientMap:ce,opaque:x.transparent===!1&&x.blending===ii&&x.alphaToCoverage===!1,alphaMap:ee,alphaTest:he,alphaHash:xe,combine:x.combine,mapUv:Fe&&_(x.map.channel),aoMapUv:Je&&_(x.aoMap.channel),lightMapUv:it&&_(x.lightMap.channel),bumpMapUv:Ve&&_(x.bumpMap.channel),normalMapUv:lt&&_(x.normalMap.channel),displacementMapUv:Mt&&_(x.displacementMap.channel),emissiveMapUv:zt&&_(x.emissiveMap.channel),metalnessMapUv:ct&&_(x.metalnessMap.channel),roughnessMapUv:mt&&_(x.roughnessMap.channel),anisotropyMapUv:K&&_(x.anisotropyMap.channel),clearcoatMapUv:ie&&_(x.clearcoatMap.channel),clearcoatNormalMapUv:ae&&_(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&_(x.clearcoatRoughnessMap.channel),iridescenceMapUv:te&&_(x.iridescenceMap.channel),iridescenceThicknessMapUv:oe&&_(x.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&_(x.sheenColorMap.channel),sheenRoughnessMapUv:fe&&_(x.sheenRoughnessMap.channel),specularMapUv:le&&_(x.specularMap.channel),specularColorMapUv:Ae&&_(x.specularColorMap.channel),specularIntensityMapUv:Ie&&_(x.specularIntensityMap.channel),transmissionMapUv:Ue&&_(x.transmissionMap.channel),thicknessMapUv:F&&_(x.thicknessMap.channel),alphaMapUv:ee&&_(x.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(lt||O),vertexNormals:!!D.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:w.isPoints===!0&&!!D.attributes.uv&&(Fe||ee),fog:!!C,useFog:x.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||D.attributes.normal===void 0&&lt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:re,skinning:w.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:ue,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:I.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ee,decodeVideoTexture:Fe&&x.map.isVideoTexture===!0&&Ge.getTransfer(x.map.colorSpace)===Qe,decodeVideoTextureEmissive:zt&&x.emissiveMap.isVideoTexture===!0&&Ge.getTransfer(x.emissiveMap.colorSpace)===Qe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Vt,flipSided:x.side===Bt,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:ne&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ne&&x.extensions.multiDraw===!0||se)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return be.vertexUv1s=c.has(1),be.vertexUv2s=c.has(2),be.vertexUv3s=c.has(3),c.clear(),be}function p(x){let T=[];if(x.shaderID?T.push(x.shaderID):(T.push(x.customVertexShaderID),T.push(x.customFragmentShaderID)),x.defines!==void 0)for(let L in x.defines)T.push(L),T.push(x.defines[L]);return x.isRawShaderMaterial===!1&&(d(T,x),E(T,x),T.push(i.outputColorSpace)),T.push(x.customProgramCacheKey),T.join()}function d(x,T){x.push(T.precision),x.push(T.outputColorSpace),x.push(T.envMapMode),x.push(T.envMapCubeUVHeight),x.push(T.mapUv),x.push(T.alphaMapUv),x.push(T.lightMapUv),x.push(T.aoMapUv),x.push(T.bumpMapUv),x.push(T.normalMapUv),x.push(T.displacementMapUv),x.push(T.emissiveMapUv),x.push(T.metalnessMapUv),x.push(T.roughnessMapUv),x.push(T.anisotropyMapUv),x.push(T.clearcoatMapUv),x.push(T.clearcoatNormalMapUv),x.push(T.clearcoatRoughnessMapUv),x.push(T.iridescenceMapUv),x.push(T.iridescenceThicknessMapUv),x.push(T.sheenColorMapUv),x.push(T.sheenRoughnessMapUv),x.push(T.specularMapUv),x.push(T.specularColorMapUv),x.push(T.specularIntensityMapUv),x.push(T.transmissionMapUv),x.push(T.thicknessMapUv),x.push(T.combine),x.push(T.fogExp2),x.push(T.sizeAttenuation),x.push(T.morphTargetsCount),x.push(T.morphAttributeCount),x.push(T.numSunLights),x.push(T.numDirLights),x.push(T.numPointLights),x.push(T.numSpotLights),x.push(T.numSpotLightMaps),x.push(T.numHemiLights),x.push(T.numRectAreaLights),x.push(T.numSunLightShadows),x.push(T.numDirLightShadows),x.push(T.numPointLightShadows),x.push(T.numSpotLightShadows),x.push(T.numSpotLightShadowsWithMaps),x.push(T.numLightProbes),x.push(T.shadowMapType),x.push(T.toneMapping),x.push(T.numClippingPlanes),x.push(T.numClipIntersection),x.push(T.depthPacking)}function E(x,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function P(x){let T=m[x.type],L;if(T){let U=wn[T];L=Kc.clone(U.uniforms)}else L=x.uniforms;return L}function y(x,T){let L=u.get(T);return L!==void 0?++L.usedTimes:(L=new Jm(i,T,x,s),l.push(L),u.set(T,L)),L}function M(x){if(--x.usedTimes===0){let T=l.indexOf(x);l[T]=l[l.length-1],l.pop(),u.delete(x.cacheKey),x.destroy()}}function b(x){o.remove(x)}function R(){o.dispose()}return{getParameters:S,getProgramCacheKey:p,getUniforms:P,acquireProgram:y,releaseProgram:M,releaseShaderCache:b,programs:l,dispose:R}}function jm(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function eg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function _h(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xh(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h){let m=0;return h.isInstancedMesh&&(m+=2),h.isSkinnedMesh&&(m+=1),m}function o(h,m,_,S,p,d){let E=i[e];return E===void 0?(E={id:h.id,object:h,geometry:m,material:_,materialVariant:a(h),groupOrder:S,renderOrder:h.renderOrder,z:p,group:d},i[e]=E):(E.id=h.id,E.object=h,E.geometry=m,E.material=_,E.materialVariant=a(h),E.groupOrder=S,E.renderOrder=h.renderOrder,E.z=p,E.group=d),e++,E}function c(h,m,_,S,p,d,E){E.reversedDepth===!0&&(p=-p);let P=o(h,m,_,S,p,d);_.transmission>0?n.push(P):_.transparent===!0?s.push(P):t.push(P)}function l(h,m,_,S,p,d){let E=o(h,m,_,S,p,d);_.transmission>0?n.unshift(E):_.transparent===!0?s.unshift(E):t.unshift(E)}function u(h,m){t.length>1&&t.sort(h||eg),n.length>1&&n.sort(m||_h),s.length>1&&s.sort(m||_h)}function f(){for(let h=e,m=i.length;h<m;h++){let _=i[h];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:f,sort:u}}function tg(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new xh,i.set(n,[a])):s>=r.length?(a=new xh,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function ng(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new Y,color:new qe};break;case"SpotLight":t={position:new Y,direction:new Y,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Y,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Y,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new Y,halfWidth:new Y,halfHeight:new Y};break}return i[e.id]=t,t}}}function ig(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var sg=0;function rg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function ag(i){let e=new ng,t=ig(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new Y);let s=new Y,r=new ut,a=new ut;function o(l){let u=0,f=0,h=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let m=0,_=0,S=0,p=0,d=0,E=0,P=0,y=0,M=0,b=0,R=0,x=0,T=0,L=0;l.sort(rg);for(let w=0,I=l.length;w<I;w++){let C=l[w],D=C.color,z=C.intensity,V=C.distance,X=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===oi?X=C.shadow.map.texture:X=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)u+=D.r*z,f+=D.g*z,h+=D.b*z;else if(C.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(C.sh.coefficients[k],z);L++}else if(C.isSunLight){let k=e.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let W=C.shadow,Q=t.get(C);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[_]=Q,n.sunShadowMap[_]=X;let ge=W.getViewportCount();for(let ue=0;ue<ge;ue++)n.sunShadowMatrix[S+ue]=W.getMatrix(ue),n.sunShadowCascade[S+ue]=W._cascadeData[ue];S+=ge,_++}n.sun[m]=k,m++}else if(C.isDirectionalLight){let k=e.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let W=C.shadow,Q=t.get(C);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,n.directionalShadow[p]=Q,n.directionalShadowMap[p]=X,n.directionalShadowMatrix[p]=C.shadow.matrix,M++}n.directional[p]=k,p++}else if(C.isSpotLight){let k=e.get(C);k.position.setFromMatrixPosition(C.matrixWorld),k.color.copy(D).multiplyScalar(z),k.distance=V,k.coneCos=Math.cos(C.angle),k.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),k.decay=C.decay,n.spot[E]=k;let W=C.shadow;if(C.map&&(n.spotLightMap[x]=C.map,x++,W.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[E]=W.matrix,C.castShadow){let Q=t.get(C);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,n.spotShadow[E]=Q,n.spotShadowMap[E]=X,R++}E++}else if(C.isRectAreaLight){let k=e.get(C);k.color.copy(D).multiplyScalar(z),k.halfWidth.set(C.width*.5,0,0),k.halfHeight.set(0,C.height*.5,0),n.rectArea[P]=k,P++}else if(C.isPointLight){let k=e.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity),k.distance=C.distance,k.decay=C.decay,C.castShadow){let W=C.shadow,Q=t.get(C);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,Q.shadowCameraNear=W.camera.near,Q.shadowCameraFar=W.camera.far,n.pointShadow[d]=Q,n.pointShadowMap[d]=X,n.pointShadowMatrix[d]=C.shadow.matrix,b++}n.point[d]=k,d++}else if(C.isHemisphereLight){let k=e.get(C);k.skyColor.copy(C.color).multiplyScalar(z),k.groundColor.copy(C.groundColor).multiplyScalar(z),n.hemi[y]=k,y++}}P>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=pe.LTC_FLOAT_1,n.rectAreaLTC2=pe.LTC_FLOAT_2):(n.rectAreaLTC1=pe.LTC_HALF_1,n.rectAreaLTC2=pe.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=h;let U=n.hash;(U.sunLength!==m||U.directionalLength!==p||U.pointLength!==d||U.spotLength!==E||U.rectAreaLength!==P||U.hemiLength!==y||U.numSunShadows!==_||U.numDirectionalShadows!==M||U.numPointShadows!==b||U.numSpotShadows!==R||U.numSpotMaps!==x||U.numLightProbes!==L)&&(n.sun.length=m,n.directional.length=p,n.spot.length=E,n.rectArea.length=P,n.point.length=d,n.hemi.length=y,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.directionalShadowMatrix.length=M,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=R,n.spotShadowMap.length=R,n.spotLightMatrix.length=R+x-T,n.spotLightMap.length=x,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=L,U.sunLength=m,U.directionalLength=p,U.pointLength=d,U.spotLength=E,U.rectAreaLength=P,U.hemiLength=y,U.numSunShadows=_,U.numDirectionalShadows=M,U.numPointShadows=b,U.numSpotShadows=R,U.numSpotMaps=x,U.numLightProbes=L,n.version=sg++)}function c(l,u){let f=0,h=0,m=0,_=0,S=0,p=0,d=u.matrixWorldInverse;for(let E=0,P=l.length;E<P;E++){let y=l[E];if(y.isSunLight){let M=n.sun[f];M.direction.setFromMatrixPosition(y.matrixWorld),M.direction.transformDirection(d),f++}else if(y.isDirectionalLight){let M=n.directional[h];M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(d),h++}else if(y.isSpotLight){let M=n.spot[_];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(d),M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(d),_++}else if(y.isRectAreaLight){let M=n.rectArea[S];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(d),a.identity(),r.copy(y.matrixWorld),r.premultiply(d),a.extractRotation(r),M.halfWidth.set(y.width*.5,0,0),M.halfHeight.set(0,y.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),S++}else if(y.isPointLight){let M=n.point[m];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(d),m++}else if(y.isHemisphereLight){let M=n.hemi[p];M.direction.setFromMatrixPosition(y.matrixWorld),M.direction.transformDirection(d),p++}}}return{setup:o,setupView:c,state:n}}function vh(i){let e=new ag(i),t=[],n=[],s=[];function r(h){f.camera=h,t.length=0,n.length=0,s.length=0}function a(h){t.push(h)}function o(h){n.push(h)}function c(h){s.push(h)}function l(){e.setup(t)}function u(h){e.setupView(t,h)}let f={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:l,setupLightsView:u,pushLight:a,pushShadow:o,pushLightProbeGrid:c}}function og(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new vh(i),e.set(s,[o])):r>=a.length?(o=new vh(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var lg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hg=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],ug=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],yh=new ut,zs=new Y,pl=new Y;function dg(i,e,t){let n=new Ms,s=new Xe,r=new Xe,a=new ht,o=new Nr,c=new Ur,l={},u=t.maxTextureSize,f={[ni]:Bt,[Bt]:ni,[Vt]:Vt},h=new vt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xe},radius:{value:4}},vertexShader:lg,fragmentShader:cg}),m=h.clone();m.defines.HORIZONTAL_PASS=1;let _=new Yt;_.setAttribute("position",new Et(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new Tt(_,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Cs;let d=this.type;this.render=function(b,R,x){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;this.type===pc&&(Pe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Cs);let T=i.getRenderTarget(),L=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),w=i.state;w.setBlending(Mn),w.buffers.depth.getReversed()===!0?w.buffers.color.setClear(0,0,0,0):w.buffers.color.setClear(1,1,1,1),w.buffers.depth.setTest(!0),w.setScissorTest(!1);let I=d!==this.type;I&&R.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(D=>D.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,D=b.length;C<D;C++){let z=b[C],V=z.shadow;if(V===void 0){Pe("WebGLShadowMap:",z,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let X=V.getFrameExtents();s.multiply(X),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/X.x),s.x=r.x*X.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/X.y),s.y=r.y*X.y,V.mapSize.y=r.y));let k=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=k,V.map===null||I===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Yi){if(z.isPointLight){Pe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Ut(s.x,s.y,{format:oi,type:pn,minFilter:xt,magFilter:xt,generateMipmaps:!1}),V.map.texture.name=z.name+".shadowMap",V.map.depthTexture=new Qn(s.x,s.y,fn),V.map.depthTexture.name=z.name+".shadowMapDepth",V.map.depthTexture.format=vn,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=wt,V.map.depthTexture.magFilter=wt}else z.isPointLight?(V.map=new za(s.x),V.map.depthTexture=new Lr(s.x,dn)):(V.map=new Ut(s.x,s.y),V.map.depthTexture=new Qn(s.x,s.y,dn)),V.map.depthTexture.name=z.name+".shadowMap",V.map.depthTexture.format=vn,this.type===Cs?(V.map.depthTexture.compareFunction=k?Ua:Na,V.map.depthTexture.minFilter=xt,V.map.depthTexture.magFilter=xt):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=wt,V.map.depthTexture.magFilter=wt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let W=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();z.isPointLight!==!0&&V.updateMatrices(z,x);for(let Q=0;Q<W;Q++){let ge=V.getCamera(Q);if(z.isPointLight){let ue=V.camera,He=V.matrix,Ce=z.distance||ue.far;Ce!==ue.far&&(ue.far=Ce,ue.updateProjectionMatrix()),zs.setFromMatrixPosition(z.matrixWorld),ue.position.copy(zs),pl.copy(ue.position),pl.add(hg[Q]),ue.up.copy(ug[Q]),ue.lookAt(pl),ue.updateMatrixWorld(),He.makeTranslation(-zs.x,-zs.y,-zs.z),yh.multiplyMatrices(ue.projectionMatrix,ue.matrixWorldInverse),V._frustum.setFromProjectionMatrix(yh,ue.coordinateSystem,ue.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,Q),i.clear();else{Q===0&&(i.setRenderTarget(V.map),i.clear());let ue=V.getViewport(Q);a.set(r.x*ue.x,r.y*ue.y,r.x*ue.z,r.y*ue.w),w.viewport(a)}n=V.getFrustum(Q),y(R,x,ge,z,this.type)}V.isPointLightShadow!==!0&&this.type===Yi&&E(V,x),V.needsUpdate=!1}d=this.type,p.needsUpdate=!1,i.setRenderTarget(T,L,U)};function E(b,R){let x=e.update(S);h.defines.VSM_SAMPLES!==b.blurSamples&&(h.defines.VSM_SAMPLES=b.blurSamples,m.defines.VSM_SAMPLES=b.blurSamples,h.needsUpdate=!0,m.needsUpdate=!0),b.mapPass===null?b.mapPass=new Ut(s.x,s.y,{format:oi,type:pn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),h.uniforms.shadow_pass.value=b.map.depthTexture,h.uniforms.resolution.value.set(b.map.width,b.map.height),h.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(R,null,x,h,S,null),m.uniforms.shadow_pass.value=b.mapPass.texture,m.uniforms.resolution.value.set(b.map.width,b.map.height),m.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(R,null,x,m,S,null)}function P(b,R,x,T){let L=null,U=x.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(U!==void 0)L=U;else if(L=x.isPointLight===!0?c:o,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let w=L.uuid,I=R.uuid,C=l[w];C===void 0&&(C={},l[w]=C);let D=C[I];D===void 0&&(D=L.clone(),C[I]=D,R.addEventListener("dispose",M)),L=D}if(L.visible=R.visible,L.wireframe=R.wireframe,T===Yi?L.side=R.shadowSide!==null?R.shadowSide:R.side:L.side=R.shadowSide!==null?R.shadowSide:f[R.side],L.alphaMap=R.alphaMap,L.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,L.map=R.map,L.clipShadows=R.clipShadows,L.clippingPlanes=R.clippingPlanes,L.clipIntersection=R.clipIntersection,L.displacementMap=R.displacementMap,L.displacementScale=R.displacementScale,L.displacementBias=R.displacementBias,L.wireframeLinewidth=R.wireframeLinewidth,L.linewidth=R.linewidth,x.isPointLight===!0&&L.isMeshDistanceMaterial===!0){let w=i.properties.get(L);w.light=x}return L}function y(b,R,x,T,L){if(b.visible===!1)return;if(b.layers.test(R.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&L===Yi)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,b.matrixWorld);let I=e.update(b),C=b.material;if(Array.isArray(C)){let D=I.groups;for(let z=0,V=D.length;z<V;z++){let X=D[z],k=C[X.materialIndex];if(k&&k.visible){let W=P(b,k,T,L);b.onBeforeShadow(i,b,R,x,I,W,X),i.renderBufferDirect(x,null,I,W,b,X),b.onAfterShadow(i,b,R,x,I,W,X)}}}else if(C.visible){let D=P(b,C,T,L);b.onBeforeShadow(i,b,R,x,I,D,null),i.renderBufferDirect(x,null,I,D,b,null),b.onAfterShadow(i,b,R,x,I,D,null)}}let w=b.children;for(let I=0,C=w.length;I<C;I++)y(w[I],R,x,T,L)}function M(b){b.target.removeEventListener("dispose",M);for(let x in l){let T=l[x],L=b.target.uuid;L in T&&(T[L].dispose(),delete T[L])}}}function fg(i,e){function t(){let F=!1,ce=new ht,ee=null,he=new ht(0,0,0,0);return{setMask:function(xe){ee!==xe&&!F&&(i.colorMask(xe,xe,xe,xe),ee=xe)},setLocked:function(xe){F=xe},setClear:function(xe,ne,Ee,be,st){st===!0&&(xe*=be,ne*=be,Ee*=be),ce.set(xe,ne,Ee,be),he.equals(ce)===!1&&(i.clearColor(xe,ne,Ee,be),he.copy(ce))},reset:function(){F=!1,ee=null,he.set(-1,0,0,0)}}}function n(){let F=!1,ce=!1,ee=null,he=null,xe=null;return{setReversed:function(ne){if(ce!==ne){let Ee=e.get("EXT_clip_control");ne?Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.ZERO_TO_ONE_EXT):Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.NEGATIVE_ONE_TO_ONE_EXT),ce=ne;let be=xe;xe=null,this.setClear(be)}},getReversed:function(){return ce},setTest:function(ne){ne?$(i.DEPTH_TEST):re(i.DEPTH_TEST)},setMask:function(ne){ee!==ne&&!F&&(i.depthMask(ne),ee=ne)},setFunc:function(ne){if(ce&&(ne=Jc[ne]),he!==ne){switch(ne){case gr:i.depthFunc(i.NEVER);break;case _r:i.depthFunc(i.ALWAYS);break;case xr:i.depthFunc(i.LESS);break;case Gi:i.depthFunc(i.LEQUAL);break;case vr:i.depthFunc(i.EQUAL);break;case yr:i.depthFunc(i.GEQUAL);break;case Sr:i.depthFunc(i.GREATER);break;case Mr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}he=ne}},setLocked:function(ne){F=ne},setClear:function(ne){xe!==ne&&(xe=ne,ce&&(ne=1-ne),i.clearDepth(ne))},reset:function(){F=!1,ee=null,he=null,xe=null,ce=!1}}}function s(){let F=!1,ce=null,ee=null,he=null,xe=null,ne=null,Ee=null,be=null,st=null;return{setTest:function($e){F||($e?$(i.STENCIL_TEST):re(i.STENCIL_TEST))},setMask:function($e){ce!==$e&&!F&&(i.stencilMask($e),ce=$e)},setFunc:function($e,sn,mn){(ee!==$e||he!==sn||xe!==mn)&&(i.stencilFunc($e,sn,mn),ee=$e,he=sn,xe=mn)},setOp:function($e,sn,mn){(ne!==$e||Ee!==sn||be!==mn)&&(i.stencilOp($e,sn,mn),ne=$e,Ee=sn,be=mn)},setLocked:function($e){F=$e},setClear:function($e){st!==$e&&(i.clearStencil($e),st=$e)},reset:function(){F=!1,ce=null,ee=null,he=null,xe=null,ne=null,Ee=null,be=null,st=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap,u={},f={},h={},m=new WeakMap,_=[],S=null,p=!1,d=null,E=null,P=null,y=null,M=null,b=null,R=null,x=new qe(0,0,0),T=0,L=!1,U=null,w=null,I=null,C=null,D=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,X=0,k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(k)[1]),V=X>=1):k.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),V=X>=2);let W=null,Q={},ge=i.getParameter(i.SCISSOR_BOX),ue=i.getParameter(i.VIEWPORT),He=new ht().fromArray(ge),Ce=new ht().fromArray(ue);function Ne(F,ce,ee,he){let xe=new Uint8Array(4),ne=i.createTexture();i.bindTexture(F,ne),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ee=0;Ee<ee;Ee++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(ce,0,i.RGBA,1,1,he,0,i.RGBA,i.UNSIGNED_BYTE,xe):i.texImage2D(ce+Ee,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,xe);return ne}let J={};J[i.TEXTURE_2D]=Ne(i.TEXTURE_2D,i.TEXTURE_2D,1),J[i.TEXTURE_CUBE_MAP]=Ne(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[i.TEXTURE_2D_ARRAY]=Ne(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),J[i.TEXTURE_3D]=Ne(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),$(i.DEPTH_TEST),a.setFunc(Gi),Ve(!1),lt(Co),$(i.CULL_FACE),Je(Mn);function $(F){u[F]!==!0&&(i.enable(F),u[F]=!0)}function re(F){u[F]!==!1&&(i.disable(F),u[F]=!1)}function de(F,ce){return h[F]!==ce?(i.bindFramebuffer(F,ce),h[F]=ce,F===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ce),F===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ce),!0):!1}function se(F,ce){let ee=_,he=!1;if(F){ee=m.get(ce),ee===void 0&&(ee=[],m.set(ce,ee));let xe=F.textures;if(ee.length!==xe.length||ee[0]!==i.COLOR_ATTACHMENT0){for(let ne=0,Ee=xe.length;ne<Ee;ne++)ee[ne]=i.COLOR_ATTACHMENT0+ne;ee.length=xe.length,he=!0}}else ee[0]!==i.BACK&&(ee[0]=i.BACK,he=!0);he&&i.drawBuffers(ee)}function Fe(F){return S!==F?(i.useProgram(F),S=F,!0):!1}let dt={[yi]:i.FUNC_ADD,[gc]:i.FUNC_SUBTRACT,[_c]:i.FUNC_REVERSE_SUBTRACT};dt[xc]=i.MIN,dt[vc]=i.MAX;let ze={[yc]:i.ZERO,[Sc]:i.ONE,[Mc]:i.SRC_COLOR,[Lo]:i.SRC_ALPHA,[Cc]:i.SRC_ALPHA_SATURATE,[Ac]:i.DST_COLOR,[wc]:i.DST_ALPHA,[bc]:i.ONE_MINUS_SRC_COLOR,[Do]:i.ONE_MINUS_SRC_ALPHA,[Ec]:i.ONE_MINUS_DST_COLOR,[Tc]:i.ONE_MINUS_DST_ALPHA,[Rc]:i.CONSTANT_COLOR,[Ic]:i.ONE_MINUS_CONSTANT_COLOR,[Pc]:i.CONSTANT_ALPHA,[Lc]:i.ONE_MINUS_CONSTANT_ALPHA};function Je(F,ce,ee,he,xe,ne,Ee,be,st,$e){if(F===Mn){p===!0&&(re(i.BLEND),p=!1);return}if(p===!1&&($(i.BLEND),p=!0),F!==mc){if(F!==d||$e!==L){if((E!==yi||M!==yi)&&(i.blendEquation(i.FUNC_ADD),E=yi,M=yi),$e)switch(F){case ii:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ro:i.blendFunc(i.ONE,i.ONE);break;case Io:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Po:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Le("WebGLState: Invalid blending: ",F);break}else switch(F){case ii:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ro:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Io:Le("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Po:Le("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Le("WebGLState: Invalid blending: ",F);break}P=null,y=null,b=null,R=null,x.set(0,0,0),T=0,d=F,L=$e}return}xe=xe||ce,ne=ne||ee,Ee=Ee||he,(ce!==E||xe!==M)&&(i.blendEquationSeparate(dt[ce],dt[xe]),E=ce,M=xe),(ee!==P||he!==y||ne!==b||Ee!==R)&&(i.blendFuncSeparate(ze[ee],ze[he],ze[ne],ze[Ee]),P=ee,y=he,b=ne,R=Ee),(be.equals(x)===!1||st!==T)&&(i.blendColor(be.r,be.g,be.b,st),x.copy(be),T=st),d=F,L=!1}function it(F,ce){F.side===Vt?re(i.CULL_FACE):$(i.CULL_FACE);let ee=F.side===Bt;ce&&(ee=!ee),Ve(ee),F.blending===ii&&F.transparent===!1?Je(Mn):Je(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let he=F.stencilWrite;o.setTest(he),he&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),zt(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?$(i.SAMPLE_ALPHA_TO_COVERAGE):re(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ve(F){U!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),U=F)}function lt(F){F!==dc?($(i.CULL_FACE),F!==w&&(F===Co?i.cullFace(i.BACK):F===fc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):re(i.CULL_FACE),w=F}function Mt(F){F!==I&&(V&&i.lineWidth(F),I=F)}function zt(F,ce,ee){F?($(i.POLYGON_OFFSET_FILL),(C!==ce||D!==ee)&&(C=ce,D=ee,a.getReversed()&&(ce=-ce),i.polygonOffset(ce,ee))):re(i.POLYGON_OFFSET_FILL)}function ct(F){F?$(i.SCISSOR_TEST):re(i.SCISSOR_TEST)}function mt(F){F===void 0&&(F=i.TEXTURE0+z-1),W!==F&&(i.activeTexture(F),W=F)}function O(F,ce,ee){ee===void 0&&(W===null?ee=i.TEXTURE0+z-1:ee=W);let he=Q[ee];he===void 0&&(he={type:void 0,texture:void 0},Q[ee]=he),(he.type!==F||he.texture!==ce)&&(W!==ee&&(i.activeTexture(ee),W=ee),i.bindTexture(F,ce||J[F]),he.type=F,he.texture=ce)}function Rt(){let F=Q[W];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function et(){try{i.compressedTexImage2D(...arguments)}catch(F){Le("WebGLState:",F)}}function A(){try{i.compressedTexImage3D(...arguments)}catch(F){Le("WebGLState:",F)}}function g(){try{i.texSubImage2D(...arguments)}catch(F){Le("WebGLState:",F)}}function B(){try{i.texSubImage3D(...arguments)}catch(F){Le("WebGLState:",F)}}function q(){try{i.compressedTexSubImage2D(...arguments)}catch(F){Le("WebGLState:",F)}}function K(){try{i.compressedTexSubImage3D(...arguments)}catch(F){Le("WebGLState:",F)}}function ie(){try{i.texStorage2D(...arguments)}catch(F){Le("WebGLState:",F)}}function ae(){try{i.texStorage3D(...arguments)}catch(F){Le("WebGLState:",F)}}function j(){try{i.texImage2D(...arguments)}catch(F){Le("WebGLState:",F)}}function te(){try{i.texImage3D(...arguments)}catch(F){Le("WebGLState:",F)}}function oe(F){return f[F]!==void 0?f[F]:i.getParameter(F)}function Te(F,ce){f[F]!==ce&&(i.pixelStorei(F,ce),f[F]=ce)}function fe(F){He.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),He.copy(F))}function le(F){Ce.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Ce.copy(F))}function Ae(F,ce){let ee=l.get(ce);ee===void 0&&(ee=new WeakMap,l.set(ce,ee));let he=ee.get(F);he===void 0&&(he=i.getUniformBlockIndex(ce,F.name),ee.set(F,he))}function Ie(F,ce){let he=l.get(ce).get(F);c.get(ce)!==he&&(i.uniformBlockBinding(ce,he,F.__bindingPointIndex),c.set(ce,he))}function Ue(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},f={},W=null,Q={},h={},m=new WeakMap,_=[],S=null,p=!1,d=null,E=null,P=null,y=null,M=null,b=null,R=null,x=new qe(0,0,0),T=0,L=!1,U=null,w=null,I=null,C=null,D=null,He.set(0,0,i.canvas.width,i.canvas.height),Ce.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:$,disable:re,bindFramebuffer:de,drawBuffers:se,useProgram:Fe,setBlending:Je,setMaterial:it,setFlipSided:Ve,setCullFace:lt,setLineWidth:Mt,setPolygonOffset:zt,setScissorTest:ct,activeTexture:mt,bindTexture:O,unbindTexture:Rt,compressedTexImage2D:et,compressedTexImage3D:A,texImage2D:j,texImage3D:te,pixelStorei:Te,getParameter:oe,updateUBOMapping:Ae,uniformBlockBinding:Ie,texStorage2D:ie,texStorage3D:ae,texSubImage2D:g,texSubImage3D:B,compressedTexSubImage2D:q,compressedTexSubImage3D:K,scissor:fe,viewport:le,reset:Ue}}function pg(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Xe,u=new WeakMap,f=new Set,h,m=new WeakMap,_=!1;try{_=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(A){}function S(A,g){return _?new OffscreenCanvas(A,g):ms("canvas")}function p(A,g,B){let q=1,K=et(A);if((K.width>B||K.height>B)&&(q=B/Math.max(K.width,K.height)),q<1)if(typeof HTMLImageElement!="undefined"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&A instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&A instanceof ImageBitmap||typeof VideoFrame!="undefined"&&A instanceof VideoFrame){let ie=Math.floor(q*K.width),ae=Math.floor(q*K.height);h===void 0&&(h=S(ie,ae));let j=g?S(ie,ae):h;return j.width=ie,j.height=ae,j.getContext("2d").drawImage(A,0,0,ie,ae),Pe("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+ie+"x"+ae+")."),j}else return"data"in A&&Pe("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),A;return A}function d(A){return A.generateMipmaps}function E(A){i.generateMipmap(A)}function P(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(A,g,B,q,K,ie=!1){if(A!==null){if(i[A]!==void 0)return i[A];Pe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let ae;q&&(ae=e.get("EXT_texture_norm16"),ae||Pe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=g;if(g===i.RED&&(B===i.FLOAT&&(j=i.R32F),B===i.HALF_FLOAT&&(j=i.R16F),B===i.UNSIGNED_BYTE&&(j=i.R8),B===i.UNSIGNED_SHORT&&ae&&(j=ae.R16_EXT),B===i.SHORT&&ae&&(j=ae.R16_SNORM_EXT)),g===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.R8UI),B===i.UNSIGNED_SHORT&&(j=i.R16UI),B===i.UNSIGNED_INT&&(j=i.R32UI),B===i.BYTE&&(j=i.R8I),B===i.SHORT&&(j=i.R16I),B===i.INT&&(j=i.R32I)),g===i.RG&&(B===i.FLOAT&&(j=i.RG32F),B===i.HALF_FLOAT&&(j=i.RG16F),B===i.UNSIGNED_BYTE&&(j=i.RG8),B===i.UNSIGNED_SHORT&&ae&&(j=ae.RG16_EXT),B===i.SHORT&&ae&&(j=ae.RG16_SNORM_EXT)),g===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RG8UI),B===i.UNSIGNED_SHORT&&(j=i.RG16UI),B===i.UNSIGNED_INT&&(j=i.RG32UI),B===i.BYTE&&(j=i.RG8I),B===i.SHORT&&(j=i.RG16I),B===i.INT&&(j=i.RG32I)),g===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RGB8UI),B===i.UNSIGNED_SHORT&&(j=i.RGB16UI),B===i.UNSIGNED_INT&&(j=i.RGB32UI),B===i.BYTE&&(j=i.RGB8I),B===i.SHORT&&(j=i.RGB16I),B===i.INT&&(j=i.RGB32I)),g===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),B===i.UNSIGNED_INT&&(j=i.RGBA32UI),B===i.BYTE&&(j=i.RGBA8I),B===i.SHORT&&(j=i.RGBA16I),B===i.INT&&(j=i.RGBA32I)),g===i.RGB&&(B===i.UNSIGNED_SHORT&&ae&&(j=ae.RGB16_EXT),B===i.SHORT&&ae&&(j=ae.RGB16_SNORM_EXT),B===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),g===i.RGBA){let te=ie?fs:Ge.getTransfer(K);B===i.FLOAT&&(j=i.RGBA32F),B===i.HALF_FLOAT&&(j=i.RGBA16F),B===i.UNSIGNED_BYTE&&(j=te===Qe?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT&&ae&&(j=ae.RGBA16_EXT),B===i.SHORT&&ae&&(j=ae.RGBA16_SNORM_EXT),B===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function M(A,g){let B;return A?g===null||g===dn||g===Ji?B=i.DEPTH24_STENCIL8:g===fn?B=i.DEPTH32F_STENCIL8:g===Zi&&(B=i.DEPTH24_STENCIL8,Pe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):g===null||g===dn||g===Ji?B=i.DEPTH_COMPONENT24:g===fn?B=i.DEPTH_COMPONENT32F:g===Zi&&(B=i.DEPTH_COMPONENT16),B}function b(A,g){return d(A)===!0||A.isFramebufferTexture&&A.minFilter!==wt&&A.minFilter!==xt?Math.log2(Math.max(g.width,g.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?g.mipmaps.length:1}function R(A){let g=A.target;g.removeEventListener("dispose",R),T(g),g.isVideoTexture&&u.delete(g),g.isHTMLTexture&&f.delete(g)}function x(A){let g=A.target;g.removeEventListener("dispose",x),U(g)}function T(A){let g=n.get(A);if(g.__webglInit===void 0)return;let B=A.source,q=m.get(B);if(q){let K=q[g.__cacheKey];K.usedTimes--,K.usedTimes===0&&L(A),Object.keys(q).length===0&&m.delete(B)}n.remove(A)}function L(A){let g=n.get(A);i.deleteTexture(g.__webglTexture);let B=A.source,q=m.get(B);delete q[g.__cacheKey],a.memory.textures--}function U(A){let g=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(g.__webglFramebuffer[q]))for(let K=0;K<g.__webglFramebuffer[q].length;K++)i.deleteFramebuffer(g.__webglFramebuffer[q][K]);else i.deleteFramebuffer(g.__webglFramebuffer[q]);g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer[q])}else{if(Array.isArray(g.__webglFramebuffer))for(let q=0;q<g.__webglFramebuffer.length;q++)i.deleteFramebuffer(g.__webglFramebuffer[q]);else i.deleteFramebuffer(g.__webglFramebuffer);if(g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer),g.__webglMultisampledFramebuffer&&i.deleteFramebuffer(g.__webglMultisampledFramebuffer),g.__webglColorRenderbuffer)for(let q=0;q<g.__webglColorRenderbuffer.length;q++)g.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(g.__webglColorRenderbuffer[q]);g.__webglDepthRenderbuffer&&i.deleteRenderbuffer(g.__webglDepthRenderbuffer)}let B=A.textures;for(let q=0,K=B.length;q<K;q++){let ie=n.get(B[q]);ie.__webglTexture&&(i.deleteTexture(ie.__webglTexture),a.memory.textures--),n.remove(B[q])}n.remove(A)}let w=0;function I(){w=0}function C(){return w}function D(A){w=A}function z(){let A=w;return A>=s.maxTextures&&Pe("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),w+=1,A}function V(A){let g=[];return g.push(A.wrapS),g.push(A.wrapT),g.push(A.wrapR||0),g.push(A.magFilter),g.push(A.minFilter),g.push(A.anisotropy),g.push(A.internalFormat),g.push(A.format),g.push(A.type),g.push(A.generateMipmaps),g.push(A.premultiplyAlpha),g.push(A.flipY),g.push(A.unpackAlignment),g.push(A.colorSpace),g.join()}function X(A,g){let B=n.get(A);if(A.isVideoTexture&&O(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){let q=A.image;if(q===null)Pe("WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)Pe("WebGLRenderer: Texture marked for update but image is incomplete");else{re(B,A,g);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+g)}function k(A,g){let B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){re(B,A,g);return}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+g)}function W(A,g){let B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){re(B,A,g);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+g)}function Q(A,g){let B=n.get(A);if(A.isCubeDepthTexture!==!0&&A.version>0&&B.__version!==A.version){de(B,A,g);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+g)}let ge={[br]:i.REPEAT,[xn]:i.CLAMP_TO_EDGE,[wr]:i.MIRRORED_REPEAT},ue={[wt]:i.NEAREST,[Uc]:i.NEAREST_MIPMAP_NEAREST,[Is]:i.NEAREST_MIPMAP_LINEAR,[xt]:i.LINEAR,[Kr]:i.LINEAR_MIPMAP_NEAREST,[ri]:i.LINEAR_MIPMAP_LINEAR},He={[zc]:i.NEVER,[Wc]:i.ALWAYS,[kc]:i.LESS,[Na]:i.LEQUAL,[Vc]:i.EQUAL,[Ua]:i.GEQUAL,[Gc]:i.GREATER,[Hc]:i.NOTEQUAL};function Ce(A,g){if(g.type===fn&&e.has("OES_texture_float_linear")===!1&&(g.magFilter===xt||g.magFilter===Kr||g.magFilter===Is||g.magFilter===ri||g.minFilter===xt||g.minFilter===Kr||g.minFilter===Is||g.minFilter===ri)&&Pe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,ge[g.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,ge[g.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,ge[g.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,ue[g.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,ue[g.minFilter]),g.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,He[g.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(g.magFilter===wt||g.minFilter!==Is&&g.minFilter!==ri||g.type===fn&&e.has("OES_texture_float_linear")===!1)return;if(g.anisotropy>1||n.get(g).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(g.anisotropy,s.getMaxAnisotropy())),n.get(g).__currentAnisotropy=g.anisotropy}}}function Ne(A,g){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,g.addEventListener("dispose",R));let q=g.source,K=m.get(q);K===void 0&&(K={},m.set(q,K));let ie=V(g);if(ie!==A.__cacheKey){K[ie]===void 0&&(K[ie]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),K[ie].usedTimes++;let ae=K[A.__cacheKey];ae!==void 0&&(K[A.__cacheKey].usedTimes--,ae.usedTimes===0&&L(g)),A.__cacheKey=ie,A.__webglTexture=K[ie].texture}return B}function J(A,g,B){return Math.floor(Math.floor(A/B)/g)}function $(A,g,B,q){let ie=A.updateRanges;if(ie.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,g.width,g.height,B,q,g.data);else{ie.sort((Te,fe)=>Te.start-fe.start);let ae=0;for(let Te=1;Te<ie.length;Te++){let fe=ie[ae],le=ie[Te],Ae=fe.start+fe.count,Ie=J(le.start,g.width,4),Ue=J(fe.start,g.width,4);le.start<=Ae+1&&Ie===Ue&&J(le.start+le.count-1,g.width,4)===Ie?fe.count=Math.max(fe.count,le.start+le.count-fe.start):(++ae,ie[ae]=le)}ie.length=ae+1;let j=t.getParameter(i.UNPACK_ROW_LENGTH),te=t.getParameter(i.UNPACK_SKIP_PIXELS),oe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,g.width);for(let Te=0,fe=ie.length;Te<fe;Te++){let le=ie[Te],Ae=Math.floor(le.start/4),Ie=Math.ceil(le.count/4),Ue=Ae%g.width,F=Math.floor(Ae/g.width),ce=Ie,ee=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Ue),t.pixelStorei(i.UNPACK_SKIP_ROWS,F),t.texSubImage2D(i.TEXTURE_2D,0,Ue,F,ce,ee,B,q,g.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,j),t.pixelStorei(i.UNPACK_SKIP_PIXELS,te),t.pixelStorei(i.UNPACK_SKIP_ROWS,oe)}}function re(A,g,B){let q=i.TEXTURE_2D;(g.isDataArrayTexture||g.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),g.isData3DTexture&&(q=i.TEXTURE_3D);let K=Ne(A,g),ie=g.source;t.bindTexture(q,A.__webglTexture,i.TEXTURE0+B);let ae=n.get(ie);if(ie.version!==ae.__version||K===!0){if(t.activeTexture(i.TEXTURE0+B),(typeof ImageBitmap!="undefined"&&g.image instanceof ImageBitmap)===!1){let ee=Ge.getPrimaries(Ge.workingColorSpace),he=g.colorSpace===Fn?null:Ge.getPrimaries(g.colorSpace),xe=g.colorSpace===Fn||ee===he?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe)}t.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment);let te=p(g.image,!1,s.maxTextureSize);te=Rt(g,te);let oe=r.convert(g.format,g.colorSpace),Te=r.convert(g.type),fe=y(g.internalFormat,oe,Te,g.normalized,g.colorSpace,g.isVideoTexture);Ce(q,g);let le,Ae=g.mipmaps,Ie=g.isVideoTexture!==!0,Ue=ae.__version===void 0||K===!0,F=ie.dataReady,ce=b(g,te);if(g.isDepthTexture)fe=M(g.format===ai,g.type),Ue&&(Ie?t.texStorage2D(i.TEXTURE_2D,1,fe,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,fe,te.width,te.height,0,oe,Te,null));else if(g.isDataTexture)if(Ae.length>0){Ie&&Ue&&t.texStorage2D(i.TEXTURE_2D,ce,fe,Ae[0].width,Ae[0].height);for(let ee=0,he=Ae.length;ee<he;ee++)le=Ae[ee],Ie?F&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,le.width,le.height,oe,Te,le.data):t.texImage2D(i.TEXTURE_2D,ee,fe,le.width,le.height,0,oe,Te,le.data);g.generateMipmaps=!1}else Ie?(Ue&&t.texStorage2D(i.TEXTURE_2D,ce,fe,te.width,te.height),F&&$(g,te,oe,Te)):t.texImage2D(i.TEXTURE_2D,0,fe,te.width,te.height,0,oe,Te,te.data);else if(g.isCompressedTexture)if(g.isCompressedArrayTexture){Ie&&Ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ce,fe,Ae[0].width,Ae[0].height,te.depth);for(let ee=0,he=Ae.length;ee<he;ee++)if(le=Ae[ee],g.format!==jt)if(oe!==null)if(Ie){if(F)if(g.layerUpdates.size>0){let xe=il(le.width,le.height,g.format,g.type);for(let ne of g.layerUpdates){let Ee=le.data.subarray(ne*xe/le.data.BYTES_PER_ELEMENT,(ne+1)*xe/le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,ne,le.width,le.height,1,oe,Ee)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,le.width,le.height,te.depth,oe,le.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ee,fe,le.width,le.height,te.depth,0,le.data,0,0);else Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ie?F&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,le.width,le.height,te.depth,oe,Te,le.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ee,fe,le.width,le.height,te.depth,0,oe,Te,le.data);g.layerUpdates.size>0&&g.clearLayerUpdates()}else{Ie&&Ue&&t.texStorage2D(i.TEXTURE_2D,ce,fe,Ae[0].width,Ae[0].height);for(let ee=0,he=Ae.length;ee<he;ee++)le=Ae[ee],g.format!==jt?oe!==null?Ie?F&&t.compressedTexSubImage2D(i.TEXTURE_2D,ee,0,0,le.width,le.height,oe,le.data):t.compressedTexImage2D(i.TEXTURE_2D,ee,fe,le.width,le.height,0,le.data):Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ie?F&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,le.width,le.height,oe,Te,le.data):t.texImage2D(i.TEXTURE_2D,ee,fe,le.width,le.height,0,oe,Te,le.data)}else if(g.isDataArrayTexture)if(Ie){if(Ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ce,fe,te.width,te.height,te.depth),F)if(g.layerUpdates.size>0){let ee=il(te.width,te.height,g.format,g.type);for(let he of g.layerUpdates){let xe=te.data.subarray(he*ee/te.data.BYTES_PER_ELEMENT,(he+1)*ee/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,he,te.width,te.height,1,oe,Te,xe)}g.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,oe,Te,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,fe,te.width,te.height,te.depth,0,oe,Te,te.data);else if(g.isData3DTexture)Ie?(Ue&&t.texStorage3D(i.TEXTURE_3D,ce,fe,te.width,te.height,te.depth),F&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,oe,Te,te.data)):t.texImage3D(i.TEXTURE_3D,0,fe,te.width,te.height,te.depth,0,oe,Te,te.data);else if(g.isFramebufferTexture){if(Ue)if(Ie)t.texStorage2D(i.TEXTURE_2D,ce,fe,te.width,te.height);else{let ee=te.width,he=te.height;for(let xe=0;xe<ce;xe++)t.texImage2D(i.TEXTURE_2D,xe,fe,ee,he,0,oe,Te,null),ee>>=1,he>>=1}}else if(g.isHTMLTexture){if("texElementImage2D"in i){let ee=i.canvas;if(ee.hasAttribute("layoutsubtree")||ee.setAttribute("layoutsubtree","true"),te.parentNode!==ee){ee.appendChild(te),f.add(g),ee.onpaint=he=>{let xe=he.changedElements;for(let ne of f)xe.includes(ne.image)&&(ne.needsUpdate=!0)},ee.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,te);else{let xe=i.RGBA,ne=i.RGBA,Ee=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,xe,ne,Ee,te)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Ae.length>0){if(Ie&&Ue){let ee=et(Ae[0]);t.texStorage2D(i.TEXTURE_2D,ce,fe,ee.width,ee.height)}for(let ee=0,he=Ae.length;ee<he;ee++)le=Ae[ee],Ie?F&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,oe,Te,le):t.texImage2D(i.TEXTURE_2D,ee,fe,oe,Te,le);g.generateMipmaps=!1}else if(Ie){if(Ue){let ee=et(te);t.texStorage2D(i.TEXTURE_2D,ce,fe,ee.width,ee.height)}F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe,Te,te)}else t.texImage2D(i.TEXTURE_2D,0,fe,oe,Te,te);d(g)&&E(q),ae.__version=ie.version,g.onUpdate&&g.onUpdate(g)}A.__version=g.version}function de(A,g,B){if(g.image.length!==6)return;let q=Ne(A,g),K=g.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+B);let ie=n.get(K);if(K.version!==ie.__version||q===!0){t.activeTexture(i.TEXTURE0+B);let ae=Ge.getPrimaries(Ge.workingColorSpace),j=g.colorSpace===Fn?null:Ge.getPrimaries(g.colorSpace),te=g.colorSpace===Fn||ae===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let oe=g.isCompressedTexture||g.image[0].isCompressedTexture,Te=g.image[0]&&g.image[0].isDataTexture,fe=[];for(let ne=0;ne<6;ne++)!oe&&!Te?fe[ne]=p(g.image[ne],!0,s.maxCubemapSize):fe[ne]=Te?g.image[ne].image:g.image[ne],fe[ne]=Rt(g,fe[ne]);let le=fe[0],Ae=r.convert(g.format,g.colorSpace),Ie=r.convert(g.type),Ue=y(g.internalFormat,Ae,Ie,g.normalized,g.colorSpace),F=g.isVideoTexture!==!0,ce=ie.__version===void 0||q===!0,ee=K.dataReady,he=b(g,le);Ce(i.TEXTURE_CUBE_MAP,g);let xe;if(oe){F&&ce&&t.texStorage2D(i.TEXTURE_CUBE_MAP,he,Ue,le.width,le.height);for(let ne=0;ne<6;ne++){xe=fe[ne].mipmaps;for(let Ee=0;Ee<xe.length;Ee++){let be=xe[Ee];g.format!==jt?Ae!==null?F?ee&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee,0,0,be.width,be.height,Ae,be.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee,Ue,be.width,be.height,0,be.data):Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?ee&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee,0,0,be.width,be.height,Ae,Ie,be.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee,Ue,be.width,be.height,0,Ae,Ie,be.data)}}}else{if(xe=g.mipmaps,F&&ce){xe.length>0&&he++;let ne=et(fe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,he,Ue,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(Te){F?ee&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,fe[ne].width,fe[ne].height,Ae,Ie,fe[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,Ue,fe[ne].width,fe[ne].height,0,Ae,Ie,fe[ne].data);for(let Ee=0;Ee<xe.length;Ee++){let st=xe[Ee].image[ne].image;F?ee&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee+1,0,0,st.width,st.height,Ae,Ie,st.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee+1,Ue,st.width,st.height,0,Ae,Ie,st.data)}}else{F?ee&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Ae,Ie,fe[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,Ue,Ae,Ie,fe[ne]);for(let Ee=0;Ee<xe.length;Ee++){let be=xe[Ee];F?ee&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee+1,0,0,Ae,Ie,be.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Ee+1,Ue,Ae,Ie,be.image[ne])}}}d(g)&&E(i.TEXTURE_CUBE_MAP),ie.__version=K.version,g.onUpdate&&g.onUpdate(g)}A.__version=g.version}function se(A,g,B,q,K,ie){let ae=r.convert(B.format,B.colorSpace),j=r.convert(B.type),te=y(B.internalFormat,ae,j,B.normalized,B.colorSpace),oe=n.get(g),Te=n.get(B);if(Te.__renderTarget=g,!oe.__hasExternalTextures){let fe=Math.max(1,g.width>>ie),le=Math.max(1,g.height>>ie);K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?t.texImage3D(K,ie,te,fe,le,g.depth,0,ae,j,null):t.texImage2D(K,ie,te,fe,le,0,ae,j,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),mt(g)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,K,Te.__webglTexture,0,ct(g)):(K===i.TEXTURE_2D||K>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,K,Te.__webglTexture,ie),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Fe(A,g,B){if(i.bindRenderbuffer(i.RENDERBUFFER,A),g.depthBuffer){let q=g.depthTexture,K=q&&q.isDepthTexture?q.type:null,ie=M(g.stencilBuffer,K),ae=g.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;mt(g)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ct(g),ie,g.width,g.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ct(g),ie,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,ie,g.width,g.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,A)}else{let q=g.textures;for(let K=0;K<q.length;K++){let ie=q[K],ae=r.convert(ie.format,ie.colorSpace),j=r.convert(ie.type),te=y(ie.internalFormat,ae,j,ie.normalized,ie.colorSpace);mt(g)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ct(g),te,g.width,g.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ct(g),te,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,te,g.width,g.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function dt(A,g,B){let q=g.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(g.depthTexture&&g.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let K=n.get(g.depthTexture);if(K.__renderTarget=g,(!K.__webglTexture||g.depthTexture.image.width!==g.width||g.depthTexture.image.height!==g.height)&&(g.depthTexture.image.width=g.width,g.depthTexture.image.height=g.height,g.depthTexture.needsUpdate=!0),q){if(K.__webglInit===void 0&&(K.__webglInit=!0,g.depthTexture.addEventListener("dispose",R)),K.__webglTexture===void 0){K.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture),Ce(i.TEXTURE_CUBE_MAP,g.depthTexture);let oe=r.convert(g.depthTexture.format),Te=r.convert(g.depthTexture.type),fe;g.depthTexture.format===vn?fe=i.DEPTH_COMPONENT24:g.depthTexture.format===ai&&(fe=i.DEPTH24_STENCIL8);for(let le=0;le<6;le++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,fe,g.width,g.height,0,oe,Te,null)}}else X(g.depthTexture,0);let ie=K.__webglTexture,ae=ct(g),j=q?i.TEXTURE_CUBE_MAP_POSITIVE_X+B:i.TEXTURE_2D,te=g.depthTexture.format===ai?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(g.depthTexture.format===vn)mt(g)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,j,ie,0,ae):i.framebufferTexture2D(i.FRAMEBUFFER,te,j,ie,0);else if(g.depthTexture.format===ai)mt(g)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,j,ie,0,ae):i.framebufferTexture2D(i.FRAMEBUFFER,te,j,ie,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ze(A){let g=n.get(A),B=A.isWebGLCubeRenderTarget===!0;if(g.__boundDepthTexture!==A.depthTexture){let q=A.depthTexture;if(g.__depthDisposeCallback&&g.__depthDisposeCallback(),q){let K=()=>{delete g.__boundDepthTexture,delete g.__depthDisposeCallback,q.removeEventListener("dispose",K)};q.addEventListener("dispose",K),g.__depthDisposeCallback=K}g.__boundDepthTexture=q}if(A.depthTexture&&!g.__autoAllocateDepthBuffer)if(B)for(let q=0;q<6;q++)dt(g.__webglFramebuffer[q],A,q);else{let q=A.texture.mipmaps;q&&q.length>0?dt(g.__webglFramebuffer[0],A,0):dt(g.__webglFramebuffer,A,0)}else if(B){g.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[q]),g.__webglDepthbuffer[q]===void 0)g.__webglDepthbuffer[q]=i.createRenderbuffer(),Fe(g.__webglDepthbuffer[q],A,!1);else{let K=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=g.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,ie)}}else{let q=A.texture.mipmaps;if(q&&q.length>0?t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer),g.__webglDepthbuffer===void 0)g.__webglDepthbuffer=i.createRenderbuffer(),Fe(g.__webglDepthbuffer,A,!1);else{let K=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=g.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,ie)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Je(A,g,B){let q=n.get(A);g!==void 0&&se(q.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&ze(A)}function it(A){let g=A.texture,B=n.get(A),q=n.get(g);A.addEventListener("dispose",x);let K=A.textures,ie=A.isWebGLCubeRenderTarget===!0,ae=K.length>1;if(ae||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=g.version,a.memory.textures++),ie){B.__webglFramebuffer=[];for(let j=0;j<6;j++)if(g.mipmaps&&g.mipmaps.length>0){B.__webglFramebuffer[j]=[];for(let te=0;te<g.mipmaps.length;te++)B.__webglFramebuffer[j][te]=i.createFramebuffer()}else B.__webglFramebuffer[j]=i.createFramebuffer()}else{if(g.mipmaps&&g.mipmaps.length>0){B.__webglFramebuffer=[];for(let j=0;j<g.mipmaps.length;j++)B.__webglFramebuffer[j]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(ae)for(let j=0,te=K.length;j<te;j++){let oe=n.get(K[j]);oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&mt(A)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let j=0;j<K.length;j++){let te=K[j];B.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[j]);let oe=r.convert(te.format,te.colorSpace),Te=r.convert(te.type),fe=y(te.internalFormat,oe,Te,te.normalized,te.colorSpace,A.isXRRenderTarget===!0),le=ct(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,le,fe,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,B.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Fe(B.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),Ce(i.TEXTURE_CUBE_MAP,g);for(let j=0;j<6;j++)if(g.mipmaps&&g.mipmaps.length>0)for(let te=0;te<g.mipmaps.length;te++)se(B.__webglFramebuffer[j][te],A,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,te);else se(B.__webglFramebuffer[j],A,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);d(g)&&E(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ae){for(let j=0,te=K.length;j<te;j++){let oe=K[j],Te=n.get(oe),fe=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(fe=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(fe,Te.__webglTexture),Ce(fe,oe),se(B.__webglFramebuffer,A,oe,i.COLOR_ATTACHMENT0+j,fe,0),d(oe)&&E(fe)}t.unbindTexture()}else{let j=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(j,q.__webglTexture),Ce(j,g),g.mipmaps&&g.mipmaps.length>0)for(let te=0;te<g.mipmaps.length;te++)se(B.__webglFramebuffer[te],A,g,i.COLOR_ATTACHMENT0,j,te);else se(B.__webglFramebuffer,A,g,i.COLOR_ATTACHMENT0,j,0);d(g)&&E(j),t.unbindTexture()}A.depthBuffer&&ze(A)}function Ve(A){let g=A.textures;for(let B=0,q=g.length;B<q;B++){let K=g[B];if(d(K)){let ie=P(A),ae=n.get(K).__webglTexture;t.bindTexture(ie,ae),E(ie),t.unbindTexture()}}}let lt=[],Mt=[];function zt(A){if(A.samples>0){if(mt(A)===!1){let g=A.textures,B=A.width,q=A.height,K=i.COLOR_BUFFER_BIT,ie=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ae=n.get(A),j=g.length>1;if(j)for(let oe=0;oe<g.length;oe++)t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ae.__webglMultisampledFramebuffer);let te=A.texture.mipmaps;te&&te.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ae.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ae.__webglFramebuffer);for(let oe=0;oe<g.length;oe++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(K|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(K|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ae.__webglColorRenderbuffer[oe]);let Te=n.get(g[oe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Te,0)}i.blitFramebuffer(0,0,B,q,0,0,B,q,K,i.NEAREST),c===!0&&(lt.length=0,Mt.length=0,lt.push(i.COLOR_ATTACHMENT0+oe),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&(lt.push(ie),Mt.push(ie),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Mt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,lt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let oe=0;oe<g.length;oe++){t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,ae.__webglColorRenderbuffer[oe]);let Te=n.get(g[oe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.TEXTURE_2D,Te,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ae.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&c){let g=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[g])}}}function ct(A){return Math.min(s.maxSamples,A.samples)}function mt(A){let g=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&g.__useRenderToTexture!==!1}function O(A){let g=a.render.frame;u.get(A)!==g&&(u.set(A,g),A.update())}function Rt(A,g){let B=A.colorSpace,q=A.format,K=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==ds&&B!==Fn&&(Ge.getTransfer(B)===Qe?(q!==jt||K!==Jt)&&Pe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Le("WebGLTextures: Unsupported texture color space:",B)),g}function et(A){return typeof HTMLImageElement!="undefined"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame!="undefined"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=z,this.resetTextureUnits=I,this.getTextureUnits=C,this.setTextureUnits=D,this.setTexture2D=X,this.setTexture2DArray=k,this.setTexture3D=W,this.setTextureCube=Q,this.rebindTextures=Je,this.setupRenderTarget=it,this.updateRenderTargetMipmap=Ve,this.updateMultisampleRenderTarget=zt,this.setupDepthRenderbuffer=ze,this.setupFrameBufferTexture=se,this.useMultisampledRTT=mt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function mg(i,e){function t(n,s=Fn){let r,a=Ge.getTransfer(s);if(n===Jt)return i.UNSIGNED_BYTE;if(n===jr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ea)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Xo)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===qo)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ho)return i.BYTE;if(n===Wo)return i.SHORT;if(n===Zi)return i.UNSIGNED_SHORT;if(n===Qr)return i.INT;if(n===dn)return i.UNSIGNED_INT;if(n===fn)return i.FLOAT;if(n===pn)return i.HALF_FLOAT;if(n===Yo)return i.ALPHA;if(n===Zo)return i.RGB;if(n===jt)return i.RGBA;if(n===vn)return i.DEPTH_COMPONENT;if(n===ai)return i.DEPTH_STENCIL;if(n===Jo)return i.RED;if(n===ta)return i.RED_INTEGER;if(n===oi)return i.RG;if(n===na)return i.RG_INTEGER;if(n===ia)return i.RGBA_INTEGER;if(n===Ps||n===Ls||n===Ds||n===Ns)if(a===Qe)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ps)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ls)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ds)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ns)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ps)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ls)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ds)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ns)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===sa||n===ra||n===aa||n===oa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===sa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ra)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===aa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===oa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===la||n===ca||n===ha||n===ua||n===da||n===Us||n===fa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===la||n===ca)return a===Qe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ha)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ua)return r.COMPRESSED_R11_EAC;if(n===da)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Us)return r.COMPRESSED_RG11_EAC;if(n===fa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===pa||n===ma||n===ga||n===_a||n===xa||n===va||n===ya||n===Sa||n===Ma||n===ba||n===wa||n===Ta||n===Aa||n===Ea)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pa)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ma)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ga)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===_a)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===xa)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===va)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ya)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sa)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ma)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ba)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===wa)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ta)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Aa)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ea)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ca||n===Ra||n===Ia)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ca)return a===Qe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ra)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ia)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pa||n===La||n===Fs||n===Da)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Pa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===La)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fs)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Da)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ji?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var gg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_g=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ml=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ts(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new vt({vertexShader:gg,fragmentShader:_g,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Tt(new hn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},bl=class extends yn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,f=null,h=null,m=null,_=null,S=typeof XRWebGLBinding!="undefined",p=new Ml,d={},E=t.getContextAttributes(),P=null,y=null,M=[],b=[],R=new Xe,x=null,T=null,L=new Dt;L.viewport=new ht;let U=new Dt;U.viewport=new ht;let w=[L,U],I=new Yr,C=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let $=M[J];return $===void 0&&($=new Xi,M[J]=$),$.getTargetRaySpace()},this.getControllerGrip=function(J){let $=M[J];return $===void 0&&($=new Xi,M[J]=$),$.getGripSpace()},this.getHand=function(J){let $=M[J];return $===void 0&&($=new Xi,M[J]=$),$.getHandSpace()};function z(J){let $=b.indexOf(J.inputSource);if($===-1)return;let re=M[$];re!==void 0&&(re.update(J.inputSource,J.frame,l||a),re.dispatchEvent({type:J.type,data:J.inputSource}))}function V(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",X);for(let J=0;J<M.length;J++){let $=b[J];$!==null&&(b[J]=null,M[J].disconnect($))}C=null,D=null,p.reset();for(let J in d)delete d[J];if(e.setRenderTarget(P),m=null,h=null,f=null,s=null,y=null,Ne.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(R.width,R.height,!1),T!==null){let J=T.camera;J.fov=T.fov,J.zoom=T.zoom,J.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&Pe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,n.isPresenting===!0&&Pe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(J){l=J},this.getBaseLayer=function(){return h!==null?h:m},this.getBinding=function(){return f===null&&S&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(P=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",V),s.addEventListener("inputsourceschange",X),E.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(R),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let re=null,de=null,se=null;E.depth&&(se=E.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,re=E.stencil?ai:vn,de=E.stencil?Ji:dn);let Fe={colorFormat:t.RGBA8,depthFormat:se,scaleFactor:r};f=this.getBinding(),h=f.createProjectionLayer(Fe),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),y=new Ut(h.textureWidth,h.textureHeight,{format:jt,type:Jt,depthTexture:new Qn(h.textureWidth,h.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,re),stencilBuffer:E.stencil,colorSpace:e.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let re={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,re),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),y=new Ut(m.framebufferWidth,m.framebufferHeight,{format:jt,type:Jt,colorSpace:e.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ne.setContext(s),Ne.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function X(J){for(let $=0;$<J.removed.length;$++){let re=J.removed[$],de=b.indexOf(re);de>=0&&(b[de]=null,M[de].disconnect(re))}for(let $=0;$<J.added.length;$++){let re=J.added[$],de=b.indexOf(re);if(de===-1){for(let Fe=0;Fe<M.length;Fe++)if(Fe>=b.length){b.push(re),de=Fe;break}else if(b[Fe]===null){b[Fe]=re,de=Fe;break}if(de===-1)break}let se=M[de];se&&se.connect(re)}}let k=new Y,W=new Y;function Q(J,$,re){k.setFromMatrixPosition($.matrixWorld),W.setFromMatrixPosition(re.matrixWorld);let de=k.distanceTo(W),se=$.projectionMatrix.elements,Fe=re.projectionMatrix.elements,dt=se[14]/(se[10]-1),ze=se[14]/(se[10]+1),Je=(se[9]+1)/se[5],it=(se[9]-1)/se[5],Ve=(se[8]-1)/se[0],lt=(Fe[8]+1)/Fe[0],Mt=dt*Ve,zt=dt*lt,ct=de/(-Ve+lt),mt=ct*-Ve;if($.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(mt),J.translateZ(ct),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),se[10]===-1)J.projectionMatrix.copy($.projectionMatrix),J.projectionMatrixInverse.copy($.projectionMatrixInverse);else{let O=dt+ct,Rt=ze+ct,et=Mt-mt,A=zt+(de-mt),g=Je*ze/Rt*O,B=it*ze/Rt*O;J.projectionMatrix.makePerspective(et,A,g,B,O,Rt),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function ge(J,$){$===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices($.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let $=J.near,re=J.far;p.texture!==null&&(p.depthNear>0&&($=p.depthNear),p.depthFar>0&&(re=p.depthFar)),I.near=U.near=L.near=$,I.far=U.far=L.far=re,(C!==I.near||D!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),C=I.near,D=I.far),I.layers.mask=J.layers.mask|6,L.layers.mask=I.layers.mask&-5,U.layers.mask=I.layers.mask&-3;let de=J.parent,se=I.cameras;ge(I,de);for(let Fe=0;Fe<se.length;Fe++)ge(se[Fe],de);se.length===2?Q(I,L,U):I.projectionMatrix.copy(L.projectionMatrix),T===null&&J.isPerspectiveCamera&&(T={camera:J,fov:J.fov,zoom:J.zoom}),ue(J,I,de)};function ue(J,$,re){re===null?J.matrix.copy($.matrixWorld):(J.matrix.copy(re.matrixWorld),J.matrix.invert(),J.matrix.multiply($.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy($.projectionMatrix),J.projectionMatrixInverse.copy($.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Ar*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(h===null&&m===null))return c},this.setFoveation=function(J){c=J,h!==null&&(h.fixedFoveation=J),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=J)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(I)},this.getCameraTexture=function(J){return d[J]};let He=null;function Ce(J,$){if(u=$.getViewerPose(l||a),_=$,u!==null){let re=u.views;m!==null&&(e.setRenderTargetFramebuffer(y,m.framebuffer),e.setRenderTarget(y));let de=!1;re.length!==I.cameras.length&&(I.cameras.length=0,de=!0);for(let ze=0;ze<re.length;ze++){let Je=re[ze],it=null;if(m!==null)it=m.getViewport(Je);else{let lt=f.getViewSubImage(h,Je);it=lt.viewport,ze===0&&(e.setRenderTargetTextures(y,lt.colorTexture,lt.depthStencilTexture),e.setRenderTarget(y))}let Ve=w[ze];Ve===void 0&&(Ve=new Dt,Ve.layers.enable(ze),Ve.viewport=new ht,w[ze]=Ve),Ve.matrix.fromArray(Je.transform.matrix),Ve.matrix.decompose(Ve.position,Ve.quaternion,Ve.scale),Ve.projectionMatrix.fromArray(Je.projectionMatrix),Ve.projectionMatrixInverse.copy(Ve.projectionMatrix).invert(),Ve.viewport.set(it.x,it.y,it.width,it.height),ze===0&&(I.matrix.copy(Ve.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),de===!0&&I.cameras.push(Ve)}let se=s.enabledFeatures;if(se&&se.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&S){f=n.getBinding();let ze=f.getDepthInformation(re[0]);ze&&ze.isValid&&ze.texture&&p.init(ze,s.renderState)}if(se&&se.includes("camera-access")&&S){e.state.unbindTexture(),f=n.getBinding();for(let ze=0;ze<re.length;ze++){let Je=re[ze].camera;if(Je){let it=d[Je];it||(it=new Ts,d[Je]=it);let Ve=f.getCameraImage(Je);it.sourceTexture=Ve}}}}for(let re=0;re<M.length;re++){let de=b[re],se=M[re];de!==null&&se!==void 0&&se.update(de,$,l||a)}He&&He(J,$),$.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:$}),_=null}let Ne=new Sh;Ne.setAnimationLoop(Ce),this.setAnimationLoop=function(J){He=J},this.dispose=function(){}}},xg=new ut,Eh=new De;Eh.set(-1,0,0,0,1,0,0,0,1);function vg(i,e){function t(p,d){p.matrixAutoUpdate===!0&&p.updateMatrix(),d.value.copy(p.matrix)}function n(p,d){d.color.getRGB(p.fogColor.value,el(i)),d.isFog?(p.fogNear.value=d.near,p.fogFar.value=d.far):d.isFogExp2&&(p.fogDensity.value=d.density)}function s(p,d,E,P,y){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?r(p,d):d.isMeshLambertMaterial?(r(p,d),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(r(p,d),f(p,d)):d.isMeshPhongMaterial?(r(p,d),u(p,d),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(r(p,d),h(p,d),d.isMeshPhysicalMaterial&&m(p,d,y)):d.isMeshMatcapMaterial?(r(p,d),_(p,d)):d.isMeshDepthMaterial?r(p,d):d.isMeshDistanceMaterial?(r(p,d),S(p,d)):d.isMeshNormalMaterial?r(p,d):d.isLineBasicMaterial?(a(p,d),d.isLineDashedMaterial&&o(p,d)):d.isPointsMaterial?c(p,d,E,P):d.isSpriteMaterial?l(p,d):d.isShadowMaterial?(p.color.value.copy(d.color),p.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(p,d){p.opacity.value=d.opacity,d.color&&p.diffuse.value.copy(d.color),d.emissive&&p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.bumpMap&&(p.bumpMap.value=d.bumpMap,t(d.bumpMap,p.bumpMapTransform),p.bumpScale.value=d.bumpScale,d.side===Bt&&(p.bumpScale.value*=-1)),d.normalMap&&(p.normalMap.value=d.normalMap,t(d.normalMap,p.normalMapTransform),p.normalScale.value.copy(d.normalScale),d.side===Bt&&p.normalScale.value.negate()),d.displacementMap&&(p.displacementMap.value=d.displacementMap,t(d.displacementMap,p.displacementMapTransform),p.displacementScale.value=d.displacementScale,p.displacementBias.value=d.displacementBias),d.emissiveMap&&(p.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,p.emissiveMapTransform)),d.specularMap&&(p.specularMap.value=d.specularMap,t(d.specularMap,p.specularMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest);let E=e.get(d),P=E.envMap,y=E.envMapRotation;P&&(p.envMap.value=P,p.envMapRotation.value.setFromMatrix4(xg.makeRotationFromEuler(y)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Eh),p.reflectivity.value=d.reflectivity,p.ior.value=d.ior,p.refractionRatio.value=d.refractionRatio),d.lightMap&&(p.lightMap.value=d.lightMap,p.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,p.lightMapTransform)),d.aoMap&&(p.aoMap.value=d.aoMap,p.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,p.aoMapTransform))}function a(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform))}function o(p,d){p.dashSize.value=d.dashSize,p.totalSize.value=d.dashSize+d.gapSize,p.scale.value=d.scale}function c(p,d,E,P){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.size.value=d.size*E,p.scale.value=P*.5,d.map&&(p.map.value=d.map,t(d.map,p.uvTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function l(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.rotation.value=d.rotation,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function u(p,d){p.specular.value.copy(d.specular),p.shininess.value=Math.max(d.shininess,1e-4)}function f(p,d){d.gradientMap&&(p.gradientMap.value=d.gradientMap)}function h(p,d){p.metalness.value=d.metalness,d.metalnessMap&&(p.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,p.metalnessMapTransform)),p.roughness.value=d.roughness,d.roughnessMap&&(p.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,p.roughnessMapTransform)),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)}function m(p,d,E){p.ior.value=d.ior,d.sheen>0&&(p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),p.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(p.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,p.sheenColorMapTransform)),d.sheenRoughnessMap&&(p.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,p.sheenRoughnessMapTransform))),d.clearcoat>0&&(p.clearcoat.value=d.clearcoat,p.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(p.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,p.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(p.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Bt&&p.clearcoatNormalScale.value.negate())),d.dispersion>0&&(p.dispersion.value=d.dispersion),d.retroreflectivity>0&&(p.retroreflectivity.value=d.retroreflectivity),d.iridescence>0&&(p.iridescence.value=d.iridescence,p.iridescenceIOR.value=d.iridescenceIOR,p.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(p.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,p.iridescenceMapTransform)),d.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),d.transmission>0&&(p.transmission.value=d.transmission,p.transmissionSamplerMap.value=E.texture,p.transmissionSamplerSize.value.set(E.width,E.height),d.transmissionMap&&(p.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,p.transmissionMapTransform)),p.thickness.value=d.thickness,d.thicknessMap&&(p.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=d.attenuationDistance,p.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(p.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(p.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=d.specularIntensity,p.specularColor.value.copy(d.specularColor),d.specularColorMap&&(p.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,p.specularColorMapTransform)),d.specularIntensityMap&&(p.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,d){d.matcap&&(p.matcap.value=d.matcap)}function S(p,d){let E=e.get(d).light;p.referencePosition.value.setFromMatrixPosition(E.matrixWorld),p.nearDistance.value=E.shadow.camera.near,p.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function yg(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(y,M){let b=M.program;n.uniformBlockBinding(y,b)}function l(y,M){let b=s[y.id];b===void 0&&(p(y),b=u(y),s[y.id]=b,y.addEventListener("dispose",E));let R=M.program;n.updateUBOMapping(y,R);let x=e.render.frame;r[y.id]!==x&&(h(y),r[y.id]=x)}function u(y){let M=f();y.__bindingPointIndex=M;let b=i.createBuffer(),R=y.__size,x=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,R,x),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,b),b}function f(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return Le("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(y){let M=s[y.id],b=y.uniforms,R=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let x=0,T=b.length;x<T;x++){let L=b[x];if(Array.isArray(L))for(let U=0,w=L.length;U<w;U++)m(L[U],x,U,R);else m(L,x,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(y,M,b,R){if(S(y,M,b,R)===!0){let x=y.__offset,T=y.value;if(Array.isArray(T)){let L=0;for(let U=0;U<T.length;U++){let w=T[U],I=d(w);_(w,y.__data,L),typeof w!="number"&&typeof w!="boolean"&&!w.isMatrix3&&!ArrayBuffer.isView(w)&&(L+=I.storage/Float32Array.BYTES_PER_ELEMENT)}}else _(T,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,x,y.__data)}}function _(y,M,b){typeof y=="number"||typeof y=="boolean"?M[0]=y:y.isMatrix3?(M[0]=y.elements[0],M[1]=y.elements[1],M[2]=y.elements[2],M[3]=0,M[4]=y.elements[3],M[5]=y.elements[4],M[6]=y.elements[5],M[7]=0,M[8]=y.elements[6],M[9]=y.elements[7],M[10]=y.elements[8],M[11]=0):ArrayBuffer.isView(y)?M.set(new y.constructor(y.buffer,y.byteOffset,M.length)):y.toArray(M,b)}function S(y,M,b,R){let x=y.value,T=M+"_"+b;if(R[T]===void 0)return typeof x=="number"||typeof x=="boolean"?R[T]=x:ArrayBuffer.isView(x)?R[T]=x.slice():R[T]=x.clone(),!0;{let L=R[T];if(typeof x=="number"||typeof x=="boolean"){if(L!==x)return R[T]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(L.equals(x)===!1)return L.copy(x),!0}}return!1}function p(y){let M=y.uniforms,b=0,R=16;for(let T=0,L=M.length;T<L;T++){let U=Array.isArray(M[T])?M[T]:[M[T]];for(let w=0,I=U.length;w<I;w++){let C=U[w],D=Array.isArray(C.value)?C.value:[C.value];for(let z=0,V=D.length;z<V;z++){let X=D[z],k=d(X),W=b%R,Q=W%k.boundary,ge=W+Q;b+=Q,ge!==0&&R-ge<k.storage&&(b+=R-ge),C.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),C.__offset=b,b+=k.storage}}}let x=b%R;return x>0&&(b+=R-x),y.__size=b,y.__cache={},this}function d(y){let M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=48,M.storage=48):y.isMatrix4?(M.boundary=64,M.storage=64):y.isTexture?Pe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):Pe("WebGLRenderer: Unsupported uniform value type.",y),M}function E(y){let M=y.target;M.removeEventListener("dispose",E);let b=a.indexOf(M.__bindingPointIndex);a.splice(b,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function P(){for(let y in s)i.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:c,update:l,dispose:P}}var Sg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),bn=null;function Mg(){return bn===null&&(bn=new Ir(Sg,16,16,oi,pn),bn.name="DFG_LUT",bn.minFilter=xt,bn.magFilter=xt,bn.wrapS=xn,bn.wrapT=xn,bn.generateMipmaps=!1,bn.needsUpdate=!0),bn}var ka=class{constructor(e={}){let{canvas:t=qc(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:m=Jt}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext!="undefined"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let S=m,p=new Set([ia,na,ta]),d=new Set([Jt,dn,Zi,Ji,jr,ea]),E=new Uint32Array(4),P=new Int32Array(4),y=new Y,M=null,b=null,R=[],x=[],T=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=un,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let L=this,U=!1,w=null,I=null,C=null,D=null;this._outputColorSpace=Xt;let z=0,V=0,X=null,k=-1,W=null,Q=new ht,ge=new ht,ue=null,He=new qe(0),Ce=0,Ne=t.width,J=t.height,$=1,re=null,de=null,se=new ht(0,0,Ne,J),Fe=new ht(0,0,Ne,J),dt=!1,ze=new Ms,Je=!1,it=!1,Ve=new ut,lt=new Y,Mt=new ht,zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ct=!1;function mt(){return X===null?$:1}let O=n;function Rt(v,N){return t.getContext(v,N)}let et,A,g,B,q,K,ie,ae,j,te,oe,Te,fe,le,Ae,Ie,Ue,F,ce,ee,he,xe,ne;try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",st,!1),t.addEventListener("webglcontextrestored",$e,!1),t.addEventListener("webglcontextcreationerror",sn,!1),O===null){let N="webgl2";if(O=Rt(N,v),O===null)throw Rt(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ee()}catch(v){throw t.removeEventListener("webglcontextlost",st,!1),t.removeEventListener("webglcontextrestored",$e,!1),t.removeEventListener("webglcontextcreationerror",sn,!1),Le("WebGLRenderer: "+v.message),v}function Ee(){et=new Rp(O),et.init(),he=new mg(O,et),A=new vp(O,et,e,he),g=new fg(O,et),A.reversedDepthBuffer&&h&&g.buffers.depth.setReversed(!0),I=O.createFramebuffer(),C=O.createFramebuffer(),D=O.createFramebuffer(),B=new Lp(O),q=new jm,K=new pg(O,et,g,q,A,he,B),ie=new Cp(L),ae=new Du(O),xe=new _p(O,ae),j=new Ip(O,ae,B,xe),te=new Np(O,j,ae,xe,B),F=new Dp(O,A,K),Ae=new yp(q),oe=new Qm(L,ie,et,A,xe,Ae),Te=new vg(L,q),fe=new tg,le=new og(et),Ue=new gp(L,ie,g,te,_,c),Ie=new dg(L,te,A),ne=new yg(O,B,A,g),ce=new xp(O,et,B),ee=new Pp(O,et,B),B.programs=oe.programs,L.capabilities=A,L.extensions=et,L.properties=q,L.renderLists=fe,L.shadowMap=Ie,L.state=g,L.info=B}S!==Jt&&(T=new Fp(S,t.width,t.height,o,s,r));let be=new bl(L,O);this.xr=be,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let v=et.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=et.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(v){v!==void 0&&($=v,this.setSize(Ne,J,!1))},this.getSize=function(v){return v.set(Ne,J)},this.setSize=function(v,N,Z=!0){if(be.isPresenting){Pe("WebGLRenderer: Can't change size while VR device is presenting.");return}Ne=v,J=N,t.width=Math.floor(v*$),t.height=Math.floor(N*$),Z===!0&&(t.style.width=v+"px",t.style.height=N+"px"),T!==null&&T.setSize(t.width,t.height),this.setViewport(0,0,v,N)},this.getDrawingBufferSize=function(v){return v.set(Ne*$,J*$).floor()},this.setDrawingBufferSize=function(v,N,Z){Ne=v,J=N,$=Z,t.width=Math.floor(v*Z),t.height=Math.floor(N*Z),this.setViewport(0,0,v,N)},this.setEffects=function(v){if(S===Jt){Le("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let N=0;N<v.length;N++)if(v[N].isOutputPass===!0){Pe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(Q)},this.getViewport=function(v){return v.copy(se)},this.setViewport=function(v,N,Z,G){v.isVector4?se.set(v.x,v.y,v.z,v.w):se.set(v,N,Z,G),g.viewport(Q.copy(se).multiplyScalar($).round())},this.getScissor=function(v){return v.copy(Fe)},this.setScissor=function(v,N,Z,G){v.isVector4?Fe.set(v.x,v.y,v.z,v.w):Fe.set(v,N,Z,G),g.scissor(ge.copy(Fe).multiplyScalar($).round())},this.getScissorTest=function(){return dt},this.setScissorTest=function(v){g.setScissorTest(dt=v)},this.setOpaqueSort=function(v){re=v},this.setTransparentSort=function(v){de=v},this.getClearColor=function(v){return v.copy(Ue.getClearColor())},this.setClearColor=function(){Ue.setClearColor(...arguments)},this.getClearAlpha=function(){return Ue.getClearAlpha()},this.setClearAlpha=function(){Ue.setClearAlpha(...arguments)},this.clear=function(v=!0,N=!0,Z=!0){let G=0;if(v){let H=!1;if(X!==null){let _e=X.texture.format;H=p.has(_e)}if(H){let _e=X.texture.type,ye=d.has(_e),me=Ue.getClearColor(),Se=Ue.getClearAlpha(),we=me.r,Oe=me.g,ke=me.b;ye?(E[0]=we,E[1]=Oe,E[2]=ke,E[3]=Se,O.clearBufferuiv(O.COLOR,0,E)):(P[0]=we,P[1]=Oe,P[2]=ke,P[3]=Se,O.clearBufferiv(O.COLOR,0,P))}else G|=O.COLOR_BUFFER_BIT}N&&(G|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(G|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&O.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),w=v},this.dispose=function(){t.removeEventListener("webglcontextlost",st,!1),t.removeEventListener("webglcontextrestored",$e,!1),t.removeEventListener("webglcontextcreationerror",sn,!1),Ue.dispose(),fe.dispose(),le.dispose(),q.dispose(),ie.dispose(),te.dispose(),xe.dispose(),ne.dispose(),oe.dispose(),be.dispose(),be.removeEventListener("sessionstart",Fl),be.removeEventListener("sessionend",Ol),ui.stop()};function st(v){v.preventDefault(),jo("WebGLRenderer: Context Lost."),U=!0}function $e(){jo("WebGLRenderer: Context Restored."),U=!1;let v=B.autoReset,N=Ie.enabled,Z=Ie.autoUpdate,G=Ie.needsUpdate,H=Ie.type;Ee(),B.autoReset=v,Ie.enabled=N,Ie.autoUpdate=Z,Ie.needsUpdate=G,Ie.type=H}function sn(v){Le("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function mn(v){let N=v.target;N.removeEventListener("dispose",mn),Wh(N)}function Wh(v){Xh(v),q.remove(v)}function Xh(v){let N=q.get(v).programs;N!==void 0&&(N.forEach(function(Z){oe.releaseProgram(Z)}),v.isShaderMaterial&&oe.releaseShaderCache(v))}this.renderBufferDirect=function(v,N,Z,G,H,_e){N===null&&(N=zt);let ye=H.isMesh&&H.matrixWorld.determinantAffine()<0,me=Zh(v,N,Z,G,H);g.setMaterial(G,ye);let Se=Z.index,we=1;if(G.wireframe===!0){if(Se=j.getWireframeAttribute(Z),Se===void 0)return;we=2}let Oe=Z.drawRange,ke=Z.attributes.position,Me=Oe.start*we,Ke=(Oe.start+Oe.count)*we;_e!==null&&(Me=Math.max(Me,_e.start*we),Ke=Math.min(Ke,(_e.start+_e.count)*we)),Se!==null?(Me=Math.max(Me,0),Ke=Math.min(Ke,Se.count)):ke!=null&&(Me=Math.max(Me,0),Ke=Math.min(Ke,ke.count));let gt=Ke-Me;if(gt<0||gt===1/0)return;xe.setup(H,G,me,Z,Se);let at,nt=ce;if(Se!==null&&(at=ae.get(Se),nt=ee,nt.setIndex(at)),H.isMesh)G.wireframe===!0?(g.setLineWidth(G.wireframeLinewidth*mt()),nt.setMode(O.LINES)):nt.setMode(O.TRIANGLES);else if(H.isLine){let It=G.linewidth;It===void 0&&(It=1),g.setLineWidth(It*mt()),H.isLineSegments?nt.setMode(O.LINES):H.isLineLoop?nt.setMode(O.LINE_LOOP):nt.setMode(O.LINE_STRIP)}else H.isPoints?nt.setMode(O.POINTS):H.isSprite&&nt.setMode(O.TRIANGLES);if(H.isBatchedMesh)if(et.get("WEBGL_multi_draw"))nt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let It=H._multiDrawStarts,ve=H._multiDrawCounts,Ot=H._multiDrawCount,Ye=Se?ae.get(Se).bytesPerElement:1,$t=q.get(G).currentProgram.getUniforms();for(let gn=0;gn<Ot;gn++)$t.setValue(O,"_gl_DrawID",gn),nt.render(It[gn]/Ye,ve[gn])}else if(H.isInstancedMesh)nt.renderInstances(Me,gt,H.count);else if(Z.isInstancedBufferGeometry){let It=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,ve=Math.min(Z.instanceCount,It);nt.renderInstances(Me,gt,ve)}else nt.render(Me,gt)};function Ul(v,N,Z,G){w!==null&&v.isNodeMaterial&&w.setObject(G,v),Je===!0&&Ae.setState(v,Z,!1),v.transparent===!0&&v.side===Vt&&v.forceSinglePass===!1?(v.side=Bt,v.needsUpdate=!0,qs(v,N,G),v.side=ni,v.needsUpdate=!0,qs(v,N,G),v.side=Vt):qs(v,N,G)}this.compile=function(v,N,Z=null){Z===null&&(Z=v),w!==null&&w.renderStart(v,N,Z),b=le.get(Z),b.init(N),x.push(b),Z.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),v!==Z&&v.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),b.setupLights(),w!==null&&w.updateLights(b.state.lightsArray),it=this.localClippingEnabled,Je=Ae.init(this.clippingPlanes,it),Je===!0&&Ae.setGlobalState(this.clippingPlanes,N),w!==null&&Ie.render(b.state.shadowsArray,Z,N);let G=new Set;return v.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let _e=H.material;if(_e)if(Array.isArray(_e))for(let ye=0;ye<_e.length;ye++){let me=_e[ye];Ul(me,Z,N,H),G.add(me)}else Ul(_e,Z,N,H),G.add(_e)}),b=x.pop(),w!==null&&w.renderEnd(),G},this.compileAsync=function(v,N,Z=null){let G=this.compile(v,N,Z);return new Promise(H=>{function _e(){if(G.forEach(function(ye){let Se=q.get(ye).currentProgram;(Se===void 0||Se.isReady())&&G.delete(ye)}),G.size===0){H(v);return}setTimeout(_e,10)}et.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let $a=null;function qh(v){$a&&$a(v)}function Fl(){ui.stop()}function Ol(){ui.start()}let ui=new Sh;ui.setAnimationLoop(qh),typeof self!="undefined"&&ui.setContext(self),this.setAnimationLoop=function(v){$a=v,be.setAnimationLoop(v),v===null?ui.stop():ui.start()},be.addEventListener("sessionstart",Fl),be.addEventListener("sessionend",Ol),this.render=function(v,N){if(N!==void 0&&N.isCamera!==!0){Le("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;w!==null&&w.renderStart(v,N);let Z=be.enabled===!0&&be.isPresenting===!0,G=T!==null&&(X===null||Z)&&T.begin(L,X);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),be.enabled===!0&&be.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(be.cameraAutoUpdate===!0&&be.updateCamera(N),N=be.getCamera()),v.isScene===!0&&v.onBeforeRender(L,v,N,X),b=le.get(v,x.length),b.init(N),b.state.textureUnits=K.getTextureUnits(),x.push(b),Ve.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),ze.setFromProjectionMatrix(Ve,cn,N.reversedDepth),it=this.localClippingEnabled,Je=Ae.init(this.clippingPlanes,it),M=fe.get(v,R.length),M.init(),R.push(M),be.enabled===!0&&be.isPresenting===!0){let ye=L.xr.getDepthSensingMesh();ye!==null&&Ka(ye,N,-1/0,L.sortObjects)}Ka(v,N,0,L.sortObjects),M.finish(),w!==null&&w.updateLights(b.state.lightsArray),L.sortObjects===!0&&M.sort(re,de),ct=be.enabled===!1||be.isPresenting===!1||be.hasDepthSensing()===!1,ct&&Ue.addToRenderList(M,v),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Je===!0&&Ae.beginShadows();let H=b.state.shadowsArray;if(Ie.render(H,v,N),Je===!0&&Ae.endShadows(),(G&&T.hasRenderPass())===!1){let ye=M.opaque,me=M.transmissive;if(b.setupLights(),N.isArrayCamera){let Se=N.cameras;if(me.length>0)for(let we=0,Oe=Se.length;we<Oe;we++){let ke=Se[we];zl(ye,me,v,ke)}ct&&Ue.render(v);for(let we=0,Oe=Se.length;we<Oe;we++){let ke=Se[we];Bl(M,v,ke,ke.viewport)}}else me.length>0&&zl(ye,me,v,N),ct&&Ue.render(v),Bl(M,v,N)}X!==null&&V===0&&(K.updateMultisampleRenderTarget(X),K.updateRenderTargetMipmap(X)),G&&T.end(L),v.isScene===!0&&v.onAfterRender(L,v,N),xe.resetDefaultState(),k=-1,W=null,x.pop(),x.length>0?(b=x[x.length-1],K.setTextureUnits(b.state.textureUnits),Je===!0&&Ae.setGlobalState(L.clippingPlanes,b.state.camera)):b=null,R.pop(),R.length>0?M=R[R.length-1]:M=null,w!==null&&w.renderEnd()};function Ka(v,N,Z,G){if(v.visible===!1)return;if(v.layers.test(N.layers)){if(v.isGroup)Z=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(N);else if(v.isLightProbeGrid)b.pushLightProbeGrid(v);else if(v.isLight)b.pushLight(v),v.castShadow&&b.pushShadow(v);else if(v.isSprite){if(!v.frustumCulled||v.intersectsFrustum(ze)){G&&Mt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(Ve);let ye=te.update(v),me=v.material;me.visible&&M.push(v,ye,me,Z,Mt.z,null,N)}}else if((v.isMesh||v.isLine||v.isPoints)&&(!v.frustumCulled||v.intersectsFrustum(ze))){let ye=te.update(v),me=v.material;if(G&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),Mt.copy(v.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),Mt.copy(ye.boundingSphere.center)),Mt.applyMatrix4(v.matrixWorld).applyMatrix4(Ve)),Array.isArray(me)){let Se=ye.groups;for(let we=0,Oe=Se.length;we<Oe;we++){let ke=Se[we],Me=me[ke.materialIndex];Me&&Me.visible&&M.push(v,ye,Me,Z,Mt.z,ke,N)}}else me.visible&&M.push(v,ye,me,Z,Mt.z,null,N)}}let _e=v.children;for(let ye=0,me=_e.length;ye<me;ye++)Ka(_e[ye],N,Z,G)}function Bl(v,N,Z,G){let{opaque:H,transmissive:_e,transparent:ye}=v;b.setupLightsView(Z),Je===!0&&Ae.setGlobalState(L.clippingPlanes,Z),G&&g.viewport(Q.copy(G)),H.length>0&&Xs(H,N,Z),_e.length>0&&Xs(_e,N,Z),ye.length>0&&Xs(ye,N,Z),g.buffers.depth.setTest(!0),g.buffers.depth.setMask(!0),g.buffers.color.setMask(!0),g.setPolygonOffset(!1)}function zl(v,N,Z,G){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[G.id]===void 0){let Me=et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[G.id]=new Ut(1,1,{generateMipmaps:!0,type:Me?pn:Jt,minFilter:ri,samples:Math.max(4,A.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ge.workingColorSpace})}let _e=b.state.transmissionRenderTarget[G.id],ye=G.viewport||Q;_e.setSize(ye.z*L.transmissionResolutionScale,ye.w*L.transmissionResolutionScale);let me=L.getRenderTarget(),Se=L.getActiveCubeFace(),we=L.getActiveMipmapLevel();L.setRenderTarget(_e),L.getClearColor(He),Ce=L.getClearAlpha(),Ce<1&&L.setClearColor(16777215,.5),L.clear(),ct&&Ue.render(Z);let Oe=L.toneMapping;L.toneMapping=un;let ke=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),b.setupLightsView(G),Je===!0&&Ae.setGlobalState(L.clippingPlanes,G),Xs(v,Z,G),K.updateMultisampleRenderTarget(_e),K.updateRenderTargetMipmap(_e),et.has("WEBGL_multisampled_render_to_texture")===!1){let Me=!1;for(let Ke=0,gt=N.length;Ke<gt;Ke++){let at=N[Ke],{object:nt,geometry:It,material:ve,group:Ot}=at;if(ve.side===Vt&&nt.layers.test(G.layers)){let Ye=ve.side;ve.side=Bt,ve.needsUpdate=!0,kl(nt,Z,G,It,ve,Ot),ve.side=Ye,ve.needsUpdate=!0,Me=!0}}Me===!0&&(K.updateMultisampleRenderTarget(_e),K.updateRenderTargetMipmap(_e))}L.setRenderTarget(me,Se,we),L.setClearColor(He,Ce),ke!==void 0&&(G.viewport=ke),L.toneMapping=Oe}function Xs(v,N,Z){let G=N.isScene===!0?N.overrideMaterial:null;for(let H=0,_e=v.length;H<_e;H++){let ye=v[H],{object:me,geometry:Se,group:we}=ye,Oe=ye.material;Oe.allowOverride===!0&&G!==null&&(Oe=G),me.layers.test(Z.layers)&&kl(me,N,Z,Se,Oe,we)}}function kl(v,N,Z,G,H,_e){w!==null&&H.isNodeMaterial&&w.setObject(v,H),v.onBeforeRender(L,N,Z,G,H,_e),v.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),H.onBeforeRender(L,N,Z,G,v,_e),H.transparent===!0&&H.side===Vt&&H.forceSinglePass===!1?(H.side=Bt,H.needsUpdate=!0,L.renderBufferDirect(Z,N,G,H,v,_e),H.side=ni,H.needsUpdate=!0,L.renderBufferDirect(Z,N,G,H,v,_e),H.side=Vt):L.renderBufferDirect(Z,N,G,H,v,_e),v.onAfterRender(L,N,Z,G,H,_e)}function qs(v,N,Z){N.isScene!==!0&&(N=zt);let G=q.get(v),H=b.state.lights,_e=b.state.shadowsArray,ye=H.state.version,me=oe.getParameters(v,H.state,_e,N,Z,b.state.lightProbeGridArray),Se=oe.getProgramCacheKey(me),we=G.programs;G.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?N.environment:null,G.fog=N.fog;let Oe=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;G.envMap=ie.get(v.envMap||G.environment,Oe),G.envMapRotation=G.environment!==null&&v.envMap===null?N.environmentRotation:v.envMapRotation,we===void 0&&(v.addEventListener("dispose",mn),we=new Map,G.programs=we);let ke=we.get(Se);if(ke!==void 0){if(G.currentProgram===ke&&G.lightsStateVersion===ye)return Gl(v,me),ke}else me.uniforms=oe.getUniforms(v),w!==null&&v.isNodeMaterial&&w.build(v,Z,me),v.onBeforeCompile(me,L),ke=oe.acquireProgram(me,Se),we.set(Se,ke),G.uniforms=me.uniforms;let Me=G.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(Me.clippingPlanes=Ae.uniform),Gl(v,me),G.needsLights=$h(v),G.lightsStateVersion=ye,G.needsLights&&(Me.ambientLightColor.value=H.state.ambient,Me.lightProbe.value=H.state.probe,Me.sunLights.value=H.state.sun,Me.sunLightShadows.value=H.state.sunShadow,Me.directionalLights.value=H.state.directional,Me.directionalLightShadows.value=H.state.directionalShadow,Me.spotLights.value=H.state.spot,Me.spotLightShadows.value=H.state.spotShadow,Me.rectAreaLights.value=H.state.rectArea,Me.ltc_1.value=H.state.rectAreaLTC1,Me.ltc_2.value=H.state.rectAreaLTC2,Me.pointLights.value=H.state.point,Me.pointLightShadows.value=H.state.pointShadow,Me.hemisphereLights.value=H.state.hemi,Me.sunShadowMatrix.value=H.state.sunShadowMatrix,Me.sunShadowCascade.value=H.state.sunShadowCascade,Me.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Me.spotLightMatrix.value=H.state.spotLightMatrix,Me.spotLightMap.value=H.state.spotLightMap,Me.pointShadowMatrix.value=H.state.pointShadowMatrix),G.lightProbeGrid=b.state.lightProbeGridArray.length>0,G.currentProgram=ke,G.uniformsList=null,ke}function Vl(v){if(v.uniformsList===null){let N=v.currentProgram.getUniforms();v.uniformsList=Qi.seqWithValue(N.seq,v.uniforms)}return v.uniformsList}function Gl(v,N){let Z=q.get(v);Z.outputColorSpace=N.outputColorSpace,Z.batching=N.batching,Z.batchingColor=N.batchingColor,Z.instancing=N.instancing,Z.instancingColor=N.instancingColor,Z.instancingMorph=N.instancingMorph,Z.skinning=N.skinning,Z.morphTargets=N.morphTargets,Z.morphNormals=N.morphNormals,Z.morphColors=N.morphColors,Z.morphTargetsCount=N.morphTargetsCount,Z.numClippingPlanes=N.numClippingPlanes,Z.numIntersection=N.numClipIntersection,Z.vertexAlphas=N.vertexAlphas,Z.vertexTangents=N.vertexTangents,Z.toneMapping=N.toneMapping}function Yh(v,N){if(v.length===0)return null;if(v.length===1)return v[0].texture!==null?v[0]:null;y.setFromMatrixPosition(N.matrixWorld);for(let Z=0,G=v.length;Z<G;Z++){let H=v[Z];if(H.texture!==null&&H.boundingBox.containsPoint(y))return H}return null}function Zh(v,N,Z,G,H){N.isScene!==!0&&(N=zt),K.resetTextureUnits();let _e=N.fog,ye=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?N.environment:null,me=X===null?L.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:Ge.workingColorSpace,Se=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,we=ie.get(G.envMap||ye,Se),Oe=G.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,ke=!!Z.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Me=!!Z.morphAttributes.position,Ke=!!Z.morphAttributes.normal,gt=!!Z.morphAttributes.color,at=un;G.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(at=L.toneMapping);let nt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,It=nt!==void 0?nt.length:0,ve=q.get(G),Ot=b.state.lights;if(Je===!0&&(it===!0||v!==W)){let rt=v===W&&G.id===k;Ae.setState(G,v,rt)}let Ye=!1;G.version===ve.__version?(ve.needsLights&&ve.lightsStateVersion!==Ot.state.version||ve.outputColorSpace!==me||H.isBatchedMesh&&ve.batching===!1||!H.isBatchedMesh&&ve.batching===!0||H.isBatchedMesh&&ve.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&ve.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&ve.instancing===!1||!H.isInstancedMesh&&ve.instancing===!0||H.isSkinnedMesh&&ve.skinning===!1||!H.isSkinnedMesh&&ve.skinning===!0||H.isInstancedMesh&&ve.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&ve.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&ve.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&ve.instancingMorph===!1&&H.morphTexture!==null||ve.envMap!==we||G.fog===!0&&ve.fog!==_e||ve.numClippingPlanes!==void 0&&(ve.numClippingPlanes!==Ae.numPlanes||ve.numIntersection!==Ae.numIntersection)||ve.vertexAlphas!==Oe||ve.vertexTangents!==ke||ve.morphTargets!==Me||ve.morphNormals!==Ke||ve.morphColors!==gt||ve.toneMapping!==at||ve.morphTargetsCount!==It||!!ve.lightProbeGrid!=b.state.lightProbeGridArray.length>0)&&(Ye=!0):(Ye=!0,ve.__version=G.version);let $t=ve.currentProgram;Ye===!0&&($t=qs(G,N,H),w&&G.isNodeMaterial&&w.onUpdateProgram(G,$t,ve));let gn=!1,kn=!1,Ai=!1,tt=$t.getUniforms(),ft=ve.uniforms;if(g.useProgram($t.program)&&(gn=!0,kn=!0,Ai=!0),G.id!==k&&(k=G.id,kn=!0),ve.needsLights){let rt=Yh(b.state.lightProbeGridArray,H);ve.lightProbeGrid!==rt&&(ve.lightProbeGrid=rt,kn=!0)}if(gn||W!==v){g.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),tt.setValue(O,"projectionMatrix",v.projectionMatrix),tt.setValue(O,"viewMatrix",v.matrixWorldInverse);let Gn=tt.map.cameraPosition;Gn!==void 0&&Gn.setValue(O,lt.setFromMatrixPosition(v.matrixWorld)),A.logarithmicDepthBuffer&&tt.setValue(O,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&tt.setValue(O,"isOrthographic",v.isOrthographicCamera===!0),W!==v&&(W=v,kn=!0,Ai=!0)}if(ve.needsLights&&(Ot.state.sunShadowMap.length>0&&tt.setValue(O,"sunShadowMap",Ot.state.sunShadowMap,K),Ot.state.directionalShadowMap.length>0&&tt.setValue(O,"directionalShadowMap",Ot.state.directionalShadowMap,K),Ot.state.spotShadowMap.length>0&&tt.setValue(O,"spotShadowMap",Ot.state.spotShadowMap,K),Ot.state.pointShadowMap.length>0&&tt.setValue(O,"pointShadowMap",Ot.state.pointShadowMap,K)),H.isSkinnedMesh){tt.setOptional(O,H,"bindMatrix"),tt.setOptional(O,H,"bindMatrixInverse");let rt=H.skeleton;rt&&(rt.boneTexture===null&&rt.computeBoneTexture(),tt.setValue(O,"boneTexture",rt.boneTexture,K))}H.isBatchedMesh&&(tt.setOptional(O,H,"batchingTexture"),tt.setValue(O,"batchingTexture",H._matricesTexture,K),tt.setOptional(O,H,"batchingIdTexture"),tt.setValue(O,"batchingIdTexture",H._indirectTexture,K),tt.setOptional(O,H,"batchingColorTexture"),H._colorsTexture!==null&&tt.setValue(O,"batchingColorTexture",H._colorsTexture,K));let Vn=Z.morphAttributes;if((Vn.position!==void 0||Vn.normal!==void 0||Vn.color!==void 0)&&F.update(H,Z,$t),(kn||ve.receiveShadow!==H.receiveShadow)&&(ve.receiveShadow=H.receiveShadow,tt.setValue(O,"receiveShadow",H.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&N.environment!==null&&(ft.envMapIntensity.value=N.environmentIntensity),ft.dfgLUT!==void 0&&(ft.dfgLUT.value=Mg()),kn){if(tt.setValue(O,"toneMappingExposure",L.toneMappingExposure),ve.needsLights&&Jh(ft,Ai),_e&&G.fog===!0&&Te.refreshFogUniforms(ft,_e),Te.refreshMaterialUniforms(ft,G,$,J,b.state.transmissionRenderTarget[v.id]),ve.needsLights&&ve.lightProbeGrid){let rt=ve.lightProbeGrid;ft.probesSH.value=rt.texture,ft.probesMin.value.copy(rt.boundingBox.min),ft.probesMax.value.copy(rt.boundingBox.max),ft.probesResolution.value.copy(rt.resolution)}Qi.upload(O,Vl(ve),ft,K)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Qi.upload(O,Vl(ve),ft,K),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&tt.setValue(O,"center",H.center),tt.setValue(O,"modelViewMatrix",H.modelViewMatrix),tt.setValue(O,"normalMatrix",H.normalMatrix),tt.setValue(O,"modelMatrix",H.matrixWorld),G.uniformsGroups!==void 0){let rt=G.uniformsGroups;for(let Gn=0,Ei=rt.length;Gn<Ei;Gn++){let Wl=rt[Gn];ne.update(Wl,$t),ne.bind(Wl,$t)}}return $t}function Jh(v,N){v.ambientLightColor.needsUpdate=N,v.lightProbe.needsUpdate=N,v.sunLights.needsUpdate=N,v.sunLightShadows.needsUpdate=N,v.directionalLights.needsUpdate=N,v.directionalLightShadows.needsUpdate=N,v.pointLights.needsUpdate=N,v.pointLightShadows.needsUpdate=N,v.spotLights.needsUpdate=N,v.spotLightShadows.needsUpdate=N,v.rectAreaLights.needsUpdate=N,v.hemisphereLights.needsUpdate=N}function $h(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(v,N,Z){let G=q.get(v);G.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),q.get(v.texture).__webglTexture=N,q.get(v.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:Z,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,N){let Z=q.get(v);Z.__webglFramebuffer=N,Z.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(v,N=0,Z=0){X=v,z=N,V=Z;let G=null,H=!1,_e=!1;if(v){let me=q.get(v);if(me.__useDefaultFramebuffer!==void 0){g.bindFramebuffer(O.FRAMEBUFFER,me.__webglFramebuffer),Q.copy(v.viewport),ge.copy(v.scissor),ue=v.scissorTest,g.viewport(Q),g.scissor(ge),g.setScissorTest(ue),k=-1;return}else if(me.__webglFramebuffer===void 0)K.setupRenderTarget(v);else if(me.__hasExternalTextures)K.rebindTextures(v,q.get(v.texture).__webglTexture,q.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let Oe=v.depthTexture;if(me.__boundDepthTexture!==Oe){if(Oe!==null&&q.has(Oe)&&(v.width!==Oe.image.width||v.height!==Oe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");K.setupDepthRenderbuffer(v)}}let Se=v.texture;(Se.isData3DTexture||Se.isDataArrayTexture||Se.isCompressedArrayTexture)&&(_e=!0);let we=q.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(we[N])?G=we[N][Z]:G=we[N],H=!0):v.samples>0&&K.useMultisampledRTT(v)===!1?G=q.get(v).__webglMultisampledFramebuffer:Array.isArray(we)?G=we[Z]:G=we,Q.copy(v.viewport),ge.copy(v.scissor),ue=v.scissorTest}else Q.copy(se).multiplyScalar($).floor(),ge.copy(Fe).multiplyScalar($).floor(),ue=dt;if(Z!==0&&(G=I),g.bindFramebuffer(O.FRAMEBUFFER,G)&&g.drawBuffers(v,G),g.viewport(Q),g.scissor(ge),g.setScissorTest(ue),H){let me=q.get(v.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+N,me.__webglTexture,Z)}else if(_e){let me=N;for(let Se=0;Se<v.textures.length;Se++){let we=q.get(v.textures[Se]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Se,we.__webglTexture,Z,me)}}else if(v!==null&&Z!==0){let me=q.get(v.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,me.__webglTexture,Z)}k=-1};function Hl(v){let N=q.get(v);return(N.__readFormat!==v.format||N.__readType!==v.type)&&(N.__readFormat=v.format,N.__readType=v.type,N.__formatReadable=A.textureFormatReadable(v.format),N.__typeReadable=A.textureTypeReadable(v.type)),N}this.readRenderTargetPixels=function(v,N,Z,G,H,_e,ye,me=0){if(!(v&&v.isWebGLRenderTarget)){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Se=q.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&ye!==void 0&&(Se=Se[ye]),Se){g.bindFramebuffer(O.FRAMEBUFFER,Se);try{let we=v.textures[me],Oe=we.format,ke=we.type;v.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+me);let Me=Hl(we);if(Me.__formatReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Me.__typeReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=v.width-G&&Z>=0&&Z<=v.height-H&&O.readPixels(N,Z,G,H,he.convert(Oe),he.convert(ke),_e)}finally{let we=X!==null?q.get(X).__webglFramebuffer:null;g.bindFramebuffer(O.FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(v,N,Z,G,H,_e,ye,me=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Se=q.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&ye!==void 0&&(Se=Se[ye]),Se)if(N>=0&&N<=v.width-G&&Z>=0&&Z<=v.height-H){g.bindFramebuffer(O.FRAMEBUFFER,Se);let we=v.textures[me],Oe=we.format,ke=we.type;v.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+me);let Me=Hl(we);if(Me.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Me.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ke=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Ke),O.bufferData(O.PIXEL_PACK_BUFFER,_e.byteLength,O.STREAM_READ),O.readPixels(N,Z,G,H,he.convert(Oe),he.convert(ke),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);let gt=X!==null?q.get(X).__webglFramebuffer:null;g.bindFramebuffer(O.FRAMEBUFFER,gt);let at=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Zc(O,at,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Ke),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,_e),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(Ke),O.deleteSync(at),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,N=null,Z=0){let G=Math.pow(2,-Z),H=Math.floor(v.image.width*G),_e=Math.floor(v.image.height*G),ye=N!==null?N.x:0,me=N!==null?N.y:0;K.setTexture2D(v,0),O.copyTexSubImage2D(O.TEXTURE_2D,Z,0,0,ye,me,H,_e),g.unbindTexture()},this.copyTextureToTexture=function(v,N,Z=null,G=null,H=0,_e=0){let ye,me,Se,we,Oe,ke,Me,Ke,gt,at=v.isCompressedTexture?v.mipmaps[_e]:v.image;if(Z!==null)ye=Z.max.x-Z.min.x,me=Z.max.y-Z.min.y,Se=Z.isBox3?Z.max.z-Z.min.z:1,we=Z.min.x,Oe=Z.min.y,ke=Z.isBox3?Z.min.z:0;else{let ft=Math.pow(2,-H);ye=Math.floor(at.width*ft),me=Math.floor(at.height*ft),v.isDataArrayTexture?Se=at.depth:v.isData3DTexture?Se=Math.floor(at.depth*ft):Se=1,we=0,Oe=0,ke=0}G!==null?(Me=G.x,Ke=G.y,gt=G.z):(Me=0,Ke=0,gt=0);let nt=he.convert(N.format),It=he.convert(N.type),ve;N.isData3DTexture?(K.setTexture3D(N,0),ve=O.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(K.setTexture2DArray(N,0),ve=O.TEXTURE_2D_ARRAY):(K.setTexture2D(N,0),ve=O.TEXTURE_2D),g.activeTexture(O.TEXTURE0),g.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,N.flipY),g.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),g.pixelStorei(O.UNPACK_ALIGNMENT,N.unpackAlignment);let Ot=g.getParameter(O.UNPACK_ROW_LENGTH),Ye=g.getParameter(O.UNPACK_IMAGE_HEIGHT),$t=g.getParameter(O.UNPACK_SKIP_PIXELS),gn=g.getParameter(O.UNPACK_SKIP_ROWS),kn=g.getParameter(O.UNPACK_SKIP_IMAGES);g.pixelStorei(O.UNPACK_ROW_LENGTH,at.width),g.pixelStorei(O.UNPACK_IMAGE_HEIGHT,at.height),g.pixelStorei(O.UNPACK_SKIP_PIXELS,we),g.pixelStorei(O.UNPACK_SKIP_ROWS,Oe),g.pixelStorei(O.UNPACK_SKIP_IMAGES,ke);let Ai=v.isDataArrayTexture||v.isData3DTexture,tt=N.isDataArrayTexture||N.isData3DTexture;if(v.isDepthTexture){let ft=q.get(v),Vn=q.get(N),rt=q.get(ft.__renderTarget),Gn=q.get(Vn.__renderTarget);g.bindFramebuffer(O.READ_FRAMEBUFFER,rt.__webglFramebuffer),g.bindFramebuffer(O.DRAW_FRAMEBUFFER,Gn.__webglFramebuffer);for(let Ei=0;Ei<Se;Ei++)Ai&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,q.get(v).__webglTexture,H,ke+Ei),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,q.get(N).__webglTexture,_e,gt+Ei)),O.blitFramebuffer(we,Oe,ye,me,Me,Ke,ye,me,O.DEPTH_BUFFER_BIT,O.NEAREST);g.bindFramebuffer(O.READ_FRAMEBUFFER,null),g.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(H!==0||v.isRenderTargetTexture||q.has(v)){let ft=q.get(v),Vn=q.get(N);g.bindFramebuffer(O.READ_FRAMEBUFFER,C),g.bindFramebuffer(O.DRAW_FRAMEBUFFER,D);for(let rt=0;rt<Se;rt++)Ai?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ft.__webglTexture,H,ke+rt):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ft.__webglTexture,H),tt?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Vn.__webglTexture,_e,gt+rt):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Vn.__webglTexture,_e),H!==0?O.blitFramebuffer(we,Oe,ye,me,Me,Ke,ye,me,O.COLOR_BUFFER_BIT,O.NEAREST):tt?O.copyTexSubImage3D(ve,_e,Me,Ke,gt+rt,we,Oe,ye,me):O.copyTexSubImage2D(ve,_e,Me,Ke,we,Oe,ye,me);g.bindFramebuffer(O.READ_FRAMEBUFFER,null),g.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else tt?v.isDataTexture||v.isData3DTexture?O.texSubImage3D(ve,_e,Me,Ke,gt,ye,me,Se,nt,It,at.data):N.isCompressedArrayTexture?O.compressedTexSubImage3D(ve,_e,Me,Ke,gt,ye,me,Se,nt,at.data):O.texSubImage3D(ve,_e,Me,Ke,gt,ye,me,Se,nt,It,at):v.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,_e,Me,Ke,ye,me,nt,It,at.data):v.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,_e,Me,Ke,at.width,at.height,nt,at.data):O.texSubImage2D(O.TEXTURE_2D,_e,Me,Ke,ye,me,nt,It,at);g.pixelStorei(O.UNPACK_ROW_LENGTH,Ot),g.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Ye),g.pixelStorei(O.UNPACK_SKIP_PIXELS,$t),g.pixelStorei(O.UNPACK_SKIP_ROWS,gn),g.pixelStorei(O.UNPACK_SKIP_IMAGES,kn),_e===0&&N.generateMipmaps&&O.generateMipmap(ve),g.unbindTexture()},this.initRenderTarget=function(v){q.get(v).__webglFramebuffer===void 0&&K.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?K.setTextureCube(v,0):v.isData3DTexture?K.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?K.setTexture2DArray(v,0):K.setTexture2D(v,0),g.unbindTexture()},this.resetState=function(){z=0,V=0,X=null,g.reset(),xe.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ge._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ge._getUnpackColorSpace()}};var{sin:Ze,cos:pt,abs:Sv,max:Tl,min:bg,sqrt:Ch,exp:Mv,hypot:bv,PI:wg}=Math,On=i=>Tl(0,bg(1,i)),Re=(i,e,t)=>{let n=On((t-i)/(e-i));return n*n*(3-2*n)},li=(i,e,t)=>i+(e-i)*t,wi=1800;function Rh(){let i=new Dt(360/wg*Math.atan(400/wi),2,10,6500);return i.position.z=wi,i}function Ih(i,e,t,n,s,r){let a=new hn(n,s,e,t),o=a.attributes.position;o.setUsage(Ko);let c=new Et(new Float32Array(o.count),1);a.setAttribute("height3",c);let l=new vt({side:Vt,uniforms:{art:{value:i},clock:{value:0},skin:{value:r}},vertexShader:"attribute float height3; varying vec2 uv0; varying float relief; void main(){relief=height3;uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D art;uniform float clock,skin; varying vec2 uv0; varying float relief;
   void main(){vec4 col=texture2D(art,uv0); if(col.a<0.006) discard;
    vec2 q=vec2(uv0.x*2.,1.-uv0.y);
    float c=sin(q.x*21.+sin(q.y*24.+clock)*1.72+clock*1.12+relief*4.)+sin(q.y*29.-q.x*4.+sin(q.x*24.+clock)*1.93-clock*.87);
    float line=pow(max(0.,1.-abs(c)*.58),9.);
    vec3 water=vec3(.21,.8,1.)*col.a*(.072+.061*skin);
    col.rgb+=water*line*(.22+.77*relief+.27*uv0.y);
    gl_FragColor=col;}`}),u=new Tt(a,l);u.frustumCulled=!1;let f=new Un;return f.add(u),{scene:f,n:e,m:t,W:n,H:s,pos:o,norm:c,mat:l}}function Ph(i){let n=Ih(i,156,72,1774,887,1),s=[],r=[417,345,310,272,238,210,185,173,164,162,163,169,192,222,242,237,157,111,100],a=[461,508,535,568,590,598,594,585,571,547,520,500,476,446,398,344,224,153,120],o=(l,u)=>{let f=Math.floor(u/100);return li(l[f],l[f+1],u/100-f)},c=[];for(let l=0;l<=156;l++){let u=1774*l/156,f=(o(r,u)+o(a,u))*.5,h=(o(a,u)-o(r,u))*.5;c.push({x:u,cy:f,rad:h,drive:Re(620,1590,u),fluke:Re(1370,1640,u)});for(let m=0;m<=72;m++){let _=m*887/72,S=(_-f)/h,p=Re(896,1030,u)*Re(390+.16*(u-925),485+.12*(u-925),_)*Re(460,550,_+Re(930,1030,u)*39),d=Ch(Tl(0,1-S*S)),E=h*.83*d,P=Re(0,350,u-965);s.push({idx:m*157+l,y:_,relief:li(d,.66,p),z:E,fin:p,l:P,tip:Re(220,85,_)*Re(1350,1530,u),dx:u-958,dy:_-437})}}return n.animate=l=>{let{time:u,nose:f,level:h,ws:m,pass:_,phase:S,swim:p}=l;n.mat.uniforms.clock.value=u;let d=p*1.14+1.16,E=.224*Ze(d*.72-1.52)-.05,P=.224*Ze(d*.72-1.85),y=.026*Ze(d-.2)-.017+.065*Re(.54,.89,S),M=0,b=0,R=0;for(let L=0;L<=156;L++){let U=c[L],w=d-U.x*.0046,I=y+.285*U.drive*Ze(w)+.1*U.fluke*Ze(w-.6),C=.09*Ze(.52*d)+.31*U.drive*Ze(.54*d-U.x*.0022);if(L>0){let D=11.371794871794872;M+=D*pt(I)*pt(C),b+=D*Ze(I),R+=D*pt(I)*Ze(C)}U.X=M,U.Y=b,U.Z=R,U.theta=I,U.yaw=C}let x=c[84],T=-140+180*_;for(let L=0,U=0;L<=156;L++){let w=c[L],I=pt(w.theta),C=Ze(w.theta),D=pt(w.yaw),z=Ze(w.yaw);for(let V=0;V<=72;V++,U++){let X=s[U],k=X.y-w.cy,W=1-X.z*m/(wi-T),Q=w.X-k*C-X.z*z,ge=w.Y+w.cy-420+k*I,ue=w.Z+X.z*D;if(X.fin>0){let re=E-.065*X.l*pt(.72*d-2.35),de=Ze(re),se=pt(re),Fe=se*X.dx-de*X.dy,dt=de*X.dx+se*X.dy;Q=li(Q,x.X+(Fe+4)*pt(P),X.fin),ge=li(ge,x.Y+17+dt,X.fin),ue=li(ue,x.Z+157+Fe*Ze(P)+42*X.l,X.fin)}if(X.tip>0){let re=.16*Ze(d-7.6),de=w.x-1566;ge+=X.tip*de*Ze(re),ue+=X.tip*de*.37*pt(re)}let He=li(X.z,157,X.fin),Ce=T+ue*m,Ne=f-800+m*Q,J=400-(h+ge*m),$=1-(T+He*m)/wi;if(n.pos.setXYZ(X.idx,Ne*$,J*$,Ce),n.norm.setX(X.idx,X.relief),L===54&&V===26){let re=$/(1-Ce/wi);l.eye=[800+Ne*re+4,400-J*re+3]}}}n.pos.needsUpdate=!0,n.norm.needsUpdate=!0},n}function Lh(i){i.linX=578,i.linY=472,i.linScale=i.body*.397}function Dh(i){let e=76,t=96,n=Ih(i,e,t,1122,1402,0),s=[];for(let r=0;r<=t;r++)for(let a=0;a<=e;a++){let o=a*1122/e,c=r*1402/t,l=Re(551,314,o)*Re(292,211,c),u=Re(647,754,o)*Re(99,185,c),f=Re(788,882,o),h=Re(500,401,o)*Re(323,482,c)*Re(890,771,c),m=Re(638,823,c)*(1-h),_=Re(792,1029,c),S=99*Ch(Tl(0,1-((o-568)/153)**2))*(1-Re(555,792,c))+64*h-72*u+Re(610,945,c)*76*Re(644,414,o);s.push({x:o,y:c,z:S,hair:l,arm:u,el:f,left:h,leg:m,knee:_}),n.norm.setX(r*(e+1)+a,.32+.62*S/112)}return n.animate=r=>{let a=r.time,o=r.swim,c=r.phase,l=r.linScale,u=pt(r.angle),f=Ze(r.angle),[h,m]=r.heart;n.mat.uniforms.clock.value=a;let _=Re(.239,.48,c)*(1-Re(.539,.731,c)),p=.21+.252*(Re(.47,.53,c)*(1-Re(.54,.66,c)))-.159*_+.059*Ze(a*1.29+.5),d=.086*Ze(a*.9-.195)+.092*(1-_),E=.109*Ze(o*.75)+.12*(1-r.pass),P=.123*Ze(o*.8+.6)-.15*(1-r.pass),y=-.155*Ze(o*.8-.8),M=.126*pt(o*.68),b=.071*Ze(o*.45),R=pt(p),x=Ze(p),T=pt(p+d),L=Ze(p+d),U=0;for(let w of s){let{x:I,y:C,z:D,hair:z,arm:V,el:X,left:k,leg:W,knee:Q}=w;if(V){let de=I-651,se=C-325;I+=V*((R-1)*de-x*se+X*((T-R)*(I-841)-(L-x)*(C-382))),C+=V*(x*de+(R-1)*se+X*((L-x)*(w.x-841)+(T-R)*(w.y-382))),D+=V*de*.24*(_-.6)}if(k){let de=I-468,se=C-369;I+=k*(de*(pt(E)-1)-Ze(E)*se),C+=k*(se*(pt(E)-1)+Ze(E)*de),D+=k*se*.21*pt(o*.71)}if(W){let de=I-529,se=C-682;I+=W*(de*(pt(P)-1)-se*Ze(P)-Q*(se-218)*Ze(y)),C+=W*(se*(pt(P)-1)+de*Ze(P)+Q*(de+67)*Ze(y)),D+=W*Q*(se-216)*M}if(z){let de=Ze(a*1.73+(I-340)*.013);C+=z*23*de,I-=z*9*pt(a*1.7+C*.04),D+=z*43*de}let ge=I-r.linX,ue=C-r.linY,He=(ge*pt(b)+D*Ze(b))*l,Ce=ue*l,Ne=(D*pt(b)-ge*Ze(b))*l,J=1-w.z*l/wi,$=(h-800+u*He-f*Ce)*J,re=(400-m-f*He-u*Ce)*J;if(n.pos.setXYZ(U++,$,re,Ne),Math.abs(w.x-1106)<7&&Math.abs(w.y-192)<7.3){let de=1/(1-Ne/wi);r.hand=[800+$*de,400-re*de]}}n.pos.needsUpdate=!0},n}var{sin:en,cos:Ha,PI:Tg,exp:Ev}=Math;function Ag(i=77){return()=>((i=Math.imul(1664525,i)+1013904223|0)>>>0)/4294967296}function Nh(i,e,t){let n=new Un,s=Ag(),r=970,a=[];for(let _=0;_<r;_++){let S=s()*1420-760,p=_<128?3+14*Math.pow(s(),3):_<252?1.3+s()*2:s()**3*1.33+.56,d=s(),E=_>=700?2:_%8===0?1:0;a.push({z:S,x:s()*2290-350,y:s()*1e3,spd:s()*25+21+2*p,r:p,seed:d,type:E})}let o=new Yt,c=new Et(new Float32Array(r*3),3),l=new Et(new Float32Array(r*3),3);o.setAttribute("position",c),o.setAttribute("glint",l);let u=new vt({transparent:!0,depthWrite:!1,depthTest:!1,blending:ii,uniforms:{scale:{value:t},time:{value:0}},vertexShader:`attribute vec3 glint;uniform float scale;varying vec3 B;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;B=glint;
     gl_PointSize=max(1.,2.6*scale*glint.x*1950./(-p.z));}`,fragmentShader:`varying vec3 B;uniform float time;
    void main(){
     vec2 v=gl_PointCoord*2.-1.;
     v.y*=1.08+.09*sin(time*3.+B.z*7.);
     float r=length(v);
     float a=1.-smoothstep(.63,.83,r);
     float arc=exp(-pow(abs(r-.714)*15.,2.));
     float gleam=exp(-pow(length(v+vec2(.26,.49))*6.,2.));
     float bottom=exp(-pow(length(v-vec2(.37,.46))*4.,2.));
     float size=smoothstep(1.1,3.3,B.x);
     vec3 color=mix(vec3(.62,.9,1.),vec3(1.,.86,.65),smoothstep(.85,.96,B.z));
     float k=.062*a+arc*(.49+.41*abs(v.y)+v.x*.23)+gleam*1.3+bottom*.74;
     gl_FragColor=vec4(mix(color,vec3(1.),gleam),B.y*mix(a,k,size));}`}),f=new bs(o,u);f.renderOrder=3,f.frustumCulled=!1,n.add(f);let h=[[176,170,-52,55,1],[307,54,-155,50,0],[570,624,40,56,1],[865,724,80,83,0],[1414,545,316,102,1],[1198,62,-185,58,1],[96,382,240,48,0],[1530,330,-72,62,1]].map(([_,S,p,d,E],P)=>{let y=new hn(d,d*.81,12,6),M=new vt({side:Vt,transparent:!0,depthWrite:!1,uniforms:{art:{value:E?e:i},brightness:{value:0},curl:{value:0},offset:{value:new Xe(s()*.6,s()*.42+.04)},opacity:{value:0}},vertexShader:"varying vec2 v;uniform float curl;void main(){v=uv;vec3 p=position;p.z+=curl*(p.x*p.x+.31*p.y*p.y)*.007;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",fragmentShader:`varying vec2 v;uniform sampler2D art;uniform vec2 offset;uniform float brightness,opacity;
     void main(){vec3 tone=vec3(1.,.926,.82);
      if(gl_FrontFacing&&v.x>.044&&v.x<.956&&v.y>.17&&v.y<.95)tone=texture2D(art,offset+vec2(.34,.47)*v).rgb;
      gl_FragColor=vec4(tone*(vec3(.92,.98,1.)*brightness)+vec3(.0,.048,.074),opacity);}`}),b=new Tt(y,M);return n.add(b),{obj:b,x:_,y:S,z:p,w:d,i:P}});function m(_){let{time:S,pass:p,ocean:d,phase:E,heart:[P,y],swim:M}=_,b=Math.sin(Tg*d),R=Re(.15,.98,d);u.uniforms.time.value=S;for(let x=0;x<r;x++){let T=a[x],L=T.seed,U=L*7+S*.72,w=T.x+27*en(U)-M*13*(1+L*.4)+190,I=(T.y-S*T.spd+1e7)%1e3-100,C=T.z,D=(.36+.63*L)*(.82+.18*en(U*3+L*8))*R;if(T.type===1){let z=(S*(.12+L*.17)+T.y)%1;w=P+((x%3===0?-1:1)*(44+110*z)+en(U*3.2)*17)*(1+L*.44),I=y-280*z*z+12*en(U),C=38+L*305,D=p*.89*(1-z)*Re(0,.1,z)}else T.type===2&&(w=1600*(1.34-1.72*d)+(.55-I/800)*365+69*en(I*.012+M)+110*en(U*3.14),C=T.z*.35,I+=en(S*3+L*8)*28,D=b*(.19+.76*L));Math.abs(w-P)<80&&I<y-50&&I>y-179&&(D*=.16),c.setXYZ(x,w-800,400-I,C),l.setXYZ(x,T.r,D,L)}c.needsUpdate=l.needsUpdate=!0;for(let{obj:x,x:T,y:L,z:U,w,i:I}of h){let C=S*.56+I*2.099,D=en(C*.71),z=1-R,V=U+115*Ha(C*.86)-225*z,X=T-800+58*en(C*.86)-M*(4+I*.56)+77+z*575,k=400-L+29*Ha(C)+M*(I%2===1?3:-4)-z*179;x.position.set(X,k,V),x.rotation.set(.45+D*.77,1.01*Ha(C*.69+1)+z*4,.38*en(C+.69)+(I%2===0?-.23:.26)+z*1.74);let W=x.material.uniforms;W.curl.value=en(C*1.23),W.opacity.value=R*(.88+.105*en(I)),W.brightness.value=.83+.14*Ha(C*1.69)}}return{scene:n,update:m}}var Uh="varying vec2 U; void main(){U=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}",Fh=`
uniform sampler2D wet,dry,plain,girl,whale;
uniform float ocean,arrive,time,phase,pass,body,angle,energy,roll,nearby;
uniform vec2 heart,hand;
varying vec2 U;
const vec2 px=vec2(.000625,.00125);
const vec3 ice=vec3(.3,.91,1.);
const vec3 sun=vec3(1.,.72,.36);
const vec2 center=vec2(.5);
float sq(float x){return x*x;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float wave(vec2 p){
 return sin(p.x*1.27+sin(p.y*1.13+time*.76)*1.6-time*.91)+sin(p.y*1.34+cos(p.x*.93+time*.61)*1.38+time*.78);
}
float cell(vec2 p){
 float a=abs(wave(p)+.27*wave(p*2.3));
 return 1./(1.+100.*a*a);
}
vec4 fig(vec2 p){return texture2D(girl,vec2(p.x,1.-p.y));}
vec4 fish(vec2 p){return texture2D(whale,vec2(p.x,1.-p.y));}
float gauss(float r){return exp(-r*r);}
void main(){
 vec2 uv=U,P=U/px;
 float t=time;
 float q=wave(P*.012),qf=wave(P*.039);
 float fine=cell(P*.028+q*.31);
 vec2 currents=vec2(qf*.35+q,sin(qf+P.y*.018+t*.6)+q*.27);
 float front=uv.x+(uv.y-.55)*.228+q*.031+qf*.009+sin(uv.y*9.+time*.9)*.042-1.34+ocean*1.72;
 float edge=gauss(front*13.),edge2=gauss(front*38.);
 float flood=smoothstep(-.053,.045,front);
 vec2 bg0=uv;
 float kick=.25*edge+.75*sin(3.14159*ocean);
 vec2 roomuv=bg0-.5;
 roomuv.x*=2.;
 roomuv=rot(roll*.3*kick-edge*.03)*roomuv;
 roomuv.x*=.5;
 roomuv=roomuv*(1.-.12*kick)+.5+(edge*(22.*currents+vec2(24.,-5.))+ocean*currents*1.8)*px;
 vec3 a=texture2D(dry,vec2(roomuv.x,1.-roomuv.y)).rgb;
 float immersion=smoothstep(.39,.568,ocean);
 if(immersion>.0 && ocean<.99) a=mix(a,texture2D(plain,vec2(roomuv.x,1.-roomuv.y)).rgb,immersion);
 vec3 steel=vec3(.48,.78,.88);
 a=mix(a,a*steel+ice*fine*.28,clamp(1.45*ocean+edge,0.,1.));
 vec2 base=(uv-.5)*vec2(2.,1.);
 base=rot(roll)*base;
 vec2 wateruv=base*vec2(.5,1.)*(.982-.055*pass-.11*kick)+.5+vec2(cos(t*.32)*.004,.004*sin(t*.41)-.012*pass)+(currents*(.82+edge*12.))*px;
 vec3 b=texture2D(wet,vec2(wateruv.x,1.-wateruv.y)).rgb;
 // Photons travelling through the surface produce cool and warm caustics
 // with different spatial frequencies on the tilted boards and the ceiling.
 vec2 surf=vec2(P.x*.025+P.y*.011,P.y*.049);
 float plank=smoothstep(.65,.99,uv.y),glint=cell(surf+q*.49);
 float leftLamp=1.-smoothstep(.07,.26,uv.x);
 vec3 gold=mix(ice,sun,leftLamp);
 float sparks=pow(max(0.,sin(uv.x*32.+q*.24+1.6*t)),8.);
 float sunbeam=(uv.x-.183)/(uv.y+.27);
 float bands=sq(.5+.5*sin(26.*sunbeam-t*.45+q*.48))+.2*sq(.5+.5*cos(sunbeam*88.+t*.37));
 b+=gold*glint*(.051+.12*plank)*(.26+dot(b,vec3(.36,.49,.15)));
 b+=sun*bands*exp(-sq(sunbeam*2.3)-uv.y*3.)*.23;
 b+=ice*(sparks+glint)*.122*(1.-smoothstep(0.,.17,uv.y));
 b+=ice*sq(.5+.5*sin((uv.x+.67*uv.y)*49.+t*.38+q*.18))*exp(-sq((uv.x+.67*uv.y-.97)*5.5)-uv.y*2.)*.058;
 // Back-lit refraction on the boundary. The crossed surface follows the
 // actual moving silhouettes; nothing ever flips draw order.
 vec2 rel=rot(-angle)*(P-heart)/body;
 float waist=rel.y+rel.x*.12;
 float h=length(P-hand);
 float ca=gauss((waist-3.)/52.)*gauss((rel.x+12.)/120.);
 float field=ca*pass;
 vec2 delta=vec2(-currents.y,currents.x);
 vec2 dis=delta*px*(field*1.26+edge*4.5);
 vec4 w=fish(uv+dis);
 float appear=smoothstep(.61,.846,ocean);
 vec4 g=fig(uv+dis*.42)*appear;
 vec4 behind=fig(uv+dis*.42+px*vec2(-6.,-8.));
 vec3 inner=mix(b,b*vec3(.57,.71,.81),w.a*.34);
 vec3 wc=w.rgb*vec3(.83,.963,1.01)+vec3(.0,.035,.054)*w.a;
 wc+=ice*(.018+.064*glint)*w.a;
 float shadow=appear*behind.a*(1.-ca)*.32;
 vec3 world=inner*(1.-w.a)+wc*(1.-shadow);
 float lower=gauss((waist-6.)/93.)*gauss(rel.x/150.);
 float upperGuard=(1.-smoothstep(36.,67.,rel.x))*(.46+.54*smoothstep(-82.,-46.,rel.x));
 float d=waist-3.+q*4.2+qf*1.3+3.*sin(time*1.27+rel.x*.061);
 float band=(1.-smoothstep(25.,63.,abs(d)))*upperGuard*pass;
 float contact=band*w.a;
 float shine=.55*fine+.45*glint;
 float through=contact*(.71+.13*shine);
 vec3 shirt=g.rgb;
 shirt*=mix(vec3(.97,1.,1.02),vec3(.60,1.,1.04),lower*.76*pass);
 shirt+=g.a*ice*(.065*glint+lower*pass*(.02+.19*shine));
 vec3 film=wc*(.945+.07*shine)+ice*(.025+.09*shine)*w.a;
 vec3 subj=shirt*(1.-through)+film*through*g.a;
 vec3 scene=world*(1.-g.a)+subj;
 float outline=abs(fig(uv+vec2(2.6,.7)*px).a-fig(uv-vec2(2.6,.7)*px).a);
 float ridge=abs(fish(uv-vec2(.8,2.0)*px).a-fish(uv+vec2(.8,2.)*px).a);
 float fold=gauss((abs(d)-36.)/2.1)+.29*gauss((abs(d)-36.)/7.);
 float fold2=gauss((d+16.+sin(.097*rel.x+time)*2.)/1.15);
 float halo=gauss((rel.x+12.)/140.)*pass*upperGuard*w.a;
 vec3 lil=vec3(.52,1.,1.);
 scene+=lil*(.225*fold+.12*fold2+ca*(.037+.28*fine))*halo*(.24+.76*g.a);
 scene+=ice*outline*appear*(.028+.22*contact+.071*lower*pass);
 scene+=vec3(.45,.89,1.)*ridge*(.086+.51*lower*pass);
 scene+=mix(ice,sun,.62)*gauss(h/42.)*pass*(.12+.2*glint);
 scene+=ice*field*(.017+.059*energy);
 float rip=gauss((h-23.-q*2.5-5.*sin(time*3.))/1.13)+.55*gauss((h-47.-q*3.-7.*cos(time*3.))/1.6);
 scene+=vec3(1.,.846,.49)*nearby*(.238*gauss(h/19.)+rip*.268+.051*gauss(h/110.));
 scene+=mix(sun,ice,.5)*nearby*gauss(h/109.)*glint*.45;
 vec3 bg=mix(a,world,flood);
 scene=bg+scene-world;
 float bow=gauss((ocean-.583)/.137)*gauss((uv.x-.269)/.227);
 scene+=ice*bow*(.23+.54*glint+.096*q+.23*fine);
 scene+=vec3(.9,.995,1.)*bow*gauss((uv.y-.52)/.42)*.14;
 scene+=ice*(edge*(.21+.29*glint+.2*fine)+edge2*(.37+.38*fine));
 scene+=vec3(.75,1.,1.)*gauss(front*143.)*(.42+.21*qf);
 scene*=1.-.12*ocean*pow(length(base)*.87,3.);
 gl_FragColor=vec4(scene,1.);
}`;function Oh(i,e,t){let n=i.getContext("2d",{alpha:!1});if(!n)throw new Error("无法建立画布");let{sin:s,cos:r,max:a,min:o,PI:c}=Math,l=w=>(w=a(0,o(1,w)),w*w*(3-2*w)),u=document.createElement("canvas");u.width=472,u.height=300;let f=u.getContext("2d"),h=t,m=window.whaleBridge.background(),_=w=>{h=w,m=window.whaleBridge.background()},S=document.createElement("canvas");S.width=S.height=160;let p=S.getContext("2d"),d=p.createRadialGradient(80,80,0,80,80,80);d.addColorStop(0,"rgba(223,255,241,.9)"),d.addColorStop(.27,"rgba(117,237,254,.53)"),d.addColorStop(1,"rgba(69,179,229,0)"),p.fillStyle=d,p.fillRect(0,0,160,160);let E=[];for(let w=0;w<46;w++){let I=.7+1.46*(.5+.5*s(w*257.8));E.push([w*377.091%1620,w*141.38%860,I,2.4+w*13.81%9])}let P=[0,630];for(let w=668;w<1774;w+=38)P.push(w);P.push(1774);let y=new Float32Array(P.length),M=new Float32Array(P.length);function b(w){let I=1.14*w.swim+1.16,C=.026*s(I-.2)-.017+.065*l((w.phase-.54)/.35);y[0]=-10,M[0]=0;for(let D=1;D<P.length;D++){let z=P[D]-P[D-1],V=P[D]-z*.5,X=C+.283*l((V-620)/970)*s(I-V*.0046)+.094*l((V-1370)/270)*s(I-V*.0046-.62);y[D]=y[D-1]+z*r(X),M[D]=M[D-1]+z*s(X)}}function R(w,I,C,D){w.save(),w.translate(I.nose,I.level),w.scale(I.ws,I.ws);let z=I.swim*1.14+1.16,V=.12*s(z*.72-1.52),X=.039*s(z*.72-1.85);for(let k=1;k<y.length;k++){let W=P[k-1],Q=P[k]-W,ge=y[k-1],ue=y[k]-ge;if(I.nose+I.ws*y[k]<C||I.nose+I.ws*ge>D)continue;let He=(M[k]-M[k-1])/Q;w.save(),w.transform(ue/Q,He,0,1,ge,M[k-1]);let Ce=Q+(k===y.length-1?0:.85/I.ws);W<930||W>1520?w.drawImage(e.whale,W,0,Ce,887,0,-420,Ce,887):(w.drawImage(e.whale,W,0,Ce,552+.8,0,-420,Ce,552+.8),w.translate(0,132),w.transform(1,0,-V,1+X,0,0),w.drawImage(e.whale,W,552,Ce,335,0,0,Ce,335)),w.restore()}w.restore()}function x(w){let[I,C]=w.heart,D=w.body,z=w.time,V=2,X=w.linScale/D,k=-150,W=-75,Q=236,ge=150;f.setTransform(V,0,0,V,-V*k,-V*W),f.clearRect(k,W,Q,ge),f.save(),f.scale(1/D,1/D),f.rotate(-w.angle),f.translate(-I,-C),R(f,w,I-186*D,I+186*D),f.restore(),f.globalCompositeOperation="source-atop";let ue=f.createLinearGradient(0,-55,0,55);ue.addColorStop(0,"rgba(39,112,165,.22)"),ue.addColorStop(.45,"rgba(92,229,242,.14)"),ue.addColorStop(1,"rgba(80,215,243,.4)"),f.fillStyle=ue,f.fillRect(k,W,Q,ge);let He=$=>2-$*.116+4*s($*.058+z*2.13)+1.57*s($*.121+z*3.71);f.lineJoin="round";for(let $=0;$<5;$++){let re=[-30,35,-14,27,4][$];f.beginPath();for(let de=-150;de<=92;de+=4){let se=He(de)+re+s(z*1.76+de*.075+$*1.1)*($<2?1.4:2.46);de===-150?f.moveTo(de,se):f.lineTo(de,se)}f.lineWidth=$<2?8:2.65,f.strokeStyle="rgba(108,241,255,.28)",f.stroke(),f.lineWidth=$<2?1.67:.91,f.strokeStyle=$<2?"rgba(221,255,253,.94)":"rgba(182,253,255,.68)",f.stroke()}f.globalCompositeOperation="destination-in",f.drawImage(e.lin,-w.linX*X,-w.linY*X,e.lin.naturalWidth*X,e.lin.naturalHeight*X);let Ce=f.createLinearGradient(-148,0,82,0);Ce.addColorStop(0,"transparent"),Ce.addColorStop(.29,"#fff"),Ce.addColorStop(.76,"#fff"),Ce.addColorStop(1,"transparent"),f.fillStyle=Ce,f.fillRect(k,W,Q,ge);let Ne=3+s(z*2.13)*3,J=f.createLinearGradient(-8,Ne-64,8,Ne+64);J.addColorStop(0,"transparent"),J.addColorStop(.23,"#fff"),J.addColorStop(.78,"#fff"),J.addColorStop(1,"transparent"),f.fillStyle=J,f.fillRect(k,W,Q,ge),f.globalCompositeOperation="source-over",n.save(),n.translate(I,C),n.rotate(w.angle),n.scale(D,D),n.globalAlpha=w.pass*.82,n.drawImage(u,k,W,Q,ge),n.globalCompositeOperation="lighter",n.globalAlpha=(.123+.084*w.energy)*w.pass,n.drawImage(S,-124,Ne-53,199,106),n.restore(),n.save(),n.globalCompositeOperation="lighter",n.globalAlpha=(.23+.08*s(3.23*z))*w.pass,n.drawImage(S,w.hand[0]-52,w.hand[1]-49,104,98),n.restore()}function T(w,I){n.save(),n.globalCompositeOperation="lighter";let C=n.createLinearGradient(0,0,0,510);C.addColorStop(0,"rgba(255,230,163,.155)"),C.addColorStop(1,"rgba(239,244,212,0)"),n.fillStyle=C;for(let D=0;D<7;D++){let z=250+17*D+10*s(w*.36+D*1.69),V=z+(D-2.6)*67;n.globalAlpha=.32+.28*r(w*.56+D*1.92),n.beginPath(),n.moveTo(z,0),n.lineTo(z+19,0),n.lineTo(V+79,510),n.lineTo(V-45,510),n.closePath(),n.fill()}n.globalAlpha=.143+.057*I,n.strokeStyle="#a2edff",n.beginPath();for(let D=0;D<13;D++){let z=(D*751+51*s(w*.74+D))%1610,V=23+s(2*D+w*.83)*16;n.moveTo(z,V),n.bezierCurveTo(z+28,V+11,z+64,V-13,z+125,V+2*r(1.33*w+D))}n.lineWidth=1.38,n.stroke(),n.restore()}function L(w){let I=w.time;n.save(),n.globalCompositeOperation="lighter";for(let C=0;C<E.length;C++){let[D,z,V,X]=E[C],k=D+19*r(I*.43+X)+18*s(I*.55+C)+10*w.energy,W=z-I*X+9*r(C+I*.82),Q=W-860*Math.floor(W/860)-24;n.globalAlpha=.24+.16*s(I*.88+X),n.drawImage(S,k-V*2.3,Q-V*2.3,V*4.6,V*4.6)}n.restore()}function U(w){let I=w.time,C=a(0,o(1,w.ocean)),D=s(c*C);if(n.setTransform(i.width/1600,0,0,i.height/800,0,0),C<1){n.save(),n.translate(800,400);let X=1+D*.094;n.scale(X,X),n.rotate(-.012*D),n.drawImage(h,-800,-400,1600,800),C>.39&&(n.globalAlpha=l((C-.39)/.178),n.drawImage(m,-800,-400,1600,800),n.globalAlpha=1),C>0&&(n.fillStyle="rgba(6,64,103,"+.5*C+")",n.fillRect(-800,-400,1600,800)),n.restore()}if(C<=0)return;n.save();let z;if(C<1){let X=W=>1600*(1.34-1.72*C-(W/800-.55)*.228)+52*s(W*.011+I*.87)+26*s(W*.024+r(.017*W+I*.72))+9*r(W*.064+I*2.4)+3*s(W*.19+I*3);z=new Path2D,z.moveTo(X(-16),-16);for(let W=-8;W<=816;W+=8)z.lineTo(X(W),W);let k=new Path2D(z);k.lineTo(1620,816),k.lineTo(1620,-16),k.closePath(),n.clip(k)}n.save(),n.translate(800+5*r(I*.32),400+4*s(I*.41)+7*w.pass);let V=1.028+.065*w.pass+.105*D;if(n.scale(V,V),n.rotate(.006*s(I*.39)-.018*w.pass),n.drawImage(e.sea,-800,-400,1600,800),n.restore(),T(I,w.pass),b(w),R(n,w,0,1600),n.restore(),n.save(),n.globalAlpha=l((C-.64)/.24),n.translate(w.heart[0],w.heart[1]),n.rotate(w.angle),n.scale(w.linScale,w.linScale),n.drawImage(e.lin,-w.linX,-w.linY),n.restore(),w.pass>.002){let X=(1101-w.linX)*w.linScale,k=(194-w.linY)*w.linScale,W=w.heart[0]+r(w.angle)*X-s(w.angle)*k,Q=w.heart[1]+s(w.angle)*X+r(w.angle)*k;w.hand=[W,Q];let ge=Math.hypot(w.nose+608*w.ws-W-66,w.level+(-97+M[1])*w.ws-Q+12);if(w.nearby=1-l((ge-15)/88),x(w),w.nearby>.01){n.save(),n.globalCompositeOperation="lighter",n.strokeStyle="#ffce79";for(let ue=0;ue<2;ue++)n.globalAlpha=w.nearby*(.48-.18*ue),n.lineWidth=1.5,n.beginPath(),n.arc(W,Q,19+13*ue+4*s(I*3+ue),0,c*2),n.stroke();n.restore()}}if(L(w),z){n.save(),n.lineJoin="round",n.globalCompositeOperation="lighter";for(let[X,k]of[[100,.055],[45,.095],[17,.13],[5,.24],[1.75,.66]])n.strokeStyle="rgba(121,233,254,"+k+")",n.lineWidth=X,n.stroke(z);n.restore()}}return{draw:U,reset:_}}var{sin:es,cos:Uv,min:Fv,max:Ov,abs:Bv,PI:Eg}=Math,Bn=[[0,2040],[.09,1680],[.17,1130],[.245,763],[.313,522],[.404,287],[.494,120],[.546,-4],[.665,-600],[.786,-1260],[.918,-1980],[1,-2320]];function Cg(i){let e=1;for(;e<Bn.length-1&&i>Bn[e][0];)e++;let[t,n]=Bn[e-1],[s,r]=Bn[e],a=s-t,o=On((i-t)/a),c=u=>(Bn[u][1]-Bn[u-1][1])/(Bn[u][0]-Bn[u-1][0]),l=u=>u<=0?c(1):u===Bn.length-1?c(u):2/(1/c(u)+1/c(u+1));return li(n,r,o*o*(3-2*o))+a*o*(o-1)*((o-1)*l(e-1)+o*l(e))}function Bh(i,e,t,n=0){let s=Re(.018,.176,i)*(1-Re(.879,.989,i)),r=Re(.14,.42,i)*(1-Re(.61,.88,i)),a=Re(.27,.532,i)*(1-Re(.532,.75,i)),o=Re(.28,.339,i)*(1-Re(.666,.795,i)),c=i*22+e*.2,l=Cg(i),u=330+13*es(c*.76)-13*r+26*Re(.62,.83,i);u+=n*Re(.14,.241,i)*(1-Re(.69,.82,i));let f=.81+.139*a+.079*r,h=418+94*Re(.19,.32,i)-54*a+118*Re(.57,.88,i)+10*es(e*.39+.21),m=330+130*(1-Re(.044,.242,i))+17*es(e*.79+.61)-30*a+108*Re(.78,.979,i),_=.82+.16*r+.128*a-.13*Re(.77,.956,i),S=.045*es(e*.6)-.118*(1-r)+.063*r+.038*Re(.58,.83,i),p=.009*es(e*.41)+.019*es(i*Eg*2),d={phase:i,time:e,energy:t,pass:o,ocean:s,swim:c,nose:l,level:u,ws:f,angle:S,body:_,heart:[h,m],hand:[h+212*_,m-99*_],roll:p,arrive:Re(.03,.185,i)*(1-Re(.854,.975,i))};return Lh(d),d}function ts(i){let e=new Nt(i);return e.premultiplyAlpha=!0,e.needsUpdate=!0,e}function Rg(i,e,t,n){let s=new ka({canvas:i,context:n,alpha:!1,antialias:!1,preserveDrawingBuffer:!0});s.setSize(i.width,i.height,!1),s.autoClear=!1,s.setClearColor(0,0),s.sortObjects=!1;let r=i.width,a=i.height,o=Rh(),c=new vi,l=ts(t),u=ts(window.whaleBridge.background()),f=ts(e.sea),h=Dh(ts(e.lin)),m=Ph(ts(e.whale)),_=[h,m].map(()=>new Ut(r,a,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1,minFilter:xt,magFilter:xt})),S={},p=Nh(l,ts(document.getElementById("bg-river")),r/1600);for(let[M,b]of Object.entries({dry:l,plain:u,wet:f,girl:_[0].texture,whale:_[1].texture,heart:[0,0],hand:[0,0],nearby:0}))S[M]={value:b};let d=["time","energy","ocean","arrive","phase","pass","angle","roll","body"];for(let M of d)S[M]={value:0};let E=new Un,P=new Tt(new hn(2,2),new vt({vertexShader:Uh,fragmentShader:Fh,uniforms:S,depthWrite:!1,depthTest:!1}));P.frustumCulled=!1,E.add(P);function y(M){if(n.isContextLost())throw Error("WebGL lost");for(let b of d)S[b].value=M[b];for(let b=0;b<2;b++){let R=b===0?h:m;s.setRenderTarget(_[b]),s.clear(),!(b===0&&M.arrive<.001||b===1&&(M.phase<.084||M.phase>.95))&&(R.animate(M),s.render(R.scene,o))}if(M.eye){let b=M.eye[0]-M.hand[0],R=M.eye[1]-M.hand[1];M.nearby=(1-Re(17,72,Math.hypot(b-66,R+12)))*M.pass}S.nearby.value=M.nearby||0,S.heart.value=M.heart,S.hand.value=M.hand,s.setRenderTarget(null),s.clear(),s.render(E,c),M.ocean>1e-4&&(p.update(M),s.render(p.scene,o))}return{draw:y,reset(M){l.image=M,l.needsUpdate=!0,u.image=window.whaleBridge.background(),u.needsUpdate=!0}}}function Al(i,e,t,n=!1){let s;try{s=!n&&i.getContext("webgl2",{alpha:!1,antialias:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"})}catch(r){}return s?(i.dataset.mode="three",Rg(i,e,t,s)):(i.dataset.mode="lite",Oh(i,e,t))}var Ct=i=>document.getElementById(i),Tn=window.__WHALE_TEST,Il=window.whaleBridge,Ya=window.DreamSound,nn=Ct("tide"),Pl={},Ig=Ct("seaHelp"),An=Ct("seaProof"),ss=Ct("latest"),Vs=nn.querySelector(".seaWait"),El=Ct("stage"),Gt=Ct("scene"),Wa=null,is=null,At,Cl=0,Ti=!1,Xa=0,rs=0,Za=0,tn=0,En=0,ns=0,qa=0,zn=!1,je=null,Cn=null,hi=!1,Ll=0,Gs=-1,Dl=0;function Nl(){return Wa||(Wa=Promise.all(Object.entries(window.__oceanArt).map(([i,e])=>new Promise((t,n)=>{let s=new Image;s.onload=()=>{Pl[i]=s,t()},s.onerror=n,s.src=e}))).catch(i=>{throw Wa=null,i})),Wa}function Ja(){if(!Tn)try{At||(At=new(window.AudioContext||window.webkitAudioContext)),At.state==="suspended"&&At.resume().catch(()=>{})}catch(i){}}window.addEventListener("click",i=>{i.target.closest("#whaleDoor,#whaleAgain")&&(Ja(),Nl().catch(()=>{}))},!0);Ct("begin").addEventListener("click",()=>setTimeout(()=>Nl().catch(()=>{}),450));function zh(){let i=Il.volume();i!==Gs&&(Gs=i,Ya.volume(i))}function Hs(i,e=4.4){Ig.textContent=i,Ll=ns+e,nn.classList.remove("hush")}function ci(i){zn=i,Ct("driftIcon").setAttribute("d",i?"M6 4L19 12 6 20Z":"M8 5v14m8-14v14"),Ct("drift").setAttribute("aria-label",i?"继续":"暂停"),i?Hs("左右拖动，上下调高度　·　轻触继续",3.6):Ll=0}function kh(){let i=Gt.cloneNode(!1);Gt.replaceWith(i),Gt=i,is=Al(Gt,Pl,El,!0)}function Rl(i,e,t=.18){var s;let n=Bh(i,e,t,Xa);try{is.draw(n)}catch(r){if(Gt.dataset.mode==="lite")throw r;console.warn("切换到轻量画面",r),kh(),is.draw(n)}return Za=(s=n.nearby)!=null?s:1-Re(.016,.04,Math.abs(.52-tn)),[n.ocean,n.pass,On((n.nose+536*n.ws)/1600),t]}function Vh(i){if(!hi||Tn||!Ti)return;Dl=requestAnimationFrame(Vh);let e=Math.max(0,Math.min(.115,(i-qa)/1e3));if(qa=i,zh(),document.hidden||!An.hidden)return;ns+=e;let t=tn;Xa+=(rs-Xa)*(1-Math.exp(-e*13)),!zn&&!je&&(En=On(En+e/24)),tn+=(En-tn)*(1-Math.exp(-e*(je?18:16)));let n=On(Math.abs(tn-t)/(Math.max(.001,e)*.22)),s=Rl(tn,ns,n);At&&Ya.update(ns,...s);let r=Za>.37;nn.classList.toggle("resonance",r),!zn&&!je&&!Cn&&tn>.273&&t<=.273&&Hs("指尖泛起金色水纹时，按下快门",3.5),nn.classList.toggle("hush",ns>=Ll||!!je),tn>=.999&&!zn&&!je&&Ws()}async function Gh(){if(hi||!Il.enter())return;let i=++Cl;hi=!0,Ti=!1,ns=tn=En=Xa=rs=Za=0,Cn=je=null,zn=!1,An.hidden=ss.hidden=!0,Vs.textContent="听见水声了吗",nn.hidden=!1,nn.className="loading",Ja();try{if(await Nl(),i!==Cl)return;if(is)is.reset(El);else{let e=Tn?innerWidth:Math.min(1920,Math.max(960,Math.round(Gt.getBoundingClientRect().width*Math.min(2,window.devicePixelRatio||1))));Gt.width=Math.ceil(e/2)*2,Gt.height=Gt.width/2;try{is=Al(Gt,Pl,El,!!(Tn!=null&&Tn.lite))}catch(t){console.warn(t),kh()}}if(Rl(0,0,0),Tn&&(Tn.seek=Rl),At&&!Tn){Gs=-1,zh();try{Ya.start(At)}catch(e){console.warn(e)}}Ti=!0,nn.className="",ci(!1),Hs("左右拖动鲸，上下调高度　·　轻触停住",5.7),qa=performance.now(),Tn||(Dl=requestAnimationFrame(Vh))}catch(e){console.error(e),Vs.textContent="照片加载失败，轻触重试",Vs.onclick=()=>{Vs.onclick=null,Ws(),Gh()}}}function Ws(){hi&&(Cl++,hi=Ti=!1,Vs.onclick=null,cancelAnimationFrame(Dl),At&&Ya.stop(),nn.hidden=!0,An.hidden=ss.hidden=!0,je=null,Il.exit(Cn),Cn=null)}function Hh(){var e,t;if(!Ti||!An.hidden)return;je=null;let i=Gt.toDataURL("image/jpeg",.978);if(!(i.length<2e3)){if(Cn=i,ss.firstChild.src=Cn,ss.hidden=!1,(t=(e=Ct("paperFlash")).animate)==null||t.call(e,[{opacity:.62},{opacity:0}],{duration:275}),At&&At.state==="running"&&Gs>0){let n=At.sampleRate*.085|0,s=At.createBuffer(1,n,At.sampleRate),r=s.getChannelData(0);for(let o=0;o<n;o++){let c=o/At.sampleRate;r[o]=(Math.random()-.5)*Math.exp(-(c%.044)*180)*Gs*.41}let a=At.createBufferSource();a.buffer=s,a.connect(At.destination),a.start()}Hs(Za>.28?"拍到了　·　回到照片墙可以再看":"回到照片墙可以再看　·　重拍会替换",3.2)}}function Pg(){Cn&&(je=null,An.hidden=!1,An.querySelector("img").src=Cn,Ct("download").href=Cn)}Ct("discard").onclick=()=>{An.hidden=!0,Cn=null,ss.hidden=!0,Hs("调整位置，再按快门")};ss.onclick=Pg;Ct("keep").onclick=Ct("toRoom").onclick=Ws;Ct("expose").onclick=Hh;Ct("drift").onclick=()=>ci(!zn);nn.addEventListener("pointerdown",i=>{!Ti||i.target!==Gt||je||i.button!==0||(i.cancelable&&i.preventDefault(),Ja(),Gt.setPointerCapture(i.pointerId),je={id:i.pointerId,x:i.clientX,y:i.clientY,base:rs,begin:tn,width:Gt.getBoundingClientRect().width,moved:!1,since:performance.now()},En=tn)});nn.addEventListener("pointermove",i=>{if(!je||i.pointerId!==je.id)return;let e=je.x-i.clientX;if(!je.moved&&Math.hypot(e,i.clientY-je.y)<4)return;je.moved=!0,rs=Math.max(-118,Math.min(150,je.base+(i.clientY-je.y)*1600/je.width));let t=je.begin+.86*e/je.width;En=On(t),t!==En&&(je.begin=En,je.x=i.clientX)});function Lg(i){if(!je||i.pointerId!==je.id)return;let e=je;je=null,i.type==="pointerup"&&!e.moved&&performance.now()-e.since<370?ci(!zn):ci(!0)}for(let i of["pointerup","pointercancel","lostpointercapture"])nn.addEventListener(i,Lg);window.addEventListener("blur",()=>{hi&&je&&(je=null,ci(!0))});document.addEventListener("visibilitychange",()=>{!hi||!At||(document.hidden?At.suspend().catch(()=>{}):(qa=performance.now(),Ja()))});window.addEventListener("keydown",i=>{if(!hi)return;let e=i.code;if(!(e==="KeyM"||e==="KeyF"||i.target.matches("#audioPanel input")&&e!=="Escape")&&!(e==="Escape"&&!Ct("audioPanel").hidden)){if(e==="Tab"){i.stopPropagation();return}if((e==="Enter"||e==="Space")&&i.target.matches("button,a")&&nn.contains(i.target)){i.stopPropagation();return}if(!(i.metaKey||i.ctrlKey||i.altKey)){if(i.preventDefault(),i.stopImmediatePropagation(),e==="Escape"){if(!An.hidden){An.hidden=!0;return}Ws();return}!Ti||!An.hidden||(e==="ArrowDown"||e==="ArrowUp"?(ci(!0),rs=Math.max(-118,Math.min(150,rs+(e==="ArrowDown"?8:-8)))):e==="ArrowLeft"||e==="ArrowRight"?(ci(!0),En=On(En+(e==="ArrowLeft"?1:-1)*(i.shiftKey?.043:.011))):i.repeat||((e==="KeyC"||e==="Enter")&&Hh(),(e==="Space"||e==="KeyP")&&ci(!zn)))}}},!0);window.tide={open:Gh,close:Ws,get progress(){return tn},get paused(){return zn}};})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
