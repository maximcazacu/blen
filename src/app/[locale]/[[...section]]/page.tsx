import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { catalog, copy, currency, services, statusLabel, type Locale, type Copy } from "@/domain/catalog";
import { template, templates, type Template, type Workflow } from "@/domain/workflow";
import { account } from "@/server/auth";
import { db } from "@/server/store";
import { configuredAuth, contact, contactPhone, previewEnabled, stripeEnabled } from "@/server/config";
import { prices } from "@/server/commerce";
import { publicProducts } from "@/server/catalog";
import { Builder } from "@/components/builder";
import { AuthForm, CheckoutForm, RequestForm } from "@/components/forms";
import { DirectInquiry } from "@/components/direct-inquiry";
import { ImplementationOffers } from "@/components/implementation-offers";
import { ImplementationCheck } from "@/components/implementation-check";
import { Home,Intro,Methodology,PillarGrid,ServiceArtifact,ServiceGrid,SolutionGrid } from "@/components/marketing";
import { ServiceDetail } from "@/components/service-detail";
import { ProductExcerpt } from "@/components/product-excerpt";
import { OpsDesk } from "@/components/ops-desk";
import { Market } from "@/components/market";
import { WorkflowVisual } from "@/components/workflow-visual";
import { CheckoutStatus,Workspace } from "@/components/workspace";
import { CopilotDemo } from "@/components/copilot-demo";
import { AdvisoryLanding,AdvisoryService,diagnosticTitle } from "@/components/advisory";
import { PublicPageInfo } from "@/components/public-page-info";
import { BusinessDiagnostic,ConsultationForm } from "@/components/advisory-forms";
import { advisoryEngagements,advisoryServices } from "@/domain/advisory";
import { brand, indexingEnabled, languageUrls, opsName, siteDescription, tagline } from "@/domain/site-config";
import { publicPaths, searchCopy } from "@/domain/search-copy";
import { pillars } from "@/domain/service-pillars";
import { invoiceIssuer, isLegalSection, LegalPage, legalTitles, projectLead } from "@/components/legal";
type PageProps={params:Promise<{locale:string;section?:string[]}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
const pageNames:Record<string,Copy>={services:["Services","Servicii"],solutions:["Solutions","Soluții"],builder:["Automation Builder","Editor de automatizări"],marketplace:["Automation Marketplace","Catalog de automatizări"],"custom-automation":["Custom Automation","Automatizare la comandă"],ops:[opsName,opsName],"how-it-works":["How it works","Cum funcționează"],about:["About","Despre"],contact:["Contact","Contact"],faq:["FAQ","Întrebări frecvente"],login:["Sign in","Autentificare"],register:["Register","Înregistrare"],"forgot-password":["Password recovery","Recuperare parolă"],dashboard:["Workspace","Contul meu"],admin:["Administration","Administrare"],checkout:["Test checkout","Plată de test"]};
export async function generateMetadata({params}:PageProps):Promise<Metadata>{
  const {locale,section=[]}=await params;
  const lang=locale==="ro"?"ro":"en";
  const [root,slug]=section;
  const product=root==="marketplace"&&slug?publicProducts().find(item=>item.slug===slug):undefined;
  const label=product?.title??(isLegalSection(root)?legalTitles[root]:pageNames[root]);
  const suffix=section.length?"/"+section.join("/"):"";
  const search=searchCopy[suffix];
  const title=copy(lang,search?.title??label??tagline);
  const description=copy(lang,search?.description??product?.description??siteDescription);
  const languages=languageUrls(suffix);
  const canonical=languages[lang];
  const index=indexingEnabled()&&publicPaths.includes(suffix);
  const socialTitle=root?title+" | "+brand:brand+" — "+title;
  const image={url:"/social-card.png",width:1200,height:630,alt:brand};
  return {
    title:root?title:{absolute:socialTitle},
    description,
    alternates:{canonical,languages},
    robots:{index,follow:index},
    openGraph:{type:"website",siteName:brand,url:canonical,title:socialTitle,description,locale:lang==="ro"?"ro_RO":"en_GB",alternateLocale:[lang==="ro"?"en_GB":"ro_RO"],images:[image]},
    twitter:{card:"summary_large_image",title:socialTitle,description,images:[image.url]},
  };
}
export default async function Page({params,searchParams}:PageProps) {
  const {locale,section=[]}=await params;
  if(locale!=="en"&&locale!=="ro")notFound();
  const path=section.length?"/"+section.join("/"):"";
  return <>
    <PublicPageInfo locale={locale} path={path}/>
    <PageContent locale={locale} section={section} searchParams={searchParams}/>
  </>;
}

async function PageContent({locale,section,searchParams}:{
  locale:Locale;section:string[];searchParams:PageProps["searchParams"];
}) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const query=await searchParams;
  const [root,slug,...rest]=section;
  if(rest.length)notFound();
  if(!root)return <Home locale={locale}/>;
  const local=previewEnabled();
  const href=(page:string)=>`/${locale}/${page}`;
  const link=(page:string,label:string)=> <Link href={href(page)} className="button button-primary">{label}<ArrowRight size={17}/></Link>;
  if(root==="consulting") {
    if(!slug)return <AdvisoryLanding locale={locale}/>;
    const service=advisoryServices.find(item=>item===slug);
    if(service)return <AdvisoryService locale={locale} slug={service}/>;
    if(slug!=="business-diagnostic")notFound();
    const user=await account();
    return <><Intro tag="blen." title={copy(locale,diagnosticTitle)} description={t("Get an indicative assessment of one process in five steps. Your answers stay in this page during the assessment. The paid workflow audit is a separate service.","Primești o evaluare orientativă a unui proces în cinci pași. Răspunsurile rămân în această pagină pe durata evaluării. Auditul de proces contra cost este un serviciu separat.")}>
      {!user&&local&&<p className="advisory-intro-link"><Link href={href("login?next="+encodeURIComponent(href("consulting/business-diagnostic")))}>{t("Sign in before starting to track a locally saved assessment","Intră în cont înainte de a începe ca să urmărești evaluarea salvată local")}</Link></p>}
    </Intro><BusinessDiagnostic locale={locale} token={randomUUID()} tracking={Boolean(user)} enabled={local} inboxEmail={contact()}/></>;
  }
  if(root==="solutions"&&!slug) return <>
    <Intro tag="blen." title={t("Workflow automation examples","Exemple de automatizare a proceselor")} description={t("See how a request, a report or a handoff could work, then explore the related tool or service.","Vezi cum pot funcționa o cerere, un raport sau o predare, apoi explorează instrumentul sau serviciul potrivit.")}/>
    <SolutionGrid locale={locale}/>
  </>;
  if(root==="services") {
    if(!slug)return <>
      <Intro tag="blen." title={t("Automation services and pricing","Servicii de automatizare și prețuri")} description={t("Compare Excel reporting, approval workflows and AI agents. See what each project includes and how we estimate implementation costs.","Compară proiecte de raportare Excel, fluxuri de aprobare și agenți AI. Vezi ce include fiecare proiect și cum estimăm costul implementării.")}/>
      <ImplementationOffers locale={locale}/>
      <PillarGrid locale={locale}/>
      <section className="section blen-section" id="implementation"><div className="section-heading"><h2>{t("Tools chosen for the work","Instrumente alese pentru proiect")}</h2></div><ServiceGrid locale={locale}/></section>
      <div className="section compact button-row">{link("contact",t("Let's talk","Hai să discutăm"))}<Link className="button button-secondary" href={href("consulting")}>{t("Explore process consulting","Vezi opțiunile de consultanță")}</Link></div>
    </>;
    const pillarIndex=pillars.findIndex(item=>item.slug===slug);
    if(pillarIndex!==-1)return <ServiceDetail locale={locale} index={pillarIndex}/>;
    const service=services.find(item=>item.slug===slug);
    if(!service)notFound();
    return <><Intro tag={t("CUSTOM DEVELOPMENT","DEZVOLTARE LA COMANDĂ")} title={copy(locale,service.title)} description={copy(locale,service.description)}>
      <p className="implementation-technology" data-tone={service.tone}>{t("Built with","Folosim")} <strong>{copy(locale,service.technology)}</strong></p>
    </Intro>
      <div className="glass form-panel stack tool-example" data-tone={service.tone}><div className="example-label"><span className="tool-icon"><Image src={service.icon} alt="" fill sizes="44px" unoptimized/></span><p className="eyebrow">{t("EXAMPLE PROJECT","EXEMPLU DE PROIECT")}</p></div><h2>{copy(locale,service.example)}</h2><p>{t("We begin with the process, its rules and responsibilities, then agree scope, licensing and acceptance criteria for this implementation.","Pornim de la proces, reguli și responsabilități, apoi stabilim scopul, licențele și criteriile de acceptare pentru implementare.")}</p>{link("contact?engagement=implementation",t("Discuss your workflow","Discută despre fluxul tău"))}<Link href={href("consulting")}>{t("Review the process before choosing a tool","Analizează procesul înainte să alegi un instrument")}</Link></div>
      <ImplementationOffers locale={locale} slug={slug}/>
      <ImplementationCheck locale={locale} slug={service.slug}/>
      {slug==="copilot-studio"&&<CopilotDemo locale={locale} scenario={query.scenariu}/>}</>;
  }
  if(root==="marketplace") {
    const listed=publicProducts();
    if(!slug)return <><Intro tag={t("DEMO CATALOG","CATALOG DEMO")} title={t("Automations ready to explore.","Automatizări gata de explorat.")} description={local?t("Browse demonstration Office Scripts for everyday Excel work. Prices and checkout are for testing.","Explorează scripturi Office demonstrative pentru munca în Excel. Prețurile și plata sunt de test."):t("Explore sample Office Scripts for everyday Excel work. Use the builder to try a sample or ask blen. about a custom version.","Explorează exemple de scripturi Office pentru munca în Excel. Încearcă un exemplu în editor sau discută cu blen. despre o variantă personalizată.")}/><Market locale={locale} products={listed.map(product=>({...product,displayPrice:local?prices(product.id):undefined}))}/></>;
    const product=listed.find(item=>item.slug===slug);
    if(!product)notFound();
    if(product.status!=="demo")return <><Intro tag={statusLabel(locale,product.status)} title={copy(locale,product.title)} description={copy(locale,product.description)}/><div className="glass form-panel">{link("custom-automation",t("Discuss a custom project","Discută un proiect la comandă"))}</div></>;
    const user=await account();
    const price=local?prices(product.id):undefined;
    return <><Intro tag={product.category+" / DEMO / v"+product.version} title={copy(locale,product.title)} description={copy(locale,product.description)}/>
      <div className="split"><section className="glass form-panel stack"><ProductExcerpt locale={locale} template={product.template}/>
      <h2>{t("What’s inside","Ce conține")}</h2><ul className="checks">{[t("Office Script, workflow JSON and installation guide","Script Office, flux JSON și ghid de instalare"),t("Requires Excel with the Automate tab enabled","Necesită Excel cu fila Automatizare activă"),t("Sample data and self-guided setup","Date fictive și instalare ghidată")].map(item=><li key={item}><Check size={16}/>{item}</li>)}</ul>
      <h3>{t("Try it on a workbook copy","Încearcă pe o copie a registrului")}</h3>
      <ol className="reading-list"><li>{t("Inspect the template and sample rows in the builder.","Verifică șablonul și datele fictive în editor.")}</li><li>{local?t("After test confirmation, download the ZIP and follow the installation guide.","După confirmarea de test, descarcă arhiva și urmează ghidul de instalare."):t("Export the example script or workflow from the builder.","Exportă scriptul sau fluxul exemplificativ din editor.")}</li><li>{t("Check Office Scripts availability and test the script on a copy of your workbook.","Verifică disponibilitatea Office Scripts și testează scriptul pe o copie a registrului.")}</li></ol>
      <Link className="button button-secondary" href={href("builder?template="+product.template)}>{t("Preview in builder","Previzualizează în editor")}<ArrowRight size={16}/></Link></section>
      <aside className="glass form-panel stack">{local?<><p className="eyebrow">{stripeEnabled()?"STRIPE TEST":t("LOCAL SIMULATION","SIMULARE LOCALĂ")}</p><h2>{t("Get the demo package","Obține pachetul demo")}</h2>
      {price&&<p>{currency(locale,price.EUR,"EUR")} · {currency(locale,price.RON,"RON")}</p>}<p>{t("The local ZIP is available after test confirmation. No commercial support commitment applies.","Arhiva ZIP locală este disponibilă după confirmarea testului. Pachetul nu include suport comercial.")}</p>
      <CheckoutForm locale={locale} product={product.id} prices={price} enabled={Boolean(user)} redirectTo={href("marketplace/"+slug)}/></>:<><h2>{t("Adapt it to your workflow","Adaptează-l la fluxul tău")}</h2><p>{t("Tell us what you need to automate. Scope, compatibility and delivery are agreed in a written offer.","Spune-ne ce ai nevoie să automatizezi. Scopul, compatibilitatea și predarea se stabilesc printr-o ofertă scrisă.")}</p>{link("contact?engagement=implementation",t("Discuss a custom project","Discută un proiect la comandă"))}</>}</aside></div>
      <section className="section compact"><h2>{t("Related automations","Automatizări similare")}</h2><div className="button-row">{listed.filter(other=>other!==product).map(other=><Link key={other.id} className="button button-secondary" href={href("marketplace/"+other.slug)}>{copy(locale,other.title)}</Link>)}</div></section></>;
  }
  if(root==="builder"&&!slug) {
    const user=await account();
    const selection=typeof query.template==="string" && Object.hasOwn(templates,query.template)?query.template as Template:"cleanup";
    const key=typeof query.workflow==="string"?query.workflow:undefined;
    const row=key&&user?db().prepare("SELECT graph FROM workflows WHERE id=? AND owner=?").get(key,user.id):null;
    if(key&&!row)notFound();
    const initialGraph=row?JSON.parse(String(row.graph)) as Workflow:template(selection,copy(locale,catalog.find(product=>product.id===selection)!.title));
    return <><Intro tag={t("WORKFLOW BUILDER DEMO","DEMO EDITOR DE AUTOMATIZĂRI")} title={t("Automation Builder","Editor de automatizări")} description={t("Connect Excel operations, validate the workflow and preview the generated script with synthetic data.","Conectează operațiuni Excel, validează fluxul și previzualizează scriptul generat cu date fictive.")}/>
      <Builder key={key??selection} locale={locale} initialGraph={initialGraph} id={key} loggedIn={Boolean(user)} resume={query.resume==="1"} localPreview={local} prices={local?prices("builder"):undefined}/></>;
  }
  if(root==="ops"&&!slug)return <><Intro tag={t("FluxClar Ops by blen. / RETAIL PILOT","FluxClar Ops by blen. / PILOT RETAIL")} title={opsName} description={t("A pilot concept for equipment incidents across three fictional stores. Explore classification, handoffs and escalation with human review.","Concept de pilot pentru incidente de echipament în trei magazine fictive. Explorează clasificarea, atribuirea și escaladarea cu verificare umană.")}/>
    <OpsDesk locale={locale}/><div className="split section compact"><WorkflowVisual locale={locale} ops/><div className="glass form-panel stack"><p className="eyebrow">{t("ILLUSTRATIVE PILOT","PILOT ILUSTRATIV")}</p><h2>{t("From report to owner","De la sesizare la responsabil")}</h2><p>{t("A store records an equipment problem. The proposed workflow categorizes the issue, assigns an owner and prompts a human review before escalation.","Un magazin raportează o problemă de echipament. Fluxul propus clasifică incidentul, desemnează un responsabil și solicită verificare umană înainte de escaladare.")}</p><p>{t("Teams notifications, SharePoint records and Microsoft 365 permissions can be scoped for a pilot.","Notificările Teams, evidența în SharePoint și permisiunile Microsoft 365 pot fi definite pentru un pilot.")}</p>{link("custom-automation?pilot=ops",t("Request an Ops pilot","Solicită un pilot Ops"))}</div></div></>;
  if(root==="contact"&&!slug&&query.pilot!=="ops") {
    const user=await account();
    const requestedService=advisoryServices.find(item=>item===query.service);
    const requestedEngagement=advisoryEngagements.find(item=>item===query.engagement);
    const audit=(!requestedService||requestedService==="process-audit")&&(!requestedEngagement||requestedEngagement==="discovery");
    const email=contact();
    const phone=contactPhone();
    return <><Intro tag="blen."
      title={audit?t("Request a process audit","Solicită un audit de proces"):t("Discuss a project","Discută un proiect")}
      description={audit?t("Tell us which process you want to improve. We’ll follow up by email to agree the scope and price before the audit begins.","Spune-ne ce proces vrei să îmbunătățești. Revenim prin e-mail pentru a stabili ce analizăm și cât costă înainte de a începe auditul."):t("Describe the workflow and the outcome you need. We’ll follow up by email to discuss the scope.","Descrie fluxul de lucru și rezultatul dorit. Revenim prin e-mail pentru a discuta ce presupune proiectul.")}/>
      <div className="inquiry-layout">{!local && process.env.BLEN_DIRECT_INQUIRIES === "1" ? <DirectInquiry locale={locale} audit={audit} recipient={email}/> : <ConsultationForm locale={locale} token={randomUUID()} tracking={Boolean(user)} enabled={local} inboxEmail={email} service={audit?"process-audit":requestedService} engagement={audit?"discovery":requestedEngagement}/>}
        <aside className="glass form-panel stack">
          {audit&&<><h2>{t("What happens next","Ce urmează")}</h2>
            <p>{t("The paid audit maps the current workflow and pinpoints bottlenecks. On the discovery call, we review the findings and agree what to standardize first.","Auditul contra cost cartografiază fluxul actual și identifică blocajele. În apelul de după audit, discutăm concluziile și stabilim ce standardizăm mai întâi.")}</p></>}
          <h2>{projectLead}</h2>
          <p>{t("Project inquiries and technical delivery at blen.","Cereri de proiect și livrare tehnică la blen.")}</p>
          <a href={`mailto:${email}`}>{email}</a>
          {phone&&<a href={`tel:${phone.replace(/[^+\d]/g,"")}`}>{phone}</a>}
          <p>{copy(locale, invoiceIssuer)} <Link className="text-link" href={href("provider")}>{t("Company and billing details","Datele firmei și facturare")}</Link></p>
          {audit&&<Link className="text-link" href={href("contact?engagement=implementation")}>{t("Discuss a different project","Discută un alt proiect")}</Link>}
          <Link className="button button-secondary" href={href("consulting/business-diagnostic")}>{t("Start the diagnostic","Începe diagnosticul")}</Link>
          {!user&&local&&<Link href={href("login?next="+encodeURIComponent(href("contact?advisory=1")))}>{t("Sign in to track a test request","Intră în cont pentru a urmări o cerere de test")}</Link>}
        </aside></div></>;
  }
  if((root==="custom-automation"||root==="contact")&&!slug) {
    const ops=query.pilot==="ops";
    const user=await account();
    return <><Intro tag={t("blen. / PROJECT INQUIRIES","blen. / CERERI DE PROIECT")} title={ops?t("Request a FluxClar Ops pilot","Solicită un pilot FluxClar Ops"):t("Tell us what needs to flow.","Ce proces vrei să simplifici?")} description={t("Describe the steps you follow today and what a better outcome would look like.","Descrie pașii pe care îi urmezi acum și rezultatul pe care vrei să îl obții.")}/>
    <div className="inquiry-layout">
      {local?<RequestForm locale={locale} token={randomUUID()} ops={ops} contact={contact()} tracking={Boolean(user)}/>:<ConsultationForm locale={locale} token={randomUUID()} tracking={false} enabled={false} inboxEmail={contact()} engagement="implementation" opsPilot={ops}/>}
      <aside className="glass form-panel stack"><h2>{t("From request to project scope","De la cerere la definirea proiectului")}</h2>
        <p>{t("Maxim Cazacu discusses the work with you. The scope, price and delivery are then set out in a written offer.","Maxim Cazacu discută cu tine despre proiect. Scopul, prețul și predarea sunt apoi precizate într-o ofertă scrisă.")}</p>
        <Link href={href("contact")}>{t("Need help defining the process? Request a consultation.","Ai nevoie să definești procesul? Solicită o consultație.")}</Link>
        {!user&&local&&<Link href={href("login")}>{t("Sign in to track your test request","Intră în cont pentru a urmări cererea de test")}</Link>}
      </aside></div></>;
  }
  if(["login","register","forgot-password"].includes(root)&&!slug) {
    if(!local)notFound();
    const next=typeof query.next==="string"?query.next:"";
    const configured=configuredAuth();
    const mode=root==="forgot-password"?(query.recovery==="1"?"password":"reset"):root;
    return <><Intro tag={t("blen. / ACCOUNT","blen. / CONT")} title={copy(locale,pageNames[root])} description={configured?t("Use credentials created for this Supabase test environment.","Folosește date de autentificare create pentru acest mediu Supabase de test."):t("Use a synthetic address or start a local demo session.","Folosește o adresă fictivă sau pornește o sesiune demo locală.")}/>
    <div className="glass form-panel auth-panel stack"><AuthForm locale={locale} mode={mode} next={next} configured={configured}/>
      {root==="login"&&previewEnabled()&&<AuthForm locale={locale} mode="demo" next={next} configured={configured}/>}
      <div className="button-row"><Link href={href((root==="login"?"register":"login")+(next?"?next="+encodeURIComponent(next):""))}>{root==="login"?t("Create a test account","Creează cont de test"):t("Back to sign in","Înapoi la autentificare")}</Link>{root==="login"&&<Link href={href("forgot-password")}>{t("Forgot password?","Ai uitat parola?")}</Link>}</div></div></>;
  }
  if(root==="dashboard"&&!local&&!slug)return <>
    <Intro tag={t("WORKSPACE DEMO","DEMO SPAȚIU DE LUCRU")} title={t("Client workspace preview","Previzualizarea spațiului de lucru")} description={t("See how a project, quote and handover could appear in a client workspace. The records below are fictional.","Vezi cum ar putea arăta un proiect, o ofertă și o predare în spațiul de lucru al clientului. Înregistrările de mai jos sunt fictive.")}/>
    <section className="glass form-panel reading-column stack">
      <h2>{t("Sample project · Monthly Excel reporting","Proiect exemplificativ · Raportare lunară în Excel")}</h2>
      <dl className="provider-fields">
        <div><dt>{t("Scope","Scop")}</dt><dd>{t("Combine monthly exports into a consistent report.","Reunirea exporturilor lunare într-un raport unitar.")}</dd></div>
        <div><dt>{t("Quote","Ofertă")}</dt><dd>{t("Example scope under review.","Scop exemplificativ în curs de revizuire.")}</dd></div>
        <div><dt>{t("Handover","Predare")}</dt><dd>{t("Workflow, installation guide and acceptance checklist.","Flux, ghid de instalare și listă de verificare pentru acceptare.")}</dd></div>
      </dl>
      <div className="button-row">{link("contact?engagement=implementation",t("Discuss a project","Discută un proiect"))}</div>
    </section>
  </>;
  if(root==="dashboard"||root==="admin") {
    if(!local)notFound();
    const allowed=root==="admin"?["products","orders","customers","requests","consulting","quotes","automations","settings"]:["automations","orders","downloads","requests","consulting","settings"];
    if(slug&&!allowed.includes(slug))notFound();
    return <Workspace locale={locale} admin={root==="admin"} tab={slug}/>;
  }
  if(root==="checkout"&&slug) {
    if(!local)notFound();
    const view=await CheckoutStatus({locale,id:slug,cancelled:query.cancelled==="1"});
    if(!view)notFound();
    return view;
  }
  if(!slug&&isLegalSection(root))return <LegalPage locale={locale} section={root}/>;
  if(!slug&&["how-it-works","faq","about"].includes(root)){
    const content:Record<string,[Copy,Copy][]> = {
      "how-it-works":[
        [["1. Audit one process","1. Audităm un proces"],["After we agree the scope and fee by email, we map the current steps, systems, handoffs and recurring problems. You receive a process map and a prioritized list of issues.","După ce stabilim prin e-mail ce analizăm și cât costă, documentăm pașii, sistemele, transferurile și problemele recurente. Primești o hartă a procesului și o listă de probleme în ordinea priorității."]],
        [["2. Review findings on a discovery call","2. Discutăm concluziile într-un apel"],["We walk through the findings together and agree what to standardize first, from approval rules to reporting definitions.","Parcurgem împreună concluziile și stabilim ce standardizăm mai întâi, de la regulile de aprobare la datele folosite în rapoarte."]],
        [["3. Standardize the workflow","3. Standardizăm modul de lucru"],["If you want to move forward, we define shared rules, owners, handoffs and how to handle exceptions. The team gets a documented way of working.","Dacă vrei să continuăm, definim regulile comune, responsabilii, transferurile și modul de tratare a excepțiilor. Echipa primește un proces documentat."]],
        [["4. Implement automation where it fits","4. Implementăm automatizarea unde are sens"],["For a defined process, we can scope and test suitable tools, integrations and AI assistance. Implementation is quoted separately.","Pentru un proces definit, putem stabili ce implementăm și testa instrumentele, integrările și asistența AI potrivite. Implementarea se ofertează separat."]],
      ],
      faq:[[["What does the audit cost?","Cât costă auditul?"],["We quote the fee by email once we know which process you want reviewed. You can decide whether to proceed after receiving the quote.","Comunicăm prețul prin e-mail după ce aflăm ce proces vrei să analizăm. Poți decide dacă vrei să continuăm după ce primești oferta."]],[["When does the discovery call happen?","Când are loc apelul?"],["After the audit, we review the findings with you and agree on next priorities.","După audit, discutăm concluziile împreună și stabilim ce are prioritate."]],[["What if I need integrations?","Dacă am nevoie de integrări?"],["We can scope implementation after the process and its rules are clear.","Putem stabili ce integrăm după ce sunt clare procesul și regulile lui."]]],
      about:[
        [["Our focus","Direcția noastră"],["At blen. we turn operational questions into clear requirements, defined responsibilities and systems people can use.","La blen. transformăm întrebările operaționale în cerințe clare, responsabilități definite și sisteme pe care oamenii le pot folosi."]],
        [["Who you work with","Cu cine lucrezi"],[`${projectLead} leads consulting, design and technical delivery. ${invoiceIssuer[0]}`,`${projectLead} coordonează consultanța, proiectarea și livrarea tehnică. ${invoiceIssuer[1]}`]],
        [["From process to implementation","De la proces la implementare"],["Automation is the implementation stage. We can use Excel, Microsoft 365, Power Automate, Copilot Studio, n8n and AI where they fit the agreed workflow.","Automatizarea este etapa de implementare. Putem folosi Excel, Microsoft 365, Power Automate, Copilot Studio, n8n și AI acolo unde se potrivesc fluxului definit."]],
        [["Who it’s for","Cui se adresează"],["We work with businesses, teams, independent professionals and individuals. Our initial focus is Romania. This website is available in Romanian and English.","Lucrăm cu firme, echipe, profesioniști independenți și persoane fizice. Ne concentrăm inițial pe România. Site-ul este disponibil în română și engleză."]],
      ],
    };
    if(root==="faq")content.faq.unshift(
      [["Can I start with consulting alone?","Pot începe doar cu o etapă de consultanță?"],["Yes. Start with a paid process audit. If the findings call for further standardization, we can quote that work separately.","Da. Poți începe cu un audit de proces contra cost. Dacă analiza arată că e nevoie de standardizare suplimentară, putem oferta acea etapă separat."]],
      [["How do you decide where AI fits?","Cum decideți unde se potrivește AI?"],["We review the process, rules, available data, human oversight and costs, then assess which steps suit conventional automation or AI assistance.","Analizăm procesul, regulile, datele disponibile, verificarea umană și costurile, apoi evaluăm ce pași se potrivesc automatizării clasice sau asistenței AI."]],
    );
    return <><Intro tag="blen." title={copy(locale,pageNames[root])} description={t("Business process consulting and standardization, followed by automation and AI where they fit.","Consultanță și standardizare de procese de business, urmate de automatizare și AI acolo unde sunt potrivite.")}/>{root==="how-it-works"&&<div className="section compact"><Methodology locale={locale}/></div>}{root==="faq"?<div className="reading-column faq-groups">
      {([
        [t("Getting started","Primii pași"),[content.faq[0]]],
        [t("Process audits","Audituri de proces"),[content.faq[2],content.faq[3]]],
        [t("Implementation","Implementare"),[content.faq[4]]],
        [t("Tools and AI","Instrumente și AI"),[content.faq[1]]],
        [t("Previews","Previzualizări"),[[["Can I buy from the catalog?","Pot cumpăra din catalog?"],["The catalog is a demonstration. Explore the examples in the builder or request a written offer for a custom project.","Catalogul are rol demonstrativ. Explorează exemplele în editor sau solicită o ofertă scrisă pentru un proiect personalizat."]]]],
      ] satisfies [string,[Copy,Copy][]][]).map(([heading,questions])=><section className="faq-list" key={heading}>
        <h2>{heading}</h2>{questions.map(([title,body])=><details key={title[0]}><summary>{copy(locale,title)}</summary><p>{copy(locale,body)}</p></details>)}
      </section>)}
      <section className="faq-list">
        <h2>{t("Offers and invoicing","Oferte și facturare")}</h2>
        <details><summary>{t("Who issues my invoice?","Cine îmi emite factura?")}</summary><p>{copy(locale, invoiceIssuer)} <Link href={href("provider")}>{t("See company and billing details","Vezi datele firmei și de facturare")}</Link></p></details>
        <details><summary>{t("How much does an automation project cost?","Cât costă un proiect de automatizare?")}</summary><p>{t("Estimates vary by workflow and the tools it needs. Compare the three starting scopes and their price ranges.","Estimările variază în funcție de flux și de instrumentele necesare. Compară cele trei variante și intervalele de preț.")} <Link href={href("services#pricing")}>{t("See implementation prices","Vezi prețurile de implementare")}</Link></p></details>
        <details><summary>{t("When will I know the total and payment terms?","Când aflu suma totală și condițiile de plată?")}</summary><p>{t("The written offer sets out the agreed scope, price, applicable taxes, and any recurring licensing, AI usage or support costs. Check the payment schedule before accepting.","Oferta scrisă precizează lucrările agreate, prețul, taxele aplicabile și eventualele costuri recurente pentru licențe, utilizare AI sau suport. Verifică termenele de plată înainte de acceptare.")}</p></details>
        <details><summary>{t("Where do I ask about an invoice or billing correction?","Unde pot întreba despre o factură sau o corectare?")}</summary><p><Link href={href("complaints")}>{t("Contact Life Skills for invoice and payment questions.","Contactează Life Skills pentru întrebări despre factură sau plată.")}</Link></p></details>
      </section>
    </div>:
    <div className="reading-column editorial-prose">{content[root].map(([title,body])=><article key={title[0]}><h2>{copy(locale,title)}</h2><p>{copy(locale,body)}</p></article>)}
      {root==="about"&&<div className="section compact"><ServiceArtifact index={0} locale={locale}/></div>}
    </div>}<div className="section compact button-row">{link("contact",t("Request a process audit","Solicită un audit de proces"))}<Link className="button button-secondary" href={href("consulting/business-diagnostic")}>{t("Assess your process","Evaluează procesul tău")}</Link></div></>;
  }
  notFound();
}
