import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import FadeIn from "./FadeIn";

// === Data Definitions ===
const TECH_SPECS = [
  {
    id: "01",
    title: "VOID PLANAR DRIVER",
    subtitle: "58mm // N52 ARRAY // 4Hz to 80kHz",
    desc: "An ultra thin PEN diaphragm paired with a phase alignment waveguide. Engineered for zero mass transient response and sub 0.003% total harmonic distortion.",
  },
  {
    id: "02",
    title: "BEAMFORMING ANC",
    subtitle: "48dB ACTIVE ISOLATION",
    desc: "A dedicated neural DSP continuously samples ambient frequencies 4,000 times per second, executing phase inverted cancellation without coloring the audio signal.",
  },
  {
    id: "03",
    title: "HELMHOLTZ CHAMBER",
    subtitle: "PRECISION BASS REFLEX",
    desc: "Non parallel internal baffling milled from aerospace grade aluminum to eliminate standing waves and control low frequency resonance.",
  },
  {
    id: "04",
    title: "ISO KNIT PADS",
    subtitle: "THERMAL COOLING GEL",
    desc: "Acoustically sealed memory foam infused with thermal reactive cooling gel, wrapped in a breathable, custom engineered synthetic knit for pure acoustic isolation.",
  }
];

// === Main Component ===
export default function System() {
  // 3D Tilt Effect Setup
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(springY, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(springX, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXRaw = e.clientX - rect.left;
    const mouseYRaw = e.clientY - rect.top;
    mouseX.set(mouseXRaw / width - 0.5);
    mouseY.set(mouseYRaw / height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <main className="relative z-10 bg-[#030303] min-h-screen pt-40 pb-24 overflow-hidden text-white">
      
      {/* Background Ambient Glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(76,29,149,0.18) 0%, transparent 65%)" }}
      />

      {/* === Header Section === */}
      <section className="relative z-10 max-w-screen-xl mx-auto px-8 md:px-16 mb-20 text-center">
        <FadeIn direction="up">
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-violet-400 mb-6 flex items-center justify-center gap-3">
            <span className="w-8 h-px bg-violet-500/50 inline-block" />
            ACOUSTIC ARCHITECTURE
            <span className="w-8 h-px bg-violet-500/50 inline-block" />
          </p>
          <h1 className="font-display text-[clamp(48px,8vw,120px)] leading-[0.85] tracking-tighter uppercase mb-6">
            ENGINEERED <br/> <span className="text-white/40">ANATOMY</span>
          </h1>
          <p className="font-sans text-sm md:text-base text-white/50 max-w-2xl mx-auto leading-relaxed">
            Every millimeter of the Aura chassis is purpose built. We stripped away the superfluous to construct an acoustic environment where material science and digital signal processing act as one.
          </p>
        </FadeIn>
      </section>

      {/* === Exploded View Interactive Section === */}
      <section className="relative z-10 w-full max-w-[1600px] mx-auto py-20 lg:py-40 px-8 flex flex-col lg:flex-row items-center justify-center gap-12">
        
        {/* Left Specs */}
        <div className="flex-1 flex flex-col gap-12 lg:gap-32 w-full max-w-md lg:text-right order-2 lg:order-1">
          <FadeIn direction="right" delay={0.2}>
            <div className="space-y-3">
              <span className="font-mono text-[10px] tracking-[0.2em] text-violet-400">{TECH_SPECS[0].id}</span>
              <h3 className="font-display text-3xl">{TECH_SPECS[0].title}</h3>
              <p className="font-mono text-[11px] text-white/50">{TECH_SPECS[0].subtitle}</p>
              <p className="text-sm text-white/40 leading-relaxed">{TECH_SPECS[0].desc}</p>
            </div>
          </FadeIn>
          <FadeIn direction="right" delay={0.4}>
            <div className="space-y-3">
              <span className="font-mono text-[10px] tracking-[0.2em] text-cyan-400">{TECH_SPECS[1].id}</span>
              <h3 className="font-display text-3xl">{TECH_SPECS[1].title}</h3>
              <p className="font-mono text-[11px] text-white/50">{TECH_SPECS[1].subtitle}</p>
              <p className="text-sm text-white/40 leading-relaxed">{TECH_SPECS[1].desc}</p>
            </div>
          </FadeIn>
        </div>

        {/* Center Image with 3D Mouse Tracking */}
        <div 
          className="flex-[1.5] relative w-full flex justify-center order-1 lg:order-2 perspective-1000"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: 1200 }}
        >
          <motion.div 
            style={{ rotateX, rotateY, willChange: "transform" }} 
            className="relative w-full max-w-2xl cursor-crosshair"
          >
            {/* Static glow behind the model (replaces a per-frame drop-shadow filter) */}
            <div
              aria-hidden
              className="absolute inset-[10%] rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle, rgba(139,92,246,0.28) 0%, transparent 65%)" }}
            />
            <motion.img 
              animate={{ y: [0, -15, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              src="https://cdn.substance3d.com/v2/files/source/7739c706-88a0-462a-956e-d89e5e12b19a?width=1200&height=1200" 
              alt="Aura Studio 3D Architecture"
              decoding="async"
              fetchPriority="high"
              className="w-full h-auto object-contain scale-110 md:scale-125 mix-blend-screen"
              style={{ willChange: "transform" }}
            />
            {/* Optical Flare Overlay tied to the 3D model */}
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/5 via-transparent to-cyan-500/5 mix-blend-overlay pointer-events-none rounded-full" />
          </motion.div>
        </div>

        {/* Right Specs */}
        <div className="flex-1 flex flex-col gap-12 lg:gap-32 w-full max-w-md order-3 lg:order-3">
          <FadeIn direction="left" delay={0.3}>
            <div className="space-y-3">
              <span className="font-mono text-[10px] tracking-[0.2em] text-violet-400">{TECH_SPECS[2].id}</span>
              <h3 className="font-display text-3xl">{TECH_SPECS[2].title}</h3>
              <p className="font-mono text-[11px] text-white/50">{TECH_SPECS[2].subtitle}</p>
              <p className="text-sm text-white/40 leading-relaxed">{TECH_SPECS[2].desc}</p>
            </div>
          </FadeIn>
          <FadeIn direction="left" delay={0.5}>
            <div className="space-y-3">
              <span className="font-mono text-[10px] tracking-[0.2em] text-cyan-400">{TECH_SPECS[3].id}</span>
              <h3 className="font-display text-3xl">{TECH_SPECS[3].title}</h3>
              <p className="font-mono text-[11px] text-white/50">{TECH_SPECS[3].subtitle}</p>
              <p className="text-sm text-white/40 leading-relaxed">{TECH_SPECS[3].desc}</p>
            </div>
          </FadeIn>
        </div>

      </section>

      {/* === Material Deep Dive === */}
      <section className="relative z-10 max-w-screen-xl mx-auto px-8 md:px-16 py-24 border-t border-white/5">
        <FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-dark p-8 rounded-3xl border border-white/5">
              <h4 className="font-display text-2xl mb-4 text-white">MATTE CARBON COMPOSITE</h4>
              <p className="text-sm text-white/40 leading-relaxed">
                The outer NR Shell utilizes a proprietary carbon weave resin. It provides extreme torsional rigidity while drastically reducing the overall weight profile for extended listening sessions.
              </p>
            </div>
            <div className="glass-dark p-8 rounded-3xl border border-white/5">
              <h4 className="font-display text-2xl mb-4 text-white">AEROSPACE ALUMINUM</h4>
              <p className="text-sm text-white/40 leading-relaxed">
                Internal acoustic baffles and outer yokes are CNC milled from solid blocks of 7075 T6 aluminum, ensuring exact tolerances for driver mounting to prevent unwanted harmonic resonance.
              </p>
            </div>
            <div className="glass-dark p-8 rounded-3xl border border-white/5 bg-violet-950/10">
              <h4 className="font-display text-2xl mb-4 text-violet-300">V CELL 3D DAMPER</h4>
              <p className="text-sm text-white/40 leading-relaxed">
                Positioned directly behind the planar array, this micro acoustic mesh diffuses back waves, resulting in a soundstage that feels vast, open, and distinctly out of head.
              </p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* === Footer === */}
      <footer className="max-w-screen-xl mx-auto px-8 md:px-16 py-12 mt-12 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="font-display text-2xl tracking-tighter text-white">AURA STUDIO</p>
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/20">
            SYSTEM ARCHITECTURE // AURA NOVA 
          </p>
        </div>
      </footer>
      
    </main>
  );
}