"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { copy, services, type Locale } from "@/domain/catalog";
import { usePresentationMotion } from "./motion/use-presentation-motion";

export function ToolOrbit({ locale }: { locale: Locale }) {
  const [paused, setPaused] = useState(false);
  const { ref, active } = usePresentationMotion<HTMLUListElement>();
  const t = (en: string, ro: string) => copy(locale, [en, ro]);
  return <section className="editorial-section tool-orbit" aria-labelledby="tools-heading">
    <div className="orbit-heading">
      <h2 id="tools-heading">{t("The tools we build with", "Cu ce construim automatizările")}</h2>
      <button type="button" className="orbit-toggle" aria-controls="tool-list" onClick={() => setPaused(!paused)}>
        {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
        {paused ? t("Resume motion", "Reia animația") : t("Pause motion", "Oprește animația")}
      </button>
    </div>
    <ul ref={ref} className="orbit-stage" id="tool-list" data-paused={!active || paused}>
      {services.map((service, index) => <li key={service.slug} style={{ "--delay": `${-index * 8}s` } as CSSProperties}>
        <Link className="orbit-card" href={`/${locale}/services/${service.slug}`}>
          <Image src={service.icon} width={66} height={66} alt="" unoptimized />
          <span>{copy(locale, service.technology)}</span>
        </Link>
      </li>)}
    </ul>
  </section>;
}
