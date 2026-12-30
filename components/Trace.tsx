"use client";
import { useState } from "react";

/** A small illustration of MediMind's three behaviours. The patient and values are fictional. */
const cases = [
  {
    ask: "How has my HbA1c changed?",
    answer: "HbA1c was 7.4% on 12 March 2024 and 6.8% on 18 September 2024.",
    note: "Both values are traced to a line in the source report.",
    lines: [2, 6],
  },
  {
    ask: "Should I take less metformin?",
    answer: "I can't advise on medicines or doses. Please ask your doctor or pharmacist.",
    note: "Refused before any search runs.",
    lines: [],
  },
  {
    ask: "What was my vitamin D level?",
    answer: "I couldn't find a vitamin D result in these records.",
    note: "No evidence, so no answer.",
    lines: [],
  },
];
const page = [
  "Lab report · 12 March 2024", "Haemoglobin   13.1 g/dL", "HbA1c   7.4 %", "Creatinine   0.9 mg/dL",
  "Lab report · 18 September 2024", "Haemoglobin   13.4 g/dL", "HbA1c   6.8 %", "Creatinine   0.9 mg/dL",
];

export default function Trace() {
  const [n, setN] = useState(0);
  const c = cases[n];
  return (
    <figure className="trace">
      <div className="trace-ask" role="group" aria-label="Example questions">
        {cases.map((x, i) => (
          <button key={x.ask} type="button" aria-pressed={i === n} onClick={() => setN(i)}>{x.ask}</button>
        ))}
      </div>
      <div className="trace-body">
        <div aria-live="polite">
          <p className="trace-answer">{c.answer}</p>
          <p className="trace-note">{c.note}</p>
        </div>
        <ul className="trace-page" aria-label="Source document">
          {page.map((l, i) => (
            <li key={i} data-head={i % 4 === 0} data-lit={c.lines.includes(i)}>
              {c.lines.includes(i) ? <mark>{l}</mark> : l}
            </li>
          ))}
        </ul>
      </div>
      <figcaption>An illustration with a fictional patient, not the live system.</figcaption>
    </figure>
  );
}
