import Link from "next/link";
import AppLayout from "@/components/AppLayout";
import { BarChart3, Calendar, ClipboardList, Video } from "lucide-react";

const pages: Record<string, { title: string; description: string; icon: React.ElementType }> = {
  progress: {
    title: "Progress",
    description: "Track your DSA problem-solving progress across all sheets.",
    icon: BarChart3,
  },
  calendar: {
    title: "Calendar + Roadmap",
    description: "Plan your study schedule with our interactive calendar and roadmap.",
    icon: Calendar,
  },
  planner: {
    title: "Daily Planner",
    description: "Set daily goals and stay consistent with your DSA preparation.",
    icon: ClipboardList,
  },
  sessions: {
    title: "Sessions",
    description: "Join live doubt-solving sessions with mentors and peers.",
    icon: Video,
  },
};

export default async function FeaturePage({
  params,
}: {
  params: Promise<{ feature: string }>;
}) {
  const { feature } = await params;
  const page = pages[feature];

  if (!page) {
    return (
      <AppLayout>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Link href="/home" className="text-brand hover:underline mt-4 inline-block">
          Go Home
        </Link>
      </AppLayout>
    );
  }

  const Icon = page.icon;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand mb-6">
          <Icon size={32} />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">{page.title}</h1>
        <p className="text-muted mb-8">{page.description}</p>
        <Link
          href="/login"
          className="inline-flex px-6 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
        >
          Login to Access
        </Link>
      </div>
    </AppLayout>
  );
}
