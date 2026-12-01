import { HomeStage } from "@/components/homeStage";
import { getSession } from "@/lib/auth";
import HistoryPage from "./history/page";

// Home and Play are one page: title screen -> curtains -> game.
export default async function Home() {
    const session = await getSession();

    return (
        <HomeStage
            isLoggedIn={session !== null}
            history={session ? <HistoryPage /> : null}
        />
    );
}


