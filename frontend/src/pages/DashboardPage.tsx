// Student home. The Bridge comes first, because understanding the chapter is the point;
// XP and streaks are a small side card, with the full view on the Progress page.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftRight, ArrowRight, CheckCircle2, Clock, FileImage, FileText, Languages, Type } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button, ButtonLink } from "../components/common/Button";
import { MascotTip } from "../components/common/Mascot";
import { Alert, PageHeader } from "../components/common/ui";
import { LearningPath } from "../components/dashboard/LearningPath";
import { WeeklyChart } from "../components/progress/WeeklyChart";
import { useAuth } from "../context/AuthContext";
import { useLearningDraft } from "../context/LearningDraftContext";
import { SAMPLE_MATERIAL } from "../data/sampleMaterial";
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
  const { draft, hasSource, setMaterial, setSelected, setLanguage } = useLearningDraft();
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
      // Pre-tick the Bridge and the Quiz (the quiz feeds the before/after check) in Bangla.
      // The learner sees these choices on the next page and can change them.
      setSelected(["bridge", "quiz"]);
      setLanguage("Bengali");
      navigate("/select");
    } catch (err) {
      setError(errorMessage(err));
      setSampleBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.name.split(" ")[0]}!`}
        subtitle="Stuck on an English chapter? Let's make it clear in your own language."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 space-y-6">
          <Card className="border-indigo-100 bg-indigo-50/60">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-700" aria-hidden>
                <ArrowLeftRight size={24} />
              </span>
              <div className="min-w-0">
                <h2 className="text-xl font-black">Understand a chapter with the Bridge</h2>
                <p className="mt-1 text-slate-700">
                  Each English paragraph sits beside a simple explanation in your language. Tap a hard term to see what it means.
                  A short check before and after shows what you understood.
                </p>
              </div>
            </div>
            {error && <div className="mt-3"><Alert>{error}</Alert></div>}
            {draft.material ? (
              <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-white p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-indigo-800">Ready for the next step</p>
                  <p className="truncate text-lg font-extrabold">{draft.material.title}</p>
                  <p className="text-sm text-slate-700">Next: choose your language and how you want to learn it</p>
                </div>
                <ButtonLink to="/select" icon={<ArrowRight size={18} aria-hidden />}>Continue</ButtonLink>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button loading={sampleBusy} icon={<Languages size={18} aria-hidden />} onClick={trySample}>
                  Try a sample chapter in Bangla
                </Button>
                <ButtonLink to="/upload" variant="secondary">Upload your own chapter</ButtonLink>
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
            {isNew ? "Hi, I'm Pip! Start with one page you find hard. We'll explain it in your language." : `You've finished ${completedLessons} section${completedLessons === 1 ? "" : "s"}. Keep going!`}
          </MascotTip>

          <Card className="bg-sky-50">
            <h2 className="font-black text-sky-900">Recommended next step</h2>
            <p className="mt-1 text-sky-900">
              {hasSource ? "Choose your language, then pick the Bridge and the Quiz." : hasSessions ? "Open a learning pack and take the before/after check." : "Upload one page or paragraph you find hard to understand."}
            </p>
            <ButtonLink to={hasSource ? "/select" : hasSessions ? "/library" : "/upload"} variant="sky" size="sm" className="mt-3">
              {hasSource ? "Choose formats" : hasSessions ? "Open Library" : "Upload now"}
            </ButtonLink>
          </Card>

          <Card>
            <h2 className="font-black">Your progress</h2>
            <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
              <div><dt className="text-xs font-bold text-slate-600">Sections done</dt><dd className="text-xl font-black">{completedLessons}</dd></div>
              <div><dt className="text-xs font-bold text-slate-600">Day streak</dt><dd className="text-xl font-black">{currentStreak}</dd></div>
              <div><dt className="text-xs font-bold text-slate-600">XP</dt><dd className="text-xl font-black">{totalXP}</dd></div>
            </dl>
            {weekly && <WeeklyChart data={weekly} />}
            <Link to="/progress" className="mt-2 inline-block text-sm font-extrabold text-sky-700 underline">See all progress</Link>
          </Card>

          <Card className="p-3 sm:p-4">
            <h2 className="mb-3 px-2 font-black">How it works</h2>
            <LearningPath current={pathStep} />
          </Card>
        </aside>
      </div>
    </>
  );
}
