import { profile } from "../../config/theme.js";
import styles from "./Contact.module.css";

/**
 * <Contact /> — frictionless. Email rendered in large display type;
 * animated underline on hover. mailto with pre-filled subject.
 */
export default function Contact() {
  const subject = encodeURIComponent(`Portfolio Inquiry — ${profile.handle}`);
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-heading">
      <p className={styles.kicker}>// let's make something dark</p>
      <h2 id="contact-heading" className={styles.heading}>
        <a className={styles.mail} href={`mailto:${profile.email}?subject=${subject}`}>
          {profile.email}
        </a>
      </h2>
    </section>
  );
}
