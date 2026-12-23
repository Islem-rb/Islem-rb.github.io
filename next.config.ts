import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export: `npm run build` writes the whole site to `out/`,
  // which any static host (GitHub Pages, Vercel, Netlify, Cloudflare Pages) can serve.
  output: "export",
  // /about -> /about/index.html, which static hosts resolve without rewrites.
  trailingSlash: true,
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
  // globalNotFound: app/global-not-found.tsx serves 404s across both root layouts.
  // viewTransition: a project picture grows into its page.
  experimental: { globalNotFound: true, viewTransition: true },
};

export default nextConfig;
