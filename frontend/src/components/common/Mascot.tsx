// "Pip" — LearnBridge's original mascot: a friendly sprout (learning = growing).
// Pure SVG, so it is sharp at any size and needs no image files.
import type { ReactNode } from "react";

export type MascotMood = "happy" | "cheer" | "think" | "wave";

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  /** Describe Pip for screen readers when the mascot carries meaning; omit when decorative. */
  label?: string;
  animate?: boolean;
}

export function Mascot({ mood = "happy", size = 120, className = "", label, animate = true }: MascotProps) {
  const lookUp = mood === "think";
  const pupilDx = lookUp ? 3 : 1;
  const pupilDy = lookUp ? -3 : 2;
  const armUp = mood === "cheer" || mood === "wave";

  return (
    <svg
      viewBox="0 0 120 132"
      width={size}
      height={(size * 132) / 120}
      className={`${animate ? "animate-float" : ""} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* shadow */}
      <ellipse cx="60" cy="127" rx="34" ry="4" fill="#000" opacity="0.08" />
      {/* leaves */}
      <path d="M60 30 V16" stroke="#2e6a12" strokeWidth="4" strokeLinecap="round" />
      <path d="M60 20 C47 5 31 9 31 18 C40 26 52 25 60 20Z" fill="#7cc94a" />
      <path d="M60 17 C70 1 90 3 90 12 C82 21 69 22 60 17Z" fill="#58b52a" />
      {/* feet */}
      <ellipse cx="43" cy="120" rx="11" ry="6" fill="#2e6a12" />
      <ellipse cx="77" cy="120" rx="11" ry="6" fill="#2e6a12" />
      {/* arms */}
      <ellipse cx="19" cy="84" rx="8" ry="15" fill="#46961f" transform="rotate(20 19 84)" />
      {armUp ? (
        <ellipse cx="103" cy="58" rx="8" ry="15" fill="#46961f" transform="rotate(35 103 58)" />
      ) : (
        <ellipse cx="101" cy="84" rx="8" ry="15" fill="#46961f" transform="rotate(-20 101 84)" />
      )}
      {/* body */}
      <ellipse cx="60" cy="78" rx="42" ry="45" fill="#58b52a" />
      <ellipse cx="60" cy="92" rx="26" ry="25" fill="#ddf5c9" />
      {/* eyes */}
      <circle cx="44" cy="64" r="12" fill="#fff" />
      <circle cx="76" cy="64" r="12" fill="#fff" />
      <circle cx={44 + pupilDx} cy={64 + pupilDy} r="6.5" fill="#1f2a1c" />
      <circle cx={76 + pupilDx} cy={64 + pupilDy} r="6.5" fill="#1f2a1c" />
      <circle cx={46 + pupilDx} cy={61 + pupilDy} r="2.2" fill="#fff" />
      <circle cx={78 + pupilDx} cy={61 + pupilDy} r="2.2" fill="#fff" />
      {/* cheeks */}
      <ellipse cx="33" cy="80" rx="5.5" ry="3.2" fill="#ff8fa8" opacity="0.7" />
      <ellipse cx="87" cy="80" rx="5.5" ry="3.2" fill="#ff8fa8" opacity="0.7" />
      {/* mouth */}
      {mood === "cheer" && (
        <g>
          <path d="M48 79 Q60 97 72 79 Z" fill="#7a2e2e" />
          <path d="M53 87 Q60 92 67 87 Q60 84 53 87Z" fill="#ff8fa8" />
        </g>
      )}
      {(mood === "happy" || mood === "wave") && (
        <path d="M50 81 Q60 91 70 81" fill="none" stroke="#1f2a1c" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === "think" && <path d="M54 85 Q60 82 67 85" fill="none" stroke="#1f2a1c" strokeWidth="3.5" strokeLinecap="round" />}
    </svg>
  );
}

/** Pip with a speech bubble — used for tips, encouragement and empty states. */
export function MascotTip({ children, mood = "happy", size = 72 }: { children: ReactNode; mood?: MascotMood; size?: number }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot mood={mood} size={size} className="shrink-0" />
      <div className="relative mb-4 rounded-2xl border-2 border-slate-100 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
        {children}
      </div>
    </div>
  );
}
