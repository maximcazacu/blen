import { Check, Mail, Table2 } from "lucide-react";
import type { Locale } from "@/domain/catalog";
import { StackMotion } from "./motion/home-motion";

// All three plates share a rounded isometric footprint and a 20-unit bevel.
const plate = "M-167 -13 L-24 -95 Q0 -109 24 -95 L167 -13 Q190 0 167 13 L24 95 Q0 109 -24 95 L-167 13 Q-190 0 -167 -13Z";
const bevel = "M-178.5 0 Q-178.5 6.5 -167 13 L-24 95 Q0 109 24 95 L167 13 Q178.5 6.5 178.5 0 V20 Q178.5 26.5 167 33 L24 115 Q0 129 -24 115 L-167 33 Q-178.5 26.5 -178.5 20Z";
const routes = [
  "M80 114 l-46 27 q-16 9 0 18 l250 144",
  "M95 374 l-36 -21 q-16 -9 0 -18 l79 -46 q16 -9 32 0 l76 44",
  "M409 275 l190 -110 q16 -9 0 -18 l-36 -21",
  "M365 376 l123 71 q16 9 32 0 l70 -40",
];

function StackDefs() {
  return <defs>
    <linearGradient id="stack-glass" x2=".28" y2="1">
      <stop stopColor="#fff" /><stop offset=".46" stopColor="#ffedff" />
      <stop offset="1" stopColor="#c698ff" />
    </linearGradient>
    <linearGradient id="stack-edge">
      <stop stopColor="#885af7" /><stop offset=".04" stopColor="#ffc9fa" />
      <stop offset=".08" stopColor="#fff" /><stop offset=".42" stopColor="#ba95ff" />
      <stop offset=".485" stopColor="#fff3ff" /><stop offset=".54" stopColor="#956aff" />
      <stop offset=".91" stopColor="#ffb9cf" /><stop offset=".97" stopColor="#fff" />
      <stop offset="1" stopColor="#e584fe" />
    </linearGradient>
    <linearGradient id="stack-cobalt" x1=".2" y1="0" x2=".75" y2="1">
      <stop stopColor="#ffaf58" /><stop offset=".48" stopColor="#ff438d" />
      <stop offset="1" stopColor="#6918f3" />
    </linearGradient>
    <linearGradient id="stack-rim">
      <stop stopColor="#4b0fe3" /><stop offset=".06" stopColor="#f27fff" />
      <stop offset=".44" stopColor="#ad23f4" /><stop offset=".49" stopColor="#ff64bb" />
      <stop offset=".56" stopColor="#8712ed" /><stop offset=".92" stopColor="#4316d9" />
      <stop offset=".98" stopColor="#a336ff" /><stop offset="1" stopColor="#631fe6" />
    </linearGradient>
    <linearGradient id="stack-crystal" x2="1" y2=".6">
      <stop stopColor="#ff6d9d" /><stop offset=".25" stopColor="#fff3ee" />
      <stop offset=".53" stopColor="#ff94e9" /><stop offset=".88" stopColor="#b970ff" />
      <stop offset="1" stopColor="#ffa776" />
    </linearGradient>
    <filter id="stack-shadow" x="-.5" y="-.6" width="2" height="2.2" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation="16" />
    </filter>
    <g id="stack-letter" fillRule="evenodd">
      {/* The b. from the site's app icon, projected onto the top plate. */}
      <path d="M0 0h8v17c3-4 7-6 12-6 10 0 16 8 16 18s-6 18-16 18c-5 0-9-2-12-6v5H0zm8 29c0 7 4 11 10 11s10-4 10-11-4-11-10-11S8 22 8 29z" />
      <circle cx="42" cy="42" r="5.5" />
    </g>
  </defs>;
}

