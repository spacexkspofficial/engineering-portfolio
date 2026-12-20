import { useCallback, useEffect, useRef, useState } from "react";
import {
  BACKDROP_SCENES,
  PROJECT_BACKDROPS,
  SECTION_BACKDROPS,
  STILL_BACKDROP,
  type BackdropKey,
} from "../../data/backdrops";
import { asset } from "../../utils/assets";
import { prefersSavedData, useMediaQuery, useReducedMotion } from "../../utils/motion";

/** Keep in sync with --backdrop-fade in global.css. */
const FADE_MS = 1000;
/** A section must hold the trigger line this long before the backdrop follows it (stops strobing on fast jumps). */
const SETTLE_MS = 60;
/** Scenes shown this soon after mount (initial load, deep links) appear without a fade. */
const INSTANT_MS = 500;
/** The trigger line, as a fraction of the viewport height: a section takes over as soon as its top
 * has come a fifth of the way up the screen, well before it reaches the reading position. */
const LINE = 0.8;
const PORTRAIT_QUERY = "(max-aspect-ratio: 1/1)";

const KEYS = Object.keys(BACKDROP_SCENES) as BackdropKey[];

interface Target {
  el: Element;
  scene: BackdropKey | null;
}

function collectTargets(): Target[] {
  const targets: Target[] = [];
  for (const { selector, scene } of SECTION_BACKDROPS) {
    document.querySelectorAll(selector).forEach((el) => {
      const project = el.id.startsWith("project-") ? el.id.slice("project-".length) : null;
      targets.push({ el, scene: project ? PROJECT_BACKDROPS[project] ?? null : scene });
    });
  }
  // Page order, whatever the order of the selectors.
  return targets.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}

/**
 * One continuous backdrop behind the home-page sections. A sticky full-screen
 * frame holds pre-blurred images; as each section reaches the reading line the
 * matching image crossfades in over the previous one (never through black).
 * Decorative only (aria-hidden). Reduced motion gets one still image at the top
 * of the page body; Save-Data gets the plain dark backdrop.
 */
