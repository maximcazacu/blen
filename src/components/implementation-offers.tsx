import Link from "next/link";
import { copy, type Locale } from "@/domain/catalog";

const offers = [
  { slugs: ["excel-automation"], price: [900, 1800],
    title: ["A weekly Excel report ready to check", "Raportul săptămânal Excel, gata de verificat"],
    scope: ["Consolidate files with the same structure, flag missing data and get instructions for running the next report.", "Reunești fișiere cu aceeași structură, vezi unde lipsesc date și primești instrucțiuni pentru următorul raport."] },
  { slugs: ["power-automate", "n8n"], price: [2500, 5000],
    title: ["An owner and a deadline for every request", "Un responsabil și un termen pentru fiecare cerere"],
    scope: ["Connect two applications in one workflow, track each request’s status and notify the next person responsible.", "Conectezi două aplicații într-un flux, urmărești starea cererii și notifici persoana care trebuie să o preia."] },
  { slugs: ["copilot-studio"], price: [4500, 8000],
    title: ["Answers from your procedures, with sources", "Răspunsuri din procedurile tale, cu sursa indicată"],
    scope: ["Pilot an assistant for one topic in one channel. It cites the procedure and hands the question to a person when needed.", "Testezi un asistent pentru un subiect, într-un singur canal. Indică procedura și trimite întrebarea unei persoane când e nevoie."] },
] as const;

export function ImplementationOffers({ locale, slug }: { locale: Locale; slug?: string }) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const selected = offers.filter(offer => !slug || offer.slugs.some(item => item === slug));
  return <section className="editorial-section">
    <h2>{t("What an implementation can cost", "Cât poate costa implementarea")}</h2>
    <ul className="offer-list">{selected.map(offer => <li key={offer.slugs[0]}>
      <h3><Link href={`/${locale}/services/${offer.slugs[0]}`}>{copy(locale, offer.title)}</Link></h3>
      <p>{copy(locale, offer.scope)}</p>
      <strong>{offer.price.map(amount => new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB", {useGrouping:"always"}).format(amount)).join("–")} lei</strong>
    </li>)}</ul>
    <p>{t("These are estimates. Show Maxim one recurring task and agree what a successful result looks like. Your written offer covers the total and any recurring licensing, AI usage or support costs. Try the result on a fresh case at handover.", "Prețurile sunt orientative. Îi descrii lui Maxim o activitate repetitivă și stabiliți cum arată un rezultat bun. Oferta scrisă precizează totalul și eventualele costuri recurente pentru licențe, utilizare AI sau suport. La predare, testezi soluția pe un caz nou.")}</p>
    <Link className="text-link" href={`/${locale}/contact?engagement=implementation`}>{t("Describe your task to Maxim", "Descrie-i lui Maxim activitatea ta")}</Link>
  </section>;
}
