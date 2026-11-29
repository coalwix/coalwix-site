# coalwix-site

The CoaLwiX website: a free GTA modding community (Discord hub, Stand-Reborn, the CoaLwiX Pack and
GTA VI PC port news).

| Folder | What it is |
| --- | --- |
| `site/` | The main site. Astro, fully static. Holds the project version. |
| `port/` | The GTA VI PC port page, a Next.js app served at `/gta-vi-pc-port-news/` (coming soon). |
| `shared/` | Brand styles (colors, type, textures, drip edges) used by both apps. |
| `media/` | Videos and posters, published to GitHub Pages so they don't use Vercel bandwidth. |

## Run the main site

    cd site
    pnpm install
    pnpm dev

Needs Node 22+ and pnpm. `pnpm build` writes the static site to `site/dist/`.

## Credits

Some interface pieces are adapted from [Uiverse](https://uiverse.io) elements under the MIT license;
each one names its author in the component that uses it.
