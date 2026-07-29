import Link from "next/link";
import AppLayout from "@/components/AppLayout";
import { Sparkles, Check, Star } from "lucide-react";

const features = [
  "Structured DSA course from basics to advanced",
  "450+ curated problems with video solutions",
  "Company-wise interview preparation",
  "Live doubt sessions with mentors",
  "Progress tracking & analytics",
  "Certificate of completion",
];

export default function PlusPage() {
  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto text-center py-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand text-sm font-medium mb-6">
          <Sparkles size={16} />
          takeUforward Plus
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
          Master DSA with Structured Learning
        </h1>
        <p className="text-muted text-lg mb-8 max-w-xl mx-auto">
          Get access to premium courses, video solutions, live sessions, and
          personalized roadmap to crack your dream company.
        </p>

        <div className="grid sm:grid-cols-2 gap-3 text-left mb-10">
          {features.map((feature) => (
            <div key={feature} className="flex items-start gap-3 p-3 rounded-lg border border-border">
              <Check size={18} className="text-brand shrink-0 mt-0.5" />
              <span className="text-sm text-foreground">{feature}</span>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-xl border border-brand/30 bg-brand/5 mb-8">
          <div className="flex items-center justify-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={16} className="text-brand fill-brand" />
            ))}
          </div>
          <p className="text-sm text-muted">
            Trusted by 2M+ students worldwide
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-brand hover:bg-brand-hover text-white font-medium transition-colors"
        >
          <Sparkles size={18} />
          Get Started with Plus
        </Link>
      </div>
    </AppLayout>
  );
}
