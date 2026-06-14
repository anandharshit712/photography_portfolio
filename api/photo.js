/* GET /api/photo?f=<filename>&size=thumb|full
   Streams image bytes from the shared OneDrive folder using the
   cached anonymous cookie. The visitor's browser has no cookie, so
   this proxy is what makes "private-ish" share images load. */

import { fetchFile } from "./_sp.js";

export default async function handler(req, res) {
  const url = new URL(req.url, "http://local");
  const f = url.searchParams.get("f") || "";
  const sizeParam = url.searchParams.get("size");
  const size = sizeParam === "full" ? "full" : sizeParam === "orig" ? "orig" : "thumb";

  // sanitize: filename only, no path traversal
  if (!f || f.includes("/") || f.includes("\\") || f.includes("..")) {
    res.statusCode = 400;
    res.end("bad filename");
    return;
  }

  try {
    const upstream = await fetchFile(f, size);
    if (!upstream.ok) {
      res.statusCode = upstream.status;
      res.end(`upstream ${upstream.status}`);
      return;
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.statusCode = 200;
    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") || "image/jpeg"
    );
    res.setHeader("Content-Length", buf.length);
    // images are immutable per filename -> cache hard at the CDN
    res.setHeader(
      "Cache-Control",
      "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400"
    );
    res.end(buf);
  } catch (err) {
    console.warn("[api/photo]", f, err.message);
    res.statusCode = 502;
    res.end("proxy error");
  }
}
