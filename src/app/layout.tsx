import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/navigation";
import { StageProvider } from "@/components/stageProvider";
import { getSession } from "@/lib/auth";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pilot",
  description: "Daily TV Show Guessing Game",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const isLoggedIn = session !== null;
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <StageProvider>
          <div className="flex min-h-screen flex-col">
            <Navigation isLoggedIn={isLoggedIn} />
            <main className="flex-1">{children}</main>
          </div>
        </StageProvider>
      </body>
    </html>

    
  );
}
