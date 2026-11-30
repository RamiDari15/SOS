import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import page from "../../content/pages/our-work.json";
import { arr, pad2, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Words come from content/pages/our-work.json (/admin -> Pages -> Our work page).
type Item = { title?: string; body?: string; caption?: string };
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default function Work(){return <Shell active="/our-work"><PageHero index="02" kicker={str(page.kicker)} tone="green" title={str(page.title)} intro={str(page.intro)}/><section className="work-index">{arr<Item>(page.areas).filter(a=>str(a.title)).map((a,i)=><article data-reveal key={i}><span>{pad2(i)}</span><div><h2>{str(a.title)}</h2></div><p>{str(a.body)}</p></article>)}</section><section className="legacy-model"><p className="overline">{str(page.modelLabel)}</p><h2>{str(page.modelHeading)}</h2><div className="pillars">{arr<Item>(page.pillars).filter(p=>str(p.title)).map((p,i)=><article key={i}><b>{str(p.title)}</b><span>{str(p.caption)}</span></article>)}</div>{str(page.note) && <p className="verification-note">{str(page.note)}</p>}</section><Blocks blocks={page.extraSections}/></Shell>}
