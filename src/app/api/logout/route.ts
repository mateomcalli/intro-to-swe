import { NextResponse } from "next/server"
import { deleteSession } from "@/lib/auth"

const POST = async () => {
    await deleteSession();
    return NextResponse.json({ message: "Logged out successfully" });
};
export { POST };