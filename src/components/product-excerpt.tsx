import { copy,type Locale,type Product } from "@/domain/catalog";

export function ProductExcerpt({locale,template}: {locale:Locale;template:Product["template"]}) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const rows=template==="reporting"?[
    [t("Orders","Comenzi"),"3"],
    [t("Rows reported","Rânduri raportate"),"3"],
  ]:[
    ["ORD-101",t("Processed","Procesată")],
    ["ORD-102",t("In review","În verificare")],
  ];
  return <div className="product-excerpt">
    <div aria-hidden className="excerpt-sheet-title"><i/><span>{template==="reporting"?t("Summary sheet","Foaie de sinteză"):t("Structured range","Zonă structurată")}</span></div>
    <table><caption>{t("Illustrative preview","Previzualizare ilustrativă")}</caption>
      <thead><tr><th scope="col">{template==="reporting"?t("Metric","Indicator"):t("Order ID","ID comandă")}</th><th scope="col">{template==="reporting"?t("Count","Număr"):t("Status","Stare")}</th></tr></thead>
      <tbody>{rows.map(([label,value])=><tr key={label}><td>{label}</td><td>{value}</td></tr>)}</tbody>
    </table>
  </div>;
}
