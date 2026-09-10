import { getAllUsers } from "@/server/db/users";
import { UserList } from "@/components/users/user-list";
import { UserForm } from "@/components/users/user-form";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await getAllUsers();

  return (
    <div className="flex flex-col gap-8 py-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          User Management
        </h1>
        <p className="text-sm text-zinc-500">
          React Server Component fetching data via <code className="font-mono">getAllUsers()</code> from <code className="font-mono">src/server/db/users</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Registered Users ({users.length})
          </h2>
          <UserList users={users} />
        </div>

        <div className="lg:col-span-1">
          <UserForm />
        </div>
      </div>
    </div>
  );
}
