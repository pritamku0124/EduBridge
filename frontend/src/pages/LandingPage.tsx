// Public homepage: hero + "how it works" + feature sections + final call to action.
import { ArrowLeftRight, ArrowRight, BarChart3, Clock, Ear, FileImage, FileText, Languages, ShieldCheck, Type, Upload } from "lucide-react";
import { PublicNavbar } from "../components/navigation/PublicNavbar";
import { ButtonLink, buttonClasses } from "../components/common/Button";
import { Mascot } from "../components/common/Mascot";
import { Logo } from "../components/common/ui";
import { OUTPUT_OPTIONS } from "../utils/outputs";
import { useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { ReactNode } from "react";

function Section({ id, eyebrow, title, children, className = "" }: { id?: string; eyebrow: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-black uppercase tracking-widest text-brand-700">{eyebrow}</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-black sm:text-4xl">{title}</h2>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  useDocumentTitle("Understand English textbooks in your own language");
  const { user } = useAuth();
  const startTo = user ? "/dashboard" : "/signup";

  return (
    <div className="min-h-screen">
      <PublicNavbar />

      <main>
        {/* ---------- Hero ---------- */}
        <section className="overflow-hidden bg-gradient-to-b from-mint to-cream px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-extrabold text-brand-700 shadow-sm">
                <Languages size={16} aria-hidden /> For students learning in English as a second language
              </span>
              <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
                Your textbook is in English. <span className="text-brand-600">Your understanding doesn't have to wait.</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-slate-700">
                EduBridge puts a simple explanation in <strong>your own language</strong> (Bangla, Hindi, Tamil and more) beside every
                paragraph of your English textbook. The hard English words stay, explained, so you still learn the terms you'll be examined on.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to={startTo} size="lg" icon={<ArrowRight size={20} aria-hidden />}>Start Learning</ButtonLink>
                <a href="#how" className={buttonClasses("secondary", "lg")}>See How It Works</a>
              </div>
            </div>

            {/* A real example of the Bridge (from the built-in sample chapter), so the idea is clear at a glance */}
            <figure className="rounded-3xl border-2 border-slate-100 bg-white p-4 shadow-lg sm:p-5">
              <figcaption className="text-sm font-black uppercase tracking-wide text-slate-600">Example: one paragraph on the Bridge</figcaption>
              <div lang="en" className="mt-3 rounded-2xl bg-slate-50 p-3">
                <p className="text-xs font-black uppercase tracking-wide text-slate-600">Your textbook (English)</p>
                <p className="mt-1 leading-relaxed text-slate-800">
                  The rate at which this cycle proceeds is determined by the{" "}
                  <span className="rounded bg-indigo-100 px-0.5 font-bold text-indigo-950 underline decoration-indigo-400 decoration-dotted decoration-2 underline-offset-4">clock frequency</span>,
                  typically measured in megahertz (MHz).
                </p>
                <p className="mt-2 rounded-xl bg-indigo-50 p-2 text-sm">
                  <strong className="text-indigo-900">clock frequency</strong>: <span lang="bn">সিপিইউ প্রতি সেকেন্ডে কত দ্রুত কাজ করবে, তার মাপ।</span>
                </p>
              </div>
              <div lang="bn" className="mt-3 rounded-2xl bg-teal-50 p-3">
                <p lang="en" className="text-xs font-black uppercase tracking-wide text-teal-900">Simple · Bengali</p>
                <p className="mt-1 leading-relaxed text-teal-950">
                  ক্লক ফ্রিকোয়েন্সি (clock frequency) ঠিক করে এই কাজ কত দ্রুত হবে। গতি বেশি হলে কাজ দ্রুত হয়, কিন্তু বিদ্যুৎ বেশি খরচ হয়।
                </p>
              </div>
            </figure>
          </div>
        </section>

        {/* ---------- 1. How it works ---------- */}
        <Section id="how" eyebrow="How EduBridge works" title="Three steps from stuck to understood">
          <ol className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Upload, title: "Add your chapter", text: "Upload a PDF, take a photo of the page, or paste the text.", tone: "bg-sky-100 text-sky-700" },
              { icon: Languages, title: "Choose your language", text: "Everything is explained in the language you understand best. English terms stay, in brackets.", tone: "bg-amber-100 text-amber-700" },
              { icon: ArrowLeftRight, title: "Cross the Bridge", text: "Read each English paragraph beside its simple version, tap hard words, then check yourself before and after.", tone: "bg-brand-100 text-brand-700" },
            ].map((s, i) => (
              <li key={s.title} className="rounded-3xl border-2 border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${s.tone}`} aria-hidden><s.icon size={24} /></span>
                  <span className="text-sm font-black text-slate-500">STEP {i + 1}</span>
                </div>
                <h3 className="mt-4 text-xl font-black">{s.title}</h3>
                <p className="mt-1 text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ---------- 2. Upload ---------- */}
        <Section eyebrow="Upload your learning material" title="Bring whatever you're studying" className="bg-white">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: FileText, title: "PDF files", text: "Chapters, handouts and lecture notes." },
              { icon: FileImage, title: "Images", text: "A photo of a textbook page or the whiteboard." },
              { icon: Type, title: "Pasted text", text: "Any excerpt you copy from a book or website." },
            ].map((f) => (
              <div key={f.title} className="flex gap-4 rounded-3xl bg-mint p-5">
                <f.icon className="shrink-0 text-brand-700" size={28} aria-hidden />
                <div>
                  <h3 className="font-black">{f.title}</h3>
                  <p className="text-slate-700">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ---------- 3. Choose ---------- */}
        <Section eyebrow="Choose how you learn" title="You pick the formats. We create only those.">
          <ul className="flex flex-wrap gap-3">
            {OUTPUT_OPTIONS.map((o) => (
              <li key={o.id} className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-slate-200 bg-white px-4 py-3 font-extrabold">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${o.tone}`} aria-hidden><o.icon size={20} /></span>
                {o.title}
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-2xl text-slate-700">
            Choose Notes and Vocabulary, and you get exactly Notes and Vocabulary. No clutter, no extra waiting.
          </p>
        </Section>

        {/* ---------- 4 & 5. Pace + Progress ---------- */}
        <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-sky-50 p-7">
              <Clock className="text-sky-700" size={32} aria-hidden />
              <p className="mt-4 text-sm font-black uppercase tracking-widest text-sky-800">Learn at your own pace</p>
              <h2 className="mt-1 text-2xl font-black">No timers. No pressure.</h2>
              <p className="mt-2 text-slate-700">
                Listen while you commute, read short sections between classes, or revise with notes the night before a test.
                Your sessions are saved so you can pick up where you left off.
              </p>
            </div>
            <div className="rounded-3xl bg-amber-50 p-7">
              <BarChart3 className="text-amber-700" size={32} aria-hidden />
              <p className="mt-4 text-sm font-black uppercase tracking-widest text-amber-800">See your own progress</p>
              <h2 className="mt-1 text-2xl font-black">Before and after, in your own numbers</h2>
              <p className="mt-2 text-slate-700">
                Answer three questions after reading the English original, then the same questions after the Bridge.
                You see the difference, and how much lighter the simple version is to read.
              </p>
              <div className="mt-4 flex flex-wrap gap-2" aria-hidden>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-extrabold text-slate-700">Before: 1 / 3</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-extrabold text-brand-700">After: 3 / 3</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-1 text-xs font-bold text-slate-600">example</span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 6. Why ---------- */}
        <Section eyebrow="Why EduBridge?" title="Built for students held back by a language, not by the ideas">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Languages, title: "Your language, the exam's words", text: "Explanations in your language, with the English technical terms kept and explained." },
              { icon: Type, title: "Simple, and checked", text: "Long or copied sentences are caught automatically and rewritten." },
              { icon: Ear, title: "Accessible by design", text: "Keyboard friendly, readable text, audio and larger-text options." },
              { icon: ShieldCheck, title: "Private and safe", text: "Your materials stay in your account, and you can delete them any time." },
            ].map((b) => (
              <div key={b.title} className="rounded-3xl border-2 border-slate-100 bg-white p-5 shadow-sm">
                <b.icon className="text-brand-700" size={26} aria-hidden />
                <h3 className="mt-3 font-black">{b.title}</h3>
                <p className="mt-1 text-slate-600">{b.text}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ---------- 7. Final CTA ---------- */}
        <section className="px-4 pb-16 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-[2rem] bg-brand-600 px-6 py-12 text-center text-white sm:flex-row sm:text-left">
            <Mascot mood="cheer" size={130} />
            <div className="flex-1">
              <h2 className="text-3xl font-black">Ready to finally get it?</h2>
              <p className="mt-2 text-lg text-brand-50">Create a free account and turn your first chapter into something that makes sense.</p>
            </div>
            <ButtonLink to={startTo} variant="secondary" size="lg">Start Learning</ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-slate-100 px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-slate-600 sm:flex-row">
          <Logo />
          <p>Built for the AccessED challenge · Demo data is synthetic · AI-generated content is labelled</p>
        </div>
      </footer>
    </div>
  );
}
