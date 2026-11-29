"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import { copy, currency, statusLabel, type Locale, type Product } from "@/domain/catalog";
import { ProductExcerpt } from "./product-excerpt";
export type Listed = Product & {displayPrice?:{EUR:number;RON:number}};
export function Market({locale,products}:{locale:Locale;products:Listed[]}) {
  const t=(en:string,ro:string)=>copy(locale,[en,ro]);
  const [query,setQuery]=useState("");
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [category,setCategory]=useState("");
  const [sort,setSort]=useState("");
  const [code,setCode]=useState<"EUR"|"RON">(locale==="ro"?"RON":"EUR");
  const showTestPrices=products.some(product=>Boolean(product.displayPrice));
  const hasFilters=Boolean(query||category||sort);
  function resetFilters(){setQuery("");setCategory("");setSort("");}
  const categoryLabel=(value:string)=>value==="Reporting"?t("Reporting","Raportare"):value==="Custom"?t("Custom","La comandă"):value;
  const items=products.filter(product=>(!category || product.category===category) && (copy(locale,product.title)+" "+copy(locale,product.description)).toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)));
  if(sort==="price")items.sort((a,b)=>(a.displayPrice?.[code]??Infinity)-(b.displayPrice?.[code]??Infinity));
  if(sort==="title")items.sort((a,b)=>copy(locale,a.title).localeCompare(copy(locale,b.title),locale));
  return <>
    <button type="button" className="button button-secondary market-filter-toggle" aria-expanded={filtersOpen} aria-controls="market-filters" onClick={()=>setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={16} aria-hidden/>{t("Catalog filters","Filtre pentru catalog")}</button>
    <div className="filters glass" id="market-filters" data-open={filtersOpen} data-test-prices={showTestPrices}><label className="search"><Search size={17}/><input value={query} onChange={event=>setQuery(event.target.value)} aria-label={t("Search products","Caută produse")} placeholder={t("Search automations…","Caută automatizări…")}/></label>
      <label><span className="sr-only">{t("Category","Categorie")}</span><select value={category} onChange={event=>setCategory(event.target.value)}><option value="">{t("All categories","Toate categoriile")}</option>{[...new Set(products.map(product=>product.category))].map(value=><option key={value} value={value}>{categoryLabel(value)}</option>)}</select></label>
      <label><span className="sr-only">{t("Sort","Sortare")}</span><select value={sort} onChange={event=>setSort(event.target.value)}><option value="">{t("Featured","Recomandate")}</option>{showTestPrices&&<option value="price">{t("Lowest test price","Cel mai mic preț de test")}</option>}<option value="title">{t("Name","Nume")}</option></select></label>
      {showTestPrices&&<label><span className="sr-only">{t("Currency","Monedă")}</span><select value={code} onChange={event=>setCode(event.target.value==="EUR"?"EUR":"RON")}><option>EUR</option><option>RON</option></select></label>}
    </div>
    {hasFilters&&<div className="active-filters">
      {query.trim()&&<span className="preview-badge">{t("Search","Căutare")}: {query.trim()}</span>}
      {category&&<span className="preview-badge">{categoryLabel(category)}</span>}
      <button type="button" className="text-link" onClick={resetFilters}>{t("Clear filters","Șterge filtrele")}</button>
    </div>}
    <p className="mono muted market-count" role="status">{items.length} {t("results","rezultate")}</p>
    {!items.length&&<div className="empty glass"><h2>{t("No matching automations","Nicio automatizare nu corespunde")}</h2><p>{t("Try a different search or clear the filters.","Încearcă altă căutare sau șterge filtrele.")}</p>{hasFilters&&<button type="button" className="button button-secondary" onClick={resetFilters}>{t("Show all templates","Arată toate șabloanele")}</button>}</div>}
    <div className="pillar-grid market-grid">{items.map(product=>{return <Link key={product.id} className="product-card glass" href={`/${locale}/marketplace/${product.slug}`}>
      <div className="product-image" data-tone={product.category==="Reporting"?"blue":"green"}><ProductExcerpt locale={locale} template={product.template}/><span className="chip">{statusLabel(locale,product.status)}</span></div>
      <div className="product-content"><p className="eyebrow">{categoryLabel(product.category)} · v{product.version}</p><h3>{copy(locale,product.title)}</h3><p>{copy(locale,product.description)}</p>
      <div className="product-footer"><span>{product.displayPrice?t("Test price","Preț de test")+": "+currency(locale,product.displayPrice[code],code):statusLabel(locale,product.status)}</span><ArrowUpRight size={18}/></div></div></Link>})}</div>
  </>;
}
