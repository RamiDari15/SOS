"use client";

import { FormEvent, Fragment, ReactNode, useEffect, useId, useRef, useState } from "react";
import { Rich, fill, link, str } from "./lib/content";
import formsText from "../content/forms.json";
import { Arrow } from "./Interior";
import { CONTACT_TOPICS, FormType, HONEYPOT_FIELD, MEMBER_ROLES, ORG_EMAIL, ORG_NAME, buildMailto } from "./lib/forms";

/* ---------- editable wording (/admin -> Forms, content/forms.json) ---------- */

type FieldText = { label?: string; placeholder?: string; hint?: string };
type FormKey = "contact" | "join" | "start" | "newsletter" | "donate";
const TEXT = formsText as unknown as Record<FormKey, Record<string, unknown> & { fields?: Record<string, FieldText> }> & { messages?: Record<string, string> };
/** Words for one form: t("button"), with {placeholders} filled from `vars`. Falls back to `fallback` if emptied. */
export function formText(form: FormKey, key: string, fallback = "", vars: Record<string, string> = {}) {
  return fill(str(TEXT[form]?.[key]) || fallback, vars);
}
/** Label, placeholder and hint for one field. */
export function fieldText(form: FormKey, name: string, label: string, placeholder = "") {
  const f = TEXT[form]?.fields?.[name] ?? {};
  return { label: str(f.label) || label, placeholder: str(f.placeholder) || placeholder, hint: str(f.hint) };
}
const msg = (key: string, fallback: string) => str(TEXT.messages?.[key]) || fallback;

