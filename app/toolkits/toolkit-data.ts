// =============================================================================
// SOS TOOLKIT CONTENT
// The words on /toolkits come from content/pages/toolkits.json (edited in /admin).
// The printable templates below are still written here (code-only).
// The downloadable copies live in public/toolkit/docs/<slug>.md. If you change a
// template here, update its .md file too (same headings, same blanks).
// =============================================================================

import { contactEmail, facebookLabel, facebookUrl, instagramHandle, instagramProfileUrl, organizingGuideUrl } from "../site-settings";
import page from "../../content/pages/toolkits.json";
import site from "../../content/site.json";
import { arr, fill, isExternal, link, str } from "../lib/content";

export const ORG_NAME = "Students Organize For Syria";
export const LEGAL_NAME = str(site.legalName) || "STUDENTS ORGANIZE FOR SYRIA INC";
export const EIN = str(site.ein) || "81-3410686";
// Email, social links and the organizing-guide link are edited in /admin -> Site settings.
export const CONTACT_EMAIL = contactEmail;
export const GUIDE_URL = organizingGuideUrl;

// The words on /toolkits (steps, naming rules, mission, description, brand kit link) are edited in
// /admin -> Pages -> Toolkits page (content/pages/toolkits.json).
const placeholders = { legalName: LEGAL_NAME, ein: EIN, email: CONTACT_EMAIL, guide: GUIDE_URL };

/** Board-approved mission. Do not edit without board approval. */
export const MISSION = str(page.mission);

export const BOILERPLATE = str(page.description);

export const socials = [
  { label: "Instagram", handle: `@${instagramHandle}`, url: instagramProfileUrl },
  { label: "Facebook", handle: facebookLabel, url: facebookUrl },
] as const;

export const nameRules: { title: string; body: string }[] = arr<{ title?: string; body?: string }>(page.nameRules)
  .filter(r => str(r.title))
  .map(r => ({ title: str(r.title), body: fill(str(r.body), placeholders) }));

export const chapterSteps: { title: string; body: string; link?: { href: string; label: string; external?: boolean } }[] = arr<{ title?: string; body?: string; link?: unknown }>(page.steps)
  .filter(s => str(s.title))
  .map(s => {
    const l = link(s.link);
    const href = l ? fill(l.url, placeholders).trim() : "";
    return { title: str(s.title), body: fill(str(s.body), placeholders), link: l && href && !href.includes("{") ? { href, label: l.label, external: isExternal(href) } : undefined };
  });

// -----------------------------------------------------------------------------
// Printable templates. Generic organizing tools: they contain prompts and blanks,
// not SOS rules or numbers.
// -----------------------------------------------------------------------------

export type TemplateSection =
  | { kind: "fields"; heading: string; note?: string; items: string[] }
  | { kind: "checklist"; heading: string; note?: string; items: string[] }
  | { kind: "table"; heading: string; note?: string; columns: string[]; rows: number }
  | { kind: "prompts"; heading: string; note?: string; items: string[] };

export type Template = { slug: string; title: string; short: string; summary: string; sections: TemplateSection[] };

