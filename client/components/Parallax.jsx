"use client";
import { useEffect } from "react";

/**
 * Light parallax for any element with data-parallax="0.1".
 * Moves with transform only, and stops when the user prefers reduced motion.
 */
export function ParallaxProvider() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let elements = [];
    let frame = 0;

    const collect = () => {
      elements = Array.from(document.querySelectorAll("[data-parallax]")).map((element) => ({
        element,
        speed: Number(element.dataset.parallax) || 0.1,
      }));
    };

    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      for (const item of elements) {
        const rect = item.element.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > viewport + 200) continue;
        const offset = (rect.top + rect.height / 2 - viewport / 2) * -item.speed;
        item.element.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.08)`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const reset = () => {
      for (const item of elements) item.element.style.transform = "";
    };

    collect();
    if (reduced.matches) return undefined;

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      reset();
    };
  }, []);

  return null;
}
