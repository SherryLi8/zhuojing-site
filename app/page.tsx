"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { localizedSeries } from "./lib/photo-series";
import { imageProps, trailSrc } from "./lib/images";
import { trails, portraits } from "./lib/home-images.json";
import Link from "next/link";
import { DesignIntro, DesignRole } from "./components/DesignIntro";
import SectionDial from "./components/SectionDial";
import Fragments from "./components/Fragments";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "./context/lang";
import { TOP_BAR_HEIGHT } from "./components/TopBar";
import { useIsMobile } from "./hooks/useIsMobile";

// ─── Masked line ──────────────────────────────────────────────────────────────
function ML({ text, delay = 0, s }: { text: string; delay?: number; s?: React.CSSProperties }) {
  return (
    <div style={{ overflow: "hidden" }}>
      <motion.div style={s} initial={{ y: "105%" }} animate={{ y: "0%" }}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      >{text}</motion.div>
    </div>
  );
}

// ─── useInView ────────────────────────────────────────────────────────────────
function useInView(thr = 0.25) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: thr });
    obs.observe(el); return () => obs.disconnect();
  }, [thr]);
  return { ref, vis };
}

// ─── Spinning wheel ───────────────────────────────────────────────────────────
function Wheel({ size = 108, text = "DESIGN · WORDS · PHOTOS · ABOUT · " }: { size?: number; text?: string }) {
  const r = size / 2 - 10;
  const d = `M ${size/2},${size/2} m -${r},0 a ${r},${r} 0 1,1 ${r*2},0 a ${r},${r} 0 1,1 -${r*2},0`;
  return (
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <defs><path id="wp" d={d}/></defs>
        <text style={{ fontSize: 9.5, fill: "var(--faint)", letterSpacing: "0.14em", fontFamily: "var(--font-geist),sans-serif" }}>
          <textPath href="#wp">{text}</textPath>
        </text>
      </svg>
    </motion.div>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const works = [
  {
    title: "Zentea", category: "Branding", categoryZh: "品牌设计", year: "2024",
    note: "Tea and stillness, one taste.",
    noteZh: "禅茶一味",
    img: "/Images/ZENTEA/主图.png",
    lpImages: [
      "/Images/ZENTEA/主图.png",
      "/Images/ZENTEA/stationery.png",
      "/Images/ZENTEA/盒装.jpg",
      "/Images/ZENTEA/社媒.png",
    ],
  },
  {
    title: "Seasons", category: "Branding", categoryZh: "品牌设计", year: "2022",
    note: "Flowers for yourself, season after season.",
    noteZh: "一季一花，都送给自己。",
    img: "/Images/Seasons/主图.jpeg",
    lpImages: [
      "/Images/Seasons/主图.jpeg",
      "/Images/Seasons/帆布包.jpg",
      "/Images/Seasons/地广1.jpg",
      "/Images/Seasons/menu.jpg",
    ],
  },
  {
    title: "The Period", category: "Typography", categoryZh: "字体设计", year: "2025",
    note: "Some letters bleed.",
    noteZh: "有些字，会洇血。",
    img: "/Images/月经体/月经体%20主图.jpg",
    lpImages: ["/Images/月经体/月经体%20主图.jpg"],
  },
  {
    title: "形存意减", titleEn: "The Persistence of Form",
    category: "Editorial", categoryZh: "出版物设计", year: "2025–2026",
    note: "Form stays. Meaning leaks away.",
    noteZh: "形留下来，意义在途中流失。",
    img: "/Images/龙鳞装/主图.JPG",
    lpImages: ["/Images/龙鳞装/主图.JPG"],
    slug: "the-persistence-of-form-visual-simplification-and-contextual-loss",
  },
  {
    title: "八月花神", titleEn: "August Offering",
    category: "Product Design", categoryZh: "产品设计", year: "2026",
    note: "A robe worn once a year — fullness, year after year.",
    noteZh: "戏服一年穿一次，圆满可以年年端上桌。",
    img: "/Images/八月花神/主图.png",
    lpImages: ["/Images/八月花神/主图.png"],
    slug: "august-offering",
  },
  {
    title: "One Second", category: "Packaging", categoryZh: "包装设计", year: "2023",
    img: "/Images/One%20Second/主图.jpg",
  },
];

const artPieces = [
  { num: "03", title: "消失", titleEn: "Disappearance", medium: "Painting", mediumZh: "绘画", year: "2024", img: "/Images/消失.JPG" },
  { num: "02", title: "自画像雕塑", titleEn: "Self Portrait Sculpture", medium: "Sculpture", mediumZh: "雕塑", year: "2023", img: "/Images/Self-%20Portrait%20Sculpture/主图.JPG" },
];

const writings = [
  { title: "Reinscription of Cultural Meaning Through Design: How Visual and Material Transformations Reshape Meaning", titleZh: "以设计重写文化意义：视觉与物质转化如何重塑意义", tag: "Thesis", tagZh: "论文", date: "2024", href: "https://digitallibrary.usc.edu/asset-management/2A3BF1M2SUNBE", pub: true },
  { title: "以观看为方法",                                       titleZh: "以观看为方法",       tag: "随笔",   tagZh: "随笔", date: "2025", href: "#", pub: false },
  { title: "On Designing for Silence",                         titleZh: "为沉默而设计",       tag: "Essay",  tagZh: "随笔", date: "2025", href: "#", pub: false },
  { title: "Branding as Translation",                          titleZh: "品牌即翻译",         tag: "Essay",  tagZh: "随笔", date: "2024", href: "#", pub: false },
];

const awards = [
  { award: "Gold",                 org: "Graphis New Talent Annual", year: "2023", project: "Seasons" },
  { award: "Silver",               org: "Graphis New Talent Annual", year: "2023", project: "Salvation of Seven Deadly Sins" },
  { award: "Honorable Mention ×2", org: "Graphis New Talent Annual", year: "2023", project: "One Second · Orient" },
  { award: "Shortlist",            org: "TDC Young Ones",            year: "2023", project: "UToypia" },
];

type Preview = { src: string; title: string; detail: string; href: string };

function Overview({ section, title, action, href, items }: {
  section: 2 | 5;
  title: string;
  action: string;
  href: string;
  items: Preview[];
}) {
  const sizes = "(max-width: 767px) 43vw, " + (section === 2 ? "27vw" : "37vw");
  return (
    <section className="overview" data-sec={section} aria-label={title}>
      <div className="overview-grid">
        <header>
          <h2>{title}</h2>
          <Link href={href} className="work-cta">{action}</Link>
        </header>
        {items.map(item => (
          <Link className="overview-entry" href={item.href} key={item.href}>
            <div className="overview-image">
              <img {...imageProps(item.src, sizes)} alt="" />
            </div>
            <div className="overview-caption">
              <span>{item.title}</span>
              <small>{item.detail}</small>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Sequence individual frames for the homepage independently of the archive order.
const frames = [
  { id: "new-york", src: "/Images/Photos/1. New York/20220212-IMG_0612_副本.jpg", size: "21vw" },
  { id: "guiyang", size: "14vw" },
  { id: "florida", size: "25vw" },
  { id: "usc", src: "/Images/Photos/USC/IMG4755-R01-034.JPG", size: "22vw" },
  { id: "yosemite", size: "12vw" },
  { id: "los-angeles", size: "15vw" },
];

function PhotoSpread() {
  const { lang } = useLang();
  const series = localizedSeries(lang);
  const title = lang === "zh" ? "摄影" : "Photography";
  return (
    <section className="overview" data-sec="3" aria-label={title}>
      <div className="photo-layout">
        <header>
          <h2>{title}</h2>
          <Link href="/photos" className="work-cta">{lang === "zh" ? "全部照片" : "All photos"}</Link>
        </header>
        <div className="photo-spread">
          {frames.map(frame => {
            const photo = series.find(s => s.id === frame.id);
            if (!photo) return null;
            return (
              <Link className="photo-print" key={frame.id} href={"/photos?series=" + frame.id}>
                <img {...imageProps(frame.src ?? photo.img, "(max-aspect-ratio: 5/4) 50vw, " + frame.size)}
                  alt={`${photo.title} · ${photo.location}`} />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContentBlock() {
  const { lang } = useLang();
  const zh = lang === "zh";
  const [hovWrite, setHovWrite] = useState<number|null>(null);

  return (
    <>
      <Overview section={2} title={zh ? "设计" : "Design"}
        href="/design" action={zh ? "所有项目" : "All projects"}
        items={works.map(work => ({
          title: zh ? work.title : work.titleEn ?? work.title,
          detail: zh ? work.categoryZh : work.category,
          src: work.img,
          href: "/design?project=" + (work.slug ?? work.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")),
        }))}
      />
      <PhotoSpread />
      <section data-sec="4" className="writing-slide">
        <div>
          {writings.map((w, i) => (
            <motion.a key={i}
              href={w.pub ? w.href : undefined}
              target={w.pub && w.href.startsWith("http") ? "_blank" : undefined}
              rel={w.pub && w.href.startsWith("http") ? "noopener noreferrer" : undefined}
              onMouseEnter={() => setHovWrite(i)}
              onMouseLeave={() => setHovWrite(null)}
              animate={{ opacity: hovWrite !== null && hovWrite !== i ? 0.1 : w.pub ? 1 : 0.3 }}
              transition={{ duration: 0.2 }}
              style={{
                display: "grid", gridTemplateColumns: "1fr 88px",
                alignItems: "baseline", padding: "26px 0",
                borderTop: i === 0 ? "none" : "1px solid var(--line)",
                cursor: w.pub ? "pointer" : "default",
                textDecoration: "none",
              }}
            >
              <span style={{
                fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
                fontSize: "clamp(20px,1.7vw,26px)", color: "var(--dark)", lineHeight: 1.3,
              }}>
                {(() => {
                  const t = lang === "zh" ? w.titleZh : w.title;
                  const parts = t.split(": ");
                  return parts.length > 1
                    ? <>{parts[0]}:<br/>{parts.slice(1).join(": ")}</>
                    : <>{t}</>;
                })()}
                {w.pub && <span style={{ fontSize: 13, marginLeft: 8, color: "var(--faint)", fontStyle: "normal" }}>↗</span>}
              </span>
              <span style={{ fontSize: 10, letterSpacing: "0.18em", color: "var(--faint)", fontFamily: "var(--font-geist),sans-serif", textTransform: "uppercase" }}>{lang === "zh" ? w.tagZh : w.tag}</span>
            </motion.a>
          ))}
        </div>
      </section>
      <Overview section={5} title={zh ? "艺术" : "Art"}
        href="/art" action={zh ? "全部作品" : "All artwork"}
        items={artPieces.map(piece => ({
          title: zh ? piece.title : piece.titleEn,
          detail: (zh ? piece.mediumZh : piece.medium) + " · " + piece.year,
          src: piece.img,
          href: "/art?piece=" + piece.num,
        }))}
      />
    </>
  );
}

// ─── Index / Final screen ─────────────────────────────────────────────────────
const indexLinks = [
  { label: "Design",  labelZh: "设计",  desc: "Branding · Editorial · Packaging · Typography · UX/UI · Product · Creative · Motion", descZh: "品牌 · 交互 · 出版物 · 包装 · 字体 · 产品 · 创意 · 动态", href: "/design" },
  { label: "Photos",  labelZh: "摄影",  desc: "observation · travel",                      descZh: "观察 · 旅行",                               href: "/photos" },
  { label: "Art",     labelZh: "艺术",  desc: "ceramic · sculpture · painting · drawing · riso", descZh: "陶艺 · 雕塑 · 绘画 · 素描 · Riso",    href: "/art"    },
  { label: "Writing", labelZh: "文字",  desc: "essays · research",                         descZh: "随笔 · 研究",                               href: "/words"  },
  { label: "About",   labelZh: "关于",  desc: "Bio · Experience · Education",              descZh: "简介 · 工作经历 · 教育背景",                               href: "/about"  },
];

function FinalNav() {
  const { lang } = useLang();
  const isMobile = useIsMobile();
  const [hov, setHov] = useState<string|null>(null);
  return (
    <div style={{ width: "100%", padding: isMobile ? "0 6vw" : "0 8vw 0 18vw" }}>
      <div>
        {indexLinks.map(({ label, labelZh, desc, descZh, href }) => {
          const isAct = hov === label;
          const isDim = hov !== null && !isAct;
          return (
            <Link key={label} href={href}
              onMouseEnter={() => setHov(label)} onMouseLeave={() => setHov(null)}
              style={{ display: "block", textDecoration: "none" }}
            >
              <motion.div
                animate={{ opacity: isDim ? 0.1 : 1 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: "flex", alignItems: "baseline", justifyContent: "space-between",
                  padding: "20px 0", borderBottom: "1px solid var(--line)",
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: "2.5vw" }}>
                  <span style={{
                    fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
                    fontSize: "clamp(28px,2.8vw,42px)", color: "var(--dark)",
                  }}>{lang === "zh" ? labelZh : label}</span>
                  <span style={{
                    fontFamily: "var(--font-geist),sans-serif", fontSize: 11,
                    letterSpacing: "0.18em", color: "var(--faint)",
                  }}>{lang === "zh" ? descZh : desc}</span>
                </div>
                <motion.span
                  animate={{ opacity: isAct ? 1 : 0, x: isAct ? 0 : -8 }}
                  transition={{ duration: 0.2 }}
                  style={{ fontFamily: "var(--font-geist),sans-serif", fontSize: 13, color: "var(--dim)" }}
                >→</motion.span>
              </motion.div>
            </Link>
          );
        })}
      </div>

    </div>
  );
}

// Confine each trail to its own page, including while a photo fades out.
function PhotoTrail({ images }: { images: string[] }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = layer.current!;
    const copy = host.parentElement!.querySelector<HTMLElement>("[data-copy]")!;
    const dial = document.querySelector<HTMLElement>(".section-switch");
    const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let next = Math.floor(Math.random() * images.length);
    let x = -1000, y = -1000, last = -Infinity;
    function clear() {
      host.replaceChildren();
      x = y = -1000;
    }
    function warm(offset: number) {
      if (!enabled.matches) return;
      const image = new Image();
      image.fetchPriority = "low";
      image.src = trailSrc(images[(next + offset) % images.length]);
    }
    warm(0);
    warm(1);
    function move(e: MouseEvent) {
      if (!enabled.matches || e.timeStamp - last < 60 ||
          (e.target as Element)?.closest("a, button, nav, input, label")) return;
      const box = host.getBoundingClientRect();
      const cx = e.clientX, cy = e.clientY;
      if (Math.abs(box.top) > 2 || Math.hypot(cx - x, cy - y) < 104) return;
      // Test the complete photo footprint even when the dial is collapsed.
      const half = 95;
      const padding = half + 29;
      const overlaps = (r: DOMRect) =>
        cx + padding > r.left && cx - padding < r.right &&
        cy + padding > r.top && cy - padding < r.bottom;
      if (cx < half || cy < TOP_BAR_HEIGHT + half + 12 ||
          overlaps(copy.getBoundingClientRect()) || (dial && overlaps(dial.getBoundingClientRect()))) return;
      x = cx;
      y = cy;
      last = e.timeStamp;
      const photo = new Image();
      photo.alt = "";
      photo.style.left = (cx - box.left - half) + "px";
      photo.style.top = (cy - box.top - half) + "px";
      photo.onload = () => photo.classList.add("ready");
      photo.onerror = () => photo.remove();
      photo.onanimationend = () => photo.remove();
      photo.src = trailSrc(images[next]);
      if (host.childElementCount >= 5) host.firstElementChild?.remove();
      host.appendChild(photo);
      next = (next + 1) % images.length;
      warm(1);
    }
    const observer = new ResizeObserver(clear);
    if (dial) observer.observe(dial);
    observer.observe(copy);
    observer.observe(host);
    const section = host.parentElement!;
    section.addEventListener("mousemove", move);
    window.addEventListener("scroll", clear, { passive: true });
    enabled.addEventListener("change", clear);
    return () => {
      observer.disconnect();
      section.removeEventListener("mousemove", move);
      window.removeEventListener("scroll", clear);
      enabled.removeEventListener("change", clear);
      clear();
    };
  }, [images]);
  return <div className="photo-trail" aria-hidden="true" ref={layer} />;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const { lang } = useLang();
  const isMobile = useIsMobile();
  const [topVis, setTopVis] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setTopVis(true), 3000);
    const hide = () => setScrolled(window.scrollY > 40);
    hide();
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", hide);
    };
  }, []);

  const destination = useRef<number | null>(null);
  const selectSection = useCallback((index: number) => {
    destination.current = null;
    document.querySelector<HTMLElement>(`.portfolio-home > [data-sec="${index}"]`)
      ?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  useEffect(() => {
    const pages = document.querySelectorAll<HTMLElement>(".portfolio-home > [data-sec]");
    // The dial and page share one gesture, even when the pointer crosses the rail.
    let current = 0;
    let lastTime = -Infinity;
    let lastTurn = -Infinity;
    let direction = 0;
    let distance = 0;
    let previous = 0;
    let peak = 0;
    let turned = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function wheel(event: WheelEvent) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
          event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;

      const now = event.timeStamp;
      const step = Math.sign(event.deltaY);
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const amount = Math.abs(event.deltaY) * unit;
      // A new swipe may start while the previous one still emits small momentum events.
      const renewed = turned && now - lastTurn > 220 && previous < peak * .45 &&
        amount >= 5 && amount > previous * 1.7;
      if (now - lastTime > 105 || step !== direction || renewed) {
        direction = step;
        distance = 0;
        peak = 0;
        turned = false;
      }
      lastTime = now;
      previous = amount;
      peak = Math.max(peak, amount);
      if (turned) {
        event.preventDefault();
        return;
      }

      // Reverse from the requested page even before the animation passes halfway.
      const index = destination.current ?? current;
      const rect = pages[index].getBoundingClientRect();
      if (rect.height > window.innerHeight + 1 &&
          (step > 0 ? rect.bottom > window.innerHeight + 1 : rect.top < -1)) return;
      const target = pages[index + step];
      if (!target) {
        if (destination.current !== null) event.preventDefault();
        return;
      }
      event.preventDefault();
      distance += amount;
      if (distance < (step < 0 ? 16 : 28)) return;
      turned = true;
      lastTurn = now;
      destination.current = index + step;
      const tall = target.getBoundingClientRect().height > window.innerHeight + 1;
      target.scrollIntoView({
        behavior: reduced.matches ? "instant" : "smooth",
        block: step < 0 && tall ? "end" : "start",
      });
    }
    function settled() {
      destination.current = null;
      update();
    }
    function update() {
      const mid = window.innerHeight / 2;
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const rect = page.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom > mid) {
          current = i;
          if (i === destination.current && Math.abs(rect.top) < 1) destination.current = null;
          setActiveNav(Number(page.dataset.sec));
          break;
        }
      }
    }
    update();
    const observer = new ResizeObserver(update);
    pages.forEach(page => observer.observe(page));
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("scrollend", settled);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("scroll", update);
      window.removeEventListener("scrollend", settled);
      window.removeEventListener("resize", update);
    };
  }, []);

  const ps: React.CSSProperties = {
    fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
    fontSize: "clamp(24px,2.8vw,44px)", color: "var(--dim)", display: "block",
  };

  return (
    <>
      <SectionDial active={activeNav} select={selectSection}/>
      <div className="portfolio-home" lang={lang}>

        {/* 01 — POEM */}
        <section data-sec="0" style={{
          height: "100svh", position: "relative",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "var(--bg)", overflow: "hidden",
          paddingTop: TOP_BAR_HEIGHT,
        }}>

          {!isMobile && activeNav === 0 && <PhotoTrail key={lang} images={trails} />}
          <div data-copy style={{ textAlign: "center", maxWidth: "88vw", textWrap: "balance", marginBottom: "6vh", position: "relative", zIndex: 60 }}>
            <AnimatePresence mode="wait">
              {lang === "zh" ? (
                <motion.div key="zh" initial={{ opacity: 0, filter: "blur(8px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.25, 0, 0, 1] }}
                  style={{ lineHeight: 1.55 }}
                >
                  <ML text="以我观物，" delay={0.1} s={ps}/>
                  <ML text="故物皆著我之色彩。" delay={0.45} s={ps}/>
                </motion.div>
              ) : (
                <motion.div key="en" initial={{ opacity: 0, filter: "blur(8px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.25, 0, 0, 1] }}
                  style={{ lineHeight: 1.55 }}
                >
                  <ML text="Through my eyes," delay={0.1} s={ps}/>
                  <ML text="the world takes on my colors." delay={0.45} s={ps}/>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Arrow — fades out on scroll */}
          <motion.div
            animate={{ opacity: scrolled ? 0 : topVis ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: "absolute", bottom: 44, left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}
          >
            <motion.span animate={{ y: [0, 7, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
              <svg width="32" height="18" viewBox="0 0 32 18" fill="none">
                <path d="M1 1L16 16L31 1" stroke="var(--faint)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </motion.span>
          </motion.div>
        </section>

        {/* 02 — ABOUT */}
        <section data-sec="1" style={{ position: "relative",
          minHeight: "100svh", display: "flex", alignItems: "center",
          padding: isMobile ? "72px 6vw" : "72px 10vw 72px 18vw", background: "var(--bg)",
        }}>
          {!isMobile && activeNav === 1 && <PhotoTrail key={lang} images={portraits} />}
          <AboutBlock/>
        </section>

        {/* 03–06 — PORTFOLIO */}
        <ContentBlock/>

        {/* 07 — INDEX */}
        <section data-sec="6" style={{
          minHeight: "100svh", background: "var(--bg)", position: "relative",
          display: "flex", flexDirection: "column", justifyContent: "center",
          borderTop: "1px solid var(--line)",
        }}>
          <FinalNav/>
          {/* Copyright pinned to bottom */}
          <div style={{
            position: "absolute", bottom: 28, left: 0, right: 0,
            padding: isMobile ? "0 6vw" : "0 8vw 0 18vw",
            fontFamily: "var(--font-geist),sans-serif", fontSize: 11,
            letterSpacing: "0.15em", color: "var(--faint)",
          }}>
            © 2026 · ZHUOJING LI
          </div>
        </section>
        <Fragments/>

      </div>
    </>
  );
}

// ─── About block ──────────────────────────────────────────────────────────────
function AboutBlock() {
  const { ref, vis } = useInView(0.3);
  const { lang } = useLang();
  const name = lang === "zh" ? "李卓璟" : "Zhuojing Li";

  return (
    <div className="home-bio" data-copy ref={ref} style={{ maxWidth: "min(100%, 30em)", fontSize: "clamp(18px,1.8vw,26px)", position: "relative", zIndex: 60 }}>
      <div className="bio-name">
        <motion.div
          style={{ fontFamily: "var(--font-newsreader),serif", fontWeight: 200, fontSize: "inherit", color: "var(--dark)", lineHeight: 1.1 }}
          initial={{ y: "105%" }} animate={vis ? { y: "0%" } : {}}
          transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
        >{name}</motion.div>
      </div>

      <motion.p
        style={{
          fontFamily: "var(--font-geist),sans-serif", fontSize: "clamp(15px,1.2vw,18px)",
          color: "var(--dark)", lineHeight: 1.35, marginBlock: "0 24px",
        }}
        initial={{ opacity: 0 }} animate={vis ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.12 }}
      ><DesignRole /></motion.p>

      <motion.p
        style={{
          fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
          fontSize: "inherit", lineHeight: lang === "zh" ? 1.65 : 1.45, textWrap: "pretty", color: "var(--dim)",
          marginBlock: "0 20px",
        }}
        initial={{ opacity: 0, y: 12 }} animate={vis ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      ><DesignIntro /></motion.p>

      <motion.div initial={{ opacity: 0 }} animate={vis ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Link className="work-cta" href="/about">{lang === "zh" ? "完整简介" : "Full bio"}</Link>
      </motion.div>
    </div>
  );
}
