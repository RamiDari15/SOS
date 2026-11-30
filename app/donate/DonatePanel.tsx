"use client";
import { useState } from "react";
import { FormStatus, Honeypot, SubmitButton, SuccessPanel, WithEmail, fieldText, formText, useFormSubmission } from "../Forms";
import { ORG_NAME } from "../lib/forms";

const DEFAULT_PRESETS = ["25", "50", "100", "250", "500"];

/** Words, amounts and the checkout link are edited in /admin -> Pages -> Donate page (content/pages/donate.json). */
export type DonatePanelText = {
  label: string; heading: string; body: string; amounts: string[]; defaultAmount: string;
  checkoutUrl: string; checkoutLabel: string; statusNote: string; taxNote: string; legalName: string; ein: string;
};

/**
 * Giving panel. There is no online checkout yet, so a gift is sent as a "donation" submission
 * through /api/forms, the same path every other site form uses, and lands in ORG_EMAIL
 * (sos@organize4syria.com). If online delivery isn't configured, the visitor gets a prefilled email instead.
 * When the board has an online checkout link, paste it in /admin -> Pages -> Donate page -> "Online checkout link";
 * it then shows as the main button above this pledge form. The tax-deductibility statement goes in "Tax note".
 */
export function DonatePanel(text: Partial<DonatePanelText>) {
  const PRESETS = text.amounts?.length ? text.amounts : DEFAULT_PRESETS;
  const { status, onSubmit, fieldProps, errorFor, reset } = useFormSubmission("donation");
  const [choice, setChoice] = useState(text.defaultAmount && PRESETS.includes(text.defaultAmount) ? text.defaultAmount : PRESETS[Math.min(1, PRESETS.length - 1)]);
  const [custom, setCustom] = useState("");
  const busy = status.kind === "submitting";
  const isOther = choice === "other";
  const cleanCustom = custom.replace(/[^0-9.]/g, "");
  const customValue = Number.parseFloat(cleanCustom);
  const amount = isOther ? (customValue > 0 ? String(Math.round(customValue * 100) / 100) : "") : choice;
  const amountText = amount ? `$${amount}` : "a gift";

  const legal = <>
    {text.taxNote && <p className="donation-legal">{text.taxNote}</p>}
    <p className="donation-legal">{text.legalName || "STUDENTS ORGANIZE FOR SYRIA INC"} · <span className="nowrap">EIN {text.ein || "81-3410686"}</span></p>
  </>;

  if (status.kind === "success") {
    const { name, email, amount: given } = status.fields;
    const first = name?.split(" ")[0];
    return <div className="donation-panel">
      <SuccessPanel className="donation-success" title={first ? formText("donate", "successTitle", "Thank you, {firstName}.", { firstName: first }) : "Thank you."} again={formText("donate", "againButton", "Make another gift")} onAgain={reset}>
        {formText("donate", "successText", `Your {amount} pledge went to the ${ORG_NAME} team. We’ll email {email} with how to complete your donation.`, { amount: given || "gift", email: email || "you" })}
      </SuccessPanel>
      {legal}
    </div>;
  }

  return <form className="donation-panel donation-form" onSubmit={onSubmit} aria-busy={busy} aria-label="Give to Students Organize For Syria">
    <span>{text.label || "Choose an amount"}</span>
    <h2>{text.heading || "Make an investment in student organizing."}</h2>
    {text.body && <p>{text.body}</p>}
    {text.checkoutUrl && <p><a className="pill pill-green" href={text.checkoutUrl} target="_blank" rel="noreferrer">{text.checkoutLabel || "Give online"} ↗</a></p>}
    <div className="amount-grid" role="group" aria-label="Giving amount">
      {PRESETS.map(v => <button type="button" aria-pressed={choice === v} className={choice === v ? "active" : ""} onClick={() => setChoice(v)} key={v}>${v}</button>)}
      <button type="button" aria-pressed={isOther} className={isOther ? "active" : ""} onClick={() => setChoice("other")}>{formText("donate", "otherButton", "Other")}</button>
    </div>
    {isOther && <label className="amount-other">{fieldText("donate", "amount", "Your amount (USD)").label}<span><b aria-hidden="true">$</b><input type="text" inputMode="decimal" autoComplete="off" value={custom} onChange={e => setCustom(e.target.value)} placeholder={fieldText("donate", "amount", "", "75").placeholder} required autoFocus/></span></label>}
    <input type="hidden" name="amount" value={amount ? `$${amount}` : ""}/>
    {errorFor("amount")}
    <div className="give-fields">
      <label><span>{fieldText("donate", "name", "Name").label}</span><input {...fieldProps("name")} autoComplete="name" required maxLength={120} placeholder={fieldText("donate", "name", "", "Your full name").placeholder}/>{errorFor("name")}</label>
      <label><span>{fieldText("donate", "email", "Email").label}</span><input {...fieldProps("email")} type="email" autoComplete="email" required maxLength={254} placeholder={fieldText("donate", "email", "", "you@example.com").placeholder}/>{errorFor("email")}</label>
      <label className="give-note"><span>{fieldText("donate", "note", "Note (optional)").label}</span><textarea {...fieldProps("note")} rows={2} maxLength={2000} placeholder={fieldText("donate", "note", "", "In honor of someone, a chapter to support, or a question").placeholder}/>{errorFor("note")}</label>
    </div>
    <Honeypot/>
    <div className="give-submit"><SubmitButton busy={busy}>{formText("donate", "button", "Give {amount}", { amount: amountText })}</SubmitButton></div>
    <FormStatus status={status}/>
    <p className="give-alt"><WithEmail subject="Donation inquiry" text={formText("donate", "fineprint", "Sent to our team at {email}.")}/></p>
    {!text.checkoutUrl && text.statusNote && <div className="give-status"><i aria-hidden="true"/><span>{text.statusNote}</span></div>}
    {legal}
  </form>;
}
