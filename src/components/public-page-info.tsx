import Link from "next/link";
import { copy, type Locale } from "@/domain/catalog";
import { publicPaths, searchCopy } from "@/domain/search-copy";
import { brand, languageUrls, siteOrigin } from "@/domain/site-config";

export function PublicPageInfo({ locale, path }: { locale: Locale; path: string }) {
  if (!publicPaths.includes(path)) return null;

  const url = languageUrls(path)[locale];
  const home = languageUrls("")[locale];
  const name = copy(locale, searchCopy[path].title);
  const description = copy(locale, searchCopy[path].description);
  const website = {
    "@type": "WebSite", "@id": siteOrigin() + "/#website", name: brand,
    url: siteOrigin() + "/", inLanguage: ["ro", "en"],
  };
  const [, parent, slug] = path.split("/");
  const isService = Boolean(slug) && (parent === "services" ||
    (parent === "consulting" && slug !== "business-diagnostic"));
  const trail = slug ? [
    { name: copy(locale, ["Home", "Acasă"]), url: home },
    { name: parent === "services" ? copy(locale, ["Services", "Servicii"]) : copy(locale, ["Consulting", "Consultanță"]), url: home + "/" + parent },
    { name, url },
  ] : [];
  const page = {
    "@type": path === "/about" ? "AboutPage" : path === "/contact" ? "ContactPage" : "WebPage",
    "@id": url + "#page", url, name, description, inLanguage: locale,
    isPartOf: { "@id": website["@id"] },
    mainEntity: isService ? {
      "@type": "Service", "@id": url + "#service", url, name, description,
      brand: { "@type": "Brand", name: brand },
    } : undefined,
    breadcrumb: trail.length ? {
      "@type": "BreadcrumbList",
      itemListElement: trail.map((step, index) => ({
        "@type": "ListItem", position: index + 1, name: step.name, item: step.url,
      })),
    } : undefined,
  };
  const data = { "@context": "https://schema.org", "@graph": [website, page] };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
    {trail.length > 0 && <nav className="breadcrumbs" aria-label={copy(locale, ["Breadcrumb", "Navigare în pagină"])}>
      {trail.slice(0, -1).map(step => <span key={step.url}>
        <Link href={new URL(step.url).pathname}>{step.name}</Link> <span aria-hidden>/</span>
      </span>)}
      <span aria-current="page">{name}</span>
    </nav>}
  </>;
}
