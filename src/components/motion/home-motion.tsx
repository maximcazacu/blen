"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PulseRibbon } from "./pulse-ribbon";
import { Pause, Play } from "lucide-react";
import { copy, type Locale } from "@/domain/catalog";
import { usePresentationMotion } from "./use-presentation-motion";

export function StackMotion({ children, locale }: { children: ReactNode; locale: Locale }) {
  // Exclude the sticky navigation when following the workflow anchor on phones.
  const { ref, active, reduced, pageVisible } = usePresentationMotion<HTMLDivElement>("-72px 0px 0px");
  const [paused, setPaused] = useState(false);
  const label = paused
    ? copy(locale, ["Resume illustration", "Reia ilustrația"])
    : copy(locale, ["Pause illustration", "Oprește ilustrația"]);

  const running = active && !reduced && !paused;
  return <div ref={ref} className="automation-stack" data-running={running}>
    <PulseRibbon running={pageVisible && !reduced && !paused} />
    <div className="stack-art">{children}</div>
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
    // Animate the content inside each group, keeping measured controls and scroll targets stable.
    const groups = [
      ".request-top", ".request-board", ".request-controls", ".orbit-heading", ".orbit-stage",
      ".editorial-heading", ".implementation-offer", ".implementation-offer-body", ".implementation-pricing-note",
      ".service-row", ".service-artifact", ".methodology-grid > li", ".example-set article",
      ".explore-items", ".explore-excerpt", ".final-cta",
    ];
    const targets = [
      ...home.current.querySelectorAll(groups.join(",")),
      ...document.querySelectorAll("body > footer .footer-inner > *"),
    ];
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle("home-arrived", isIntersecting);
      }
    });
    targets.forEach(element => observer.observe(element));
    return () => {
      observer.disconnect();
      targets.forEach(element => element.classList.remove("home-arrived"));
    };
  }, []);

  return <div ref={home} className="blen-home">{children}</div>;
}
