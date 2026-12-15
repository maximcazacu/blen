import Link from "next/link";
import { copy, services, type Locale } from "@/domain/catalog";
import { OfferScene } from "./motion/glass-scenes";

const offers = [
  {
    slugs: ["excel-automation"],
    label: ["Excel and reporting", "Excel și raportare"],
    title: ["Your weekly report, ready to check", "Raportul săptămânal, gata de verificat"],
    price: [899, 1799],
    outcome: ["Drop new files into one folder and refresh the report when you need it.", "Pui fișierele noi într-un dosar și actualizezi raportul când ai nevoie."],
    deliverables: [
      ["One reusable report that combines Excel files with the same structure.", "Un raport reutilizabil care adună fișiere Excel cu aceeași structură."],
      ["Checks that flag missing fields before you use the report.", "Verificări care semnalează câmpurile lipsă înainte să folosești raportul."],
      ["A walkthrough on your example and instructions for the next run.", "O demonstrație pe exemplul tău și instrucțiuni pentru actualizările viitoare."],
    ],
    scope: ["The estimate depends on how much the source data needs cleaning and which summaries you want.", "Estimarea depinde de cât trebuie curățate datele sursă și de centralizatoarele de care ai nevoie."],
  },
  {
    slugs: ["power-automate", "n8n"],
    label: ["Requests and documents", "Cereri și documente"],
    title: ["See who owns every request", "Vezi cine răspunde de fiecare cerere"],
    price: [2499, 4999],
    outcome: ["Check status in one place and let the next person know when it’s their turn.", "Verifici starea într-un singur loc, iar persoana care preia cererea primește o notificare."],
    deliverables: [
      ["One workflow connecting two applications you use.", "Un flux între două aplicații pe care le folosești."],
      ["One record per request with an owner, deadline and status.", "O înregistrare pentru fiecare cerere, cu responsabil, termen și stare."],
      ["A notification at handoff and a test with a sample request.", "O notificare la predare și un test cu o cerere exemplu."],
    ],
    scope: ["The estimate depends on which systems connect, what triggers the workflow and how exceptions are handled.", "Estimarea depinde de aplicațiile conectate, de ce pornește fluxul și de cum sunt tratate excepțiile."],
  },
  {
    slugs: ["copilot-studio"],
    label: ["AI agents and Copilot", "Agenți AI și Copilot"],
    title: ["Answers from your procedures, with sources", "Răspunsuri din procedurile tale, cu sursa indicată"],
    price: [4499, 7999],
    outcome: ["Ask a question in everyday language and see the procedure behind the answer.", "Pui o întrebare în limbaj obișnuit și vezi procedura pe care se bazează răspunsul."],
    deliverables: [
      ["An assistant pilot covering one topic and one channel, with Copilot Studio as an option.", "Un asistent pilot pentru un subiect și un canal, cu Copilot Studio ca opțiune."],
      ["Answers that cite the documents you select.", "Răspunsuri care indică sursa din documentele pe care le alegi."],
      ["A handoff to a person when the assistant needs help, tested with sample questions.", "Trimitere către un coleg când asistentul are nevoie de ajutor, testată cu întrebări exemplu."],
    ],
    scope: ["The estimate depends on document preparation, access permissions and the chosen channel.", "Estimarea depinde de pregătirea documentelor, permisiunile de acces și canalul ales."],
  },
] as const;

export function ImplementationOffers({ locale, slug, illustrated = false }: { locale: Locale; slug?: string; illustrated?: boolean }) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const selected = offers.filter(offer => !slug || offer.slugs.some(item => item === slug));
  const amount = new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB", {useGrouping:"always"});
  return <section className="editorial-section implementation-pricing" id="pricing" aria-labelledby="pricing-title">
    <div className="editorial-heading">
      <h2 id="pricing-title">{slug
        ? t("How much does an implementation cost?", "Cât costă implementarea?")
        : t("Implementation prices", "Prețuri de implementare")}</h2>
      <p>{t("See what you get and what shapes your quote.", "Vezi ce primești și de ce depinde oferta ta.")}</p>
    </div>
    <div className="implementation-pricing-grid" data-single={Boolean(slug)}>
      {selected.map((offer, index) => <article className="implementation-offer" key={offer.slugs[0]}>
        <header className="implementation-offer-header">
          {illustrated && <OfferScene index={index} />}
          <p className="implementation-offer-category">{copy(locale, offer.label)}</p>
          <h3>{copy(locale, offer.title)}</h3>
          <p>{copy(locale, offer.outcome)}</p>
          <div className="implementation-offer-price">
            <strong>{offer.price.map(value => amount.format(value)).join("–")} <span>{t("RON", "lei")}</span></strong>
            <span>{t("Estimated implementation", "Estimare pentru implementare")}</span>
          </div>
        </header>
        <div className="implementation-offer-body">
          <h4>{t("What you get", "Ce primești")}</h4>
          <ul className="checks">{offer.deliverables.map(item => <li key={item[0]}>{copy(locale, item)}</li>)}</ul>
          <p className="implementation-offer-scope">{copy(locale, offer.scope)}</p>
          {!slug && <div className="implementation-offer-links">{offer.slugs.map(serviceSlug => {
            const service = services.find(item => item.slug === serviceSlug)!;
            return <Link key={serviceSlug} className="text-link" href={`/${locale}/services/${serviceSlug}`}>{copy(locale, service.technology)}</Link>;
          })}</div>}
        </div>
      </article>)}
    </div>
    <div className="implementation-pricing-note">
      <p>{t("Your written offer confirms the final price, applicable taxes and any recurring costs for licenses, AI usage or support.", "Oferta scrisă confirmă prețul final, taxele aplicabile și eventualele costuri recurente pentru licențe, utilizare AI sau suport.")}</p>
      <Link className="button button-primary" href={`/${locale}/contact?engagement=implementation`}>{t("Get a written quote", "Cere o ofertă scrisă")}</Link>
    </div>
  </section>;
}
