/* GET /api/photos
   Returns the live gallery manifest from the shared OneDrive folder.
   [{ id, name, title, location, category, alt, thumb, full }]
   thumb/full point back at our own /api/photo proxy (browser never
   touches sharepoint.com directly). */

import { listImages, caption } from "./_sp.js";

export default async function handler(req, res) {
  try {
    const files = await listImages();

    const photos = files.map((f) => {
      const cap = caption(f.name);
      const q = encodeURIComponent(f.name);
      return {
        id: f.name,
        name: f.name,
        title: cap.title,
        location: cap.location,
        category: cap.category,
        alt: [cap.title, cap.location].filter(Boolean).join(", ") || "Photograph",
        thumb: `/api/photo?f=${q}&size=thumb`,
        full: `/api/photo?f=${q}&size=full`,
      };
    });

    res.setHeader("Content-Type", "application/json");
    // CDN: cache the manifest briefly so new uploads still appear quickly
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=120, stale-while-revalidate=600");
    res.statusCode = 200;
    res.end(JSON.stringify({ count: photos.length, photos }));
  } catch (err) {
    console.warn("[api/photos]", err.message);
    res.statusCode = 502;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: err.message, photos: [] }));
  }
}
