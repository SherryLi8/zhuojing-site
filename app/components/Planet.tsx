"use client";
import { useEffect, useRef } from "react";
import { drawPlanet } from "../lib/planet";

export default function Planet({ night = false }: { night?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    function redraw() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = Math.min(1800, Math.round(canvas.clientWidth * devicePixelRatio));
        if (!width || canvas.width === width && canvas.dataset.ready) return;
        canvas.width = width;
        canvas.height = Math.round(width * 0.8);
        drawPlanet(ctx!, night);
        canvas.dataset.ready = "true";
      });
    }
    const resize = new ResizeObserver(redraw);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) resize.observe(canvas);
      else resize.disconnect();
    }, { rootMargin: "240px" });
    observer.observe(canvas);
    return () => { observer.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); };
  }, [night]);
  return <canvas ref={ref} className="planet" width="1000" height="800" aria-hidden="true"/>;
}
