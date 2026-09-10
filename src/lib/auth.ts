/**
 * Auth configuration & session helpers.
 */
export interface UserSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  } | null;
}

export async function getSession(): Promise<UserSession> {
  // Demo session adapter interface
  return {
    user: {
      id: "usr_demo",
      name: "Demo Developer",
      email: "demo@example.com",
      role: "admin",
    },
  };
}
