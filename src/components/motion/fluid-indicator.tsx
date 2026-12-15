"use client";

import { useLayoutEffect, useRef } from "react";

const edges = ["top", "right", "bottom", "left"] as const;
type Bounds = Record<(typeof edges)[number], number>;

function insets(rect: DOMRect, layer: DOMRect): Bounds {
  return {
    top: rect.top - layer.top,
    right: layer.right - rect.right,
    bottom: layer.bottom - rect.bottom,
    left: rect.left - layer.left,
  };
}

export function FluidIndicator({
  activeSelector,
  contentSelector,
}: {
  activeSelector: string;
  contentSelector?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const indicator = ref.current;
    const layer = indicator?.parentElement;
    const group = layer?.parentElement;
    if (!indicator || !layer || !group) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const style = getComputedStyle(indicator);
    const lead = Number(style.getPropertyValue("--selection-lead-ms"));
    const trail = Number(style.getPropertyValue("--selection-trail-ms"));
    const enter = Number(style.getPropertyValue("--selection-enter-ms"));
    const easing = style.getPropertyValue("--selection-ease").trim();
    let active: HTMLElement | null = null;
    let destination: Bounds | null = null;
    let contentMotion: Animation[] = [];

    const stopMotion = () => {
      indicator.getAnimations().forEach(animation => animation.cancel());
      contentMotion.forEach(animation => animation.cancel());
      contentMotion = [];
    };

    const align = (animate: boolean, force = false) => {
      const target = group.querySelector<HTMLElement>(activeSelector);
      if (target !== active) {
        if (active) resize.unobserve(active);
        if (target) resize.observe(target);
      }

      const layerRect = layer.getBoundingClientRect();
      const targetRect = target?.getBoundingClientRect();
      if (!target || !targetRect?.width || !targetRect.height || !layerRect.width || !layerRect.height) {
        stopMotion();
        active = target;
        destination = null;
        group.removeAttribute("data-fluid-ready");
        return;
      }

      const next = insets(targetRect, layerRect);
      const previous = destination;
      if (!force && active === target && previous &&
          edges.every(edge => Math.abs(previous[edge] - next[edge]) < 0.1)) return;

      // Read the painted rectangle before canceling a transition, including on reversals.
      const changing = animate && !reduced.matches && previous && active !== target;
      const from = changing ? insets(indicator.getBoundingClientRect(), layerRect) : null;
      stopMotion();
      active = target;
      destination = next;

      for (const edge of edges) indicator.style[edge] = `${next[edge]}px`;
      group.setAttribute("data-fluid-ready", "");
      if (!from) return;

      const movingRight = next.left - from.left > next.right - from.right;
      const movingDown = next.top - from.top > next.bottom - from.bottom;
      const durations: Bounds = {
        top: movingDown ? trail : lead,
        right: movingRight ? lead : trail,
        bottom: movingDown ? lead : trail,
        left: movingRight ? trail : lead,
      };
      for (const edge of edges) {
        if (Math.abs(next[edge] - from[edge]) < 0.1) continue;
        indicator.animate(
          [{ [edge]: `${from[edge]}px` }, { [edge]: `${next[edge]}px` }],
          { duration: durations[edge], easing },
        );
      }
      if (contentSelector && group.parentElement) {
        contentMotion = Array.from(group.parentElement.querySelectorAll(contentSelector), panel =>
          panel.animate(
            [{ opacity: 0.76, transform: "translateY(7px)" }, { opacity: 1, transform: "none" }],
            { duration: enter, easing },
          ),
        );
      }
    };

    const snap = () => align(false);
    const preferenceChanged = () => align(false, true);
    const resize = new ResizeObserver(snap);
    resize.observe(group);
    resize.observe(layer);
    const mutations = new MutationObserver(() => align(true));
    mutations.observe(group, {
      attributes: true,
      attributeFilter: ["aria-current", "aria-pressed", "class", "open"],
      characterData: true,
      childList: true,
      subtree: true,
    });
    document.fonts.addEventListener("loadingdone", snap);
    window.addEventListener("resize", snap);
    reduced.addEventListener("change", preferenceChanged);
    snap();

    return () => {
      mutations.disconnect();
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", snap);
      window.removeEventListener("resize", snap);
      reduced.removeEventListener("change", preferenceChanged);
      stopMotion();
      group.removeAttribute("data-fluid-ready");
    };
  }, [activeSelector, contentSelector]);

  return <span className="fluid-selection-layer" aria-hidden="true">
    <span ref={ref} className="fluid-selection-indicator" />
  </span>;
}
