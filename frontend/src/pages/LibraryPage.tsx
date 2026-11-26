// My Library: every saved material and its learning sessions, with search, filters and delete.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, CircleDashed, Clock, FileImage, FileText, FlaskConical, Search, Sparkles, Trash2, Type } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button, ButtonLink } from "../components/common/Button";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/common/ui";
import { useLearningDraft } from "../context/LearningDraftContext";
import { materialService } from "../services/materialService";
import { errorMessage } from "../services/api";
import type { OutputType } from "../types";
import type { LibraryMaterial } from "../types/learning";
import { OUTPUT_BY_ID, OUTPUT_OPTIONS } from "../utils/outputs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

type StatusFilter = "all" | "not_started" | "in_progress" | "completed";
const KIND_ICON = { pdf: FileText, image: FileImage, text: Type };

function statusOf(m: LibraryMaterial): Exclude<StatusFilter, "all"> {
  if (m.sessions.length === 0) return "not_started";
  return m.sessions.some((s) => s.completionStatus === "completed") ? "completed" : "in_progress";
}

const STATUS_LABEL = {
  not_started: { text: "Not started", icon: CircleDashed, cls: "bg-slate-100 text-slate-700" },
  in_progress: { text: "In progress", icon: Clock, cls: "bg-sky-100 text-sky-800" },
  completed: { text: "Completed", icon: CheckCircle2, cls: "bg-brand-100 text-brand-800" },
};

export default function LibraryPage() {
  useDocumentTitle("My Library");
  const { setMaterial } = useLearningDraft();
  const navigate = useNavigate();

  const [materials, setMaterials] = useState<LibraryMaterial[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [format, setFormat] = useState<OutputType | "any">("any");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    materialService.list().then((r) => setMaterials(r.materials)).catch((err) => setError(errorMessage(err)));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (materials ?? []).filter(
      (m) =>
        (!q || m.title.toLowerCase().includes(q)) &&
        (status === "all" || statusOf(m) === status) &&
        (format === "any" || m.sessions.some((s) => s.selectedOutputs.includes(format))),
    );
  }, [materials, query, status, format]);

  async function remove(id: string) {
    setDeletingId(id);
    try {
      await materialService.remove(id);
      setMaterials((list) => list?.filter((m) => m.id !== id) ?? null);
      setConfirmId(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  function generateAgain(m: LibraryMaterial) {
    setMaterial(m);
    navigate("/select");
  }

  if (error && !materials) return <EmptyState title="We couldn't load your library" text={error} action={<Button onClick={() => window.location.reload()}>Try again</Button>} />;
  if (!materials) return <Spinner label="Loading your library" />;

  return (
    <>
      <PageHeader
        title="My Library"
        subtitle="Everything you've uploaded and learned, in one place."
        actions={<ButtonLink to="/upload" size="sm">Add material</ButtonLink>}
      />

      {materials.length === 0 ? (
        <EmptyState
          title="Your library is empty"
          text="When you add material and generate a learning pack, it's saved here so you can come back to it any time."
          action={<ButtonLink to="/upload">Add your first material</ButtonLink>}
        />
      ) : (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <label className="relative block">
              <span className="sr-only">Search by title</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title…"
                className="w-full rounded-2xl border-2 border-slate-200 bg-white py-3 pl-12 pr-4 text-base outline-none focus:border-sky-500"
              />
            </label>
            <label>
              <span className="sr-only">Filter by status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 font-semibold">
                <option value="all">All statuses</option>
                <option value="not_started">Not started</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by format</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as OutputType | "any")} className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 font-semibold">
                <option value="any">Any format</option>
                {OUTPUT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
            </label>
          </div>

          {error && <div className="mb-4"><Alert>{error}</Alert></div>}
          <p className="mb-3 text-sm font-bold text-slate-600" aria-live="polite">{filtered.length} of {materials.length} materials</p>

          {filtered.length === 0 ? (
            <EmptyState title="No matches" text="Try a different search or filter." />
          ) : (
            <ul className="space-y-4">
              {filtered.map((m) => {
                const st = STATUS_LABEL[statusOf(m)];
                const KindIcon = KIND_ICON[m.fileType] ?? FileText;
                return (
                  <li key={m.id}>
                    <Card className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start gap-3">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mint text-brand-700" aria-hidden><KindIcon /></span>
                        <div className="min-w-0 flex-1">
                          <h2 className="truncate text-lg font-black">{m.title}</h2>
                          <p className="text-sm text-slate-600">
                            {m.fileType.toUpperCase()} · {m.charCount.toLocaleString()} characters · added {new Date(m.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-extrabold ${st.cls}`}>
                          <st.icon size={16} aria-hidden /> {st.text}
                        </span>
                      </div>

                      {m.sessions.length > 0 && (
                        <ul className="mt-4 space-y-2" aria-label={`Learning sessions for ${m.title}`}>
                          {m.sessions.map((s) => (
                            <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-3">
                              <span className="flex flex-1 flex-wrap gap-1.5">
                                {s.selectedOutputs.map((id) => {
                                  const o = OUTPUT_BY_ID[id];
                                  const done = s.completedSections.includes(id);
                                  return (
                                    <span key={id} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${o.tone}`}>
                                      <o.icon size={12} aria-hidden /> {o.title}{done && <CheckCircle2 size={12} aria-label="completed" />}
                                    </span>
                                  );
                                })}
                                {s.isDemo && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800"><FlaskConical size={12} aria-hidden /> Demo</span>}
                              </span>
                              <span className="text-xs text-slate-600">{new Date(s.createdAt).toLocaleDateString()}</span>
                              <Link to={`/studio/${s.id}`} className="rounded-xl bg-white px-3 py-1.5 text-sm font-extrabold text-sky-700 shadow-sm hover:bg-sky-50">Open</Link>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Button size="sm" variant={m.sessions.length ? "secondary" : "primary"} icon={<Sparkles size={16} aria-hidden />} onClick={() => generateAgain(m)}>
                          {m.sessions.length ? "Generate other formats" : "Choose formats"}
                        </Button>
                        <div className="flex-1" />
                        {confirmId === m.id ? (
                          <span className="flex flex-wrap items-center gap-2" role="alert">
                            <span className="text-sm font-bold text-red-800">Delete this material and its sessions?</span>
                            <Button size="sm" variant="danger" loading={deletingId === m.id} onClick={() => remove(m.id)}>Delete</Button>
                            <Button size="sm" variant="secondary" onClick={() => setConfirmId(null)}>Cancel</Button>
                          </span>
                        ) : (
                          <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" icon={<Trash2 size={16} aria-hidden />} onClick={() => setConfirmId(m.id)} aria-label={`Delete ${m.title}`}>
                            Delete
                          </Button>
                        )}
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </>
  );
}
