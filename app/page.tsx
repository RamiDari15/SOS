import Link from "next/link";
import { Fragment } from "react";
import { Arrow, Shell } from "./Interior";
import { CampusIcon } from "./chapters/ChapterDirectory";
import { activeChapters, chapterHref, displayName, pastChapters, type Chapter } from "./chapter-data";
import page from "../content/pages/home.json";
import { Rich, arr, fill, isExternal, link, linkProps, pad2, plain, str } from "./lib/content";
import { Blocks } from "./Blocks";

const heroCampuses = activeChapters.filter(c => c.logo).slice(0, 4);
const railChapters = [...activeChapters, ...pastChapters];
// Second rail starts mid-list so the two rows never line up card for card.
const railRowTwo = [...railChapters.slice(Math.ceil(railChapters.length / 2)), ...railChapters.slice(0, Math.ceil(railChapters.length / 2))];

function RailCard({ chapter, hidden }: { chapter: Chapter; hidden?: boolean }) {
  const past = chapter.status !== "active";
  return <a className={past ? "is-past" : undefined} href={chapterHref(chapter)} tabIndex={hidden ? -1 : undefined}><CampusIcon chapter={chapter}/><span className="campus-copy"><b>{displayName(chapter)}</b><small>{past ? "Past chapter · Revive it" : chapter.location}</small></span><Arrow /></a>;
}

// Every word, link and picture below comes from content/pages/home.json (/admin -> Pages -> Home page).
const hero = page.hero ?? ({} as typeof page.hero);
const badge = hero.badge ?? ({} as typeof hero.badge);
const movement = page.movement ?? ({} as typeof page.movement);
const work = page.work ?? ({} as typeof page.work);
const chaptersSection = page.chapters ?? ({} as typeof page.chapters);
const counts = { active: activeChapters.length, past: pastChapters.length };
const CARD_TONES = ["green", "paper", "red"];
const heroButton = link(hero.button);
const pointsLink = link(hero.pointsLink);
const movementLink = link(movement.link);
const chaptersButton = link(chaptersSection.button);
const chaptersLink = link(chaptersSection.link);
const heroPhoto = str(hero.photo);

// Order and visibility of the home page sections: /admin -> Home page -> "Section order".
// Remove a section from that list to hide it; drag to reorder. The top of the page always comes first.
const SECTION_KEYS = ["ticker", "movement", "work", "chapters", "extra"] as const;
type SectionKey = (typeof SECTION_KEYS)[number];
const chosen = arr<unknown>((page as { sectionOrder?: unknown }).sectionOrder).map(v => str(v)).filter((v): v is SectionKey => (SECTION_KEYS as readonly string[]).includes(v));
const order: SectionKey[] = [...new Set(chosen.length ? chosen : SECTION_KEYS)];
// Extra sections always show (at the end unless placed elsewhere in the list).
if (!order.includes("extra")) order.push("extra");
const numbered = order.filter(k => k === "movement" || k === "work" || k === "chapters");
const TICKER = str(page.ticker) ? <div className="marquee" aria-hidden="true"><div>{str(page.ticker)} </div></div> : null;
const SECTIONS: Record<"movement" | "work" | "chapters", (n: string) => React.ReactNode> = {
  movement: n => <>
      <section className="manifesto" id="movement" data-reveal>
        <div className="section-label"><span>{n}</span> {str(movement.label)}</div>
        <p className="manifesto-lead"><Rich text={movement.lead} bold="strong"/></p>
        <div className="manifesto-grid">
          {str(movement.image) && <div className="manifesto-art"><img src={str(movement.image)} alt={str(movement.imageAlt)} /></div>}
          <div className="manifesto-copy">
            <h2><Rich text={movement.heading}/></h2>
            {arr<string>(movement.paragraphs).filter(p => str(p)).map((p, i) => <p key={i}><Rich text={p}/></p>)}
            {movementLink && <a className="line-link" {...linkProps(movementLink.url)}>{movementLink.label} <Arrow /></a>}
          </div>
        </div>
      </section>
  </>,
  work: n => <>
      <section className="campaigns" id="campaigns">
        <div className="campaign-intro" data-reveal>
          <div className="section-label light"><span>{n}</span> {str(work.label)}</div>
          <p>{str(work.intro)}</p>
        </div>
        <div className="campaign-stack">
          {arr<{ tag?: string; title?: string; body?: string; url?: string; linkName?: string }>(work.cards).filter(c => str(c.title)).map((card, i) => <article key={i} className={`campaign-card ${CARD_TONES[i % CARD_TONES.length]}`} data-reveal><span>{str(card.tag)}</span><h3><Rich text={card.title}/></h3><p>{str(card.body)}</p>{str(card.url) && <a {...linkProps(str(card.url))} aria-label={str(card.linkName) || plain(card.title)}><Arrow /></a>}</article>)}
        </div>
      </section>
  </>,
  chapters: n => <>
      <section className="chapter-section" id="chapters">
        <div className="chapter-title" data-reveal>
          <div className="section-label light"><span>{n}</span> {str(chaptersSection.label)}</div>
          <h2><Rich text={chaptersSection.heading}/></h2>
          <p>{fill(str(chaptersSection.intro), counts)}</p>
        </div>
        <div className="chapter-rails" role="region" aria-label="Students Organize For Syria college chapters">
          <ul className="chapter-track row-0">
            {railChapters.map(c => <li key={c.name}><RailCard chapter={c}/></li>)}
            {railChapters.map(c => <li key={`dup-${c.name}`} aria-hidden="true"><RailCard chapter={c} hidden/></li>)}
          </ul>
          <div className="chapter-track row-1" aria-hidden="true">{[...railRowTwo, ...railRowTwo].map((c, i) => <RailCard key={`row1-${i}`} chapter={c} hidden/>)}</div>
        </div>
        <div className="chapter-cta-row">{chaptersButton && <a className="pill pill-cream chapter-cta" {...linkProps(chaptersButton.url)}>{chaptersButton.label} <Arrow /></a>}{chaptersLink && (isExternal(chaptersLink.url) ? <a className="line-link" {...linkProps(chaptersLink.url)}>{chaptersLink.label} <Arrow /></a> : <Link className="line-link" href={chaptersLink.url}>{chaptersLink.label} <Arrow /></Link>)}</div>
      </section>
  </>,
};

