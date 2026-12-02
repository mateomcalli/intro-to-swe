import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin";
import HistoryPage from "../history/page";

export default async function AccountPage() {
    const session = await getSession();
    const username = session?.username ?? null;
    const isLoggedIn = session !== null;
    const admin = await getAdminSession();

    return (
        // no side padding here: the stats box below brings its own px-4, so on phones both boxes end up the same width
        <div className="py-12">
            <div className="px-4">
            <section className="mx-auto w-full max-w-2xl rounded-xl border border-stage-border bg-stage-surface p-6 text-center text-stage-text shadow-lg">
                <h1 className="text-2xl font-semibold">
                    Account
                </h1>

                {isLoggedIn ? (
                    <div className="mt-6">
                        <p className="text-sm uppercase tracking-widest text-stage-muted">
                            Playing as
                        </p>

                        <p className="mt-2 break-words text-xl font-semibold">
                            {username}
                        </p>
                    </div>
                ) : (
                    <p className="mt-6 text-stage-muted">
                        Log in to view your account and saved game history.
                    </p>
                )}

                <div className="mt-8 flex flex-col gap-3 border-t border-stage-border pt-6">
                    <Link
                        href="/"
                        className="rounded-full bg-stage-gold px-6 py-3 font-semibold text-stage-surface hover:opacity-90"
                    >
                        Play Today’s Puzzle
                    </Link>

                    {!isLoggedIn && (
                        <Link
                            href="/login"
                            className="rounded-full border border-stage-text px-6 py-3 font-semibold hover:bg-stage-surface-hi"
                        >
                            Log In / Sign Up
                        </Link>
                    )}

                    {admin && (
                        <Link
                            href="/admin"
                            className="rounded-full border border-stage-gold px-6 py-3 font-semibold text-stage-gold hover:bg-stage-surface-hi"
                        >
                            Admin Dashboard
                        </Link>
                    )}
                </div>
            </section>
            </div>

            {/* statistics + game history live here instead of a separate History tab */}
            {isLoggedIn && <HistoryPage />}
        </div>
    );
}