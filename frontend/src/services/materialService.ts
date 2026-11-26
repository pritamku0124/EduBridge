import { api } from "./api";
import type { LibraryMaterial, MaterialSummary } from "../types/learning";

export const materialService = {
  uploadFile(file: File, title: string) {
    const form = new FormData();
    form.append("title", title);
    form.append("file", file);
    return api<{ material: MaterialSummary }>("/materials/upload", { method: "POST", formData: form });
  },

  createFromText: (title: string, text: string) =>
    api<{ material: MaterialSummary }>("/materials/text", { method: "POST", body: { title, text } }),

  list: () => api<{ materials: LibraryMaterial[] }>("/materials"),

  remove: (id: string) => api<void>(`/materials/${id}`, { method: "DELETE" }),
};
