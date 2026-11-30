import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Shell } from "../Interior";
import { CopyButton } from "./ToolkitActions";
import { BOILERPLATE, BRAND_KIT_URL, CONTACT_EMAIL, MISSION, ORG_NAME, chapterSteps, nameRules, socials, templateFile, templates } from "./toolkit-data";
import page from "../../content/pages/toolkits.json";
import { Rich, link, linkProps, str } from "../lib/content";
import { Blocks } from "../Blocks";

const contactButton = link(page.contactButton);

export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

const sections: { id: string; label: string }[] = [
  { id: "start", label: str(page.startMenuLabel) },
  { id: "messaging", label: str(page.messagingMenuLabel) },
  { id: "templates", label: str(page.templatesMenuLabel) },
];
if (BRAND_KIT_URL) sections.push({ id: "brand", label: str(page.brandMenuLabel) });

const n = (i: number) => String(i + 1).padStart(2, "0");

export default function Toolkits(){return <Shell active="/toolkits">
  <PageHero index="10" kicker={str(page.kicker)} tone="green" title={str(page.title)} intro={str(page.intro)}/>

  <nav className="toolkit-index" aria-label="Toolkit sections">{sections.map((s,i)=><a key={s.id} href={`#${s.id}`}><span>{n(i)}</span>{s.label}<b aria-hidden="true">↓</b></a>)}</nav>

  <section className="toolkit-section" id="start" aria-labelledby="start-title">
    <div className="toolkit-head"><p className="overline">01 · {str(page.startMenuLabel)}</p><h2 id="start-title" className="ink"><Rich text={page.startHeading}/></h2><p>{str(page.startBody)}</p></div>
    <ol className="toolkit-steps">{chapterSteps.map((s,i)=><li key={s.title} data-reveal><span>{n(i)}</span><div><h3>{s.title}</h3><p>{s.body}</p>{s.link && (s.link.external
      ? <a href={s.link.href} target="_blank" rel="noreferrer" aria-label={`${s.link.label} (opens in a new tab)`}>{s.link.label} ↗</a>
      : <a href={s.link.href}>{s.link.label} ↗</a>)}</div></li>)}</ol>
  </section>

  <section className="toolkit-section toolkit-messaging" id="messaging" aria-labelledby="messaging-title">
    <div className="toolkit-head"><p className="overline">02 · {str(page.messagingMenuLabel)}</p><h2 id="messaging-title" className="ink"><Rich text={page.messagingHeading}/></h2><p>{str(page.messagingBody)}</p></div>
    <div className="name-rules">{nameRules.map((r,i)=><article key={r.title}><span>{n(i)}</span><h3>{r.title}</h3><p>{r.body}</p></article>)}</div>
    <div className="copy-blocks">
      <article className="copy-block is-mission"><div className="copy-block-head"><p>{str(page.missionLabel)}</p><CopyButton text={MISSION} targetId="copy-mission" label="Copy mission"/></div><blockquote id="copy-mission">{MISSION}</blockquote></article>
      <article className="copy-block"><div className="copy-block-head"><p>{str(page.descriptionLabel)}</p><CopyButton text={BOILERPLATE} targetId="copy-description" label="Copy description"/></div><blockquote id="copy-description">{BOILERPLATE}</blockquote></article>
    </div>
    <dl className="toolkit-contacts">
      {socials.map(s=><div key={s.label}><dt>{s.label}</dt><dd><a href={s.url} target="_blank" rel="noreferrer" aria-label={`${ORG_NAME} on ${s.label}, ${s.handle} (opens in a new tab)`}>{s.handle} ↗</a></dd></div>)}
      <div><dt>Email</dt><dd><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd></div>
      <div><dt>Website</dt><dd><Link href="/">organize4syria.com</Link></dd></div>
    </dl>
  </section>

  <section className="toolkit-section toolkit-templates" id="templates" aria-labelledby="templates-title">
    <div className="toolkit-head is-wide"><p className="overline">03 · {str(page.templatesMenuLabel)}</p><h2 id="templates-title" className="ink"><Rich text={page.templatesHeading}/></h2><p>{str(page.templatesBody)}</p></div>
    <div className="template-grid">{templates.map((t,i)=><article key={t.slug} data-reveal><span>{n(i)}</span><h3>{t.short}</h3><p>{t.summary}</p><div className="template-actions"><Link className="template-open" href={`/toolkits/${t.slug}`}>Open printable <span aria-hidden="true">↗</span></Link><a className="template-download" href={templateFile(t)} download={`${t.slug}.md`}>Download .md</a></div></article>)}</div>
  </section>

  {BRAND_KIT_URL && <section className="toolkit-brand-link" id="brand" aria-labelledby="brand-title">
    <div><p className="overline">{n(sections.length - 1)} · {str(page.brandMenuLabel)}</p><h2 id="brand-title"><Rich text={page.brandHeading}/></h2></div>
    <a className="pill pill-cream" href={BRAND_KIT_URL} target="_blank" rel="noreferrer">{str(page.brandButton)} <span aria-hidden="true">↗</span></a>
  </section>}

  <section className="toolkit-contact"><div><p className="overline">{str(page.contactLabel)}</p><h2 className="ink"><Rich text={page.contactHeading}/></h2></div><div><p>{str(page.contactBody)}</p>{contactButton && <a className="pill pill-dark" {...linkProps(contactButton.url)}>{contactButton.label} ↗</a>}</div></section>
<Blocks blocks={page.extraSections}/></Shell>}