/** Text where {email} becomes a link to the address all forms go to. */
export function WithEmail({ text, subject }: { text: string; subject?: string }) {
  const parts = text.split("{email}");
  const href = `mailto:${ORG_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  return <>{parts.map((part, i) => <Fragment key={i}>{i > 0 && <a href={href}>{ORG_EMAIL}</a>}{part}</Fragment>)}</>;
}

/** An input/textarea label using the editable wording. */
function Field({ form, name, label, placeholder, children }: { form: FormKey; name: string; label: string; placeholder?: string; children: (t: { placeholder: string }) => ReactNode }) {
  const t = fieldText(form, name, label, placeholder);
  return <label><span>{t.label}</span>{children({ placeholder: t.placeholder })}</label>;
}

/* ---------- shared submission logic ---------- */

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; fields: Record<string, string> }
  | { kind: "invalid" }
  | { kind: "fallback"; mailto: string; reason: "not_configured" | "rate_limited" | "failed" };

function readFields(form: HTMLFormElement): Record<string, string> {
  const out: Record<string, string> = {};
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string") out[key] = value;
  });
  return out;
}

function trimmed(fields: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields)) if (k !== HONEYPOT_FIELD && v.trim()) out[k] = v.trim();
  return out;
}

export function useFormSubmission(type: FormType) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const uid = useId();
  const inFlight = useRef(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // The button stays focusable while sending (aria-disabled), so guard repeat submits here.
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      await send(e.currentTarget);
    } finally {
      inFlight.current = false;
    }
  }

  async function send(form: HTMLFormElement) {
    const fields = readFields(form);
    setStatus({ kind: "submitting" });
    setFieldErrors({});
    let res: Response | null = null;
    try {
      res = await fetch("/api/forms", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ type, fields, page: window.location.pathname }),
      });
    } catch {
      res = null;
    }
    if (res?.ok) {
      setStatus({ kind: "success", fields: trimmed(fields) });
      return;
    }
    let payload: { error?: string; fieldErrors?: Record<string, string> } = {};
    try {
      payload = res ? await res.json() : {};
    } catch {
      payload = {};
    }
    if (res?.status === 400 && payload.fieldErrors && Object.keys(payload.fieldErrors).length) {
      setFieldErrors(payload.fieldErrors);
      setStatus({ kind: "invalid" });
      const first = form.querySelector<HTMLElement>(`[name="${Object.keys(payload.fieldErrors)[0]}"]`);
      first?.focus();
      return;
    }
    setStatus({
      kind: "fallback",
      mailto: buildMailto(type, trimmed(fields)),
      reason: payload.error === "not_configured" ? "not_configured" : payload.error === "rate_limited" ? "rate_limited" : "failed",
    });
  }

  /** Props that wire an input to its error message, and to its hint when `withHint` is set (render it with hintFor). */
  function fieldProps(name: string, withHint = false) {
    const err = fieldErrors[name];
    const describedBy = [withHint ? `${uid}-${name}-hint` : "", err ? `${uid}-${name}-err` : ""].filter(Boolean).join(" ");
    return {
      name,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": describedBy || undefined,
    } as const;
  }

  function hintFor(name: string, text: string) {
    return <small className="field-hint" id={`${uid}-${name}-hint`}>{text}</small>;
  }

  function errorFor(name: string) {
    const err = fieldErrors[name];
    return err ? <em className="field-error" id={`${uid}-${name}-err`}>{err}</em> : null;
  }

  function reset() {
    setStatus({ kind: "idle" });
    setFieldErrors({});
  }

  return { status, onSubmit, fieldProps, errorFor, hintFor, reset };
}

export function Honeypot() {
  return (
    <div className="form-hp" aria-hidden="true">
      <label>
        Leave this field empty
        <input name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="new-password" data-lpignore="true" data-1p-ignore="" defaultValue="" />
      </label>
    </div>
  );
}

/** Live region inside the form: submitting / validation / fallback messages. */
export function FormStatus({ status }: { status: Status }) {
  let content: ReactNode = null;
  if (status.kind === "submitting") content = <p>{msg("sending", "Sending…")}</p>;
  if (status.kind === "invalid") content = <p>{msg("invalid", "Please fix the highlighted fields and try again.")}</p>;
  if (status.kind === "fallback")
    content = (
      <>
        <p>
          <strong>{status.reason === "not_configured" ? msg("notConfigured", "Online submissions aren’t switched on yet.") : status.reason === "rate_limited" ? msg("rateLimited", "Too many submissions from this connection. Please wait a minute.") : msg("failed", "We couldn’t send your submission.")}</strong>{" "}
          {msg("fallback", "Nothing you typed has been lost. Send it to us by email instead. The message is already filled in.")}
        </p>
        <a className="pill pill-green form-fallback-link" href={status.mailto}>
          {fill(msg("emailButton", "Email {email}"), { email: ORG_EMAIL })} <Arrow />
        </a>
      </>
    );
  return (
    <div className={`form-status${status.kind === "fallback" ? " is-error" : ""}`} role="status" aria-live="polite">
      {content}
    </div>
  );
}

export function SuccessPanel({ title, children, again, onAgain, className = "" }: { title: string; children: ReactNode; again: string; onAgain: () => void; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    // No live region here: focus moves to the heading, which announces the result once.
    <div className={`form-success ${className}`}>
      <span aria-hidden="true">✓</span>
      <h2 ref={ref} tabIndex={-1}>{title}</h2>
      <p>{children}</p>
      <button type="button" onClick={onAgain}>{again}</button>
    </div>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button className="pill pill-green" type="submit" aria-disabled={busy || undefined}>
      {busy ? msg("sending", "Sending…") : children} {!busy && <Arrow />}
    </button>
  );
}

/* ---------- contact ---------- */

/** `initialTopic` comes from `?topic=` on the server (see topicFromParam), so the right option renders on first paint. */
export function ContactForm({ initialTopic = "" }: { initialTopic?: string }) {
  const { status, onSubmit, fieldProps, errorFor, reset } = useFormSubmission("contact");
  const [topic, setTopic] = useState(initialTopic);
  const busy = status.kind === "submitting";

  if (status.kind === "success")
    return (
      <div id="contact-form">
        <SuccessPanel title={formText("contact", "successTitle", "Message received.")} again={formText("contact", "againButton", "Send another")} onAgain={reset}>
          {formText("contact", "successText", `Thank you for reaching out. The ${ORG_NAME} team will follow up at the email you provided.`)}
        </SuccessPanel>
      </div>
    );

  return (
    <form className="contact-form cool-form" id="contact-form" onSubmit={onSubmit} aria-busy={busy}>
      <div className="form-heading"><span>{formText("contact", "boxLabel")}</span><b>{formText("contact", "boxNumber")}</b></div>
      <Field form="contact" name="name" label="Name" placeholder="Your full name">{t => <><input {...fieldProps("name")} autoComplete="name" placeholder={t.placeholder} required maxLength={120} />{errorFor("name")}</>}</Field>
      <Field form="contact" name="email" label="Email" placeholder="you@school.edu">{t => <><input {...fieldProps("email")} type="email" autoComplete="email" placeholder={t.placeholder} required maxLength={254} />{errorFor("email")}</>}</Field>
      <label>
        <span>{fieldText("contact", "topic", "What can we help with?").label}</span>
        <select {...fieldProps("topic")} required value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="" disabled>{fieldText("contact", "topic", "", "Select one").placeholder}</option>
          {CONTACT_TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
        {errorFor("topic")}
      </label>
      <Field form="contact" name="message" label="Message" placeholder="Tell us what you want to build…">{t => <><textarea {...fieldProps("message")} rows={6} placeholder={t.placeholder} required maxLength={5000} />{errorFor("message")}</>}</Field>
      <Honeypot />
      <SubmitButton busy={busy}>{formText("contact", "button", "Send message")}</SubmitButton>
      <FormStatus status={status} />
      <p className="form-fineprint"><WithEmail text={formText("contact", "fineprint", "Messages are directed to {email}.")}/></p>
    </form>
  );
}

/* ---------- get involved: join / start a chapter ---------- */

function MovementForm({ mode }: { mode: "member" | "chapter" }) {
  const { status, onSubmit, fieldProps, errorFor, reset } = useFormSubmission(mode);
  const busy = status.kind === "submitting";
  const member = mode === "member";
  const f: FormKey = member ? "join" : "start";

  if (status.kind === "success")
    return (
      <SuccessPanel className="application-success" title={formText(f, "successTitle", "Interest received.")} again={formText(f, "againButton", "Submit another")} onAgain={reset}>
        {formText(f, "successText", `Thank you for stepping forward. The ${ORG_NAME} team will follow up at the email you provided.`)}
      </SuccessPanel>
    );

  return (
    <form className="cool-form application-form" onSubmit={onSubmit} aria-busy={busy} aria-label={member ? "Join a chapter" : "Start a chapter"}>
      <div className="form-heading"><span>{formText(f, "boxLabel", member ? "Member interest" : "Chapter starter")}</span><b>{formText(f, "boxNumber")}</b></div>
      <div className="form-row">
        <Field form={f} name="name" label="Name" placeholder="Your full name">{t => <><input {...fieldProps("name")} autoComplete="name" required maxLength={120} placeholder={t.placeholder} />{errorFor("name")}</>}</Field>
        <Field form={f} name="email" label="Email" placeholder="you@school.edu">{t => <><input {...fieldProps("email")} autoComplete="email" required maxLength={254} type="email" placeholder={t.placeholder} />{errorFor("email")}</>}</Field>
      </div>
      <div className="form-row">
        <Field form={f} name="school" label="School" placeholder="University or institution">{t => <><input {...fieldProps("school")} autoComplete="organization" required maxLength={160} placeholder={t.placeholder} />{errorFor("school")}</>}</Field>
        {member
          ? <Field form={f} name="major" label="Major / field" placeholder="What do you study?">{t => <><input {...fieldProps("major")} required maxLength={160} placeholder={t.placeholder} />{errorFor("major")}</>}</Field>
          : <Field form={f} name="region" label="State / region" placeholder="Where are you organizing?">{t => <><input {...fieldProps("region")} autoComplete="address-level1" required maxLength={160} placeholder={t.placeholder} />{errorFor("region")}</>}</Field>}
      </div>
      {member ? (
        <>
          <label>
            <span>{fieldText(f, "role", "How would you like to participate?").label}</span>
            <select {...fieldProps("role")} required defaultValue="">
              <option value="" disabled>{fieldText(f, "role", "", "Choose a role").placeholder}</option>
              {MEMBER_ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
            {errorFor("role")}
          </label>
          <Field form={f} name="affiliations" label="Existing student organizations" placeholder="Optional — list any affiliations">{t => <><input {...fieldProps("affiliations")} maxLength={500} placeholder={t.placeholder} />{errorFor("affiliations")}</>}</Field>
        </>
      ) : (
        <>
          <Field form={f} name="phone" label="Phone number" placeholder="(000) 000-0000">{t => <><input {...fieldProps("phone")} autoComplete="tel" required maxLength={40} type="tel" placeholder={t.placeholder} />{errorFor("phone")}</>}</Field>
          <Field form={f} name="why" label="Why this campus, why now?" placeholder="Tell us about student interest and what you hope to build.">{t => <><textarea {...fieldProps("why")} required maxLength={3000} rows={4} placeholder={t.placeholder} />{errorFor("why")}</>}</Field>
        </>
      )}
      <Field form={f} name="notes" label="Anything else we should know?" placeholder="Experience, goals, accessibility needs, or questions">{t => <><textarea {...fieldProps("notes")} maxLength={3000} rows={4} placeholder={t.placeholder} />{errorFor("notes")}</>}</Field>
      <Honeypot />
      <SubmitButton busy={busy}>{formText(f, "button", "Submit interest")}</SubmitButton>
      <FormStatus status={status} />
      <p className="form-fineprint"><WithEmail text={formText(f, "fineprint", "Questions about applying? Email {email}.")}/></p>
    </form>
  );
}

/** `initialMode` comes from `?form=` on the server (see modeFromParam), so the right form renders on first paint. */
export function MovementForms({ initialMode = "member", label, heading, body }: { initialMode?: "member" | "chapter"; label?: string; heading?: string; body?: string }) {
  const [mode, setMode] = useState<"member" | "chapter">(initialMode);
  return (
    <section className="application-zone" id="apply">
      <div className="application-intro">
        <p className="overline">{label ?? "Take the next step"}</p>
        <h2>{heading ? <Rich text={heading}/> : <>Turn intention<br />into action.</>}</h2>
        <p>{body ?? `Tell us about your campus, your interests, and how you want to contribute. The ${ORG_NAME} team will help connect you with the right next step.`}</p>
        <div className="form-tabs" role="group" aria-label="Choose a form">
          <button type="button" className={mode === "member" ? "active" : ""} aria-pressed={mode === "member"} onClick={() => setMode("member")}>{formText("join", "tab", "Join a chapter")}</button>
          <button type="button" className={mode === "chapter" ? "active" : ""} aria-pressed={mode === "chapter"} onClick={() => setMode("chapter")}>{formText("start", "tab", "Start a chapter")}</button>
        </div>
      </div>
      <MovementForm key={mode} mode={mode} />
    </section>
  );
}

/* ---------- monthly newsletter signup ---------- */

const newsletterLink = link(TEXT.newsletter?.successLink);

export function NewsletterForm() {
  const { status, onSubmit, fieldProps, errorFor, hintFor, reset } = useFormSubmission("newsletter");
  const busy = status.kind === "submitting";

  if (status.kind === "success") {
    const { firstName, email } = status.fields;
    return (
      <SuccessPanel className="newsletter-success" title={firstName ? formText("newsletter", "successTitle", "You’re on the list, {firstName}.", { firstName }) : "You’re on the list."} again={formText("newsletter", "againButton", "Subscribe another email")} onAgain={reset}>
        {formText("newsletter", "successText", `We’ll email {email} when the ${ORG_NAME} newsletter goes out.`, { email: email || "you" })}{newsletterLink && <> <a href={newsletterLink.url}>{newsletterLink.label}</a>.</>}
      </SuccessPanel>
    );
  }

  return (
    <form className="cool-form newsletter-form" id="subscribe" onSubmit={onSubmit} aria-busy={busy} aria-label="Subscribe to the monthly newsletter">
      <div className="form-heading"><span>{formText("newsletter", "boxLabel", "Monthly newsletter")}</span><b>{formText("newsletter", "boxNumber")}</b></div>
      <Field form="newsletter" name="email" label="Email address" placeholder="you@school.edu">{t => <><input {...fieldProps("email")} autoComplete="email" required maxLength={254} type="email" placeholder={t.placeholder} />{errorFor("email")}</>}</Field>
      <div className="form-row">
        <Field form="newsletter" name="firstName" label="First name" placeholder="First name">{t => <><input {...fieldProps("firstName")} autoComplete="given-name" required maxLength={80} placeholder={t.placeholder} />{errorFor("firstName")}</>}</Field>
        <Field form="newsletter" name="lastName" label="Last name" placeholder="Last name">{t => <><input {...fieldProps("lastName")} autoComplete="family-name" required maxLength={80} placeholder={t.placeholder} />{errorFor("lastName")}</>}</Field>
      </div>
      <Field form="newsletter" name="school" label="School / chapter" placeholder="e.g. UCLA">{t => <><input {...fieldProps("school", true)} autoComplete="organization" maxLength={160} placeholder={t.placeholder} />{hintFor("school", fieldText("newsletter", "school", "").hint || "Optional. Helps us connect you with your campus chapter.")}{errorFor("school")}</>}</Field>
      <label className="check"><input {...fieldProps("consent")} type="checkbox" required /><span>{fieldText("newsletter", "consent", `I want monthly updates from ${ORG_NAME}.`).label}</span></label>
      {errorFor("consent")}
      <Honeypot />
      <SubmitButton busy={busy}>{formText("newsletter", "button", "Subscribe")}</SubmitButton>
      <FormStatus status={status} />
      <p className="form-fineprint"><WithEmail subject="Unsubscribe" text={formText("newsletter", "fineprint", `We use your email only to send ${ORG_NAME} updates. We never sell or share it. To unsubscribe, email {email} with “Unsubscribe”.`)}/></p>
    </form>
  );
}
