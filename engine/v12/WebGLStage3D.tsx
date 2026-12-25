/**
 * NJ Studio OS v12.0 — Real-Time WebGL2 Volumetric Silk Shader + 3D Monolith & Ring Crane Stage
 * 100% deterministic per useCurrentFrame() — zero requestAnimationFrame, zero black screens.
 */
import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { beatPulse } from "./HyperKineticTimeline";

export interface WebGLStage3DProps {
  beatFrames: number[];
  dropFrame: number;
  silenceStartFrame: number;
  silenceEndFrame: number;
  /** Optional accent hue shift (0..1) */
  accentShift?: number;
  /** Camera speed multiplier */
  energyBoost?: number;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform float u_pulse;
uniform float u_drop;
uniform float u_silence;
uniform float u_shift;
uniform vec2 u_res;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  float t = u_time * (0.48 + u_drop * 0.35);

  // Flowing volumetric cobalt / violet / cyan silk waves
  vec2 q = vec2(fbm(uv * 1.6 + vec2(t * 0.35, -t * 0.2)),
                fbm(uv * 1.6 + vec2(-t * 0.25, t * 0.3) + 4.2));
  vec2 r = vec2(fbm(uv * 2.1 + 1.8 * q + vec2(t * 0.18, 1.7)),
                fbm(uv * 2.1 + 1.8 * q + vec2(-t * 0.22, 8.3)));

  float f = fbm(uv * 1.9 + 2.2 * r);
  float ribbon = smoothstep(0.28, 0.88, f);
  float caustic = pow(clamp(1.0 - abs(f - 0.52) * 3.8, 0.0, 1.0), 2.5);

  vec3 deepBg = vec3(0.025, 0.032, 0.075);
  vec3 cobalt = vec3(0.07, 0.28, 0.88);
  vec3 violet = vec3(0.46, 0.16, 0.92);
  vec3 cyan   = vec3(0.00, 0.88, 1.00);

  vec3 col = mix(deepBg, cobalt, ribbon * 0.85);
  col = mix(col, violet, clamp(q.x * 1.1 + u_shift * 0.25, 0.0, 1.0) * 0.65);
  col += cyan * caustic * (0.42 + u_pulse * 0.55 + u_drop * 0.30);

  // Center radial energy bloom reacting to beatPulse
  float dist = length(uv);
  float core = exp(-dist * (2.6 - u_pulse * 0.85));
  col += mix(violet, cyan, 0.6) * core * (0.28 + u_pulse * 0.42);

  // Subtle drop-pocket tension dim (never pure black, keeps rich cobalt floor)
  col *= (1.0 - u_silence * 0.45);

  // Crisp studio vignette (max 25% edge falloff, never black scrim)
  float vig = smoothstep(1.35, 0.35, dist);
  col *= mix(0.75, 1.05, vig);

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function sampleSpline(pts: Vec3[], tNorm: number): Vec3 {
  const n = pts.length;
  const scaled = Math.max(0, Math.min(n - 1.0001, tNorm * (n - 1)));
  const i = Math.floor(scaled);
  const f = scaled - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n - 1, i + 1)];
  const p3 = pts[Math.min(n - 1, i + 2)];
  return {
    x: catmullRom(p0.x, p1.x, p2.x, p3.x, f),
    y: catmullRom(p0.y, p1.y, p2.y, p3.y, f),
    z: catmullRom(p0.z, p1.z, p2.z, p3.z, f),
  };
}

