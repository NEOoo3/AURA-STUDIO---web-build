import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useCart } from "../CartContext";

// ─── Product Data ─────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    id: "void-x1",
    name: "VOID X1",
    category: "OPEN-BACK",
    type: "Headphones",
    price: 2400,
    badge: "FLAGSHIP",
    badgeColor: "#8B5CF6",
    desc: "Planar magnetic flagship. 4Hz–80kHz.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85",
    imageAlt: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=700&q=85",
    specs: ["PLANAR MAGNETIC", "50Ω", "354g"],
  },
  {
    id: "arc-ii",
    name: "ARC II",
    category: "CLOSED-BACK",
    type: "Headphones",
    price: 1650,
    badge: "NEW",
    badgeColor: "#06B6D4",
    desc: "Beryllium-coated dynamic driver. Studio-tuned.",
    image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=700&q=85",
    imageAlt: "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=700&q=85",
    specs: ["DYNAMIC DRIVER", "32Ω", "298g"],
  },
  {
    id: "ion-pro",
    name: "ION PRO",
    category: "IN-EAR",
    type: "IEM",
    price: 980,
    badge: null,
    badgeColor: null,
    desc: "Quad-BA + 1DD tribrid IEM architecture.",
    image: "https://images.unsplash.com/photo-1728583938904-7124b3e1e428?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDZ8fGluJTIwZWFyJTIwbW9uaXRvcnN8ZW58MHx8MHx8fDA%3D",
    imageAlt: "https://images.unsplash.com/photo-1583492207597-5d89ceabb8e8?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    specs: ["TRIBRID DRIVER", "8Ω", "6g/side"],
  },
  {
    id: "sol-dac",
    name: "SOL DAC",
    category: "SOURCE",
    type: "DAC/AMP",
    price: 1800,
    badge: "AWARD",
    badgeColor: "#F59E0B",
    desc: "R-2R discrete ladder DAC. 32-bit/768kHz.",
    image: "https://media.istockphoto.com/id/1167588697/photo/black-dac-headphone-amplifier.webp?a=1&b=1&s=612x612&w=0&k=20&c=Drhj_eSrUh4TP40bd37BdzjSqmLqjKe2Ny084HSKiII=",
    imageAlt: "https://images.unsplash.com/photo-1640756883978-e9b6ddc8f91f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTAyfHxpbiUyMGVhciUyMG1vbml0b3JzfGVufDB8fDB8fHww",
    specs: ["R-2R LADDER", "32bit/768kHz", "4W @ 32Ω"],
  },
  {
    id: "echo-se",
    name: "ECHO SE",
    category: "OPEN-BACK",
    type: "Headphones",
    price: 760,
    badge: null,
    badgeColor: null,
    desc: "Entry-level planar. No compromises.",
    image: "https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=7https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=8500&q=85",
    imageAlt: "https://plus.unsplash.com/premium_photo-1679513691641-9aedddc94f96?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fGhlYWRwaG9uZXN8ZW58MHx8MHx8fDA%3D",
    specs: ["PLANAR MAGNETIC", "50Ω", "380g"],
  },
  {
    id: "cipher-iem",
    name: "CIPHER",
    category: "IN-EAR",
    type: "IEM",
    price: 440,
    badge: "BESTSELLER",
    badgeColor: "#10B981",
    desc: "Single EST driver. Electrostatic clarity.",
    image: "https://images.unsplash.com/photo-1589100957863-dbb9a6c7f7d8?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1yZWxhdGVkfDEwfHx8ZW58MHx8fHx8",
    imageAlt: "https://images.unsplash.com/photo-1610188068582-033d1821dca9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTM0fHxpbiUyMGVhciUyMG1vbml0b3JzfGVufDB8fDB8fHww",
    specs: ["ELECTROSTATIC", "14Ω", "5g/side"],
  },
];

const FILTERS = ["ALL", "Headphones", "IEM", "DAC/AMP"];

