import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-16 px-8 gap-8 font-sans">
      <main className="flex flex-col items-center gap-6 text-center max-w-2xl">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={180}
          height={37}
          priority
        />
        <h1 className="text-3xl font-bold tracking-tight">
          To get started, edit <code className="bg-black/[.05] dark:bg-white/[.06] px-1.5 py-0.5 rounded font-mono text-sm">src/app/page.tsx</code>
        </h1>
      </main>
    </div>
  );
}
