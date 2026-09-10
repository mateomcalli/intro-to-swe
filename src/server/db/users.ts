import "server-only";
import { db } from "@/server/db/client";
import { UserEntity, CreateUserInput } from "@/server/db/schema/user";

const usersTable: UserEntity[] = [
  {
    id: "usr_1",
    name: "Alice Johnson",
    email: "alice@example.com",
    role: "Admin",
    createdAt: new Date("2026-01-15T08:00:00Z"),
  },
  {
    id: "usr_2",
    name: "Bob Smith",
    email: "bob@example.com",
    role: "User",
    createdAt: new Date("2026-02-20T10:30:00Z"),
  },
];

export async function getAllUsers(): Promise<UserEntity[]> {
  if (!db.isConnected()) throw new Error("Database not connected");
  return [...usersTable];
}

export async function getUserById(id: string): Promise<UserEntity | null> {
  const user = usersTable.find((u) => u.id === id);
  return user ? { ...user } : null;
}

export async function createUser(input: CreateUserInput): Promise<UserEntity> {
  if (!input.email || !input.email.includes("@")) {
    throw new Error("Invalid email address");
  }
  if (!input.name || input.name.trim().length === 0) {
    throw new Error("Name cannot be empty");
  }

  const newUser: UserEntity = {
    id: `usr_${Date.now()}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role || "User",
    createdAt: new Date(),
  };
  usersTable.push(newUser);
  return newUser;
}
