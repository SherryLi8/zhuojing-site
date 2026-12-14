"use client";
import { type CSSProperties, useRef, useState } from "react";
import { useLang } from "../context/lang";

const labels = {
  en: ["Intro", "About", "Design", "Photos", "Writing", "Art", "Index", "Fragments"],
  zh: ["开篇", "关于", "设计", "摄影", "文字", "艺术", "索引", "宇宙碎片"],
};

// Keep the eight hit areas in place while the marks swing out along a circle.
const row = 32;
const half = (labels.en.length - 1) * row / 2;
const pivot = 100;
const radius = Math.hypot(pivot, half);
const angle = (y: number) => Math.asin(y / radius) * 180 / Math.PI;
const stops = labels.en.map((_, i) => {
  const y = i * row - half;
  return { angle: angle(y), offset: Math.sqrt(radius ** 2 - y ** 2) - pivot };
});
const ticks = stops.flatMap((stop, i) => {
  const next = stops[i + 1];
  return next ? [0, 1, 2, 3].map(j => stop.angle + (next.angle - stop.angle) * j / 4) : [stop.angle];
});

function DialScale({ index }: { index: number }) {
  return (
    <svg className="dial-scale" width="88" height="256" viewBox="0 0 88 256" aria-hidden="true">
      <g transform={`translate(${5 - pivot} 128)`} stroke="currentColor">
        {ticks.map((degrees, i) => (
          <line key={i} transform={`rotate(${degrees})`} x1={radius - (i % 4 ? 3 : 9)}
            x2={radius} y1="0" y2="0" opacity={i % 4 ? .25 : .65} />
        ))}
        <line className="dial-hand" style={{ transform: `rotate(${stops[index].angle}deg)` }}
          x1={radius - 18} x2={radius + 2} y1="0" y2="0" />
      </g>
    </svg>
  );
}

export default function SectionDial({ active, select }: { active: number; select: (index: number) => void }) {
  const { lang } = useLang();
  const rail = useRef<HTMLElement>(null);
  const held = useRef<number | null>(null);
  const [point, setPoint] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = labels[lang];
  function indexAt(y: number) {
    const rows = Array.from(rail.current!.querySelectorAll<HTMLButtonElement>("[data-stop]"));
    const index = rows.findIndex(row => y < row.getBoundingClientRect().bottom);
    return index < 0 ? rows.length - 1 : index;
  }
  function pick(i: number) {
    select(i);
    setMobileOpen(false);
    setPoint(null);
  }
  return <div className="section-switch">
    <button className="dial-toggle" aria-expanded={mobileOpen} aria-controls="section-dial" onClick={() => setMobileOpen(!mobileOpen)}>
      {String(active + 1).padStart(2,"0")} · {items[active]} <span aria-hidden="true">≡</span>
    </button>
    <nav id="section-dial" ref={rail} aria-label={lang === "zh" ? "章节筛选" : "Section filter"}
      className={'section-dial' + (expanded || point !== null || mobileOpen ? ' expanded' : '') + (mobileOpen ? ' mobile-open' : '')}
      onPointerEnter={() => setExpanded(true)} onPointerLeave={() => { if (held.current === null) { setExpanded(false); setPoint(null); } }}
      onFocus={() => setExpanded(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false); }}
      onPointerDown={e => {
        if (e.button !== 0 || !e.isPrimary) return;
        held.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setPoint(indexAt(e.clientY));
      }}
      onPointerMove={e => { if (held.current === e.pointerId) { setPoint(indexAt(e.clientY)); } }}
      onLostPointerCapture={() => { held.current = null; setPoint(null); }}
      onPointerUp={e => { if (held.current === e.pointerId) { held.current = null; pick(indexAt(e.clientY)); } }}
      onKeyDown={e => {
        if (e.key === "Escape") { setMobileOpen(false); setExpanded(false); return; }
        const idx = Number((e.target as HTMLElement).dataset.stop);
        if (!Number.isInteger(idx)) return;
        const keys: Record<string, number> = {ArrowDown: Math.min(7,idx+1), ArrowUp: Math.max(0,idx-1), Home:0, End:7};
        const next = keys[e.key];
        if (next === undefined) return;
        e.preventDefault();
        rail.current?.querySelector<HTMLButtonElement>('[data-stop="'+next+'"]')?.focus();
        select(next);
      }}>
      <DialScale index={point ?? active} />
      {items.map((name,i) => <button key={i} type="button" data-stop={i} aria-current={active === i ? "location" : undefined}
        style={{ "--arc": `${stops[i].offset.toFixed(2)}px` } as CSSProperties}
        className={point === i ? "scrubbed" : ""} onClick={e => { if (e.detail === 0) pick(i); }}>
        <i aria-hidden="true"/><span>{String(i+1).padStart(2,"0")}　{name}</span>
      </button>)}
    </nav>
  </div>;
}
