import { Suspense, lazy, useEffect, useRef, useState } from "react";

const Spline = lazy(() => import("@splinetool/react-spline"));

export const SCENE_URL = "https://prod.spline.design/Zk24XuAvgp-KmKE7/scene.splinecode";

// The original build rendered the canvas at 220% of the viewport height. That
// framed the model and pushed Spline's in-canvas badge off-screen, but on desktop
// it made the GPU draw ~2.2x the pixels (x DPR) every frame.
//
// Landscape screens: render a canvas only slightly larger than the hero (just
// enough overscan to clip the badge) and zoom the camera to get the same framing.
// Portrait screens: the scene's camera is set up for the tall canvas, so keep the
// original geometry there; with the pixel ratio capped to 1 it is cheap on phones.
const MODEL_SCALE = 1.95; // model size relative to the hero height (landscape)
const OVERSCAN_X = 170; // px clipped on each side (badge is ~150x26)
const OVERSCAN_Y = 52;
const PORTRAIT_HEIGHT = 2.2; // same as the original 220vh
// Upper bound on rendered pixels; keeps big/retina screens from melting the GPU.
const PIXEL_BUDGET = 4_000_000;

// Configurator UI meshes that live in the scene but were never meant to be seen
// in the hero (they used to sit outside the visible area).
const HIDDEN_OBJECTS = new Set(["Logo", "Button", "Text", "Rectangle", "Names", "Modes-Colors", "Modes"]);

function isLowEnd() {
  const mem = navigator.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return mem <= 4 || cores <= 4 || window.matchMedia("(max-width: 768px)").matches;
}

function shouldSkip3D() {
  const conn = navigator.connection;
  return Boolean(conn?.saveData) || /2g/.test(conn?.effectiveType ?? "");
}

function canvasRect(portrait) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return portrait
    ? { w, h: h * PORTRAIT_HEIGHT }
    : { w: w + OVERSCAN_X * 2, h: h + OVERSCAN_Y * 2 };
}

/**
 * Spline sizes its canvas straight from window.devicePixelRatio, so the only
 * reliable way to cap its resolution is to cap that value while the scene lives.
 * (CSS and <img> resolution are unaffected; they don't read this JS property.)
 */
function capDevicePixelRatio(cap) {
  const desc = Object.getOwnPropertyDescriptor(window, "devicePixelRatio");
  const real = window.devicePixelRatio || 1;
  if (real <= cap) return () => {};
  try {
    Object.defineProperty(window, "devicePixelRatio", {
      configurable: true,
      get: () => cap,
    });
  } catch {
    return () => {};
  }
  return () => {
    if (desc) Object.defineProperty(window, "devicePixelRatio", desc);
    else delete window.devicePixelRatio;
  };
}

/**
 * Loads the Spline hero only after the page has painted and the browser is idle,
 * caps its pixel ratio, and pauses rendering whenever it is off-screen or the tab
 * is hidden.
 */
export default function HeroScene({ onReady }) {
  const wrapRef = useRef(null);
  const appRef = useRef(null);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [portrait] = useState(
    () => typeof window !== "undefined" && window.innerWidth < window.innerHeight
  );

  // 1. Defer mounting until after first paint + idle, so the intro animations run
  //    on a free main thread instead of fighting the WebGL boot. The resolution
  //    cap is applied right before mounting so Spline boots with it.
  useEffect(() => {
    if (shouldSkip3D()) return;
    let idleId;
    let restoreDpr = () => {};
    const start = () => {
      const ric = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1));
      idleId = ric(
        () => {
          const { w, h } = canvasRect(portrait);
          const tierCap = isLowEnd() ? 1 : 1.5;
          const budgetCap = Math.sqrt(PIXEL_BUDGET / (w * h));
          const cap = Math.max(0.75, Math.min(tierCap, budgetCap));
          restoreDpr = capDevicePixelRatio(Math.round(cap * 100) / 100);
          setMount(true);
        },
        { timeout: 1500 }
      );
    };
    // Give the hero headline animation a head start.
    const timer = setTimeout(start, 350);
    return () => {
      clearTimeout(timer);
      window.cancelIdleCallback?.(idleId);
      restoreDpr();
    };
  }, [portrait]);

  // 2. Pause rendering when off-screen or the tab is hidden.
  useEffect(() => {
    if (!ready) return;
    const el = wrapRef.current;
    let visible = true;
    const sync = () => {
      const app = appRef.current;
      if (!app) return;
      const shouldRun = visible && document.visibilityState === "visible";
      if (shouldRun && app.isStopped) app.play();
      else if (!shouldRun && !app.isStopped) app.stop();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ready]);

  const handleLoad = (app) => {
    appRef.current = app;
    if (import.meta.env.DEV) window.__spline = app;
    try {
      if (!portrait) {
        const heroH = wrapRef.current?.clientHeight || window.innerHeight;
        app.setZoom((MODEL_SCALE * heroH) / (heroH + OVERSCAN_Y * 2));
      }
      app.getAllObjects().forEach((o) => {
        if (HIDDEN_OBJECTS.has(o.name.trim())) o.visible = false;
      });
    } catch {
      /* scene API may change; the model still renders without these tweaks */
    }
    // Wait a frame so the first rendered frame is ready before fading in.
    requestAnimationFrame(() => {
      setReady(true);
      onReady?.();
    });
  };

  const sceneInset = portrait
    ? { top: `-${((PORTRAIT_HEIGHT - 1) / 2) * 100}%`, bottom: `-${((PORTRAIT_HEIGHT - 1) / 2) * 100}%`, left: 0, right: 0 }
    : { inset: `-${OVERSCAN_Y}px -${OVERSCAN_X}px` };

  return (
    <div ref={wrapRef} className="absolute inset-0">
      {/* Placeholder: soft expanding aura rings where the model will appear */}
      <div
        aria-hidden
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="hero-loader">
          <span />
          <span />
          <span />
        </div>
        <p className="absolute bottom-[22%] font-mono text-[10px] tracking-[0.3em] uppercase text-white/25">
          Calibrating spatial engine
        </p>
      </div>

      {mount && (
        <div
          className={`absolute pointer-events-auto hero-scene ${ready ? "is-ready" : ""}`}
          style={sceneInset}
        >
          <Suspense fallback={null}>
            <Spline
              scene={SCENE_URL}
              renderOnDemand
              onLoad={handleLoad}
              style={{ width: "100%", height: "100%", background: "transparent" }}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
