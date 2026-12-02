"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { copy, type Locale } from "@/domain/catalog";

export function DirectInquiry({locale, audit, recipient}: {locale: Locale; audit: boolean; recipient: string}) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const id = useRef("");
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    id.current ||= crypto.randomUUID();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/inquiries", {method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({...data, locale, topic: audit ? "audit" : "implementation", reference: id.current})});
      if (response.status === 429) { setError(t("Please try again in an hour or email Maxim.", "Încearcă din nou peste o oră sau scrie-i lui Maxim prin e-mail.")); return; }
      if (!response.ok) throw new Error();
      const {reference} = await response.json();
      if (reference !== id.current) throw new Error();
      setReceipt(reference);
    } catch { setError(t("We could not confirm receipt. Try again or email Maxim.", "Nu am putut confirma primirea. Reîncearcă sau scrie-i lui Maxim prin e-mail.")); }
    finally { setPending(false); }
  }
  if (receipt) return <div className="glass form-panel stack" role="status"><h2>{t("Your request is in the blen. inbox.", "Cererea ta a ajuns la blen.")}</h2><p>{t("Your reference", "Numărul cererii")} <code>{receipt}</code></p></div>;
  return <form className="glass form-panel stack" onSubmit={submit} onChange={()=>{id.current = ""; setError("");}}>
    <h2>{t("Tell Maxim about the task", "Descrie-i lui Maxim activitatea ta")}</h2>
    <fieldset disabled={pending} className="direct-fields">
      <label>{t("Your name", "Numele tău")}<input name="name" autoComplete="name" required maxLength={100}/></label>
      <label>{t("Reply email", "E-mail de răspuns")}<input type="email" name="email" autoComplete="email" required maxLength={160}/></label>
      <label hidden>Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <label>{t("What do you do repeatedly, and what would you like to have ready?", "Ce faci în mod repetat și ce ai vrea să ai gata la final?")}<textarea name="message" rows={5} required minLength={10} maxLength={1200}/></label>
    </fieldset>
    <p>{t("Use an anonymized example. Your message goes to the private blen. project inbox.", "Folosește un exemplu anonimizat. Mesajul ajunge în registrul privat de cereri blen.")} <Link href={`/${locale}/privacy`}>{t("Privacy information", "Informații despre confidențialitate")}</Link></p>
    {error && <p role="alert">{error}</p>}
    <div className="button-row"><button type="submit" className="button button-primary" disabled={pending}>{pending ? t("Sending…","Se trimite…") : t("Send request", "Trimite cererea")}</button><a className="text-link" href={`mailto:${recipient}`}>{t("Email Maxim", "Scrie-i prin e-mail")}</a></div>
  </form>;
}
