import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col gap-8 py-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Layered Next.js Boilerplate
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl">
          This architecture isolates database operations and backend logic in <code className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded font-mono text-sm">src/server/</code>, while keeping page components and Server Actions focused on handling user interactions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 flex flex-col gap-3">
          <h2 className="font-semibold text-lg">Server Component & Actions</h2>
          <p className="text-sm text-zinc-500">
            View how React Server Components and Server Actions call database helpers in <code className="font-mono">src/server/db</code> directly.
          </p>
          <Link href="/users" className="mt-auto pt-2">
            <Button variant="primary" className="w-full">Explore Users Feature</Button>
          </Link>
        </div>

        <div className="p-6 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 flex flex-col gap-3">
          <h2 className="font-semibold text-lg">Authentication Route</h2>
          <p className="text-sm text-zinc-500">
            Sample login page route under <code className="font-mono">src/app/(auth)/login/page.tsx</code>.
          </p>
          <Link href="/login" className="mt-auto pt-2">
            <Button variant="secondary" className="w-full">Go to Login Page</Button>
          </Link>
        </div>
      </div>

      <div className="p-6 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-100/50 dark:bg-zinc-900/50 flex flex-col gap-3">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-zinc-500">Architecture Mapping</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-2 font-medium">Layer</th>
                <th className="py-2 font-medium">Next.js Location</th>
                <th className="py-2 font-medium">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-zinc-600 dark:text-zinc-400">
              <tr>
                <td className="py-2 font-mono">Routing / Pages</td>
                <td className="py-2 font-mono">src/app/**/page.tsx</td>
                <td className="py-2">Renders pages & UI frames</td>
              </tr>
              <tr>
                <td className="py-2 font-mono">Actions & API</td>
                <td className="py-2 font-mono">actions.ts / route.ts</td>
                <td className="py-2">Parses input & calls server DB</td>
              </tr>
              <tr>
                <td className="py-2 font-mono">Database & Server</td>
                <td className="py-2 font-mono">src/server/db/*</td>
                <td className="py-2">DB connections, queries &amp; schema (&apos;server-only&apos;)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
