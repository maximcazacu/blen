"use client";

import { useEffect, useRef, useState } from "react";

export function useMotionPreferences() {
  const [reduced, setReduced] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduced(preference.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return { reduced, pageVisible };
}

export function usePresentationMotion<T extends HTMLElement>(rootMargin = "0px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { reduced, pageVisible } = useMotionPreferences();

  useEffect(() => {
    const element = ref.current;
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin, threshold: 0.15 })
      : null;
    if (element && observer) observer.observe(element);
    else setInView(true);

    return () => observer?.disconnect();
  }, [rootMargin]);

  return { ref, reduced, active: inView && pageVisible };
}
