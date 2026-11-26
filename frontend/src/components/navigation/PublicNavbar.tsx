// Top bar for pages visitors see before logging in.
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Logo } from "../common/ui";
import { ButtonLink } from "../common/Button";

export function PublicNavbar() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b-2 border-slate-100 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" aria-label="LearnBridge home"><Logo /></Link>
        <nav aria-label="Account" className="flex items-center gap-2">
          {user ? (
            <ButtonLink to="/dashboard" size="sm">Go to dashboard</ButtonLink>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm">Log in</ButtonLink>
              <ButtonLink to="/signup" size="sm">Sign up</ButtonLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
