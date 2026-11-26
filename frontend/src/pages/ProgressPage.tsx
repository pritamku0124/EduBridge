// Progress dashboard: streaks, XP, weekly activity, quiz accuracy, achievements, history.
// Everything comes from real activity; a labelled sample chart is shown only before any activity.
import { useEffect, useState } from "react";
import { BookCheck, Crown, Flame, Gem, Percent } from "lucide-react";
import { Card } from "../components/common/Card";
import { MascotTip } from "../components/common/Mascot";
import { Alert, PageHeader, SampleBadge, Spinner, StatCard } from "../components/common/ui";
import { AchievementBadge } from "../components/gamification/AchievementBadge";
import { WeeklyChart } from "../components/progress/WeeklyChart";
import { progressService } from "../services/progressService";
import { errorMessage } from "../services/api";
import { SAMPLE_WEEKLY_XP } from "../data/demoData";
import type { ProgressOverview } from "../types/learning";
import { ACHIEVEMENTS } from "../utils/achievements";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function ProgressPage() {
  useDocumentTitle("Progress");
  const [data, setData] = useState<ProgressOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    progressService.get().then(setData).catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner label="Loading your progress" />;

  const { progress, weekly, quiz, history, achievements, hasActivity } = data;
  const unlocked = new Map(achievements.map((a) => [a.achievementType, a.unlockedAt]));
  const weekTotal = weekly.reduce((s, d) => s + d.xp, 0);

  // Always kind: missing a day is never framed as failure
  const message = !hasActivity
    ? "Your journey starts with one lesson. I'll be cheering you on!"
    : progress.currentStreak > 1
      ? `${progress.currentStreak} days in a row. You're building a great habit!`
      : progress.currentStreak === 1
        ? "You learned today. That's how every streak begins!"
        : "Welcome back! Every day is a fresh start. One small lesson today counts.";

  return (
    <>
      <PageHeader title="Your progress" subtitle="Every bit of learning counts." />
      <div className="mb-6"><MascotTip mood="cheer">{message}</MascotTip></div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon={<Flame className="fill-orange-300" />} label="Current streak" value={`${progress.currentStreak} day${progress.currentStreak === 1 ? "" : "s"}`} tone="bg-orange-100 text-orange-600" />
        <StatCard icon={<Crown />} label="Longest streak" value={progress.longestStreak} tone="bg-amber-100 text-amber-700" />
        <StatCard icon={<Gem className="fill-sky-200" />} label="Total XP" value={progress.totalXP} tone="bg-sky-100 text-sky-700" />
        <StatCard icon={<BookCheck />} label="Sections done" value={progress.completedLessons} tone="bg-brand-100 text-brand-700" />
        <StatCard icon={<Percent />} label="Quiz accuracy" value={quiz.accuracy === null ? "—" : `${quiz.accuracy}%`} tone="bg-violet-100 text-violet-700" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-black">Weekly activity</h2>
            {hasActivity ? <span className="text-sm font-bold text-slate-600">{weekTotal} XP this week</span> : <SampleBadge />}
          </div>
          <WeeklyChart data={hasActivity ? weekly : SAMPLE_WEEKLY_XP} />
          {!hasActivity && <p className="text-sm text-slate-600">This is an example. Your real activity appears here once you start.</p>}
        </Card>

        <Card>
          <h2 className="text-lg font-black">Learning history</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-slate-600">Completed sections, quizzes and audio lessons will be listed here.</p>
          ) : (
            <ul className="mt-3 max-h-72 divide-y-2 divide-slate-100 overflow-auto">
              {history.map((h, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{h.label}</p>
                    <p className="truncate text-sm text-slate-600">{h.title} · {new Date(h.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-black text-amber-800">+{h.xp} XP</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <h2 className="mb-1 mt-10 text-xl font-black">Achievements</h2>
      <p className="mb-4 text-slate-600">{unlocked.size} of {ACHIEVEMENTS.length} unlocked</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ACHIEVEMENTS.map((a) => <AchievementBadge key={a.type} def={a} unlocked={unlocked.has(a.type)} unlockedAt={unlocked.get(a.type)} />)}
      </div>
    </>
  );
}
