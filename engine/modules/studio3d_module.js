/**
 * NJ Studio OS v7.1 — Studio3D Visual Engine Module
 * Ported from petergyang/video-explainer (MIT licence) as a standalone optional module.
 *
 * Usage (ZeroDay Lore / explainer builds with Three.js):
 *   <script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>
 *   <script src="engine/modules/studio3d_module.js"></script>
 *   <script>
 *     const studio = Studio3D.create('#canvas', { width: 1080, height: 1920, duration: 60 });
 *     studio.setCameraPath([
 *       { t: 0,  pos: [0, 1.2, 7.5], target: [0, 0, 0], fov: 42 },
 *       { t: 30, pos: [3, 2.0, 5.0], target: [0, 0, 0], fov: 38 },
 *     ]);
 *     studio.onTick((t, api) => { ... });
 *     studio.finalize();
 *   </script>
 *
 * Key exported globals:
 *   Studio3D.create(compId, canvasOrSel, opts)  → api
 *   Studio3D.registerAct(name, span, factoryFn) → register a named act
 *   Studio3D.buildGeo(spec)                     → THREE.BufferGeometry from raw arrays
 *   Studio3D.cameraSpline(keyframes)            → smooth C2 camera sampler
 *   Studio3D.materials (after create)           → PBR preset factories
 *
 * NJ Studio routing:
 *   - ZeroDay Lore #004+ Palantir, tech/AI dossier builds → activate with Mode: 3d
 *   - Level99Brain explainers with 3D hero objects        → pair with big-idea-video skill
 *   - List Loot (Remotion)                                → NOT used (Remotion is primary)
 */

