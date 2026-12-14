"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useLang } from "../context/lang";

type Fragment = { en: string; zh: string; textEn: string; textZh: string; x: number; y: number };
const stars = [[7,65],[14,20],[18,47],[22,81],[30,12],[33,38],[41,64],[46,27],[56,84],[61,32],[70,52],[77,13],[83,71],[92,40],[97,58]];
function Orbit({ open }: { open: boolean }) {
  return <svg className={'fragment-orbit' + (open ? ' open' : '')} viewBox="0 0 500 360" aria-hidden="true">
    <g fill="currentColor">{stars.map(([x,y],i) => <circle key={i} cx={x*5} cy={y*3.6} r={i%4 === 0 ? 1.6 : .8} opacity={.3+i%3*.18}/>)}</g>
    <g transform="rotate(-23 250 180)" fill="none" stroke="currentColor">
      <ellipse cx="250" cy="180" rx="207" ry="86" opacity=".32" strokeWidth=".75" strokeDasharray="280 12 150 360"/>
      <ellipse cx="250" cy="180" rx="203" ry="81" opacity=".38" strokeWidth=".7" strokeDasharray="1 7"/>
      <path d="M60 181h8m-4-4v8M433 149h8m-4-4v8" strokeWidth="1"/>
    </g>
  </svg>;
}
export default function Fragments() {
  const { lang } = useLang();
  const zh = lang === "zh";
  const [items, setItems] = useState<Fragment[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<"idle" | "busy" | "wrong" | "error">("idle");
  const field = useRef<HTMLInputElement>(null);
  const lockButton = useRef<HTMLButtonElement>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    function clear() { controller.current?.abort(); setItems(null); setStatus("idle"); }
    window.addEventListener("pagehide", clear);
    return () => { window.removeEventListener("pagehide", clear); controller.current?.abort(); };
  }, []);
  async function unlock(e: FormEvent) {
    e.preventDefault();
    if (!field.current?.value || status === "busy") return;
    controller.current = new AbortController();
    setStatus("busy");
    try {
      const response = await fetch("/api/fragments", { method:"POST", headers:{"Content-Type":"text/plain;charset=UTF-8"}, body:field.current.value, cache:"no-store", signal: controller.current.signal });
      if (!response.ok) { setStatus(response.status === 401 ? "wrong" : "error"); field.current?.select(); return; }
      const fragments: Fragment[] = await response.json();
      setSelected(0); setItems(fragments); setStatus("idle");
      requestAnimationFrame(() => lockButton.current?.focus({preventScroll:true}));
    } catch { if (!controller.current?.signal.aborted) setStatus("error"); }
  }
  const current = items?.[selected];
  return <section id="fragments" data-sec="7" className="fragments" aria-labelledby="fragments-title">
    <div className="fragment-copy">
      <p className="fragment-meta"><span aria-hidden="true">✧</span>{zh ? "私人星图" : "PRIVATE ATLAS"}</p>
      <h2 id="fragments-title">{zh ? "宇宙碎片" : <>Cosmic<br/><em>Fragments</em></>}</h2>
      {items ? <div className="fragment-detail" aria-live="polite">
        <h3>{current?.[lang]}</h3><p>{zh ? current?.textZh : current?.textEn}</p>
        <button ref={lockButton} className="fragment-lock" onClick={() => { setItems(null); requestAnimationFrame(() => field.current?.focus({preventScroll:true})); }}>{zh ? "锁上星图" : "Lock atlas"}</button>
      </div> : <>
        <p className="fragment-note">{zh ? "给知道暗号的你。" : "For those who know the passphrase."}</p>
        <form onSubmit={unlock} className="fragment-form">
          <label htmlFor="fragment-pass">{zh ? "暗号" : "Passphrase"}</label>
          <div><input id="fragment-pass" ref={field} type="password" required maxLength={128} autoComplete="off" aria-describedby="fragment-status" onChange={() => { if (status !== "busy") setStatus("idle"); }}/>
          <button disabled={status === "busy"}>{status === "busy" ? "…" : zh ? "进入" : "Enter"}</button></div>
          <p id="fragment-status" role="status">{status === "wrong" ? zh ? "暗号不对，再试一次。" : "That passphrase didn’t match." : status === "error" ? zh ? "暂时无法打开，请重试。" : "Couldn’t open the atlas. Try again." : ""}</p>
        </form></>}
    </div>
    <div className="fragment-sky"><Orbit open={!!items}/>
      {items?.map((item,i) => <button type="button" key={i} style={{ left:item.x+"%", top:item.y+"%" }} aria-pressed={i === selected}
        aria-label={item[lang]} className="fragment-star" onClick={() => setSelected(i)}><span aria-hidden="true">✦</span><small>{item[lang]}</small></button>)}
    </div>
  </section>;
}
