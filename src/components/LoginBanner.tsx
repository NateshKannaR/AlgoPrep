import Link from "next/link";
import { LogIn } from "lucide-react";

export default function LoginBanner() {
  return (
    <div className="lg:hidden mb-6 p-4 rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white font-bold text-sm shrink-0">
          TUF
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted">
            You&apos;re just a step away —{" "}
            <Link href="/login" className="text-brand hover:underline font-medium">
              Login or Sign Up
            </Link>{" "}
            here
          </p>
        </div>
        <Link
          href="/login"
          className="shrink-0 p-2 rounded-lg border border-border hover:border-brand/30 transition-colors"
        >
          <LogIn size={18} className="text-brand" />
        </Link>
      </div>
    </div>
  );
}
