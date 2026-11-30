import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { press, statementLinkLabel, statements } from "../site-data";
import page from "../../content/pages/media.json";
import { Rich, arr, linkProps, pad2, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Page words and the gallery pictures come from content/pages/media.json (/admin -> Pages -> Media page);
// statements and press articles have their own lists in the editor.
type Picture = { image?: string; alt?: string; caption?: string };
type Box = { title?: string; body?: string; url?: string };
const gallery = arr<Picture>(page.gallery).filter(p => str(p.image));
const boxes = arr<Box>(page.boxes).filter(b => str(b.title));
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default function Media(){return <Shell active="/media"><PageHero index="06" kicker={str(page.kicker)} tone="red" title={str(page.title)} intro={str(page.intro)}/>{gallery.length > 0 && <section className="media-gallery"><div className="gallery-head"><p className="overline">{str(page.galleryLabel)}</p><h2><Rich text={page.galleryHeading}/></h2><p>{str(page.galleryIntro)}</p></div><div className="gallery-grid">{gallery.map((p,i)=><figure key={`${i}-${p.image}`} data-reveal><img src={str(p.image)} alt={str(p.alt)}/><figcaption><b>{pad2(i)}</b>{str(p.caption)}</figcaption></figure>)}</div></section>}<section className="release-archive" id="statements"><div className="section-label"><span>{str(page.statementsLabel)}</span>{str(page.statementsHeading)}</div>{statements.map((s,i)=><article data-reveal key={s.title}><time>{s.date}</time><span>{pad2(i)}</span><div><h2>{s.title}</h2><p>{s.summary}</p></div><a className="statement-link" href={s.url} target="_blank" rel="noreferrer" aria-label={`${s.title} — ${statementLinkLabel(s).replace(" ↗","")} (opens in a new tab)`}>{statementLinkLabel(s)}</a></article>)}</section><section className="press-list"><div className="section-label"><span>{str(page.pressLabel)}</span>{str(page.pressHeading)}</div>{press.map(([source,title,url],i)=><a href={url} target="_blank" rel="noreferrer" key={title} data-reveal><span>{pad2(i)}</span><small>{source}</small><h2>{title}</h2><b>{str(page.pressLinkLabel)} ↗</b></a>)}</section>{boxes.length > 0 && <section className={`media-paths${boxes.length === 2 ? " media-paths-two" : ""}`}>{boxes.map((b,i)=><a key={i} {...linkProps(str(b.url) || "#")}><span>{pad2(i)}</span><h2>{str(b.title)}</h2><p>{str(b.body)}</p></a>)}</section>}<Blocks blocks={page.extraSections}/></Shell>}
