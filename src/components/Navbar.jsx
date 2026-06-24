import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useSpring, useMotionValue } from "framer-motion";
import { useCart } from "../CartContext";

// Magnetic button hook
function useMagnetic(strength = 0.4) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 15 });
  const sy = useSpring(y, { stiffness: 150, damping: 15 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      x.set((e.clientX - cx) * strength);
      y.set((e.clientY - cy) * strength);
    };

    const onLeave = () => {
      x.set(0);
      y.set(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return { ref, sx, sy };
}

// Cart drawer
function CartDrawer({ isOpen, onClose }) {
  const { cart, dispatch } = useCart();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-[420px] z-50 glass-dark flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-8 border-b border-white/8">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                  AURA STUDIO
                </p>
                <h2 className="font-display text-3xl tracking-tighter text-white">
                  YOUR BAG
                </h2>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full glass flex items-center justify-center text-white/60 hover:text-white transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-4">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                    </svg>
                  </div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/30">
                    THE VOID IS EMPTY
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex gap-4"
                  >
                    <div className="w-20 h-20 rounded-lg glass overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                        {item.category}
                      </p>
                      <p className="font-display text-xl tracking-tight text-white truncate">
                        {item.name}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-mono text-sm text-white/60">
                          QTY {item.qty}
                        </span>
                        <span className="font-mono text-sm text-white">
                          ${(item.price * item.qty).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => dispatch({ type: "REMOVE", id: item.id })}
                      className="self-start text-white/20 hover:text-white/60 transition-colors mt-1"
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M1 1L11 11M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-8 border-t border-white/8">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/40">
                    TOTAL INVESTMENT
                  </span>
                  <span className="font-display text-2xl tracking-tight text-white">
                    ${total.toLocaleString()}
                  </span>
                </div>
                <button className="w-full py-4 bg-white text-void font-mono text-[11px] tracking-[0.2em] uppercase font-bold hover:bg-violet-400 transition-colors duration-300 rounded-sm">
                  PROCEED TO CHECKOUT
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { label: "ARCHIVE", href: "/archive", index: "01" },
  { label: "STORY", href: "/story", index: "02" },
  { label: "SYSTEM", href: "/system", index: "03" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { cart } = useCart();
  const location = useLocation();
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const cartMagnetic = useMagnetic(0.5);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-30 px-6 py-4"
      >
        <motion.nav
          animate={{
            backgroundColor: scrolled
              ? "rgba(3,3,3,0.85)"
              : "rgba(3,3,3,0)",
            backdropFilter: scrolled ? "blur(32px) saturate(180%)" : "blur(0px)",
            borderColor: scrolled
              ? "rgba(255,255,255,0.08)"
              : "rgba(255,255,255,0)",
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-screen-xl mx-auto flex items-center justify-between rounded-2xl px-6 py-3 border"
        >
          {/* Wordmark */}
          <Link to="/" className="group flex flex-col leading-none">
            <span className="font-display text-2xl tracking-tighter text-white group-hover:text-violet-400 transition-colors duration-300">
              AURA
            </span>
            <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/30 group-hover:text-violet-400/60 transition-colors duration-300 -mt-0.5">
              STUDIO
            </span>
          </Link>

          {/* Center links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.label}
                  to={link.href}
                  className="group relative flex items-center gap-2"
                >
                  <span className="font-mono text-[9px] tracking-[0.2em] text-white/25 group-hover:text-violet-400/60 transition-colors duration-200">
                    {link.index}
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-white/50 group-hover:text-white transition-colors duration-200">
                    {link.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-1 left-0 right-0 h-px bg-violet-500"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Cart CTA */}
          <motion.button
            ref={cartMagnetic.ref}
            style={{ x: cartMagnetic.sx, y: cartMagnetic.sy }}
            onClick={() => setCartOpen(true)}
            data-cursor-hover
            className="glass relative flex items-center gap-3 px-5 py-2.5 rounded-full group hover:border-violet-500/30 transition-colors duration-300"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-white/60 group-hover:text-white transition-colors"
            >
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-white/60 group-hover:text-white transition-colors">
              BAG
            </span>
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center font-mono text-[10px] text-white font-bold"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.nav>
      </motion.header>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}