function Terminal({ x, y, icon }: { x: number; y: number; icon: "mail" | "sheet" | "done" }) {
  const Icon = icon === "mail" ? Mail : icon === "sheet" ? Table2 : Check;
  const color = "#5718ed";
  return <g transform={`translate(${x} ${y})`}>
    <g transform="scale(.34)">
      <path d={plate} transform="translate(0 53)" filter="url(#stack-shadow)" fill="#22376b" opacity=".22" />
      <path d={bevel} fill="url(#stack-edge)" stroke="#92abe3" strokeWidth="2" />
      <path d={plate} fill="url(#stack-glass)" stroke="#fff" strokeWidth="4" />
    </g>
    <g transform={icon === "done" ? "scale(1 .76)" : "matrix(.866 .5 -.866 .5 0 0)"}>
      {icon === "done" && <circle r="28" fill={color} />}
      <Icon x="-21" y="-21" width="42" height="42" strokeWidth={icon === "done" ? 3.4 : 2}
        color={icon === "done" ? "white" : color} />
    </g>
  </g>;
}

export function AutomationStack({ locale }: { locale: Locale }) {
  return <StackMotion locale={locale}>
    <svg viewBox="0 0 640 524" aria-hidden="true" focusable="false">
      <StackDefs />
      <g fill="none" stroke="#c7a8d7" strokeOpacity=".64" strokeWidth="1.5">
        <path d="M49 264 117 225 M464 130l74 -43 M80 430l60 35 70 -40 M460 363l69 -40 67 39" />
        {routes.map((route, i) => <g key={route}>
          <path d={route} />
          <path d={route} pathLength="100" className="stack-signal" stroke="#ff9bd0" strokeOpacity="1" strokeWidth="5"
            strokeLinecap="round" strokeDasharray="4 96" style={{ animationDelay: `${-i * .85}s` }} />
        </g>)}
      </g>
      {[[49,264],[538,87],[80,430],[596,362],[590,407]].map(([x,y]) =>
        <ellipse key={x} cx={x} cy={y} rx="6" ry="3.6" fill="#ffab61" stroke="#240c26" strokeWidth="1.5" />)}
      <Terminal x={80} y={114} icon="mail" />
      <Terminal x={95} y={374} icon="sheet" />
      <Terminal x={563} y={126} icon="done" />
      <path transform="translate(320 386)" d={plate} fill="#190127" opacity=".24" filter="url(#stack-shadow)" />
      <g transform="translate(320 322)">
        <path d={bevel} fill="url(#stack-rim)" stroke="#8c39de" />
        <path d={plate} fill="url(#stack-cobalt)" stroke="#ffb9cf" strokeWidth="2" />
        <path d={plate} transform="scale(.88)" fill="none" stroke="#ffbfda" strokeWidth="1.8" />
        <path d="M65 83l38 -22" stroke="#bceeff" strokeWidth="5" strokeLinecap="round" />
        <path d="M-145 37l21 12m8 5 5 3" stroke="white" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g transform="translate(320 244)">
        <g className="stack-mid">
          <path d={plate} transform="translate(0 47) scale(.91)" fill="#581565" opacity=".42" filter="url(#stack-shadow)" />
          <path d={bevel} fill="url(#stack-edge)" stroke="#88acfa" />
          <path d={plate} fill="url(#stack-crystal)" className="stack-window" stroke="#fff" strokeWidth="2.5" />
          <path d={plate} transform="scale(.85)" stroke="#fff" strokeDasharray="2 8" strokeLinecap="round" strokeWidth="3" fill="none" />
          <path d={plate} transform="scale(.68)" stroke="#fff" strokeWidth="2" fill="#ae86fb" />
        </g>
      </g>
      <g transform="translate(320 167)">
        <g className="stack-top">
          <path d={plate} transform="translate(0 54) scale(.92)" fill="#761355" opacity=".28" filter="url(#stack-shadow)" />
          <path d={bevel} fill="url(#stack-edge)" stroke="#89a8ed" />
          <path d={plate} fill="url(#stack-glass)" stroke="white" strokeWidth="3" />
          <path d={plate} transform="scale(.95)" fill="none" stroke="white" strokeWidth="1.4" />
          <g transform="matrix(2.85 1.65 -2.85 1.65 8 -77)">
            <use href="#stack-letter" x="3" y="3" fill="#94a9e3" />
            <use href="#stack-letter" x="1.7" y="1.7" fill="#5718ed" />
            <use href="#stack-letter" fill="url(#stack-cobalt)" />
          </g>
        </g>
      </g>
    </svg>
  </StackMotion>;
}
