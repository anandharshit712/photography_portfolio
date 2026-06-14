/* ============================================================
   IntersectionObserver helper + React hook for lazy loading.
   ============================================================ */

import { useEffect, useRef, useState } from "react";

/**
 * useInView — returns [ref, inView].
 * Sets inView=true once the element enters the viewport (margin pre-load),
 * then unobserves. Falls back to true if IO is unsupported.
 */
export function useInView({ rootMargin = "300px", threshold = 0.01 } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true); // graceful fallback
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin, threshold }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, threshold]);

  return [ref, inView];
}

/**
 * checkImage — resolves true if a URL loads as an image, false otherwise.
 * Used to detect dead/401/403 OneDrive links and trigger fallback.
 */
export function checkImage(src, { token = null } = {}) {
  return new Promise((resolve) => {
    if (!src || src.startsWith("ONEDRIVE_DIRECT_URL")) {
      resolve(false);
      return;
    }
    // For token-protected sources we can't preflight with <img>; assume ok
    // and let fetch-based loaders handle the header elsewhere.
    if (token) {
      resolve(true);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => {
      // eslint-disable-next-line no-console
      console.warn("[images] failed to load, falling back:", src);
      resolve(false);
    };
    img.src = src;
  });
}
