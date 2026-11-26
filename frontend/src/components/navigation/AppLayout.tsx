// The frame around every logged-in page.
//   Desktop (lg and wider): fixed sidebar on the left.
//   Mobile/tablet: compact top bar + bottom tab bar.
// It is ONE layout that rearranges itself with CSS breakpoints, not two separate sites.
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { Suspense, useEffect } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Logo, Spinner } from "../common/ui";
import { StreakChip, XpChip } from "../gamification/StatChips";
import { NAV_ITEMS } from "./navItems";

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-100 font-black text-brand-800" aria-hidden>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  // Start each new page at the top.
  // Braces matter: an effect may only return a clean-up function, and in newer
  // browsers scrollTo() returns a Promise — returning it would crash React.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!user) return null;
  const { currentStreak, totalXP } = user.progress;

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="sr-only z-50 rounded-xl bg-white px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to main content
      </a>

      {/* ---------- Desktop sidebar ---------- */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r-2 border-slate-100 bg-white px-4 py-6 lg:flex">
        <Link to="/dashboard" className="px-2"><Logo /></Link>
        <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl border-2 px-4 py-3 font-extrabold uppercase tracking-wide transition ${
                  isActive ? "border-sky-200 bg-sky-50 text-sky-700" : "border-transparent text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              <Icon size={22} aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="flex gap-2 px-2"><StreakChip days={currentStreak} /><XpChip xp={totalXP} /></div>
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{user.name}</p>
              <p className="truncate text-xs text-slate-600">{user.email}</p>
            </div>
            <button onClick={logout} className="rounded-xl p-2 text-slate-600 hover:bg-white" aria-label="Log out">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* ---------- Mobile top bar ---------- */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-slate-100 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
          <Link to="/dashboard"><Logo compact /></Link>
          <div className="flex items-center gap-2">
            <StreakChip days={currentStreak} />
            <XpChip xp={totalXP} />
            <Link to="/profile" aria-label="Your profile"><Avatar name={user.name} /></Link>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 outline-none sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          {/* Inner Suspense: while a page's code downloads, the navigation stays on screen */}
          <Suspense fallback={<Spinner label="Loading" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* ---------- Mobile bottom tab bar ---------- */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-slate-100 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto flex max-w-lg justify-around">
          {NAV_ITEMS.filter((n) => n.mobile).map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2 text-xs font-extrabold ${isActive ? "text-sky-700" : "text-slate-600"}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-9 w-12 place-items-center rounded-xl border-2 ${isActive ? "border-sky-200 bg-sky-50" : "border-transparent"}`}>
                      <Icon size={22} aria-hidden />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
