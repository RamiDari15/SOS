import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { givingSlots } from "../site-data";
import { contactEmail } from "../site-settings";
import { DonatePanel } from "./DonatePanel";
import page from "../../content/pages/donate.json";
import site from "../../content/site.json";
import { Rich, arr, pad2, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Words, amounts and the optional online checkout link come from content/pages/donate.json
// (/admin -> Pages -> Donate page). The "Where your money goes" boxes are /admin -> Lists -> Donate page photos.
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

const panel = {
  label: str(page.panelLabel),
  heading: str(page.panelHeading),
  body: str(page.panelBody),
  amounts: arr<unknown>(page.amounts).map(a => str(String(a ?? "")).replace(/[^0-9.]/g, "")).filter(Boolean),
  defaultAmount: str(page.defaultAmount).replace(/[^0-9.]/g, ""),
  checkoutUrl: str(page.checkoutUrl),
  checkoutLabel: str(page.checkoutLabel) || "Give online",
  statusNote: str(page.statusNote),
  taxNote: str(page.taxNote),
  legalName: str(site.legalName),
  ein: str(site.ein),
};

export default function Donate(){return <Shell active="/donate"><PageHero index="09" kicker={str(page.kicker)} tone="green" title={str(page.title)} intro={str(page.intro)}/><div className="palette-proof" aria-hidden="true"><i/><i/><i/><i/><i/></div><section className="donation-stage"><div className="donation-story"><p className="overline">{str(page.storyLabel)}</p><h2><Rich text={page.storyHeading}/></h2><p><Rich text={page.storyBody}/></p>{str(page.contactLabel) && <p className="donation-note"><b>{str(page.contactLabel)}</b><br/><a href={`mailto:${contactEmail}?subject=Donation%20inquiry`}>{contactEmail}</a></p>}</div><DonatePanel {...panel}/></section><section className="giving-uses"><div className="giving-head"><p className="overline">{str(page.usesLabel)}</p><h2><Rich text={page.usesHeading}/></h2></div><div className="giving-grid">{givingSlots.map((slot,i)=><figure key={slot.title} data-reveal>{slot.image ? <img src={slot.image} alt={slot.alt ?? ""}/> : <div className="giving-placeholder" aria-hidden="true"><span>{pad2(i)}</span><small>Photo coming soon</small></div>}<figcaption><span>{pad2(i)}</span><h3>{slot.title}</h3><p>{slot.caption}</p></figcaption></figure>)}</div></section><Blocks blocks={page.extraSections}/></Shell>}
