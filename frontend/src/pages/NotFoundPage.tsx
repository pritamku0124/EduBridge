import { ButtonLink } from "../components/common/Button";
import { EmptyState } from "../components/common/ui";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <EmptyState
        title="We couldn't find that page"
        text="The link may be old or mistyped. Let's get you back on track."
        action={<ButtonLink to="/">Go to home</ButtonLink>}
      />
    </main>
  );
}