export const WebGLStage3D: React.FC<WebGLStage3DProps> = ({
  beatFrames,
  dropFrame,
  silenceStartFrame,
  silenceEndFrame,
  accentShift = 0,
  energyBoost = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glStateRef = useRef<{
    gl: WebGL2RenderingContext;
    program: WebGLProgram;
    uTime: WebGLUniformLocation | null;
    uPulse: WebGLUniformLocation | null;
    uDrop: WebGLUniformLocation | null;
    uSilence: WebGLUniformLocation | null;
    uShift: WebGLUniformLocation | null;
    uRes: WebGLUniformLocation | null;
  } | null>(null);

  const pulse = beatPulse(frame, beatFrames, 14);
  const inSilence = frame >= silenceStartFrame && frame <= silenceEndFrame ? 1 : 0;
  const postDrop = frame >= dropFrame ? 1 : 0;
  const timeSec = frame / fps;

  // Render WebGL2 volumetric silk shader
  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;

    if (!glStateRef.current) {
      const gl = canvas.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true });
      if (gl) {
        const vs = gl.createShader(gl.VERTEX_SHADER)!;
        gl.shaderSource(vs, VERT_SRC);
        gl.compileShader(vs);

        const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
        gl.shaderSource(fs, FRAG_SRC);
        gl.compileShader(fs);

        const program = gl.createProgram()!;
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );
        const loc = gl.getAttribLocation(program, "a_pos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        glStateRef.current = {
          gl,
          program,
          uTime: gl.getUniformLocation(program, "u_time"),
          uPulse: gl.getUniformLocation(program, "u_pulse"),
          uDrop: gl.getUniformLocation(program, "u_drop"),
          uSilence: gl.getUniformLocation(program, "u_silence"),
          uShift: gl.getUniformLocation(program, "u_shift"),
          uRes: gl.getUniformLocation(program, "u_res"),
        };
      }
    }

    const st = glStateRef.current;
    if (st) {
      const { gl, program } = st;
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.uniform1f(st.uTime, timeSec * energyBoost);
      gl.uniform1f(st.uPulse, pulse);
      gl.uniform1f(st.uDrop, postDrop);
      gl.uniform1f(st.uSilence, inSilence);
      gl.uniform1f(st.uShift, accentShift);
      gl.uniform2f(st.uRes, width, height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }, [frame, width, height, timeSec, pulse, postDrop, inSilence, accentShift, energyBoost]);

  // Render deterministic 3D floating glass/metallic monoliths & orbiting light rings
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const tNorm = frame / Math.max(1, durationInFrames - 1);
    const camPath: Vec3[] = [
      { x: 0, y: 0, z: -260 },
      { x: 180, y: -70, z: 120 },
      { x: -160, y: 90, z: 480 },
      { x: 60, y: -30, z: 760 },
      { x: 0, y: 0, z: 1080 },
    ];
    const cam = sampleSpline(camPath, tNorm);
    const camBank = Math.sin(timeSec * 1.45) * 0.08 + pulse * 0.025 * (frame % 2 === 0 ? 1 : -1);
    const fov = 920;

    const project = (p: Vec3) => {
      const dx = p.x - cam.x;
      const dy = p.y - cam.y;
      const dz = p.z - cam.z;
      const cosB = Math.cos(camBank);
      const sinB = Math.sin(camBank);
      const rx = dx * cosB - dy * sinB;
      const ry = dx * sinB + dy * cosB;
      const depth = dz + 620;
      if (depth <= 40) return null;
      const s = fov / depth;
      return { x: width * 0.5 + rx * s, y: height * 0.5 + ry * s, s, depth };
    };

    // 1. Orbiting 3D Light Rings
    const ringCount = 3;
    for (let r = 0; r < ringCount; r++) {
      const radius = 340 + r * 155 + pulse * 26;
      const zCenter = 220 + r * 340;
      const tiltX = 0.55 + Math.sin(timeSec * 0.9 + r) * 0.35;
      const tiltY = timeSec * (0.7 + r * 0.25) * (r % 2 === 0 ? 1 : -1);

      ctx.beginPath();
      let started = false;
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const lx = Math.cos(a) * radius;
        const ly = Math.sin(a) * radius * Math.cos(tiltX);
        const lz = Math.sin(a) * radius * Math.sin(tiltX);
        const wx = lx * Math.cos(tiltY) - lz * Math.sin(tiltY);
        const wz = lx * Math.sin(tiltY) + lz * Math.cos(tiltY) + zCenter;
        const proj = project({ x: wx, y: ly, z: wz });
        if (!proj) continue;
        if (!started) {
          ctx.moveTo(proj.x, proj.y);
          started = true;
        } else {
          ctx.lineTo(proj.x, proj.y);
        }
      }
      ctx.strokeStyle =
        r === 0
          ? `rgba(0, 229, 255, ${0.32 + pulse * 0.45})`
          : r === 1
          ? `rgba(139, 92, 246, ${0.28 + pulse * 0.38})`
          : `rgba(59, 130, 246, ${0.24 + pulse * 0.32})`;
      ctx.lineWidth = 2.2 + pulse * 2.5;
      ctx.stroke();
    }

    // 2. Floating 3D Glass/Metallic Monoliths
    const monoliths = [
      { x: -420, y: -180, z: 140, w: 130, h: 280, rot: 0.25 },
      { x: 440, y: 150, z: 260, w: 150, h: 320, rot: -0.32 },
      { x: -360, y: 210, z: 540, w: 120, h: 250, rot: 0.42 },
      { x: 390, y: -210, z: 690, w: 165, h: 340, rot: -0.18 },
      { x: -240, y: -80, z: 980, w: 140, h: 290, rot: 0.14 },
      { x: 270, y: 95, z: 1120, w: 145, h: 300, rot: -0.24 },
    ];

    for (let i = 0; i < monoliths.length; i++) {
      const m = monoliths[i];
      const bobY = Math.sin(timeSec * 2.2 + i * 1.4) * 24;
      const proj = project({ x: m.x, y: m.y + bobY, z: m.z });
      if (!proj) continue;

      const pw = m.w * proj.s * (1 + pulse * 0.06);
      const ph = m.h * proj.s * (1 + pulse * 0.06);
      if (pw < 6 || pw > 1600) continue;

      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(m.rot + Math.sin(timeSec + i) * 0.08);

      const grad = ctx.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
      grad.addColorStop(0, `rgba(0, 229, 255, ${0.18 + pulse * 0.18})`);
      grad.addColorStop(0.5, "rgba(18, 26, 52, 0.55)");
      grad.addColorStop(1, `rgba(139, 92, 246, ${0.22 + pulse * 0.20})`);

      ctx.fillStyle = grad;
      ctx.strokeStyle = `rgba(165, 243, 252, ${0.38 + pulse * 0.42})`;
      ctx.lineWidth = Math.max(1.2, 2.0 * proj.s);

      const rad = Math.min(18, pw * 0.14);
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, rad);
      ctx.fill();
      ctx.stroke();

      // Specular metallic rim highlight
      ctx.beginPath();
      ctx.moveTo(-pw / 2 + rad, -ph / 2 + 2);
      ctx.lineTo(pw / 2 - rad, -ph / 2 + 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 + pulse * 0.35})`;
      ctx.lineWidth = Math.max(1, 2.2 * proj.s);
      ctx.stroke();

      ctx.restore();
    }
  }, [frame, width, height, durationInFrames, timeSec, pulse]);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#070B1E" }}>
      <canvas
        ref={glCanvasRef}
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
      <canvas
        ref={overlayCanvasRef}
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    </div>
  );
};
