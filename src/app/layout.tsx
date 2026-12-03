import type { Metadata, Viewport } from "next";
import site from "@/content/site.json";
import { SITE_URL } from "@/lib/site-url";
import { SiteFrame } from "@/components/site-frame";
import "./globals.css";

const NAME = "Abhijit Gayen";
const TITLE = site.meta.title;
const DESCRIPTION = site.meta.description;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${NAME}` },
  description: DESCRIPTION,
  applicationName: NAME,
  authors: [{ name: NAME, url: SITE_URL }],
  creator: NAME,
  keywords: [
    "Abhijit Gayen",
    "Abhijit Gayen engineer",
    "platform engineer",
    "backend engineer",
    "GPU infrastructure",
    "multi-node inference",
    "InfiniBand",
    "NVLink fabric manager",
    "Kubernetes KubeVirt",
    "blockchain indexers",
    "Tether",
  ],
  alternates: { canonical: "/", types: { "application/rss+xml": `${SITE_URL}/feed.xml` } },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1 } },
  openGraph: {
    type: "profile",
    url: SITE_URL,
    siteName: NAME,
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    firstName: "Abhijit",
    lastName: "Gayen",
    username: "agayen",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: "#05070a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {/* One frame for every page, so the header and backdrop never remount when navigating. */}
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
