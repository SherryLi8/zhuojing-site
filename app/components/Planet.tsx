"use client";
import { useEffect, useRef } from "react";
import { drawPlanet } from "../lib/planet";

export default function Planet({ night = false }: { night?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const layer = overlay.current!;
    const ctx = canvas.getContext("2d");
    const sky = layer.getContext("2d");
    if (!ctx || !sky) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let render: ReturnType<typeof drawPlanet> | undefined;
    let visible = false, frame = 0, time = 0, previous = 0;
    function animate(now: number) {
      if (!previous || now - previous >= 1000 / 30 - 1) {
        if (previous) time += Math.min(100, now - previous) / 1000;
        previous = now;
        render?.(sky!, time);
      }
      frame = requestAnimationFrame(animate);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!visible || document.hidden) return;
      const width = Math.min(1800, Math.round(canvas.clientWidth * devicePixelRatio));
      if (!width) return;
      if (!render || canvas.width !== width) {
        canvas.width = layer.width = width;
        canvas.height = layer.height = Math.round(width * .8);
        render = drawPlanet(ctx!, night);
        canvas.dataset.ready = layer.dataset.ready = "true";
      }
      render(sky!, time);
      if (!reduced.matches) frame = requestAnimationFrame(animate);
    }
    const resize = new ResizeObserver(refresh);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
    resize.observe(canvas);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [night]);
  return (
    <>
      <canvas ref={ref} className="planet" width="1000" height="800" aria-hidden="true" />
      <canvas ref={overlay} className="planet" width="1000" height="800" aria-hidden="true"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
    </>
  );
}
