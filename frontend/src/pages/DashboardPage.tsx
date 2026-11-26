// Student home: greeting, stats, learning path, continue learning, recent materials, weekly progress.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookCheck, CheckCircle2, Clock, FileImage, FileText, Flame, Gem, Sparkles, Type } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button, ButtonLink } from "../components/common/Button";
import { MascotTip } from "../components/common/Mascot";
import { Alert, PageHeader, SampleBadge, StatCard } from "../components/common/ui";
import { LearningPath } from "../components/dashboard/LearningPath";
import { WeeklyChart } from "../components/progress/WeeklyChart";
import { useAuth } from "../context/AuthContext";
import { useLearningDraft } from "../context/LearningDraftContext";
import { SAMPLE_MATERIAL } from "../data/sampleMaterial";
import { SAMPLE_WEEKLY_XP } from "../data/demoData";
import { materialService } from "../services/materialService";
import { progressService } from "../services/progressService";
import { errorMessage } from "../services/api";
import type { LibraryMaterial } from "../types/learning";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const KIND_ICON = { pdf: FileText, image: FileImage, text: Type };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function DashboardPage() {
  useDocumentTitle("Dashboard");
  const { user } = useAuth();
  const { draft, hasSource, setMaterial } = useLearningDraft();
  const navigate = useNavigate();
  const [recent, setRecent] = useState<LibraryMaterial[] | null>(null);
  const [sampleBusy, setSampleBusy] = useState(false);
  const [error, setError] = useState("");

  const [weekly, setWeekly] = useState<{ day: string; xp: number }[] | null>(null);

  useEffect(() => {
    materialService.list().then((r) => setRecent(r.materials.slice(0, 3))).catch(() => setRecent([]));
    progressService.get().then((p) => setWeekly(p.hasActivity ? p.weekly : null)).catch(() => setWeekly(null));
  }, []);

  if (!user) return null;

  const { currentStreak, totalXP, completedLessons } = user.progress;
  const isNew = totalXP === 0 && completedLessons === 0;
  const hasSessions = (recent ?? []).some((m) => m.sessions.length > 0);
  const pathStep = completedLessons > 0 ? 3 : hasSessions ? 2 : hasSource ? 1 : 0;

  async function trySample() {
    setSampleBusy(true);
    setError("");
    try {
      const { material } = await materialService.createFromText(SAMPLE_MATERIAL.title, SAMPLE_MATERIAL.text);
      setMaterial(material);
      navigate("/select");
    } catch (err) {
      setError(errorMessage(err));
      setSampleBusy(false);
    }
  }

  return (
    <>
      <PageHeader title={`${greeting()}, ${user.name.split(" ")[0]}!`} subtitle="Ready to make something click today?" />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard icon={<Flame className="fill-orange-300" />} label="Day streak" value={currentStreak} tone="bg-orange-100 text-orange-600" />
            <StatCard icon={<Gem className="fill-sky-200" />} label="Total XP" value={totalXP} tone="bg-sky-100 text-sky-700" />
            <StatCard icon={<BookCheck />} label="Sections completed" value={completedLessons} tone="bg-brand-100 text-brand-700" />
          </div>

          <Card className="p-3 sm:p-4">
            <h2 className="mb-3 px-2 text-lg font-black">Your learning path</h2>
            <LearningPath current={pathStep} />
          </Card>

          <Card>
            <h2 className="text-lg font-black">Continue learning</h2>
            {error && <div className="mt-3"><Alert>{error}</Alert></div>}
            {draft.material ? (
              <div className="mt-3 flex flex-col gap-4 rounded-2xl bg-mint p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-brand-800">Ready for the next step</p>
                  <p className="truncate text-lg font-extrabold">{draft.material.title}</p>
                  <p className="text-sm text-slate-700">Next: choose how you want to learn it</p>
                </div>
                <ButtonLink to="/select" icon={<ArrowRight size={18} aria-hidden />}>Continue</ButtonLink>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                <p className="flex-1 text-slate-700">
                  Upload something you're studying, or try our sample chapter on microcontrollers.
                </p>
                <div className="flex flex-wrap gap-2">
                  <ButtonLink to="/upload">Upload material</ButtonLink>
                  <Button variant="secondary" loading={sampleBusy} icon={<Sparkles size={18} aria-hidden />} onClick={trySample}>Try a sample</Button>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black">Recently opened materials</h2>
              {recent && recent.length > 0 && <Link to="/library" className="text-sm font-extrabold text-sky-700 underline">See all</Link>}
            </div>
            {recent === null ? (
              <p className="mt-2 text-slate-600">Loading…</p>
            ) : recent.length === 0 ? (
              <p className="mt-2 text-slate-600">Materials you add will appear here and in your Library.</p>
            ) : (
              <ul className="mt-3 divide-y-2 divide-slate-100">
                {recent.map((m) => {
                  const latest = m.sessions[0];
                  const Icon = KIND_ICON[m.fileType] ?? FileText;
                  const done = latest?.completionStatus === "completed";
                  return (
                    <li key={m.id} className="flex items-center gap-3 py-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-brand-700" aria-hidden><Icon size={20} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-extrabold">{m.title}</p>
                        <p className="flex items-center gap-1 text-sm text-slate-600">
                          {latest ? (done ? <><CheckCircle2 size={14} aria-hidden /> Completed</> : <><Clock size={14} aria-hidden /> In progress</>) : "Not started"}
                        </p>
                      </div>
                      {latest ? (
                        <ButtonLink to={`/studio/${latest.id}`} variant="secondary" size="sm">Open</ButtonLink>
                      ) : (
                        <Button variant="secondary" size="sm" onClick={() => { setMaterial(m); navigate("/select"); }}>Start</Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        {/* ---------- Right panel ---------- */}
        <aside className="space-y-6" aria-label="Progress summary">
          <MascotTip mood={isNew ? "wave" : "cheer"}>
            {isNew ? "Hi, I'm Pip! Let's start with one small step: upload a page you find tricky." : `You've earned ${totalXP} XP. Keep it up!`}
          </MascotTip>

          <Card>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black">Weekly progress</h2>
              {!weekly && <SampleBadge />}
            </div>
            <WeeklyChart data={weekly ?? SAMPLE_WEEKLY_XP} />
            {!weekly && <p className="mt-1 text-sm text-slate-600">This is an example. Your real weekly XP shows here once you start.</p>}
          </Card>

          <Card className="bg-sky-50">
            <h2 className="font-black text-sky-900">Recommended next step</h2>
            <p className="mt-1 text-sky-900">
              {hasSource ? "Pick 2–3 learning formats that suit you, then generate your learning pack." : hasSessions ? "Open a learning pack and mark a section as completed." : "Upload one page or paragraph you find hard to understand."}
            </p>
            <ButtonLink to={hasSource ? "/select" : hasSessions ? "/library" : "/upload"} variant="sky" size="sm" className="mt-3">
              {hasSource ? "Choose formats" : hasSessions ? "Open Library" : "Upload now"}
            </ButtonLink>
          </Card>
        </aside>
      </div>
    </>
  );
}
