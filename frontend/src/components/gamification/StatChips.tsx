// Compact streak + XP indicators for the top bar and sidebar.
import { Flame, Gem } from "lucide-react";

export function StreakChip({ days }: { days: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 font-extrabold text-orange-700" title="Daily streak">
      <Flame size={18} className="fill-orange-400 text-orange-500" aria-hidden />
      {days}
      <span className="sr-only">day streak</span>
    </span>
  );
}

export function XpChip({ xp }: { xp: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 font-extrabold text-sky-700" title="Total XP">
      <Gem size={18} className="fill-sky-300 text-sky-600" aria-hidden />
      {xp}
      <span className="sr-only">XP</span>
    </span>
  );
}
