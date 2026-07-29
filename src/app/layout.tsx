import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://algo-prep-4d66ziqtp-nateshkannars-projects.vercel.app"),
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
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark`}>
      <body className="min-h-screen antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
