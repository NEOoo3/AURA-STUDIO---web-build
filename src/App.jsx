import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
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
// All movement goes through motion values and hover/press state is written
// straight to the DOM, so moving the mouse never re-renders React.
function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const x = useSpring(cursorX, { damping: 28, stiffness: 300, mass: 0.5 });
  const y = useSpring(cursorY, { damping: 28, stiffness: 300, mass: 0.5 });
  const dotX = useSpring(cursorX, { damping: 20, stiffness: 600 });
  const dotY = useSpring(cursorY, { damping: 20, stiffness: 600 });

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
    root.classList.add("has-custom-cursor");

    const setState = (key, on) => {
      ringRef.current?.classList.toggle(key, on);
      dotRef.current?.classList.toggle(key, on);
    };
    const interactive = (t) =>
      t instanceof Element && t.closest("a, button, [data-cursor-hover]");

    const move = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };
    const over = (e) => setState("is-hover", !!interactive(e.target));
    const down = () => setState("is-down", true);
    const up = () => setState("is-down", false);
    const leave = () => setState("is-hidden", true);
    const enter = () => setState("is-hidden", false);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", enter);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.removeEventListener("pointerenter", enter);
    };
  }, [enabled, cursorX, cursorY]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        ref={ringRef}
        style={{ x, y }}
        className="cursor-ring fixed top-0 left-0 pointer-events-none z-[9999]"
      />
      <motion.div
        ref={dotRef}
        style={{ x: dotX, y: dotY }}
        className="cursor-dot fixed top-0 left-0 pointer-events-none z-[9999]"
      />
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
    <AnimatePresence mode="wait">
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
