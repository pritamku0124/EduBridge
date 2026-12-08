// Step 2 — the most important page: "What would you like to understand?"
// The student picks ANY combination of formats. Only those are sent to the backend for generation.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, FileImage, FileText, Languages, Sparkles, Type } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button, ButtonLink } from "../components/common/Button";
import { MascotTip } from "../components/common/Mascot";
import { Alert, EmptyState, PageHeader } from "../components/common/ui";
import { OutputCard } from "../components/learning/OutputCard";
import { GeneratingPanel } from "../components/learning/GeneratingPanel";
import { useAuth } from "../context/AuthContext";
import { useLearningDraft } from "../context/LearningDraftContext";
import { learningService } from "../services/learningService";
import { errorMessage } from "../services/api";
import { LANGUAGES, OUTPUT_BY_ID, OUTPUT_OPTIONS } from "../utils/outputs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const KIND_ICON = { pdf: FileText, image: FileImage, text: Type };

export default function OutputSelectionPage() {
  useDocumentTitle("Choose formats");
  const { user } = useAuth();
  const { draft, hasSource, toggleOutput, setSelected, setLanguage, resetDraft } = useLearningDraft();
  const navigate = useNavigate();
  const [showNoneMessage, setShowNoneMessage] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);

  // After a failed generation the page comes back scrolled to the top, so bring the
  // error into view and focus it (screen readers then read it out).
  useEffect(() => {
    if (error && !generating) {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      errorRef.current?.focus();
    }
  }, [error, generating]);

  // Pre-select the student's saved favourite formats, once, if nothing is chosen yet
  const appliedPrefs = useRef(false);
  useEffect(() => {
    if (appliedPrefs.current) return;
    appliedPrefs.current = true;
    const fresh = draft.selected.length === 0;
    if (fresh && user?.preferredOutputs.length) setSelected(user.preferredOutputs);
    // A fresh draft starts in English; use the student's saved language instead, if they have one
    if (fresh && user && user.preferredLanguage !== "English" && draft.language === "English") setLanguage(user.preferredLanguage);
  }, [draft.selected.length, draft.language, user, setSelected, setLanguage]);

  if (!draft.material || !hasSource) {
    return (
      <EmptyState
        title="First, add something to learn"
        text="Upload a file or paste some text. Then you can choose how you'd like it explained."
        action={<ButtonLink to="/upload">Add material</ButtonLink>}
      />
    );
  }

  const material = draft.material;
  const count = draft.selected.length;
  const translating = draft.selected.includes("translation");
  const KindIcon = KIND_ICON[material.fileType] ?? FileText;

  async function handleGenerate() {
    if (count === 0) {
      setShowNoneMessage(true);
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const { session } = await learningService.generate(material.id, draft.selected, draft.language);
      resetDraft(); // the session now lives in the Library; start the next material fresh
      navigate(`/studio/${session.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setGenerating(false);
    }
  }

  if (generating) return <GeneratingPanel outputs={draft.selected} />;

  return (
    <>
      <PageHeader title="What would you like to understand?" subtitle="Pick one or more formats. We'll create only the ones you choose." />

      <Card className="mb-6 bg-mint py-4">
        <div className="flex items-center gap-3">
          <KindIcon className="shrink-0 text-brand-700" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold">{material.title}</p>
            <p className="text-sm text-slate-700">
              {material.fileType.toUpperCase()} · {material.charCount.toLocaleString()} characters of text found
            </p>
          </div>
          <ButtonLink to="/upload" variant="ghost" size="sm">Change</ButtonLink>
        </div>
        {material.truncated && (
          <p className="mt-3 flex gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle size={18} className="shrink-0" aria-hidden />
            This material was very long, so only the first part (about 60,000 characters) was kept. Upload one chapter at a time for best results.
          </p>
        )}
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-bold text-brand-800">Preview the extracted text</summary>
          <p className="mt-2 max-h-48 overflow-auto whitespace-pre-line rounded-xl bg-white p-3 text-sm text-slate-700">
            {material.preview}{material.charCount > material.preview.length ? "…" : ""}
          </p>
        </details>
      </Card>

      <Card className="mb-6 border-teal-200">
        <label htmlFor="lang" className="flex items-center gap-2 text-lg font-black">
          <Languages size={20} className="text-teal-700" aria-hidden /> Explain it in
        </label>
        <p id="lang-help" className="mt-1 text-slate-700">
          Everything you choose below is written in this language. English technical terms stay in brackets, so you still learn the words used in class and exams.
        </p>
        <select
          id="lang"
          aria-describedby="lang-help"
          value={draft.language}
          onChange={(e) => setLanguage(e.target.value)}
          className="mt-3 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-semibold sm:w-72"
        >
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </select>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="group" aria-label="Learning formats">
        {OUTPUT_OPTIONS.map((option) => (
          <OutputCard
            key={option.id}
            option={option}
            selected={draft.selected.includes(option.id)}
            onToggle={() => {
              toggleOutput(option.id);
              setShowNoneMessage(false);
            }}
          />
        ))}
      </div>

      {draft.selected.includes("bridge") && !draft.selected.includes("quiz") && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 p-3 sm:flex-row sm:items-center">
          <p className="flex-1 font-semibold text-indigo-950">
            Want to see how much the Bridge helps? Add the Quiz to get a quick 3-question check before and after you study.
          </p>
          <Button variant="secondary" size="sm" onClick={() => toggleOutput("quiz")}>Add Quiz</Button>
        </div>
      )}

      {translating && draft.language === "English" && (
        <p role="note" className="mt-4 flex gap-2 rounded-2xl bg-amber-50 p-3 font-semibold text-amber-900">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden />
          Translation needs a language other than English. Choose one in "Explain it in" above.
        </p>
      )}

      {error && <div ref={errorRef} tabIndex={-1} className="mt-6 outline-none"><Alert>{error} You can try again.</Alert></div>}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-bold text-slate-700" aria-live="polite">
          {count === 0
            ? "No formats selected yet"
            : `${count} selected: ${draft.selected.map((id) => OUTPUT_BY_ID[id].title).join(", ")}`}
        </p>
        <Button size="lg" className="w-full sm:w-auto" icon={<Sparkles size={20} aria-hidden />} onClick={handleGenerate}>
          Generate My Learning Experience
        </Button>
      </div>

      {showNoneMessage && (
        <div className="mt-6" role="alert">
          <MascotTip mood="think">Pick at least one learning format above, and I'll create it for you!</MascotTip>
        </div>
      )}
    </>
  );
}
