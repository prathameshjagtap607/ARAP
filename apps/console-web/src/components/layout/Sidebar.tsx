"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@arap/shared-types";

interface NavItem {
  label: string;
  href: string;
  roles: Role[];
  icon: string;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", roles: ["admin", "user", "super_admin"], icon: "🏠" },
  { label: "Job Assessments", href: "/assessments", roles: ["admin", "user", "super_admin"], icon: "📋" },
  { label: "Candidates", href: "/candidates", roles: ["admin", "user", "super_admin"], icon: "👥" },
  { label: "Reports", href: "/reports", roles: ["admin", "user", "super_admin"], icon: "📈" },
  { label: "Admin", href: "/admin", roles: ["admin"], icon: "⚙️" },
  { label: "Platform Admin", href: "/platform-admin", roles: ["super_admin"], icon: "🛠️" },
];

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const role = user?.role ?? "user";

  const visible = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="sticky top-0 flex flex-col w-56 h-screen bg-gradient-to-b from-slate-900 to-slate-800
                      text-slate-300 shrink-0">
      <div className="px-4 py-5 border-b border-slate-700/60 flex items-center gap-2">
        <span className="h-7 w-7 rounded-lg bg-brand-500 flex items-center justify-center text-white text-xs font-bold">
          A
        </span>
        <span className="text-white font-semibold text-sm tracking-wide">
          ARAP Console
        </span>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {visible.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/dashboard")
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center px-3 py-2 rounded-lg text-sm font-medium
                         transition-colors ${
                           active
                             ? "bg-brand-600 text-white shadow-sm"
                             : "text-slate-300 hover:bg-slate-700/70 hover:text-white"
                         }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 -ml-2 h-5 w-1 rounded-full bg-white/80" />
              )}
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
