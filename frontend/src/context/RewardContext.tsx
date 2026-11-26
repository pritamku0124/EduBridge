// Shows a celebration pop-up ("+15 XP", new badges) after genuine activity,
// and refreshes the user's XP/streak shown in the navigation.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Reward } from "../types/learning";
import { ACHIEVEMENTS } from "../utils/achievements";
import { Mascot } from "../components/common/Mascot";
import { useAuth } from "./AuthContext";

interface RewardContextValue {
  /** Call with the reward the server returned. Nothing is shown if nothing was earned. */
  celebrate: (reward: Reward | undefined) => void;
}

const RewardContext = createContext<RewardContextValue | null>(null);

export function RewardProvider({ children }: { children: ReactNode }) {
  const { refreshUser } = useAuth();
  const [shown, setShown] = useState<Reward | null>(null);

  const celebrate = useCallback(
    (reward: Reward | undefined) => {
      if (!reward) return;
      refreshUser().catch(() => undefined); // update XP and streak in the top bar / sidebar
      if (reward.xpGained > 0 || reward.newAchievements.length > 0) setShown(reward);
    },
    [refreshUser],
  );

  // Hide after a few seconds (longer when a badge was unlocked)
  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setShown(null), shown.newAchievements.length ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [shown]);

  const value = useMemo(() => ({ celebrate }), [celebrate]);

  return (
    <RewardContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8 lg:justify-end lg:pr-8">
        {shown && (
          <div className="pointer-events-auto flex w-full max-w-sm animate-pop items-center gap-3 rounded-3xl border-2 border-b-4 border-amber-300 bg-white p-4 shadow-xl">
            <Mascot mood="cheer" size={60} animate={false} />
            <div className="min-w-0 flex-1">
              {shown.xpGained > 0 && <p className="text-xl font-black text-amber-600">+{shown.xpGained} XP</p>}
              {shown.newAchievements.length > 0 ? (
                shown.newAchievements.map((type) => (
                  <p key={type} className="font-extrabold">
                    🏅 Badge unlocked: {ACHIEVEMENTS.find((a) => a.type === type)?.title ?? type}
                  </p>
                ))
              ) : (
                <p className="font-bold text-slate-700">Nice work, keep going!</p>
              )}
            </div>
            <button type="button" onClick={() => setShown(null)} className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close">
              <X size={18} />
            </button>
          </div>
        )}
      </div>
    </RewardContext.Provider>
  );
}

export function useRewards(): RewardContextValue {
  const ctx = useContext(RewardContext);
  if (!ctx) throw new Error("useRewards must be used inside <RewardProvider>");
  return ctx;
}
