"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Calendar,
  ClipboardList,
  Video,
  LogIn,
} from "lucide-react";

const sidebarItems = [
  { icon: BarChart3, label: "Progress", href: "/progress" },
  { icon: Calendar, label: "Calendar + Roadmap", href: "/calendar" },
  { icon: ClipboardList, label: "Daily Planner", href: "/planner" },
  { icon: Video, label: "Sessions", href: "/sessions" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-56 flex-col border-r border-border bg-sidebar fixed left-0 top-14 bottom-0 z-40">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white font-bold text-xs">
            TUF
          </div>
          <span className="text-sm font-medium">takeUforward</span>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          You&apos;re just a step away —{" "}
          <Link href="/login" className="text-brand hover:underline">
            Login or Sign Up
          </Link>{" "}
          here
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-brand/10 text-brand"
                  : "text-muted hover:text-foreground hover:bg-accent"
              }`}
            >
              <Icon size={18} className="shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <Link
          href="/login"
          className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg border border-border text-sm hover:border-brand/30 hover:bg-accent transition-colors"
        >
          <LogIn size={16} />
          Sign In
        </Link>
      </div>
    </aside>
  );
}
