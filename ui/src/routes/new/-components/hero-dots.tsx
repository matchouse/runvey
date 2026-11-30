import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * Flowing halftone dot cloud, drawn with raw WebGL2 (no shader library).
 * Colours come from the theme tokens --dots-a / --dots-b, so they follow light/dark mode.
 * `live={false}` shows the cloud in quiet grey (--muted-foreground); switching to true eases into colour.
 * Decorative only: ignores the mouse, hidden from screen readers, renders nothing if WebGL2 is unavailable.
 */
export function HeroDots({ className, live = true }: { className?: string; live?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const liveRef = useRef(live);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Purely decorative, so on failure just hide the element (no state, no extra render).
    const hide = () => {
      if (wrapperRef.current) wrapperRef.current.hidden = true;
    };
    try {
      const renderer = startDots(canvas, liveRef.current, hide);
      rendererRef.current = renderer;
      return () => {
        renderer.stop();
        rendererRef.current = null;
      };
    } catch (err) {
      if (import.meta.env.DEV) console.warn("HeroDots disabled:", err);
      hide();
    }
  }, []);

  // Ease between the grey cloud and the full-colour one.
  useEffect(() => {
    liveRef.current = live;
    rendererRef.current?.setLive(live);
  }, [live]);

  return (
    <div ref={wrapperRef} aria-hidden className={cn("pointer-events-none absolute", className)}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}

const VERTEX = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform float u_cell;
uniform float u_angle;
uniform float u_strength;
uniform vec3 u_colorIdle;
uniform float u_live; // 0 = quiet grey, 1 = full colour (eased)

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, amp = 0.5;
  for (int i = 0; i < 4; i++) { v += amp * noise(p); p = p * 2.02 + vec2(3.1, 1.7); amp *= 0.5; }
  return v;
}

// Flowing cloud (0..1) at a point in CSS pixels
float cloud(vec2 px, float t) {
  vec2 p = px / 260.0;
  float s = sin(0.38), c = cos(0.38);
  vec2 q = mat2(c, -s, s, c) * p;
  q.y *= 2.4;
  vec2 warp = vec2(fbm(q * 0.9 + vec2(0.0, t * 0.035)),
                   fbm(q * 0.9 + vec2(4.7, -t * 0.03)));
  float f = fbm(q * 1.1 + 1.8 * warp + vec2(t * 0.025, 0.0));
  return smoothstep(0.28, 0.72, f);
}

// Where the cloud lives (uv 0..1, y down): centred above the top-right, fading towards the bottom-left.
float region(vec2 uv) {
  vec2 d = (uv - vec2(0.8, -0.15)) / vec2(0.72, 1.35);
  float m = 1.0 - smoothstep(0.05, 1.0, length(d));
  m *= smoothstep(0.0, 0.07, 1.0 - uv.x);
  m *= smoothstep(0.0, 0.4, 1.0 - uv.y); // fade out well before the bottom edge
  return m * m;
}

float amountAt(vec2 px, vec2 size, float t) {
  return region(px / size) * (0.22 + 0.78 * cloud(px, t));
}

