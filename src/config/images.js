/* ============================================================
   IMAGE SOURCES
   ------------------------------------------------------------
   PRIMARY: OneDrive direct-download URLs. Swap the placeholders
   below for real shareable direct links before going live.

   To turn a OneDrive share link into a direct-download URL:
     1. Get the share link (…1drv.ms/… or …sharepoint.com/…)
     2. Append "&download=1" (sharepoint) or use the
        "/download.aspx?..." form. Test that it returns the raw
        image bytes (not an HTML viewer page).

   If a URL returns 401/403 or fails to load, the Gallery keeps
   the shimmer skeleton and logs a console.warn with the URL,
   then falls back to FALLBACK_IMAGES (Unsplash) when fewer than
   MIN_IMAGES resolve.
   ============================================================ */

export const MIN_IMAGES = 9;

/* Optional auth token for protected OneDrive/SharePoint links.
   Leave null for public links. */
export const config = {
  oneDriveToken: null, // e.g. "Bearer eyJ0..."  — injected as Authorization header if set
};

/* ---- PRIMARY: replace ONEDRIVE_DIRECT_URL_n with real links ---- */
export const IMAGE_SOURCES = [
  { id: 1, src: "ONEDRIVE_DIRECT_URL_1", alt: "Lone figure under a sodium streetlight, Bengaluru", title: "Sodium Hour", location: "Shivajinagar", category: "street" },
  { id: 2, src: "ONEDRIVE_DIRECT_URL_2", alt: "Rain-slick alley reflecting neon signage", title: "Wet Neon", location: "MG Road", category: "urban" },
  { id: 3, src: "ONEDRIVE_DIRECT_URL_3", alt: "Portrait of a man mid-thought in low light", title: "Mid-Thought", location: "Studio", category: "portrait" },
  { id: 4, src: "ONEDRIVE_DIRECT_URL_4", alt: "Shadow geometry across a concrete underpass", title: "Concrete Lines", location: "Hosur Road", category: "urban" },
  { id: 5, src: "ONEDRIVE_DIRECT_URL_5", alt: "Silhouette against fogged window at dawn", title: "Dawn Fog", location: "Cubbon Park", category: "nature" },
  { id: 6, src: "ONEDRIVE_DIRECT_URL_6", alt: "Vendor's hands lit by a single bulb", title: "One Bulb", location: "KR Market", category: "street" },
  { id: 7, src: "ONEDRIVE_DIRECT_URL_7", alt: "Empty night bus stop, hard shadows", title: "Last Stop", location: "Majestic", category: "street" },
  { id: 8, src: "ONEDRIVE_DIRECT_URL_8", alt: "Close portrait, half face in shadow", title: "Half Light", location: "Studio", category: "portrait" },
  { id: 9, src: "ONEDRIVE_DIRECT_URL_9", alt: "Rooftop skyline under heavy clouds", title: "Heavy Sky", location: "Indiranagar", category: "urban" },
  { id: 10, src: "ONEDRIVE_DIRECT_URL_10", alt: "Train window blur at dusk", title: "Dusk Transit", location: "Cantonment", category: "urban" },
  { id: 11, src: "ONEDRIVE_DIRECT_URL_11", alt: "Wet leaves catching a streetlamp", title: "After Rain", location: "Lalbagh", category: "nature" },
  { id: 12, src: "ONEDRIVE_DIRECT_URL_12", alt: "Stranger lighting a cigarette in the dark", title: "Spark", location: "Brigade Road", category: "street" },
];

/* ---- FALLBACK: royalty-free dark/cinematic frames (Unsplash CDN) ----
   NOTE: source.unsplash.com/collection/... is deprecated, so we pin
   stable images.unsplash.com photo IDs that actually resolve. */
const u = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const FALLBACK_IMAGES = [
  { id: "f1", src: u("photo-1449824913935-59a10b8d2000"), alt: "City street at night with light trails", title: "Light Trails", location: "—", category: "urban" },
  { id: "f2", src: u("photo-1502899576159-f224dc2349fa"), alt: "Person silhouetted in a dim corridor", title: "Corridor", location: "—", category: "street" },
  { id: "f3", src: u("photo-1492691527719-9d1e07e534b4"), alt: "Neon-lit rainy street", title: "Neon Rain", location: "—", category: "urban" },
  { id: "f4", src: u("photo-1444723121867-7a241cacace9"), alt: "Foggy skyline at blue hour", title: "Blue Hour", location: "—", category: "urban" },
  { id: "f5", src: u("photo-1490730141103-6cac27aaab94"), alt: "Moody nature landscape at dusk", title: "Dusk Land", location: "—", category: "nature" },
  { id: "f6", src: u("photo-1493514789931-586cb221d7a7"), alt: "Dark alley with single light source", title: "Single Source", location: "—", category: "street" },
  { id: "f7", src: u("photo-1470115636492-6d2b56f9146d"), alt: "Low-key portrait in shadow", title: "Low Key", location: "—", category: "portrait" },
  { id: "f8", src: u("photo-1517457373958-b7bdd4587205"), alt: "Empty night road under streetlights", title: "Night Road", location: "—", category: "street" },
  { id: "f9", src: u("photo-1480714378408-67cf0d13bc1b"), alt: "City lights from above at night", title: "From Above", location: "—", category: "urban" },
];

/* The hero uses the strongest single frame. Swap to a real OneDrive
   URL when available; defaults to the preloaded Unsplash hero. */
export const HERO_IMAGE = {
  src: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1600&q=80",
  alt: "Bengaluru street at night, lone figure under sodium light",
};
