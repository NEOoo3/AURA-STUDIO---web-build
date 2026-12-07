import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import { CartProvider } from "./CartContext";

// Secondary pages are split out so the first load only ships the home page.
const Archive = lazy(() => import("./pages/Archive"));
const Story = lazy(() => import("./pages/Story"));
const System = lazy(() => import("./pages/System"));

// Warm the other routes once the browser is idle so navigation stays instant.
function prefetchRoutes() {
  const ric = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 2500));
  ric(() => {
    import("./pages/Archive");
    import("./pages/Story");
    import("./pages/System");
  });
}

// === Smooth scroll (Lenis) ===
let lenis = null;

function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: true,
    });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Runs after the exit animation (AnimatePresence mode="wait") swaps pages.
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// === Scroll progress hairline ===
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      style={{
        scaleX,
        transformOrigin: "0% 50%",
        background: "linear-gradient(90deg, rgba(var(--glow-rgb),0) 0%, rgb(var(--glow-rgb)) 60%, #fff 100%)",
      }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none"
    />
  );
}

// === Custom Cursor ===
// No animation library and no React state: the dot is written straight to the
// DOM on every pointer event (zero lag), and the ring eases after it in a tiny
// rAF loop that runs only while it is catching up, then sleeps.
const RING_FOLLOW = 0.28; // fraction of the gap closed per 60fps frame

function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    const ring = ringRef.current;
    const dot = dotRef.current;
    root.classList.add("has-custom-cursor");

    let mx = -100, my = -100; // pointer
    let rx = -100, ry = -100; // ring
    let raf = 0;
    let last = 0;
    let shown = false;

    const tick = (t) => {
      // Frame-rate independent easing: same feel at 60, 120 or 144Hz.
      const dt = last ? Math.min(t - last, 64) : 16.67;
      last = t;
      const k = 1 - Math.pow(1 - RING_FOLLOW, dt / 16.67);
      rx += (mx - rx) * k;
      ry += (my - ry) * k;
      if (Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1) {
        rx = mx;
        ry = my;
        raf = 0;
        last = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    };

    const setState = (key, on) => {
      ring.classList.toggle(key, on);
      dot.classList.toggle(key, on);
    };
    const interactive = (t) =>
      t instanceof Element && t.closest("a, button, [data-cursor-hover]");

    const move = (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (!shown) {
        // First move: jump the ring to the pointer instead of flying in from 0,0
        shown = true;
        rx = mx;
        ry = my;
        setState("is-hidden", false);
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const over = (e) => setState("is-hover", !!interactive(e.target));
    const down = () => setState("is-down", true);
    const up = () => setState("is-down", false);
    const leave = () => setState("is-hidden", true);
    const enter = () => setState("is-hidden", false);

    setState("is-hidden", true);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerenter", enter);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerenter", enter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={ringRef} aria-hidden className="cursor-ring" />
      <div ref={dotRef} aria-hidden className="cursor-dot" />
    </>
  );
}

// === Page Transition Wrapper ===
// No blur() filter here: animating a filter over the whole page (including the
// WebGL canvas) was one of the biggest sources of dropped frames.
const pageVariants = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.3, ease: [0.7, 0, 0.84, 0] },
  },
};

function RouteFallback() {
  return <div className="min-h-screen bg-[#030303]" />;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    // initial={false}: on first load the hero runs its own CSS intro, so the
    // page wrapper doesn't need to animate too.
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/story" element={<Story />} />
            <Route path="/system" element={<System />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

// === Root App ===
export default function App() {
  useEffect(() => {
    if (document.readyState === "complete") prefetchRoutes();
    else window.addEventListener("load", prefetchRoutes, { once: true });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <BrowserRouter>
          <SmoothScroll />
          <ScrollToTop />
          <ScrollProgress />
          <CustomCursor />
          {/* Ambient background orbs (gradients, not blur filters) */}
          <div
            className="orb w-[900px] h-[900px]"
            style={{
              top: "0%",
              left: "-25%",
              background: "radial-gradient(circle, rgba(76,29,149,0.22) 0%, transparent 65%)",
            }}
          />
          <div
            className="orb w-[800px] h-[800px]"
            style={{
              top: "35%",
              right: "-25%",
              background: "radial-gradient(circle, rgba(30,58,138,0.18) 0%, transparent 65%)",
            }}
          />
          <div
            className="orb w-[700px] h-[700px]"
            style={{
              bottom: "-10%",
              left: "25%",
              background: "radial-gradient(circle, rgba(22,78,99,0.14) 0%, transparent 65%)",
            }}
          />
          <Navbar />
          <AnimatedRoutes />
        </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  );
}
