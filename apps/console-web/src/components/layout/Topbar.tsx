"use client";

import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { logout } from "@/lib/auth";
import { LogoutIcon } from "@/components/icons/Icon";

const pageTitle: Record<string, string> = {
  "/": "Dashboard",
  "/assessments": "Job Assessments",
  "/candidates": "Candidates",
  "/reports": "Reports",
  "/analytics": "Analytics",
  "/admin": "Admin",
};

export function Topbar() {
  const { user, clearAuth } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const title = pageTitle[pathname] ?? "Console";

  async function handleLogout() {
    await logout();
    clearAuth();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-10 h-16 flex items-center justify-between px-7
                       bg-white/90 backdrop-blur-md border-b border-slate-200 shrink-0 shadow-md">
      <span key={pathname} className="text-base font-bold text-slate-800 tracking-tight animate-[fadeIn_0.25s_ease-out]">{title}</span>
      <div className="flex items-center gap-3">
        {user && (
          <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-3 py-1.5 rounded-full capitalize">
            {user.role}
          </span>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-white hover:bg-slate-800 px-3 py-1.5 rounded-lg
                     transition-colors"
        >
          <LogoutIcon className="h-3.5 w-3.5" />
          Log out
        </button>
      </div>
    </header>
  );
}
