import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { copy, services, type Locale } from "@/domain/catalog";
import { method, pillars } from "@/domain/service-pillars";
import { tagline } from "@/domain/site-config";
import { ExampleSet, ExploreIndex } from "./examples";
import { ImplementationOffers } from "./implementation-offers";
import { ToolOrbit } from "./tool-orbit";
import { SystemsVisual } from "./systems-visual";
import { AutomationStack } from "./automation-stack";
import { HomeMotion } from "./motion/home-motion";

export function Intro({ tag, title, description, children }: { tag: string; title: string; description?: string; children?: React.ReactNode }) {
  return <section className="page-intro"><p className="eyebrow">{tag}</p><h1>{title}</h1>{description&&<p className="lede">{description}</p>}{children}</section>;
}

export function ServiceGrid({ locale }: { locale: Locale }) {
  return <div className="service-grid">{services.map(service => <Link key={service.slug} className="service-card glass" href={`/${locale}/services/${service.slug}`}>
    <div className="service-top"><span className="tool-icon"><Image src={service.icon} alt="" fill sizes="58px" unoptimized /></span><ArrowUpRight size={18} aria-hidden /></div>
    <h3>{copy(locale, service.title)}</h3>
    <p>{copy(locale, service.description)}</p>
    <p className="service-technology">{copy(locale, ["Built with", "Folosim"])} <strong>{copy(locale, service.technology)}</strong></p>
  </Link>)}</div>;
}

const fragments = [
  { title:["Approval handoff","Predarea spre aprobare"], parts:[["Current: owner undefined","Acum: fără responsabil"],["Proposed: operations lead","Propus: responsabilul de operațiuni"],["Record: decision + reason","Evidență: decizie + motiv"]] },
  { title:["Document routing rule","Regulă de distribuire"], parts:[["Missing field → ask for details","Câmp lipsă → solicită detalii"],["Unclear result → human review","Rezultat incert → verificare umană"],["Verified result → register","Rezultat verificat → registru"]] },
  { title:["Request to interface","Din cerere în interfață"], parts:[["Input: request ID + status","Intrare: ID cerere + stare"],["API: validate and transfer","API: validează și transferă"],["UI: show status or retry","Interfață: afișează starea sau reîncearcă"]] },
] as const;

export function ServiceArtifact({locale,index}: {locale:Locale; index:number}) {
  const fragment=fragments[index];
  return <div className="service-artifact" data-layout={index}>
    <span className="preview-badge">{copy(locale,["Illustrative excerpt","Fragment ilustrativ"])}</span>
    <strong>{copy(locale,fragment.title)}</strong>
    <ul>{fragment.parts.map(part=><li key={part[0]}>{copy(locale,part)}</li>)}</ul>
  </div>;
}

export function PillarGrid({ locale }: { locale: Locale }) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const deliverables = [
    ["Leave with a process map, named owners and priorities for improvement.","Primești o hartă a procesului, responsabilități clare și priorități de îmbunătățire."],
    ["Give your team a repeatable workflow with a clear path for exceptions.","Echipa primește un flux repetabil, cu pași clari pentru excepții."],
    ["Get a focused application with a defined data exchange and clear failure states.","Primești o aplicație bine delimitată, cu un schimb de date clar și stări de eroare utile."],
  ] as const;
  return <div className="service-rows">{pillars.map((pillar,index) =>
    <article className="service-row" key={pillar.slug}>
      <span className="service-number" aria-hidden>{String(index+1).padStart(2,"0")}</span>
      <div className="service-story"><h3>{copy(locale,pillar.title)}</h3><p>{copy(locale,pillar.intro)}</p><p>{copy(locale,deliverables[index])}</p>
        <Link className="text-link" href={`/${locale}/services/${pillar.slug}`}>{t("Explore","Vezi")} {copy(locale,pillar.title).toLocaleLowerCase(locale)}<ArrowUpRight size={16} aria-hidden /></Link>
      </div>
      <ServiceArtifact locale={locale} index={index} />
    </article>
  )}</div>;
}

const decisions = [
  { output:["Current process map","Harta procesului actual"], client:["Agree which workflow to examine.","Stabilești ce flux analizăm."] },
  { output:["Proposed flow and requirements","Flux propus și cerințe"], client:["Agree who owns each decision and what to record.","Stabilești cine decide și ce se consemnează."] },
  { output:["Working implementation and test scenarios","Soluție funcțională și scenarii de test"], client:["Test with real scenarios before wider use.","Testezi cu scenarii reale înainte de utilizarea extinsă."] },
  { output:["Findings and a prioritized improvement list","Concluzii și o listă de îmbunătățiri"], client:["Choose which adjustments to make next.","Alegi ce ajustăm în continuare."] },
] as const;

