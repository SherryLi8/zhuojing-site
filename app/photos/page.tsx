"use client";
import { imageProps } from "../lib/images";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Nav, { NAV_WIDTH } from "../components/Nav";
import { useLang } from "../context/lang";
import { TOP_BAR_HEIGHT } from "../lib/constants";
import { useIsMobile } from "../hooks/useIsMobile";


const P = "/Images/Photos";

// ─── Photo grids ──────────────────────────────────────────────────────────────
const photoGrids: Record<string, { id: string; aspect: string; src: string }[]> = {
  "new-york": [
    { id: "ny1", aspect: "3/2", src: `${P}/1. New York/20220212-IMG_0614_副本.jpg` },
    { id: "ny2", aspect: "2/3", src: `${P}/1. New York/IMG_0577_副本.jpg` },
    { id: "ny3", aspect: "3/2", src: `${P}/1. New York/20220212-IMG_0612_副本.jpg` },
    { id: "ny4", aspect: "2/3", src: `${P}/1. New York/20220208-IMG_0605_副本.jpg` },
    { id: "ny5", aspect: "3/2", src: `${P}/1. New York/20220130-IMG_0287_副本.jpg` },
    { id: "ny6", aspect: "2/3", src: `${P}/1. New York/20220213-IMG_0628_副本.jpg` },
    { id: "ny7", aspect: "3/2", src: `${P}/1. New York/Cropped_副本.jpg` },
  ],
  "guiyang": [
    { id: "gy0",  aspect: "3/2", src: `${P}/2.Guiyang/LP.jpg` },
    { id: "gy1",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-13.jpg` },
    { id: "gy2",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-14.jpg` },
    { id: "gy3",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-15.jpg` },
    { id: "gy4",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-16.jpg` },
    { id: "gy5",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-19.jpg` },
    { id: "gy6",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-25.jpg` },
    { id: "gy7",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-27.jpg` },
    { id: "gy8",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-28.jpg` },
    { id: "gy9",  aspect: "3/2", src: `${P}/2.Guiyang/未命名-36.jpg` },
  ],
  "los-angeles": [
    { id: "la1", aspect: "3/2", src: `${P}/Los Angeles/LP主图.jpg` },
    { id: "la2", aspect: "3/2", src: `${P}/Los Angeles/IMG0616-R01-002A.jpg` },
    { id: "la3", aspect: "3/2", src: `${P}/Los Angeles/IMG0617-R01-008.jpg` },
    { id: "la4", aspect: "3/2", src: `${P}/Los Angeles/IMG0617-R01-017.jpg` },
    { id: "la5", aspect: "3/2", src: `${P}/Los Angeles/IMG0617-R01-020.jpg` },
    { id: "la6", aspect: "3/2", src: `${P}/Los Angeles/IMG0617-R01-024.jpg` },
    { id: "la7", aspect: "3/2", src: `${P}/Los Angeles/IMG0617-R01-033.jpg` },
    { id: "la8", aspect: "3/2", src: `${P}/Los Angeles/IMG5461-R01-006_副本.jpg` },
  ],
  "usc": [
    { id: "usc1",  aspect: "3/2", src: `${P}/USC/LP主图.JPG` },
    { id: "usc2",  aspect: "3/2", src: `${P}/USC/IMG4754-R01-002A.JPG` },
    { id: "usc3",  aspect: "3/2", src: `${P}/USC/IMG4754-R01-005A.JPG` },
    { id: "usc4",  aspect: "3/2", src: `${P}/USC/IMG4754-R01-010A.JPG` },
    { id: "usc5",  aspect: "3/2", src: `${P}/USC/IMG4754-R01-028A-2.JPG` },
    { id: "usc6",  aspect: "3/2", src: `${P}/USC/IMG4754-R01-036A.JPG` },
    { id: "usc7",  aspect: "3/2", src: `${P}/USC/IMG4755-R01-030.JPG` },
    { id: "usc8",  aspect: "3/2", src: `${P}/USC/IMG4755-R01-034.JPG` },
    { id: "usc9",  aspect: "3/2", src: `${P}/USC/IMG4755-R01-035.JPG` },
    { id: "usc10", aspect: "3/2", src: `${P}/USC/IMG4755-R01-036.JPG` },
  ],
  "yosemite": [
    { id: "yo1",  aspect: "3/2", src: `${P}/Yosemite/000236660001_副本.jpg` },
    { id: "yo2",  aspect: "3/2", src: `${P}/Yosemite/000236660005_副本.jpg` },
    { id: "yo3",  aspect: "3/2", src: `${P}/Yosemite/000236660007_副本.jpg` },
    { id: "yo4",  aspect: "3/2", src: `${P}/Yosemite/000236660009_副本.jpg` },
    { id: "yo5",  aspect: "3/2", src: `${P}/Yosemite/000236660015-2_副本.jpg` },
    { id: "yo6",  aspect: "3/2", src: `${P}/Yosemite/000236660015_副本.jpg` },
    { id: "yo7",  aspect: "3/2", src: `${P}/Yosemite/000236660018-2_副本.jpg` },
    { id: "yo8",  aspect: "3/2", src: `${P}/Yosemite/000236660019_副本.jpg` },
    { id: "yo9",  aspect: "3/2", src: `${P}/Yosemite/000236660022_副本.jpg` },
    { id: "yo10", aspect: "3/2", src: `${P}/Yosemite/000236660027_副本.jpg` },
  ],
  "florida": [
    { id: "fl1",  aspect: "3/2", src: `${P}/Florida/IMG_2288_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl2",  aspect: "3/2", src: `${P}/Florida/IMG_2333_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl3",  aspect: "3/2", src: `${P}/Florida/IMG_2368_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl4",  aspect: "3/2", src: `${P}/Florida/IMG_2449_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl5",  aspect: "3/2", src: `${P}/Florida/IMG_2645_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl6",  aspect: "3/2", src: `${P}/Florida/IMG_2825_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl7",  aspect: "3/2", src: `${P}/Florida/IMG_3170_%E5%89%AF%E6%9C%AC.JPG` },
    { id: "fl8",  aspect: "3/2", src: `${P}/Florida/IMG_3818_%E5%89%AF%E6%9C%AC.jpg` },
    { id: "fl9",  aspect: "3/2", src: `${P}/Florida/IMG_3825_%E5%89%AF%E6%9C%AC.jpg` },
    { id: "fl10", aspect: "3/2", src: `${P}/Florida/IMG_3904_%E5%89%AF%E6%9C%AC.JPG` },
  ],
};

