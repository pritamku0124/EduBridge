// An illustrated winding path through green hills. Each stop is a real link
// (keyboard + screen-reader friendly) laid over a decorative SVG background.
import { Link } from "react-router-dom";
import { BarChart3, BookOpen, Check, Lock, MousePointerClick, Target, Upload, type LucideIcon } from "lucide-react";

interface Stop {
  label: string;
  to: string;
  icon: LucideIcon;
  x: number; // position in % of the box
  y: number;
}

const STOPS: Stop[] = [
  { label: "Upload material", to: "/upload", icon: Upload, x: 14, y: 72 },
  { label: "Choose formats", to: "/select", icon: MousePointerClick, x: 34, y: 40 },
  { label: "Understand", to: "/library", icon: BookOpen, x: 54, y: 66 },
  { label: "Practice", to: "/practice", icon: Target, x: 72, y: 34 },
  { label: "Track progress", to: "/progress", icon: BarChart3, x: 88, y: 60 },
];

/** `current` = index of the stop the student should do next. */
export function LearningPath({ current }: { current: number }) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-gradient-to-b from-sky-100 to-mint sm:aspect-[16/7]">
      <svg viewBox="0 0 160 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx="140" cy="12" r="6" fill="#ffd23f" />
        <path d="M0 40 Q30 22 60 36 T120 30 T160 34 V70 H0Z" fill="#bfe9a0" />
        <path d="M0 52 Q40 38 80 50 T160 46 V70 H0Z" fill="#7cc94a" />
        <path d="M0 62 Q50 54 100 62 T160 60 V70 H0Z" fill="#58b52a" />
        <path d="M22 51 C40 50 42 26 55 28 S78 50 86 46 S104 22 116 24 S134 44 141 42" fill="none" stroke="#fbf3d6" strokeWidth="5" strokeLinecap="round" />
        {[[8, 44], [100, 56], [150, 50], [70, 58]].map(([x, y]) => (
          <g key={`${x}`}>
            <rect x={x - 0.6} y={y - 2} width="1.2" height="4" fill="#7a5230" />
            <path d={`M${x - 4} ${y - 1} L${x} ${y - 11} L${x + 4} ${y - 1}Z`} fill="#2e6a12" />
          </g>
        ))}
      </svg>

      <ol className="absolute inset-0">
        {STOPS.map((stop, i) => {
          const done = i < current;
          const active = i === current;
          const Icon = done ? Check : i > current + 1 ? Lock : stop.icon;
          const status = done ? "done" : active ? "next step" : "coming up";
          return (
            <li key={stop.label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${stop.x}%`, top: `${stop.y}%` }}>
              <Link
                to={stop.to}
                aria-label={`${stop.label} (${status})`}
                className="group flex flex-col items-center"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full border-b-4 text-white shadow-md transition group-hover:scale-105 sm:h-14 sm:w-14 ${
                    done ? "border-amber-600 bg-amber-400" : active ? "animate-float border-brand-800 bg-brand-600 ring-4 ring-white" : "border-slate-500 bg-slate-400"
                  }`}
                >
                  <Icon size={22} aria-hidden />
                </span>
                <span className="mt-1 hidden whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-xs font-extrabold text-ink sm:block">
                  {stop.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
