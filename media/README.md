# media

Large files served from GitHub Pages (`https://coalwix.github.io/coalwix-site/media/`), not Vercel.
Published by `.github/workflows/media-pages.yml` on every push to `main` that changes this folder.

- `pack-clips/`: the CoaLwiX Pack collection clips (H.264, 720p, no audio, fast start) and a `.webp`
  poster for each, taken 1.2 s in.
- `logo/coalwix-title.webm`: the animated title, cropped to the lettering and re-encoded (VP9 with
  transparency) from `coalwix-logo-v3.2_animated_title_transp_1024x1024.webm`.

A replaced file needs a new name: browsers and the CDN cache these for a long time.
