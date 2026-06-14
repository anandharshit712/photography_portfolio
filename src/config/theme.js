/* ============================================================
   THEME CONSTANTS (JS mirror of CSS custom properties)
   Used by react-spring / JS where CSS vars aren't convenient.
   ============================================================ */

export const colors = {
  bg: "#0a0a0a",
  surface: "#111111",
  surface2: "#1a1a1a",
  accent: "#c8ff00",
  accentDim: "#8aad00",
  textPrimary: "#f0ede8",
  textMuted: "#6b6b6b",
  glow: "rgba(200,255,0,0.18)",
};

/* Parallax tuning for the Hero 3D drift */
export const parallax = {
  maxOffset: 20, // px translate on each axis
  depthScale: 1.08, // hero image is slightly oversized so edges never show
  spring: { mass: 1, tension: 120, friction: 26 }, // react-spring config
};

export const motion = {
  fast: 200, // ms — CTA / hover
  base: 400,
  slow: 700, // ms — image fade-in
};

export const profile = {
  handle: "@your_average_camera_wala",
  instagram: "https://instagram.com/your_average_camera_wala",
  email: "hello@averagecamerawala.com",
  city: "Bengaluru",
};
