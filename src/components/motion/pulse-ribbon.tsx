import { useEffect, useRef } from "react";
import { useMotionPreferences } from "./use-presentation-motion";

type Opening = { height: number; top: number; center: number; span: number };

function drawRibbon(ctx: CanvasRenderingContext2D, width: number, height: number,
  hero: Opening, time: number, gradient: CanvasGradient, scroll: number) {
  const phone = width <= 800;
  // Ease from the original glass stack composition into a continuous viewport wave.
  const progress = hero.height ? Math.min(1, scroll / (hero.height * .85)) : 1;
  const blend = progress * progress * (3 - 2 * progress);
  const mix = (start: number, end: number) => start + (end - start) * blend;
  const phase = scroll / Math.max(560, height) * 1.65 + time * .24;
  const center = mix(hero.center, height * (.55 + .1 * Math.sin(phase)));
  const span = mix(hero.span, Math.min(height * .8, width * .98));
  const sweep = span * .32 * Math.cos(phase);
  const bend = span * .44 * Math.sin(phase);
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = gradient;
  ctx.globalCompositeOperation = "lighter";
  // A soft glow under fine strands. Each strand follows the same pair of curves.
  for (const glow of [true, false]) {
    const count = glow ? 18 : 54;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1) - .5;
      const left = phone ? hero.center + hero.span * (.32 + u * .36)
        : hero.top + hero.height * (.86 + .15 * u + .035 * Math.sin(time * .8 + 3 * u));
      const crest = Math.cos(.82 * time + u * 5);
      const right = hero.center - hero.span * (.37 + .39 * u + .105 * crest);
      const dy = span * (.07 * Math.sin(time + u * 6) + .42 * u);
      ctx.beginPath();
      ctx.moveTo(-2, mix(left, center + sweep + dy));
      const end = mix(right, center - sweep - span * (.42 * u + .1 * crest));
      if (phone) {
        ctx.bezierCurveTo(width * .25, mix(center + span * (-.4 * u - .25) + dy * .4, center - bend - dy * 1.4),
          width * .71, mix(center + span * (.38 * u + .33), center + bend + dy * 1.5), width + 2, end);
      } else {
        ctx.bezierCurveTo(width * .22, mix(hero.top + hero.height * (.93 - .14 * u), center - bend - dy),
          width * .39, mix(hero.top + hero.height * (.96 + .23 * u) + dy * .55, center - bend + dy),
          width * .56, mix(center + span * .34 + dy * .78, center + dy * .6));
        ctx.bezierCurveTo(width * .72, mix(center + dy * .35, center + bend),
          width * .85, mix(center + span * (-.48 * u + .12 * Math.sin(time * .72 + u * 3)), center + bend - dy),
          width + 2, end);
      }
      ctx.lineWidth = glow ? 12 + blend * 6 : i % 8 === 0 ? 1.6 + blend : .85 + blend * .25;
      ctx.globalAlpha = (glow ? .035 + blend * .036 : .5 + blend * .17) * (.75 + .25 * Math.cos(u * 6 + time));
      ctx.stroke();
    }
  }
  for (let i = 0; i < 84; i++) {
    const x = ((i * .618 + time * .011) % 1) * width;
    const y = center + (Math.sin(i * 44) * .55 + .04 * Math.sin(time + i)) * span;
    ctx.globalAlpha = (.5 + .4 * Math.sin(i + time * 1.3)) * (!phone && x < width * .53 ? blend : 1);
    ctx.fillStyle = i % 2 ? "#ffbf95" : "#ff80dd";
    ctx.beginPath();
    ctx.arc(x, y, i % 7 === 0 ? 2 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function PulseRibbon({ paused, stack }: { paused: boolean; stack: HTMLDivElement | null }) {
  // Media and visibility changes only affect the canvas, never the streamed page tree.
  const { pageVisible, reduced } = useMotionPreferences();
  const running = pageVisible && !reduced && !paused;
  const ref = useRef<HTMLCanvasElement>(null);
  const phase = useRef(2.5);
  const position = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const opening = stack?.parentElement;
    if (!canvas || !ctx) return;

    let draw = () => {};
    let fadeDistance = 0;
    let lastShade = -1;
    // Keep contrast over text even when the visitor scrolls with animation paused.
    const shade = () => {
      const progress = fadeDistance ? Math.max(0, Math.min(1, scrollY / fadeDistance)) : 1;
      if (progress === lastShade) return;
      lastShade = progress;
      canvas.style.opacity = String(1 - .7 * progress);
    };
    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio, 1.5, 2048 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      ["#4b38ff", "#9744ff", "#ff3ead", "#ffa45d", "#ff4da6", "#8d31ff"]
        .forEach((value, i) => gradient.addColorStop(i / 5, value));
      const top = opening ? opening.getBoundingClientRect().top + scrollY : 0;
      const hero = opening && stack ? {
        top, height: opening.offsetHeight,
        center: top + stack.offsetTop + stack.offsetHeight * .54,
        span: Math.min(stack.offsetHeight * 1.14, opening.offsetHeight * .83),
      } : { top: 0, height: 0, center: 0, span: 0 };
      fadeDistance = hero.height * .57;
      shade();
      draw = () => drawRibbon(ctx, width, height, hero, phase.current, gradient, position.current);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (stack && opening) {
      observer.observe(stack);
      observer.observe(opening);
      window.addEventListener("scroll", shade, { passive: true });
    }
    let frame = 0, last = 0;
    const tick = (now: number) => {
      if (now - last >= 32) {
        phase.current += Math.min(.06, (now - last) / 1000);
        position.current = Math.max(0, scrollY);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const tilt = (event: PointerEvent) => {
      if (!stack || event.pointerType !== "mouse") return;
      stack.style.setProperty("--tilt-x", (event.clientX / innerWidth - .5) * 18 + "deg");
      stack.style.setProperty("--tilt-y", (.5 - event.clientY / innerHeight) * 16 + "deg");
    };
    if (running) {
      frame = requestAnimationFrame(tick);
      opening?.addEventListener("pointermove", tilt);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", shade);
      opening?.removeEventListener("pointermove", tilt);
    };
  }, [running, stack]);

  return <canvas className="pulse-ribbon" ref={ref} aria-hidden="true" />;
}
