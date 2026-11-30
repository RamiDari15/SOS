import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero, Shell } from "../Interior";
import { Blocks } from "../Blocks";
import extra from "../../content/extra-pages.json";
import { arr, plain, str } from "../lib/content";

// Brand-new pages the owner makes in /admin -> "New pages" (content/extra-pages.json).
// Each one lives at organize4syria.com/<page address>. Built-in pages (about, donate, …) always win.
type ExtraPage = { slug?: unknown; title?: unknown; kicker?: unknown; intro?: unknown; tone?: unknown; seoTitle?: unknown; seoDescription?: unknown; sections?: unknown };
const slugOf = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const pages = arr<ExtraPage>((extra as { pages?: unknown }).pages)
  .map(p => ({ ...p, slug: slugOf(str(p.slug) || plain(p.title)) }))
  .filter(p => p.slug && str(p.title));
const find = (slug: string) => pages.find(p => p.slug === slug);

export function generateStaticParams() {
  return pages.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = find((await params).slug);
  if (!page) return {};
  return { title: str(page.seoTitle) || `${plain(page.title)} | Students Organize For Syria`, description: str(page.seoDescription) || str(page.intro) || undefined };
}

export default async function ExtraPageView({ params }: { params: Promise<{ slug: string }> }) {
  const page = find((await params).slug);
  if (!page) notFound();
  const tone = ["paper", "green", "red"].includes(str(page.tone)) ? (str(page.tone) as "paper" | "green" | "red") : "paper";
  return <Shell active={`/${page.slug}`}>
    <PageHero index="SOS" kicker={str(page.kicker)} tone={tone} title={str(page.title)} intro={str(page.intro)}/>
    <Blocks blocks={page.sections}/>
  </Shell>;
}
