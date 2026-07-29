import type { Metadata } from "next";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AlgoPrep - Coding Interview Practice",
    template: "%s | AlgoPrep",
  },
  description:
    "Practice data structures, algorithms, coding interview sheets, notes, and progress tracking in one focused learning workspace.",
  openGraph: {
    title: "AlgoPrep - Coding Interview Practice",
    description:
      "Practice DSA sheets, solve problems, track progress, and prepare for coding interviews.",
    type: "website",
    siteName: "AlgoPrep",
  },
  twitter: {
    card: "summary_large_image",
    title: "AlgoPrep - Coding Interview Practice",
    description:
      "Practice DSA sheets, solve problems, track progress, and prepare for coding interviews.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
