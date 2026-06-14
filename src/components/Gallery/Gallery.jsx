import { useEffect, useState } from "react";
import { FALLBACK_IMAGES } from "../../config/images.js";
import { useInView } from "../../utils/lazyLoad.js";
import styles from "./Gallery.module.css";

/**
 * <Gallery /> — fetches the live manifest from /api/photos (backed by the
 * shared OneDrive folder). New uploads appear on next load. CSS-columns
 * masonry, IntersectionObserver lazy load, shimmer skeletons, hover caption.
 * Falls back to a curated Unsplash set if the API is unreachable.
 */
export default function Gallery({ onOpen }) {
  const [images, setImages] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | live | fallback

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/photos");
        if (!r.ok) throw new Error(`photos ${r.status}`);
        const data = await r.json();
        if (cancelled) return;
        if (data.photos?.length) {
          setImages(data.photos);
          setStatus("live");
          return;
        }
        throw new Error("empty manifest");
      } catch (err) {
        if (cancelled) return;
        console.warn("[Gallery] live fetch failed, using fallback:", err.message);
        // normalize fallback shape to match API items
        setImages(
          FALLBACK_IMAGES.map((f) => ({ ...f, thumb: f.src, full: f.src }))
        );
        setStatus("fallback");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loading = status === "loading";

  return (
    <section id="work" className={styles.section} aria-labelledby="work-heading">
      <div className={styles.head}>
        <span className={styles.divider} aria-hidden="true" />
        <h2 id="work-heading" className={styles.heading}>
          selected <em>work</em>
        </h2>
        <p className={styles.count}>
          {loading ? "loading" : `${String(images.length).padStart(2, "0")} frames`}
          {status === "fallback" && " · offline set"}
        </p>
      </div>

      <div className={styles.masonry}>
        {loading
          ? Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className={styles.skeletonCard} aria-hidden="true" />
            ))
          : images.map((img, i) => (
              <GalleryCard
                key={img.id}
                img={img}
                index={i}
                total={images.length}
                onOpen={() => onOpen?.(images, i)}
              />
            ))}
      </div>

      <p className={styles.srOnly} role="status">
        {loading ? "Loading gallery…" : `${images.length} photographs loaded`}
      </p>
    </section>
  );
}

function GalleryCard({ img, index, total, onOpen }) {
  const [ref, inView] = useInView();
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      ref={ref}
      className={styles.card}
      onClick={onOpen}
      aria-label={`Open ${img.title} — image ${index + 1} of ${total}`}
    >
      <span
        className={`${styles.shimmer} ${loaded ? styles.shimmerGone : ""}`}
        aria-hidden="true"
      />

      {inView && (
        <img
          className={`${styles.img} ${loaded ? styles.imgLoaded : ""}`}
          src={img.thumb}
          alt={img.alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
        />
      )}

      <span className={styles.caption} aria-hidden="true">
        <span className={styles.capTitle}>{img.title}</span>
        {(img.location || img.category) && (
          <span className={styles.capLoc}>
            {[img.location, img.category].filter(Boolean).join(" · ")}
          </span>
        )}
      </span>
    </button>
  );
}
