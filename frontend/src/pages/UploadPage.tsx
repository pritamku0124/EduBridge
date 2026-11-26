// Step 1 of the core flow: add material by file (PDF/image/txt) or by pasting text.
// On Continue, the backend extracts and saves the text, then we move to "Choose formats".
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Alert, Field, PageHeader } from "../components/common/ui";
import { FileDropzone } from "../components/upload/FileDropzone";
import { useLearningDraft } from "../context/LearningDraftContext";
import { SAMPLE_MATERIAL } from "../data/sampleMaterial";
import { materialService } from "../services/materialService";
import { errorMessage } from "../services/api";
import { kindForFile, MIN_TEXT_CHARS, titleFromFileName, validateFile } from "../utils/files";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const MAX_TEXT_CHARS = 60_000;

export default function UploadPage() {
  useDocumentTitle("Upload material");
  const { setMaterial } = useLearningDraft();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(""); // processing message while the backend works

  async function handleFile(chosen: File | null) {
    setError("");
    if (!chosen) {
      setFile(null);
      return;
    }
    const problem = validateFile(chosen);
    if (problem) {
      setError(problem);
      return;
    }
    if (!title.trim()) setTitle(titleFromFileName(chosen.name));
    // Plain text files can be read right here in the browser
    if (kindForFile(chosen) === "text") {
      setText(await chosen.text());
      setFile(null);
      return;
    }
    setFile(chosen);
  }

  function loadSample() {
    setFile(null);
    setTitle(SAMPLE_MATERIAL.title);
    setText(SAMPLE_MATERIAL.text);
    setError("");
  }

  async function handleContinue(e: FormEvent) {
    e.preventDefault();
    setError("");
    const trimmed = text.trim();
    if (!file && trimmed.length === 0) {
      setError("Please upload a file or paste some text first. There's nothing to learn from yet!");
      return;
    }
    if (!file && trimmed.length < MIN_TEXT_CHARS) {
      setError(`Please add a bit more text (at least ${MIN_TEXT_CHARS} characters) so there's enough to explain.`);
      return;
    }
    if (!file && trimmed.length > MAX_TEXT_CHARS) {
      setError(`That's a lot of text! Please paste at most ${MAX_TEXT_CHARS.toLocaleString()} characters, for example one chapter at a time.`);
      return;
    }

    try {
      let res;
      if (file) {
        const kind = kindForFile(file);
        setStatus(kind === "image" ? "Reading the text in your image… this can take a few seconds." : "Reading the text in your PDF…");
        res = await materialService.uploadFile(file, title.trim());
      } else {
        setStatus("Saving your text…");
        res = await materialService.createFromText(title.trim() || "My learning material", trimmed);
      }
      setMaterial(res.material);
      navigate("/select");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setStatus("");
    }
  }

  const chars = text.trim().length;
  const busy = status !== "";

  return (
    <form onSubmit={handleContinue} noValidate aria-busy={busy}>
      <PageHeader
        title="Add your learning material"
        subtitle="Upload a file or paste text. We'll turn it into the learning formats you choose next."
        actions={<Button type="button" variant="secondary" size="sm" icon={<Sparkles size={16} aria-hidden />} onClick={loadSample} disabled={busy}>Use sample text</Button>}
      />

      <div className="space-y-6">
        {error && <Alert>{error}</Alert>}

        <Card>
          <Field
            label="Title"
            placeholder="e.g. Chapter 3 – Photosynthesis"
            hint="Helps you find it later in your Library."
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-black">Upload a file</h2>
          <FileDropzone file={file} onFile={handleFile} />
          <p className="mt-3 text-sm text-slate-600">
            We read the text from your PDF or photo, then discard the file itself. Only the text is saved to your account.
          </p>
        </Card>

        <div className="flex items-center gap-3 text-sm font-black uppercase tracking-widest text-slate-500" aria-hidden>
          <span className="h-0.5 flex-1 bg-slate-200" /> or <span className="h-0.5 flex-1 bg-slate-200" />
        </div>

        <Card>
          <label htmlFor="paste" className="mb-3 block text-lg font-black">Paste text</label>
          <textarea
            id="paste"
            rows={10}
            value={text}
            disabled={file !== null}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste a textbook excerpt, an article, or your notes here…"
            aria-describedby="paste-help"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-4 text-base leading-relaxed outline-none focus:border-sky-500 disabled:bg-slate-50"
          />
          <p id="paste-help" className="mt-2 text-sm text-slate-600">
            {file ? "Remove the file above to paste text instead." : `${chars.toLocaleString()} characters${chars > 0 && chars < MIN_TEXT_CHARS ? ` · at least ${MIN_TEXT_CHARS} needed` : ""}`}
          </p>
        </Card>

        {busy && <Alert tone="info">{status}</Alert>}

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="w-full sm:w-auto" loading={busy} icon={<ArrowRight size={20} aria-hidden />}>
            {busy ? "Processing…" : "Continue"}
          </Button>
        </div>
      </div>
    </form>
  );
}