const SORT_OPTIONS = [
  { label: "FEATURED", value: "featured" },
  { label: "PRICE: HIGH", value: "price-desc" },
  { label: "PRICE: LOW", value: "price-asc" },
  { label: "NEWEST", value: "newest" },
];

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, index }) {
  const [hovered, setHovered] = useState(false);
  const { dispatch } = useCart();

  const handleAdd = (e) => {
    e.preventDefault();
    dispatch({
      type: "ADD",
      item: {
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image,
      },
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 20, filter: "blur(4px)" }}
      transition={{
        duration: 0.55,
        delay: index * 0.07,
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col"
      data-cursor-hover
    >
      {/* Image container */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl glass mb-4">
        {/* Primary image */}
        <motion.img
          src={product.image}
          alt={product.name}
          animate={{ opacity: hovered ? 0 : 1, scale: hovered ? 1.04 : 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Alternate image */}
        <motion.img
          src={product.imageAlt}
          alt={`${product.name} alternate view`}
          animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 1.04 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Badge */}
        {product.badge && (
          <div
            className="absolute top-3 left-3 px-3 py-1 rounded-full font-mono text-[9px] tracking-[0.2em] uppercase text-black font-bold z-10"
            style={{ backgroundColor: product.badgeColor }}
          >
            {product.badge}
          </div>
        )}

        {/* Sliding ADD TO BAG panel */}
        <motion.div
          initial={false}
          animate={{ y: hovered ? 0 : "100%", opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-0 left-0 right-0 p-4 z-10"
        >
          <button
            onClick={handleAdd}
            className="w-full glass-dark py-3.5 rounded-xl font-mono text-[11px] tracking-[0.2em] uppercase text-white hover:bg-white/10 transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            ADD TO BAG
          </button>
        </motion.div>

        {/* Quick specs on hover */}
        <motion.div
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3, delay: hovered ? 0.1 : 0 }}
          className="absolute top-3 right-3 flex flex-col gap-1 z-10"
        >
          {product.specs.map((spec) => (
            <span
              key={spec}
              className="glass-dark px-2 py-1 rounded-lg font-mono text-[8px] tracking-[0.15em] uppercase text-white/50 text-right"
            >
              {spec}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Meta */}
      <div className="flex flex-col gap-1 px-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/30 mb-0.5">
              {product.category}
            </p>
            <h3 className="font-display text-2xl tracking-tighter text-white group-hover:text-violet-300 transition-colors duration-300">
              {product.name}
            </h3>
          </div>
          <p className="font-display text-xl tracking-tighter text-white/80 mt-4 flex-shrink-0">
            ${product.price.toLocaleString()}
          </p>
        </div>
        <p className="font-sans text-xs text-white/30 leading-relaxed">
          {product.desc}
        </p>
      </div>
    </motion.article>
  );
}

// ─── Filter Sidebar ───────────────────────────────────────────────────────────
function FilterSidebar({ activeFilter, onFilter, activeSort, onSort, count }) {
  return (
    <aside className="w-full md:w-56 flex-shrink-0">
      <div className="sticky top-28 flex flex-col gap-8">
        {/* Count */}
        <div>
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/20 mb-1">
            OBJECTS IN ARCHIVE
          </p>
          <AnimatePresence mode="wait">
            <motion.p
              key={count}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="font-display text-5xl tracking-tighter text-white"
            >
              {String(count).padStart(2, "0")}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Type filter */}
        <div>
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/20 mb-4 pb-3 border-b border-white/6">
            FILTER BY TYPE
          </p>
          <div className="flex flex-col gap-2">
            {FILTERS.map((f) => {
              const isActive = activeFilter === f;
              return (
                <button
                  key={f}
                  onClick={() => onFilter(f)}
                  data-cursor-hover
                  className={`relative flex items-center gap-3 py-2 text-left group transition-all duration-200`}
                >
                  <motion.div
                    animate={{
                      width: isActive ? 20 : 8,
                      backgroundColor: isActive
                        ? "rgb(139, 92, 246)"
                        : "rgba(255,255,255,0.2)",
                    }}
                    className="h-px rounded-full flex-shrink-0"
                    transition={{ duration: 0.3 }}
                  />
                  <span
                    className={`font-mono text-[11px] tracking-[0.15em] uppercase transition-colors duration-200 ${
                      isActive
                        ? "text-violet-400"
                        : "text-white/40 group-hover:text-white/70"
                    }`}
                  >
                    {f}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="filter-pill"
                      className="absolute inset-0 rounded-lg bg-violet-500/8"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort */}
        <div>
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/20 mb-4 pb-3 border-b border-white/6">
            SORT BY
          </p>
          <div className="flex flex-col gap-2">
            {SORT_OPTIONS.map((s) => {
              const isActive = activeSort === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => onSort(s.value)}
                  data-cursor-hover
                  className={`font-mono text-[11px] tracking-[0.12em] uppercase py-1.5 text-left transition-colors duration-200 ${
                    isActive
                      ? "text-white"
                      : "text-white/25 hover:text-white/50"
                  }`}
                >
                  {isActive && (
                    <span className="text-violet-500 mr-2">›</span>
                  )}
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price range display */}
        <div className="glass rounded-xl p-4">
          <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/20 mb-3">
            PRICE RANGE
          </p>
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] text-white/40">$440</span>
            <span className="font-mono text-[11px] text-white/40">$2,400</span>
          </div>
          <div className="relative h-px bg-white/10 rounded-full">
            <div className="absolute left-0 right-0 h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-violet-500 -ml-1.5" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-violet-500 -mr-1.5" />
          </div>
        </div>
      </div>
    </aside>
  );
}

// ─── Archive Hero ─────────────────────────────────────────────────────────────
function ArchiveHero() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div
      ref={ref}
      className="max-w-screen-xl mx-auto px-8 md:px-16 pt-40 pb-16 border-b border-white/6"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30 mb-4 flex items-center gap-3"
          >
            <span className="w-6 h-px bg-violet-500 inline-block" />
            AURA STUDIO - PRODUCT ARCHIVE - SS/2026
          </motion.p>
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: 80 }}
              animate={isInView ? { y: 0 } : {}}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(56px,10vw,144px)] leading-[0.85] tracking-tighter text-white"
            >
              ARCHIVE
            </motion.h1>
          </div>
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="font-sans text-sm text-white/30 max-w-xs leading-relaxed md:mb-3"
        >
          Every transducer. Every source component. Engineered without concession
          to compromise.
        </motion.p>
      </div>
    </div>
  );
}

// ─── Archive Page ─────────────────────────────────────────────────────────────
export default function Archive() {
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [activeSort, setActiveSort] = useState("featured");

  const filtered = PRODUCTS.filter(
    (p) => activeFilter === "ALL" || p.type === activeFilter
  ).sort((a, b) => {
    if (activeSort === "price-desc") return b.price - a.price;
    if (activeSort === "price-asc") return a.price - b.price;
    return 0;
  });

  return (
    <main className="relative z-10 min-h-screen bg-void">
      <ArchiveHero />

      <div className="max-w-screen-xl mx-auto px-8 md:px-16 py-16">
        <div className="flex flex-col md:flex-row gap-12 md:gap-16">
          {/* Sidebar */}
          <FilterSidebar
            activeFilter={activeFilter}
            onFilter={setActiveFilter}
            activeSort={activeSort}
            onSort={setActiveSort}
            count={filtered.length}
          />

          {/* Grid */}
          <div className="flex-1">
            {/* Active filter indicator */}
            <div className="flex items-center gap-3 mb-8">
              <AnimatePresence>
                {activeFilter !== "ALL" && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setActiveFilter("ALL")}
                    className="glass px-4 py-2 rounded-full flex items-center gap-2 hover:border-violet-500/30 transition-colors"
                  >
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-violet-400">
                      {activeFilter}
                    </span>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-white/30"/>
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/20">
                {filtered.length} OBJECTS
              </span>
            </div>

            <AnimatePresence mode="popLayout">
              {filtered.length > 0 ? (
                <motion.div
                  key={activeFilter + activeSort}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {filtered.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-40 text-center"
                >
                  <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-6">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/20">
                      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                    </svg>
                  </div>
                  <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/20 mb-2">
                    NO OBJECTS FOUND
                  </p>
                  <p className="font-sans text-sm text-white/15">
                    Adjust the filter to reveal more.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Archive footer strip */}
      <div className="max-w-screen-xl mx-auto px-8 md:px-16 py-16 mt-8 border-t border-white/6">
        <div className="glass rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30 mb-2">
              BESPOKE CONFIGURATION
            </p>
            <h3 className="font-display text-4xl md:text-5xl tracking-tighter text-white">
              COMMISSION A BUILD
            </h3>
            <p className="font-sans text-sm text-white/40 mt-2 max-w-md leading-relaxed">
              Every AURA product can be configured to specification. Driver selection,
              cable termination, finish, and calibration target.
            </p>
          </div>
          <button
            data-cursor-hover
            className="flex-shrink-0 px-10 py-5 rounded-full font-mono text-[11px] tracking-[0.2em] uppercase text-void bg-white hover:bg-violet-100 transition-colors duration-300 font-bold"
          >
            BEGIN INQUIRY
          </button>
        </div>
      </div>
    </main>
  );
}