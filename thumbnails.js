/**
 * video-thumbnail-urls — get thumbnail image URLs from YouTube, Shorts and Vimeo links.
 * No dependencies. Browser + Node.js 18+.
 * Online tool: https://anyvideodownloaders.com/
 * MIT License.
 */

const YT_SIZES = [
  { name: 'maxresdefault', width: 1280, height: 720 },
  { name: 'sddefault', width: 640, height: 480 },
  { name: 'hqdefault', width: 480, height: 360 },
  { name: 'mqdefault', width: 320, height: 180 },
  { name: 'default', width: 120, height: 90 },
];

/** Returns the 11-character YouTube video ID from any common link format, or null. */
export function getYouTubeId(input) {
  const s = String(input || '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})/i
  );
  return m ? m[1] : null;
}

/** All YouTube thumbnail sizes for a video ID or link, largest first. */
export function youtubeThumbnails(idOrUrl, { webp = false } = {}) {
  const id = getYouTubeId(idOrUrl);
  if (!id) throw new Error('Not a YouTube link or video ID');
  const base = webp ? `https://i.ytimg.com/vi_webp/${id}/` : `https://i.ytimg.com/vi/${id}/`;
  const ext = webp ? '.webp' : '.jpg';
  return YT_SIZES.map((s) => ({ ...s, url: base + s.name + ext }));
}

/** Reads the pixel size of an image URL (browser: Image, Node: JPEG header). */
async function imageSize(url) {
  if (typeof Image !== 'undefined') {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }
  const res = await fetch(url);
  if (!res.ok) return null;
  const buf = new Uint8Array(await res.arrayBuffer());
  for (let i = 2; i < buf.length - 9; ) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = (buf[i + 2] << 8) | buf[i + 3];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: (buf[i + 5] << 8) | buf[i + 6], width: (buf[i + 7] << 8) | buf[i + 8] };
    }
    i += 2 + len;
  }
  return null;
}

/** Largest YouTube thumbnail that really exists (skips the 120×90 grey placeholder). */
export async function bestYouTubeThumbnail(idOrUrl) {
  for (const t of youtubeThumbnails(idOrUrl)) {
    const size = await imageSize(t.url);
    if (size && (t.name === 'default' || size.width > 120)) return t;
  }
  return null;
}

/** Vimeo thumbnail URL via Vimeo's public oEmbed endpoint. Width is the size you want (e.g. 1280). */
export async function vimeoThumbnail(url, width = 1280) {
  const res = await fetch(
    `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}&width=${width}`
  );
  if (!res.ok) throw new Error('Vimeo video not found or private');
  const data = await res.json();
  return { url: data.thumbnail_url, width: data.thumbnail_width, height: data.thumbnail_height, title: data.title };
}
