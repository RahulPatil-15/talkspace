import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import Logo from "../../components/Logo";
import { BRAND } from "../../lib/brand";
import { useAuth } from "./AuthContext";

const points = ["Messages arrive instantly", "See who is online and typing", "Share photos in a tap"];

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { authenticate } = useAuth();
  const [values, setValues] = useState({ fullName: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const field = (name) => ({
    id: name,
    value: values[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
    className: "field",
    required: true,
  });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    await authenticate(mode, values);
    setBusy(false);
  };

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-line bg-panel p-12 lg:flex">
        <Logo />
        <div className="max-w-md">
          <h2 className="text-4xl leading-tight font-semibold tracking-tight">{BRAND.tagline}</h2>
          <ul className="mt-8 space-y-3 text-muted">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CheckCheck className="size-5 text-accent" /> {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-muted">One to one. No noise.</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm animate-pop space-y-4">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p className="mt-1 text-sm text-muted">{isSignup ? "It takes less than a minute." : "Log in to continue your conversations."}</p>
          </div>

          {isSignup && (
            <label className="block space-y-1.5 text-sm">
              <span>Full name</span>
              <input {...field("fullName")} autoComplete="name" />
            </label>
          )}
          <label className="block space-y-1.5 text-sm">
            <span>Email</span>
            <input {...field("email")} type="email" autoComplete="email" />
          </label>
          <div className="space-y-1.5 text-sm">
            <label htmlFor="password">Password</label>
            <div className="relative">
              <input
                {...field("password")}
                type={showPassword ? "text" : "password"}
                minLength={isSignup ? 6 : undefined}
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="icon-btn absolute top-0.5 right-0.5">
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <button className="btn w-full" disabled={busy}>
            {busy && <Loader2 className="size-4 animate-spin" />}
            {isSignup ? "Create account" : "Log in"}
          </button>

          <p className="text-center text-sm text-muted">
            {isSignup ? "Already have an account? " : "New here? "}
            <Link to={isSignup ? "/login" : "/signup"} className="font-medium text-indigo-400 hover:underline">
              {isSignup ? "Log in" : "Create one"}
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