export default function Home() {
  return (
    <Shell>
      <section className="hero hero-impact">
        <div className="impact-photo" aria-hidden="true"><div className="impact-photo-inner" style={heroPhoto ? { backgroundImage: `linear-gradient(180deg,rgba(27,28,26,.04),rgba(27,28,26,.18)),url(${JSON.stringify(heroPhoto)})` } : undefined}></div><div className="hero-campus-bubbles">{heroCampuses.map(c => <CampusIcon key={c.name} chapter={c}/>)}</div>{str(hero.photoStamp) && <span className="photo-stamp"><Rich text={fill(hero.photoStamp, counts)}/></span>}</div>
        <div className="impact-copy">
          <div className="hero-eyebrow">{arr<string>(hero.tags).map(str).filter(Boolean).map(tag => <span key={tag}>{tag}</span>)}</div>
          <h1 className="hero-logo"><img src={str(hero.logo) || "/brand/sos-logo-black-1400.png"} width={1400} height={814} alt={str(hero.logoAlt) || "SOS: Students Organize For Syria"} /></h1>
          <div className="impact-bottom"><p>{str(hero.intro)}</p><div>{heroButton && <a className="pill pill-green" {...linkProps(heroButton.url)}>{heroButton.label} <Arrow /></a>}{str(hero.chaptersLink) && <a className="impact-link" href="#chapters">{fill(str(hero.chaptersLink), counts)}</a>}</div></div>
        </div>
        {link({ label: badge.label, url: badge.url }) && <a className="impact-badge" {...linkProps(str(badge.url))}><span>{str(badge.small)}</span><b>{str(badge.label)}</b><i>↗</i></a>}
        <div className="impact-proof">{arr<string>(hero.points).map(str).filter(Boolean).map((point, i) => <span key={point}><b>{pad2(i)}</b>{point}</span>)}{pointsLink && <a {...linkProps(pointsLink.url)}>{pointsLink.label} <Arrow/></a>}</div>
      </section>

      {order.map(key => {
        if (key === "ticker") return <Fragment key={key}>{TICKER}</Fragment>;
        if (key === "extra") return <Blocks key={key} blocks={page.extraSections}/>;
        const n = String(numbered.indexOf(key) + 1).padStart(2, "0");
        return <Fragment key={key}>{SECTIONS[key](n)}</Fragment>;
      })}
    </Shell>
  );
}
