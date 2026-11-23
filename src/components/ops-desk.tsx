"use client";

import { useState } from "react";
import { copy,type Locale } from "@/domain/catalog";

const incidents=[
  {id:"OPS-031",store:["Sample store A","Magazin fictiv A"],title:["Refrigeration alert","Alertă de refrigerare"],classification:["Equipment · temperature","Echipament · temperatură"],owner:["Store lead","Responsabilul magazinului"],action:["Verify the reading and decide whether to escalate to maintenance.","Verifică temperatura și decide dacă sesizarea trebuie transmisă echipei de mentenanță."],history:[["Temperature warning reported","Avertizare de temperatură raportată"],["Classified and assigned for review","Clasificată și atribuită pentru verificare"]]},
  {id:"OPS-042",store:["Sample store B","Magazin fictiv B"],title:["Checkout printer stopped","Imprimanta de la casă s-a oprit"],classification:["Equipment · checkout","Echipament · casă de marcat"],owner:["Shift supervisor","Responsabilul de tură"],action:["Confirm the impact and approve a technician request if needed.","Confirmă impactul și aprobă o solicitare către tehnician dacă este necesar."],history:[["Printer issue reported by cashier","Problemă la imprimantă raportată de casier"],["Queued for review by the shift supervisor","Trimisă responsabilului de tură pentru verificare"]]},
  {id:"OPS-047",store:["Sample store C","Magazin fictiv C"],title:["Receiving door fault","Defecțiune la ușa de recepție"],classification:["Equipment · receiving","Echipament · recepție"],owner:["Maintenance coordinator","Coordonatorul de mentenanță"],action:["Review the store lead’s notes before authorizing the escalation.","Verifică notițele responsabilului de magazin înainte de a aproba escaladarea."],history:[["Door fault recorded","Defecțiunea a fost înregistrată"],["Store lead requested escalation","Responsabilul magazinului a solicitat escaladarea"]]},
] as const;

export function OpsDesk({locale}:{locale:Locale}) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const [selected,setSelected]=useState(0);
  const incident=incidents[selected];
  return <section className="ops-desk" aria-labelledby="incident-desk-title">
    <div className="request-top"><h2 id="incident-desk-title">{t("Incident desk","Registru de incidente")}</h2><span className="preview-badge">{t("Fictional incidents","Incidente fictive")}</span></div>
    <div className="explore-index">
      <div className="explore-items">{incidents.map((item,index)=><button type="button" key={item.id} aria-pressed={selected===index} onClick={()=>setSelected(index)}><strong>{copy(locale,item.title)}</strong><span>{item.id} · {copy(locale,item.store)}</span></button>)}</div>
      <div className="explore-excerpt stack" role="status"><p className="mono">{incident.id} · {copy(locale,incident.store)}</p><h3>{copy(locale,incident.title)}</h3>
        <dl className="advisory-facts"><div><dt>{t("Classification","Clasificare")}</dt><dd>{copy(locale,incident.classification)}</dd></div><div><dt>{t("Responsible role","Rol responsabil")}</dt><dd>{copy(locale,incident.owner)}</dd></div><div><dt>{t("Human review and escalation","Verificare umană și escaladare")}</dt><dd>{copy(locale,incident.action)}</dd></div></dl>
        <h4>{t("Decision history","Istoricul deciziilor")}</h4><ol className="reading-list">{incident.history.map(entry=><li key={entry[0]}>{copy(locale,entry)}</li>)}</ol>
      </div>
    </div>
  </section>;
}
