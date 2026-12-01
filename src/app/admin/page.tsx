import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin";

export default async function AdminPage() {
    const admin = await getAdminSession();

    if (!admin) {
        redirect("/account");
    }

    return (
        <div className="px-4 py-12">
            <section className="mx-auto max-w-3xl rounded-xl border border-stage-border bg-stage-surface p-8 text-stage-text">
                <h1 className="text-center text-2xl font-semibold">
                    Admin Dashboard
                </h1>

                <p className="mt-3 text-center text-stage-muted">
                    Signed in as {admin.username}
                </p>

                <Link
                    href="/admin/stats"
                    className="text-stage-gold underline"
                >
                    View daily statistics
                </Link>

                <div className="mt-8 border-t border-stage-border pt-6">
                    <Link
                        href="/account"
                        className="text-stage-gold underline"
                    >
                        Back to Account
                    </Link>
                </div>
            </section>
        </div>
    );
}