export function Methodology({ locale }: { locale: Locale }) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  return <ol className="methodology-grid">{method.map(({ title, detail }, index) => <li key={title[0]}>
    <span className="method-index" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
    <div><h3>{copy(locale,title)}</h3><p>{copy(locale,detail)}</p></div>
    <dl><div><dt>{t("Deliverable","Livrabil")}</dt><dd>{copy(locale,decisions[index].output)}</dd></div><div><dt>{t("Your decision","Decizia ta")}</dt><dd>{copy(locale,decisions[index].client)}</dd></div></dl>
  </li>)}</ol>;
}

export function SolutionGrid({ locale }: { locale: Locale }) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  return <><ExampleSet locale={locale}/><section className="section editorial-section"><h2>{t("Explore the work","Explorează instrumentele")}</h2><ExploreIndex locale={locale}/></section></>;
}

export function InquiryClose({locale, illustrated = false}: {locale:Locale; illustrated?: boolean}) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  return <section className="final-cta">
    {illustrated && <svg className="closing-waves" aria-hidden="true" focusable="false" viewBox="0 0 640 240" preserveAspectRatio="none">
      {Array.from({ length: 10 }, (_, i) => <path key={i} pathLength="1" fill="none"
        d={`M-12 ${244-i*6} C240 ${228-i*12} 252 ${-90+i*18} 650 ${10+i*6}`}
        style={{ animationDelay: `${i*55}ms` }} />)}
    </svg>}
    <div><h2>{t("What would you like to improve?","Ce ai vrea să îmbunătățești?")}</h2><p>{t("Tell us how the work happens today and what you’d like to change.","Spune-ne cum lucrezi acum și ce vrei să schimbi.")}</p></div>
    <div className="close-actions"><Link className="button button-primary" href={`/${locale}/contact?engagement=implementation`}>{t("Discuss a project","Discută un proiect")}<ArrowRight size={17} aria-hidden /></Link>
    <Link className="text-link" href={`/${locale}/contact`}>{t("Request a process audit","Solicită un audit de proces")}</Link></div>
  </section>;
}

export function Home({ locale }: { locale: Locale }) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  return <HomeMotion>
    <section className="blen-opening">
      <div className="opening-copy">
        <p className="blen-tagline"><span aria-hidden />{copy(locale, tagline)}</p>
        <h1><span>{t("Make work clearer.","Procese clare.")}</span>{" "}<span>{t("Build what helps.","Soluții utile.")}</span></h1>
        <p className="hero-description">{t("We simplify approvals, automate Excel reports and build AI agents that answer questions from your documents. For teams, independent professionals and individuals.","Simplificăm aprobările, automatizăm rapoartele Excel și construim agenți AI care răspund pe baza documentelor tale. Pentru echipe, profesioniști independenți și persoane fizice.")}</p>
        <div className="button-row"><Link className="button button-primary" href={`/${locale}/contact?engagement=implementation`}>{t("Discuss a project","Discută un proiect")}<ArrowRight size={17} aria-hidden /></Link><a className="text-link" href="#request-workflow">{t("See one workflow","Vezi exemplul")}<ArrowDown size={16} aria-hidden /></a></div>
        <div className="opening-links">
          <Link className="audit-link" href={`/${locale}/contact`}>{t("Start with a process audit","Începe cu un audit de proces")}</Link>
          <Link className="audit-link" href="#pricing">{t("View prices","Vezi prețurile")}</Link>
        </div>
      </div>
      <AutomationStack locale={locale} />
    </section>
    <SystemsVisual locale={locale}/>
    <ToolOrbit locale={locale}/>
    <ImplementationOffers locale={locale} illustrated/>
    <section className="editorial-section" id="services">
      <div className="editorial-heading"><h2>{t("What we improve","Ce putem îmbunătăți")}</h2><p>{t("Start with the work. Choose the tools once the process and responsibilities are clear.","Începem cu activitatea ta. Alegem instrumentele după ce procesul și responsabilitățile sunt clare.")}</p></div>
      <PillarGrid locale={locale}/>
    </section>
    <section className="editorial-section method-section">
      <div className="editorial-heading"><h2>{t("How we work","Cum lucrăm")}</h2><p>{t("You can start with a paid audit of one workflow and a call to review the findings. We scope and quote implementation separately.","Poți începe cu un audit contra cost al unui flux și un apel despre concluzii. Stabilim și ofertăm implementarea separat.")}</p></div>
      <Methodology locale={locale}/>
    </section>
    <section className="editorial-section">
      <div className="editorial-heading"><h2>{t("What could change","Ce s-ar putea schimba")}</h2></div>
      <ExampleSet locale={locale} illustrated/>
    </section>
    <section className="editorial-section">
      <div className="editorial-heading"><h2>{t("Explore the work","Explorează instrumentele")}</h2></div>
      <ExploreIndex locale={locale}/>
    </section>
    <InquiryClose locale={locale} illustrated/>
  </HomeMotion>;
}
