import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
} from "framer-motion";

// ─── Parallax Image ───────────────────────────────────────────────────────────
function ParallaxImage({ src, alt, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.img
        style={{ y, scale: 1.16 }}
        src={src}
        alt={alt}
        decoding="async"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

// ─── Reveal Text ──────────────────────────────────────────────────────────────
function RevealText({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} className="overflow-hidden">
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={isInView ? { y: "0%", opacity: 1 } : {}}
        transition={{
          duration: 0.9,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ─── Fade In ──────────────────────────────────────────────────────────────────
function FadeIn({ children, className = "", delay = 0, direction = "up" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === "up" ? 24 : direction === "down" ? -24 : 0,
      x: direction === "left" ? 24 : direction === "right" ? -24 : 0,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Horizontal Scroll: Timeline ─────────────────────────────────────────────
const MILESTONES = [
  {
    year: "2019",
    title: "THE FIRST SILENCE",
    body: "Founded in a converted anechoic chamber in Kyoto. Three engineers. One obsession: the sound of absolute quiet.",
    accent: "#8B5CF6",
  },
  {
    year: "2020",
    title: "PLANAR BREAKTHROUGH",
    body: "Developed a proprietary .003μm diaphragm etching process, achieving driver uniformity unmeasurable by conventional methods.",
    accent: "#3B82F6",
  },
  {
    year: "2021",
    title: "THE VOID PROTOCOL",
    body: "Partnered with the Acoustics Research Institute Vienna to establish the AURA measurement standard - a new baseline for the industry.",
    accent: "#06B6D4",
  },
  {
    year: "2022",
    title: "VOID X - FIRST LIGHT",
    body: "The original VOID X shipped to 47 collectors. Its successor remains on permanent display at the Nationaal Museum van Wereldculturen.",
    accent: "#8B5CF6",
  },
  {
    year: "2023",
    title: "THE ION THEOREM",
    body: "Proved that electrostatic drivers could exist below 5g per ear. The CIPHER IEM followed eight months later.",
    accent: "#F59E0B",
  },
  {
    year: "2026",
    title: "NOW",
    body: "Six products. Two continents. One invariant standard: nothing leaves unless it makes the engineer weep.",
    accent: "#10B981",
  },
];

function TimelineSection() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ["10%", `-${(MILESTONES.length - 1) * 25}%`]
  );
  const smoothX = useSpring(x, { damping: 30, stiffness: 100 });

  return (
    <section ref={containerRef} className="relative h-[280vh]">
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
        {/* Section label */}
        <div className="absolute top-24 left-8 md:left-16 z-10">
          <FadeIn>
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/25">
              CHRONOLOGY - 2019 TO 2026
            </p>
          </FadeIn>
        </div>

        {/* Scrolling track */}
        <motion.div
          style={{ x: smoothX }}
          className="flex items-center gap-0 pl-[10vw] will-change-transform"
        >
          {MILESTONES.map((m, i) => (
            <div
              key={m.year}
              className="relative flex-shrink-0 w-[min(80vw,520px)] pr-16"
            >
              {/* Year */}
              <p
                className="font-display text-[clamp(80px,14vw,180px)] leading-none tracking-tighter opacity-10 mb-4 select-none"
                style={{ color: m.accent }}
              >
                {m.year}
              </p>

              {/* Card */}
              <div className="glass rounded-2xl p-8">
                <p
                  className="font-mono text-[9px] tracking-[0.3em] uppercase mb-3"
                  style={{ color: m.accent }}
                >
                  {String(i + 1).padStart(2, "0")} / {String(MILESTONES.length).padStart(2, "0")}
                </p>
                <h3 className="font-display text-3xl tracking-tighter text-white mb-4">
                  {m.title}
                </h3>
                <p className="font-sans text-sm text-white/40 leading-relaxed">
                  {m.body}
                </p>
              </div>

              {/* Connector line */}
              {i < MILESTONES.length - 1 && (
                <div className="absolute top-[4.5rem] right-0 h-px w-16 bg-gradient-to-r from-white/10 to-transparent" />
              )}
            </div>
          ))}
        </motion.div>

        {/* Scroll progress bar */}
        <div className="absolute bottom-12 left-8 md:left-16 right-8 md:right-16 flex items-center gap-4">
          <div className="flex-1 h-px bg-white/8 rounded-full overflow-hidden">
            <motion.div
              style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
              className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full"
            />
          </div>
          <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/20 flex-shrink-0">
            SCROLL TO ADVANCE
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── Story: Manifesto Section ─────────────────────────────────────────────────
function ManifestoSection() {
  const LINES = [
    "SOUND IS NOT",
    "A PRODUCT.",
    "IT IS A MATERIAL",
    "SCIENCE.",
  ];

  return (
    <section className="max-w-screen-xl mx-auto px-8 md:px-16 py-40">
      <div className="flex flex-col gap-2">
        {LINES.map((line, i) => (
          <RevealText key={i} delay={i * 0.12}>
            <span
              className="block font-display leading-[0.85] tracking-tighter"
              style={{
                fontSize: "clamp(48px, 9vw, 140px)",
                color: i % 2 === 0 ? "white" : "transparent",
                WebkitTextStroke: i % 2 !== 0 ? "1px rgba(255,255,255,0.25)" : "none",
              }}
            >
              {line}
            </span>
          </RevealText>
        ))}
      </div>

      <FadeIn delay={0.6} className="mt-16 flex flex-col md:flex-row gap-12 md:gap-24">
        <p className="font-sans text-base text-white/40 max-w-sm leading-relaxed">
          Every AURA product begins not with a market brief, but with a measurement
          anomaly - a phenomenon in the physics of vibration that demands resolution.
          We build instruments to answer questions that shouldn't be answerable.
        </p>
        <p className="font-sans text-base text-white/40 max-w-sm leading-relaxed">
          The result is never a headphone. It is a sealed argument that the boundaries
          of human hearing perception are negotiable, if you are willing to work at
          the scale of nanometers.
        </p>
      </FadeIn>
    </section>
  );
}

// ─── Story: Founders Section ──────────────────────────────────────────────────
const FOUNDERS = [
  {
    name: "MIRA SATO",
    role: "ACOUSTIC ARCHITECT",
    bio: "Former principal researcher, NHK Science & Technology Research Laboratories. 14 patents in planar magnetic driver topology.",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&q=75&auto=format&fit=crop",
  },
  {
    name: "KAI BECKER",
    role: "MATERIALS ENGINEER",
    bio: "PhD, Materials Science, ETH Zürich. Pioneered the sub-micron diaphragm deposition process at the core of every AURA driver.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&q=75&auto=format&fit=crop",
  },
  {
    name: "YUNA PARK",
    role: "PSYCHOACOUSTICS LEAD",
    bio: "Spent six years mapping perceptual thresholds at the Max Planck Institute for Empirical Aesthetics. Defines what 'perfect' sounds like.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&q=75&auto=format&fit=crop",
  },
];

function FoundersSection() {
  return (
    <section className="max-w-screen-xl mx-auto px-8 md:px-16 py-24 border-t border-white/6">
      <FadeIn className="mb-16">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/25 mb-3">
          THE TRIUMVIRATE
        </p>
        <h2 className="font-display text-[clamp(40px,6vw,80px)] leading-[0.85] tracking-tighter text-white">
          THE PEOPLE<br />BEHIND THE VOID
        </h2>
      </FadeIn>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FOUNDERS.map((f, i) => (
          <FadeIn key={f.name} delay={i * 0.1} direction="up">
            <div className="group glass rounded-2xl overflow-hidden">
              <div className="aspect-[3/4] overflow-hidden relative">
                <motion.img
                  src={f.image}
                  alt={f.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-transparent" />
              </div>
              <div className="p-6">
                <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-violet-400 mb-1">
                  {f.role}
                </p>
                <h3 className="font-display text-2xl tracking-tighter text-white mb-3">
                  {f.name}
                </h3>
                <p className="font-sans text-xs text-white/35 leading-relaxed">
                  {f.bio}
                </p>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

// ─── Story: Large Editorial Image Section ────────────────────────────────────
function EditorialSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1.0]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);

  return (
    <section ref={ref} className="relative py-12 overflow-hidden">
      <motion.div
        style={{ scale, opacity }}
        className="max-w-screen-xl mx-auto px-8 md:px-16"
      >
        <div className="relative aspect-[16/7] rounded-3xl overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1524103416206-a67f05a8154b?w=1170&q=75&auto=format&fit=crop"
            alt="AURA Studio laboratory"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
          {/* Overlay text */}
          <div className="absolute inset-0 bg-gradient-to-r from-void/80 via-void/20 to-transparent flex items-center">
            <div className="p-12 md:p-16 max-w-lg">
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/40 mb-4">
                AURA LABORATORY - KYOTO, JAPAN
              </p>
              <p className="font-display text-4xl md:text-5xl leading-[0.9] tracking-tighter text-white">
                WHERE SILENCE IS THE SPECIFICATION
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

// ─── Story: Values Grid ───────────────────────────────────────────────────────
const VALUES = [
  {
    index: "I",
    title: "ENGINEERING FIRST",
    body: "No marketing brief precedes a product. A product follows a solved problem. That sequence is non-negotiable.",
  },
  {
    index: "II",
    title: "MATERIAL HONESTY",
    body: "Every material is chosen because its acoustic properties are superior, not because it photographs well.",
  },
  {
    index: "III",
    title: "THE LONG SCHEDULE",
    body: "VOID X1 took 36 months to complete. We will not ship a product that asks for your patience after it arrives.",
  },
  {
    index: "IV",
    title: "DESIGNED TO LAST",
    body: "Every AURA product is repairable to the driver level. Planned obsolescence is a form of acoustic violence.",
  },
];

function ValuesSection() {
  return (
    <section className="max-w-screen-xl mx-auto px-8 md:px-16 py-24 border-t border-white/6">
      <FadeIn className="mb-16">
        <h2 className="font-display text-[clamp(40px,6vw,80px)] leading-[0.85] tracking-tighter text-white">
          THE PRINCIPLES
        </h2>
      </FadeIn>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 rounded-2xl overflow-hidden">
        {VALUES.map((v, i) => (
          <FadeIn key={v.title} delay={i * 0.08} className="bg-void p-10 group hover:bg-white/2 transition-colors duration-300">
            <div className="flex items-start gap-6">
              <span
                className="font-display text-5xl tracking-tighter text-white/10 group-hover:text-violet-500/30 transition-colors duration-500 flex-shrink-0 leading-none"
              >
                {v.index}
              </span>
              <div>
                <h3 className="font-display text-2xl tracking-tighter text-white mb-3">
                  {v.title}
                </h3>
                <p className="font-sans text-sm text-white/35 leading-relaxed">
                  {v.body}
                </p>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

// ─── Story: CTA Closer ────────────────────────────────────────────────────────
function StoryCTA() {
  return (
    <section className="relative overflow-hidden py-32">
      {/* Background pulse */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.04, 0.1, 0.04] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="w-[800px] h-[800px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(124,58,237,1) 0%, rgba(124,58,237,0.35) 35%, transparent 68%)",
            willChange: "transform, opacity",
          }}
        />
      </div>

      <div className="relative max-w-screen-xl mx-auto px-8 md:px-16 flex flex-col items-center text-center">
        <FadeIn>
          <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-white/25 mb-6">
            THE COLLECTION AWAITS
          </p>
        </FadeIn>
        <RevealText>
          <span className="font-display text-[clamp(48px,9vw,128px)] leading-[0.85] tracking-tighter text-white block">
            HEAR THE
          </span>
        </RevealText>
        <RevealText delay={0.1}>
          <span
            className="font-display text-[clamp(48px,9vw,128px)] leading-[0.85] tracking-tighter block mb-10"
            style={{
              WebkitTextStroke: "1px rgba(139,92,246,0.7)",
              color: "transparent",
              textShadow: "0 0 80px rgba(139,92,246,0.3)",
            }}
          >
            DIFFERENCE
          </span>
        </RevealText>

        <FadeIn delay={0.3} className="flex items-center gap-4">
          <a
            href="/archive"
            data-cursor-hover
            className="glass px-10 py-5 rounded-full font-mono text-[11px] tracking-[0.2em] uppercase text-white hover:border-violet-500/40 transition-all duration-300 hover:bg-violet-500/10"
          >
            EXPLORE THE ARCHIVE
          </a>
          <a
            href="#"
            data-cursor-hover
            className="px-10 py-5 rounded-full font-mono text-[11px] tracking-[0.2em] uppercase text-void bg-white hover:bg-violet-100 transition-colors duration-300 font-bold"
          >
            REQUEST A DEMO
          </a>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── Story Page ───────────────────────────────────────────────────────────────
export default function Story() {
  return (
    <main className="relative z-10 min-h-screen bg-void">
      {/* Hero */}
      <section className="max-w-screen-xl mx-auto px-8 md:px-16 pt-40 pb-20">
        <FadeIn className="mb-6">
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/25 flex items-center gap-3">
            <span className="w-6 h-px bg-violet-500 inline-block" />
            THE AURA STORY - KYOTO / VIENNA / BERLIN
          </p>
        </FadeIn>

        <RevealText>
          <span className="font-display text-[clamp(64px,12vw,180px)] leading-[0.82] tracking-tighter text-white block">
            THE ANATOMY
          </span>
        </RevealText>
        <RevealText delay={0.1}>
          <span
            className="font-display text-[clamp(64px,12vw,180px)] leading-[0.82] tracking-tighter block mb-12"
            style={{
              WebkitTextStroke: "1px rgba(255,255,255,0.2)",
              color: "transparent",
            }}
          >
            OF SILENCE
          </span>
        </RevealText>

        <FadeIn delay={0.4}>
          <p className="font-sans text-base text-white/35 max-w-xl leading-relaxed">
            AURA STUDIO was not founded to make headphones. It was founded to disprove
            a theorem - that acoustic fidelity had a ceiling. Seven years later, we are
            still proving it wrong.
          </p>
        </FadeIn>
      </section>

      {/* Hero image */}
      <div className="max-w-screen-xl mx-auto px-8 md:px-16 mb-8">
        <ParallaxImage
          src="https://images.unsplash.com/photo-1611607546163-86e495caac68?w=1308&q=75&auto=format&fit=crop"
          alt="AURA Studio workbench"
          className="aspect-[16/8] rounded-3xl"
        />
      </div>

      {/* Manifesto */}
      <ManifestoSection />

      {/* Editorial image */}
      <EditorialSection />

      {/* Timeline horizontal scroll */}
      <TimelineSection />

      {/* Founders */}
      <FoundersSection />

      {/* Values */}
      <ValuesSection />

      {/* CTA closer */}
      <StoryCTA />

      {/* Footer */}
      <footer className="max-w-screen-xl mx-auto px-8 md:px-16 py-16 border-t border-white/6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-4xl tracking-tighter text-white">
              AURA STUDIO
            </p>
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/20 mt-1">
              ENGINEERING THE VOID - EST. 2019
            </p>
          </div>
          <p className="font-mono text-[9px] tracking-[0.15em] uppercase text-white/15">
            © 2026 AURA STUDIO. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </main>
  );
}