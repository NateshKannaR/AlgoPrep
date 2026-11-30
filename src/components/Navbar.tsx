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
  ChevronDown,
  Settings,
  Trophy,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);

  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setMobileOpen(false);
  }

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, loading, logout } = useAuth();

  const navItems = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/plus", label: "Plus", icon: Sparkles },
  ];
  const mobileNavItems = [...navItems, { href: "/progress", label: "Progress", icon: BarChart3 }];

  async function handleLogout() {
    setDropdownOpen(false);
    await logout();
    router.push("/home");
  }

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        {/* Left: Logo + Nav */}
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
              AP
            </div>
            <span className="hidden sm:block font-semibold text-foreground">AlgoPrep</span>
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

        {/* Right: DSA counter + Auth */}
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

          {/* Auth area */}
          {loading ? (
            /* Skeleton while checking auth — prevents "Login" flash */
            <div className="h-8 w-20 animate-pulse rounded-lg bg-accent" />
          ) : user ? (
            /* User dropdown */
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="focusable flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm transition-colors hover:border-brand/30 hover:bg-accent"
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-bold">
                  {userInitials}
                </div>
                <span className="hidden sm:block text-foreground font-medium max-w-[90px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-muted transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {dropdownOpen && (
                <div className="soft-enter absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card shadow-2xl shadow-black/40">
                  {/* User info header */}
                  <div className="px-4 py-3 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/15 border border-brand/30 text-brand text-sm font-bold">
                        {userInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                        <p className="text-xs text-muted truncate">{user.email}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
                      <Trophy size={13} className="text-brand" />
                      <span className="text-xs text-muted">Solved</span>
                      <span className="ml-auto font-mono text-xs font-bold text-brand">
                        {user.solvedCount ?? 0}
                      </span>
                    </div>
                  </div>

                  {/* Menu items */}
                  <div className="p-1.5">
                    <Link
                      href="/progress"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <BarChart3 size={15} />
                      My Progress
                    </Link>
                    <Link
                      href="/progress"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <User size={15} />
                      Profile
                    </Link>
                    <Link
                      href="/progress"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Settings size={15} />
                      Settings
                    </Link>
                  </div>

                  <div className="border-t border-border p-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Not logged in */
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="focusable rounded-lg border border-border bg-transparent px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
              >
                Login
              </Link>
              <Link
                href="/login?tab=signup"
                className="hover-lift focusable rounded-lg border border-brand bg-brand px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile nav */}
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

          {!loading && !user && (
            <div className="mt-2 pt-2 border-t border-border flex gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-lg border border-border text-sm text-muted hover:text-foreground transition-colors"
              >
                Login
              </Link>
              <Link
                href="/login?tab=signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
