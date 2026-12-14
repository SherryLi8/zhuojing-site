"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../context/lang";

const labels = {
  en: ["Intro", "About", "Work", "Photos", "Writing", "Art", "Index", "Fragments"],
  zh: ["开篇", "关于", "设计", "摄影", "文字", "艺术", "索引", "宇宙碎片"],
};

export default function SectionDial({ active, select }: { active: number; select: (index: number) => void }) {
  const { lang } = useLang();
  const rail = useRef<HTMLElement>(null);
  const held = useRef<number | null>(null);
  const lastWheel = useRef(-Infinity);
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
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      const now = performance.now();
      const elapsed = now - lastWheel.current;
      lastWheel.current = now;
      if (elapsed < 140) return;
      select(Math.max(0, Math.min(items.length - 1, active + Math.sign(e.deltaY))));
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [active, items.length, select]);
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
      {items.map((name,i) => <button key={i} type="button" data-stop={i} aria-current={active === i ? "location" : undefined}
        className={point === i ? "scrubbed" : ""} onClick={e => { if (e.detail === 0) pick(i); }}>
        <i aria-hidden="true"/><span>{String(i+1).padStart(2,"0")}　{name}</span>
      </button>)}
    </nav>
  </div>;
}
