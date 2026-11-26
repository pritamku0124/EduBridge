// Sets the browser tab title per page. Screen readers announce it on navigation.
import { useEffect } from "react";

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · LearnBridge` : "LearnBridge";
  }, [title]);
}