export const templates: Template[] = [
  {
    slug: "meeting-agenda",
    title: "Chapter meeting agenda",
    short: "Meeting agenda",
    summary: "Plan a focused chapter meeting, record decisions, and leave with clear owners for every next step.",
    sections: [
      { kind: "fields", heading: "Meeting details", items: ["Chapter", "Date", "Time", "Location or video link", "Facilitator", "Note-taker"] },
      { kind: "prompts", heading: "Purpose", items: ["What should this meeting decide or produce?"] },
      { kind: "table", heading: "Agenda", note: "A simple flow: welcome, follow-ups from last time, main discussion, decisions, next steps, announcements.", columns: ["Time", "Item", "Lead", "Outcome wanted"], rows: 6 },
      { kind: "prompts", heading: "Decisions made", items: ["Decision 1", "Decision 2", "Decision 3"] },
      { kind: "table", heading: "Action items", columns: ["Task", "Owner", "Due"], rows: 5 },
      { kind: "fields", heading: "Next meeting", items: ["Date and time", "Location or link", "Who sends the reminder"] },
    ],
  },
  {
    slug: "event-checklist",
    title: "Event planning checklist",
    short: "Event checklist",
    summary: "Walk an event from first idea to follow-up, with a checklist for each stage.",
    sections: [
      { kind: "fields", heading: "Event basics", items: ["Event name", "Date and time", "Location", "Lead organizer", "Goal (what should people know, feel, or do afterwards?)", "Expected audience"] },
      { kind: "checklist", heading: "Four or more weeks before", items: ["Agree on the goal and the audience", "Choose a date that avoids exams and major campus events", "Check your school’s rules for registering events and booking rooms", "Reserve the room or space", "Invite and confirm speakers or partners", "Draft a budget and identify funding", "Assign roles: lead, promotion, logistics, host"] },
      { kind: "checklist", heading: "Two weeks before", items: ["Create graphics using the SOS brand kit", "Post on your chapter’s social media and campus channels", "Set up an RSVP or sign-in method", "Confirm accessibility needs (location, captions, seating)", "Order supplies, food, or printing if needed", "Share speaker details: time, place, run of show"] },
      { kind: "checklist", heading: "Week of", items: ["Send reminders to RSVPs and volunteers", "Confirm the room, tech, and setup time", "Prepare a run of show with timings", "Print sign-in sheets and any handouts", "Plan how you will share photos (ask for consent first)"] },
      { kind: "checklist", heading: "Day of", items: ["Arrive early to set up and test tech", "Welcome people and collect sign-ins", "Keep to the run of show", "Take photos only of people who agreed", "Clean up and return the space"] },
      { kind: "checklist", heading: "After", items: ["Thank speakers, partners, and volunteers", "Follow up with attendees (next meeting, how to get involved)", "Post a recap", "Hold a short debrief: what worked, what to change", "Record attendance and results for your semester report"] },
    ],
  },
  {
    slug: "campaign-worksheet",
    title: "Campaign planning worksheet",
    short: "Campaign worksheet",
    summary: "Turn an issue into a campaign with a clear goal, audience, message, plan, and way to measure results.",
    sections: [
      { kind: "fields", heading: "Campaign basics", items: ["Campaign name", "Chapter", "Campaign lead", "Start date", "End date"] },
      { kind: "prompts", heading: "The issue", items: ["What problem are we responding to?", "Why does it matter to our campus or community now?", "Whose voices should we center, and how will we involve them?"] },
      { kind: "prompts", heading: "Goal", items: ["What does success look like? (Something you can count or clearly observe.)", "What is the one thing we want people to do?"] },
      { kind: "prompts", heading: "Audience", items: ["Who do we need to reach?", "Who can make the change we want?", "Who are likely allies or partners?"] },
      { kind: "prompts", heading: "Message", items: ["Our message in one sentence", "Three supporting points", "Call to action"] },
      { kind: "table", heading: "Plan", note: "List each tactic: an event, a tabling day, a fundraiser, an advocacy action, a social push.", columns: ["Tactic", "Date", "Owner", "Resources needed"], rows: 6 },
      { kind: "prompts", heading: "Budget and resources", items: ["What will this cost, and where will the money come from?", "What materials, space, or skills do we need?"] },
      { kind: "prompts", heading: "Safety and care", items: ["What risks should we plan for (physical, online, privacy)?", "How will we look after organizers and participants?"] },
      { kind: "prompts", heading: "Measuring and debrief", items: ["How will we track progress?", "What did we achieve?", "What would we do differently next time?"] },
    ],
  },
  {
    slug: "semester-report",
    title: "End-of-semester chapter report",
    short: "Semester report",
    summary: "Capture what your chapter did this term so the national team and next year’s organizers can build on it.",
    sections: [
      { kind: "fields", heading: "Chapter details", items: ["Chapter / school", "Semester", "Prepared by", "Date"] },
      { kind: "table", heading: "Chapter leadership", columns: ["Role", "Name", "Contact"], rows: 5 },
      { kind: "fields", heading: "Membership", items: ["Approximate number of active members", "How members found the chapter", "How you keep in touch (group chat, email list, social)"] },
      { kind: "table", heading: "Events and actions", columns: ["Date", "Event or action", "Attendance", "Partners"], rows: 6 },
      { kind: "prompts", heading: "Campaigns and fundraising", items: ["Campaigns you ran or joined", "Funds raised, and where they went", "Partners you worked with"] },
      { kind: "prompts", heading: "Reflection", items: ["Highlights we are proud of", "Challenges we faced", "Support we would like from the national team"] },
      { kind: "prompts", heading: "Next semester", items: ["Goals for next semester", "Who is leading next semester?", "Links to photos, posts, or press"] },
    ],
  },
];

export const findTemplate = (slug: string) => templates.find(t => t.slug === slug);
export const templateFile = (t: Template) => `/toolkit/docs/${t.slug}.md`;

// Brand kit: a Google Drive folder the national team keeps up to date. Its link is edited in
// /admin -> Pages -> Toolkits page -> "Brand kit link"; while it is empty the section is hidden.
export const BRAND_KIT_URL: string = str(page.brandKitUrl);
