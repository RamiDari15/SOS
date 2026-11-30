import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { conferences } from "../site-data";
import page from "../../content/pages/conferences.json";
import { Rich, link, linkProps, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Page words come from content/pages/conferences.json (/admin -> Pages -> Conferences page);
// the conferences themselves are /admin -> Lists -> Conferences.
const button = link(page.closingButton);
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default function Conferences(){return <Shell active="/conferences"><PageHero index="05" kicker={str(page.kicker)} tone="green" title={str(page.title)} intro={str(page.intro)}/><section className="conference-list">{conferences.map(c=><article key={c.year + c.city} data-reveal><div className="conference-year">{c.year}</div><div><p className="overline">{c.dates} · {c.city}</p><h2>{c.theme}</h2>{c.speakers.length > 0 && <details><summary>{str(page.speakersButton)} <span>+</span></summary><div className="speaker-cloud">{c.speakers.map(s=><span key={s}>{s}</span>)}</div></details>}</div></article>)}</section><section className="conference-note">{str(page.image) && <div className="art-pulse"><img src={str(page.image)} alt={str(page.imageAlt)}/></div>}<div><p className="overline">{str(page.closingLabel)}</p><h2><Rich text={page.closingHeading}/></h2>{button && <a className="pill pill-dark" {...linkProps(button.url)}>{button.label} ↗</a>}</div></section><Blocks blocks={page.extraSections}/></Shell>}
