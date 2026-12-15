import type { MetadataRoute } from "next";
import { indexingEnabled, languageUrls } from "@/domain/site-config";
import { publicPaths } from "@/domain/search-copy";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexingEnabled()) return [];
  return publicPaths.flatMap(path => {
    const languages = languageUrls(path);
    return (["en", "ro"] as const).map(locale => ({ url: languages[locale], alternates: { languages } }));
  });
}
