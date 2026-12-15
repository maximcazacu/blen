"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { copy, type Locale } from "@/domain/catalog";
import { opsName } from "@/domain/site-config";
import { ExampleJourney } from "./motion/glass-scenes";
import { FluidIndicator } from "./motion/fluid-indicator";

export const examples = [
  { title: ["Approvals with a named owner","Aprobări cu un responsabil clar"], source: ["Requests arrive in email and Excel.","Cererile vin prin e-mail și Excel."], change: ["Create one request record and assign the approval to the operations lead.","Creează o singură înregistrare și atribuie aprobarea responsabilului de operațiuni."], decision: ["An operations lead reviews exceptions.","Responsabilul de operațiuni verifică excepțiile."], result: ["A shared register keeps the decision and reason.","Un registru comun păstrează decizia și motivul."], path: "services/business-consulting" },
  { title: ["A report from a messy export","Un raport dintr-un export neuniform"], source: ["The same Excel export needs cleaning each week.","Același export Excel trebuie curățat săptămânal."], change: ["Standardize fields, remove duplicate rows and prepare a summary.","Standardizează câmpurile, elimină duplicatele și pregătește sinteza."], decision: ["A reporting owner checks unusual rows.","Responsabilul de raportare verifică rândurile atipice."], result: ["A repeatable report with exceptions kept visible.","Un raport repetabil, cu excepțiile la vedere."], path: "services/excel-automation" },
  { title: ["Requests visible across systems","Cereri vizibile în mai multe sisteme"], source: ["A request is entered twice in different tools.","O cerere este introdusă de două ori în aplicații diferite."], change: ["Exchange the request ID and status through an API.","Transferă identificatorul și starea cererii printr-un API."], decision: ["An operator reviews failed transfers before retrying.","Un operator verifică transferurile eșuate înainte să reîncerce."], result: ["An internal dashboard shows what arrived and what needs attention.","Un tablou intern arată ce a ajuns și ce necesită atenție."], path: "services/software-integrations" },
] as const;

const exampleLinks = {
  "services/business-consulting": ["Map the approval process", "Vezi cum documentăm aprobările"],
  "services/excel-automation": ["Automate Excel reports", "Automatizează rapoartele Excel"],
  "services/software-integrations": ["Connect applications with APIs", "Conectează aplicațiile prin API"],
} as const;

export function ExampleSet({locale, illustrated = false}: {locale: Locale; illustrated?: boolean}) {
  const t = (en: string, ro: string) => copy(locale,[en,ro]);
  return <div className="example-set">{examples.map((example,index) =>
    <article key={example.path} className={index === 0 ? "example-feature" : "example-article"}>
      <div>
        <span className="preview-badge">{t("Illustrative example","Exemplu ilustrativ")}</span>
        {illustrated && <ExampleJourney index={index} />}
        <h3>{copy(locale,example.title)}</h3>
        <p>{copy(locale,example.source)}</p>
        <Link className="text-link" href={`/${locale}/${example.path}`}>
          {copy(locale, exampleLinks[example.path])}<ArrowUpRight size={16} aria-hidden />
        </Link>
      </div>
      <dl>
        <div><dt>{t("Proposed change","Schimbare propusă")}</dt><dd>{copy(locale,example.change)}</dd></div>
        <div><dt>{t("Human decision","Decizie umană")}</dt><dd>{copy(locale,example.decision)}</dd></div>
        <div><dt>{t("Output","Rezultat")}</dt><dd>{copy(locale,example.result)}</dd></div>
      </dl>
    </article>)}</div>;
}

const tools = [
  { path:"builder", name:["Automation Builder","Editor de automatizări"], badge:["Interactive preview","Previzualizare interactivă"], excerpt:["Select worksheet","Selectează foaia"], detail:["Used range → Remove duplicates → Create table","Zonă utilizată → Elimină duplicate → Creează tabel"], result:["Output: Office Script","Rezultat: script Office"] },
  { path:"marketplace", name:["Automation Marketplace","Catalog de automatizări"], badge:["Demo templates","Șabloane demonstrative"], excerpt:["Excel Data Cleanup","Curățare date Excel"], detail:["Remove duplicates and prepare a structured table.","Elimină duplicatele și pregătește un tabel structurat."], result:["Office Script · Installation guide","Script Office · Ghid de instalare"] },
  { path:"ops", name:[opsName,opsName], badge:["Illustrative pilot","Pilot ilustrativ"], excerpt:["Equipment incident","Incident de echipament"], detail:["Classified → Assigned to store lead → Review","Clasificat → Atribuit responsabilului → Verificare"], result:["History: waiting for a human decision","Istoric: în așteptarea unei decizii"] },
] as const;

export function ExploreIndex({locale}: {locale: Locale}) {
  const [selected,setSelected] = useState(0);
  const t = (en: string, ro: string) => copy(locale,[en,ro]);
  const current = tools[selected];
  return <div className="explore-index">
    <div className="explore-items fluid-selection" aria-label={t("Select a preview","Alege o previzualizare")}>
      <FluidIndicator activeSelector=':scope > button[aria-pressed="true"]' contentSelector=":scope > .explore-excerpt > *" />
      {tools.map((item,index)=><button type="button" key={item.path} aria-pressed={selected===index} onClick={()=>setSelected(index)}><strong>{copy(locale,item.name)}</strong><span>{copy(locale,item.badge)}</span></button>)}
    </div>
    <div className="explore-excerpt">
      <div role="status"><span className="preview-badge">{copy(locale,current.badge)}</span><h3>{copy(locale,current.excerpt)}</h3><p>{copy(locale,current.detail)}</p><p className="excerpt-result">{copy(locale,current.result)}</p></div>
      <Link href={`/${locale}/${current.path}`} className="text-link">{t("Open","Deschide")} {copy(locale,current.name)}<ArrowUpRight size={16} aria-hidden /></Link>
    </div>
  </div>;
}
