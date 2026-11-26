// A shield-shaped badge. Locked badges are grey AND show a lock icon + "Locked" text,
// so the state never depends on colour alone.
import { Lock } from "lucide-react";
import type { AchievementDef } from "../../utils/achievements";

export function AchievementBadge({ def, unlocked, unlockedAt }: { def: AchievementDef; unlocked: boolean; unlockedAt?: string }) {
  const Icon = def.icon;
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-slate-100 bg-white p-4 text-center shadow-sm">
      <div
        className={`relative grid h-20 w-18 place-items-center bg-gradient-to-b text-white shadow-md ${unlocked ? def.tone : "from-slate-300 to-slate-400"}`}
        style={{ clipPath: "polygon(50% 0, 100% 15%, 100% 65%, 50% 100%, 0 65%, 0 15%)" }}
        aria-hidden
      >
        <Icon size={30} strokeWidth={2.5} />
        {!unlocked && (
          <span className="absolute bottom-3 grid h-6 w-6 place-items-center rounded-full bg-white text-slate-600">
            <Lock size={14} />
          </span>
        )}
      </div>
      <p className="mt-3 font-extrabold">{def.title}</p>
      <p className="mt-0.5 text-sm text-slate-600">{def.description}</p>
      <p className={`mt-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${unlocked ? "bg-brand-100 text-brand-800" : "bg-slate-100 text-slate-600"}`}>
        {unlocked ? `Unlocked${unlockedAt ? ` · ${new Date(unlockedAt).toLocaleDateString()}` : ""}` : "Locked"}
      </p>
    </div>
  );
}
