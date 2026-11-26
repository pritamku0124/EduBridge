// Small reusable building blocks shared by many pages.
import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import { Info, Loader2 } from "lucide-react";
import { Mascot, type MascotMood } from "./Mascot";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/logo.svg" alt="" className="h-9 w-9" />
      {!compact && <span className="text-xl font-black tracking-tight text-brand-700">LearnBridge</span>}
      <span className="sr-only">LearnBridge</span>
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-black text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function ProgressBar({ value, max = 100, label, tone = "bg-brand-500" }: { value: number; max?: number; label: string; tone?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
      <div className={`relative h-full rounded-full ${tone} transition-all duration-500`} style={{ width: `${pct}%` }}>
        <span className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/40" />
      </div>
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-10 text-slate-600">
      <Loader2 className="animate-spin text-brand-600" aria-hidden />
      <span>{label}…</span>
    </div>
  );
}

export function EmptyState({ title, text, action, mood = "think" }: { title: string; text: ReactNode; action?: ReactNode; mood?: MascotMood }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center">
      <Mascot mood={mood} size={96} />
      <h2 className="mt-3 text-xl font-extrabold">{title}</h2>
      <p className="mt-1 max-w-md text-slate-600">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Marks numbers that are examples, so sample data is never mistaken for real progress. */
export function SampleBadge({ text = "Sample data" }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
      <Info size={12} aria-hidden /> {text}
    </span>
  );
}

export function StatCard({ icon, label, value, tone }: { icon: ReactNode; label: string; value: ReactNode; tone: string }) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border-2 border-slate-100 bg-white p-4 shadow-sm">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-600">{label}</p>
        <p className="text-2xl font-black leading-tight">{value}</p>
      </div>
    </div>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

/** A labelled text input. The label, hint and error are all linked for screen readers. */
export function Field({ label, hint, error, className = "", ...rest }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-bold">{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-2xl border-2 bg-white px-4 py-3 text-base outline-none transition focus:border-sky-500 ${error ? "border-red-400" : "border-slate-200"}`}
        {...rest}
      />
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-sm text-slate-600">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-brand-200 bg-brand-50 text-brand-800",
    info: "border-sky-200 bg-sky-50 text-sky-900",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${styles}`}>
      {children}
    </div>
  );
}
