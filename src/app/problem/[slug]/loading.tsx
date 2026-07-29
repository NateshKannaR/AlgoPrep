import AppLayout from "@/components/AppLayout";

export default function ProblemLoading() {
  return (
    <AppLayout>
      <div className="h-4 w-28 rounded bg-accent animate-pulse mb-6" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.92fr)_minmax(420px,1.08fr)]">
        <section>
          <div className="h-8 w-2/3 rounded bg-accent animate-pulse mb-3" />
          <div className="h-4 w-32 rounded bg-accent animate-pulse mb-6" />
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="h-5 w-44 rounded bg-accent animate-pulse" />
            <div className="h-4 rounded bg-accent animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-accent animate-pulse" />
            <div className="h-28 rounded-lg bg-accent animate-pulse" />
          </div>
        </section>
        <section className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="h-14 border-b border-border bg-accent/40" />
          <div className="h-[520px] bg-[#101010] animate-pulse" />
        </section>
      </div>
    </AppLayout>
  );
}
