import { FRAGMENTS, VERTEX, type SceneName } from "./shaders";

/** One camera set-up. A page section names one with data-view="…". */
type View = {
  scene: SceneName;
  /** Scene parameters. hole: distance, inclination, azimuth, roll. planets: unused, radius, spin, light angle. */
  p: [number, number, number, number];
  /** Position of the subject on wide screens (x is a share of the half-width). */
  x: number;
  y: number;
  dim: number;
};

export const VIEWS: Record<string, View> = {
  arrival: { scene: "hole", p: [25, 0.1, 0.4, -0.16], x: 0.36, y: 0.04, dim: 1 },
  explorer: { scene: "hole", p: [17, 0.32, 1.1, 0.22], x: 0.52, y: 0.05, dim: 0.85 },
  gate: { scene: "gate", p: [0, 0, 0, 0], x: 0, y: 0, dim: 1 },
  medimind: { scene: "strata", p: [0, 1.62, 0.6, 0.5], x: 0.56, y: -0.06, dim: 1 },
  caption: { scene: "giant", p: [1, 0.98, 2.2, 2.45], x: -0.48, y: 0.02, dim: 1 },
  stars: { scene: "hole", p: [85, 0.2, 2.2, 0.3], x: 0.78, y: 0.62, dim: 0.75 },
  timeline: { scene: "hole", p: [13, 0.045, 3.1, -0.34], x: 0.72, y: 0, dim: 0.75 },
  lattice: { scene: "lattice", p: [0.22, 0.5, 0, 0], x: 0, y: 0, dim: 0.95 },
};

/** Set by the tone buttons in the Caption Express section; -1 means no tone chosen. */
export const live = { tone: -1 };

type Prog = { program: WebGLProgram; ready: boolean; loc: Record<string, WebGLUniformLocation | null> };
type Marker = { view: View; top: number; height: number };

