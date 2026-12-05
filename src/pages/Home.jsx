import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, useInView, animate } from "framer-motion";
import { Link } from "react-router-dom";
import { useCart } from "../CartContext";
import FadeIn from "./FadeIn";
import HeroScene from "../components/HeroScene";

// === Helpers ===
const GLOW_PRESETS = {
  VIOLET: { label: "OBSIDIAN VIOLET", color: "#8B5CF6", hex: "139, 92, 246" },
  BLUE:   { label: "ABYSSAL BLUE",    color: "#3B82F6", hex: "59, 130, 246" },
  CYAN:   { label: "GLACIAL CYAN",    color: "#06B6D4", hex: "6, 182, 212" },
  ROSE:   { label: "CRIMSON AURA",    color: "#F43F5E", hex: "244, 63, 94" },
};

const MARQUEE_ITEMS = [
  "40Hz to 24kHz FREQ. RESPONSE",
  "THD < 0.003%",
  "PLANAR MAGNETIC DRIVER",
  "4.4mm BALANCED OUTPUT",
  "ACTIVE NOISE CANCELLATION",
  "TITANIUM DIAPHRAGM",
  "ULTRA LOW DISTORTION ENGINE",
  "SPATIAL AUDIO PROCESSING",
];

const CATEGORIES = [
  {
    id: 1,
    label: "OPEN-BACK",
    sublabel: "REFERENCE MONITORS",
    bg: "from-violet-950/60 to-violet-900/20",
    span: "col-span-2 row-span-2",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=75&auto=format&fit=crop",
    href: "/archive",
  },
  {
    id: 2,
    label: "IN-EAR",
    sublabel: "PRECISION IEM",
    bg: "from-blue-950/60 to-blue-900/20",
    span: "col-span-1 row-span-1",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=75&auto=format&fit=crop",
    href: "/archive",
  },
  {
    id: 3,
    label: "OVER-EAR",
    sublabel: "CLOSED-BACK",
    bg: "from-cyan-950/60 to-cyan-900/20",
    span: "col-span-1 row-span-1",
    image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=75&auto=format&fit=crop",
    href: "/archive",
  },
  {
    id: 4,
    label: "DAC / AMP",
    sublabel: "DESKTOP STACK",
    bg: "from-rose-950/60 to-rose-900/20",
    span: "col-span-2 row-span-1",
    image: "https://images.unsplash.com/photo-1589100957896-84589df16b9b?w=880&q=75&auto=format&fit=crop",
    href: "/archive",
  },
];

