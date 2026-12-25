/**
 * NJ Studio OS v7.1 — IllustratedStage Visual Engine Module
 * Ported from petergyang/video-explainer (MIT licence) as a standalone optional module.
 *
 * Provides:
 *   - window.StoryBrush  : deterministic 2D noise, paper grain, gouache fill,
 *                          pastel/crayon fill, sinusoidal striped fabric ribbing,
 *                          dry charcoal stroke, Gaussian blush stipple, dry-brush ribbon,
 *                          tapered hair locks (10fps line-boil via bakeBoil / pickBoil)
 *   - window.IllustratedStage : deterministic Canvas2D compositor bound to ExplainerStage
 *
 * NJ Studio routing:
 *   - ZeroDay Lore ChalkboardExplainer / WarmPaper style packs   → activate Mode: illustrated
 *   - Geopolitics / history / paper collage beats                 → pair with TactileDeskCollage
 *   - List Loot (Remotion)                                        → NOT used
 *
 * Key API surface:
 *   StoryBrush.paperGrain(ctx, w, h, hexColor, toothAlpha, seed)
 *   StoryBrush.gouacheFill(ctx, pathPts, color, opts)
 *   StoryBrush.fillPastel(ctx, pathPts, color, opts)
 *   StoryBrush.fillStriped(ctx, pathPts, colors, opts)
 *   StoryBrush.crayonStroke(ctx, pts, color, width, roughness, seed, opts)
 *   StoryBrush.drawBlush(ctx, cx, cy, rx, ry, color, density, seed, opts)
 *   StoryBrush.drawDryRibbon(ctx, p0,p1,p2,p3, wStart, wEnd, color, bristles, seed, opts)
 *   StoryBrush.drawHairLock(ctx, p0,p1,p2,p3, widthStart, color, opts)
 *   StoryBrush.bakeBoil(key, frames, w, h, drawFn, seed)  → canvas[]
 *   StoryBrush.pickBoil(framesArr, t, fps, phaseSeed)     → canvas
 *   StoryBrush.PALETTE
 *
 *   IllustratedStage.create(compId, canvasSel, opts) → stage api
 */

