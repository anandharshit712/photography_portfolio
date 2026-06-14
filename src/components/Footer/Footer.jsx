import { profile } from "../../config/theme.js";
import styles from "./Footer.module.css";

/**
 * <Footer /> — single static line: copyright + handle + dynamic year.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <p className={styles.line}>
        © {year} ·{" "}
        <a
          className={styles.link}
          href={profile.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          {profile.handle}
        </a>{" "}
        · all frames reserved
      </p>
    </footer>
  );
}
