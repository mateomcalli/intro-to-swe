import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "Layered Next.js Architecture",
  description: "Clean, decoupled Next.js App Router boilerplate following domain service patterns.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans">
        <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link href="/" className="font-bold text-lg text-blue-600 dark:text-blue-400">
              Next.js Layered App
            </Link>
            <nav className="flex gap-4 text-sm font-medium">
              <Link href="/" className="hover:text-blue-500 transition-colors">
                Home
              </Link>
              <Link href="/users" className="hover:text-blue-500 transition-colors">
                Users (RSC)
              </Link>
              <Link href="/login" className="hover:text-blue-500 transition-colors">
                Login
              </Link>
              <a href="/api/users" className="hover:text-blue-500 transition-colors" target="_blank" rel="noreferrer">
                API Endpoint
              </a>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-4xl w-full mx-auto p-6">{children}</main>
      </body>
    </html>
  );
}
