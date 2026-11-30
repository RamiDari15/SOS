import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { pastCampaigns } from "../site-data";
import page from "../../content/pages/campaigns.json";
import { Rich, link, linkProps, pad2, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Page words come from content/pages/campaigns.json (/admin -> Pages -> Campaigns page);
// the campaign list itself is /admin -> Lists -> Past campaigns.
const button = link(page.activeButton);
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default function Campaigns(){return <Shell active="/campaigns"><PageHero index="03" kicker={str(page.kicker)} tone="red" title={str(page.title)} intro={str(page.intro)}/><section className="campaign-status"><p className="overline">{str(page.activeLabel)}</p><div className="empty-campaign motion-frame"><span>{str(page.activeTag)}</span><h2><Rich text={page.activeHeading}/></h2><p><Rich text={page.activeBody}/></p>{button && <a className="pill pill-dark" {...linkProps(button.url)}>{button.label} ↗</a>}</div></section><section className="past-work"><div className="section-label"><span>{str(page.archiveLabel)}</span>{str(page.archiveHeading)}</div><div className="past-grid">{pastCampaigns.map((c,i)=><article key={c.title} data-reveal><span>{pad2(i)}</span><p>{c.partner}</p><h2>{c.title}</h2><p>{c.body}</p></article>)}</div>{str(page.archiveNote) && <p className="verification-note">{str(page.archiveNote)}</p>}</section><Blocks blocks={page.extraSections}/></Shell>}
