"use client";

import { useState } from "react";
import { Arrow } from "../Interior";
import { activeChapters, chapterHref, displayName, instagramUrl, pastChapters, type Chapter } from "../chapter-data";
import page from "../../content/pages/chapters.json";
import { fill, link, linkProps, str } from "../lib/content";

// Words on /chapters come from content/pages/chapters.json (/admin -> Pages -> Chapters page).
const counts = { active: activeChapters.length, past: pastChapters.length };
const reviveLink = link(page.reviveLink);
const emptyLink = link(page.emptyLink);

function initialsFor(name: string) {
  return name.split(/[\s–-]+/).filter(word => !/^(of|the|at|university)$/i.test(word)).map(word => word[0]).join("").slice(0, 3).toUpperCase();
}

export function CampusIcon({ chapter }: { chapter: Chapter }) {
  const label = chapter.abbreviation ?? initialsFor(chapter.name);
  return <span className="campus-icon" aria-hidden="true">{chapter.logo ? <img src={chapter.logo} alt=""/> : <i className={label.length > 3 ? "is-long" : undefined}>{label}</i>}<b></b></span>;
}

type StatusFilter = "all" | "active" | "past";

const filters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "past", label: "Past" },
];

function ChapterCard({ chapter, index }: { chapter: Chapter; index: number }) {
  const isActive = chapter.status === "active";
  return <article className={`chapter-card ${isActive ? "is-active" : "is-past"}`}>
    <span className="campus-number">{String(index + 1).padStart(2, "0")}</span>
    <CampusIcon chapter={chapter}/>
    <span className={`chapter-status ${isActive ? "is-active" : "is-past"}`}>{isActive ? "Active" : "Past chapter"}</span>
    <h3><a className="chapter-card-link" href={chapterHref(chapter)}>{displayName(chapter)}</a></h3>
    <p>{chapter.location}</p>
    <div className="chapter-card-foot">
      <b className="card-link" aria-hidden="true">View chapter <Arrow /></b>
      {chapter.instagram && <a className="chapter-ig" href={instagramUrl(chapter.instagram)} target="_blank" rel="noopener noreferrer" aria-label={`${displayName(chapter)} on Instagram (@${chapter.instagram})`}>@{chapter.instagram}</a>}
    </div>
  </article>;
}

export function ChapterDirectory() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [paused, setPaused] = useState(false);
  const q = query.trim().toLowerCase();
  const matches = (c: Chapter) => !q || `${c.name} ${c.shortName ?? ""} ${c.abbreviation ?? ""} ${c.location}`.toLowerCase().includes(q);
  const active = status === "past" ? [] : activeChapters.filter(matches);
  const past = status === "active" ? [] : pastChapters.filter(matches);
  const nothing = active.length === 0 && past.length === 0;
  return <>
    <section className="network" aria-labelledby="network-title">
      <div className="network-head"><div><p className="overline">{fill(str(page.kicker), counts)}</p><h1 id="network-title"><span>{str(page.titleLine1)}</span> <span>{str(page.titleLine2)}</span></h1><p className="network-intro">{fill(str(page.intro), counts)}</p></div><button onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? "Play animation" : "Pause animation"}</button></div>
      <div className={`orbit ${paused ? "paused" : ""}`}>{[...activeChapters, ...activeChapters].map((c, i) => <a key={`${c.name}-${i}`} href={chapterHref(c)} tabIndex={i >= activeChapters.length ? -1 : undefined} aria-hidden={i >= activeChapters.length ? true : undefined}><CampusIcon chapter={c}/><span className="campus-copy"><b>{displayName(c)}</b><small>{c.location}</small></span><Arrow /></a>)}</div>
      {str(page.orbitNote) && <p className="verification-note">{str(page.orbitNote)}</p>}
    </section>
    <section className="directory">
      <div className="directory-tools">
        <div><p className="overline">{str(page.directoryLabel)}</p><h2>{str(page.directoryHeading)}</h2></div>
        <div className="directory-controls">
          <div className="status-filter" role="group" aria-label="Filter by chapter status">{filters.map(f => <button key={f.value} type="button" aria-pressed={status === f.value} onClick={() => setStatus(f.value)}>{f.label}</button>)}</div>
          <label>{str(page.searchLabel)}<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={str(page.searchPlaceholder)} /></label>
        </div>
      </div>

      {active.length > 0 && <div className="directory-group">
        <div className="directory-group-head"><h3>{str(page.activeHeading)}</h3><span>{active.length} {active.length === 1 ? "chapter" : "chapters"}</span></div>
        <div className="directory-grid">{active.map((c, i) => <ChapterCard key={c.name} chapter={c} index={i}/>)}</div>
      </div>}

      {past.length > 0 && <div className="directory-group is-past">
        <div className="directory-group-head"><h3>{str(page.pastHeading)}</h3><span>{past.length} {past.length === 1 ? "chapter" : "chapters"}</span></div>
        <p className="revive-note">{str(page.reviveNote)} {reviveLink && <a {...linkProps(reviveLink.url)}>{reviveLink.label} <Arrow /></a>}</p>
        <div className="directory-grid">{past.map((c, i) => <ChapterCard key={c.name} chapter={c} index={i}/>)}</div>
      </div>}

      {nothing && <p className="empty">{str(page.emptyText)} {emptyLink && <a {...linkProps(emptyLink.url)}>{emptyLink.label} <Arrow /></a>}</p>}
    </section>
  </>;
}
