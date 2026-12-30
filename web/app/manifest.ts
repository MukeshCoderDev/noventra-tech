import type { MetadataRoute } from "next";
import { company } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: company.name,
    short_name: company.shortName,
    description: company.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f3f1ec",
    theme_color: "#7a2e2e",
    icons: [
      // Raster sizes for install prompts and home screens (rendered from app/icon.svg);
      // the SVG stays for browsers that prefer it. Not declared "maskable": the mark
      // reaches the corners and would be clipped by circular/rounded icon masks.
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
