import Link from "next/link";
import { copy, services, type Locale } from "@/domain/catalog";

const checks = {
  "excel-automation": {
    question: ["How do you check an automated Excel report?", "Cum verifici un raport Excel automatizat?"],
    example: [
      "Take last week’s sales files and compare the total for each branch with the original exports. Run the same files again to check that no rows are counted twice. Then remove a required column from a copy and check that the report flags the file.",
      "Pornește de la fișierele de vânzări de săptămâna trecută și compară totalul fiecărei filiale cu exportul inițial. Rulează din nou aceleași fișiere și verifică dacă apar dubluri. Într-o copie, elimină o coloană obligatorie și verifică dacă raportul semnalează fișierul.",
    ],
    related: "data-architecture",
    link: ["Choose a reliable data source for reporting", "Alege sursa de date pentru raportare"],
  },
  "power-automate": {
    question: ["What happens when an approval request is incomplete?", "Ce se întâmplă dacă o cerere de aprobare este incompletă?"],
    example: [
      "Try a purchase request with no cost centre. A Power Automate flow can return it to the requester and record the missing field. Once corrected, check that the same request reaches the right approver and that the register shows one decision.",
      "Testează o cerere de achiziție fără centru de cost. Un flux Power Automate o poate trimite înapoi solicitantului și poate consemna ce lipsește. După completare, verifică dacă aceeași cerere ajunge la persoana potrivită și dacă în registru apare o singură decizie.",
    ],
    related: "process-optimization",
    link: ["Define approval rules and exceptions", "Stabilește regulile de aprobare și excepțiile"],
  },
  n8n: {
    question: ["How do you prevent duplicate orders when n8n retries a transfer?", "Cum eviți comenzile duplicate când n8n reia un transfer?"],
    example: [
      "Imagine the order reaches the ERP, but the CRM receives no confirmation. Before creating another record, the workflow can look up the original order ID. Test by sending the same order twice and checking that the ERP contains a single entry.",
      "Comanda ajunge în ERP, dar aplicația CRM nu primește confirmarea. Înainte de a crea o înregistrare nouă, fluxul poate căuta identificatorul comenzii inițiale. Trimite aceeași comandă de test de două ori și verifică dacă apare o singură dată în ERP.",
    ],
    related: "systems-integration",
    link: ["Plan the data exchange between CRM and ERP", "Planifică schimbul de date între CRM și ERP"],
  },
  "copilot-studio": {
    question: ["How do you test an AI agent against your procedures?", "Cum testezi un agent AI pe baza procedurilor tale?"],
    example: [
      "Choose one question answered in an approved document and another the document does not cover. Check the first answer against the cited paragraph. For the second, check that the agent explains what is missing and directs the question to the right person.",
      "Alege o întrebare la care răspunde o procedură aprobată și una pe care documentul nu o acoperă. Compară primul răspuns cu paragraful citat. Pentru a doua întrebare, verifică dacă agentul explică ce informații lipsesc și indică persoana care poate răspunde.",
    ],
    related: "ai-readiness",
    link: ["Assess the data and review steps an AI pilot needs", "Evaluează datele și verificările necesare unui proiect pilot AI"],
  },
} as const;

export function ImplementationCheck({ locale, slug }: { locale: Locale; slug: typeof services[number]["slug"] }) {
  const check = checks[slug];
  return <section className="editorial-section editorial-prose reading-column">
    <h2>{copy(locale, check.question)}</h2>
    <p>{copy(locale, check.example)}</p>
    <Link className="text-link" href={`/${locale}/consulting/${check.related}`}>{copy(locale, check.link)}</Link>
  </section>;
}
