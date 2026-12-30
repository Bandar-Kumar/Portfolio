"use client";
import { useState } from "react";
import { alsoUsed, skills, sources, type SourceId } from "@/content/skills";

export default function Constellation() {
  const [name, setName] = useState("Evaluation");
  const chosen = skills.find((s) => s.name === name)!;
  const lit = new Set<SourceId>(chosen.proof.map((p) => p.source));
  return (
    <div className="constellation">
      <div className="sky">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {skills.flatMap((s) =>
            s.proof.map((p) => (
              <line key={s.name + p.source} x1={s.x} y1={s.y} x2={sources[p.source].x} y2={sources[p.source].y} data-lit={s.name === name} />
            )),
          )}
        </svg>
        {Object.entries(sources).map(([id, s]) => (
          <span key={id} className="source" data-major={s.major} data-lit={lit.has(id as SourceId)} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            {s.name}
          </span>
        ))}
        <div role="group" aria-label="Skills" className="skills">
          {skills.map((s) => (
            <button key={s.name} type="button" className="star" aria-pressed={s.name === name} onClick={() => setName(s.name)} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div className="proof">
        <div aria-live="polite">
          <h3>{chosen.name}</h3>
          <ul>
            {chosen.proof.map((p) => (
              <li key={p.source}>
                <strong>{sources[p.source].name}</strong>
                <span>{p.text}</span>
                {p.href && <a href={p.href} target="_blank" rel="noopener">{p.link ?? "See the proof"}</a>}
              </li>
            ))}
          </ul>
        </div>
        <p className="also">Also used: {alsoUsed.join(", ")}.</p>
      </div>
    </div>
  );
}
