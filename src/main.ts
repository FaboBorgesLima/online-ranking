import "./style.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import renderRankingListPage from "./ranking-list-page";
import renderRankingViewPage from "./ranking-view-page";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
    throw new Error("App root not found");
}

const navigate = (url: string) => {
    history.pushState({}, "", url);
    void renderRoute();
};

const renderRoute = async () => {
    const params = new URLSearchParams(window.location.search);
    const rankingId = params.get("rankingId");

    if (rankingId) {
        await renderRankingViewPage(app, rankingId, navigate);
        return;
    }

    await renderRankingListPage(app, navigate);
};

window.addEventListener("popstate", () => {
    void renderRoute();
});

void renderRoute();
