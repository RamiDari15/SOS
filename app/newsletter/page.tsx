import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Shell } from "../Interior";
import { NewsletterForm } from "../Forms";
import { statementLinkLabel, statements } from "../site-data";
import { contactEmail } from "../site-settings";
import page from "../../content/pages/newsletter.json";
import { Rich, arr, linkProps, link, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Words come from content/pages/newsletter.json (/admin -> Pages -> Newsletter page).
// The "Recent statements" cards are the top three in /admin -> Lists -> Official statements.

export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

const perks = arr<{ title?: string; body?: string }>(page.perks).filter(p => str(p.title)).map(p => [str(p.title), str(p.body)] as const);
const latestLink = link(page.latestLink);

const UNSUBSCRIBE = `mailto:${contactEmail}?subject=Unsubscribe`;

export default function Newsletter() {
  const latest = statements.slice(0, 3);
  return (
    <Shell active="/newsletter">
      <section className="newsletter-stage" aria-labelledby="newsletter-what">
        <div className="newsletter-copy">
          <p className="overline">{str(page.label)}</p>
          <h1 id="newsletter-what"><Rich text={page.title}/></h1>
          <p className="newsletter-lede"><Rich text={page.intro}/></p>
          <ul className="newsletter-perks">
            {perks.map(([title, text], i) => (
              <li key={title}>
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div><b>{title}</b><p>{text}</p></div>
              </li>
            ))}
          </ul>
          <dl className="newsletter-facts">
            <div><dt>How often</dt><dd>{str(page.howOften)}</dd></div>
            <div><dt>Your privacy</dt><dd>{str(page.privacy)}</dd></div>
            <div><dt>Unsubscribe</dt><dd>Any time: email <a href={UNSUBSCRIBE}>{contactEmail}</a> with “Unsubscribe”.</dd></div>
          </dl>
        </div>
        <NewsletterForm />
      </section>
      <section className="newsletter-latest" aria-labelledby="newsletter-latest-title">
        <div className="newsletter-latest-head">
          <p className="overline">{str(page.latestLabel)}</p>
          <h2 id="newsletter-latest-title">{str(page.latestHeading)}</h2>
          {latestLink && (latestLink.url.startsWith("http") ? <a className="line-link" {...linkProps(latestLink.url)}>{latestLink.label} <Arrow /></a> : <Link className="line-link" href={latestLink.url}>{latestLink.label} <Arrow /></Link>)}
        </div>
        <div className="newsletter-latest-grid">
          {latest.map((s) => (
            <a
              key={s.title}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="latest-card"
              aria-label={`${s.title}, ${s.date}: ${statementLinkLabel(s).replace(" ↗", "")} (opens in a new tab)`}
            >
              <time>{s.date}</time>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
              <b>{statementLinkLabel(s)}</b>
            </a>
          ))}
        </div>
        <p className="newsletter-unsubscribe">Want to stop getting emails? Email <a href={UNSUBSCRIBE}>{contactEmail}</a> with “Unsubscribe”.</p>
      </section>
    <Blocks blocks={page.extraSections}/></Shell>
  );
}
