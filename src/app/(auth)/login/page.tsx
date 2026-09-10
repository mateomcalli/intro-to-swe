import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto py-12 flex flex-col gap-6">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Welcome Back</h1>
        <p className="text-sm text-zinc-500">Sign in to access your account</p>
      </div>

      <form className="flex flex-col gap-4 p-6 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900">
        <Input label="Email" type="email" placeholder="you@example.com" required />
        <Input label="Password" type="password" placeholder="••••••••" required />
        <Button type="submit" variant="primary" className="mt-2">
          Sign In
        </Button>
      </form>
    </div>
  );
}
