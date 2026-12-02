import Link from "next/link";
import { copy, type Copy, type Locale } from "@/domain/catalog";
import { complaintsContact, configuredAuth, contact, previewEnabled, privacyContact } from "@/server/config";
import { Intro } from "./marketing";

export const provider = {
  name: "LIFE SKILLS SRL",
  taxId: "32039947",
  vatId: "RO32039947",
  registration: "J2013000638322",
  address: "Str. Rahovei nr. 6, sc. B, ap. 34, Sibiu, jud. Sibiu, România",
  email: "contact@lifeskills.ro",
  phone: "+40 749 119 934",
  source: "https://lifeskills.ro/termeni-si-conditii/",
  website: "https://lifeskills.ro/",
  phoneLink: "tel:+40749119934",
};

export const invoiceIssuer = [
  `${provider.name} issues invoices to customers for paid blen. projects.`,
  `${provider.name} emite facturile către clienți pentru proiectele blen. contra cost.`,
] as const;

export const projectLead = "Maxim Cazacu";
export const salUrl = "https://reclamatiisal.anpc.ro/";

export const legalTitles = {
  provider: ["Company and billing details", "Datele firmei și facturare"],
  privacy: ["Privacy information", "Informații privind confidențialitatea"],
  cookies: ["Cookies and browser storage", "Module cookie și stocare în browser"],
  terms: ["Website terms and project inquiries", "Termenii site-ului și cererile de proiect"],
  complaints: ["Contact and complaints", "Contact și reclamații"],
  delivery: ["Deliverables and delivery", "Livrabile și predare"],
  refunds: ["Withdrawal and refunds", "Retragere și rambursări"],
  licensing: ["Licensing and compatibility", "Licențe și compatibilitate"],
} satisfies Record<string, Copy>;

type LegalSection = keyof typeof legalTitles;

export function isLegalSection(section: string): section is LegalSection {
  return Object.hasOwn(legalTitles, section);
}

