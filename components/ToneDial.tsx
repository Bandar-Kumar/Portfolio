"use client";
import { useEffect, useState } from "react";
import { tones } from "@/content/projects";
import { live } from "@/lib/engine";

/** Four tones, four bands on the planet. Choosing one lights its band. */
export default function ToneDial() {
  const [tone, setTone] = useState(-1);
  useEffect(() => { live.tone = tone; }, [tone]);
  useEffect(() => () => { live.tone = -1; }, []);
  return (
    <div className="tones">
      <div role="group" aria-label="Caption tones">
        {tones.map((t, i) => (
          <button key={t.name} type="button" aria-pressed={tone === i} onClick={() => setTone(tone === i ? -1 : i)}>
            {t.name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{tone < 0 ? "Four tones, four bands. Pick one to find it on the planet." : tones[tone].rule}</p>
    </div>
  );
}
