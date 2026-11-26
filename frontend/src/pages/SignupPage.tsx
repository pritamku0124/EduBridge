import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/common/AuthLayout";
import { Button } from "../components/common/Button";
import { Alert, Field } from "../components/common/ui";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function SignupPage() {
  useDocumentTitle("Sign up");
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  // Quick checks in the browser for instant feedback. The backend checks again,
  // because browser checks can always be bypassed.
  function validate() {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Please enter your name (at least 2 characters).";
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Please enter a valid email address.";
    if (password.length < 8) errs.password = "Use at least 8 characters.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setBusy(true);
    try {
      await signup(name, email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Free, quick, and only the basics.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} />
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />
        <Button type="submit" size="lg" className="w-full" loading={busy}>Create account</Button>
        <p className="text-center text-xs text-slate-600">We only store your name, email and learning progress. You can delete your account at any time.</p>
      </form>
      <p className="mt-6 text-center text-slate-600">
        Already have an account? <Link to="/login" className="font-extrabold text-sky-700 underline">Log in</Link>
      </p>
    </AuthLayout>
  );
}