export function LegalPage({ locale, section }: { locale: Locale; section: LegalSection }) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const local = previewEnabled();
  const rightsEmail = privacyContact();
  const complaintsEmail = complaintsContact();
  const href = (page: string) => `/${locale}/${page}`;
  const content = {
    provider: <>
      <p>{copy(locale, invoiceIssuer)} {t("Your written offer sets out the project fee, applicable taxes and payment terms before you accept.", "Oferta scrisă precizează prețul proiectului, taxele aplicabile și condițiile de plată înainte de acceptare.")}</p>
      <dl className="provider-fields">
        <div><dt>{t("Legal name", "Denumire legală")}</dt><dd>{provider.name}</dd></div>
        <div><dt>{t("Fiscal identification code (CUI)", "Cod unic de înregistrare (CUI)")}</dt><dd>{provider.taxId}</dd></div>
        <div><dt>{t("VAT identification number", "Cod de înregistrare în scopuri de TVA")}</dt><dd>{provider.vatId}</dd></div>
        <div><dt>{t("Trade Register number", "Număr de înregistrare la Registrul Comerțului")}</dt><dd>{provider.registration}</dd></div>
        <div><dt>{t("Registered office", "Sediu social")}</dt><dd>{provider.address}</dd></div>
        <div><dt>{t("Company contact", "Contactul societății")}</dt><dd><a href={`mailto:${provider.email}`}>{provider.email}</a> · <a href={provider.phoneLink}>{provider.phone}</a></dd></div>
        <div><dt>{t("Company website", "Site-ul societății")}</dt><dd><a href={provider.website}>lifeskills.ro</a></dd></div>
      </dl>
      <p>{t("Maxim Cazacu is your blen. contact for scoping, design and technical delivery.", "Maxim Cazacu este contactul tău la blen. pentru definirea proiectului, proiectarea soluției și livrarea tehnică.")} <Link href={href("contact")}>{t("Discuss a project", "Discută un proiect")}</Link></p>
      <p><a href={provider.source}>{t("Company details published by Life Skills", "Datele societății publicate de Life Skills")}</a></p>
    </>,
    privacy: <>
      <section className="stack"><h2>{t("Project inquiries", "Cereri de proiect")}</h2>
        {process.env.BLEN_DIRECT_INQUIRIES === "1" && <p>{t("When you send the contact form, Cloudflare D1 stores your name, reply email, request and reference in the private blen. project inbox so Maxim can review it and reply. A temporary rate-limit identifier helps prevent repeated submissions.", "Când trimiți formularul de contact, Cloudflare D1 păstrează numele, e-mailul, mesajul și numărul cererii în registrul privat blen., pentru ca Maxim să poată analiza cererea și răspunde. Un identificator temporar limitează trimiterile repetate.")}</p>}
        <p>{t("The email draft option prepares an email with your name, reply address and message, plus any optional company or service details you choose to include. The recipient receives those details when you send the message from your own email app. They are used to respond and discuss the work you requested.", "Opțiunea de ciornă pentru e-mail pregătește un mesaj cu numele, adresa de răspuns și descrierea cererii, plus detaliile opționale despre organizație sau serviciu pe care alegi să le incluzi. Destinatarul le primește când trimiți mesajul din aplicația ta de e-mail. Datele sunt folosite pentru a răspunde și a discuta proiectul solicitat.")}</p>
        <p>{t("Use a short description and anonymized examples. Share project files only through the secure channel agreed for the engagement.", "Folosește o descriere scurtă și exemple anonimizate. Transmite fișierele proiectului doar prin canalul securizat convenit pentru colaborare.")}</p>
      </section>
      <section className="stack"><h2>{t("Diagnostic and builder", "Diagnosticul și editorul")}</h2>
        <p>{t("The public diagnostic calculates an indicative result in the browser. Your answers are not included in the inquiry draft. The builder uses sample data and creates the downloadable example on your device.", "Diagnosticul public calculează un rezultat orientativ în browser. Răspunsurile nu sunt incluse în ciorna cererii. Editorul folosește date fictive și creează exemplul descărcabil pe dispozitivul tău.")}</p>
        <p><Link href={href("cookies")}>{t("See what the site stores in your browser", "Vezi ce stochează site-ul în browser")}</Link></p>
        {local && <p>{t("In the local demo, saving a test request, assessment or workflow stores it in the local test database. Demo administrators can review those records. Use fictional information in the demo.", "În demonstrația locală, salvarea unei cereri, evaluări sau a unui flux de test înregistrează datele în baza locală de test. Administratorii demonstrației pot consulta aceste înregistrări. Folosește date fictive în demonstrație.")}</p>}
      </section>
      <section className="stack"><h2>{t("Privacy rights", "Drepturile tale")}</h2>
        <p>{t("Under the GDPR you may have rights of access, correction, erasure, restriction, objection and portability, depending on the processing. You may lodge a complaint with a data protection authority.", "În temeiul RGPD, poți avea dreptul de acces, rectificare, ștergere, restricționare, opoziție și portabilitate, în funcție de prelucrare. Poți depune o plângere la o autoritate de supraveghere.")}</p>
        {rightsEmail && <p>{t("Privacy contact", "Contact pentru confidențialitate")} · <a href={`mailto:${rightsEmail}`}>{rightsEmail}</a></p>}
        <p><a href="https://www.dataprotection.ro/">{t("Romanian data protection authority (ANSPDCP)", "Autoritatea de supraveghere din România (ANSPDCP)")}</a></p>
        <p className="notice">{t("This notice describes the website features above. The full production notice, including the controller, providers and retention periods, is pending confirmation.", "Această informare descrie funcțiile site-ului prezentate mai sus. Informarea completă pentru producție, inclusiv operatorul, furnizorii și perioadele de păstrare, este în așteptarea confirmării.")}</p>
      </section>
    </>,
    cookies: <>
      <p>{t("The website uses browser storage for features you choose. It contains no analytics, ad pixels or session-recording scripts.", "Site-ul folosește stocare în browser pentru funcțiile pe care le alegi. Nu include scripturi de analiză, pixeli publicitari sau scripturi de înregistrare a sesiunii.")}</p>
      <dl className="provider-fields">
        <div><dt>{t("Display preference", "Preferință de afișare")}</dt><dd>{t("The Reduce transparency control saves your choice in local storage on this browser until you clear the site’s data. Use the same control to change it.", "Comanda Reducere transparență salvează alegerea în stocarea locală a browserului până când ștergi datele site-ului. Poți schimba alegerea de la aceeași comandă.")}</dd></div>
        <div><dt>{t("Public diagnostic and builder", "Diagnosticul și editorul public")}</dt><dd>{t("The current answers and edits are held in the open page. Reset the tool to clear them or download an example workflow if you want to keep a copy.", "Răspunsurile și modificările rămân în pagina deschisă. Resetează instrumentul pentru a le șterge sau descarcă un exemplu de flux ca să păstrezi o copie.")}</dd></div>
        {local && <><div><dt>{t("Local builder draft", "Ciorna editorului local")}</dt><dd>{t("When you choose to sign in from the local builder, it keeps the draft in session storage for that tab and removes it when it restores the draft.", "Când alegi să intri în cont din editorul local, ciorna este păstrată în stocarea sesiunii pentru acea filă și este ștearsă la restaurare.")}</dd></div>
        <div><dt>{t("Local demo sign-in", "Autentificare în demonstrația locală")}</dt><dd>{t("The flowelix_demo session cookie keeps you signed in for up to 12 hours. Signing out removes it.", "Modulul cookie de sesiune flowelix_demo păstrează autentificarea timp de maximum 12 ore. Deconectarea îl șterge.")}{configuredAuth() && " " + t("The configured Supabase test sign-in also uses authentication cookies.", "Autentificarea Supabase de test configurată folosește și module cookie de autentificare.")}</dd></div></>}
      </dl>
    </>,
    terms: <>
      <section className="stack"><h2>{t("Inquiries and offers", "Cereri și oferte")}</h2>
        <p>{t("Businesses, independent professionals and individuals can discuss consulting, a paid workflow audit or a custom implementation. The provider identifies itself and sets out the scope, fee, applicable tax, third-party costs and acceptance steps in a written offer or agreement.", "Firmele, profesioniștii independenți și persoanele fizice pot discuta despre consultanță, un audit de proces contra cost sau o implementare personalizată. Prestatorul se identifică și precizează în ofertă sau contract scopul, prețul, regimul fiscal aplicabil, costurile terților și pașii de acceptare.")}</p>
        <p>{t("An inquiry, a diagnostic result or a demo does not place an order. The written offer identifies how to accept it, when the agreement becomes binding and when work can begin.", "Trimiterea unei cereri, rezultatul diagnosticului sau folosirea unei demonstrații nu plasează o comandă. Oferta scrisă precizează cum o accepți, când se încheie contractul și când poate începe lucrul.")}</p>
      </section>
      <section className="stack"><h2>{t("Billing and payment", "Facturare și plată")}</h2>
        <p>{copy(locale, invoiceIssuer)} {t("Use the payment details and due dates in your written offer, agreement or invoice.", "Folosește detaliile de plată și termenele din oferta scrisă, contract sau factură.")}</p>
        <p><Link href={href("provider")}>{t("Company and billing details", "Datele firmei și facturare")}</Link></p>
      </section>
      <section className="stack"><h2>{t("Public tools and demonstrations", "Instrumente publice și demonstrații")}</h2>
        <p>{t("The self-assessment is indicative. The builder, catalog, workspace and FluxClar Ops use demonstration workflows or fictional records. The website does not take orders or payments.", "Autoevaluarea este orientativă. Editorul, catalogul, spațiul de lucru și FluxClar Ops folosesc fluxuri demonstrative sau înregistrări fictive. Site-ul nu preia comenzi și nu încasează plăți.")}</p>
        <p><Link href={href("provider")}>{t("Provider information", "Datele prestatorului")}</Link> · <Link href={href("refunds")}>{t("Consumer withdrawal and remedies", "Retragere și remedii pentru consumatori")}</Link></p>
      </section>
    </>,
    complaints: <>
      <p>{t("For an active engagement, use the complaints channel specified in your offer or agreement. Maxim Cazacu can discuss the technical issue, and the provider named in your agreement handles contractual complaints and any refunds it owes.", "Pentru o colaborare în curs, folosește canalul de reclamații precizat în ofertă sau contract. Maxim Cazacu poate discuta problema tehnică, iar prestatorul din contract gestionează reclamațiile contractuale și rambursările datorate.")}</p>
      <p>{t("For an invoice or payment question, contact Life Skills.", "Pentru întrebări despre factură sau plată, contactează Life Skills.")} <a href={`mailto:${provider.email}`}>{provider.email}</a> · <a href={provider.phoneLink}>{provider.phone}</a></p>
      {complaintsEmail && <p>{t("Complaints email", "E-mail pentru reclamații")} · <a href={`mailto:${complaintsEmail}`}>{complaintsEmail}</a></p>}
      <p>{t("For project questions or feedback about website accessibility, contact the blen. project team.", "Pentru întrebări despre proiecte sau feedback privind accesibilitatea site-ului, contactează echipa de proiect blen.")} <a href={`mailto:${contact()}`}>{contact()}</a></p>
      <p>{t("Consumers can find information and file an alternative dispute resolution request through Romania’s consumer authority.", "Consumatorii se pot informa și pot depune o cerere de soluționare alternativă a litigiilor prin autoritatea de protecție a consumatorilor din România.")} <a href={salUrl}>{t("ANPC alternative dispute resolution (SAL)", "Soluționarea alternativă a litigiilor (SAL) – ANPC")}</a></p>
    </>,
    delivery: <>
      <p>{t("Your offer describes the deliverables, schedule, client prerequisites and acceptance criteria. A workflow audit can include findings and process documentation. A software project can include deployment, testing and handover in the agreed environment.", "Oferta descrie livrabilele, calendarul, condițiile prealabile pentru client și criteriile de acceptare. Un audit de proces poate include concluzii și documentație. Un proiect software poate include instalare, testare și predare în mediul convenit.")}</p>
      <p>{t("An automation package can include scripts, configuration, version information and installation instructions. The offer specifies the delivery channel, access window and any support or updates. The browser builder offers an example script and workflow for evaluation.", "Un pachet de automatizare poate include scripturi, configurație, informații despre versiune și instrucțiuni de instalare. Oferta precizează canalul de predare, perioada de acces și eventualul suport sau actualizări. Editorul din browser oferă un script și un flux exemplificative pentru evaluare.")}</p>
      <p><Link href={href("licensing")}>{t("Check licensing and compatibility", "Vezi licențele și compatibilitatea")}</Link></p>
    </>,
    refunds: <>
      <p>{t("The site does not charge for demonstrations. For a paid engagement, use the instructions and contact in your written offer or agreement.", "Site-ul nu percepe plăți pentru demonstrații. Pentru o colaborare contra cost, folosește instrucțiunile și contactul din oferta scrisă sau contract.")}</p>
      <section className="stack"><h2>{t("Consumer distance contracts", "Contracte la distanță cu consumatorii")}</h2>
        <p>{t("Consumers generally have 14 calendar days to withdraw from an eligible distance contract. The information provided before purchase will explain how to exercise that right and the conditions that apply if you request an early start or immediate digital delivery.", "Consumatorii au, în general, 14 zile calendaristice pentru a se retrage dintr-un contract la distanță eligibil. Informațiile oferite înainte de cumpărare vor explica modul de exercitare a dreptului și condițiile aplicabile dacă soliciți începerea anticipată sau furnizarea digitală imediată.")}</p>
        <p>{t("Applicable rights for failure to deliver or lack of conformity also apply. Contact the company through the channel in your agreement if you need help with a delivery or wish to exercise a right.", "Se aplică și drepturile prevăzute de lege pentru nefurnizare sau neconformitate. Contactează societatea prin canalul din contract dacă ai nevoie de ajutor cu un livrabil sau dorești să îți exerciți un drept.")} <Link href={href("complaints")}>{t("Contact and complaints", "Contact și reclamații")}</Link></p>
      </section>
    </>,
    licensing: <>
      <p>{t("The offer or agreement specifies who may use, modify or deploy the deliverables, who owns custom work, and which third-party components and licenses apply.", "Oferta sau contractul precizează cine poate folosi, modifica sau instala livrabilele, cui îi aparține munca personalizată și ce componente și licențe terțe se aplică.")}</p>
      <p>{t("Office Scripts requires a compatible Excel environment, Microsoft 365 plan and tenant configuration. Power Automate, Copilot Studio, n8n, connectors and hosting may require separate licenses or charges. Check the requirements for your environment before using an example.", "Office Scripts necesită un mediu Excel, un plan Microsoft 365 și o configurație a organizației compatibile. Power Automate, Copilot Studio, n8n, conectorii și găzduirea pot necesita licențe sau costuri separate. Verifică cerințele mediului tău înainte să folosești un exemplu.")}</p>
      <p><a href="https://learn.microsoft.com/office/dev/scripts/testing/platform-limits">{t("Microsoft Office Scripts requirements", "Cerințele Microsoft pentru Office Scripts")}</a></p>
    </>,
  };

  return <>
    <Intro tag="blen." title={copy(locale, legalTitles[section])} />
    <article className="legal-reading form-panel stack">{content[section]}</article>
  </>;
}
