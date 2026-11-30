import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { MovementForms } from "../Forms";
import { modeFromParam } from "../lib/forms";
import { organizingGuideUrl } from "../site-settings";
import page from "../../content/pages/get-involved.json";
import { Rich, arr, linkProps, pad2, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Words and links come from content/pages/get-involved.json (/admin -> Pages -> Get involved page).
// The organizing-guide address is in /admin -> Site settings.
type Path = { title?: string; body?: string; linkLabel?: string; url?: string };
const paths = arr<Path>(page.paths).filter(p => str(p.title));
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default async function Involved({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const {form}=await searchParams;return <Shell><PageHero index="05" kicker={str(page.kicker)} title={str(page.title)} intro={str(page.intro)}/><section className="action-grid">{paths.map((p,i)=><a key={i} {...linkProps(str(p.url) || "#apply")}><span>{pad2(i)}</span><h2>{str(p.title)}</h2><p>{str(p.body)}</p>{str(p.linkLabel) && <b>{str(p.linkLabel)} ↗</b>}</a>)}</section>{organizingGuideUrl && <section className="guide-callout"><div><p className="overline">{str(page.guideLabel)}</p><h2><Rich text={page.guideHeading}/></h2></div><div><p><Rich text={page.guideBody}/></p><a className="pill pill-cream guide-link" href={organizingGuideUrl} target="_blank" rel="noreferrer">{str(page.guideButton)} ↗</a></div></section>}<MovementForms initialMode={modeFromParam(form)} label={str(page.formsLabel)} heading={str(page.formsHeading)} body={str(page.formsBody)}/><Blocks blocks={page.extraSections}/></Shell>}
