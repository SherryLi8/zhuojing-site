"use client";
import { useEffect, useRef, useState, useCallback } from "react";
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
];

const P = "/Images/Photos";
const photos = [
  { id: "new-york",    title: "New York",    titleZh: "纽约",      series: "In Between",  seriesZh: "过渡",   year: "2022", img: `${P}/1. New York/Featured.jpg` },
  { id: "guiyang",     title: "Guiyang",     titleZh: "贵阳",      series: "Home Ground", seriesZh: "故土",   year: "2022", img: `${P}/2.Guiyang/LP.jpg` },
  { id: "los-angeles", title: "Los Angeles", titleZh: "洛杉矶",    series: "Silver",      seriesZh: "银盐",   year: "2023", img: `${P}/Los Angeles/LP主图.jpg` },
  { id: "usc",         title: "USC",         titleZh: "南加大",    series: "Residency",   seriesZh: "驻留",   year: "2024", img: `${P}/USC/LP主图.JPG` },
  { id: "yosemite",    title: "Yosemite",    titleZh: "优胜美地",  series: "Exposure",    seriesZh: "曝光",   year: "2023", img: `${P}/Yosemite/000236660001_副本.jpg` },
];

const artPieces = [
  { title: "消失", titleEn: "Disappearance", medium: "Painting", mediumZh: "绘画", year: "2024", img: "/Images/消失.JPG" },
  { title: "自画像雕塑", titleEn: "Self Portrait Sculpture", medium: "Sculpture", mediumZh: "雕塑", year: "2023", img: "/Images/Self-%20Portrait%20Sculpture/主图.JPG" },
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

// Each page owns its caption, image and native scroll position.
function PortfolioSlide({ section, index, total, title, detail, category, href, action, src }: {
  section: 2 | 3 | 5;
  index: number;
  total: number;
  title: string;
  detail: string;
  category?: string;
  href: string;
  action: string;
  src: string;
}) {
  const project = section === 2;
  const number = (n: number) => String(n).padStart(2, "0");
  const sizes = project ? "(max-width: 767px) 88vw, 52vw" : "(max-width: 767px) 88vw, 46vw";
  return (
    <section data-sec={section} className="work-slide">
      <div className="slide-copy">
        <div className="slide-count">{number(index + 1)} / {number(total)}{category && <span>{category}</span>}</div>
        <h2>{title}</h2>
        <p>{detail}</p>
        <Link className="work-cta" href={href} aria-label={action + " · " + title}>{action}</Link>
      </div>
      <Link className="slide-image" href={href} tabIndex={-1} aria-hidden="true">
        <img {...imageProps(src, sizes)} alt={title} />
      </Link>
    </section>
  );
}

function ContentBlock() {
  const { lang } = useLang();
  const zh = lang === "zh";
  const [hovWrite, setHovWrite] = useState<number|null>(null);

  return (
    <>
      {works.map((work, i) => (
        <PortfolioSlide key={work.img} section={2} index={i} total={works.length}
          title={zh ? work.title : work.titleEn ?? work.title}
          category={zh ? work.categoryZh : work.category}
          detail={zh ? work.noteZh : work.note}
          href={"/design?project=" + (work.slug ?? work.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))}
          action={zh ? "查看项目" : "View project"} src={work.img} />
      ))}
      {photos.map((photo, i) => (
        <PortfolioSlide key={photo.id} section={3} index={i} total={photos.length}
          title={zh ? photo.titleZh : photo.title}
          detail={zh ? photo.seriesZh : photo.series}
          href={"/photos?series=" + photo.id}
          action={zh ? "查看系列" : "View series"} src={photo.img} />
      ))}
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
      {artPieces.map((piece, i) => (
        <PortfolioSlide key={piece.img} section={5} index={i} total={artPieces.length}
          title={zh ? piece.title : piece.titleEn}
          detail={(zh ? piece.mediumZh : piece.medium) + " · " + piece.year}
          href="/art" action={zh ? "全部作品" : "All artwork"} src={piece.img} />
      ))}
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

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const { lang } = useLang();
  const isMobile = useIsMobile();
  const [topVis, setTopVis] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState(0);

  // ── Cursor scatter images ──
  const [cursorImgs, setCursorImgs] = useState<{id:number;x:number;y:number;src:string;rot:number}[]>([]);
  const cursorIdRef = useRef(0);
  const lastSpawnRef = useRef({x:-999,y:-999});
  const isScrollingRef = useRef(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout>|null>(null);

  useEffect(() => {
    const t2 = setTimeout(() => setTopVis(true),  3000);
    return () => clearTimeout(t2);
  }, []);

  // Arrow disappears on first scroll + pause scatter while scrolling
  useEffect(() => {
    const fn = () => {
      if (window.scrollY > 40) setScrolled(true);
      if (!isScrollingRef.current) setCursorImgs([]);   // clear on scroll start
      isScrollingRef.current = true;
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => { isScrollingRef.current = false; }, 500);
    };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  // Only keep the next two cursor images warm, and skip touch-only devices.
  useEffect(() => {
    if (activeNav > 1 || isMobile || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pool = activeNav === 0 ? trails : portraits;
    let next = Math.floor(Math.random() * pool.length);
    function preload(offset: number) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = trailSrc(pool[(next + offset) % pool.length]);
    }
    preload(0);
    preload(1);
    const fn = (e: MouseEvent) => {
      if (isScrollingRef.current || (e.target as Element)?.closest("button, a, nav, input, label")) return;
      // Dead zone: section 0 = 300px around center; section 1 = left text area
      if (activeNav === 0) {
        const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        const dcx = e.clientX - cx, dcy = e.clientY - cy;
        if (dcx*dcx + dcy*dcy < 300*300) return;
      }
      if (activeNav === 1 && e.clientX < window.innerWidth * 0.52) return;
      const dx = e.clientX - lastSpawnRef.current.x;
      const dy = e.clientY - lastSpawnRef.current.y;
      if (dx*dx + dy*dy < 72000) return; // ~268px threshold — less frequent
      lastSpawnRef.current = { x: e.clientX, y: e.clientY };
      const src = pool[next];
      next = (next + 1) % pool.length;
      preload(1);
      const rot = (Math.random() - 0.5) * 12;
      const id = ++cursorIdRef.current;
      setCursorImgs(prev => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, src: trailSrc(src), rot }]);
      setTimeout(() => setCursorImgs(prev => prev.filter(img => img.id !== id)), 2200);
    };
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, [activeNav, isMobile]);

  const selectSection = useCallback((index: number) => {
    // The first page of each series doubles as its dial target.
    document.querySelector<HTMLElement>(`.portfolio-home > [data-sec="${index}"]`)
      ?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  useEffect(() => {
    const pages = document.querySelectorAll<HTMLElement>(".portfolio-home > [data-sec]");
    // A trackpad flick can emit a long tail of wheel events. Consume that
    // tail without moving the next page. Keep touch and keyboard scrolling native.
    let lastTime = -Infinity;
    let direction = 0;
    let distance = 0;
    let turned = false;
    let current = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function wheel(event: WheelEvent) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
          event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (event.target instanceof Element && event.target.closest(".section-switch, input, textarea, select, [contenteditable]")) return;

      const now = event.timeStamp;
      const step = Math.sign(event.deltaY);
      if (now - lastTime > 170 || step !== direction) {
        direction = step;
        distance = 0;
        turned = false;
      }
      lastTime = now;
      if (turned) {
        event.preventDefault();
        return;
      }

      const rect = pages[current].getBoundingClientRect();
      // Let a tall page scroll to its edge before leaving it.
      if (rect.height > window.innerHeight + 1 &&
          (step > 0 ? rect.bottom > window.innerHeight + 1 : rect.top < -1)) return;
      const target = pages[current + step];
      if (!target) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      distance += Math.abs(event.deltaY) * unit;
      if (distance < 36) return;
      turned = true;
      target.scrollIntoView({
        behavior: reduced.matches ? "instant" : "smooth",
        block: step > 0 ? "start" : "end",
      });
    }
    function update() {
      const mid = window.innerHeight / 2;
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const rect = page.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom > mid) {
          current = i;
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
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("scroll", update);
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
      {/* Cursor scatter images — behind content text */}
      <AnimatePresence>
        {cursorImgs.map(img => (
          <motion.img
            key={img.id}
            src={img.src}
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -4 }}
            transition={{ duration: 0.32, ease: [0.25, 0, 0, 1] }}
            style={{
              position: "fixed",
              left: img.x - 90,
              top: img.y - 70,
              width: 190,
              height: "auto",
              pointerEvents: "none",
              zIndex: 40,
              transform: `rotate(${img.rot}deg)`,
            }}
          />
        ))}
      </AnimatePresence>
      <div className="portfolio-home">

        {/* 01 — POEM */}
        <section data-sec="0" style={{
          height: "100svh", position: "relative",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "var(--bg)", overflow: "hidden",
          paddingTop: TOP_BAR_HEIGHT,
        }}>

          {/* Poem */}
          <div style={{ textAlign: "center", padding: "0 6vw", textWrap: "balance", marginBottom: "6vh", position: "relative", zIndex: 60 }}>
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
        <section data-sec="1" style={{
          minHeight: "100svh", display: "flex", alignItems: "center",
          padding: isMobile ? "72px 6vw" : "72px 10vw 72px 18vw", background: "var(--bg)",
        }}>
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
    <div ref={ref} style={{ maxWidth: "min(100%, 29em)", fontSize: "clamp(18px,1.8vw,26px)", position: "relative", zIndex: 60 }}>
      <div style={{ overflow: "hidden", marginBottom: 10 }}>
        <motion.div
          style={{ fontFamily: "var(--font-newsreader),serif", fontWeight: 200, fontSize: "clamp(42px,5vw,74px)", color: "var(--dark)", lineHeight: 1.05 }}
          initial={{ y: "105%" }} animate={vis ? { y: "0%" } : {}}
          transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
        >{name}</motion.div>
      </div>

      <motion.p
        style={{
          fontFamily: "var(--font-geist),sans-serif", fontSize: "clamp(15px,1.2vw,18px)",
          color: "var(--dark)", lineHeight: 1.5, margin: "0 0 26px",
        }}
        initial={{ opacity: 0 }} animate={vis ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.12 }}
      ><DesignRole /></motion.p>

      <motion.p
        style={{
          fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
          fontSize: "inherit", lineHeight: 1.55, textWrap: "pretty", color: "var(--dim)",
          margin: "0 0 32px",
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
