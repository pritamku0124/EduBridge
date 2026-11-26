// Drag-and-drop area + "Browse files" button + preview of the chosen file.
import { useEffect, useRef, useState, type DragEvent } from "react";
import { FileImage, FileText, UploadCloud, X } from "lucide-react";
import { ACCEPT, formatBytes, kindForFile } from "../../utils/files";
import { Button } from "../common/Button";

interface Props {
  file: File | null;
  onFile: (file: File | null) => void;
}

export function FileDropzone({ file, onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Create (and later free) a temporary URL so images can be previewed
  useEffect(() => {
    if (!file || kindForFile(file) !== "image") {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onFile(dropped);
  }

  if (file) {
    const kind = kindForFile(file);
    return (
      <div className="flex items-center gap-4 rounded-3xl border-2 border-brand-200 bg-brand-50 p-4">
        {previewUrl ? (
          <img src={previewUrl} alt={`Preview of ${file.name}`} className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
        ) : (
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white text-brand-700" aria-hidden>
            {kind === "pdf" ? <FileText size={36} /> : <FileImage size={36} />}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-extrabold">{file.name}</p>
          <p className="text-sm text-slate-600">{kind?.toUpperCase()} · {formatBytes(file.size)}</p>
        </div>
        <button
          type="button"
          onClick={() => onFile(null)}
          className="rounded-xl p-2 text-slate-600 hover:bg-white"
          aria-label={`Remove ${file.name}`}
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center rounded-3xl border-2 border-dashed px-6 py-8 text-center transition ${
        dragging ? "border-sky-500 bg-sky-50" : "border-slate-300 bg-white"
      }`}
    >
      <UploadCloud size={44} className="text-sky-600" aria-hidden />
      <p className="mt-2 font-extrabold">
        <span className="hidden sm:inline">Drag and drop your file here</span>
        <span className="sm:hidden">Choose a file from your phone</span>
      </p>
      <p className="mt-1 text-sm text-slate-600">PDF, PNG, JPG, WEBP or TXT · up to 10 MB</p>
      <Button type="button" variant="secondary" className="mt-4" onClick={() => inputRef.current?.click()}>
        Browse files
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const chosen = e.target.files?.[0];
          if (chosen) onFile(chosen);
          e.target.value = ""; // allow choosing the same file again later
        }}
      />
    </div>
  );
}
