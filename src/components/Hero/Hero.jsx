import { useEffect, useRef, useState } from "react";
import { useSpring, animated } from "@react-spring/web";
import { HERO_IMAGE } from "../../config/images.js";
import { parallax, profile } from "../../config/theme.js";
import styles from "./Hero.module.css";

/**
 * <Hero /> — full-viewport cinematic frame with 3D z-axis parallax.
 * Mouse-tracking on desktop, gyroscope (DeviceOrientationEvent) on mobile.
 * Photographer handle stenciled in display italic, second line offset -20px.
 */
export default function Hero() {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const sectionRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  // react-spring drift layer
  const [{ x, y }, api] = useSpring(() => ({
    x: 0,
    y: 0,
    config: parallax.spring,
  }));

  // ---- Desktop: mouse drift ----
  useEffect(() => {
    if (reduce) return;
    const onMove = (e) => {
      const px = e.clientX / window.innerWidth - 0.5; // -0.5..0.5
      const py = e.clientY / window.innerHeight - 0.5;
      api.start({
        x: -px * parallax.maxOffset * 2,
        y: -py * parallax.maxOffset * 2,
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [api, reduce]);

  // ---- Mobile: gyroscope drift ----
  useEffect(() => {
    if (reduce) return;
    const onTilt = (e) => {
      const gamma = (e.gamma || 0) / 45; // left/right (-1..1)
      const beta = ((e.beta || 0) - 45) / 45; // front/back
      api.start({
        x: clamp(-gamma, -1, 1) * parallax.maxOffset,
        y: clamp(-beta, -1, 1) * parallax.maxOffset,
      });
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [api, reduce]);

  // ---- Fade the scroll hint after first scroll ----
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 24) {
        setScrolled(true);
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goToWork = () => {
    document
      .getElementById("work")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <header ref={sectionRef} className={styles.hero}>
      {/* Parallax image layer (oversized so edges never reveal) */}
      <animated.div
        className={styles.bgLayer}
        style={{
          transform: x.to(
            (xv) => `translate3d(${xv}px, ${y.get()}px, 0) scale(${parallax.depthScale})`
          ),
        }}
      >
        <img className={styles.bgImg} src={HERO_IMAGE.src} alt={HERO_IMAGE.alt} fetchpriority="high" />
      </animated.div>

      {/* Gradient overlay for legibility */}
      <div className={styles.scrim} aria-hidden="true" />

      {/* Text layer */}
      <div className={styles.content}>
        <p className={styles.kicker}>// street. shadow. still.</p>

        <h1 className={styles.name}>
          <span className={styles.nameLine}>your_average</span>
          <span className={`${styles.nameLine} ${styles.nameLineOffset}`}>
            _camera_wala
          </span>
        </h1>

        <button className={styles.cta} onClick={goToWork}>
          view work <span aria-hidden="true">↓</span>
        </button>
      </div>

      {/* Scroll hint */}
      <div
        className={`${styles.scrollHint} ${scrolled ? styles.scrollHintGone : ""}`}
        aria-hidden="true"
      >
        <span className={styles.scrollLine} />
        <span className={styles.scrollText}>scroll</span>
      </div>
    </header>
  );
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