const UNIFORMS = ["uRes", "uShift", "uTime", "uAlpha", "uDim", "uLocal", "uTone", "uSteps", "uP"];
const smooth = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class Engine {
  private gl: WebGL2RenderingContext;
  private progs = new Map<SceneName, Prog>();
  private parallel: { COMPLETION_STATUS_KHR: number } | null;
  private markers: Marker[] = [];
  private frame = 0;
  private time = 40;
  private last = 0;
  private scroll = -1;
  private tone = -1;
  private quality = 1;
  private slow = 0;
  private dirty = true;
  private playing = true;
  private small = false;
  private stacked = false;

  constructor(private canvas: HTMLCanvasElement, private reduced: boolean, private onFirstFrame: () => void) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;
    this.parallel = gl.getExtension("KHR_parallel_shader_compile");
    gl.bindVertexArray(gl.createVertexArray());
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.playing = !reduced;
  }

  /** Re-read section positions. Called on load, resize and page change. */
  measure() {
    const w = window.innerWidth, h = window.innerHeight;
    this.small = w <= 820;
    this.stacked = this.small && h >= w; // must match the portrait rule in globals.css
    const cap = this.small ? 520_000 : 1_250_000; // pixels drawn per frame, before adaptive scaling
    const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(cap / (w * h))) * this.quality;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.markers = [...document.querySelectorAll<HTMLElement>("[data-view]")].flatMap((el) => {
      const view = VIEWS[el.dataset.view ?? ""];
      const box = el.getBoundingClientRect();
      return view ? [{ view, top: box.top + window.scrollY, height: box.height }] : [];
    });
    this.dirty = true;
  }

  resetScroll() { this.scroll = -1; this.dirty = true; }
  invalidate() { this.dirty = true; }
  setPlaying(on: boolean) { this.playing = on; this.dirty = true; }

  start() {
    this.measure();
    const tick = (now: number) => {
      this.frame = requestAnimationFrame(tick);
      if (!document.hidden) this.step(now);
    };
    this.frame = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.progs.forEach((p) => this.gl.deleteProgram(p.program));
    this.progs.clear();
  }

  private get(name: SceneName): Prog | null {
    const gl = this.gl;
    let prog = this.progs.get(name);
    if (!prog) {
      const program = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENTS[name]]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      prog = { program, ready: false, loc: {} };
      this.progs.set(name, prog);
    }
    if (!prog.ready) {
      // Ask the driver without blocking, so compiling a later scene never freezes scrolling.
      if (this.parallel && !gl.getProgramParameter(prog.program, this.parallel.COMPLETION_STATUS_KHR)) return null;
      if (!gl.getProgramParameter(prog.program, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(prog.program)?.map((s) => gl.getShaderInfoLog(s)).join("\n");
        throw new Error(`Scene "${name}" failed to compile: ${logs}`);
      }
      for (const u of UNIFORMS) prog.loc[u] = gl.getUniformLocation(prog.program, u);
      prog.ready = true;
    }
    return prog;
  }

  private draw(view: View, p: number[], x: number, y: number, dim: number, local: number, alpha: number): boolean {
    const prog = this.get(view.scene);
    if (!prog) {
      // Still compiling: show open space rather than a stale frame.
      const far = VIEWS.stars;
      if (view !== far && this.progs.get("hole")?.ready) this.draw(far, far.p, far.x, far.y, far.dim * 0.7, 0, alpha);
      return false;
    }
    const { gl } = this, l = prog.loc, { width: w, height: h } = this.canvas;
    const aspect = w / h;
    gl.useProgram(prog.program);
    gl.uniform2f(l.uRes, w, h);
    // On narrow screens the subject moves above the text instead of beside it, and black holes are centred.
    const unit = h / Math.min(h, w * 1.35);
    if (this.stacked) gl.uniform2f(l.uShift, view.scene === "hole" ? 0 : x * 0.22, view.scene !== "gate" && view.scene !== "lattice" ? 0.5 * unit : 0);
    else gl.uniform2f(l.uShift, x * aspect * unit, y * unit);
    gl.uniform1f(l.uTime, this.time);
    gl.uniform1f(l.uAlpha, alpha);
    gl.uniform1f(l.uDim, this.small ? dim * (view === VIEWS.stars ? 0.4 : 0.8) : dim);
    gl.uniform1f(l.uLocal, local);
    gl.uniform1f(l.uTone, this.tone);
    gl.uniform1i(l.uSteps, this.small ? 110 : 170);
    gl.uniform4f(l.uP, p[0], p[1], p[2], p[3]);
    if (alpha < 1) gl.enable(gl.BLEND); else gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  private step(now: number) {
    const dt = Math.min(100, now - this.last);
    this.last = now;
    const target = window.scrollY;
    if (this.scroll < 0 || this.reduced) { if (this.scroll !== target) this.dirty = true; this.scroll = target; }
    const gap = target - this.scroll;
    if (Math.abs(gap) > 0.5) { this.scroll += gap * (1 - Math.exp(-dt / 170)); this.dirty = true; }
    if (this.tone !== live.tone) {
      // Glide between bands, but jump when switching the highlight on or off.
      if (this.tone < 0 || live.tone < 0 || Math.abs(live.tone - this.tone) < 0.01) this.tone = live.tone;
      else this.tone += (live.tone - this.tone) * (1 - Math.exp(-dt / 220));
      this.dirty = true;
    }
    if (this.playing) this.time += dt / 1000;
    if ((!this.playing && !this.dirty) || !this.markers.length) return;

    const vh = window.innerHeight, centre = this.scroll + vh / 2;
    let i = this.markers.findLastIndex((m) => m.top <= centre);
    if (i < 0) i = 0;
    // k runs 0→1 while a section boundary crosses the middle half of the screen.
    let a = this.markers[i], b = this.markers[i + 1], k = b ? (centre - b.top) / (vh * 0.8) + 0.5 : 0;
    if (k <= 0 && i > 0) {
      const back = (centre - a.top) / (vh * 0.8) + 0.5;
      if (back < 1) { b = a; a = this.markers[i - 1]; k = back; }
    }
    k = this.reduced ? Math.round(smooth(k)) : smooth(k);
    const local = (m: Marker) => this.reduced ? 0 : Math.max(-1, Math.min(1, (centre - m.top - m.height / 2) / (m.height / 2)));

    let ok: boolean;
    const same = b && a.view.scene === b.view.scene;
    if (b && k > 0 && same) {
      const p = a.view.p.map((v, n) => mix(v, b.view.p[n], k));
      ok = this.draw(a.view, p, mix(a.view.x, b.view.x, k), mix(a.view.y, b.view.y, k), mix(a.view.dim, b.view.dim, k), 0, 1);
    } else {
      ok = k >= 1 || this.draw(a.view, a.view.p, a.view.x, a.view.y, a.view.dim, local(a), 1);
      if (b && k > 0) ok = this.draw(b.view, b.view.p, b.view.x, b.view.y, b.view.dim, local(b), k) && ok;
    }
    this.dirty = !ok;
    if (!ok) return;
    this.onFirstFrame();
    // Once something is on screen, compile the page's other scenes in the background.
    const waiting = this.markers.filter((m) => !this.progs.get(m.view.scene)?.ready);
    if (waiting.length) { waiting.forEach((m) => this.get(m.view.scene)); this.dirty = true; return; }

    // Too slow for two thirds of a second? Draw fewer pixels.
    this.slow = this.playing && dt > 26 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 24 && this.quality > 0.45) { this.quality *= 0.82; this.slow = 0; this.measure(); }
  }
}
