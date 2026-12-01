import "server-only";

import { getSession } from "@/lib/auth";
import getUser from "@/server/users/getUser";

export async function getAdminSession() {
    const session = await getSession();

    if (!session) {
        return null;
    }

    const users = await getUser(session.username);

    const user = users.find(
        (user) => user.userId === session.userId
    );

    if (user?.adminStatus !== true) {
        return null;
    }

    return session;
}