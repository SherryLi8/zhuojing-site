"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "../context/lang";
import { useAtlas } from "../context/atlas";
import Fragments from "../components/Fragments";
import Planet from "../components/Planet";
import { orbit } from "../lib/planet";

const positions = [3.26, 5.56, 0.92];

export default function AtlasPage() {
  const { items, setItems } = useAtlas();
  const { lang } = useLang();
  const router = useRouter();
  const [selected, setSelected] = useState(0);
  const zh = lang === "zh";

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!items) return;
    const count = items.length;
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowRight") setSelected(i => (i + 1) % count);
      if (event.key === "ArrowLeft") setSelected(i => (i + count - 1) % count);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [items]);

  if (!items) return <Fragments standalone/>;
  const current = items[selected] ?? items[0];
  return <main className="atlas">
    <header className="atlas-header">
      <h1>{zh ? "宇宙碎片" : <>Cosmic <em>Fragments</em></>}</h1>
      <button type="button" onClick={() => { setItems(null); router.replace("/#fragments"); }}>
        {zh ? "锁定并返回" : "Lock & return"}
      </button>
    </header>
    <div className="atlas-body">
      <article className="atlas-reading" aria-live="polite" aria-atomic="true">
        <div key={selected} className="atlas-entry">
          <h2>{current[lang]}</h2>
          <p>{zh ? current.textZh : current.textEn}</p>
        </div>
      </article>
      <div className="atlas-chart" role="group" aria-label={zh ? "选择碎片" : "Choose a fragment"}>
        <Planet night/>
        {items.map((item,i) => {
          const { x, y } = orbit(positions[i] ?? (i / items.length) * 2 * Math.PI, 446);
          return <button key={i} type="button" className="atlas-pin" style={{ left: x / 10 + "%", top: y / 8 + "%" }}
            aria-label={item[lang]} aria-pressed={selected === i} onClick={() => setSelected(i)}>
            <span>{item[lang]}</span>
          </button>;
        })}
      </div>
    </div>
    <nav className="atlas-index" aria-label={zh ? "随笔目录" : "Fragments"}>
      {items.map((item,i) => <button key={i} type="button" onClick={() => setSelected(i)} aria-pressed={i === selected}>
        {item[lang]}
      </button>)}
    </nav>
  </main>;
}
