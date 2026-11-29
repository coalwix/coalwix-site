import type { MetadataRoute } from "next"
import { at } from "@/lib/base"
import { SITE } from "@/lib/site"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    lang: "en",
    id: "/",
    start_url: at("/"),
    display: "standalone",
    background_color: "#120c21",
    theme_color: "#120c21",
    icons: [
      { src: at("/icons/192.png"), sizes: "192x192", type: "image/png" },
      { src: at("/icons/512.png"), sizes: "512x512", type: "image/png" },
      { src: at("/icons/maskable.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
