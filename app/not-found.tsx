import Link from "next/link";
import { Arrow, PageHero, Shell } from "./Interior";
import page from "../content/pages/not-found.json";
import { link, str } from "./lib/content";

// Words come from content/pages/not-found.json (/admin -> Pages -> "Page not found" message).
const button = link(page.button);
const second = link(page.link);

export default function NotFound() {
  return <Shell>
    <PageHero index="404" kicker={str(page.kicker)} title={str(page.title)} intro={str(page.intro)}/>
    <section className="not-found-links">
      {button && <Link className="pill pill-green" href={button.url}>{button.label} <Arrow /></Link>}
      {second && <Link className="line-link" href={second.url}>{second.label} <Arrow /></Link>}
    </section>
  </Shell>;
}
