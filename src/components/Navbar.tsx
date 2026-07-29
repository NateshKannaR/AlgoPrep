"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Sparkles,
  Code2,
  Menu,
  X,
  LogOut,
  User,
  BarChart3,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "./AuthProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/plus", label: "Plus", icon: Sparkles },
  ];
  const mobileNavItems = [...navItems, { href: "/progress", label: "Progress", icon: BarChart3 }];

  async function handleLogout() {
    await logout();
    router.push("/home");
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="focusable lg:hidden rounded-lg border border-transparent p-2 transition-colors hover:bg-accent"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link href="/home" className="focusable flex items-center gap-2 rounded-lg border border-transparent">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white shadow-lg shadow-brand/15">
              TUF
            </div>
            <span className="hidden sm:block font-semibold text-foreground">
              takeUforward
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`focusable flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? "border-brand/20 bg-brand/10 text-brand"
                      : "border-transparent text-muted hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/progress"
            className="focusable hidden items-center gap-1.5 rounded-lg border border-transparent bg-accent px-2.5 py-1 text-sm transition-colors hover:border-brand/30 sm:flex"
          >
            <Code2 size={14} className="text-brand" />
            <span className="text-muted">dsa</span>
            <span className="font-mono text-xs text-brand">
              {String(user?.solvedCount ?? 0).padStart(2, "0")}/0
            </span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:flex items-center gap-1.5 text-sm text-muted">
                <User size={14} />
                {user.name.split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="focusable rounded-lg border border-transparent p-2 text-muted transition-colors hover:bg-accent hover:text-foreground"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hover-lift focusable rounded-lg border border-brand bg-brand px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
            >
              Login
            </Link>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="soft-enter border-t border-border bg-background/95 px-3 py-3 shadow-2xl shadow-black/30 backdrop-blur lg:hidden">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`focusable mb-1 flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  active
                    ? "border-brand/20 bg-brand/10 text-brand"
                    : "border-transparent text-muted hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
