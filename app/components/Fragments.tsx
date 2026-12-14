"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "../context/lang";
import { useAtlas } from "../context/atlas";
import Planet from "./Planet";

export default function Fragments({ standalone = false }: { standalone?: boolean }) {
  const { lang } = useLang();
  const zh = lang === "zh";
  const router = useRouter();
  const { items, setItems } = useAtlas();
  const [state, setState] = useState<"idle" | "busy" | "wrong" | "error" | "timeout">("idle");
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const busy = state === "busy";
  useEffect(() => {
    const reset = () => {
      pending.current?.abort();
      pending.current = null;
      if (input.current) input.current.value = "";
      setState("idle");
    };
    window.addEventListener("pagehide", reset);
    return () => { pending.current?.abort(); pending.current = null; window.removeEventListener("pagehide", reset); };
  }, []);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    if (items) { router.push("/fragments"); return; }
    const passphrase = input.current?.value.trim();
    if (!passphrase) { setState("wrong"); input.current?.focus(); return; }
    const request = new AbortController();
    pending.current = request;
    const timer = window.setTimeout(() => request.abort(), 10000);
    setState("busy");
    try {
      const response = await fetch("/api/fragments", {
        method: "POST", body: passphrase, cache: "no-store", signal: request.signal,
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
      });
      if (request.signal.aborted) return;
      if (!response.ok) {
        setState(response.status === 401 ? "wrong" : "error");
        input.current?.select();
        return;
      }
      const entries = await response.json();
      if (!Array.isArray(entries) || !entries.length) throw new Error("Empty atlas");
      if (request.signal.aborted) return;
      if (input.current) input.current.value = "";
      setItems(entries);
      setState("idle");
      if (!standalone) router.push("/fragments");
    } catch {
      if (pending.current === request) setState(request.signal.aborted ? "timeout" : "error");
    } finally {
      window.clearTimeout(timer);
      if (pending.current === request) pending.current = null;
    }
  }

  const messages = zh
    ? { idle: "", busy: "正在核对暗号…", wrong: "暗号不对，请再试一次。", error: "星图暂时打不开，请重试。", timeout: "连接超时，请重试。" }
    : { idle: "", busy: "Checking passphrase…", wrong: "That passphrase didn’t match. Try again.", error: "Couldn’t open the atlas. Please try again.", timeout: "Connection timed out. Please try again." };

  return <section id="fragments" data-sec="7" className="fragments" aria-labelledby="fragments-title">
    <div className="fragment-copy">
      <p className="fragment-meta">{zh ? "私人星图" : "Private atlas"}</p>
      <h2 id="fragments-title">{zh ? "宇宙碎片" : <>Cosmic<br/><em>Fragments</em></>}</h2>
      <p className="fragment-note">{zh ? "写给知道暗号的你。" : "For those who know the passphrase."}</p>
      <form onSubmit={unlock} className="fragment-form" aria-busy={busy}>
        {!items && <div className="pass-field">
          <input id="fragment-pass" ref={input} type="password" required maxLength={128}
            readOnly={busy} autoComplete="current-password" aria-label={zh ? "暗号" : "Passphrase"}
            placeholder={zh ? "输入暗号" : "Passphrase"} aria-describedby="fragment-status"
            aria-invalid={state === "wrong"} onFocus={() => { if (!standalone) router.prefetch("/fragments"); }}
            onChange={() => setState("idle")}/>
        </div>}
        <button type="submit" disabled={busy}>
          {busy && <span className="unlock-spinner" aria-hidden="true"/>}
          {busy ? (zh ? "正在解锁" : "Unlocking") : items ? (zh ? "进入星图" : "Enter atlas") : (zh ? "解锁星图" : "Unlock atlas")}
        </button>
        <p id="fragment-status" role="status">{messages[state]}</p>
      </form>
    </div>
    <div className="fragment-sky"><Planet/></div>
  </section>;
}
