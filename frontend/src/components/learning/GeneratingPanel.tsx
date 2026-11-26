// Shown while the backend generates. Lists ONLY the formats being created, with a timer,
// so students can see something is happening during a 20–90 second AI request.
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { OutputType } from "../../types";
import { OUTPUT_BY_ID } from "../../utils/outputs";
import { Mascot } from "../common/Mascot";

const TIPS = [
  "Tip: reading the simple explanation first makes notes easier to remember.",
  "Tip: saying new words out loud helps them stick.",
  "Tip: getting a quiz question wrong is useful. It shows you what to review.",
  "Tip: short, regular study sessions beat one long one.",
];

export function GeneratingPanel({ outputs }: { outputs: OutputType[] }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center rounded-3xl border-2 border-slate-100 bg-white px-6 py-10 text-center shadow-sm">
      <Mascot mood="think" size={110} />
      <h2 className="mt-4 text-2xl font-black">Creating your learning pack…</h2>
      <p className="mt-1 text-slate-600">This usually takes under a minute. ({seconds}s)</p>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {outputs.map((id) => {
          const o = OUTPUT_BY_ID[id];
          return (
            <li key={id} className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 py-1 pl-1 pr-3 font-bold">
              <span className={`grid h-7 w-7 place-items-center rounded-full ${o.tone}`} aria-hidden><o.icon size={15} /></span>
              {o.title}
              <Loader2 size={16} className="animate-spin text-slate-500" aria-hidden />
            </li>
          );
        })}
      </ul>
      <p className="mt-6 max-w-md text-sm font-semibold text-slate-600">{TIPS[Math.floor(seconds / 8) % TIPS.length]}</p>
    </div>
  );
}
