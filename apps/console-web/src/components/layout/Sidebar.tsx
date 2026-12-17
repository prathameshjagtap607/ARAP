"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@arap/shared-types";
import {
  DashboardIcon,
  AssessmentsIcon,
  CandidatesIcon,
  ReportsIcon,
  AdminIcon,
  PlatformAdminIcon,
} from "@/components/icons/Icon";

interface NavItem {
  label: string;
  href: string;
  roles: Role[];
  Icon: (props: { className?: string }) => JSX.Element;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", roles: ["admin", "user", "super_admin"], Icon: DashboardIcon },
  { label: "Job Assessments", href: "/assessments", roles: ["admin", "user", "super_admin"], Icon: AssessmentsIcon },
  { label: "Candidates", href: "/candidates", roles: ["admin", "user", "super_admin"], Icon: CandidatesIcon },
  { label: "Reports", href: "/reports", roles: ["admin", "user", "super_admin"], Icon: ReportsIcon },
  { label: "Admin", href: "/admin", roles: ["admin"], Icon: AdminIcon },
  { label: "Platform Admin", href: "/platform-admin", roles: ["super_admin"], Icon: PlatformAdminIcon },
];

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const role = user?.role ?? "user";

  const visible = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="sticky top-0 flex flex-col w-56 h-screen bg-slate-900
                      text-slate-300 shrink-0">
      <div className="px-4 py-5 border-b border-slate-700/60 flex flex-col items-center gap-2">
        <Image src="/logo.png" alt="Fidelitus HR Labs" width={1130} height={425} className="h-10 w-auto object-contain" />
        <span className="text-white font-bold text-lg tracking-wide">
          DISC Console
        </span>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {visible.map((item) => {
          let active: boolean;
          if (item.href === "/") {
            active = pathname === "/" || pathname.startsWith("/dashboard/hr");
          } else if (item.href === "/reports") {
            active = pathname.startsWith("/reports") || pathname.startsWith("/dashboard/reports");
          } else {
            active = pathname.startsWith(item.href);
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center px-3 py-2 rounded-lg text-sm font-medium
                         transition-all duration-200 ${
                           active
                             ? "bg-brand-600 text-white shadow-sm"
                             : "text-slate-300 hover:bg-slate-700/70 hover:text-white hover:translate-x-0.5"
                         }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 -ml-2 h-5 w-1 rounded-full bg-white/80" />
              )}
              <item.Icon className={`mr-2.5 h-[18px] w-[18px] shrink-0 ${active ? "text-brand-200" : ""}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      {user && (
        <div className="px-4 py-3 border-t border-slate-700/60 flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-bold uppercase">
            {role.slice(0, 2)}
          </span>
          <span className="text-xs font-medium text-slate-300 capitalize truncate">
            {role.replace('_', ' ')}
          </span>
        </div>
      )}
    </aside>
  );
}
