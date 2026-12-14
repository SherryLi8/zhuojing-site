"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLang } from "../context/lang";
import { TOP_BAR_HEIGHT } from "../lib/constants";
import { useIsMobile } from "../hooks/useIsMobile";
export { TOP_BAR_HEIGHT }; // re-export so existing imports still work

export default function TopBar() {
  const { lang, toggle } = useLang();
  const isMobile = useIsMobile();

  const atlas = usePathname() === "/fragments";
  return (
    <div className={atlas ? "atlas-bar" : undefined} style={{
      position: "fixed", top: 0, left: 0, right: 0,
      height: TOP_BAR_HEIGHT, zIndex: 300,
      background: "var(--bg)", borderBottom: "1px solid var(--line)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: isMobile ? "0 20px 0 52px" : "0 40px",
    }}>
      <Link href="/" style={{
        fontFamily: "var(--font-newsreader),serif",
        fontWeight: 200, fontSize: 15, letterSpacing: "0.14em",
        color: "var(--dark)", lineHeight: 1, padding: "12px 0",
      }}>Zhuojing Li</Link>

      {/* Right: language toggle */}
      <button onClick={toggle} style={{
        fontFamily: "var(--font-geist),sans-serif",
        fontSize: 13, letterSpacing: "0.1em",
        color: "var(--faint)", border: "1px solid var(--line)", borderRadius: 2,
        padding: "4px 10px", background: "none", cursor: "pointer",
      }}>
        <span style={{ color: lang === "en" ? "var(--dark)" : "var(--faint)" }}>EN</span>
        <span style={{ margin: "0 5px", color: "var(--line)" }}>/</span>
        <span style={{ color: lang === "zh" ? "var(--dark)" : "var(--faint)" }}>中文</span>
      </button>
    </div>
  );
}
