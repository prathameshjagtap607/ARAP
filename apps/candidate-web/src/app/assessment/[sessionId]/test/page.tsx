"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import type { Question, SessionData } from "@/lib/types";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function QuestionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { state, dispatch } = useSession();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [announcedTime, setAnnouncedTime] = useState<string | null>(null);
  const [timerSeed, setTimerSeed] = useState(0);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savingAdaptive, setSavingAdaptive] = useState<Record<string, boolean>>({});
  const [adaptiveSaveError, setAdaptiveSaveError] = useState<string | null>(null);
  const [savingRanking, setSavingRanking] = useState<Record<string, boolean>>({});
  const [rankingSaveError, setRankingSaveError] = useState<string | null>(null);
  const [savingReflection, setSavingReflection] = useState<Record<string, boolean>>({});
  const [reflectionSaveError, setReflectionSaveError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [timeExpired, setTimeExpired] = useState(false);
  const submitCalledRef = useRef(false);

  useEffect(() => {
    document.title = "Assessment In Progress | DISC";
  }, []);

  const rehydrate = useCallback(async () => {
    if (!state.jwt) return;
    try {
      const data = await apiFetch<SessionData>(`/sessions/${sessionId}`, {
        jwt: state.jwt,
      });
      dispatch({ type: "REHYDRATE", session: data });
      if (data.seconds_remaining !== null) {
        setSecondsLeft(data.seconds_remaining);
        setTimerSeed((s) => s + 1);
      }
    } catch {}
  }, [state.jwt, sessionId, dispatch]);

  useEffect(() => {
    rehydrate();
    window.addEventListener("online", rehydrate);
    return () => window.removeEventListener("online", rehydrate);
  }, [rehydrate]);

  // Client-side countdown
  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerSeed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Announce at minute boundaries and discrete thresholds in the final minute
  const ANNOUNCE_AT = new Set([60, 30, 10, 5, 0]);
  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft % 60 === 0 || ANNOUNCE_AT.has(secondsLeft)) {
      setAnnouncedTime(formatTime(secondsLeft));
    }
  }, [secondsLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-submit at expiry
  useEffect(() => {
    if (secondsLeft !== 0 || submitCalledRef.current) return;
    submitCalledRef.current = true;
    setTimeExpired(true);
    handleSubmit();
  }, [secondsLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  const questions = state.session?.questions ?? [];
  const current: Question | undefined = questions[state.currentIndex];

  async function saveAnswer(questionId: string, text: string) {
    if (!state.jwt) return;
    dispatch({ type: "SET_ANSWER", questionId, text });
    setSaving((s) => ({ ...s, [questionId]: true }));
    setSaveError(null);
    try {
      await apiFetch(`/sessions/${sessionId}/questions/${questionId}/answer`, {
        method: "PATCH",
        jwt: state.jwt,
        body: JSON.stringify({ answer_text: text }),
      });
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving((s) => ({ ...s, [questionId]: false }));
    }
  }

  async function saveAdaptiveAnswer(questionId: string, text: string) {
    if (!state.jwt) return;
    dispatch({ type: "SET_ADAPTIVE_ANSWER", questionId, text });
    setSavingAdaptive((s) => ({ ...s, [questionId]: true }));
    setAdaptiveSaveError(null);
    try {
      await apiFetch(`/sessions/${sessionId}/questions/${questionId}/adaptive-answer`, {
        method: "PATCH",
        jwt: state.jwt,
        body: JSON.stringify({ adaptive_answer_text: text }),
      });
    } catch (err: unknown) {
      setAdaptiveSaveError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingAdaptive((s) => ({ ...s, [questionId]: false }));
    }
  }

  async function saveRankingOrder(questionId: string, order: string[]) {
    if (!state.jwt) return;
    dispatch({ type: "SET_RANKING_ORDER", questionId, order });
    setSavingRanking((s) => ({ ...s, [questionId]: true }));
    setRankingSaveError(null);
    try {
      await apiFetch(`/sessions/${sessionId}/questions/${questionId}/ranking-answer`, {
        method: "PATCH",
        jwt: state.jwt,
        body: JSON.stringify({ ranking_order: order }),
      });
    } catch (err: unknown) {
      setRankingSaveError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingRanking((s) => ({ ...s, [questionId]: false }));
    }
  }

  async function saveReflectionText(questionId: string, text: string) {
    if (!state.jwt) return;
    dispatch({ type: "SET_REFLECTION_TEXT", questionId, text });
    setSavingReflection((s) => ({ ...s, [questionId]: true }));
    setReflectionSaveError(null);
    try {
      await apiFetch(`/sessions/${sessionId}/questions/${questionId}/reflection-answer`, {
        method: "PATCH",
        jwt: state.jwt,
        body: JSON.stringify({ reflection_text: text }),
      });
    } catch (err: unknown) {
      setReflectionSaveError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingReflection((s) => ({ ...s, [questionId]: false }));
    }
  }

  async function handleSubmit() {
    if (!state.jwt || state.submitting) return;
    dispatch({ type: "SET_SUBMITTING", value: true });
    try {
      await apiFetch(`/sessions/${sessionId}/submit`, {
        method: "POST",
        jwt: state.jwt,
      });
      router.push(`/assessment/${sessionId}/done`);
    } catch {
      dispatch({ type: "SET_SUBMITTING", value: false });
    }
  }

  // DISC-Based Generative Leadership Question Framework §7 — each format is
  // answered through its own single control: 'ranking' and 'reflection' use
  // their own format-specific control (ranking order / reflection text);
  // 'adaptive_choice' is the ONLY format that pairs a natural pick with the
  // "most effective" pick — every other format is a single natural pick.
  function isQuestionComplete(q: Question): boolean {
    if (q.question.question_format === "ranking") {
      return !!state.rankingOrders[q.id];
    }
    if (q.question.question_format === "reflection") {
      return !!state.reflectionTexts[q.id]?.trim();
    }
    return (
      !!state.answers[q.id] &&
      (q.question.question_format !== "adaptive_choice" || !!state.adaptiveAnswers[q.id])
    );
  }

  const allAnswered = questions.length > 0 && questions.every(isQuestionComplete);
  const timerWarning = secondsLeft !== null && secondsLeft <= 60;

  return (
    <main id="main-content" className="relative flex min-h-screen flex-col items-center px-6 py-8 overflow-hidden">
      <Image
        src="/candidate-bg.png"
        alt=""
        fill
        priority
        aria-hidden="true"
        className="object-cover -z-10 animate-[slow-pan_20s_ease-in-out_infinite]"
      />
      {timeExpired && (
        <div
          role="alert"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-6"
        >
          <div className="max-w-sm rounded-2xl bg-white shadow-xl px-8 py-7 text-center space-y-2 animate-fade-in-up">
            <p className="text-lg font-semibold text-slate-900">Time&apos;s up!</p>
            <p className="text-sm text-slate-600">Submitting your answers now&hellip;</p>
          </div>
        </div>
      )}
      <div className="flex w-full max-w-2xl flex-col rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md shadow-xl shadow-slate-200/50 px-6 py-8 animate-fade-in-up">
      {/* Timer */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm text-slate-600">
          Question {state.currentIndex + 1} of {questions.length}
        </span>
        {secondsLeft !== null && (
          <>
            {/* Visible countdown — hidden from screen readers */}
            <div
              aria-hidden="true"
              className={`text-sm font-mono font-semibold px-3 py-1 rounded-full border transition-colors duration-500 ${
                timerWarning
                  ? "text-red-700 bg-red-50 border-red-200"
                  : "text-slate-700 bg-slate-50 border-slate-200"
              }`}
            >
              {formatTime(secondsLeft)}
            </div>
            {/* Screen-reader live region — announces only at 60s intervals and ≤ 60s */}
            <div aria-live="polite" aria-atomic="true" className="sr-only">
              {announcedTime !== null ? `Time remaining: ${announcedTime}` : ""}
            </div>
          </>
        )}
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-valuenow={state.currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={questions.length}
        aria-label="Assessment progress"
        className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden mb-6"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-slate-600 to-slate-900 transition-all duration-300"
          style={{
            width: questions.length > 0 ? `${((state.currentIndex + 1) / questions.length) * 100}%` : "0%",
          }}
        />
      </div>

      {/* Question pill nav */}
      <div
        className="flex gap-2 flex-wrap mb-6"
        role="navigation"
        aria-label="Questions"
      >
        {questions.map((q, i) => {
          const isComplete = isQuestionComplete(q);
          return (
            <button
              key={q.id}
              onClick={() => dispatch({ type: "SET_INDEX", index: i })}
              aria-label={`Question ${i + 1}${isComplete ? " (answered)" : ""}`}
              className={`w-8 h-8 rounded-full text-sm font-medium border transition-all duration-200 hover:scale-110 active:scale-95
                ${state.currentIndex === i ? "bg-brand-600 text-white border-brand-600" : ""}
                ${isComplete && state.currentIndex !== i ? "bg-green-100 border-green-400 text-green-800 hover:bg-green-200" : ""}
                ${!isComplete && state.currentIndex !== i ? "border-slate-300 text-slate-600 hover:border-slate-500 hover:bg-slate-50" : ""}
              `}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Current question */}
      {current && (
        <div key={current.id} className="flex-1 space-y-4 animate-fade-in-up">
          <p className="text-slate-900 text-lg font-medium leading-relaxed">
            {current.question.text}
          </p>

          {current.answer_format === "multiple_choice" &&
            current.options &&
            current.question.question_format !== "ranking" &&
            current.question.question_format !== "reflection" && (
            <fieldset className="space-y-2">
              <legend className="sr-only">Select an answer</legend>
              {Object.entries(current.options).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200
                             cursor-pointer transition-colors duration-200 hover:border-slate-400
                             has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50"
                >
                  <input
                    type="radio"
                    name={`q-${current.id}`}
                    value={key}
                    checked={state.answers[current.id] === key}
                    onChange={() => saveAnswer(current.id, key)}
                    className="accent-brand-600"
                  />
                  <span className="text-slate-800">{label}</span>
                </label>
              ))}
            </fieldset>
          )}

          {current.answer_format === "short_text" && (
            <div key={current.id}>
              <label htmlFor={`short-${current.id}`} className="sr-only">
                Your answer
              </label>
              <input
                id={`short-${current.id}`}
                type="text"
                defaultValue={state.answers[current.id] ?? ""}
                onBlur={(e) => saveAnswer(current.id, e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 transition-colors duration-200
                           focus:outline focus:outline-2 focus:outline-brand-600"
              />
            </div>
          )}

          {current.answer_format === "long_text" && (
            <div key={current.id}>
              <label htmlFor={`long-${current.id}`} className="sr-only">
                Your answer
              </label>
              <textarea
                id={`long-${current.id}`}
                rows={6}
                defaultValue={state.answers[current.id] ?? ""}
                onBlur={(e) => saveAnswer(current.id, e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 transition-colors duration-200
                           focus:outline focus:outline-2 focus:outline-brand-600 resize-y"
              />
            </div>
          )}

          {/* Fallback for PRD §17 deferred formats (video / voice / code).
              Captures a text answer so scoring continuity is preserved. */}
          {current.answer_format !== "multiple_choice" &&
            current.answer_format !== "short_text" &&
            current.answer_format !== "long_text" && (
              <div key={current.id}>
                <p className="text-sm text-slate-600 mb-2">
                  Please provide your response in text form below.
                </p>
                <label htmlFor={`fallback-${current.id}`} className="sr-only">
                  Your answer
                </label>
                <textarea
                  id={`fallback-${current.id}`}
                  rows={6}
                  defaultValue={state.answers[current.id] ?? ""}
                  onBlur={(e) => saveAnswer(current.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 transition-colors duration-200
                             focus:outline focus:outline-2 focus:outline-brand-600 resize-y"
                />
              </div>
            )}

          {saving[current.id] && (
            <p aria-live="polite" className="text-xs text-slate-600">Saving&hellip;</p>
          )}
          {saveError && (
            <p role="alert" className="text-xs text-red-600">
              {saveError}
            </p>
          )}

          {/* DISC-Based Generative Leadership Question Framework §7/§8 —
              'adaptive_choice' is its own distinct question format (asking
              which response would be most EFFECTIVE, even if it isn't the
              candidate's natural choice) — it is not a second layer added
              onto every other format. Required — gates submission, same as
              the natural answer, so the adaptability insight in the report
              always has evidence to draw on. */}
          {current.answer_format === "multiple_choice" &&
            current.options &&
            current.question.question_format === "adaptive_choice" &&
            state.answers[current.id] && (
              <div className="pt-6 mt-6 border-t border-slate-100 space-y-2">
                <p className="text-slate-700 text-sm font-medium">
                  Which response would be most effective — even if it isn&apos;t
                  what you&apos;d naturally do?
                </p>
                <fieldset className="space-y-2">
                  <legend className="sr-only">Select the most effective response</legend>
                  {Object.entries(current.options).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-3 p-3 rounded-lg border border-slate-200
                                 cursor-pointer transition-colors duration-200 hover:border-slate-400
                                 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50"
                    >
                      <input
                        type="radio"
                        name={`adaptive-${current.id}`}
                        value={key}
                        checked={state.adaptiveAnswers[current.id] === key}
                        onChange={() => saveAdaptiveAnswer(current.id, key)}
                        className="accent-brand-600"
                      />
                      <span className="text-slate-800">{label}</span>
                    </label>
                  ))}
                </fieldset>
                {savingAdaptive[current.id] && (
                  <p aria-live="polite" className="text-xs text-slate-600">Saving&hellip;</p>
                )}
                {adaptiveSaveError && (
                  <p role="alert" className="text-xs text-red-600">
                    {adaptiveSaveError}
                  </p>
                )}
              </div>
            )}

          {/* DISC-Based Generative Leadership Question Framework §7 —
              'Ranking' format: this IS the question's answer for this format
              (ordering all 4 options from most-to-least likely) — it
              replaces the separate Natural/Adaptive pick-one pair used by
              other formats, rather than sitting alongside it. */}
          {current.question.question_format === "ranking" && current.options && (
              <div className="space-y-2">
                <p className="text-slate-700 text-sm font-medium">
                  Rank all 4 responses from most likely to least likely to be
                  what you&apos;d do.
                </p>
                <p className="text-xs text-slate-500">
                  Drag to reorder, or use the ↑/↓ buttons.
                </p>
                <ol className="space-y-2">
                  {(
                    state.rankingOrders[current.id] ?? Object.keys(current.options)
                  ).map((key, i, order) => (
                    <li
                      key={key}
                      draggable
                      onDragStart={() => setDragIndex(i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragIndex === null || dragIndex === i) return;
                        const next = [...order];
                        const [moved] = next.splice(dragIndex, 1);
                        next.splice(i, 0, moved);
                        setDragIndex(null);
                        saveRankingOrder(current.id, next);
                      }}
                      onDragEnd={() => setDragIndex(null)}
                      className={`flex items-center gap-3 p-3 rounded-lg border border-slate-200
                                  cursor-grab active:cursor-grabbing transition-colors duration-200 hover:border-slate-400
                                  ${dragIndex === i ? "opacity-40" : ""}`}
                    >
                      <span aria-hidden="true" className="text-slate-400 select-none">⠿</span>
                      <span className="text-slate-500 text-sm font-mono w-5">{i + 1}.</span>
                      <span className="text-slate-800 flex-1">{current.options![key]}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          aria-label="Move up"
                          disabled={i === 0}
                          onClick={() => {
                            const next = [...order];
                            [next[i - 1], next[i]] = [next[i], next[i - 1]];
                            saveRankingOrder(current.id, next);
                          }}
                          className="px-2 py-1 text-xs rounded border border-slate-300 transition-colors duration-200
                                     hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          aria-label="Move down"
                          disabled={i === order.length - 1}
                          onClick={() => {
                            const next = [...order];
                            [next[i], next[i + 1]] = [next[i + 1], next[i]];
                            saveRankingOrder(current.id, next);
                          }}
                          className="px-2 py-1 text-xs rounded border border-slate-300 transition-colors duration-200
                                     hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                        >
                          ↓
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
                {savingRanking[current.id] && (
                  <p aria-live="polite" className="text-xs text-slate-600">Saving&hellip;</p>
                )}
                {rankingSaveError && (
                  <p role="alert" className="text-xs text-red-600">
                    {rankingSaveError}
                  </p>
                )}
              </div>
            )}

          {/* DISC-Based Generative Leadership Question Framework §7 —
              'Reflection' format: this IS the question's answer for this
              format — it replaces the separate Natural/Adaptive pick-one
              pair used by other formats, rather than sitting alongside it. */}
          {current.question.question_format === "reflection" && (
              <div className="space-y-2">
                <label htmlFor={`reflection-${current.id}`} className="text-slate-700 text-sm font-medium block">
                  What would you find most difficult about this situation?
                </label>
                <textarea
                  id={`reflection-${current.id}`}
                  rows={4}
                  defaultValue={state.reflectionTexts[current.id] ?? ""}
                  onBlur={(e) => saveReflectionText(current.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 transition-colors duration-200
                             focus:outline focus:outline-2 focus:outline-brand-600 resize-y"
                />
                {savingReflection[current.id] && (
                  <p aria-live="polite" className="text-xs text-slate-600">Saving&hellip;</p>
                )}
                {reflectionSaveError && (
                  <p role="alert" className="text-xs text-red-600">
                    {reflectionSaveError}
                  </p>
                )}
              </div>
            )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between items-center mt-8 pt-4 border-t border-slate-100">
        <button
          onClick={() =>
            dispatch({ type: "SET_INDEX", index: state.currentIndex - 1 })
          }
          disabled={state.currentIndex === 0}
          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm
                     transition-all hover:border-slate-400 active:scale-[0.97]
                     disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          Previous
        </button>

        {state.currentIndex < questions.length - 1 ? (
          <button
            onClick={() =>
              dispatch({ type: "SET_INDEX", index: state.currentIndex + 1 })
            }
            className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm
                       transition-all hover:bg-brand-700 active:scale-[0.97]"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || state.submitting}
            className="px-6 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium
                       transition-all hover:bg-brand-700 active:scale-[0.97]
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {state.submitting ? "Submitting…" : "Submit Assessment"}
          </button>
        )}
      </div>
      </div>
    </main>
  );
}
