import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PulseBackground, WaveControl } from "@/components/motion/pulse-background";
import { Logo, Navigation, ReducedEffects } from "@/components/shell";
import { copy, type Locale } from "@/domain/catalog";
import { brand, indexingEnabled, opsName, siteDescription, siteOrigin, tagline } from "@/domain/site-config";
import { previewEnabled } from "@/server/config";
import { provider, salUrl } from "@/components/legal";
import "../theme.css";
import "../motion.css";
import "../blen.css";
import "../selection-motion.css";
import "../tool-orbit.css";
import "../home-motion.css";
import "../section-motion.css";
import "../pulse.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === "ro" ? "ro" : "en";
  const description = copy(lang, siteDescription);
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: brand + " — " + copy(lang, tagline), template: "%s | " + brand },
    description,
    applicationName: brand,
    icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
    robots: { index: indexingEnabled(), follow: indexingEnabled() },
  };
}

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (value !== "en" && value !== "ro") notFound();
  const locale: Locale = value;
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  const preview = previewEnabled();
  const groups = [
    {title:t("Services","Servicii"),links:[
      ["services/business-consulting",t("Business consulting","Consultanță de business")],
      ["services/intelligent-automation",t("AI and automation","AI și automatizare")],
      ["services/software-integrations",t("Software and integrations","Software și integrări")],
      ["consulting/business-diagnostic",t("Process diagnostic","Diagnostic de proces")],
    ]},
    {title:t("Explore","Explorează"),links:[
      ["solutions",t("Solutions","Soluții")],["builder",t("Automation Builder","Editor de automatizări")],
      ["marketplace",t("Demo catalog","Catalog demo")],["ops",opsName],
      ["dashboard",t("Workspace preview","Previzualizare spațiu de lucru")],
      ...(preview?[["admin",t("Admin demo","Demonstrație admin")]]:[]),
    ]},
    {title:t("Company","Companie"),links:[
      ["about",t("About","Despre")],["how-it-works",t("How we work","Cum lucrăm")],
      ["faq",t("FAQ","Întrebări frecvente")],["contact",t("Contact and audit","Contact și audit")],
      ["contact?engagement=implementation",t("Discuss a project","Discută un proiect")],
    ]},
    {title:t("Legal","Informații legale"),links:[
      ["privacy",t("Privacy","Confidențialitate")],["cookies",t("Cookies","Module cookie")],
      ["terms",t("Terms","Termeni")],["provider",t("Provider","Prestator")],["complaints",t("Complaints","Reclamații")],
      ["delivery",t("Delivery","Livrare")],["refunds",t("Refunds","Rambursări")],["licensing",t("Licensing","Licențe")],
    ]},
  ];
  return <html lang={locale} data-scroll-behavior="smooth"><body>
    <a className="skip" href="#main">{t("Skip to content", "Sari la conținut")}</a>
    <PulseBackground>
      <Navigation locale={locale} preview={preview} />
      <main id="main" className="shell">{children}</main>
      <footer><div className="footer-inner">
        <div><Logo locale={locale} /><p>{t("Process consulting, automation and custom software.","Consultanță de proces, automatizare și software la comandă.")}</p>
          <p><Link href={`/${locale}/provider`}>{t("Billing","Facturare")} · {provider.name}</Link></p>
          {preview&&<p>{t("Local preview","Previzualizare locală")}</p>}
          <div className="footer-group">
            <ReducedEffects locale={locale} />
            <WaveControl locale={locale} />
          </div>
        </div>
        {groups.map(group=><nav className="footer-group" key={group.title} aria-label={group.title}><strong>{group.title}</strong>
          {group.links.map(([slug,label])=><Link key={slug} href={"/"+locale+"/"+slug}>{label}</Link>)}
          {group.title===t("Legal","Informații legale")&&<a href={salUrl}>ANPC · SAL</a>}
        </nav>)}
      </div></footer>
    </PulseBackground>
  </body></html>;
}
