import Link from "next/link";
import AppLayout from "@/components/AppLayout";

interface DataUnavailableProps {
  title?: string;
}

export default function DataUnavailable({
  title = "Content is temporarily unavailable",
}: DataUnavailableProps) {
  return (
    <AppLayout>
      <div className="max-w-lg mx-auto py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-3">{title}</h1>
        <p className="text-sm text-muted mb-6">
          We could not load this section right now. Please try again in a moment.
        </p>
        <Link
          href="/home"
          className="inline-flex px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </AppLayout>
  );
}
