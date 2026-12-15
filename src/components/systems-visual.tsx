"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ClipboardCheck, ListFilter, Mail, Pause, Play, RotateCcw, UserRound } from "lucide-react";
import { copy, type Locale } from "@/domain/catalog";
import { FluidIndicator } from "./motion/fluid-indicator";

const stages = [
  { label: ["Request","Cerere"], title: ["One request, two sources","O cerere, două surse"], change: ["An email and a spreadsheet row become one equipment request.","Un e-mail și un rând din Excel devin o singură cerere de echipament."], owner: ["The requester supplies the equipment details.","Solicitantul completează datele echipamentului."], record: ["Reference REQ-014 and links to both sources.","Referința REQ-014 și legături către ambele surse."] },
  { label: ["Rules","Reguli"], title: ["Send it to the right person","Cererea ajunge la persoana potrivită"], change: ["Required fields are checked. The request needs a review.","Câmpurile obligatorii sunt verificate. Cererea trebuie aprobată."], owner: ["The agreed equipment policy determines the route.","Regulile pentru echipamente stabilesc cui îi revine cererea."], record: ["Required fields complete. Reason for referral: equipment approval.","Câmpuri complete. Motivul trimiterii: aprobarea echipamentului."] },
  { label: ["Human review","Decizie umană"], title: ["A named role makes the decision","Decizia are un responsabil clar"], change: ["The reviewer can approve the request or return it with a reason.","Responsabilul poate aproba cererea sau o poate returna cu un motiv."], owner: ["The operations lead reviews the request.","Responsabilul de operațiuni verifică cererea."], record: ["The decision and a short reason stay with the request.","Decizia și motivul rămân în istoricul cererii."] },
  { label: ["Record","Evidență"], title: ["The decision is traceable","Decizia poate fi urmărită"], change: ["The reviewed outcome is added to the equipment register.","Rezultatul verificării este adăugat în registrul de echipamente."], owner: ["The workflow records the reviewer’s decision.","Fluxul consemnează decizia responsabilului."], record: ["Approved in this example. The register keeps the owner and decision history.","Aprobată în acest exemplu. Registrul păstrează responsabilul și istoricul deciziei."] },
] as const;

export function SystemsVisual({ locale }: { locale: Locale }) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const [selected, setSelected] = useState(2);
  const [playback, setPlayback] = useState<"idle" | "playing" | "paused" | "review" | "complete">("idle");
  const [inView, setInView] = useState(true);
  const section = useRef<HTMLElement>(null);
  const current = stages[selected];
  const StageIcon = [Mail, ListFilter, UserRound, ClipboardCheck][selected];

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer?.observe(element);
    const onVisibility = () => {
      if (document.hidden) setPlayback(previous => previous === "playing" ? "paused" : previous);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer?.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  useEffect(() => {
    if (playback !== "playing") return;
    if (!inView || document.hidden) {
      setPlayback("paused");
      return;
    }
    const timer = window.setTimeout(() => {
      const next = selected + 1;
      setSelected(next);
      if (next === 2) setPlayback("review");
      if (next === 3) setPlayback("complete");
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [inView, playback, selected]);

  function start() {
    setSelected(0);
    setPlayback("playing");
  }

  return <section className="request-example" id="request-workflow" aria-labelledby="request-heading" ref={section}>
    <div className="request-top">
      <h2 id="request-heading">{t("One request in view", "O cerere, de la început la final")}</h2>
      <span className="preview-badge">{t("Illustrative workflow", "Flux ilustrativ")}</span>
    </div>
    <div className="request-board" data-stage={selected}>
      <div className="request-track fluid-selection" aria-label={t("Request stages", "Etapele cererii")}>
        <FluidIndicator
          activeSelector=':scope > button[aria-pressed="true"]'
          contentSelector=":scope > .request-paper .request-record, :scope > .request-paper .request-inspection > dl"
        />
        {stages.map((stage, index) => <button type="button" aria-pressed={selected === index} key={stage.label[0]} onClick={() => {
          setSelected(index);
          setPlayback("idle");
        }}><span className="request-junction" aria-hidden /><span>{copy(locale, stage.label)}</span></button>)}
      </div>
      <div className="request-paper" role="status" aria-live="polite">
        <div className="request-record">
          <div className="record-identity">
            <span className="record-symbol" key={selected} aria-hidden><StageIcon size={22} /></span>
            <span className="record-reference">REQ-014</span>
          </div>
          <div>
            <p className="record-kind">{t("Equipment request", "Cerere de echipament")}</p>
            <h3>{copy(locale, current.title)}</h3>
          </div>
        </div>
        <div className="request-inspection">
          <dl>
            <div><dt>{t("What changes","Ce se schimbă")}</dt><dd>{copy(locale,current.change)}</dd></div>
            <div><dt>{t("Who decides","Cine decide")}</dt><dd>{copy(locale,current.owner)}</dd></div>
            <div><dt>{t("What is recorded","Ce se consemnează")}</dt><dd>{copy(locale,current.record)}</dd></div>
          </dl>
        </div>
      </div>
      <div className="request-controls">
        {playback === "review" ? <>
          <button className="button button-primary" type="button" onClick={() => { setSelected(3); setPlayback("complete"); }}><Check size={17} aria-hidden />{t("Continue example approval", "Continuă aprobarea din exemplu")}</button>
          <p>{t("This choice only advances the illustration.", "Această alegere continuă doar exemplul.")}</p>
        </> : <>
          <button className="button button-secondary" type="button" onClick={() => {
            if (playback === "playing") setPlayback("paused");
            else if (playback === "paused") setPlayback("playing");
            else start();
          }}>{playback === "playing" ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            {playback === "playing" ? t("Pause","Pauză") : playback === "paused" ? t("Resume","Reia") : playback === "complete" ? t("Replay","Redă din nou") : t("Follow this request","Urmărește cererea")}
          </button>
          {playback === "paused" && <button className="text-link" type="button" onClick={start}><RotateCcw size={16} aria-hidden />{t("Replay from the start","Reia de la început")}</button>}
          {playback === "idle" && <p>{t("Select a stage to inspect the working record.", "Selectează o etapă pentru a vedea ce se consemnează.")}</p>}
        </>}
      </div>
    </div>
  </section>;
}