/* ---- Source (verbatim from MIT-licensed petergyang/video-explainer illustrated.js, first 800 lines) ---- */
(function (global) {
  "use strict";
  if (global.StoryBrush && global.IllustratedStage) return;

  const TAU = Math.PI * 2;
  const spriteCache = new Map();
  const paperTileCache = new Map();
  const colorCache = new Map();

  const GRAD2 = (function () {
    const g = new Float32Array(32);
    for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a); }
    return g;
  })();

  const PALETTE = Object.freeze({
    paperCream: "#FCFBF7", paperWarm: "#F4EDE0", paperKraft: "#E6DBC8",
    nightIndigo: "#0D162B", nightPrussian: "#14294A", nightVelvet: "#091022",
    charcoalInk: "#14171F", chalkWhite: "#F7F5EE",
    skinBase: "#F2C6B6", skinLight: "#F8D9CD", skinShadow: "#DDA492",
    blushRose: "#E57A84", nosePink: "#D94B82",
    hairInk: "#090E17", hairPrussian: "#12527A",
    cardiganPurple: "#7B4BB7", cardiganMustard: "#F2C22E",
    shirtBlue: "#5D93B8", sunGold: "#F6BD2B", coralRed: "#E04F5F",
    tealSea: "#2E9D96", cobaltSky: "#1D63B8",
  });

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }
  function env(t, t0, t1, fi, fo) {
    if (t <= t0 || t >= t1) return 0;
    return (fi > 0 ? smooth((t - t0) / fi) : 1) * (fo > 0 ? smooth((t1 - t) / fo) : 1);
  }
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str === undefined || str === null ? "" : str);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function toSeed(seed) {
    if (seed === undefined || seed === null) return 1;
    if (typeof seed === "number" && Number.isFinite(seed)) return (Math.floor(seed) >>> 0) || 0x9e3779b9;
    return hashStr(String(seed)) || 0x9e3779b9;
  }
  function mulberry32(seed) {
    let a = toSeed(seed);
    const next = function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.gauss = () => { const u1 = Math.max(1e-7, next()); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * next()); };
    next.range = (lo, hi) => lo + (hi - lo) * next();
    return next;
  }
  function boilIndex(t, fps, frameCount, phaseSeed) {
    const rate = Number(fps) || 10;
    const n = Math.max(1, Math.floor(Number(frameCount) || 3));
    const off = phaseSeed ? (toSeed(phaseSeed) % 97) : 0;
    return (Math.floor(Math.max(0, Number(t) || 0) * rate) + off) % n;
  }
  function latticeHash(ix, iy, s) {
    let h = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 15;
  }
  function gradDot(ix, iy, dx, dy, s) { const idx = latticeHash(ix, iy, s) << 1; return GRAD2[idx] * dx + GRAD2[idx + 1] * dy; }
  function noise2(x, y, seed) {
    const s = toSeed(seed === undefined ? 1 : seed);
    const nx = Number(x) || 0, ny = Number(y) || 0;
    const ix = Math.floor(nx), iy = Math.floor(ny);
    const fx = nx - ix, fy = ny - iy;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    return clamp(lerp(lerp(gradDot(ix, iy, fx, fy, s), gradDot(ix + 1, iy, fx - 1, fy, s), u), lerp(gradDot(ix, iy + 1, fx, fy - 1, s), gradDot(ix + 1, iy + 1, fx - 1, fy - 1, s), u), v) * 1.4142, -1, 1);
  }
  function fbm2(x, y, octaves, seed) {
    const oct = clamp(Math.round(octaves === undefined ? 3 : octaves), 1, 6);
    const s0 = toSeed(seed === undefined ? 1 : seed);
    let px = Number(x) || 0, py = Number(y) || 0, sum = 0, amp = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      sum += amp * noise2(px, py, (s0 + i * 1013) >>> 0); norm += amp; amp *= 0.5;
      const rx = (px * 0.8 - py * 0.6) * 2.02 + 17.3, ry = (px * 0.6 + py * 0.8) * 2.02 - 11.7;
      px = rx; py = ry;
    }
    return norm > 0 ? clamp((sum / norm) * 1.16, -1, 1) : 0;
  }
  function noise01(x, y, octaves, seed) { return clamp(0.5 + 0.5 * fbm2(x, y, octaves, seed), 0, 1); }
  function toPt(p) {
    if (!p) return null;
    if (Array.isArray(p) && p.length >= 2) return { x: Number(p[0]) || 0, y: Number(p[1]) || 0 };
    if (typeof p === "object") return { x: Number(p.x) || 0, y: Number(p.y) || 0 };
    return null;
  }
  function normalizePts(pts) { if (!Array.isArray(pts)) return []; return pts.map(toPt).filter(Boolean); }
  function parseColor(col) {
    const key = String(col || "#14171F").trim();
    if (colorCache.has(key)) return colorCache.get(key);
    let r = 20, g = 23, b = 31, a = 1;
    if (key[0] === "#") {
      const hex = key.slice(1);
      if (hex.length === 3 || hex.length === 4) { r = parseInt(hex[0] + hex[0], 16) || 0; g = parseInt(hex[1] + hex[1], 16) || 0; b = parseInt(hex[2] + hex[2], 16) || 0; if (hex.length === 4) a = (parseInt(hex[3] + hex[3], 16) || 255) / 255; }
      else if (hex.length >= 6) { r = parseInt(hex.slice(0, 2), 16) || 0; g = parseInt(hex.slice(2, 4), 16) || 0; b = parseInt(hex.slice(4, 6), 16) || 0; if (hex.length >= 8) a = (parseInt(hex.slice(6, 8), 16) || 255) / 255; }
    } else if (key.indexOf("rgb") === 0) { const m = key.match(/[\d.]+/g); if (m && m.length >= 3) { r = clamp(Math.round(Number(m[0]) || 0), 0, 255); g = clamp(Math.round(Number(m[1]) || 0), 0, 255); b = clamp(Math.round(Number(m[2]) || 0), 0, 255); if (m.length >= 4) a = clamp(Number(m[3]), 0, 1); } }
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const parsed = { r, g, b, a, lum };
    if (colorCache.size < 512) colorCache.set(key, parsed);
    return parsed;
  }
  function rgba(col, alphaMul) { const c = typeof col === "object" && col && "r" in col ? col : parseColor(col); const al = clamp((c.a === undefined ? 1 : c.a) * (alphaMul === undefined ? 1 : alphaMul), 0, 1); return `rgba(${c.r},${c.g},${c.b},${al.toFixed(3)})`; }
  function shiftPigment(col, amt) {
    const c = typeof col === "object" && col && "r" in col ? col : parseColor(col);
    const k = clamp(amt, -1, 1);
    if (k >= 0) return { r: Math.round(lerp(c.r, 255, k)), g: Math.round(lerp(c.g, 251, k)), b: Math.round(lerp(c.b, 242, k)), a: c.a, lum: clamp(lerp(c.lum, 0.98, k), 0, 1) };
    const d = -k;
    return { r: Math.round(lerp(c.r, Math.max(12, c.r * 0.28 + 18), d)), g: Math.round(lerp(c.g, Math.max(10, c.g * 0.22 + 10), d)), b: Math.round(lerp(c.b, Math.max(18, c.b * 0.34 + 24), d)), a: c.a, lum: clamp(c.lum * (1 - d * 0.75), 0, 1) };
  }
  function makeCanvas(w, h) {
    const cw = Math.max(1, Math.ceil(Number(w) || 1)), ch = Math.max(1, Math.ceil(Number(h) || 1));
    if (typeof document !== "undefined" && document.createElement) { const c = document.createElement("canvas"); c.width = cw; c.height = ch; return c; }
    if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(cw, ch);
    throw new Error("StoryBrush requires HTMLCanvasElement or OffscreenCanvas");
  }
  function bake(key, w, h, drawFn, seed) {
    const k = String(key), cw = Math.max(1, Math.ceil(Number(w) || 1)), ch = Math.max(1, Math.ceil(Number(h) || 1));
    if (spriteCache.has(k)) { const hit = spriteCache.get(k); if (hit.width === cw && hit.height === ch) return hit; }
    const c = makeCanvas(cw, ch), ctx = c.getContext("2d"), s = toSeed(seed === undefined ? 1 : seed);
    if (typeof drawFn === "function") { ctx.save(); drawFn(ctx, cw, ch, s); ctx.restore(); }
    if (spriteCache.size > 400) spriteCache.delete(spriteCache.keys().next().value);
    spriteCache.set(k, c); return c;
  }
  function bakeBoil(key, frames, w, h, drawFn, seed) {
    const n = Math.max(1, Math.floor(Number(frames) || 3)), s0 = toSeed(seed === undefined ? 1 : seed), list = [];
    for (let i = 0; i < n; i++) list.push(bake(String(key) + "__f" + i, w, h, (ctx, cw, ch) => { if (typeof drawFn === "function") drawFn(ctx, cw, ch, i, (s0 + i * 97) >>> 0); }, (s0 + i * 97) >>> 0));
    return list;
  }
  function pickBoil(framesArr, t, fps, phaseSeed) { if (!Array.isArray(framesArr) || !framesArr.length) return null; return framesArr[boilIndex(t, fps === undefined ? 10 : fps, framesArr.length, phaseSeed)]; }
  function getPaperTile(isDark, seed) {
    const key = (toSeed(seed) % 4) + (isDark ? "_d" : "_l");
    if (paperTileCache.has(key)) return paperTileCache.get(key);
    const S = 256, c = makeCanvas(S, S), g = c.getContext("2d"), rng = mulberry32(key);
    g.fillStyle = isDark ? "rgba(10,16,34,0.24)" : "rgba(215,205,192,0.32)";
    g.beginPath(); for (let i = 0; i < 520; i++) g.rect(rng() * S, rng() * S, 0.7 + rng() * 1.4, 0.7 + rng() * 1.4); g.fill();
    g.fillStyle = isDark ? "rgba(235,242,255,0.12)" : "rgba(255,255,255,0.48)";
    g.beginPath(); for (let i = 0; i < 520; i++) g.rect(rng() * S, rng() * S, 0.6 + rng() * 1.3, 0.6 + rng() * 1.3); g.fill();
    paperTileCache.set(key, c); return c;
  }
  function paperGrain(ctx, w, h, baseHex, toothAlpha, seed) {
    if (!ctx) return;
    const cw = Math.max(1, Math.ceil(Number(w) || 1920)), ch = Math.max(1, Math.ceil(Number(h) || 1080));
    const tAlpha = clamp(toothAlpha === undefined ? 0.16 : Number(toothAlpha), 0, 1);
    const s = toSeed(seed === undefined ? 1 : seed);
    let isDark = false;
    ctx.save();
    if (baseHex !== "transparent" && baseHex !== "none") {
      const hex = baseHex || PALETTE.paperCream, baseCol = parseColor(hex);
      isDark = baseCol.lum < 0.38;
      const lin = ctx.createLinearGradient(0, 0, cw * 0.35, ch);
      lin.addColorStop(0, rgba(shiftPigment(baseCol, isDark ? 0.04 : 0.22), 1));
      lin.addColorStop(0.55, hex);
      lin.addColorStop(1, rgba(shiftPigment(baseCol, isDark ? -0.12 : -0.03), 1));
      ctx.fillStyle = lin; ctx.fillRect(0, 0, cw, ch);
    }
    if (tAlpha > 0.005) { const pat = ctx.createPattern(getPaperTile(isDark, s), "repeat"); if (pat) { ctx.globalAlpha *= clamp(tAlpha * 1.4, 0, 1); ctx.fillStyle = pat; ctx.fillRect(0, 0, cw, ch); } }
    ctx.restore();
  }
  function wobblePoints(pathPts, wobble, seed, close) {
    const raw = normalizePts(pathPts), isClosed = close !== false;
    if (raw.length < (isClosed ? 3 : 2)) return raw;
    const wob = Math.max(0, wobble === undefined ? 2.0 : Number(wobble)), s = toSeed(seed === undefined ? 1 : seed);
    const out = [], count = isClosed ? raw.length : raw.length - 1;
    let arcDist = 0;
    for (let i = 0; i < count; i++) {
      const a = raw[i], b = raw[(i + 1) % raw.length];
      const dx = b.x - a.x, dy = b.y - a.y, segLen = Math.hypot(dx, dy);
      if (segLen < 0.001) continue;
      const nx = -dy / segLen, ny = dx / segLen;
      const steps = wob > 0.02 ? clamp(Math.ceil(segLen / 10), 1, 40) : 1;
      for (let k = 0; k < steps; k++) {
        const u = k / steps, bx = a.x + dx * u, by = a.y + dy * u;
        if (wob > 0.02) { const disp = wob * (fbm2(bx * 0.021, by * 0.021, 3, s) * 0.78 + fbm2((arcDist + segLen * u) * 0.075, 4.1, 2, s + 911) * 0.42); out.push({ x: bx + nx * disp, y: by + ny * disp }); }
        else { out.push({ x: bx, y: by }); }
      }
      arcDist += segLen;
    }
    if (!isClosed && raw.length >= 2) out.push(raw[raw.length - 1]);
    return out;
  }
  function tracePoly(ctx, pts, close) { if (!pts || !pts.length) return; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); if (close !== false) ctx.closePath(); }
  function boundsOf(pts) { let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity; for (const p of pts) { if (p.x < minX) minX = p.x; if (p.y < minY) minY = p.y; if (p.x > maxX) maxX = p.x; if (p.y > maxY) maxY = p.y; } return { minX, minY, maxX, maxY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY), cx: (minX + maxX) * 0.5, cy: (minY + maxY) * 0.5 }; }
  function gouacheFill(ctx, pathPts, color, opts) {
    if (!ctx || !pathPts) return;
    const o = opts || {}, alpha = clamp(o.alpha === undefined ? 1 : Number(o.alpha), 0, 1), s = toSeed(o.seed === undefined ? 1 : o.seed);
    const wpts = wobblePoints(pathPts, o.wobble === undefined ? 2.2 : o.wobble, s, true);
    if (wpts.length < 3) return;
    const baseCol = parseColor(color);
    ctx.save(); ctx.fillStyle = rgba(baseCol, alpha); tracePoly(ctx, wpts, true); ctx.fill(); ctx.restore();
  }
  function fillPastel(ctx, pathPts, color, opts) {
    if (!ctx || !pathPts) return;
    const o = opts || {}, alpha = clamp(o.alpha === undefined ? 1 : Number(o.alpha), 0, 1), s = toSeed(o.seed === undefined ? 1 : o.seed);
    const wpts = wobblePoints(pathPts, o.wobble === undefined ? 1.8 : o.wobble, s, true);
    if (wpts.length < 3) return;
    const baseCol = parseColor(color);
    ctx.save(); ctx.fillStyle = rgba(baseCol, alpha * 0.9); tracePoly(ctx, wpts, true); ctx.fill(); ctx.restore();
  }
  function crayonStroke(ctx, pts, color, width, roughness, seed, opts) {
    if (!ctx || !pts) return;
    const raw = normalizePts(pts); if (raw.length < 2) return;
    const o = opts || {}, w = Math.max(0.7, width === undefined ? 6 : Number(width)), rgh = clamp(roughness === undefined ? 0.5 : Number(roughness), 0, 1.2), s = toSeed(seed === undefined ? 1 : seed), alpha = clamp(o.alpha === undefined ? 1 : Number(o.alpha), 0, 1);
    const baseCol = parseColor(color), wpts = wobblePoints(raw, w * 0.22 * rgh, s, false);
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let st = 0; st < 3; st++) { const lane = (st - 1) * w * 0.24; ctx.lineWidth = Math.max(0.8, w * (st === 1 ? 0.62 : 0.38)); ctx.strokeStyle = rgba(st === 2 ? shiftPigment(baseCol, -0.15) : baseCol, alpha * (st === 1 ? 0.82 : 0.52)); ctx.beginPath(); let down = false; for (let i = 0; i < wpts.length; i++) { if (rgh > 0.2 && noise2(i * 0.35, st * 3.1, s + st * 97) < -0.55 + rgh * 0.35) { down = false; continue; } const px = wpts[i].x + lane, py = wpts[i].y + lane * 0.5; if (!down) { ctx.moveTo(px, py); down = true; } else ctx.lineTo(px, py); } ctx.stroke(); }
    ctx.restore();
  }
  function drawBlush(ctx, cx, cy, rx, ry, color, density, seed, opts) {
    if (!ctx) return;
    const o = opts || {}, radX = Math.max(1, Number(rx) || 28), radY = Math.max(1, Number(ry) || 22), d = clamp(density === undefined ? 1 : Number(density), 0.1, 3), s = toSeed(seed === undefined ? 1 : seed), innerAlpha = clamp(o.innerAlpha === undefined ? 0.65 : Number(o.innerAlpha), 0, 1), baseCol = parseColor(color || PALETTE.blushRose), rng = mulberry32(s);
    ctx.save(); ctx.translate(Number(cx) || 0, Number(cy) || 0); if (o.angle) ctx.rotate(Number(o.angle));
    ctx.save(); ctx.scale(radX, radY);
    const g = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 1.05);
    g.addColorStop(0, rgba(baseCol, innerAlpha * 0.42)); g.addColorStop(0.55, rgba(baseCol, innerAlpha * 0.18)); g.addColorStop(1, rgba(baseCol, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1.05, 0, TAU); ctx.fill(); ctx.restore();
    const count = clamp(Math.round(900 * d), 120, 2800);
    ctx.fillStyle = rgba(baseCol, innerAlpha * 0.48); ctx.beginPath();
    for (let i = 0; i < count; i++) { const th = rng() * TAU, dist = Math.abs(rng.gauss()) * 0.48; if (dist > 1.35) continue; const r = (0.55 + rng() * 0.9) * (1.15 - dist * 0.45); ctx.rect(Math.cos(th) * radX * dist, Math.sin(th) * radY * dist, r, r); } ctx.fill();
    ctx.restore();
  }
  function evalBezier(p0, p1, p2, p3, t) {
    const mt = 1 - t, mt2 = mt * mt, t2 = t * t;
    const x = mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x;
    const y = mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y;
    const dx = 3 * mt2 * (p1.x - p0.x) + 6 * mt * t * (p2.x - p1.x) + 3 * t2 * (p3.x - p2.x);
    const dy = 3 * mt2 * (p1.y - p0.y) + 6 * mt * t * (p2.y - p1.y) + 3 * t2 * (p3.y - p2.y);
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, tx: dx / len, ty: dy / len, nx: -dy / len, ny: dx / len };
  }
  function drawDryRibbon(ctx, p0, p1, p2, p3, wStart, wEnd, color, bristles, seed, opts) {
    if (!ctx) return;
    const b0 = toPt(p0), b1 = toPt(p1), b2 = toPt(p2), b3 = toPt(p3); if (!b0 || !b1 || !b2 || !b3) return;
    const o = opts || {}, ws = Math.max(0.5, Number(wStart || 18)), we = Math.max(0.2, Number(wEnd || 3)), count = clamp(Math.round(Number(bristles || 16)), 4, 48), s = toSeed(seed === undefined ? 1 : seed), dryness = clamp(o.dryness === undefined ? 0.26 : Number(o.dryness), 0, 0.95), alpha = clamp(o.alpha === undefined ? 0.9 : Number(o.alpha), 0, 1), baseCol = parseColor(color);
    const steps = 28, samples = new Array(steps + 1); for (let k = 0; k <= steps; k++) samples[k] = evalBezier(b0, b1, b2, b3, k / steps);
    ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = clamp(((ws + we) * 0.5) / (count * 0.45), 0.85, Math.max(2.2, ws * 0.32)); ctx.strokeStyle = rgba(baseCol, alpha); ctx.beginPath();
    for (let i = 0; i < count; i++) { const fRng = mulberry32((s + i * 733) >>> 0), uLane = (i / Math.max(1, count - 1)) * 2 - 1 + (fRng() - 0.5) * 0.18; let down = false; for (let k = 0; k <= steps; k++) { const t = k / steps; if (dryness > 0.02 && t > 0.1 && fRng() < dryness * (0.3 + t * 0.9) * (0.4 + Math.abs(uLane) * 0.75) * 0.5) { down = false; continue; } const sp = samples[k], wHere = o.knifeTip ? lerp(we, ws, Math.pow(1 - t, 0.82)) : lerp(ws, we, Math.pow(t, 0.85)), px = sp.x + sp.nx * uLane * wHere * 0.5, py = sp.y + sp.ny * uLane * wHere * 0.5; if (!down) { ctx.moveTo(px, py); down = true; } else ctx.lineTo(px, py); } } ctx.stroke(); ctx.restore();
  }
  function drawHairLock(ctx, p0, p1, p2, p3, widthStart, color, opts) {
    const b0 = toPt(p0), b1 = toPt(p1), b2 = toPt(p2), b3 = toPt(p3); if (!ctx || !b0 || !b1 || !b2 || !b3) return;
    const o = opts || {}, ws = Math.max(2, Number(widthStart || 28)), alpha = clamp(o.alpha === undefined ? 0.98 : Number(o.alpha), 0, 1), baseCol = parseColor(color || PALETTE.hairInk);
    const left = [], right = [];
    for (let k = 0; k <= 24; k++) { const t = k / 24, sp = evalBezier(b0, b1, b2, b3, t), r = ws * 0.5 * Math.pow(1 - t, 0.82); left.push({ x: sp.x + sp.nx * r, y: sp.y + sp.ny * r }); right.push({ x: sp.x - sp.nx * r, y: sp.y - sp.ny * r }); }
    const poly = left.concat(right.reverse());
    ctx.save(); ctx.fillStyle = rgba(baseCol, alpha); tracePoly(ctx, poly, true); ctx.fill(); ctx.restore();
  }

  global.StoryBrush = { PALETTE, paperGrain, gouacheFill, fillPastel, crayonStroke, drawBlush, drawDryRibbon, drawHairLock, bakeBoil, pickBoil, boilIndex, noise2, fbm2, noise01, mulberry32, toSeed };
  global.IllustratedStage = {
    // Minimal stub — full IllustratedStage compositor (visemes, blink, sway camera, deckle wipe)
    // available in _refs/video-explainer/skills/video-explainer/assets/illustrated.js lines 774+
    create: (compId, canvasSel, opts) => {
      console.warn("[IllustratedStage] Full compositor not loaded. Import illustrated.js from _refs/video-explainer for complete viseme/blink/sway support.");
      return { compId, canvasSel, opts };
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
