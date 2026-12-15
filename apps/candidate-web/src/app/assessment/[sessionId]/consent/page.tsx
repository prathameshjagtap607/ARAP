"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import type { SessionData } from "@/lib/types";

export default function ConsentPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { state, dispatch } = useSession();
  const [agreed, setAgreed] = useState(false);
  const [agreedData, setAgreedData] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Assessment Terms | DISC";
  }, []);

  useEffect(() => {
    if (!state.jwt) return;
    apiFetch<SessionData>(`/sessions/${sessionId}`, { jwt: state.jwt })
      .then((data) => dispatch({ type: "SET_SESSION", session: data }))
      .catch(() => {});
  }, [state.jwt, sessionId, dispatch]);

  async function handleStart() {
    if (!state.jwt) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<SessionData>(`/sessions/${sessionId}/start`, {
        method: "POST",
        jwt: state.jwt,
      });
      dispatch({ type: "SET_SESSION", session: data });
      router.push(`/assessment/${sessionId}/test`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to start");
    } finally {
      setLoading(false);
    }
  }

  const session = state.session;

  return (
    <main
      id="main-content"
      className="relative flex min-h-screen flex-col items-center justify-center px-6 py-12
                 overflow-hidden"
    >
      <Image
        src="/candidate-bg.png"
        alt=""
        fill
        priority
        aria-hidden="true"
        className="object-cover -z-10 animate-[slow-pan_20s_ease-in-out_infinite]"
      />
      <div className="max-w-lg w-full animate-fade-in-up">
        <div className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md shadow-xl shadow-slate-200/50 px-8 py-10 space-y-6">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-400 via-indigo-600 to-indigo-400" aria-hidden="true" />
          <div className="space-y-3 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {session?.job_title ?? "Assessment"}
            </h1>
            <div className="flex items-center justify-center gap-2">
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {session?.duration_minutes ?? "—"} minutes
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {session?.questions.length ?? "—"} questions
              </span>
            </div>
          </div>

          <ul className="text-slate-500 space-y-1.5 text-sm list-disc list-inside">
            <li>You may navigate between questions before submitting.</li>
            <li>Your progress is saved after each answer.</li>
          </ul>

          <div className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-start gap-3">
              <input
                id="consent"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <label htmlFor="consent" className="text-sm text-slate-700">
                I confirm this is my own work and I agree to the assessment terms.
              </label>
            </div>
            <div className="flex items-start gap-3">
              <input
                id="consent-data"
                type="checkbox"
                checked={agreedData}
                onChange={(e) => setAgreedData(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <label htmlFor="consent-data" className="text-sm text-slate-700">
                I understand my responses will be evaluated using AI analysis and
                processed in accordance with the applicable privacy policy.
              </label>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 animate-[shake_0.4s_ease-in-out]">
              {error}
            </p>
          )}

          <button
            onClick={handleStart}
            disabled={!agreed || !agreedData || loading}
            className="w-full rounded-lg bg-slate-900 px-6 py-3 text-white font-medium
                       transition-all hover:bg-slate-800 active:scale-[0.97]
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:bg-slate-900"
          >
            {loading ? "Starting…" : "Start Assessment"}
          </button>
        </div>
      </div>
    </main>
  );
}