// === Section: Hero ===
function HeroSection({ glowColor }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 120]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  // The model sinks back and fades as you scroll (transform/opacity only: GPU-cheap)
  const sceneScale = useTransform(scrollY, [0, 700], [1, 0.88]);
  const sceneOpacity = useTransform(scrollY, [0, 700], [1, 0.25]);

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden bg-[#030303]">
      {/* Glow field: stacked radial gradients cross-faded with opacity.
          (The old version animated the colour of a 60vw element under blur(120px),
          which forced a full-screen repaint every frame.) */}
      <div className="absolute inset-0 pointer-events-none z-0" aria-hidden>
        {Object.values(GLOW_PRESETS).map((p) => (
          <div
            key={p.label}
            className="absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
            style={{
              opacity: p.label === glowColor.label ? 1 : 0,
              background: `radial-gradient(circle at 50% 50%, rgba(${p.hex},0.55) 0%, rgba(${p.hex},0.18) 32%, transparent 62%)`,
            }}
          />
        ))}
      </div>

      <motion.div
        style={{ y, opacity }}
        className="absolute inset-0 flex flex-col justify-center items-center pb-24 px-8 md:px-16 w-full pointer-events-none z-10"
      >
        <div className="overflow-hidden flex flex-col items-center">
          <motion.h1
            className="font-display text-[clamp(80px,20vw,280px)] leading-[0.8] tracking-tighter text-white uppercase select-none text-center"
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="block drop-shadow-2xl">ENGINEER</span>
            <span
              className="block"
              style={{
                WebkitTextStroke: "2px rgba(255, 255, 255, 0.2)",
                color: "transparent",
              }}
            >
              THE VOID
            </span>
          </motion.h1>
        </div>
      </motion.div>

      <motion.div
        style={{ scale: sceneScale, opacity: sceneOpacity }}
        className="absolute inset-0 z-20 overflow-hidden"
      >
        <HeroScene />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030303]/40 via-transparent to-[#030303]/80 pointer-events-none" />
      </motion.div>

      <div className="relative z-30 flex flex-col justify-between min-h-screen pb-12 pt-32 px-8 md:px-16 max-w-screen-xl mx-auto w-full pointer-events-none">
        <FadeIn delay={0.6} direction="left">
          <div className="flex items-center gap-4">
            <div className="w-8 h-px bg-violet-500" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/40">
              AURA STUDIO NOVA PRO
            </span>
          </div>
        </FadeIn>

        <FadeIn delay={0.9} direction="up">
          <div className="flex flex-col md:flex-row md:items-end gap-6 mt-auto pointer-events-auto">
            <p className="font-sans text-sm text-white/60 max-w-xs leading-relaxed font-light drop-shadow-md">
              Transducers engineered at the intersection of aerospace grade material science
              and psychoacoustic research. For those who hear the difference.
            </p>
            <div className="flex items-center gap-4 md:ml-auto">
              <Link
                to="/archive"
                data-cursor-hover
                className="group relative overflow-hidden glass px-8 py-4 rounded-full flex items-center gap-3 hover:border-violet-500/40 transition-all duration-300"
              >
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-white relative z-10">
                  EXPLORE ARCHIVE
                </span>
                <motion.div
                  className="w-4 h-px bg-white/60 group-hover:w-6 transition-all duration-300"
                />
                <motion.div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(ellipse at center, rgba(${glowColor.hex},0.15) 0%, transparent 70%)`,
                  }}
                />
              </Link>
              <Link
                to="/story"
                data-cursor-hover
                className="font-mono text-[11px] tracking-[0.2em] uppercase text-white/30 hover:text-white transition-colors duration-300 px-4 py-4"
              >
                OUR STORY →
              </Link>
            </div>
          </div>
        </FadeIn>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 pointer-events-none"
      >
        <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/20">
          SCROLL
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-10 bg-gradient-to-b from-white/20 to-transparent"
        />
      </motion.div>
    </section>
  );
}

// === Section: Glow Config Panel ===
function GlowPanel({ current, onChange }) {
  return (
    <div className="mx-auto max-w-screen-xl px-8 md:px-16 py-16">
      <FadeIn delay={0.1} direction="up">
        <div className="glass rounded-2xl p-8 md:p-10">
          <div className="flex flex-col md:flex-row md:items-center gap-8">
            <div className="flex-1">
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30 mb-2">
                HOLOGRAPHIC PROJECTION ENGINE
              </p>
              <h3 className="font-display text-3xl md:text-4xl tracking-tighter text-white">
                AURA COLOR FIELD
              </h3>
              <p className="font-sans text-sm text-white/40 mt-2 leading-relaxed max-w-sm">
                Modulate the chromatic resonance of the spatial audio environment.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {Object.entries(GLOW_PRESETS).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => onChange(val)}
                  data-cursor-hover
                  className={`group relative w-12 h-12 rounded-full transition-all duration-300 ${
                    current.label === val.label ? "scale-110" : "scale-100 opacity-50 hover:opacity-100"
                  }`}
                  title={val.label}
                >
                  <div
                    className="w-full h-full rounded-full"
                    style={{ backgroundColor: val.color }}
                  />
                  {current.label === val.label && (
                    <motion.div
                      layoutId="glow-ring"
                      className="absolute inset-[-4px] rounded-full border-2"
                      style={{ borderColor: val.color }}
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="glass-dark rounded-xl px-6 py-4">
              <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/30 mb-1">
                ACTIVE SPECTRUM
              </p>
              <p className="font-display text-xl tracking-tighter" style={{ color: current.color }}>
                {current.label}
              </p>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}

// === Section: Marquee ===
function MarqueeSection({ glowColor }) {
  const track = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="marquee-wrap relative overflow-hidden py-6 border-y border-white/6 my-8">
      <div
        className="absolute inset-0 opacity-5"
        style={{ background: `linear-gradient(90deg, transparent, rgba(${glowColor.hex},0.4), transparent)` }}
      />
      <div className="flex animate-marquee whitespace-nowrap">
        {track.map((item, i) => (
          <span key={i} className="flex items-center mx-8">
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/50">
              {item}
            </span>
            <span className="ml-8 w-1 h-1 rounded-full inline-block" style={{ backgroundColor: `rgba(${glowColor.hex},0.6)` }} />
          </span>
        ))}
      </div>
    </div>
  );
}

// Spotlight position is written to CSS variables: no React re-render on move.
function trackSpotlight(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

// === Section: Category Bento ===
function CategoryBento() {
  return (
    <section className="max-w-screen-xl mx-auto px-8 md:px-16 py-24">
      <FadeIn delay={0} direction="up">
        <div className="mb-12">
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30 mb-3">
            PRODUCT TAXONOMY 2026 COLLECTION
          </p>
          <h2 className="font-display text-[clamp(48px,7vw,96px)] leading-[0.85] tracking-tighter text-white">
            COLLECTIONS
          </h2>
        </div>
      </FadeIn>

      <div className="grid grid-cols-2 md:grid-cols-3 grid-rows-3 gap-3 h-[560px] md:h-[640px]">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            onPointerMove={trackSpotlight}
            className={`${cat.span} spotlight relative overflow-hidden rounded-2xl group glass-flat cursor-pointer`}
          >
            <Link to={cat.href} aria-label={cat.label} className="absolute inset-0 z-10" />
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={cat.image}
                alt={cat.label}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-105 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            </div>
            <div className={`absolute inset-0 bg-gradient-to-br ${cat.bg}`} />
            <div className="absolute inset-0 p-6 flex flex-col justify-end">
              <motion.div
                initial={{ y: 0 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
              >
                <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40 mb-1">
                  {cat.sublabel}
                </p>
                <h3 className="font-display text-2xl md:text-3xl tracking-tighter text-white">
                  {cat.label}
                </h3>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                whileHover={{ opacity: 1, x: 0 }}
                className="mt-3 flex items-center gap-2"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/60">
                  EXPLORE
                </span>
                <div className="w-4 h-px bg-white/60" />
              </motion.div>
            </div>
            <div className="absolute top-4 right-4 w-6 h-6 rounded-full glass opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 8L8 2M8 2H4M8 2V6" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// === Section: Featured Product ===
function FeaturedSection({ glowColor }) {
  const { dispatch } = useCart();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-150px" });

  const FEATURED = {
    id: "aura-void-x1",
    name: "VOID X1",
    category: "OPEN-BACK",
    tagline: "The reference standard. Reborn.",
    price: 2400,
    specs: [
      ["DRIVER TYPE", "PLANAR MAGNETIC"],
      ["FREQUENCY", "4Hz to 80kHz"],
      ["IMPEDANCE", "50Ω ± 15%"],
      ["SENSITIVITY", "103dB / 1V RMS"],
      ["WEIGHT", "354g"],
      ["FINISH", "MATTE CARBON"],
    ],
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=75&auto=format&fit=crop",
  };

  return (
    <section ref={ref} className="max-w-screen-xl mx-auto px-8 md:px-16 py-24 overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
        
        <FadeIn delay={0} direction="left">
          <div className="relative">
            <div className="relative aspect-square rounded-3xl overflow-hidden glass">
              <img
                src={FEATURED.image}
                alt={FEATURED.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  background: `radial-gradient(circle at 50% 50%, rgba(${glowColor.hex},0.6), transparent 70%)`,
                }}
              />
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="absolute -bottom-6 -right-6 glass-dark rounded-2xl p-4"
            >
              <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/30 mb-1">
                PLANAR DRIVER
              </p>
              <p className="font-display text-2xl tracking-tighter" style={{ color: glowColor.color }}>
                4Hz to 80kHz
              </p>
            </motion.div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15} direction="right">
          <div className="flex flex-col">
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30 mb-4">
              FLAGSHIP AS/VOID/001
            </p>
            <h2 className="font-display text-[clamp(56px,8vw,112px)] leading-[0.85] tracking-tighter text-white mb-6">
              {FEATURED.name}
            </h2>
            <p className="font-sans text-base text-white/40 leading-relaxed mb-10 max-w-sm">
              {FEATURED.tagline} Every material chosen for acoustic purpose.
              Every tolerance measured in microns. Every listening session, a revelation.
            </p>

            <div className="grid grid-cols-2 gap-px bg-white/5 rounded-xl overflow-hidden mb-10">
              {FEATURED.specs.map(([k, v], i) => (
                <motion.div
                  key={k}
                  initial={{ opacity: 0 }}
                  animate={isInView ? { opacity: 1 } : {}}
                  transition={{ duration: 0.3, delay: 0.4 + i * 0.05 }}
                  className="bg-[#030303] px-4 py-3"
                >
                  <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/25 mb-1">
                    {k}
                  </p>
                  <p className="font-mono text-[11px] tracking-[0.1em] text-white/70">
                    {v}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <div>
                <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/25 mb-1">
                  INVESTMENT
                </p>
                <p className="font-display text-4xl tracking-tighter text-white">
                  ${FEATURED.price.toLocaleString()}
                </p>
              </div>
              <button
                data-cursor-hover
                onClick={() => {
                  dispatch({ type: "ADD", item: { id: FEATURED.id, name: FEATURED.name, category: FEATURED.category, price: FEATURED.price, image: FEATURED.image } });
                }}
                className="flex-1 group relative overflow-hidden rounded-full py-4 px-8 font-mono text-[11px] tracking-[0.2em] uppercase text-[#030303] font-bold bg-white hover:bg-violet-100 transition-colors duration-300"
                style={{
                  boxShadow: `0 0 40px rgba(${glowColor.hex}, 0.3)`,
                }}
              >
                <motion.span
                  initial={{ y: 0 }}
                  whileHover={{ y: -20 }}
                  className="block transition-all duration-300"
                >
                  ADD TO BAG
                </motion.span>
                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  whileHover={{ y: 0, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center transition-all duration-300"
                >
                  $2,400
                </motion.span>
              </button>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// === Section: Metrics Strip ===
const METRICS = [
  { value: "0.003", unit: "%", label: "TOTAL HARMONIC DISTORTION" },
  { value: "4", unit: "Hz", label: "LOW FREQ. EXTENSION" },
  { value: "113", unit: "dB", label: "MAX SPL RATING" },
  { value: "36", unit: "mo", label: "ENGINEERING LEAD TIME" },
];

// Counts up once when it scrolls into view. Writes textContent directly so the
// animation never re-renders React.
function CountUp({ value, className, style }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const decimals = (value.split(".")[1] || "").length;
  const target = parseFloat(value);

  useEffect(() => {
    if (!inView || !ref.current) return;
    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = v.toFixed(decimals);
      },
    });
    return () => controls.stop();
  }, [inView, target, decimals]);

  return (
    <span ref={ref} className={className} style={style}>
      {(0).toFixed(decimals)}
    </span>
  );
}

function MetricsStrip({ glowColor }) {
  return (
    <section className="max-w-screen-xl mx-auto px-8 md:px-16 py-16 border-y border-white/6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {METRICS.map((m, i) => (
          <FadeIn key={m.label} delay={i * 0.1} direction="up">
            <div className="flex flex-col">
              <div className="flex items-end gap-1 mb-2">
                <CountUp
                  value={m.value}
                  className="font-display text-[clamp(40px,5vw,72px)] leading-none tracking-tighter tabular-nums transition-colors duration-700"
                  style={{ color: glowColor.color }}
                />
                <span className="font-display text-2xl tracking-tighter text-white/40 mb-1">
                  {m.unit}
                </span>
              </div>
              <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/30">
                {m.label}
              </p>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

// === Home Page ===
export default function Home() {
  const [glowColor, setGlowColor] = useState(GLOW_PRESETS.VIOLET);

  // Share the active aura colour with the rest of the site (cursor, scroll bar,
  // selection, spotlights) through a CSS variable.
  useEffect(() => {
    document.documentElement.style.setProperty("--glow-rgb", glowColor.hex);
  }, [glowColor]);

  return (
    <main className="relative z-10 min-h-screen bg-[#030303]">
      <HeroSection glowColor={glowColor} />
      <GlowPanel current={glowColor} onChange={setGlowColor} />
      <MarqueeSection glowColor={glowColor} />
      <CategoryBento />
      <MetricsStrip glowColor={glowColor} />
      <FeaturedSection glowColor={glowColor} />

      <footer className="max-w-screen-xl mx-auto px-8 md:px-16 py-16 mt-16 border-t border-white/6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-4xl tracking-tighter text-white">AURA STUDIO</p>
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/25 mt-1">
              ENGINEERING THE VOID EST. 2019
            </p>
          </div>
          <div className="flex gap-8">
            {["INSTAGRAM", "TWITTER", "YOUTUBE", "PRESS"].map((link) => (
              <a
                key={link}
                href="#"
                className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/25 hover:text-white/60 transition-colors duration-200"
              >
                {link}
              </a>
            ))}
          </div>
          <p className="font-mono text-[9px] tracking-[0.15em] uppercase text-white/15">
            © 2026 AURA STUDIO. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </main>
  );
}