// ─── Series data ──────────────────────────────────────────────────────────────
const seriesData = {
  en: [
    { id: "new-york",    title: "In Between",   location: "New York",     year: "2022", count: 7,  note: "Between arriving and leaving. A city held at arm's length." },
    { id: "guiyang",     title: "Home Ground",  location: "Guiyang",      year: "2022", count: 10, note: "The familiar made strange. A hometown seen through borrowed distance." },
    { id: "los-angeles", title: "Silver",       location: "Los Angeles",  year: "2023", count: 8,  note: "Light that arrives sideways. Film grain as atmosphere." },
    { id: "usc",         title: "On Campus",    location: "USC",          year: "2024", count: 10, note: "Days measured in familiar paths. The campus as a world entire." },
    { id: "yosemite",    title: "High Country", location: "Yosemite",     year: "2023", count: 10, note: "Above the treeline, the world simplifies. Rock, sky, what persists." },
    { id: "florida",     title: "Shore",        location: "Florida",      year: "2022", count: 10, note: "Heat, water, stillness. The south at its most unhurried." },
  ],
  zh: [
    { id: "new-york",    title: "过渡",   location: "纽约",      year: "2022", count: 7,  note: "到达与离开之间。一座被保持在臂距之外的城市。" },
    { id: "guiyang",     title: "故土",   location: "贵阳",      year: "2022", count: 10, note: "熟悉的陌生感。用借来的距离重新看一座家乡。" },
    { id: "los-angeles", title: "银盐",   location: "洛杉矶",   year: "2023", count: 8,  note: "侧面抵达的光。胶片颗粒作为氛围。" },
    { id: "usc",         title: "校园",   location: "南加大",   year: "2024", count: 10, note: "以熟悉的路途丈量的日子。校园作为一个完整的世界。" },
    { id: "yosemite",    title: "山中",   location: "优胜美地", year: "2023", count: 10, note: "林木线以上，世界趋于简单。岩石、天空，以及留下来的一切。" },
    { id: "florida",     title: "岸边",   location: "佛罗里达", year: "2022", count: 10, note: "热、水、静。最不慌不忙的南方。" },
  ],
};