void main() {
  float pr = max(u_pixelRatio, 1.0);
  vec2 size = u_resolution / pr;
  vec2 px = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y) / pr;
  float t = u_time;

  float s = sin(u_angle), c = cos(u_angle);
  mat2 rot = mat2(c, -s, s, c);
  vec2 g = rot * px;
  vec2 centreG = (floor(g / u_cell) + 0.5) * u_cell;
  vec2 centre = transpose(rot) * centreG;

  float a = amountAt(centre, size, t);
  float radius = u_cell * 0.5 * sqrt(clamp(a * 1.35, 0.0, 0.92));
  float aa = 0.6 / pr + 0.35;
  float dotMask = 1.0 - smoothstep(radius - aa, radius + aa, length(g - centreG));

  float dotAlpha = dotMask * clamp(0.18 + a * 0.7, 0.0, 0.7) * step(0.015, a);
  float haze = amountAt(px, size, t) * 0.08;
  float alpha = clamp(max(dotAlpha, haze) * u_strength * mix(0.5, 1.0, u_live), 0.0, 1.0);

  float tone = smoothstep(0.25, 0.85, noise(px / 340.0 + vec2(t * 0.02, 7.0)));
  vec3 colour = mix(u_colorIdle, mix(u_colorA, u_colorB, tone), u_live);

  fragColor = vec4(colour * alpha, alpha); // premultiplied alpha
}`;

const SETTINGS = {
  cell: 3.5, // dot spacing in CSS px
  angle: (30 * Math.PI) / 180, // grid tilt
  strength: 0.75, // overall opacity, 0..1
  fps: 30, // animation frame cap
};

type Renderer = { stop: () => void; setLive: (live: boolean) => void };

/** Sets up WebGL on the canvas. Throws if WebGL2 is unavailable. */
function startDots(canvas: HTMLCanvasElement, initialLive: boolean, onLost: () => void): Renderer {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl || gl.isContextLost()) throw new Error("WebGL2 not available");

  const program = createProgram(gl, VERTEX, FRAGMENT);
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uTime = u("u_time");
  const uResolution = u("u_resolution");
  const uPixelRatio = u("u_pixelRatio");
  const uColorA = u("u_colorA");
  const uColorB = u("u_colorB");
  const uColorIdle = u("u_colorIdle");
  const uLive = u("u_live");
  gl.uniform1f(u("u_cell"), SETTINGS.cell);
  gl.uniform1f(u("u_angle"), SETTINGS.angle);
  gl.uniform1f(u("u_strength"), SETTINGS.strength);

  const applyColours = () => {
    gl.uniform3fv(uColorA, readThemeColour("--dots-a"));
    gl.uniform3fv(uColorB, readThemeColour("--dots-b"));
    gl.uniform3fv(uColorIdle, readThemeColour("--muted-foreground"));
  };
  applyColours();

  // Render at 2x at least, so the 4px dots stay round; cap at 3x for performance.
  const resize = () => {
    const pr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const w = Math.max(1, Math.round(canvas.clientWidth * pr));
    const h = Math.max(1, Math.round(canvas.clientHeight * pr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uResolution, w, h);
    gl.uniform1f(uPixelRatio, pr);
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let frame = 0;
  let visible = true;
  let liveTarget = initialLive ? 1 : 0;
  let liveValue = liveTarget;
  let lastDraw = performance.now();

  const draw = () => {
    const now = performance.now();
    // ~1s colour ease towards the target; instant with reduced motion.
    liveValue = reducedMotion.matches
      ? liveTarget
      : liveValue + (liveTarget - liveValue) * Math.min(1, ((now - lastDraw) / 1000) * 3);
    lastDraw = now;
    gl.uniform1f(uLive, liveValue);
    gl.uniform1f(uTime, reducedMotion.matches ? 0 : (now - start) / 1000);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Animate only while on screen, in a visible tab, and when motion is allowed.
  // The drift is slow, so ~30fps looks identical and saves GPU on 120Hz+ displays.
  // The 2ms slack keeps 60Hz at an even every-other-frame instead of jittering.
  const frameInterval = 1000 / SETTINGS.fps - 2;
  let lastTick = 0;
  const loop = (now: number) => {
    if (now - lastTick >= frameInterval) {
      lastTick = now;
      draw();
    }
    frame = requestAnimationFrame(loop);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!visible || document.hidden) return;
    if (reducedMotion.matches) draw();
    else loop(performance.now());
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (!frame) draw();
  });
  resizeObserver.observe(canvas);

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  intersection.observe(canvas);

  // Re-read colours when the theme switches (theme-provider toggles .light/.dark on <html>).
  const themeObserver = new MutationObserver(() => {
    applyColours();
    if (!frame) draw();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    onLost();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", sync);
  reducedMotion.addEventListener("change", sync);

  resize();
  sync();

  const stop = () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersection.disconnect();
    themeObserver.disconnect();
    canvas.removeEventListener("webglcontextlost", onContextLost);
    document.removeEventListener("visibilitychange", sync);
    reducedMotion.removeEventListener("change", sync);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    // Don't call WEBGL_lose_context here: React StrictMode remounts on the same canvas, and
    // getContext() would hand back the dead context. The browser frees it with the canvas.
  };

  const setLive = (live: boolean) => {
    liveTarget = live ? 1 : 0;
    lastDraw = performance.now();
    if (!frame) draw(); // reduced motion or paused: show the new state straight away
  };

  return { stop, setLive };
}

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile failed: ${log}`);
    }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Shader link failed: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

/**
 * Resolves a CSS colour token to linear 0..1 RGB. Computed colours can come back as oklch(),
 * so the value is painted onto a 1x1 canvas and read back as plain RGB.
 */
function readThemeColour(token: string): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const css = getComputedStyle(probe).color;
  probe.remove();

  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return [0.5, 0.5, 0.5];
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}
