import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "../../utils/analytics.js";
import styles from "./Lightbox.module.css";

/**
 * <Lightbox /> — accessible full-screen viewer.
 * Props: images[], startIndex, onClose.
 * Keyboard: ← → navigate, Esc closes. Touch: swipe > 50px navigates.
 * role=dialog, aria-modal, focus trapped to the dialog.
 */
export default function Lightbox({ images, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const touchX = useRef(null);

  const current = images[index];

  const next = useCallback(
    () => setIndex((i) => (i + 1) % images.length),
    [images.length]
  );
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + images.length) % images.length),
    [images.length]
  );

  // fire analytics whenever a frame is viewed
  useEffect(() => {
    if (current) track("photo_viewed", { id: current.id, title: current.title });
  }, [current]);

  // keyboard nav + focus trap
  useEffect(() => {
    const prevFocus = document.activeElement;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Tab") trapFocus(e, dialogRef.current);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prevFocus?.focus?.();
    };
  }, [next, prev, onClose]);

  // touch swipe
  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const delta = e.changedTouches[0].clientX - touchX.current;
    if (delta > 50) prev();
    else if (delta < -50) next();
    touchX.current = null;
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Image viewer: ${current?.title}`}
      ref={dialogRef}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button
        ref={closeRef}
        className={styles.close}
        onClick={onClose}
        aria-label="Close viewer"
      >
        ✕
      </button>

      <button
        className={`${styles.nav} ${styles.navLeft}`}
        onClick={prev}
        aria-label="Previous image"
      >
        ‹
      </button>

      <figure className={styles.stage}>
        <img
          className={styles.img}
          src={current?.full || current?.src}
          alt={current?.alt}
          key={current?.id}
        />
      </figure>

      <button
        className={`${styles.nav} ${styles.navRight}`}
        onClick={next}
        aria-label="Next image"
      >
        ›
      </button>

      {/* bottom bar */}
      <div className={styles.bar}>
        <span className={styles.counter}>
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
        <span className={styles.tag}>
          <span className={styles.dot} aria-hidden="true" />
          {current?.category}
        </span>
      </div>
    </div>
  );
}

/* keep Tab focus inside the dialog */
function trapFocus(e, container) {
  if (!container) return;
  const focusables = container.querySelectorAll(
    'button, [href], input, [tabindex]:not([tabindex="-1"])'
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
