// Profile & settings: details, language, favourite formats, accessibility, account.
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Trash2 } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Alert, Field, PageHeader } from "../components/common/ui";
import { useAuth } from "../context/AuthContext";
import { useA11y, type A11ySettings } from "../context/A11yContext";
import { authService } from "../services/authService";
import { errorMessage } from "../services/api";
import { LANGUAGES, OUTPUT_OPTIONS, sortOutputs } from "../utils/outputs";
import type { OutputType } from "../types";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const A11Y_OPTIONS: { key: keyof A11ySettings; label: string; hint: string }[] = [
  { key: "largeText", label: "Larger text", hint: "Makes all text about 20% bigger." },
  { key: "highContrast", label: "High contrast", hint: "Darker text and borders." },
  { key: "readableSpacing", label: "Easier reading spacing", hint: "More space between letters, words and lines." },
  { key: "reduceMotion", label: "Reduce motion", hint: "Turns off animations." },
];

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-4 rounded-2xl p-3 text-left hover:bg-slate-50">
      <span className="flex-1">
        <span className="block font-bold">{label}</span>
        <span className="block text-sm text-slate-600">{hint}</span>
      </span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? "bg-brand-600" : "bg-slate-300"}`} aria-hidden>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? "left-7" : "left-1"}`} />
      </span>
      <span className="w-8 text-sm font-bold text-slate-600" aria-hidden>{checked ? "On" : "Off"}</span>
    </button>
  );
}

export default function ProfilePage() {
  useDocumentTitle("Profile & settings");
  const { user, setUser, logout } = useAuth();
  const { settings, update } = useA11y();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? "");
  const [language, setLanguage] = useState(user?.preferredLanguage ?? "English");
  const [outputs, setOutputs] = useState<OutputType[]>(user?.preferredOutputs ?? []);
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!user) return null;

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await authService.update({ name, preferredLanguage: language, preferredOutputs: outputs });
      setUser(res.user);
      setStatus({ tone: "success", text: "Saved! Your preferences are updated." });
    } catch (err) {
      setStatus({ tone: "error", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      await authService.deleteAccount();
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setStatus({ tone: "error", text: errorMessage(err) });
      setDeleting(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      <PageHeader title="Profile & settings" subtitle={`Member since ${new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}`} />

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={save} className="space-y-6">
          <Card className="space-y-4">
            <h2 className="text-lg font-black">Profile details</h2>
            <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Field label="Email" value={user.email} readOnly disabled hint="Your email can't be changed." />
            <div>
              <label htmlFor="pref-lang" className="mb-1.5 block font-bold">Preferred language</label>
              <select id="pref-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base">
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
              <p className="mt-1 text-sm text-slate-600">Used as the default for "Explain it in" when you choose formats.</p>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-black">Learning preferences</h2>
            <p className="mt-1 text-sm text-slate-600">Formats to pre-select each time. You can still change them for every material.</p>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Favourite formats">
              {OUTPUT_OPTIONS.map((o) => {
                const on = outputs.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setOutputs((cur) => sortOutputs(on ? cur.filter((x) => x !== o.id) : [...cur, o.id]))}
                    className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 font-bold ${on ? "border-brand-500 bg-brand-50 text-brand-800" : "border-slate-200 bg-white text-slate-700"}`}
                  >
                    <o.icon size={16} aria-hidden /> {o.title} {on && <span className="sr-only">(selected)</span>}
                  </button>
                );
              })}
            </div>
          </Card>

          {status && <Alert tone={status.tone}>{status.text}</Alert>}
          <Button type="submit" loading={saving} className="w-full sm:w-auto">Save changes</Button>
        </form>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-black">Accessibility</h2>
            <p className="mt-1 text-sm text-slate-600">Saved on this device and applied instantly.</p>
            <div className="mt-3 divide-y-2 divide-slate-100">
              {A11Y_OPTIONS.map((o) => (
                <Switch key={o.key} label={o.label} hint={o.hint} checked={settings[o.key]} onChange={(v) => update(o.key, v)} />
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-black">Account</h2>
            <Button variant="secondary" icon={<LogOut size={18} aria-hidden />} onClick={handleLogout}>Log out</Button>
            <div className="rounded-2xl border-2 border-red-100 bg-red-50 p-4">
              <h3 className="font-black text-red-800">Delete account</h3>
              <p className="mt-1 text-sm text-red-900">Permanently deletes your account, uploaded materials, learning sessions and progress. This can't be undone.</p>
              {confirmDelete ? (
                <div className="mt-3 flex flex-wrap gap-2" role="alert">
                  <Button variant="danger" size="sm" loading={deleting} icon={<Trash2 size={16} aria-hidden />} onClick={deleteAccount}>Yes, delete everything</Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                </div>
              ) : (
                <Button variant="danger" size="sm" className="mt-3" icon={<Trash2 size={16} aria-hidden />} onClick={() => setConfirmDelete(true)}>Delete my account</Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
