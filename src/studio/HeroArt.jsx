import { useLanguage } from "./language";
import { useEffect, useRef, useState } from "react";

const storageKey = "ayush-art-motion";
const finePointer = "(min-width: 768px) and (hover: hover) and (pointer: fine)";
const reducedMotion = "(prefers-reduced-motion: reduce)";

export default function HeroArt() {
  const { t } = useLanguage();
  const stage = useRef(null);
  const [preferences, setPreferences] = useState({ eligible: false, reduced: true });
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(storageKey) !== "off"; } catch { return true; }
  });
  const [fallback, setFallback] = useState(false);
  const active = enabled && preferences.eligible && !preferences.reduced && !fallback;

  useEffect(() => {
    const pointer = window.matchMedia(finePointer);
    const reduced = window.matchMedia(reducedMotion);
    const update = () => setPreferences({ eligible: pointer.matches, reduced: reduced.matches });
    update();
    pointer.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      pointer.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const element = stage.current;
    let inside = true;
    let pointer = null;
    let frame = 0;

    function apply() {
      frame = 0;
      if (!inside || document.hidden) return;
      const progress = Math.max(0, Math.min(window.scrollY / 320, 1));
      let x = 0;
      let y = 0;
      if (pointer) {
        const bounds = element.getBoundingClientRect();
        x = Math.max(-1, Math.min(1, (pointer[0] - bounds.left) / bounds.width * 2 - 1));
        y = Math.max(-1, Math.min(1, (pointer[1] - bounds.top) / bounds.height * 2 - 1));
      }
      const yaw = Math.max(-16, Math.min(16, x * 9 + progress * 10));
      const values = { yaw: `${yaw}deg`, pitch: `${y * -5}deg`, lift: `${progress * -16}px`, brush: `${x * -8}px`, shadow: `${x * 3}px`, light: `${50 + x * 28}%`, gleam: `${Math.abs(x) * 0.28}` };
      for (const [name, value] of Object.entries(values)) element.style.setProperty(`--art-${name}`, value);
    }
    function schedule() {
      if (!frame && inside && !document.hidden) {
        delete element.dataset.paused;
        frame = requestAnimationFrame(apply);
      }
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
      element.dataset.paused = "true";
      element.removeAttribute("style");
      delete element.dataset.pointing;
    }
    function move(event) {
      if (!inside || document.hidden || event.pointerType === "touch") return;
      pointer = [event.clientX, event.clientY];
      element.dataset.pointing = "true";
      schedule();
    }
    function leave() {
      pointer = null;
      delete element.dataset.pointing;
      schedule();
    }
    function visibility() {
      if (document.hidden) stop();
      else schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting;
      if (inside) schedule();
      else stop();
    });
    observer.observe(element);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    schedule();

    return () => {
      observer.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", visibility);
      stop();
    };
  }, [active]);

  return <figure className="hero-art">
    <div ref={stage} className={active ? "art-stage art-stage--active" : "art-stage"}>
      <div className="art-brush" aria-hidden="true" />
      <div className="art-shadow" aria-hidden="true" />
      <div className="art-sculpture">
        {fallback ? <img src="/art/kabuto-fallback.svg" width="860" height="860" alt={t("Gold kabuto-inspired helmet sculpture", "金色の兜をモチーフにした彫刻")} /> :
          <picture>
            <source media="(max-width: 767px)" srcSet="/art/kabuto-mobile.webp" />
            <img src="/art/kabuto.webp" width="860" height="860" fetchPriority="high" alt={t("Gold kabuto-inspired helmet sculpture", "金色の兜をモチーフにした彫刻")} onError={() => setFallback(true)} />
          </picture>}
        {active && <div className="art-highlight" aria-hidden="true" />}
      </div>
    </div>
    <figcaption className="art-caption">
      <span>{t("Kabuto study / Brass & lacquer", "兜の習作／真鍮と漆")}</span>
      {preferences.eligible && !fallback && <button type="button" className="motion-toggle" aria-label={t("Artwork motion", "作品の動き")} aria-pressed={active} disabled={preferences.reduced} onClick={() => {
        const next = !enabled;
        try { localStorage.setItem(storageKey, next ? "on" : "off"); } catch { /* Storage may be restricted. */ }
        setEnabled(next);
      }}>{t("Artwork motion", "作品の動き")} <span>{preferences.reduced ? t("Reduced", "動きを軽減") : active ? t("On", "オン") : t("Off", "オフ")}</span></button>}
    </figcaption>
  </figure>;
}
