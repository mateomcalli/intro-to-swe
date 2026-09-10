"use client";

import { useActionState } from "react";
import { createUserAction, CreateUserResult } from "@/app/users/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function UserForm() {
  const [state, formAction, isPending] = useActionState<CreateUserResult | null, FormData>(
    createUserAction,
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4 p-6 border border-zinc-200 rounded-xl bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Add New User</h2>
      
      {state?.error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/50 dark:text-green-300">
          User created successfully!
        </div>
      )}

      <Input label="Full Name" name="name" placeholder="Jane Doe" required />
      <Input label="Email Address" name="email" type="email" placeholder="jane@example.com" required />
      
      <Button type="submit" disabled={isPending} className="mt-2">
        {isPending ? "Adding..." : "Add User"}
      </Button>
    </form>
  );
}
