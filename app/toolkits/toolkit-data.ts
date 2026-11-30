// =============================================================================
// SOS TOOLKIT CONTENT
// The words on /toolkits come from content/pages/toolkits.json (edited in /admin).
// The printable templates come from content/toolkit-templates.json (also edited in /admin).
// The downloadable copies live in public/toolkit/docs/<slug>.md. If you change a
// template here, update its .md file too (same headings, same blanks).
// =============================================================================

import { contactEmail, facebookLabel, facebookUrl, instagramHandle, instagramProfileUrl, organizingGuideUrl } from "../site-settings";
import page from "../../content/pages/toolkits.json";
import site from "../../content/site.json";
import templatesFile from "../../content/toolkit-templates.json";
import { arr, fill, isExternal, link, str } from "../lib/content";

export const ORG_NAME = "Students Organize For Syria";
export const LEGAL_NAME = str(site.legalName) || "STUDENTS ORGANIZE FOR SYRIA INC";
export const EIN = str(site.ein) || "81-3410686";
// Email, social links and the organizing-guide link are edited in /admin -> Site settings.
export const CONTACT_EMAIL = contactEmail;
export const GUIDE_URL = organizingGuideUrl;

// The words on /toolkits (steps, naming rules, mission, description, brand kit link) are edited in
// /admin -> Pages -> Toolkits page (content/pages/toolkits.json).
const placeholders = { legalName: LEGAL_NAME, ein: EIN, email: CONTACT_EMAIL, guide: GUIDE_URL };

/** Board-approved mission. Do not edit without board approval. */
export const MISSION = str(page.mission);

export const BOILERPLATE = str(page.description);

export const socials = [
  { label: "Instagram", handle: `@${instagramHandle}`, url: instagramProfileUrl },
  { label: "Facebook", handle: facebookLabel, url: facebookUrl },
] as const;

export const nameRules: { title: string; body: string }[] = arr<{ title?: string; body?: string }>(page.nameRules)
  .filter(r => str(r.title))
  .map(r => ({ title: str(r.title), body: fill(str(r.body), placeholders) }));

export const chapterSteps: { title: string; body: string; link?: { href: string; label: string; external?: boolean } }[] = arr<{ title?: string; body?: string; link?: unknown }>(page.steps)
  .filter(s => str(s.title))
  .map(s => {
    const l = link(s.link);
    const href = l ? fill(l.url, placeholders).trim() : "";
    return { title: str(s.title), body: fill(str(s.body), placeholders), link: l && href && !href.includes("{") ? { href, label: l.label, external: isExternal(href) } : undefined };
  });

// -----------------------------------------------------------------------------
// Printable templates: edited in /admin -> "Toolkit templates" (content/toolkit-templates.json).
// The downloadable .md copy of each one is made from the same words (see templateMarkdown).
// -----------------------------------------------------------------------------

export type TemplateSection =
  | { kind: "fields"; heading: string; note?: string; items: string[] }
  | { kind: "checklist"; heading: string; note?: string; items: string[] }
  | { kind: "table"; heading: string; note?: string; columns: string[]; rows: number }
  | { kind: "prompts"; heading: string; note?: string; items: string[] };

export type Template = { slug: string; title: string; short: string; summary: string; sections: TemplateSection[] };

type RawSection = { kind?: unknown; heading?: unknown; note?: unknown; items?: unknown; columns?: unknown; rows?: unknown };
type RawTemplate = { slug?: unknown; title?: unknown; short?: unknown; summary?: unknown; sections?: unknown };
const strings = (v: unknown) => arr<unknown>(v).map(x => str(x)).filter(Boolean);
const slugOf = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const templates: Template[] = arr<RawTemplate>(templatesFile.templates)
  .filter(t => str(t.title))
  .map(t => {
    const title = str(t.title);
    const sections = arr<RawSection>(t.sections).filter(s => str(s.heading)).map((s): TemplateSection => {
      const heading = str(s.heading);
      const note = str(s.note) || undefined;
      const kind = str(s.kind);
      if (kind === "table") return { kind, heading, note, columns: strings(s.columns).length ? strings(s.columns) : ["Item"], rows: Math.min(Math.max(Number(s.rows) || 5, 1), 30) };
      return { kind: kind === "checklist" || kind === "prompts" ? kind : "fields", heading, note, items: strings(s.items) };
    });
    return { slug: slugOf(str(t.slug) || title), title, short: str(t.short) || title, summary: str(t.summary), sections };
  })
  .filter((t, i, all) => t.slug && all.findIndex(o => o.slug === t.slug) === i);

const BLANK = "________________________________________";

/** The editable Markdown copy offered as a download (for Google Docs, Word or Notion). */
export function templateMarkdown(t: Template) {
  const out: string[] = [`# ${t.title}`, "", `_${ORG_NAME} · Chapter toolkit_`, ""];
  if (t.summary) out.push(t.summary, "");
  for (const s of t.sections) {
    out.push(`## ${s.heading}`, "");
    if (s.note) out.push(`_${s.note}_`, "");
    if (s.kind === "fields") for (const item of s.items) out.push(`**${item}:** ${BLANK}`, "");
    if (s.kind === "checklist") { for (const item of s.items) out.push(`- [ ] ${item}`); out.push(""); }
    if (s.kind === "prompts") for (const item of s.items) out.push(`**${item}**`, "", BLANK, "", BLANK, "");
    if (s.kind === "table") {
      out.push(`| ${s.columns.join(" | ")} |`, `| ${s.columns.map(() => "---").join(" | ")} |`);
      for (let r = 0; r < s.rows; r++) out.push(`| ${s.columns.map(() => " ").join(" | ")} |`);
      out.push("");
    }
  }
  out.push("---", "", `Questions or ideas for this template? Email ${CONTACT_EMAIL}.`, "");
  return out.join("\n");
}

export const findTemplate = (slug: string) => templates.find(t => t.slug === slug);
export const templateFile = (t: Template) => `/toolkits/${t.slug}/download`;

// Brand kit: a Google Drive folder the national team keeps up to date. Its link is edited in
// /admin -> Pages -> Toolkits page -> "Brand kit link"; while it is empty the section is hidden.
export const BRAND_KIT_URL: string = str(page.brandKitUrl);
