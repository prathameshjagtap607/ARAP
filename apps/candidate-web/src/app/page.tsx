import Image from "next/image";

export default function Home() {
  return (
    <main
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
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-400 via-indigo-600 to-indigo-400" aria-hidden="true" />
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl
                       bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-md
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
              <path d="M4 4h16v16H4z" opacity="0" />
              <path d="M22 6 12 13 2 6" />
              <path d="M2 6h20v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />
            </svg>
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              Assessment Portal
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              DISC Candidate Portal
            </h1>
            <p className="text-slate-500 text-base">
              Check your email for your assessment invitation.
            </p>
          </div>

          <button
            disabled
            aria-disabled="true"
            title="Waiting for your invite link"
            className="w-full rounded-lg border border-slate-200 bg-slate-100 px-6 py-3
                       text-slate-400 font-medium cursor-not-allowed"
          >
            Waiting for Invite Link
          </button>
        </div>
      </div>
    </main>
  );
}
