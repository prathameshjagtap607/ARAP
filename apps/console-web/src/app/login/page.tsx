"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";
import { useAuth } from "@/context/AuthContext";
import { MailIcon, EyeIcon, EyeOffIcon } from "@/components/icons/Icon";

export default function LoginPage() {
  const { setAuth } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user, accessToken } = await login(email, password);
      setAuth(user, accessToken);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-4">
      <Image
        src="/login-bg.jpg"
        alt=""
        fill
        priority
        aria-hidden="true"
        className="object-cover -z-10 animate-[slowPan_18s_ease-in-out_infinite]"
      />
      <div className="absolute inset-0 bg-slate-900/30 -z-10" aria-hidden="true" />
      <div className="relative overflow-hidden bg-white/85 backdrop-blur-md rounded-xl border border-white/40 shadow-xl w-full max-w-sm animate-[fadeIn_0.4s_ease-out]">
        <div className="h-1 w-full bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" aria-hidden="true" />
        <div className="p-10 space-y-7">
        <div className="space-y-2 text-center">
          <Image src="/logo.png" alt="Fidelitus HR Labs" width={160} height={48} className="mx-auto h-14 w-auto object-contain" />
          <h1 className="text-lg font-bold text-slate-900">DISC Console</h1>
          <p className="text-sm text-slate-500">AI-Powered Hiring Assessments</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 animate-[fadeIn_0.4s_ease-out_0.1s_both]">
            <label className="text-xs font-medium text-slate-600">Email</label>
            <div className="relative group">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-10
                           text-sm text-slate-800 shadow-card focus:outline-none
                           focus:ring-2 focus:ring-brand-400 focus:border-brand-400 focus:bg-white transition-colors"
              />
              <MailIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-brand-500 pointer-events-none transition-colors" />
            </div>
          </div>
          <div className="space-y-1.5 animate-[fadeIn_0.4s_ease-out_0.2s_both]">
            <label className="text-xs font-medium text-slate-600">Password</label>
            <div className="relative group">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-10
                           text-sm text-slate-800 shadow-card focus:outline-none
                           focus:ring-2 focus:ring-brand-400 focus:border-brand-400 focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 hover:text-slate-600 transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 animate-[shake_0.4s_ease-in-out]">
              <p className="text-xs font-medium text-red-700">{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-brand-600 text-white text-sm font-medium
                       hover:bg-brand-700 shadow-sm active:scale-[0.97]
                       disabled:opacity-50 transition-all
                       flex items-center justify-center gap-2 animate-[fadeIn_0.4s_ease-out_0.3s_both]"
          >
            {loading && (
              <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            )}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
