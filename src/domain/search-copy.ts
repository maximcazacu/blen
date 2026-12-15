import type { Copy } from "./catalog";
import { advisoryServices } from "./advisory.ts";
import { serviceCopy } from "./advisory-copy.ts";

type SearchCopy = {title: Copy; description: Copy};

// Only reviewed marketing routes belong here. Metadata alone does not grant indexability.
export const publicPaths: readonly string[] = [
  "", "/services", "/services/business-consulting", "/services/intelligent-automation", "/services/software-integrations",
  "/services/copilot-studio", "/services/excel-automation", "/services/power-automate", "/services/n8n",
  "/solutions", "/consulting", "/consulting/business-diagnostic", "/how-it-works", "/about", "/contact", "/faq",
  ...advisoryServices.map(slug => "/consulting/" + slug),
];

export const searchCopy: Readonly<Record<string, SearchCopy>> = {
  ...Object.fromEntries(advisoryServices.map(slug => [
    "/consulting/" + slug, { title: serviceCopy[slug].title, description: serviceCopy[slug].summary },
  ])),
  "": {
    title: ["Workflow automation, Excel and AI agents", "Automatizări de procese, Excel și agenți AI"],
    description: ["Automate recurring Excel reports, approvals and document workflows. Explore project prices and AI assistants built with Copilot Studio.", "Automatizează rapoarte Excel, aprobări și fluxuri de documente. Vezi prețuri orientative și exemple de asistenți AI cu Copilot Studio."],
  },
  "/services": {
    title: ["Automation services and implementation prices", "Servicii de automatizare și prețuri"],
    description: ["Compare implementation prices for Excel reporting, request workflows and AI assistants. See what each project includes and request a written quote.", "Compară prețurile pentru raportare Excel, fluxuri de cereri și asistenți AI. Vezi ce include fiecare proiect și cere o ofertă scrisă."],
  },
  "/consulting": {
    title: ["Process consulting and workflow design", "Consultanță pentru optimizarea proceselor"],
    description: ["Explore six consulting services, from mapping bottlenecks to planning data integrations. Start with one workflow or try the five-step diagnostic.", "Alege ce vrei să îmbunătățești, de la aprobări blocate la integrarea datelor. Explorează cele șase servicii sau încearcă diagnosticul în cinci pași."],
  },
  "/consulting/business-diagnostic": {
    title: ["Business process diagnostic in five steps", "Diagnostic de procese în cinci pași"],
    description: ["Assess one recurring task in your browser. Review manual steps, duplicate entries and approval delays to see where automation could help.", "Evaluează în browser o activitate repetitivă. Identifică pașii manuali, datele introduse de două ori și întârzierile care pot fi reduse prin automatizare."],
  },
  "/services/business-consulting": {
    title: ["Business consulting and process mapping", "Consultanță de business și cartografierea proceselor"],
    description: ["See how a process map clarifies who approves requests, where delays begin and which problems to fix before investing in software.", "Vezi cum o hartă de proces clarifică cine aprobă cererile, unde apar întârzieri și ce merită schimbat înainte să investești în software."],
  },
  "/services/intelligent-automation": {
    title: ["Document automation and AI assistants", "Automatizarea documentelor și asistenți AI"],
    description: ["Classify documents, extract fields and route requests for human review. See where rules, AI agents and Microsoft 365 workflows can help.", "Clasifică documente, extrage date și trimite cazurile neclare la verificare. Vezi cum poți combina reguli, agenți AI și fluxuri Microsoft 365."],
  },
  "/services/software-integrations": {
    title: ["Custom software and API integrations", "Software la comandă și integrări prin API"],
    description: ["Connect databases and business apps through APIs. Explore internal portals and dashboards that show request status, owners and failed transfers.", "Conectează baze de date și aplicații prin API. Vezi cum poți urmări cereri, responsabili și transferuri eșuate într-un singur portal intern."],
  },
  "/services/excel-automation": {
    title: ["Excel reporting automation", "Automatizare Excel și raportare"],
    description: ["Combine recurring Excel files, flag missing data and refresh one reusable report. See the implementation estimate and what it includes.", "Centralizează fișiere Excel recurente, identifică datele lipsă și actualizează un raport reutilizabil. Vezi estimarea și ce include."],
  },
  "/services/power-automate": {
    title: ["Approval workflows with Power Automate", "Fluxuri de aprobare cu Power Automate"],
    description: ["Connect two applications to route requests, track owners and deadlines, and notify the next person. Explore the workflow implementation estimate.", "Conectează două aplicații pentru a distribui cereri, urmări responsabilii și termenele și trimite notificări. Vezi estimarea pentru implementare."],
  },
  "/services/n8n": {
    title: ["App and data integration with n8n", "Integrări între aplicații cu n8n"],
    description: ["Build an n8n workflow to move records between your tools and make handoffs visible. See the scope and estimated cost of an integration.", "Construiește un flux n8n care mută date între aplicații și face predarea cererilor vizibilă. Vezi ce include integrarea și cât poate costa."],
  },
  "/services/copilot-studio": {
    title: ["AI agents with Microsoft Copilot Studio", "Agenți AI cu Microsoft Copilot Studio"],
    description: ["Pilot a Copilot Studio assistant that answers from your procedures, cites its sources and hands off to a person when needed. See estimated prices.", "Testează un asistent Copilot Studio care răspunde din proceduri, arată sursa și trimite întrebările către un coleg. Vezi prețurile orientative."],
  },
  "/solutions": {
    title: ["Workflow automation examples", "Exemple de automatizare a proceselor"],
    description: ["Explore examples of an equipment request, a recurring report and a workflow handoff. See how each could work in your organization.", "Explorează exemple de cereri pentru echipamente, rapoarte recurente și predarea unui flux. Vezi cum s-ar putea aplica în organizația ta."],
  },
  "/how-it-works": {
    title: ["How an automation project works", "Cum decurge un proiect de automatizare"],
    description: ["See how we audit a process, agree on priorities and test an automation with real scenarios before handover.", "Vezi cum analizăm un proces, stabilim prioritățile și testăm automatizarea cu scenarii reale înainte de predare."],
  },
  "/about": {
    title: ["About blen. and our automation work", "Despre blen. și proiectele de automatizare"],
    description: ["Get to know blen.’s approach to process consulting, software delivery and automation for teams, businesses and independent professionals.", "Află cum lucrează blen. în consultanță, dezvoltare software și automatizare pentru echipe, firme și profesioniști independenți."],
  },
  "/contact": {
    title: ["Request a project quote or process audit", "Cere o ofertă sau un audit de proces"],
    description: ["Describe the recurring task you want to automate or the process you want to audit. Contact Maxim Cazacu to discuss the scope.", "Descrie activitatea repetitivă pe care vrei să o automatizezi sau procesul pe care vrei să îl analizezi. Discută proiectul cu Maxim Cazacu."],
  },
  "/faq": {
    title: ["Automation FAQ, quotes and invoicing", "Întrebări despre automatizare, oferte și facturare"],
    description: ["Find answers about process audits, AI tools, project quotes and billing, including how Life Skills SRL issues invoices for blen. projects.", "Vezi răspunsuri despre audituri, instrumente AI, oferte și facturare, inclusiv cine emite facturile pentru proiectele blen."],
  },
  "/provider": {
    title: ["Life Skills SRL billing details", "Date de facturare Life Skills SRL"],
    description: ["Find the company registration, VAT number and billing contact for Life Skills SRL, the issuer of invoices for paid blen. projects.", "Găsește datele de înregistrare, codul de TVA și contactul de facturare pentru LIFE SKILLS SRL, emitentul facturilor pentru proiectele blen."],
  },
};
