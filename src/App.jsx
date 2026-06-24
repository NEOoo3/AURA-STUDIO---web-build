import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Archive from "./pages/Archive";
import Story from "./pages/Story";
import System from "./pages/System";
import { CartProvider } from "./CartContext";

// === Custom Cursor ===
function CustomCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 28, stiffness: 300, mass: 0.5 };
  const x = useSpring(cursorX, springConfig);
  const y = useSpring(cursorY, springConfig);

  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  const dotSpring = { damping: 20, stiffness: 500 };
  const dotX = useSpring(cursorX, dotSpring);
  const dotY = useSpring(cursorY, dotSpring);

  useEffect(() => {
    const move = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    const handleEnter = (e) => {
      if (
        e.target.closest("a") ||
        e.target.closest("button") ||
        e.target.closest("[data-cursor-hover]")
      ) {
        setIsHovering(true);
      }
    };

    const handleLeave = (e) => {
      if (
        e.target.closest("a") ||
        e.target.closest("button") ||
        e.target.closest("[data-cursor-hover]")
      ) {
        setIsHovering(false);
      }
    };

    const handleDown = () => setIsClicking(true);
    const handleUp = () => setIsClicking(false);

    window.addEventListener("mousemove", move);
    document.addEventListener("mouseover", handleEnter);
    document.addEventListener("mouseout", handleLeave);
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);

    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", handleEnter);
      document.removeEventListener("mouseout", handleLeave);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
    };
  }, []);

  return (
    <>
      <motion.div
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: isHovering ? 48 : isClicking ? 16 : 32,
          height: isHovering ? 48 : isClicking ? 16 : 32,
          opacity: isHovering ? 0.6 : 0.3,
          borderColor: isHovering ? "rgba(139, 92, 246, 0.8)" : "rgba(255,255,255,0.5)",
        }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        className="fixed top-0 left-0 rounded-full border pointer-events-none z-[9999]"
      />
      <motion.div
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: isHovering ? 6 : 4,
          height: isHovering ? 6 : 4,
          backgroundColor: isHovering ? "rgb(139, 92, 246)" : "rgb(255,255,255)",
          boxShadow: isHovering
            ? "0 0 12px 4px rgba(139,92,246,0.8)"
            : "0 0 6px 2px rgba(255,255,255,0.4)",
        }}
        transition={{ type: "spring", damping: 20, stiffness: 500 }}
        className="fixed top-0 left-0 rounded-full pointer-events-none z-[9999]"
      />
    </>
  );
}

// === Page Transition Wrapper ===
const pageVariants = {
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: -16,
    filter: "blur(8px)",
    transition: { duration: 0.4, ease: [0.7, 0, 0.84, 0] },
  },
};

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
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/story" element={<Story />} />
          <Route path="/system" element={<System />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

// === Root App ===
export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <CustomCursor />
        {/* Ambient background orbs */}
        <div
          className="orb w-[700px] h-[700px] bg-violet-900/20"
          style={{ top: "10%", left: "-10%" }}
        />
        <div
          className="orb w-[600px] h-[600px] bg-blue-900/15"
          style={{ top: "40%", right: "-15%" }}
        />
        <div
          className="orb w-[500px] h-[500px] bg-cyan-900/10"
          style={{ bottom: "0%", left: "30%" }}
        />
        <Navbar />
        <AnimatedRoutes />
      </BrowserRouter>
    </CartProvider>
  );
}