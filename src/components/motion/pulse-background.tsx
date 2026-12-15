"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { copy, type Locale } from "@/domain/catalog";
import { PulseRibbon } from "./pulse-ribbon";
import { useMotionPreferences } from "./use-presentation-motion";

type PulseState = {
  paused: boolean;
  toggle: () => void;
  setStack: (stack: HTMLDivElement | null) => void;
};

const PulseContext = createContext<PulseState | null>(null);

export function usePulse() {
  const pulse = useContext(PulseContext);
  if (!pulse) throw new Error("Pulse controls require PulseBackground");
  return pulse;
}

// One canvas and one pause state survive navigation within the locale layout.
export function PulseBackground({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => setPaused(value => !value);

  return <PulseContext.Provider value={{ paused, toggle, setStack }}>
    <PulseRibbon stack={stack} paused={paused} />
    {children}
  </PulseContext.Provider>;
}

export function WaveControl({ locale }: { locale: Locale }) {
  const { paused, toggle } = usePulse();
  const { reduced } = useMotionPreferences();
  if (reduced) return null;
  return <button type="button" className="wave-toggle" onClick={toggle}>
    {paused
      ? copy(locale, ["Resume background waves", "Reia animația de fundal"])
      : copy(locale, ["Pause background waves", "Oprește animația de fundal"])}
  </button>;
}