export function SectionBackdrop() {
  const reducedMotion = useReducedMotion();
  const portrait = useMediaQuery(PORTRAIT_QUERY);
  const [saveData] = useState(prefersSavedData);
  const mode = saveData ? "off" : reducedMotion ? "still" : "scroll";

  // Visible layers, bottom to top. Layers above the target fade out; a new one fades in on top.
  const [stack, setStack] = useState<BackdropKey[]>([]);
  const [armed, setArmed] = useState<ReadonlySet<BackdropKey>>(() => new Set());
  const [instant, setInstant] = useState(true);

  const zIndex = useRef(new Map<BackdropKey, number>());
  const nextZ = useRef(1);
  const ready = useRef(new Set<string>());
  const wanted = useRef<BackdropKey | null | undefined>(undefined);
  const settled = useRef(false);
  const mountedAt = useRef(0);
  const pruneTimer = useRef(0);

  const urlFor = useCallback((key: BackdropKey) => asset(portrait ? BACKDROP_SCENES[key].portrait : BACKDROP_SCENES[key].desktop), [portrait]);

  const arm = useCallback((keys: (BackdropKey | null)[]) => {
    setArmed((prev) => {
      const missing = keys.filter((k): k is BackdropKey => k !== null && !prev.has(k));
      return missing.length ? new Set([...prev, ...missing]) : prev;
    });
  }, []);

  const show = useCallback((key: BackdropKey | null) => {
    if (performance.now() - mountedAt.current > INSTANT_MS) setInstant(false);
    setStack((prev) => {
      if (key === null) return prev.length ? [] : prev;
      const at = prev.indexOf(key);
      if (at >= 0) return at === prev.length - 1 ? prev : prev.slice(0, at + 1);
      zIndex.current.set(key, nextZ.current++);
      return [...prev, key];
    });
    // Once the top layer is fully opaque, the ones under it can go.
    window.clearTimeout(pruneTimer.current);
    pruneTimer.current = window.setTimeout(() => setStack((prev) => (prev.length > 1 ? prev.slice(-1) : prev)), FADE_MS + 100);
  }, []);

  /** Show the wanted scene if its image is decoded; otherwise keep the current one until it is. */
  const tryShow = useCallback(() => {
    const key = wanted.current;
    if (key === undefined || !settled.current) return;
    if (key === null || ready.current.has(urlFor(key))) show(key);
  }, [show, urlFor]);

  const onLoad = useCallback(
    (key: BackdropKey, img: HTMLImageElement) => {
      const url = urlFor(key);
      const done = () => {
        ready.current.add(url);
        if (wanted.current === key) tryShow();
      };
      img.decode().then(done, done);
    },
    [tryShow, urlFor],
  );

  // Scroll-driven scene selection.
  useEffect(() => {
    if (mode !== "scroll") return;
    mountedAt.current = performance.now();
    // Re-select from scratch on every run (StrictMode re-runs, image variant changes).
    wanted.current = undefined;
    settled.current = false;
    const targets = collectTargets();
    if (!targets.length) return;
    let frame = 0;
    let settleTimer = 0;

    const evaluate = () => {
      frame = 0;
      const line = window.innerHeight * LINE;
      let index = 0;
      for (let i = 0; i < targets.length; i++) {
        if (targets[i].el.getBoundingClientRect().top <= line) index = i;
        else break;
      }
      // The last sections can be too short to reach the line; the page end selects them.
      const scroller = document.scrollingElement ?? document.documentElement;
      if (window.innerHeight + window.scrollY >= scroller.scrollHeight - 4) index = targets.length - 1;

      // Load the current scene and the next few ahead of time.
      arm(targets.slice(Math.max(0, index - 1), index + 5).map((t) => t.scene));

      const key = targets[index].scene;
      if (key === wanted.current) return;
      wanted.current = key;
      settled.current = false;
      window.clearTimeout(settleTimer);
      const delay = performance.now() - mountedAt.current < INSTANT_MS ? 0 : SETTLE_MS;
      settleTimer = window.setTimeout(() => {
        settled.current = true;
        tryShow();
      }, delay);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(evaluate);
    };

    // Once the page is idle, fetch the rest (each image is 4-25 KB), so no section waits on the network.
    const armAll = () => arm(targets.map((t) => t.scene));
    const hasIdle = "requestIdleCallback" in window;
    const idleId = hasIdle ? window.requestIdleCallback(armAll, { timeout: 2500 }) : window.setTimeout(armAll, 1200);

    // Wait a frame so hash navigation has scrolled to its section first.
    frame = requestAnimationFrame(() => {
      frame = 0;
      schedule();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [mode, arm, tryShow]);

  // Reduced motion: one still image, no scroll-driven changes.
  useEffect(() => {
    if (mode !== "still") return;
    mountedAt.current = performance.now();
    wanted.current = STILL_BACKDROP;
    settled.current = true;
    arm([STILL_BACKDROP]);
    tryShow();
  }, [mode, arm, tryShow]);

  // Re-check after the image variant changes (rotation, window resize across the portrait query).
  useEffect(() => {
    tryShow();
  }, [portrait, tryShow]);

  // Drop the no-fade start once the first scene is on screen.
  useEffect(() => {
    if (!instant || !stack.length) return;
    const id = window.setTimeout(() => setInstant(false), 50);
    return () => window.clearTimeout(id);
  }, [instant, stack]);

  useEffect(() => () => window.clearTimeout(pruneTimer.current), []);

  return (
    <div className={`backdrop backdrop--${mode}${instant ? " is-instant" : ""}`} aria-hidden="true">
      <div className="backdrop__frame">
        <div className="backdrop__layers">
          {mode !== "off" &&
            KEYS.filter((key) => armed.has(key)).map((key) => (
              <img
                key={key}
                className={`backdrop__layer${stack.includes(key) ? " is-on" : ""}`}
                style={{ zIndex: zIndex.current.get(key) ?? 0 }}
                src={urlFor(key)}
                alt=""
                decoding="async"
                {...{ fetchpriority: "low" }}
                onLoad={(e) => onLoad(key, e.currentTarget)}
              />
            ))}
        </div>
        <div className="backdrop__scrim" />
      </div>
    </div>
  );
}
