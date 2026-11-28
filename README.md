# video-thumbnail-urls

Tiny, dependency-free JavaScript helper that turns a **YouTube, YouTube Shorts or Vimeo link into thumbnail image URLs**, with every size YouTube stores (from `default` 120×90 up to `maxresdefault` 1280×720).

Works in the browser and in Node.js 18+. No API key needed.

> Just want the image? Use the free online version: **[Thumbnail Downloader](https://anyvideodownloaders.com/)** — paste a link, see every size that really exists, download as JPG.

## Install

Copy [`thumbnails.js`](thumbnails.js) into your project (it's ~80 lines), or:

```bash
npm install github:startmyseobusiness-gif/video-thumbnail-urls
```

## Usage

```js
import { getYouTubeId, youtubeThumbnails, bestYouTubeThumbnail, vimeoThumbnail } from './thumbnails.js';

getYouTubeId('https://youtu.be/dQw4w9WgXcQ');               // 'dQw4w9WgXcQ'
getYouTubeId('https://www.youtube.com/shorts/aqz-KE-bpKQ'); // 'aqz-KE-bpKQ'

youtubeThumbnails('dQw4w9WgXcQ');
// [
//   { name: 'maxresdefault', width: 1280, height: 720, url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg' },
//   { name: 'sddefault',     width: 640,  height: 480, url: '…/sddefault.jpg' },
//   { name: 'hqdefault',     width: 480,  height: 360, url: '…/hqdefault.jpg' },
//   { name: 'mqdefault',     width: 320,  height: 180, url: '…/mqdefault.jpg' },
//   { name: 'default',       width: 120,  height: 90,  url: '…/default.jpg' }
// ]

// Largest size that actually exists (skips YouTube's grey placeholder):
await bestYouTubeThumbnail('dQw4w9WgXcQ');

// Vimeo (uses Vimeo's public oEmbed endpoint):
await vimeoThumbnail('https://vimeo.com/76979871', 1280);
```

## YouTube thumbnail sizes

| Name | Size | Always exists? |
|---|---|---|
| `maxresdefault` | 1280 × 720 | No — only for HD uploads |
| `sddefault` | 640 × 480 | Usually |
| `hqdefault` | 480 × 360 | Yes |
| `mqdefault` | 320 × 180 | Yes |
| `default` | 120 × 90 | Yes |

When a size doesn't exist, YouTube still serves a small grey 120 × 90 placeholder image at that URL. `bestYouTubeThumbnail()` checks the real image so you never end up with the placeholder.

For upload sizes, ratios and file limits on every platform, see the free **[video thumbnail size cheat sheet](https://anyvideodownloaders.com/video-thumbnail-size-cheat-sheet/)**.

## Notes

- Only use thumbnails you own or have permission to use.
- YouTube can change its image URLs at any time; this helper uses the `i.ytimg.com` paths current in 2026.

## License

MIT © Thumbnail Downloader — [anyvideodownloaders.com](https://anyvideodownloaders.com/)
