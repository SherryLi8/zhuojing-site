"use client";
import { useRef, useState } from "react";
import { useLang } from "../context/lang";

const labels = {
  en: ["Intro", "About", "Design", "Photos", "Writing", "Art", "Index", "Fragments"],
  zh: ["开篇", "关于", "设计", "摄影", "文字", "艺术", "索引", "宇宙碎片"],
};

const row = 32;

export default function SectionDial({ active, select }: { active: number; select: (index: number) => void }) {
  const { lang } = useLang();
  const rail = useRef<HTMLElement>(null);
  const held = useRef<number | null>(null);
  const [point, setPoint] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = labels[lang];
  const focus = point ?? active;
  function indexAt(y: number) {
    const rows = Array.from(rail.current!.querySelectorAll<HTMLButtonElement>("[data-stop]"));
    const index = rows.findIndex(row => y < row.getBoundingClientRect().bottom);
    return index < 0 ? rows.length - 1 : index;
  }
  function pick(i: number) {
    select(i);
    setPoint(null);
    setMobileOpen(false);
  }
  return <div className="section-switch">
    <button className="dial-toggle" aria-expanded={mobileOpen} aria-controls="section-dial" onClick={() => setMobileOpen(!mobileOpen)}>
      {String(active + 1).padStart(2,"0")} · {items[active]} <span aria-hidden="true">≡</span>
    </button>
    <nav id="section-dial" ref={rail} aria-label={lang === "zh" ? "章节筛选" : "Section filter"}
      className={'section-dial' + (mobileOpen ? ' mobile-open' : '')}
      onWheel={() => setPoint(null)}
      onPointerEnter={e => setPoint(indexAt(e.clientY))}
      onPointerLeave={() => {
        if (held.current === null) { setPoint(null); }
      }}
      onFocus={e => {
        const idx = Number((e.target as HTMLElement).dataset.stop);
        if (Number.isInteger(idx)) setPoint(idx);
      }}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) { setPoint(null); }
      }}
      onPointerDown={e => {
        if (e.button !== 0 || !e.isPrimary) return;
        held.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setPoint(indexAt(e.clientY));
      }}
      onPointerMove={e => {
        if (e.isPrimary && (held.current === e.pointerId || e.pointerType === "mouse")) {
          setPoint(indexAt(e.clientY));
        }
      }}
      onLostPointerCapture={() => {
        held.current = null;
        if (!rail.current?.matches(":hover")) { setPoint(null); }
      }}
      onPointerUp={e => {
        if (held.current !== e.pointerId) return;
        held.current = null;
        pick(indexAt(e.clientY));
      }}
      onKeyDown={e => {
        if (e.key === "Escape") { setMobileOpen(false); setPoint(null); return; }
        const idx = Number((e.target as HTMLElement).dataset.stop);
        if (!Number.isInteger(idx)) return;
        const keys: Record<string, number> = {ArrowDown: Math.min(7,idx+1), ArrowUp: Math.max(0,idx-1), Home:0, End:7};
        const next = keys[e.key];
        if (next === undefined) return;
        e.preventDefault();
        rail.current?.querySelector<HTMLButtonElement>('[data-stop="'+next+'"]')?.focus();
        select(next);
      }}>
      {items.map((name, i) => (
        <button key={i} type="button" data-stop={i} aria-current={active === i ? "location" : undefined}
          data-shown={i === focus ? "" : undefined}
          onClick={e => { if (e.detail === 0) pick(i); }}>
          <i aria-hidden="true" className="dial-major" />
          {i < items.length - 1 && [1, 2, 3].map(n => (
            <i key={n} aria-hidden="true" className="dial-minor"
              style={{ top: row / 2 + n * row / 4 }} />
          ))}
          <span>{String(i+1).padStart(2,"0")}　{name}</span>
        </button>
      ))}
    </nav>
  </div>;
}
