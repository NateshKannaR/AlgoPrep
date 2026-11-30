"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Trophy,
  Zap,
  Shield,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const features = [
  {
    icon: Code2,
    title: "150+ Curated DSA Sheets",
    desc: "A2Z, Blind 75, SDE Sheet and more — all in one place.",
  },
  {
    icon: Trophy,
    title: "Track Your Progress",
    desc: "Mark problems solved, see streaks, and monitor improvement.",
  },
  {
    icon: Zap,
    title: "Live Code Execution",
    desc: "Run and test code with sample cases instantly in-browser.",
  },
  {
    icon: Shield,
    title: "Interview-Focused Prep",
    desc: "Curated by AlgoPrep — trusted by 1M+ engineers worldwide.",
  },
];

function validate(field: string, value: string, isSignUp: boolean) {
  if (!value) return "";
  if (field === "email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address";
  }
  if (field === "password") {
    if (value.length < 6) return "Password must be at least 6 characters";
    if (isSignUp && !/[A-Z]/.test(value)) return "Include at least one uppercase letter";
    return "";
  }
  if (field === "name") {
    return value.trim().length < 2 ? "Name must be at least 2 characters" : "";
  }
  return "";
}

function LoginPageInner() {
  const searchParams = useSearchParams();
  const isSignUp = searchParams.get("tab") === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Field-level errors
  const [touched, setTouched] = useState({ name: false, email: false, password: false });

  const nameErr = touched.name ? validate("name", name, isSignUp) : "";
  const emailErr = touched.email ? validate("email", email, isSignUp) : "";
  const passErr = touched.password ? validate("password", password, isSignUp) : "";

  const { refresh, user } = useAuth();
  const router = useRouter();

  // Already logged in → go to home
  useEffect(() => {
    if (user) router.replace("/home");
  }, [user, router]);

  function switchTab(signup: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (signup) {
      params.set("tab", "signup");
    } else {
      params.delete("tab");
    }
    const query = params.toString();
    router.replace(query ? `/login?${query}` : "/login", { scroll: false });
    setError("");
    setSuccess(false);
    setTouched({ name: false, email: false, password: false });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });

    const nameValid = !isSignUp || !validate("name", name, isSignUp);
    const emailValid = !validate("email", email, isSignUp);
    const passValid = !validate("password", password, isSignUp);
    if (!nameValid || !emailValid || !passValid) return;

    setError("");
    setLoading(true);

    try {
      const endpoint = isSignUp ? "/api/auth/register" : "/api/auth/login";
      const body = isSignUp ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setSuccess(true);
      await refresh();
      router.push("/home");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — feature showcase */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[42%] flex-col justify-between bg-[radial-gradient(circle_at_30%_20%,rgba(234,118,63,0.18),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(34,211,238,0.08),transparent_40%)] border-r border-border p-10 xl:p-14 relative overflow-hidden">
        {/* Decorative rings */}
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-brand/10" />
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-brand/15" />
        <div className="absolute -left-16 bottom-24 h-60 w-60 rounded-full border border-cyan-400/10" />

        {/* Logo */}
        <div>
          <Link href="/home" className="inline-flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-bold text-sm shadow-lg shadow-brand/30 group-hover:shadow-brand/50 transition-shadow">
              AP
            </div>
            <span className="text-lg font-bold text-foreground">AlgoPrep</span>
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
            <Zap size={12} />
            Trusted by 1M+ engineers
          </div>
          <h1 className="mt-4 text-3xl xl:text-4xl font-bold text-foreground leading-tight">
            Your complete DSA{" "}
            <span className="text-brand">interview prep</span>{" "}
            workspace.
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted">
            Everything you need to crack top-tier tech interviews — structured sheets, live code execution, progress tracking, and curated revision.
          </p>

          <div className="mt-8 space-y-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                  <Icon size={15} className="text-brand" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{title}</p>
                  <p className="text-xs text-muted mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom quote */}
        <p className="text-xs text-muted/60 italic">
          &quot;AlgoPrep changed how I prepare. The structure is unmatched.&quot; — SDE @ Google
        </p>
      </div>

      {/* Right panel — auth form */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[400px]">
          {/* Back link (mobile only) */}
          <Link
            href="/home"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors lg:hidden"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>

          {/* Tab switcher */}
          <div className="mb-7 flex rounded-xl border border-border bg-card p-1 gap-1">
            <button
              type="button"
              onClick={() => switchTab(false)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                !isSignUp
                  ? "bg-brand text-white shadow-sm shadow-brand/20"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchTab(true)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                isSignUp
                  ? "bg-brand text-white shadow-sm shadow-brand/20"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {isSignUp
                ? "Start your structured DSA journey today."
                : "Pick up where you left off."}
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/8 p-3">
              <div className="mt-0.5 h-4 w-4 shrink-0 rounded-full bg-red-500/20 flex items-center justify-center">
                <span className="text-red-400 text-xs font-bold">!</span>
              </div>
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Success banner */}
          {success && (
            <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-green-500/20 bg-green-500/8 p-3">
              <CheckCircle2 size={16} className="text-green-400 shrink-0" />
              <p className="text-sm text-green-400">
                {isSignUp ? "Account created! Redirecting…" : "Logged in! Redirecting…"}
              </p>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {/* Name field (signup only) */}
            {isSignUp && (
              <div>
                <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-muted">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${nameErr ? "text-red-400" : "text-muted"}`}
                  />
                  <input
                    id="name"
                    type="text"
                    placeholder="Striver Raj"
                    value={name}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    className={`w-full rounded-lg border bg-background py-2.5 pl-9 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted ${
                      nameErr
                        ? "border-red-500/50 focus:border-red-500/70"
                        : "border-border focus:border-brand/50"
                    }`}
                  />
                </div>
                {nameErr && <p className="mt-1 text-xs text-red-400">{nameErr}</p>}
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-muted">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${emailErr ? "text-red-400" : "text-muted"}`}
                />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  className={`w-full rounded-lg border bg-background py-2.5 pl-9 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted ${
                    emailErr
                      ? "border-red-500/50 focus:border-red-500/70"
                      : "border-border focus:border-brand/50"
                  }`}
                />
              </div>
              {emailErr && <p className="mt-1 text-xs text-red-400">{emailErr}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-medium text-muted">
                  Password
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    className="text-xs text-brand hover:underline"
                    onClick={() => {}}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${passErr ? "text-red-400" : "text-muted"}`}
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={isSignUp ? "Min. 6 chars, 1 uppercase" : "Your password"}
                  value={password}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  className={`w-full rounded-lg border bg-background py-2.5 pl-9 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted ${
                    passErr
                      ? "border-red-500/50 focus:border-red-500/70"
                      : "border-border focus:border-brand/50"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passErr && <p className="mt-1 text-xs text-red-400">{passErr}</p>}

              {/* Password strength indicator (signup only) */}
              {isSignUp && password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => {
                      const strength =
                        (password.length >= 6 ? 1 : 0) +
                        (/[A-Z]/.test(password) ? 1 : 0) +
                        (/[0-9]/.test(password) ? 1 : 0) +
                        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
                      const filled = level <= strength;
                      const color =
                        strength <= 1 ? "bg-red-500" : strength === 2 ? "bg-yellow-500" : strength === 3 ? "bg-blue-500" : "bg-green-500";
                      return (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-all ${filled ? color : "bg-border"}`}
                        />
                      );
                    })}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {(() => {
                      const s =
                        (password.length >= 6 ? 1 : 0) +
                        (/[A-Z]/.test(password) ? 1 : 0) +
                        (/[0-9]/.test(password) ? 1 : 0) +
                        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
                      return s <= 1 ? "Weak" : s === 2 ? "Fair" : s === 3 ? "Good" : "Strong";
                    })()}
                  </p>
                </div>
              )}
            </div>

            {/* Terms (signup) */}
            {isSignUp && (
              <p className="text-xs text-muted">
                By signing up, you agree to our{" "}
                <span className="text-brand cursor-pointer hover:underline">Terms of Service</span>{" "}
                and{" "}
                <span className="text-brand cursor-pointer hover:underline">Privacy Policy</span>.
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || success}
              className="hover-lift w-full rounded-lg border border-brand bg-brand py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {success && <CheckCircle2 size={16} />}
              {loading ? (isSignUp ? "Creating account…" : "Signing in…") : isSignUp ? "Create Account" : "Sign In"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted">or continue as</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Guest CTA */}
          <Link
            href="/home"
            className="focusable flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card py-2.5 text-sm font-medium text-muted transition-colors hover:border-brand/30 hover:text-foreground"
          >
            Browse as Guest
          </Link>

          {/* Switch mode */}
          <p className="mt-6 text-center text-sm text-muted">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={() => switchTab(!isSignUp)}
              className="font-semibold text-brand hover:underline"
            >
              {isSignUp ? "Sign In" : "Sign Up Free"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginPageInner />
    </Suspense>
  );
}