export default function Photos() {
  const { lang } = useLang();
  const isMobile = useIsMobile();
  const series = seriesData[lang];
  const [activeId, setActiveId] = useState("new-york");
  const activeSeries = series.find(s => s.id === activeId) ?? series[0];
  const photos = photoGrids[activeId as keyof typeof photoGrids] ?? [];

  // Pre-select series from URL param ?series=new-york
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("series");
    if (slug && photoGrids[slug as keyof typeof photoGrids]) setActiveId(slug);
  }, []);

  const ui = {
    title:  lang === "en" ? "Photos" : "摄影",
    images: lang === "en" ? "IMAGES" : "张",
  };

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", display: "flex", paddingTop: TOP_BAR_HEIGHT }}>
      <Nav />

      <div style={{
        marginLeft: isMobile ? 0 : NAV_WIDTH, flex: 1,
        display: "grid",
        gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "minmax(0, 1fr) 280px",
        minHeight: "100dvh",
      }}>

        {/* ── Center: photo grid ── */}
        <div style={{ borderRight: isMobile ? "none" : "1px solid var(--line)", padding: isMobile ? "48px 20px 80px" : "48px 48px 80px" }}>
          {/* Section header */}
          <div style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            alignItems: isMobile ? "flex-start" : "baseline",
            justifyContent: "space-between",
            gap: isMobile ? 16 : 0,
            marginBottom: 32, paddingBottom: 20, borderBottom: "1px solid var(--line)",
          }}>
            <h1 style={{
              fontFamily: "var(--font-newsreader),serif", fontStyle: "italic", fontWeight: 200,
              fontSize: "clamp(34px,3.5vw,50px)", color: "var(--dark)",
            }}>{ui.title}</h1>

            {/* Series tabs — animated underline */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "baseline" }}>
              {series.map(s => {
                const isActive = activeId === s.id;
                return (
                  <button key={s.id}
                    onClick={() => setActiveId(s.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 0, outline: "none" }}
                  >
                    <span style={{
                      display: "inline-block", position: "relative", paddingBottom: 4,
                      fontFamily: "var(--font-geist),sans-serif",
                      fontSize: 11, letterSpacing: "0.2em",
                      color: isActive ? "var(--dark)" : "var(--faint)",
                      transition: "color 0.2s",
                    }}>
                      {s.title.toUpperCase()}
                      <motion.div
                        initial={false}
                        animate={{ scaleX: isActive ? 1 : 0 }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          position: "absolute", bottom: 0, left: 0, right: 0,
                          height: 1, background: "var(--dark)",
                          transformOrigin: "left center",
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile: inline series note */}
          {isMobile && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeId + "-note"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ marginBottom: 28 }}
              >
                <p style={{
                  fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
                  fontSize: 16, color: "var(--dim)", lineHeight: 1.7,
                }}>{activeSeries.note}</p>
                <div style={{ fontFamily: "var(--font-geist),sans-serif", fontSize: 11, letterSpacing: "0.2em", color: "var(--faint)", marginTop: 8 }}>
                  {activeSeries.count} {ui.images}
                </div>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Photo grid — AnimatePresence for series switch */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.38, ease: [0.25, 0, 0, 1] }}
              style={{ display: "flex", gap: 24, alignItems: "flex-start" }}
            >
              {/* Left column: odd-indexed */}
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
                {photos.filter((_, i) => i % 2 === 0).map((p, i) => (
                  <motion.div key={p.id + "L"}
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: Math.min(i, 2) * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {p.src ? (
                      <img {...imageProps(p.src, "(max-width: 767px) calc(50vw - 32px), max(220px, calc(50vw - 300px))", i === 0)} alt={`${activeSeries.title} ${i * 2 + 1}`}
                        style={{ width: "100%", height: "auto", display: "block" }} />
                    ) : (
                      <div style={{ aspectRatio: p.aspect, background: "var(--placeholder)" }} />
                    )}
                  </motion.div>
                ))}
              </div>
              {/* Right column: even-indexed — offset down for rhythm */}
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 24, marginTop: 80 }}>
                {photos.filter((_, i) => i % 2 === 1).map((p, i) => (
                  <motion.div key={p.id + "R"}
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.05 + Math.min(i, 2) * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {p.src ? (
                      <img {...imageProps(p.src, "(max-width: 767px) calc(50vw - 32px), max(220px, calc(50vw - 300px))", i === 0)} alt={`${activeSeries.title} ${i * 2 + 2}`}
                        style={{ width: "100%", height: "auto", display: "block" }} />
                    ) : (
                      <div style={{ aspectRatio: p.aspect, background: "var(--placeholder)" }} />
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Right: series detail — hidden on mobile (shown inline above grid) ── */}
        {!isMobile && <div style={{
          position: "sticky", top: TOP_BAR_HEIGHT,
          height: `calc(100vh - ${TOP_BAR_HEIGHT}px)`,
          padding: "48px 32px", overflowY: "auto",
        }}>
          {/* Series detail — animated on switch */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.25, 0, 0, 1] }}
            >
              <div style={{ fontFamily: "var(--font-geist),sans-serif", fontSize: 11, letterSpacing: "0.22em", color: "var(--faint)", marginBottom: 20 }}>
                {activeSeries.location.toUpperCase()}
              </div>
              <div style={{
                fontFamily: "var(--font-newsreader),serif", fontStyle: "italic", fontWeight: 200,
                fontSize: "clamp(22px,1.8vw,28px)", color: "var(--dark)",
                lineHeight: 1.2, marginBottom: 20,
              }}>{activeSeries.title}</div>
              <p style={{
                fontFamily: "var(--font-newsreader),serif", fontWeight: 200,
                fontSize: "clamp(15px,1.1vw,17px)", color: "var(--dim)", lineHeight: 1.75, marginBottom: 20,
              }}>{activeSeries.note}</p>
              <div style={{ fontFamily: "var(--font-geist),sans-serif", fontSize: 11, letterSpacing: "0.2em", color: "var(--faint)" }}>
                {activeSeries.count} {ui.images}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>}

      </div>
    </div>
  );
}
