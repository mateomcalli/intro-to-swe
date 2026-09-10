"use server";

import { revalidatePath } from "next/cache";
import { createUser } from "@/server/db/users";

export interface CreateUserResult {
  success?: boolean;
  error?: string;
}

export async function createUserAction(
  _prevState: CreateUserResult | null,
  formData: FormData
): Promise<CreateUserResult> {
  const name = formData.get("name")?.toString();
  const email = formData.get("email")?.toString();

  if (!name || !email) {
    return { error: "Name and email are required." };
  }

  try {
    await createUser({ name, email, role: "User" });
    revalidatePath("/users");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create user.";
    return { error: message };
  }
}
