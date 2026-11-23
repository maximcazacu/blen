"use client";

import { useId, useRef, useState } from "react";
import { copy,type Locale } from "@/domain/catalog";

export function DraftText({locale,to,subject,body}: {locale:Locale;to:string;subject:string;body:string}) {
  const [message,setMessage]=useState("");
  const text=useRef<HTMLTextAreaElement>(null);
  const textId=useId();
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const draft=`${t("To","Către")}: ${to}\n${t("Subject","Subiect")}: ${subject}\n\n${body}`;
  return <details className="draft-text">
    <summary>{t("Email app didn’t open? Copy the draft","Nu s-a deschis aplicația de e-mail? Copiază ciorna")}</summary>
    <label htmlFor={textId}>{t("Draft text","Textul ciornei")}</label><textarea id={textId} rows={6} readOnly value={draft} ref={text}/>
    <button className="button button-secondary" type="button" onClick={async()=>{
      try {
        await navigator.clipboard.writeText(draft);
        setMessage(t("Draft copied.","Ciorna a fost copiată."));
      } catch {
        text.current?.focus();
        text.current?.select();
        setMessage(t("Copy the selected text.","Copiază textul selectat."));
      }
    }}>{t("Copy draft text","Copiază textul ciornei")}</button>
    <p role="status">{message}</p>
  </details>;
}
