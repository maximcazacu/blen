import { ChartColumn, Check, Database, FileSpreadsheet, Inbox, Layers, ListChecks, Mail, Server, UserRound } from "lucide-react";

// These scenes share the glass, edge and cobalt gradients in the homepage hero.
const surface = "M-65 -6 -11 -34 Q0 -40 11 -34 L65 -6 Q76 0 65 6 L11 34 Q0 40 -11 34 L-65 6 Q-76 0 -65 -6";
const edge = "M-70.5 0 Q-70.5 3 -65 6 L-11 34 Q0 40 11 34 L65 6 Q70.5 3 70.5 0 V8 Q70.5 11 65 14 L11 42 Q0 48 -11 42 L-65 14 Q-70.5 11 -70.5 8Z";

function Platform({ blue = false }: { blue?: boolean }) {
  return <>
    <path d={edge} fill={blue ? "url(#stack-rim)" : "url(#stack-edge)"} stroke={blue ? "#213ace" : "#99b2ee"} />
    <path d={surface} fill={blue ? "url(#stack-cobalt)" : "url(#stack-glass)"} stroke={blue ? "#9dcaff" : "white"} strokeWidth="1.5" />
  </>;
}

function Report() {
  return <>
    <path d="M-44 0 0 23 44 0 M-33 -6 11 17 M-22 -12 22 11" fill="none" stroke="#90aada" />
    {[20, 38, 58].map((height, i) => <g key={height} transform={`translate(${(i - 1) * 21} ${(1 - i) * 11})`}>
      <g className="report-column" style={{ animationDelay: `${.25 + .13 * i}s` }}>
        <path d={`M-9 0 v-${height} l9 5 v${height}Z`} fill="url(#stack-cobalt)" />
        <path d={`M0 5 v-${height} l9 -5 v${height}Z`} fill="#2645c5" />
        <path d={`M-9 -${height} l9 -5 9 5 -9 5Z`} fill="#8bbfff" stroke="#e0eeff" />
      </g>
    </g>)}
  </>;
}

function Handoff() {
  return <>
    <path d="M-36 0 -6 -16 Q0 -19 6 -16 L36 0 6 16 Q0 19 -6 16Z" stroke="#4f8e98" strokeWidth="2" fill="none" />
    {[-35, 35].map(x => <g key={x} transform={`translate(${x} -6) scale(.31)`}><Platform blue /></g>)}
    <g className="handoff-envelope">
      <g transform="translate(-34 -45) skewY(22)">
        <rect x="-20" width="40" height="28" rx="5" fill="#d0e7ff" stroke="#6b99da" />
        <Mail x="-20" y="-6" width="40" height="40" color="#3154df" />
      </g>
    </g>
    <g className="handoff-check">
      <circle cx="34" cy="-37" r="20" fill="#107461" stroke="#94dec5" strokeWidth="3" />
      <Check x="20" y="-51" width="28" height="28" color="white" strokeWidth="3" />
    </g>
  </>;
}

function Answer() {
  return <>
    <g className="reply-back">
      <path d="M-34 -58q0 -9 9 -9h54q9 0 9 9v22q0 9 -9 9h-47l-16 10Z" fill="url(#stack-glass)" stroke="#9bb6ec" />
      <path d="M-22 -55h45m-45 10H4" stroke="#7193e8" strokeWidth="4" strokeLinecap="round" />
    </g>
    <g className="reply-front">
      <path d="M-13 -32q0 -10 10 -10h42q10 0 10 10V6L36 -4H-3q-10 0 -10 -10Z" fill="url(#stack-cobalt)" stroke="#2246d0" />
      {[5, 18, 31].map(x => <circle key={x} cx={x} cy="-23" r="3.5" fill="white" />)}
    </g>
  </>;
}

export function OfferScene({ index }: { index: number }) {
  return <svg className="offer-scene" viewBox="0 0 300 150" aria-hidden="true" focusable="false">
    <g transform="translate(150 86)">
      <g stroke="#93a9ce" fill="none">
        <path d="M-129 20l39 -20 38 20 M58 16l42 -22 31 16 M-85 39l26 14 33 -17 M47 36l34 18 45 -23" />
        <path className="glass-signal" pathLength="100" d="M-129 20l39 -20 38 20H51l49 -26 31 16" stroke="#345af6" strokeWidth="3" strokeLinecap="round" />
      </g>
      <ellipse cx="0" cy="33" rx="55" ry="15" fill="#173986" opacity=".22" filter="url(#stack-shadow)" />
      <g transform="translate(0 10)"><Platform blue /></g>
      <g className="offer-platform">
        <Platform />
        {index === 0 ? <Report /> : index === 1 ? <Handoff /> : <Answer />}
      </g>
    </g>
  </svg>;
}

const journeys = [
  [Mail, UserRound, ListChecks],
  [FileSpreadsheet, Layers, ChartColumn],
  [Database, Server, Inbox],
];

export function ExampleJourney({ index }: { index: number }) {
  return <svg className="example-journey" viewBox="0 0 300 82" aria-hidden="true" focusable="false">
    <path d="M42 53H258" stroke="currentColor" opacity=".35" strokeDasharray="3 4" strokeWidth="2" />
    <path className="glass-signal" d="M42 53H258" pathLength="100" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    {journeys[index].map((Icon, i) => <g key={i} transform={`translate(${42 + 108*i} 53)`}>
      <g className="journey-step" style={{ animationDelay: `${i * .24}s` }}>
        <g transform="scale(.53)"><Platform blue={i === 2} /></g>
        <rect x="-20" y="-44" width="40" height="40" rx="12" fill="url(#stack-edge)" stroke="#99b2ee" />
        <rect x="-20" y="-47" width="40" height="40" rx="12" fill="url(#stack-glass)" stroke="white" />
        <Icon x="-13" y="-40" width="26" height="26" color="#264bd6" strokeWidth="2" />
      </g>
    </g>)}
  </svg>;
}
