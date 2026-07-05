import { Ranking } from "./ranking";
import { RankingRepository } from "./ranking-repository";

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export default async function renderRankingListPage(
    app: HTMLDivElement,
    navigate: (url: string) => void,
) {
    const repository = new RankingRepository();
    let rankings = await repository.getRankings();
    let editingRankingId: string | null = null;

    const refreshRankings = async () => {
        rankings = await repository.getRankings();
    };

    const render = () => {
        const editingRanking = rankings.find(
            (ranking) => ranking.id === editingRankingId,
        );

        app.innerHTML = `
            <div class="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 px-4 py-8 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900 sm:px-6 lg:px-8">
                <div class="mx-auto w-full max-w-5xl">
                    <header class="mb-6 rounded-2xl border border-violet-200 bg-white/90 p-5 shadow-sm dark:border-violet-900/60 dark:bg-slate-900/75">
                        <h1 class="text-2xl font-bold tracking-tight text-violet-900 dark:text-violet-100 sm:text-3xl">
                            Rankings
                        </h1>
                        <p class="mt-1 text-sm text-violet-700 dark:text-violet-300 sm:text-base">
                            Escolha um ranking para abrir a exibicao dedicada ou gerencie os itens direto nesta lista.
                        </p>
                    </header>

                    <section class="space-y-3 rounded-2xl border border-violet-200 bg-white p-4 shadow-sm dark:border-violet-900/60 dark:bg-slate-900/75">
                        <form id="ranking-form" class="grid gap-2 sm:grid-cols-[1fr_auto]">
                            <input
                                name="name"
                                required
                                maxlength="80"
                                class="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm text-violet-900 placeholder:text-violet-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-200 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-100"
                                placeholder="${editingRanking ? "Editar nome do ranking" : "Novo ranking"}"
                                value="${escapeHtml(editingRanking?.name ?? "")}"
                            />
                            <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800">
                                <i class="bi bi-floppy"></i>
                                ${editingRanking ? "Salvar ranking" : "Criar ranking"}
                            </button>
                        </form>
                        ${
                            editingRanking
                                ? `<button type="button" id="cancel-ranking-edit" class="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60"><i class="bi bi-x-circle"></i>Cancelar edicao</button>`
                                : ""
                        }

                        <h2 class="text-sm font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                            Lista de rankings
                        </h2>

                        ${
                            rankings.length === 0
                                ? `<div class="rounded-xl border border-dashed border-violet-300 p-8 text-center text-sm text-violet-700 dark:border-violet-800 dark:text-violet-300">Nenhum ranking encontrado.</div>`
                                : rankings
                                      .map((ranking) => {
                                          return `
                                            <article class="rounded-xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-800 dark:bg-violet-900/20">
                                                <div class="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <strong class="block text-base text-violet-900 dark:text-violet-100">${escapeHtml(ranking.name)}</strong>
                                                    </div>
                                                    <div class="flex flex-wrap gap-2">
                                                        <button type="button" data-open-ranking="${ranking.id}" class="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                                            <i class="bi bi-box-arrow-up-right"></i>Abrir
                                                        </button>
                                                        <button type="button" data-edit-ranking="${ranking.id}" class="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-800">
                                                            <i class="bi bi-pencil"></i>Editar
                                                        </button>
                                                        <button type="button" data-delete-ranking="${ranking.id}" class="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700">
                                                            <i class="bi bi-trash"></i>Excluir
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        `;
                                      })
                                      .join("")
                        }
                    </section>
                </div>
            </div>
        `;

        const openButtons = app.querySelectorAll<HTMLButtonElement>(
            "[data-open-ranking]",
        );
        openButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const rankingId = button.dataset.openRanking;
                if (!rankingId) {
                    return;
                }
                navigate(`/?rankingId=${rankingId}`);
            });
        });

        const rankingForm = app.querySelector<HTMLFormElement>("#ranking-form");
        rankingForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            const formData = new FormData(rankingForm);
            const name = String(formData.get("name") ?? "").trim();
            if (!name) {
                return;
            }

            if (editingRankingId) {
                const ranking = rankings.find(
                    (item) => item.id === editingRankingId,
                );
                if (!ranking) {
                    return;
                }
                ranking.updateName(name);
                await repository.saveRanking(ranking);
            } else {
                await repository.saveRanking(Ranking.create(name));
            }

            editingRankingId = null;
            await refreshRankings();
            render();
        });

        const editButtons = app.querySelectorAll<HTMLButtonElement>(
            "[data-edit-ranking]",
        );
        editButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const rankingId = button.dataset.editRanking;
                if (!rankingId) {
                    return;
                }
                editingRankingId = rankingId;
                render();
            });
        });

        const deleteButtons = app.querySelectorAll<HTMLButtonElement>(
            "[data-delete-ranking]",
        );
        deleteButtons.forEach((button) => {
            button.addEventListener("click", async () => {
                const rankingId = button.dataset.deleteRanking;
                if (!rankingId) {
                    return;
                }
                const ranking = rankings.find((item) => item.id === rankingId);
                if (!ranking) {
                    return;
                }
                const accepted = window.confirm(
                    `Excluir o ranking "${ranking.name}"?`,
                );
                if (!accepted) {
                    return;
                }
                await repository.deleteRanking(rankingId);
                if (editingRankingId === rankingId) {
                    editingRankingId = null;
                }
                await refreshRankings();
                render();
            });
        });

        const cancelButton = app.querySelector<HTMLButtonElement>(
            "#cancel-ranking-edit",
        );
        cancelButton?.addEventListener("click", () => {
            editingRankingId = null;
            render();
        });
    };

    render();
}
