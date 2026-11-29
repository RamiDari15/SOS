// Helpers that turn the words typed in the admin editor (/admin) into page markup.
//
// Formatting the editor supports in headings and paragraphs (explained in docs/ADMIN-GUIDE.md):
//   a new line (Enter)   -> line break
//   *words*              -> the coloured "accent" style used in big headings (italic tag)
//   **words**            -> bold
// Placeholders such as {active} are swapped for live values with fill().
import { Fragment, type ReactNode } from "react";

/** Trims text; anything that is not a non-empty string becomes "". */
export const str = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** Always returns an array, so a list emptied in the editor never breaks a page. */
export const arr = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

/** Replaces {name} placeholders, e.g. fill("{active} chapters", { active: 14 }). Unknown ones are left as typed. */
export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

function inline(line: string, key: string, boldTag: "b" | "strong"): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let i = 0;
  for (let m = pattern.exec(line); m; m = pattern.exec(line)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const Bold = boldTag;
    out.push(m[1] !== undefined ? <Bold key={`${key}-${i++}`}>{m[1]}</Bold> : <i key={`${key}-${i++}`}>{m[2]}</i>);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** Renders editor text with line breaks, *accent* and **bold**. */
export function Rich({ text, bold = "b" }: { text: unknown; bold?: "b" | "strong" }) {
  const lines = str(text).split(/\r?\n/);
  return <>{lines.map((line, n) => <Fragment key={n}>{n > 0 && <br />}{inline(line, String(n), bold)}</Fragment>)}</>;
}

/** Editor text with the formatting marks removed, for page titles, alt text and screen-reader labels. */
export const plain = (text: unknown) => str(text).replace(/\*\*([^*]+)\*\*|\*([^*]+)\*/g, "$1$2").replace(/\s*\n\s*/g, " ");

export type LinkValue = { label?: unknown; url?: unknown };

/** True for a link that leaves the site (opens in a new tab). */
export const isExternal = (url: string) => /^https?:\/\//i.test(url);

/** href plus new-tab attributes for outside links. */
export function linkProps(url: string) {
  return isExternal(url) ? { href: url, target: "_blank", rel: "noreferrer" } : { href: url };
}

/** A link from the editor, or null when its label or address was left empty (so it is hidden). */
export function link(value: unknown): { label: string; url: string } | null {
  const v = (value ?? {}) as LinkValue;
  const label = str(v.label);
  const url = str(v.url);
  return label && url ? { label, url } : null;
}

export const pad2 = (i: number) => String(i + 1).padStart(2, "0");
