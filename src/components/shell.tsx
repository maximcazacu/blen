"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ChevronDown, Globe2, Menu, X } from "lucide-react";
import { copy, type Locale } from "@/domain/catalog";
import { opsName } from "@/domain/site-config";
import { FluidIndicator } from "./motion/fluid-indicator";

export function Logo({ locale }: { locale: Locale }) {
  return <Link href={`/${locale}`} className="brand" aria-label="blen.">
    <Image src="/blen.svg" width={97} height={31} alt="" loading="eager" unoptimized />
  </Link>;
}

export function ReducedEffects({locale}: {locale:Locale}) {
  const [reduced,setReduced]=useState(false);
  useEffect(()=>{
    try {
      const setting=localStorage.getItem("blen-reduced-effects")==="1";
      setReduced(setting);
      document.documentElement.toggleAttribute("data-reduced-effects",setting);
    } catch { /* A session preference is still available without storage. */ }
  },[]);
  return <button type="button" aria-pressed={reduced} onClick={()=>{
    const next=!reduced;
    setReduced(next);
    document.documentElement.toggleAttribute("data-reduced-effects",next);
    try { localStorage.setItem("blen-reduced-effects",next?"1":"0"); } catch { /* Keep the session preference. */ }
  }}>{copy(locale,["Reduce transparency","Redu transparența"])}</button>;
}

export function Navigation({ locale, preview }: { locale: Locale; preview: boolean }) {
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const path = usePathname() || `/${locale}`;
  const area=path.split("/")[2]??"";
  const workspace=area==="admin"||area==="dashboard";
  const app=["builder","checkout","login","register","forgot-password","dashboard","admin"].includes(area);
  const [menu, setMenu] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const other = locale === "ro" ? "en" : "ro";
  const switchTo = `/${other}${path.slice(3)}`;
  const href=(slug:string)=>`/${locale}/${slug}`;
  const close=()=>{
    setMenu(false);
    nav.current?.querySelectorAll("details[open]").forEach(group=>group.removeAttribute("open"));
  };
  useEffect(()=>{
    const dismiss=(event:PointerEvent)=>{
      if(event.target instanceof Node && !nav.current?.contains(event.target) && !trigger.current?.contains(event.target)){
        setMenu(false);
        nav.current?.querySelectorAll("details[open]").forEach(group=>group.removeAttribute("open"));
      }
    };
    document.addEventListener("pointerdown",dismiss);
    return ()=>document.removeEventListener("pointerdown",dismiss);
  },[]);
  const navLink=(slug:string,label:string)=> <Link href={href(slug)} className={path===href(slug)||path.startsWith(href(slug)+"/")?"active":undefined} aria-current={path===href(slug)?"page":undefined} onClick={close}>{label}</Link>;
  const inquiry=t("Discuss a project","Discută un proiect");
  return <header className={`topbar blen-topbar ${app?"app-topbar":"marketing-nav"}`} onKeyDown={event=>{
    if(event.key!=="Escape")return;
    const details=event.target instanceof Element?event.target.closest("details[open]"):null;
    if(details){details.removeAttribute("open");details.querySelector("summary")?.focus();}
    else if(menu){close();trigger.current?.focus();}
  }}>
    <div className="nav-content">
      <Logo locale={locale} />
      {app?<Link href={`/${locale}`} className="app-back"><ArrowLeft size={16} aria-hidden/>{t("Main site","Site principal")}</Link>:<>
        <button ref={trigger} className="icon-button mobile-menu" aria-expanded={menu} aria-controls="main-nav" aria-label={t("Menu", "Meniu")} onClick={()=>{if(menu)close();else setMenu(true);}}>{menu?<X size={20}/>:<Menu size={20}/>}</button>
        <nav id="main-nav" ref={nav} aria-label={t("Main","Principal")} className={`fluid-selection fluid-header${menu?" open":""}`}>
          <FluidIndicator activeSelector=":scope > a.active, :scope > details:has(a.active) > summary" />
          {navLink("services",t("Services","Servicii"))}
          {navLink("solutions",t("Solutions","Soluții"))}
          {navLink("how-it-works",t("How we work","Cum lucrăm"))}
          {navLink("about",t("About","Despre"))}
          <details className="nav-group"><summary>{t("Explore","Explorează")}<ChevronDown size={15} aria-hidden/></summary><div>
            {navLink("builder",t("Automation Builder","Editor de automatizări"))}
            {navLink("marketplace",preview?t("Marketplace","Catalog"):t("Demo catalog","Catalog demo"))}
            {navLink("ops",opsName)}
            {!preview&&navLink("dashboard",t("Workspace preview","Previzualizare spațiu de lucru"))}
          </div></details>
          <details className="nav-group"><summary>{t("Get started","Începe")}<ChevronDown size={15} aria-hidden/></summary><div>
            {navLink("contact",t("Request a process audit","Solicită un audit de proces"))}
            {navLink("consulting/business-diagnostic",t("Try the process diagnostic","Încearcă diagnosticul de proces"))}
          </div></details>
          <div className="mobile-nav-extras">
            {preview&&navLink("dashboard",t("Workspace","Contul meu"))}
            {navLink("faq",t("FAQ","Întrebări frecvente"))}
            <Link className="button button-primary" href={href("contact?engagement=implementation")} onClick={close}>{inquiry}</Link>
          </div>
        </nav>
      </>}
      <div className="nav-actions">
        {area==="admin"&&<span className="preview-badge">{t("Admin demo","Demonstrație admin")}</span>}
        <Link aria-label={t("Switch to Romanian","Schimbă limba în engleză")} href={switchTo} hrefLang={other} className="locale" onClick={event=>{
          if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
          event.preventDefault();
          window.location.assign(switchTo+window.location.search+window.location.hash);
        }}><Globe2 size={16} aria-hidden/>{locale.toUpperCase()}</Link>
        {preview&&!workspace&&<Link className="workspace-utility" href={href("dashboard")}>{t("Workspace","Contul meu")}</Link>}
        {!app&&<Link className="button button-primary nav-project" href={href("contact?engagement=implementation")}>{inquiry}<ArrowUpRight size={15} aria-hidden/></Link>}
      </div>
    </div>
  </header>;
}
