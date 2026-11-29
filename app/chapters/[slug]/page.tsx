import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero, Shell } from "../../Interior";
import type { Metadata } from "next";
import { chapterSlug, chapters, findChapter, instagramUrl, nationalEmail } from "../../chapter-data";
import { CampusIcon } from "../ChapterDirectory";
import content from "../../../content/pages/chapters.json";
import { Rich, fill, link, linkProps, str } from "../../lib/content";

// Words on each chapter page come from content/pages/chapters.json -> chapterPage (/admin -> Pages -> Chapters page).
const t = content.chapterPage ?? ({} as typeof content.chapterPage);

export function generateStaticParams() {
  return chapters.map(c => ({ slug: chapterSlug(c) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const chapter = findChapter(slug);
  if (!chapter) return { title: "Chapter not found | Students Organize For Syria" };
  const description = chapter.status === "active"
    ? `The ${chapter.name} chapter of Students Organize For Syria in ${chapter.location}. Join the chapter${chapter.instagram ? ` or follow @${chapter.instagram} on Instagram` : ""}.`
    : `${chapter.name} in ${chapter.location} is a past chapter of Students Organize For Syria. Students there can revive it.`;
  return { title: `${chapter.name} chapter | Students Organize For Syria`, description };
}

export default async function Chapter({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = findChapter(slug);
  if (!chapter) notFound();

  const { name, location, logo, instagram, email } = chapter;
  const isActive = chapter.status === "active";

  const button = link(isActive ? t.activeButton : t.pastButton);
  const all = link(t.allLink);
  return <Shell active="/chapters">
    <PageHero
      index="Chapter"
      kicker={str(isActive ? t.activeKicker : t.pastKicker)}
      tone="green"
      title={<>{name}<br /><i>{str(isActive ? t.activeTitleEnd : t.pastTitleEnd)}</i></>}
      intro={fill(str(isActive ? t.activeIntro : t.pastIntro), { location, name })}
    />
    <section className={`chapter-profile ${isActive ? "is-active" : "is-past"}`}>
      <div className={`profile-art chapter-logo-art${logo ? "" : " is-mark"}`}>{logo ? <img src={logo} alt={`${name} logo`}/> : <CampusIcon chapter={chapter}/>}</div>
      <div>
        <p className="overline">{str(t.label)}</p>
        <h2><Rich text={isActive ? t.activeHeading : t.pastHeading}/></h2>
        <dl>
          <div><dt>Campus</dt><dd>{name}</dd></div>
          <div><dt>Location</dt><dd>{location}</dd></div>
          <div><dt>Status</dt><dd><span className={`chapter-status ${isActive ? "is-active" : "is-past"}`}>{isActive ? "Active" : "Past chapter"}</span></dd></div>
          {instagram && <div><dt>Instagram</dt><dd><a href={instagramUrl(instagram)} target="_blank" rel="noopener noreferrer">@{instagram} ↗</a></dd></div>}
          {email
            ? <div><dt>Chapter email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>
            : <div><dt>Contact</dt><dd><a href={`mailto:${nationalEmail}`}>{nationalEmail}</a> (national team)</dd></div>}
          <div><dt>Network</dt><dd>Students Organize For Syria</dd></div>
        </dl>
        {isActive
          ? <p>{str(t.activeBody)}{instagram && str(t.activeInstagramBody) ? ` ${str(t.activeInstagramBody)}` : ""}</p>
          : <p>{str(t.pastBody)}</p>}
        <div className="chapter-actions">
          {button && <a className="pill pill-green" {...linkProps(button.url)}>{button.label} ↗</a>}
          {all && <Link className="line-link" href={all.url}>{all.label} ↗</Link>}
        </div>
      </div>
    </section>
  </Shell>;
}
