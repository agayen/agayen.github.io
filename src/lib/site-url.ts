import site from "@/content/site.json";

// Public URL of the deployed site, without a trailing slash.
// The GitHub Actions workflow sets SITE_URL; local builds use the url in site.json.
export const SITE_URL = (process.env.SITE_URL || site.meta.url).replace(/\/$/, "");
