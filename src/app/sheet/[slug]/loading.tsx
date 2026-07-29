import AppLayout from "@/components/AppLayout";

export default function SheetLoading() {
  return (
    <AppLayout>
      <div className="h-4 w-28 rounded bg-accent animate-pulse mb-6" />
      <div className="rounded-xl border border-border bg-card p-6 mb-8">
        <div className="h-8 w-2/3 rounded bg-accent animate-pulse mb-3" />
        <div className="h-4 w-1/2 rounded bg-accent animate-pulse" />
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto] mb-4">
        <div className="h-10 rounded-lg bg-accent animate-pulse" />
        <div className="h-10 rounded-lg bg-accent animate-pulse" />
        <div className="h-10 rounded-lg bg-accent animate-pulse" />
      </div>
      <div className="rounded-xl border border-border overflow-hidden">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-border p-4 last:border-b-0">
            <div className="h-5 w-5 rounded-full bg-accent animate-pulse" />
            <div className="h-4 flex-1 rounded bg-accent animate-pulse" />
            <div className="h-6 w-20 rounded bg-accent animate-pulse" />
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
