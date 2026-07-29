import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background bg-[radial-gradient(circle_at_top_right,rgba(234,118,63,0.08),transparent_28%),radial-gradient(circle_at_18%_18%,rgba(34,211,238,0.06),transparent_24%)]">
      <Navbar />
      <Sidebar />
      <main className="lg:pl-56 pt-14">
        <div className="mx-auto w-full max-w-[1500px] px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
