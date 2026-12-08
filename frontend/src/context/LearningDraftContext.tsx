// Carries the student's uploaded material and chosen formats from Upload -> Select -> Generate.
// Mirrored to sessionStorage, so a page refresh in the middle doesn't lose the choices.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { LearningDraft, OutputType } from "../types";
import type { MaterialSummary } from "../types/learning";
import { sortOutputs } from "../utils/outputs";

// v3: `language` now means "explain everything in this language" (it used to be only the
// Translation target, defaulting to Hindi). A new key means old saved drafts are simply ignored.
const STORAGE_KEY = "lb_draft_v3";
const EMPTY: LearningDraft = { material: null, selected: [], language: "English" };

function load(): LearningDraft {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

interface DraftContextValue {
  draft: LearningDraft;
  hasSource: boolean;
  setMaterial: (material: MaterialSummary) => void;
  toggleOutput: (id: OutputType) => void;
  setSelected: (ids: OutputType[]) => void;
  setLanguage: (language: string) => void;
  resetDraft: () => void;
}

const DraftContext = createContext<DraftContextValue | null>(null);

export function LearningDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<LearningDraft>(load);

  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); } catch { /* ignore */ }
  }, [draft]);

  // A new material starts with a fresh selection (preferences are applied on the Select page)
  const setMaterial = useCallback((material: MaterialSummary) => setDraft((d) => ({ ...d, material, selected: [] })), []);

  const toggleOutput = useCallback((id: OutputType) => {
    setDraft((d) => ({
      ...d,
      selected: sortOutputs(d.selected.includes(id) ? d.selected.filter((x) => x !== id) : [...d.selected, id]),
    }));
  }, []);

  const setSelected = useCallback((ids: OutputType[]) => setDraft((d) => ({ ...d, selected: sortOutputs(ids) })), []);
  const setLanguage = useCallback((language: string) => setDraft((d) => ({ ...d, language })), []);
  const resetDraft = useCallback(() => setDraft(EMPTY), []);

  const hasSource = draft.material !== null;

  const value = useMemo(
    () => ({ draft, hasSource, setMaterial, toggleOutput, setSelected, setLanguage, resetDraft }),
    [draft, hasSource, setMaterial, toggleOutput, setSelected, setLanguage, resetDraft],
  );
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useLearningDraft(): DraftContextValue {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useLearningDraft must be used inside <LearningDraftProvider>");
  return ctx;
}
