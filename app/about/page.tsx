import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { board, founders } from "../site-data";
import page from "../../content/pages/about.json";
import { Rich, arr, link, linkProps, pad2, plain, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Every word and link on this page comes from content/pages/about.json (/admin -> Pages -> About page).
// Board members and founders have their own lists in the editor.
type StoryItem = { year?: string; place?: string; title?: string; body?: string; link?: unknown };
const story = arr<StoryItem>(page.story).filter(item => str(item.title));
const closing = link(page.closingButton);
const today = page.today ?? ({} as typeof page.today);

export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default function About(){return <Shell active="/about"><PageHero index="01" kicker={str(page.kicker)} title={str(page.title)} intro={str(page.intro)}/>
<section className="evolution-intro evolution-plain" data-reveal><div className="evolution-copy"><p className="big-copy"><Rich text={page.lead}/></p>{str(page.body) && <p><Rich text={page.body}/></p>}</div></section>
<section className="story-timeline"><div className="section-label"><span>{str(page.storyLabel)}</span>{str(page.storyHeading)}</div><ol>{story.map((item,i)=>{const l=link(item.link);return <li key={`${i}-${item.title}`} data-reveal><div className="story-year">{str(item.year)}</div><div className="story-body"><span>{str(item.place)}</span><h3>{str(item.title)}</h3><p><Rich text={item.body}/></p>{l && <a {...linkProps(l.url)} aria-label={l.url.startsWith("http") ? `${str(item.title)} — ${l.label} (opens in a new tab)` : undefined}>{l.label} ↗</a>}</div></li>})}{str(today.title) && <li className="story-today" data-reveal><div className="story-year">{str(today.year)}</div><div className="story-body"><span>{str(today.place)}</span><h3>{str(today.title)}</h3><p><Rich text={today.body}/></p></div></li>}</ol></section>
<section className="values">{arr<{title?:string;body?:string}>(page.values).filter(v=>str(v.title)).map((v,i)=><article key={i}><span>{pad2(i)}</span><h3>{str(v.title)}</h3><p>{str(v.body)}</p></article>)}</section><section className="founders"><div className="section-label"><span>{str(page.peopleLabel)}</span>{board.length ? str(page.boardHeading) : str(page.foundersHeading)}</div>{board.length > 0 && <div className="founder-grid board-grid">{board.map((m,i)=><article key={m.name}><span>{pad2(i)}</span><div className="founder-mark">{m.photo ? <img src={m.photo} alt=""/> : m.name.split(" ").map(v=>v[0]).join("")}</div><h2>{m.name}</h2>{m.role && <p><b>{m.role}</b></p>}<p>{m.bio}</p></article>)}</div>}<details className="founders-toggle" open={board.length === 0}><summary>{str(page.foundersButton)}</summary><div className="founder-grid">{founders.map(([name,bio],i)=><article key={name}><span>{pad2(i)}</span><div className="founder-mark">{name.split(" ").map(v=>v[0]).join("")}</div><h2>{name}</h2><p>{bio}</p></article>)}</div>{str(page.foundersNote) && <p className="verification-note">{str(page.foundersNote)}</p>}</details><div className="founders-cta"><p>{plain(page.closing)}</p>{closing && <a className="pill pill-green" {...linkProps(closing.url)}>{closing.label} ↗</a>}</div></section><Blocks blocks={page.extraSections}/></Shell>}
