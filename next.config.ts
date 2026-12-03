import type { NextConfig } from "next";

// The GitHub Actions workflow sets BASE_PATH (e.g. "/repo" for a project page; empty for <user>.github.io).
const nextConfig: NextConfig = {
  // Build a fully static site into ./out for GitHub Pages.
  output: "export",
  basePath: process.env.BASE_PATH || "",
  images: { unoptimized: true },
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
