import { HomeStage } from "@/components/homeStage";
import { getSession } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin";
import { getTodaysWin } from "@/server/games/getTodaysWin";
import HistoryPage from "./history/page";

// Home and Play are one page: title screen -> curtains -> game.
export default async function Home() {
    const session = await getSession();
    const isAdmin = session ? (await getAdminSession()) !== null : false;
    // players who already won today can't play again (admins can, for testing)
    const solvedToday = session && !isAdmin ? await getTodaysWin(session.userId) : null;

    return (
        <HomeStage
            isLoggedIn={session !== null}
            history={session ? <HistoryPage /> : null}
            solvedToday={solvedToday}
            isAdmin={isAdmin}
        />
    );
}
