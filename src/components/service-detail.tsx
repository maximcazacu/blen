import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { copy, type Locale } from "@/domain/catalog";
import { pillars } from "@/domain/service-pillars";
import { InquiryClose, ServiceArtifact, ServiceGrid } from "./marketing";

export function ServiceDetail({locale, index}: {locale:Locale;index:number}) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const pillar=pillars[index];
  const audit=index===0;
  const target=index===1?"ai-readiness":"systems-integration";
  return <div className="service-detail">
    <div className="service-detail-intro">
      <div className="stack">
        <h1>{copy(locale,pillar.title)}</h1>
        <p className="lede">{copy(locale,pillar.intro)}</p>
        <p>{copy(locale,pillar.approach)}</p>
        <div className="button-row">
          {audit&&<Link className="button button-primary" href={`/${locale}/contact`}>{t("Request a process audit","Solicită un audit de proces")}<ArrowRight size={16} aria-hidden/></Link>}
          <Link className={`button ${audit?"button-secondary":"button-primary"}`} href={`/${locale}/contact?engagement=implementation${audit?"":"&service="+target}`}>{t("Discuss a project","Discută un proiect")}</Link>
        </div>
        {audit&&<Link className="text-link" href={`/${locale}/consulting/business-diagnostic`}>{t("Try the five-step diagnostic","Încearcă diagnosticul în cinci pași")}</Link>}
        <Link className="text-link" href={`/${locale}/consulting/${audit?"process-audit":target}`}>
          {audit?t("What a process audit includes","Ce include un audit de proces"):index===1
            ?t("Assess whether AI fits your workflow","Evaluează dacă AI se potrivește procesului tău")
            :t("Plan a systems integration","Planifică integrarea sistemelor")}
        </Link>
      </div>
      <ServiceArtifact locale={locale} index={index}/>
    </div>
    <section className="editorial-section">
      <div className="editorial-heading"><h2>{audit?t("When an audit helps","Când ajută un audit"):t("Where this helps","Când este util")}</h2><p>{copy(locale,pillar.example)}</p></div>
      <div className="service-deliverables">
        <h3>{t("What the work can produce","Ce poate rezulta din proiect")}</h3>
        <ul className="checks">{pillar.capabilities.map(item=><li key={item[0]}>{copy(locale,item)}</li>)}</ul>
        {audit&&<p>{t("Depending on the agreed scope, the audit can produce a process map, named owners, approval rules and a prioritized improvement plan.","În funcție de scopul agreat, auditul poate livra o hartă a procesului, responsabilități, reguli de aprobare și un plan cu priorități.")}</p>}
      </div>
    </section>
    {audit?<><section className="editorial-section">
      <div className="editorial-heading"><h2>{t("Current and proposed","Situația actuală și cea propusă")}</h2><p>{t("Illustrative comparison of an equipment approval.","Comparație ilustrativă pentru aprobarea unui echipament.")}</p></div>
      <div className="audit-comparison">
        <article><h3>{t("Current handoff","Predare actuală")}</h3><p>{t("The request sits in an email thread. The approval owner and reason are unclear.","Cererea rămâne într-un fir de e-mail. Responsabilul și motivul deciziei nu sunt clare.")}</p></article>
        <article><h3>{t("Proposed handoff","Predare propusă")}</h3><p>{t("One request has a named reviewer. The register keeps the decision and reason.","Cererea are un responsabil desemnat. Registrul păstrează decizia și motivul.")}</p></article>
      </div>
    </section>
    <section className="editorial-section reading-column">
      <h2>{t("Audit and findings review","Audit și discutarea concluziilor")}</h2>
      <ol className="reading-list">
        <li>{t("Agree on one workflow, the scope, and the audit fee before work begins.","Stabilim ce flux analizăm, scopul și costul auditului înainte de începere.")}</li>
        <li>{t("Map the actual work and document the handoffs and decisions.","Cartografiem activitatea reală și documentăm predările și deciziile.")}</li>
        <li>{t("Review findings on a discovery call and agree priorities. Any implementation receives a separate scope and quote.","Discutăm concluziile într-un apel și stabilim prioritățile. Implementarea are un scop și o ofertă separate.")}</li>
      </ol>
      <div className="faq-list"><details><summary>{t("Do I need to choose a tool first?","Trebuie să aleg mai întâi un instrument?")}</summary><p>{t("Bring one process you want to improve. We decide what might help after understanding the work.","Adu un proces pe care vrei să-l îmbunătățești. Alegem ce poate ajuta după ce înțelegem activitatea.")}</p></details><details><summary>{t("Can I start with the audit alone?","Pot începe doar cu auditul?")}</summary><p>{t("Yes. Agree the scope and fee, then decide what to do next after reviewing the findings.","Da. Stabilim scopul și tariful, apoi decizi pașii următori după discuția despre concluzii.")}</p></details></div>
    </section></>:<section className="editorial-section"><h2>{t("Tools chosen for the work","Instrumente alese pentru proiect")}</h2><ServiceGrid locale={locale}/></section>}
    {!audit&&<div className="section compact"><Link className="button button-primary" href={`/${locale}/contact?engagement=implementation&service=${target}`}>{t("Discuss this service","Discută despre acest serviciu")}<ArrowRight size={16} aria-hidden/></Link></div>}
    <InquiryClose locale={locale}/>
  </div>;
}
