import { HERO_IMAGE } from "../../config/images.js";
import { profile } from "../../config/theme.js";
import styles from "./About.module.css";

/**
 * <About /> — two-column on desktop (portrait left, copy right),
 * stacked on mobile (portrait first).
 */
export default function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.grid}>
        <figure className={styles.portraitWrap}>
          <img
            className={styles.portrait}
            src={HERO_IMAGE.src}
            alt="Portrait of the photographer"
            loading="lazy"
            decoding="async"
          />
        </figure>

        <div className={styles.copy}>
          <span className={styles.divider} aria-hidden="true" />
          <h2 id="about-heading" className={styles.heading}>
            behind the <em>lens</em>
          </h2>
          <p className={styles.body}>
            I shoot what most people walk past. Street light, shadow geometry,
            faces mid-thought. Based in {profile.city} — available everywhere.
          </p>

          <a
            className={styles.social}
            href={profile.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <InstaIcon />
            <span>{profile.handle}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function InstaIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
