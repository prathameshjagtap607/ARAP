"use client";
import { useEffect } from "react";
import Image from "next/image";
import { useSession } from "@/context/SessionContext";

const CONFETTI_PIECES = [
  { x: "-60px", y: "-70px", color: "#34d399", delay: "0s" },
  { x: "-30px", y: "-85px", color: "#fbbf24", delay: "0.05s" },
  { x: "0px", y: "-90px", color: "#60a5fa", delay: "0.1s" },
  { x: "30px", y: "-85px", color: "#f472b6", delay: "0.05s" },
  { x: "60px", y: "-70px", color: "#34d399", delay: "0s" },
];

export default function SubmittedPage() {
  const { state } = useSession();
  const jobTitle = state.session?.job_title ?? "Your Assessment";

  useEffect(() => {
    document.title = "Submitted | DISC";
  }, []);

  return (
    <main
      id="main-content"
      className="relative flex min-h-screen flex-col items-center justify-center px-6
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
        <div className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md shadow-xl shadow-slate-200/50 px-8 py-10 text-center space-y-6">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-emerald-600 to-emerald-400" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-center" aria-hidden="true">
            {CONFETTI_PIECES.map((piece, i) => (
              <span
                key={i}
                className="absolute h-2 w-2 rounded-sm animate-confetti-burst"
                style={{
                  backgroundColor: piece.color,
                  ["--confetti-x" as string]: piece.x,
                  ["--confetti-y" as string]: piece.y,
                  animationDelay: piece.delay,
                }}
              />
            ))}
          </div>
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl
                       bg-gradient-to-br from-emerald-600 to-emerald-500 text-white shadow-md
                       animate-[soft-glow_2.4s_ease-out_1]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>

          <span
            className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800"
            role="status"
          >
            Under Review
          </span>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {jobTitle} — Submitted
          </h1>

          <div className="space-y-2">
            <p className="text-slate-600 text-base">
              Thank you for completing your assessment. Your responses are
              being reviewed by the hiring team.
            </p>
            <p className="text-sm text-slate-500">
              You will be contacted with next steps. Results are typically
              reviewed within 2–3 business days.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
