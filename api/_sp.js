/* ============================================================
   SharePoint / OneDrive anonymous-share access helper.
   ------------------------------------------------------------
   An "anyone with the link" folder share hands out an anonymous
   FedAuth cookie when you GET the share URL. That cookie is
   enough to (a) list the folder via SharePoint REST and
   (b) download files / thumbnails. No Azure app, no secret.

   This module fetches + caches that session, lists images, and
   builds preview/download URLs. Used by api/photos.js and
   api/photo.js. Runs in a Node serverless runtime (global fetch).
   ============================================================ */

const SHARE_URL =
  process.env.SHARE_URL ||
  "https://venomous0-my.sharepoint.com/:f:/g/personal/adyy_venomous0_onmicrosoft_com/IgBdLL6GndJAQZjwO5uE7JI2ARezwVcbtPyx0gHzLygp7OA?e=3SXCO7";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

const SESSION_TTL = 20 * 60 * 1000; // 20 min
const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif|heic)$/i;

let session = null; // { cookie, base, site, folder, ts }

/** Fetch (and cache) an anonymous session: cookie + resolved folder path. */
export async function getSession(force = false) {
  if (!force && session && Date.now() - session.ts < SESSION_TTL) {
    return session;
  }

  const res = await fetch(SHARE_URL, {
    redirect: "manual",
    headers: { "User-Agent": UA },
  });

  // collect Set-Cookie -> "name=value; name=value"
  const raw = res.headers.getSetCookie
    ? res.headers.getSetCookie()
    : res.headers.get("set-cookie")
    ? [res.headers.get("set-cookie")]
    : [];
  const cookie = raw.map((c) => c.split(";")[0]).join("; ");

  if (!cookie) {
    throw new Error("No anonymous cookie issued — share link may be private or expired.");
  }

  // The 302 Location carries ?id=<folder server-relative path>
  const loc = res.headers.get("location") || "";
  const idMatch = /[?&]id=([^&]+)/.exec(loc);
  if (!idMatch) {
    throw new Error("Could not resolve folder path from share redirect.");
  }
  const folder = decodeURIComponent(idMatch[1]); // /personal/<user>/Documents/<folder>

  const base = new URL(SHARE_URL).origin; // https://tenant-my.sharepoint.com
  // site = /personal/<user>
  const site = base + "/" + folder.split("/").slice(1, 3).join("/");

  session = { cookie, base, site, folder, ts: Date.now() };
  return session;
}

/** Encode a server path the way SharePoint REST/handlers expect (spaces only). */
function restPath(p) {
  return p.replace(/'/g, "''").replace(/ /g, "%20");
}

/** List image files in the shared folder -> [{ name, size, modified }]. */
export async function listImages() {
  const s = await getSession();
  const url =
    `${s.site}/_api/web/GetFolderByServerRelativeUrl('${restPath(s.folder)}')` +
    `/Files?$select=Name,Length,TimeLastModified&$top=500`;

  let r = await fetch(url, {
    headers: { Cookie: s.cookie, Accept: "application/json;odata=nometadata", "User-Agent": UA },
  });
  if (r.status === 401 || r.status === 403) {
    const s2 = await getSession(true);
    r = await fetch(url, {
      headers: { Cookie: s2.cookie, Accept: "application/json;odata=nometadata", "User-Agent": UA },
    });
  }
  if (!r.ok) throw new Error(`List failed: ${r.status}`);

  const data = await r.json();
  return (data.value || [])
    .filter((f) => IMAGE_RE.test(f.Name))
    .map((f) => ({
      name: f.Name,
      size: Number(f.Length) || 0,
      modified: f.TimeLastModified,
    }))
    .sort((a, b) => (a.modified < b.modified ? 1 : -1)); // newest first
}

/* getpreview.ashx ignores width/height on personal sites but honours the
   `resolution` enum: 3 ≈ 1024px (grid), 5 ≈ 2560px (lightbox). */
const RES = { thumb: 3, full: 5 };

/** Build the upstream URL for a file: resized preview, or true original. */
export async function fileUrl(name, size = "thumb") {
  const s = await getSession();
  const abs = `${s.base}${s.folder}/${name}`;
  if (size === "orig") {
    // true original bytes (can be 30 MB+) — only if explicitly requested
    return `${s.site}/_layouts/15/download.aspx?SourceUrl=${encodeURIComponent(abs)}`;
  }
  const resolution = RES[size] ?? RES.thumb;
  return `${s.site}/_layouts/15/getpreview.ashx?path=${encodeURIComponent(abs)}&resolution=${resolution}`;
}

/** Fetch upstream bytes for a file, retrying once with a fresh cookie on 401/403. */
export async function fetchFile(name, size) {
  let url = await fileUrl(name, size);
  let s = await getSession();
  let r = await fetch(url, { headers: { Cookie: s.cookie, "User-Agent": UA } });
  if (r.status === 401 || r.status === 403) {
    await getSession(true);
    url = await fileUrl(name, size);
    s = await getSession();
    r = await fetch(url, { headers: { Cookie: s.cookie, "User-Agent": UA } });
  }
  return r;
}

/* ---- Caption parsing -------------------------------------------------
   Filename convention (after you rename in OneDrive):
     wet-neon__mg-road__urban.jpg
       -> title "Wet Neon"  location "Mg Road"  category "urban"
     sodium-hour.jpg
       -> title "Sodium Hour"
   Camera defaults (IMG_2418.jpg, 20260508_114155.jpg) have no words,
   so we fall back to a parsed date, else "Untitled".
--------------------------------------------------------------------- */
const CAMERA_RE = /^(img|dsc|pxl|dscf|gopr)[-_]?\d+$/i;
const STAMP_RE = /^(\d{4})(\d{2})(\d{2})[-_](\d{2})(\d{2})(\d{2})$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function titleCase(s) {
  return s
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function caption(name) {
  const stem = name.replace(IMAGE_RE, "");

  // descriptive name with "__" segments
  if (stem.includes("__")) {
    const [t, loc = "", cat = ""] = stem.split("__");
    return { title: titleCase(t), location: titleCase(loc), category: cat.toLowerCase() };
  }

  // camera timestamp -> date title
  const stamp = STAMP_RE.exec(stem);
  if (stamp) {
    const [, y, m, d] = stamp;
    return { title: `${d} ${MONTHS[+m - 1]} ${y}`, location: "", category: "" };
  }

  // generic camera default -> Untitled
  if (CAMERA_RE.test(stem)) {
    return { title: "Untitled", location: "", category: "" };
  }

  // otherwise treat the whole stem as a descriptive title
  return { title: titleCase(stem), location: "", category: "" };
}
