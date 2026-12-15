"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { copy, type Locale } from "@/domain/catalog";
import { usePresentationMotion } from "./use-presentation-motion";

export function StackMotion({ children, locale }: { children: ReactNode; locale: Locale }) {
  // Exclude the sticky navigation when following the workflow anchor on phones.
  const { ref, active, reduced } = usePresentationMotion<HTMLDivElement>("-72px 0px 0px");
  const [paused, setPaused] = useState(false);
  const label = paused
    ? copy(locale, ["Resume illustration", "Reia ilustrația"])
    : copy(locale, ["Pause illustration", "Oprește ilustrația"]);

  return <div ref={ref} className="automation-stack" data-running={active && !reduced && !paused}>
    {children}
    {!reduced && <button type="button" className="stack-toggle" title={label} aria-label={label}
      onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
    </button>}
  </div>;
}

export function HomeMotion({ children }: { children: ReactNode }) {
  const home = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!home.current || !("IntersectionObserver" in window)) return;
    // Leave the server-rendered page visible, even without JS or when opening a deep link.
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        if (boundingClientRect.top > 0) target.classList.add("home-arrived");
        observer.unobserve(target);
      }
    });
    home.current.querySelectorAll(
      ".implementation-offer, .service-artifact, .methodology-grid > li, .example-set article, .final-cta"
    ).forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <div ref={home} className="blen-home">{children}</div>;
}
