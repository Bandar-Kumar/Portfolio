"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Engine } from "@/lib/engine";

/** The one canvas behind every page. It lives in the layout, so it survives navigation. */
export default function Universe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const path = usePathname();
  const [state, setState] = useState<"loading" | "on" | "off">("loading");
  const [playing, setPlaying] = useState(true);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = canvas.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let e: Engine;
    try {
      e = new Engine(el, reduced, () => setState((s) => (s === "loading" ? "on" : s)));
    } catch {
      setState("off"); // No WebGL2: the still image in CSS stays visible.
      return;
    }
    engine.current = e;
    setPlaying(!reduced);
    e.start();
    const measure = () => e.measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(document.body);
    addEventListener("resize", measure);
    const lost = () => setState("off");
    el.addEventListener("webglcontextlost", lost);
    return () => {
      watcher.disconnect();
      removeEventListener("resize", measure);
      el.removeEventListener("webglcontextlost", lost);
      e.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    engine.current?.measure();
    engine.current?.resetScroll();
    setActive(!!document.querySelector("[data-view]"));
  }, [path]);

  const toggle = () => {
    engine.current?.setPlaying(!playing);
    setPlaying(!playing);
  };

  return (
    <>
      <div className="universe" data-state={state} data-active={active} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      {state === "on" && active && (
        <button type="button" className="motion" aria-label={playing ? "Pause motion" : "Play motion"} onClick={toggle}>
          <span className="motion-text">{playing ? "Pause motion" : "Play motion"}</span>
          <svg className="motion-icon" viewBox="0 0 10 10" aria-hidden="true"><path d={playing ? "M2 1h2v8H2zM6 1h2v8H6z" : "M2.5 1 9 5 2.5 9z"} /></svg>
        </button>
      )}
    </>
  );
}
