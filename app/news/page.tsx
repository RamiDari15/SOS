import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { statementLinkLabel, statements } from "../site-data";
import page from "../../content/pages/news.json";
import { Rich, link, linkProps, pad2, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Page words come from content/pages/news.json (/admin -> Pages -> News page);
// the statements are /admin -> Lists -> Official statements.
const b1 = link(page.closingButton);
const b2 = link(page.closingButton2);
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default function News(){return <Shell active="/media"><PageHero index="06" kicker={str(page.kicker)} tone="red" title={str(page.title)} intro={str(page.intro)}/><section className="release-archive" id="statements"><div className="section-label"><span>{str(page.statementsLabel)}</span>{str(page.statementsHeading)}</div>{statements.map((s,i)=><article data-reveal key={s.title}><time>{s.date}</time><span>{pad2(i)}</span><div><h2>{s.title}</h2><p>{s.summary}</p></div><a className="statement-link" href={s.url} target="_blank" rel="noreferrer" aria-label={`${s.title} — ${statementLinkLabel(s).replace(" ↗","")} (opens in a new tab)`}>{statementLinkLabel(s)}</a></article>)}</section><section className="news-empty"><div><p className="overline">{str(page.closingLabel)}</p><h2><Rich text={page.closingHeading}/></h2></div><div><p><Rich text={page.closingBody}/></p><div className="news-actions">{b1 && <a className="pill pill-dark" {...linkProps(b1.url)}>{b1.label} ↗</a>}{b2 && <a className="pill" {...linkProps(b2.url)}>{b2.label} ↗</a>}</div></div></section><Blocks blocks={page.extraSections}/></Shell>}
