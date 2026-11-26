// Shared frame for the Login and Sign Up pages.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Mascot } from "./Mascot";
import { Logo } from "./ui";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-mint to-cream px-4 py-8">
      <div className="mx-auto max-w-md">
        <Link to="/" aria-label="LearnBridge home"><Logo /></Link>
        <main className="mt-8 rounded-3xl border-2 border-slate-100 bg-white p-6 shadow-lg sm:p-8">
          <div className="flex items-center gap-4">
            <Mascot mood="wave" size={72} />
            <div>
              <h1 className="text-2xl font-black">{title}</h1>
              <p className="text-slate-600">{subtitle}</p>
            </div>
          </div>
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
