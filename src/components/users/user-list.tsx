import { UserEntity } from "@/server/db/schema/user";
import { formatDate } from "@/utils/formatters";

interface UserListProps {
  users: UserEntity[];
}

export function UserList({ users }: UserListProps) {
  if (users.length === 0) {
    return <p className="text-sm text-zinc-500">No users found.</p>;
  }

  return (
    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg dark:divide-zinc-800 dark:border-zinc-800 overflow-hidden">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900">
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{user.name}</h3>
            <p className="text-xs text-zinc-500">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
              {user.role}
            </span>
            <span className="text-xs text-zinc-400">
              Added {formatDate(user.createdAt)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