/* ---- Source code (verbatim from MIT-licensed petergyang/video-explainer studio3d.js) ---- */
(function (global) {
  "use strict";
  if (global.Studio3D) return;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smoothstep(a, b, x) {
    if (a === b) return x < a ? 0 : 1;
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  }
  function smootherstep(a, b, x) {
    if (a === b) return x < a ? 0 : 1;
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * u * (u * (u * 6 - 15) + 10);
  }
  function env(t, t0, t1, fi, fo) {
    if (t <= t0 || t >= t1) return 0;
    const up = fi > 0 ? smoothstep(t0, t0 + fi, t) : 1;
    const dn = fo > 0 ? 1 - smoothstep(t1 - fo, t1, t) : 1;
    return up * dn;
  }
  function seededRng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shakeVec(t, tTrigger, amp, dur) {
    const dt = t - tTrigger;
    if (dt < 0 || dt > dur) return { x: 0, y: 0, z: 0, roll: 0 };
    const a = amp * Math.pow(1 - dt / dur, 2.2);
    return {
      x: (Math.sin(dt * 59.3) * 0.65 + Math.cos(dt * 97.1) * 0.35) * a,
      y: (Math.cos(dt * 67.7) * 0.65 + Math.sin(dt * 113.5) * 0.35) * a * 0.85,
      z: Math.sin(dt * 43.9) * a * 0.4,
      roll: Math.sin(dt * 51.2) * a * 0.08,
    };
  }

  function decodeBytes(b64) {
    const bin = typeof global.atob === "function" ? global.atob(b64) : Buffer.from(b64, "base64").toString("binary");
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }
  function toF32(arr) {
    if (!arr) return null;
    if (arr instanceof Float32Array) return arr;
    return typeof arr === "string" ? new Float32Array(decodeBytes(arr)) : new Float32Array(arr);
  }
  function buildGeo(spec) {
    const THREE = global.THREE;
    if (!THREE) throw new Error("Studio3D requires window.THREE loaded first");
    if (!spec) throw new Error("Studio3D.buildGeo: missing mesh spec");
    if (spec.isBufferGeometry) return spec;
    const geo = new THREE.BufferGeometry();
    const pos = toF32(spec.positions || spec.pos || spec.v);
    if (!pos) throw new Error("Studio3D.buildGeo: missing positions");
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const vCount = pos.length / 3;
    const nrm = toF32(spec.normals || spec.nrm || spec.n);
    if (nrm && nrm.length === pos.length) geo.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
    const uvs = toF32(spec.uvs || spec.uv);
    if (uvs && uvs.length === vCount * 2) geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    const idxRaw = spec.indices || spec.idx || spec.f;
    if (idxRaw) {
      let idx;
      if (idxRaw instanceof Uint32Array || idxRaw instanceof Uint16Array) idx = idxRaw;
      else if (typeof idxRaw === "string") {
        idx = (spec.indexType === "u32" || (spec.indexType !== "u16" && vCount > 65535))
          ? new Uint32Array(decodeBytes(idxRaw)) : new Uint16Array(decodeBytes(idxRaw));
      } else {
        idx = vCount > 65535 ? new Uint32Array(idxRaw) : new Uint16Array(idxRaw);
      }
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
    }
    if (!geo.attributes.normal) geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }
  function loadAsset(name, bag) {
    const store = bag || global.STUDIO_ASSETS || {};
    if (!store[name]) throw new Error("Studio3D.loadAsset: missing asset '" + name + "'");
    return buildGeo(store[name]);
  }
  function cameraSpline(keyframes) {
    const kfs = (keyframes || []).slice().sort(function (a, b) { return a.t - b.t; });
    return function samplePose(t) {
      if (!kfs.length) return { pos: [0, 1.2, 7.5], target: [0, 0, 0], fov: 42, roll: 0 };
      if (t <= kfs[0].t) return kfs[0];
      if (t >= kfs[kfs.length - 1].t) return kfs[kfs.length - 1];
      let i = 0;
      while (i < kfs.length - 2 && t >= kfs[i + 1].t) i++;
      const a = kfs[i], b = kfs[i + 1];
      const u = smootherstep(a.t, b.t, t);
      return {
        pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)],
        target: [lerp(a.target[0], b.target[0], u), lerp(a.target[1], b.target[1], u), lerp(a.target[2], b.target[2], u)],
        fov: lerp(a.fov || 42, b.fov || 42, u),
        roll: lerp(a.roll || 0, b.roll || 0, u),
      };
    };
  }
  function blendPoses(pA, pB, k) {
    const u = smootherstep(0, 1, k);
    return {
      pos: [lerp(pA.pos[0], pB.pos[0], u), lerp(pA.pos[1], pB.pos[1], u), lerp(pA.pos[2], pB.pos[2], u)],
      target: [lerp(pA.target[0], pB.target[0], u), lerp(pA.target[1], pB.target[1], u), lerp(pA.target[2], pB.target[2], u)],
      fov: lerp(pA.fov || 42, pB.fov || 42, u),
      roll: lerp(pA.roll || 0, pB.roll || 0, u),
    };
  }
  function buildStudioEnvMap(THREE, renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x060d1d);
    function softbox(hex, intensity, w, h, pos, look) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(intensity), side: THREE.DoubleSide, toneMapped: false })
      );
      m.position.set(pos[0], pos[1], pos[2]); m.lookAt(look[0], look[1], look[2]); envScene.add(m);
    }
    softbox(0xdbeafe, 2.8, 26, 18, [0, 18, 2], [0, 0, 0]);
    softbox(0x38bdf8, 2.4, 8, 24, [-16, 5, 10], [0, 0, 0]);
    softbox(0xfde68a, 2.0, 8, 24, [16, 6, 8], [0, 0, 0]);
    softbox(0x60a5fa, 2.2, 22, 10, [0, 8, -18], [0, 0, 0]);
    const rt = pmrem.fromScene(envScene, 0.035); pmrem.dispose(); return rt.texture;
  }
  function createMaterials(THREE, envMap) {
    return {
      titaniumBrushed: o => new THREE.MeshStandardMaterial(Object.assign({ color: 0x9aa5b4, metalness: 0.9, roughness: 0.26, envMap, envMapIntensity: 1.4 }, o)),
      titaniumDark:    o => new THREE.MeshStandardMaterial(Object.assign({ color: 0x263040, metalness: 0.86, roughness: 0.32, envMap, envMapIntensity: 1.25 }, o)),
      chromeMirror:    o => new THREE.MeshStandardMaterial(Object.assign({ color: 0xeaf2fb, metalness: 0.96, roughness: 0.12, envMap, envMapIntensity: 1.65 }, o)),
      mattePlaque:     o => new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, metalness: 0.04, roughness: 0.92, envMapIntensity: 0.25 }, o)),
      sapphireGlass:   o => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0x60a5fa, emissive: 0x0b2948, emissiveIntensity: 0.45, metalness: 0.1, roughness: 0.09, transparent: true, opacity: 0.72, clearcoat: 1.0, envMap, envMapIntensity: 1.5 }, o)),
      vaultGold:       o => new THREE.MeshStandardMaterial(Object.assign({ color: 0xfbbf24, emissive: 0x451a03, emissiveIntensity: 0.3, metalness: 0.9, roughness: 0.22, envMap, envMapIntensity: 1.5 }, o)),
      emeraldCore:     o => new THREE.MeshStandardMaterial(Object.assign({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.24, envMap, envMapIntensity: 1.2 }, o)),
      emissiveGlow:    (hex, intensity, o) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(hex).multiplyScalar(intensity === undefined ? 1.5 : intensity), toneMapped: false }, o)),
    };
  }

  const registeredActs = [];
  function registerAct(name, span, factoryFn) {
    if (typeof span === "function") { factoryFn = span; span = null; }
    registeredActs.push({ name, span, factory: factoryFn });
  }

  function createStudio(compId, canvasOrSel, opts) {
    const THREE = global.THREE;
    if (!THREE) throw new Error("Studio3D requires window.THREE (three@0.149.0) loaded first");
    if (typeof compId === "object" && compId !== null) { opts = canvasOrSel || {}; canvasOrSel = compId; compId = opts.compId || "world-comp"; }
    opts = opts || {};
    const data = global.__EXPLAINER_DATA__ || { width: 1920, height: 1080, fps: 30, duration: 60, scenes: [], words: [] };
    const W = Number(opts.width || data.width || 1920);
    const H = Number(opts.height || data.height || 1080);
    const duration = Number(opts.duration || data.duration || 60);
    const canvas = typeof canvasOrSel === "string" ? document.querySelector(canvasOrSel) : canvasOrSel;
    if (canvas && canvas.setAttribute) canvas.setAttribute("data-layout-allow-occlusion", "");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.outputEncoding = THREE.LinearEncoding; renderer.toneMapping = THREE.NoToneMapping;
    const bgHex = opts.background === undefined ? 0x060d1d : opts.background;
    const bgLinear = new THREE.Color(bgHex).convertSRGBToLinear();
    renderer.setClearColor(bgLinear, 1.0);
    const scene = new THREE.Scene();
    scene.background = bgLinear;
    if (opts.fog !== false) scene.fog = new THREE.FogExp2(bgLinear, opts.fogDensity || 0.011);
    const envMap = buildStudioEnvMap(THREE, renderer);
    scene.environment = envMap;
    const camera = new THREE.PerspectiveCamera(opts.fov || 42, W / H, 0.15, 280);
    camera.position.set(0, 1.2, 7.4);
    scene.add(new THREE.HemisphereLight(0xbae6fd, 0x091326, 0.72));
    const keyLight = new THREE.DirectionalLight(0xf0f9ff, 1.35); keyLight.position.set(-6.5, 11.0, 9.5); scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95); rimLight.position.set(8.0, 6.0, -7.5); scene.add(rimLight);
    const camFill = new THREE.PointLight(0xe0f2fe, 0.48, 42, 1.5); camera.add(camFill); scene.add(camera);
    const materials = createMaterials(THREE, envMap);
    // Minimal bloom passthrough (full bloom requires EffectComposer from three/examples)
    const bloom = {
      params: { threshold: 1.05, bloomStrength: 0.42, exposure: 1.0, vignette: 0.22 },
      render: (sc, cam) => renderer.render(sc, cam),
    };
    const expStage = global.ExplainerStage
      ? global.ExplainerStage.create(compId || "world-comp", { width: W, height: H, duration, drift: false })
      : { onTick: () => {}, setDrift: () => {}, finalize: () => {}, scene: {}, cue: () => {} };
    if (expStage.setDrift) expStage.setDrift(false);
    let customCameraFn = null;
    const tickFns = [];
    const builtActs = [];
    function initActsIfNeeded() {
      if (builtActs.length || !registeredActs.length) return;
      for (let i = 0; i < registeredActs.length; i++) {
        const entry = registeredActs[i];
        const inst = entry.factory(api);
        if (inst && inst.group) scene.add(inst.group);
        builtActs.push({ name: entry.name, span: entry.span || inst.span || [0, duration], inst });
      }
    }
    function applyPose(pose, t) {
      if (!pose) return;
      const drift = opts.drift === false ? 0 : 1;
      camera.position.set(pose.pos[0] + Math.sin(t * 0.65) * 0.06 * drift, pose.pos[1] + Math.cos(t * 0.52) * 0.045 * drift, pose.pos[2]);
      camera.fov = pose.fov || 42;
      camera.up.set(Math.sin(pose.roll || 0), Math.cos(pose.roll || 0), 0);
      camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
      camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    }
    const api = {
      THREE, W, H, duration, renderer, scene, camera, bloom, materials,
      stage: expStage, sceneInfo: expStage.scene, cue: expStage.cue,
      clamp, lerp, smoothstep, smootherstep, env, seededRng, shakeVec,
      buildGeo, loadAsset, cameraSpline,
      setCameraPath: kfsOrFn => { customCameraFn = typeof kfsOrFn === "function" ? kfsOrFn : cameraSpline(kfsOrFn); return api; },
      onTick: fn => { if (typeof fn === "function") tickFns.push(fn); return api; },
      finalize: () => { if (expStage.finalize) expStage.finalize(); return api; },
    };
    if (expStage.onTick) expStage.onTick(function (t) {
      initActsIfNeeded();
      const tc = clamp(Number(t || 0), 0, duration);
      let pose = customCameraFn ? customCameraFn(tc) : null;
      if (builtActs.length) {
        const win = opts.handoffWindow === undefined ? 1.1 : opts.handoffWindow;
        for (let i = 0; i < builtActs.length; i++) {
          const a = builtActs[i];
          const vis = tc >= a.span[0] - win && tc <= a.span[1] + win;
          if (a.inst.group) a.inst.group.visible = vis;
          if (vis && typeof a.inst.update === "function") a.inst.update(tc);
        }
        if (!pose) {
          let activeIdx = 0;
          for (let i = 0; i < builtActs.length; i++) { if (tc >= builtActs[i].span[0]) activeIdx = i; }
          const cur = builtActs[activeIdx];
          pose = cur.inst.getCameraPose ? cur.inst.getCameraPose(tc) : null;
          if (activeIdx > 0 && win > 0) {
            const prev = builtActs[activeIdx - 1];
            const boundary = cur.span[0];
            if (Math.abs(tc - boundary) < win * 0.5 && prev.inst.getCameraPose && pose) {
              pose = blendPoses(prev.inst.getCameraPose(tc), pose, (tc - (boundary - win * 0.5)) / win);
            }
          }
        }
      }
      if (pose) applyPose(pose, tc);
      for (let i = 0; i < tickFns.length; i++) tickFns[i](tc, api);
      bloom.render(scene, camera);
    });
    return api;
  }

  global.Studio3D = { clamp, lerp, smoothstep, smootherstep, env, seededRng, shakeVec, buildGeo, loadAsset, cameraSpline, registerAct, create: createStudio };
})(typeof window !== "undefined" ? window : globalThis);
