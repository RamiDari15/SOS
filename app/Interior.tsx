"use client";

import Link from "next/link";
import { ReactNode, useEffect, useRef, useState } from "react";
import { contactEmail, facebookUrl, instagramProfileUrl } from "./site-settings";
import site from "../content/site.json";
import { Rich, arr, isExternal, link, str, type LinkValue } from "./lib/content";

export const Arrow = () => <span aria-hidden="true">↗</span>;

// Header, menu and footer words, links and logos come from content/site.json (/admin -> "Header, menu & footer").
type NavLink = { label: string; url: string };
const navLinks = (value: unknown): NavLink[] => arr<LinkValue>(value).map(link).filter((l): l is NavLink => Boolean(l));
const MENU = navLinks(site.menu);
const FOOTER_LINKS = navLinks(site.footerLinks);
const TOP_LINK = link(site.topBar?.link);
const MENU_BUTTON = link(site.menuButton);
const HEADER_LOGO = str(site.headerLogo) || "/brand/sos-logo-black.png";
const FOOTER_LOGO = str(site.footerLogo) || "/brand/sos-english-cream.png";

/** Menu links use a plain <a> for outside sites and Next's <Link> for pages on this site. */
function NavAnchor({ item, className, onClick, current }: { item: NavLink; className?: string; onClick?: () => void; current?: boolean }) {
  const children = <>{item.label}{className === "nav-action" && <> <Arrow /></>}</>;
  if (isExternal(item.url)) return <a className={className} href={item.url} target="_blank" rel="noreferrer" onClick={onClick}>{children}</a>;
  return <Link className={className} href={item.url} aria-current={current ? "page" : undefined} onClick={onClick}>{children}</Link>;
}

/** `active` is the menu address to highlight, e.g. "/about". */
export function Shell({ children, active }: { children: ReactNode; active?: string }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.isIntersecting && entry.target.classList.add("is-visible")), { threshold: .12 });
    document.querySelectorAll("[data-reveal]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Close the mobile menu after any navigation, including back/forward cache restores and in-page hash jumps.
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("pageshow", close);
    window.addEventListener("hashchange", close);
    return () => {
      window.removeEventListener("pageshow", close);
      window.removeEventListener("hashchange", close);
    };
  }, []);

  // Escape closes the open menu and returns focus to its toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return <div className="site">
    <a className="skip-link" href="#main-content">Skip to content</a>
    {(str(site.topBar?.text) || TOP_LINK) && <div className="signal">{str(site.topBar?.text) && <span>{str(site.topBar?.text)}</span>}{TOP_LINK && (isExternal(TOP_LINK.url) ? <a href={TOP_LINK.url} target="_blank" rel="noreferrer">{TOP_LINK.label} <Arrow /></a> : <Link href={TOP_LINK.url}>{TOP_LINK.label} <Arrow /></Link>)}</div>}
    <header className="nav-wrap">
      <Link className="brand" href="/" aria-label="Students Organize For Syria home"><img src={HEADER_LOGO} width={480} height={279} alt="" /></Link>
      <button ref={menuButton} type="button" className="menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-nav">{open ? "Close" : "Menu"}</button>
      <nav id="site-nav" className={open ? "nav-open" : ""} aria-label="Main navigation">
        {MENU.map(item => {
          const current = Boolean(active) && active === item.url;
          return <NavAnchor key={item.url + item.label} item={item} className={current ? "active" : ""} current={current} onClick={close}/>;
        })}
        {MENU_BUTTON && <NavAnchor item={MENU_BUTTON} className="nav-action" onClick={close}/>}
      </nav>
    </header>
    {/* While the mobile menu is open, the page behind it is inert so focus and screen readers stay in the menu. */}
    <main id="main-content" tabIndex={-1} inert={open || undefined}>{children}</main>
    <footer inert={open || undefined}>
      <Link className="footer-mark" href="/" aria-label="Students Organize For Syria home"><img src={FOOTER_LOGO} width={900} height={382} alt="" /></Link>
      <p><Rich text={site.footerText}/><br/><a href={`mailto:${contactEmail}`}>{contactEmail}</a><br/><a href={instagramProfileUrl}>Instagram</a> · <a href={facebookUrl}>Facebook</a></p>
      <nav className="footer-nav" aria-label="Footer">{FOOTER_LINKS.map(item => <NavAnchor key={item.url + item.label} item={item}/>)}</nav>
      <div className="footer-meta"><span>{str(site.copyright)}</span><span>{str(site.footerTagline)}</span></div>
    </footer>
  </div>;
}

/** Big page heading. `title` is editor text (Enter = new line, *words* = accent) or ready-made markup. */
export function PageHero({ index, kicker, title, intro, tone = "paper" }: { index: string; kicker: string; title: ReactNode; intro?: string; tone?: "paper" | "green" | "red" }) {
  return <section className={`page-hero ${tone}`}><div className="section-label"><span>{index}</span>{kicker}</div><h1>{typeof title === "string" ? <Rich text={title}/> : title}</h1>{intro && <p>{intro}</p>}</section>;
}
