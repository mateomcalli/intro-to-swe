import "server-only";

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}

export type CreateUserInput = Omit<UserEntity, "id" | "createdAt">;
