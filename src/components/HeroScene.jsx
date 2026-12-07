import { Suspense, lazy, useEffect, useRef, useState } from "react";

const loadSpline = () => import("@splinetool/react-spline");
const Spline = lazy(loadSpline);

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
const PIXEL_BUDGET = 3_000_000;

// Spline parses the scene in one ~200ms main-thread block. We hold that back until
// the intro animations (headline, nav, copy) have finished, so they never hitch.
const INTRO_MS = 1100;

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

const idle = (cb, timeout = 800) =>
  (window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1)))(cb, { timeout });
const cancelIdle = (id) => (window.cancelIdleCallback ?? clearTimeout)(id);
const nextFrames = (n) =>
  new Promise((resolve) => {
    const step = () => (--n <= 0 ? resolve() : requestAnimationFrame(step));
    requestAnimationFrame(step);
  });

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
 * Downloads the scene ourselves so the loader can show real progress. The
 * request matches the <link rel="preload"> in index.html, so it reuses that
 * download rather than starting a second one. Resolves to a blob: URL.
 */
async function fetchScene(onProgress, signal) {
  const res = await fetch(SCENE_URL, { signal });
  if (!res.ok) throw new Error(`scene ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !total) {
    const blob = await res.blob();
    onProgress(1);
    return URL.createObjectURL(blob);
  }
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onProgress(Math.min(0.99, loaded / total));
  }
  onProgress(1);
  return URL.createObjectURL(new Blob(chunks, { type: "application/json" }));
}

/**
 * Hero 3D model. Downloads during the intro, builds once the intro is done and
 * the browser is idle, renders its first (shader-compiling) frames while still
 * hidden, then fades in. Pauses whenever it is off-screen or the tab is hidden.
 */
export default function HeroScene({ onReady }) {
  const wrapRef = useRef(null);
  const appRef = useRef(null);
  const barRef = useRef(null);
  const pctRef = useRef(null);
  const [sceneUrl, setSceneUrl] = useState(null);
  const [stage, setStage] = useState("loading"); // loading | building | ready
  const [portrait] = useState(
    () => typeof window !== "undefined" && window.innerWidth < window.innerHeight
  );

  // 1. Download (with progress) during the intro, then mount after it.
  useEffect(() => {
    if (shouldSkip3D()) return;
    const ctrl = new AbortController();
    let idleId;
    let restoreDpr = () => {};
    let blobUrl = null;

    // Progress is written straight to the DOM: no React re-render per chunk.
    const onProgress = (p) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
    };

    // Start downloading/compiling the Spline runtime in parallel with the scene.
    const runtime = loadSpline().catch(() => {});
    const introDone = new Promise((r) => setTimeout(r, Math.max(0, INTRO_MS - performance.now())));
    const download = fetchScene(onProgress, ctrl.signal).catch((err) => {
      if (ctrl.signal.aborted) throw err;
      onProgress(1);
      return SCENE_URL; // fall back to letting Spline fetch it
    });

    Promise.all([download, introDone, runtime])
      .then(([url]) => {
        if (url.startsWith("blob:")) blobUrl = url;
        idleId = idle(() => {
          const { w, h } = canvasRect(portrait);
          const tierCap = isLowEnd() ? 1 : 1.25;
          const budgetCap = Math.sqrt(PIXEL_BUDGET / (w * h));
          const cap = Math.max(0.75, Math.min(tierCap, budgetCap));
          restoreDpr = capDevicePixelRatio(Math.round(cap * 100) / 100);
          setStage("building");
          setSceneUrl(url);
        });
      })
      .catch(() => {});

    return () => {
      ctrl.abort();
      cancelIdle(idleId);
      restoreDpr();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [portrait]);

  // 2. Pause rendering when off-screen or the tab is hidden.
  useEffect(() => {
    if (stage !== "ready") return;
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
  }, [stage]);

  const handleLoad = async (app) => {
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
    // Let the first frames (where WebGL compiles its shaders) happen while the
    // canvas is still invisible, then reveal on a quiet frame.
    await nextFrames(3);
    idle(() => {
      setStage("ready");
      onReady?.();
    }, 400);
  };

  const sceneInset = portrait
    ? { top: `-${((PORTRAIT_HEIGHT - 1) / 2) * 100}%`, bottom: `-${((PORTRAIT_HEIGHT - 1) / 2) * 100}%`, left: 0, right: 0 }
    : { inset: `-${OVERSCAN_Y}px -${OVERSCAN_X}px` };

  const ready = stage === "ready";

  return (
    <div ref={wrapRef} className="absolute inset-0">
      {/* Loader: compositor-only CSS animations, so they stay fluid even while
          the main thread is busy building the scene. */}
      <div
        aria-hidden
        className={`hero-loading absolute inset-0 flex items-center justify-center ${ready ? "is-done" : ""}`}
      >
        <div className="hero-loader">
          <span />
          <span />
          <span />
          <i />
        </div>
        {/* Readout sits in free space: between headline and copy on phones,
            above the scroll cue on larger screens */}
        <div className="absolute left-0 right-0 top-[60%] md:top-auto md:bottom-32 flex flex-col items-center gap-3">
          <div className="hero-loader-track">
            <div ref={barRef} className="hero-loader-bar" />
          </div>
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30 tabular-nums">
            {stage === "loading" ? (
              <>
                Loading spatial engine <span ref={pctRef}>00</span>%
              </>
            ) : (
              "Calibrating drivers"
            )}
          </p>
        </div>
      </div>

      {sceneUrl && (
        <div
          className={`absolute pointer-events-auto hero-scene ${ready ? "is-ready" : ""}`}
          style={sceneInset}
        >
          <Suspense fallback={null}>
            <Spline
              scene={sceneUrl}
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
