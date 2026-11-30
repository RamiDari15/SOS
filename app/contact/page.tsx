import type { Metadata } from "next";
import { PageHero, Shell } from "../Interior";
import { ContactForm } from "../Forms";
import { topicFromParam } from "../lib/forms";
import { contactEmail, facebookLabel, facebookUrl, instagramHandle, instagramProfileUrl } from "../site-settings";
import page from "../../content/pages/contact.json";
import { Rich, str } from "../lib/content";
import { Blocks } from "../Blocks";

// Words come from content/pages/contact.json (/admin -> Pages -> Contact page). Email and social links: /admin -> Site settings.
export const metadata: Metadata = { title: str(page.seoTitle), description: str(page.seoDescription) };

export default async function Contact({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const {topic}=await searchParams;return <Shell><PageHero index="08" kicker={str(page.kicker)} title={str(page.title)} intro={str(page.intro)}/><section className="contact-layout"><div><p className="overline">{str(page.label)}</p><h2><Rich text={page.heading}/></h2><p><Rich text={page.body}/></p><div className="contact-channels"><a href={`mailto:${contactEmail}`}><span>Email</span><b>{contactEmail}</b></a><a href={instagramProfileUrl} target="_blank" rel="noreferrer"><span>Instagram</span><b>@{instagramHandle} ↗</b></a><a href={facebookUrl} target="_blank" rel="noreferrer"><span>Facebook</span><b>{facebookLabel} ↗</b></a></div></div><ContactForm initialTopic={topicFromParam(topic)}/></section><Blocks blocks={page.extraSections}/></Shell>}
