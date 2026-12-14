"use client";
import { type CSSProperties, useRef, useState } from "react";
import { useLang } from "../context/lang";

const labels = {
  en: ["Intro", "About", "Design", "Photos", "Writing", "Art", "Index", "Fragments"],
  zh: ["开篇", "关于", "设计", "摄影", "文字", "艺术", "索引", "宇宙碎片"],
};

// Each tick keeps its own place in the straight rail and fans out from there.
// Only the artwork moves. The eight 32px pointer targets stay still.
const row = 32;
const half = (labels.en.length - 1) * row / 2;
const radius = Math.hypot(100, half);

function arcStyle(position: number, focus: number) {
  const y = position * row - half;
  const spread = Math.max(-1, Math.min(1, position - focus)) * 6;
  const reach = Math.max(0, 7 - Math.abs(position - focus) * 3.5);
  const angle = Math.asin(y / radius);
  const offset = radius * Math.cos(angle) - 100;
  return {
    "--arc": (offset - 10 + reach).toFixed(2) + "px",
    "--tilt": angle.toFixed(4) + "rad",
    "--spread": spread + "px",
    "--lag": Math.abs(position - focus) * 12 + "ms",
  } as CSSProperties;
}

export default function SectionDial({ active, select }: { active: number; select: (index: number) => void }) {
  const { lang } = useLang();
  const rail = useRef<HTMLElement>(null);
  const held = useRef<number | null>(null);
  const [point, setPoint] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = labels[lang];
  const focus = point ?? active;
  const first = Math.max(0, Math.min(focus - 1, items.length - 3));
  function indexAt(y: number) {
    const rows = Array.from(rail.current!.querySelectorAll<HTMLButtonElement>("[data-stop]"));
    const index = rows.findIndex(row => y < row.getBoundingClientRect().bottom);
    return index < 0 ? rows.length - 1 : index;
  }
  function pick(i: number) {
    select(i);
    setMobileOpen(false);
  }
  return <div className="section-switch">
    <button className="dial-toggle" aria-expanded={mobileOpen} aria-controls="section-dial" onClick={() => setMobileOpen(!mobileOpen)}>
      {String(active + 1).padStart(2,"0")} · {items[active]} <span aria-hidden="true">≡</span>
    </button>
    <nav id="section-dial" ref={rail} aria-label={lang === "zh" ? "章节筛选" : "Section filter"}
      className={'section-dial' + (expanded || mobileOpen ? ' expanded' : '') + (mobileOpen ? ' mobile-open' : '')}
      onPointerEnter={e => {
        setPoint(indexAt(e.clientY));
        setExpanded(true);
      }}
      onPointerLeave={() => {
        if (held.current === null) { setExpanded(false); setPoint(null); }
      }}
      onFocus={e => {
        const idx = Number((e.target as HTMLElement).dataset.stop);
        if (Number.isInteger(idx)) setPoint(idx);
        setExpanded(true);
      }}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) { setExpanded(false); setPoint(null); }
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
          setExpanded(true);
        }
      }}
      onLostPointerCapture={() => {
        held.current = null;
        if (!rail.current?.matches(":hover")) { setPoint(null); setExpanded(false); }
      }}
      onPointerUp={e => {
        if (held.current !== e.pointerId) return;
        held.current = null;
        pick(indexAt(e.clientY));
      }}
      onKeyDown={e => {
        if (e.key === "Escape") { setMobileOpen(false); setExpanded(false); setPoint(null); return; }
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
          data-lens={i === focus ? "center" : i >= first && i < first + 3 ? "near" : undefined}
          style={arcStyle(i, focus)} onClick={e => { if (e.detail === 0) pick(i); }}>
          <i aria-hidden="true" className="dial-major" />
          {i < items.length - 1 && [1, 2, 3].map(n => (
            <i key={n} aria-hidden="true" className="dial-minor"
              style={{ ...arcStyle(i + n / 4, focus), top: row / 2 + n * row / 4 }} />
          ))}
          <span>{String(i+1).padStart(2,"0")}　{name}</span>
        </button>
      ))}
    </nav>
  </div>;
}
