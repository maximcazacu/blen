import { useEffect, useRef } from "react";

function drawRibbon(ctx: CanvasRenderingContext2D, width: number, height: number,
  center: number, span: number, time: number, gradient: CanvasGradient) {
  const phone = width <= 800;
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = gradient;
  ctx.globalCompositeOperation = "lighter";
  // A soft glow under fine strands. Each strand follows the same pair of curves.
  for (const glow of [true, false]) {
    const count = glow ? 18 : 54;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1) - .5;
      const left = phone ? center + span * (.32 + u * .36)
        : height * (.86 + .15 * u + .035 * Math.sin(time * .8 + 3 * u));
      const right = center - span * (.37 + .39 * u + .105 * Math.cos(.82 * time + u * 5));
      const dy = span * (.07 * Math.sin(time + u * 6) + .42 * u);
      ctx.beginPath();
      ctx.moveTo(-2, left);
      if (phone) {
        ctx.bezierCurveTo(width * .25, center + span * (-.4 * u - .25) + dy * .4,
          width * .71, center + span * (.38 * u + .33), width + 2, right);
      } else {
        ctx.bezierCurveTo(width * .22, height * (.93 - .14 * u),
          width * .39, height * (.96 + .23 * u) + dy * .55, width * .56, center + span * .34 + dy * .78);
        ctx.bezierCurveTo(width * .72, center + dy * .35,
          width * .85, center + span * (-.48 * u + .12 * Math.sin(time * .72 + u * 3)), width + 2, right);
      }
      ctx.lineWidth = glow ? 12 : i % 8 === 0 ? 1.6 : .85;
      ctx.globalAlpha = (glow ? .035 : .5) * (.75 + .25 * Math.cos(u * 6 + time));
      ctx.stroke();
    }
  }
  for (let i = 0; i < 84; i++) {
    const x = ((i * .618 + time * .011) % 1) * width;
    if (!phone && x < width * .53) continue;
    const y = center + (Math.sin(i * 44) * .55 + .04 * Math.sin(time + i)) * span;
    ctx.globalAlpha = .5 + .4 * Math.sin(i + time * 1.3);
    ctx.fillStyle = i % 2 ? "#ffbf95" : "#ff80dd";
    ctx.beginPath();
    ctx.arc(x, y, i % 7 === 0 ? 2 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function PulseRibbon({ running }: { running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phase = useRef(2.5);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const stack = canvas?.parentElement;
    const opening = stack?.parentElement;
    if (!canvas || !ctx || !stack || !opening) return;

    let draw = () => {};
    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio, 1.5, 2048 / width);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      ["#4b38ff", "#9744ff", "#ff3ead", "#ffa45d", "#ff4da6", "#8d31ff"]
        .forEach((value, i) => gradient.addColorStop(i / 5, value));
      const center = stack.offsetTop + stack.offsetHeight * .54;
      const span = Math.min(stack.offsetHeight * 1.14, height * .83);
      draw = () => drawRibbon(ctx, width, height, center, span, phase.current, gradient);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    observer.observe(stack);
    let frame = 0, last = 0;
    const tick = (now: number) => {
      if (now - last >= 32) {
        phase.current += Math.min(.06, (now - last) / 1000);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const tilt = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      stack.style.setProperty("--tilt-x", (event.clientX / innerWidth - .5) * 18 + "deg");
      stack.style.setProperty("--tilt-y", (.5 - event.clientY / innerHeight) * 16 + "deg");
    };
    if (running) {
      frame = requestAnimationFrame(tick);
      opening.addEventListener("pointermove", tilt);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      opening.removeEventListener("pointermove", tilt);
    };
  }, [running]);

  return <canvas className="pulse-ribbon" ref={ref} aria-hidden="true" />;
}
