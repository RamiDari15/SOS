import type { Metadata } from "next";
import { headers } from "next/headers";
import { Archivo, Archivo_Black } from "next/font/google";
import site from "../content/site.json";
import { str } from "./lib/content";
import "./globals.css";
import "./styles/chapters.css";
import "./styles/forms.css";
import "./styles/content.css";
import "./styles/toolkit.css";
import "./styles/fit.css";
import "./styles/scroll.css";

const archivo = Archivo({ variable: "--font-body", subsets: ["latin"] });
const archivoBlack = Archivo_Black({ variable: "--font-display", weight: "400", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  // Default page title, search description and share picture: /admin -> "Header, menu & footer".
  const shareImage = str(site.shareImage) || "/og.png";
  const image = /^https?:\/\//.test(shareImage) ? shareImage : `${protocol}://${host}${shareImage.startsWith("/") ? "" : "/"}${shareImage}`;
  const title = str(site.seoTitle) || "Students Organize For Syria | Shape the Future";
  const description = str(site.seoDescription);
  return {
    title,
    description,
    icons: { icon: [{ url: "/favicon-16.png", sizes: "16x16", type: "image/png" }, { url: "/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/favicon-48.png", sizes: "48x48", type: "image/png" }], apple: "/apple-touch-icon.png" },
    openGraph: { title, description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: str(site.shareImageAlt) }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${archivo.variable} ${archivoBlack.variable}`}>{children}</body></html>;
}
