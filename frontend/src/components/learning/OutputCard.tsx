// One selectable learning-format card. It is a real <button> with aria-pressed,
// so keyboards and screen readers know it toggles on/off.
import { useId } from "react";
import { Check, Plus } from "lucide-react";
import type { OutputOption } from "../../utils/outputs";

export function OutputCard({ option, selected, onToggle }: { option: OutputOption; selected: boolean; onToggle: () => void }) {
  const Icon = option.icon;
  const descId = useId();
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={option.title} // short name; screen readers add "pressed / not pressed"
      aria-describedby={descId}
      onClick={onToggle}
      className={`group relative flex w-full items-start gap-4 rounded-3xl border-2 border-b-4 p-4 text-left transition active:translate-y-0.5 sm:p-5 ${
        selected ? "animate-pop border-brand-500 bg-brand-50" : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${option.tone}`} aria-hidden>
        <Icon size={28} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-extrabold">{option.title}</span>
        <span id={descId} className="mt-0.5 block text-sm text-slate-600">{option.description}</span>
        {/* Text label, so selection is never shown by colour alone */}
        <span className={`mt-2 inline-block text-xs font-extrabold uppercase tracking-wide ${selected ? "text-brand-700" : "text-slate-500"}`}>
          {selected ? "Selected" : "Tap to add"}
        </span>
      </span>
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${
          selected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-400"
        }`}
        aria-hidden
      >
        {selected ? <Check size={18} strokeWidth={3} /> : <Plus size={18} />}
      </span>
    </button>
  );
}
