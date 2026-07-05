import { renderItemModal } from "./ranking-modal-helper";
import { RankingItem } from "./ranking-item";
import { RankingRepository } from "./ranking-repository";

type DrawMode = "uniform" | "weighted";

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function getMedalIcon(index: number): string {
    if (index === 0) {
        return "bi-trophy-fill text-amber-400";
    }
    if (index === 1) {
        return "bi-award-fill text-slate-400";
    }
    if (index === 2) {
        return "bi-gem text-orange-500";
    }
    return "bi-dot text-violet-300";
}

export default async function renderRankingViewPage(
    app: HTMLDivElement,
    rankingId: string,
    navigate: (url: string) => void,
) {
    const repository = new RankingRepository();
    const modalRoot = document.querySelector<HTMLDivElement>("#modal-root");
    if (!modalRoot) {
        throw new Error("Modal root not found");
    }

    const ranking = await repository.getRankingById(rankingId);
    let modalItemId: string | null = null;
    let editingItemId: string | null = null;
    let drawResult: {
        mode: DrawMode;
        winnerName: string;
    } | null = null;

    const render = () => {
        const currentRanking = ranking;
        const orderedItems = currentRanking?.getOrderedItems() ?? [];
        const modalItem = currentRanking?.getItemById(modalItemId ?? "");
        const editingItem = currentRanking?.getItemById(editingItemId ?? "");

        const inputClass =
            "w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm text-violet-950 placeholder:text-violet-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-100 dark:placeholder:text-violet-500";
        const btnGhostClass =
            "inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60";
        const btnPrimaryClass =
            "inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800";

        app.innerHTML = !currentRanking
            ? `
                <div class="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 px-4 py-8 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900 sm:px-6 lg:px-8">
                    <div class="mx-auto w-full max-w-3xl rounded-2xl border border-violet-200 bg-white p-6 text-center shadow-sm dark:border-violet-900/60 dark:bg-slate-900/75">
                        <h1 class="text-2xl font-bold text-violet-900 dark:text-violet-100">Ranking nao encontrado</h1>
                        <p class="mt-2 text-sm text-violet-700 dark:text-violet-300">O ranking solicitado nao existe ou foi removido.</p>
                        <button type="button" id="back-to-list" class="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800">
                            <i class="bi bi-arrow-left"></i>
                            Voltar
                        </button>
                    </div>
                </div>
            `
            : `
                <div class="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 px-4 py-8 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900 sm:px-6 lg:px-8">
                    <div class="mx-auto w-full max-w-6xl space-y-4">
                        <header class="rounded-2xl border border-violet-200 bg-white/90 p-5 shadow-sm dark:border-violet-900/60 dark:bg-slate-900/75">
                            <button type="button" id="back-to-list" class="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                <i class="bi bi-arrow-left"></i>
                                Voltar
                            </button>
                            <p class="mt-3 text-xs uppercase tracking-wider text-violet-600 dark:text-violet-300">Exibicao do ranking</p>
                            <h1 class="text-2xl font-bold text-violet-900 dark:text-violet-100 sm:text-3xl">${escapeHtml(currentRanking.name)}</h1>
                        </header>

                        <section class="rounded-2xl bg-gradient-to-r from-violet-700 to-purple-700 p-4 text-white shadow-sm">
                            <div class="flex flex-wrap items-center justify-between gap-3">
                                <p class="text-sm text-violet-100">Realize sorteios com base nos participantes deste ranking.</p>
                                <div class="flex flex-wrap gap-2">
                                    <button type="button" data-draw-mode="uniform" class="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25">
                                        <i class="bi bi-shuffle"></i>
                                        Sorteio randomico
                                    </button>
                                    <button type="button" data-draw-mode="weighted" class="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-violet-800 transition hover:bg-violet-50">
                                        <i class="bi bi-graph-up-arrow"></i>
                                        Sorteio ponderado
                                    </button>
                                </div>
                            </div>
                            ${
                                drawResult
                                    ? `<div class="mt-3 rounded-xl border border-violet-200/40 bg-violet-50/10 p-3 text-sm"><strong>${drawResult.mode === "weighted" ? "Ponderado" : "Randomico"}:</strong> vencedor ${escapeHtml(drawResult.winnerName)}</div>`
                                    : ""
                            }
                        </section>

                        <section class="rounded-2xl border border-violet-200 bg-white p-4 shadow-sm dark:border-violet-900/60 dark:bg-slate-900/75">
                            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">CRUD de itens</h2>
                            <form id="item-form" class="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                                <input
                                    name="name"
                                    required
                                    maxlength="80"
                                    class="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm text-violet-950 placeholder:text-violet-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-100 dark:placeholder:text-violet-500"
                                    placeholder="Nome do item"
                                    value="${escapeHtml(editingItem?.name ?? "")}"
                                />
                                <input
                                    name="points"
                                    type="number"
                                    step="1"
                                    required
                                    class="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm text-violet-950 placeholder:text-violet-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-100 dark:placeholder:text-violet-500"
                                    placeholder="Pontos"
                                    value="${editingItem ? String(editingItem.points) : "0"}"
                                />
                                <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800">
                                    <i class="bi bi-floppy"></i>${editingItem ? "Atualizar" : "Adicionar"}
                                </button>
                            </form>
                            ${
                                editingItem
                                    ? `<button type="button" id="cancel-edit-item" class="mt-2 inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60"><i class="bi bi-x-circle"></i>Cancelar edicao</button>`
                                    : ""
                            }
                        </section>

                        <section class="grid grid-cols-1 gap-3 xl:grid-cols-2">
                            ${
                                orderedItems.length === 0
                                    ? `<div class="rounded-xl border border-dashed border-violet-300 bg-white p-8 text-center text-sm text-violet-700 dark:border-violet-800 dark:bg-slate-900/75 dark:text-violet-300 xl:col-span-2">Sem itens nesse ranking.</div>`
                                    : orderedItems
                                          .map((item, index) => {
                                              const isTop = index === 0;
                                              return `
                                                <article class="rounded-2xl border ${
                                                    isTop
                                                        ? "border-violet-300 bg-gradient-to-br from-violet-100 to-purple-100 p-6 shadow-md dark:border-violet-700 dark:from-violet-950/60 dark:to-purple-950/60 xl:col-span-2"
                                                        : "border-violet-200 bg-white p-4 dark:border-violet-900/60 dark:bg-slate-900/75"
                                                }">
                                                    <div class="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p class="inline-flex items-center gap-1 rounded-full ${
                                                                isTop
                                                                    ? "bg-violet-200 text-violet-800 dark:bg-violet-800/50 dark:text-violet-100"
                                                                    : "bg-violet-100 text-violet-700 dark:bg-violet-900/70 dark:text-violet-200"
                                                            } px-2 py-1 text-xs font-semibold">
                                                                <i class="bi ${getMedalIcon(index)}"></i>#${index + 1}
                                                            </p>
                                                            <h2 class="mt-2 font-bold ${isTop ? "text-3xl text-violet-950 dark:text-violet-50" : "text-lg text-violet-950 dark:text-violet-100"}">${escapeHtml(item.name)}</h2>
                                                            <p class="mt-1 text-sm text-violet-700 dark:text-violet-300">${item.points} pontos</p>
                                                        </div>
                                                        <button type="button" data-open-modal-item="${item.id}" class="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                                            <i class="bi bi-info-circle"></i>
                                                            Detalhes
                                                        </button>
                                                        <button type="button" data-edit-item="${item.id}" class="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                                            <i class="bi bi-pencil"></i>
                                                            Editar
                                                        </button>
                                                        <button type="button" data-delete-item="${item.id}" class="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50">
                                                            <i class="bi bi-trash"></i>
                                                            Excluir
                                                        </button>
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

        modalRoot.innerHTML = modalItem
            ? renderItemModal(
                  modalItem,
                  inputClass,
                  btnGhostClass,
                  btnPrimaryClass,
              )
            : "";

        const backButton =
            app.querySelector<HTMLButtonElement>("#back-to-list");
        backButton?.addEventListener("click", () => {
            modalRoot.innerHTML = "";
            navigate("/");
        });

        const drawButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-draw-mode]");
        drawButtons.forEach((button) => {
            button.addEventListener("click", () => {
                if (!currentRanking) {
                    return;
                }
                const mode = button.dataset.drawMode as DrawMode;
                const winner =
                    mode === "weighted"
                        ? currentRanking.pickWeightedByPoints()
                        : currentRanking.pickRandomItem();
                if (!winner) {
                    drawResult = null;
                    render();
                    return;
                }
                drawResult = {
                    mode,
                    winnerName: winner.name,
                };
                render();
            });
        });

        const openModalButtons = app.querySelectorAll<HTMLButtonElement>(
            "[data-open-modal-item]",
        );
        openModalButtons.forEach((button) => {
            button.addEventListener("click", () => {
                modalItemId = button.dataset.openModalItem ?? null;
                render();
            });
        });

        const itemForm = app.querySelector<HTMLFormElement>("#item-form");
        itemForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!currentRanking) {
                return;
            }
            const formData = new FormData(itemForm);
            const name = String(formData.get("name") ?? "").trim();
            const points = Number(formData.get("points") ?? 0);
            if (!name || Number.isNaN(points)) {
                return;
            }

            if (editingItemId) {
                const item = currentRanking.getItemById(editingItemId);
                if (!item) {
                    return;
                }
                item.name = name;
                item.points = points;
                currentRanking.updateItem(item);
            } else {
                currentRanking.addItem(RankingItem.create(name, "", points));
            }

            editingItemId = null;
            drawResult = null;
            await repository.saveRanking(currentRanking);
            render();
        });

        const editButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-edit-item]");
        editButtons.forEach((button) => {
            button.addEventListener("click", () => {
                editingItemId = button.dataset.editItem ?? null;
                render();
            });
        });

        const deleteButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-delete-item]");
        deleteButtons.forEach((button) => {
            button.addEventListener("click", async () => {
                if (!currentRanking) {
                    return;
                }
                const itemId = button.dataset.deleteItem;
                if (!itemId) {
                    return;
                }
                currentRanking.deleteItem(itemId);
                if (editingItemId === itemId) {
                    editingItemId = null;
                }
                if (modalItemId === itemId) {
                    modalItemId = null;
                }
                drawResult = null;
                await repository.saveRanking(currentRanking);
                render();
            });
        });

        const cancelEditButton =
            app.querySelector<HTMLButtonElement>("#cancel-edit-item");
        cancelEditButton?.addEventListener("click", () => {
            editingItemId = null;
            render();
        });

        const closeModalButtons =
            modalRoot.querySelectorAll<HTMLButtonElement>("[data-close-modal]");
        closeModalButtons.forEach((button) => {
            button.addEventListener("click", () => {
                modalItemId = null;
                render();
            });
        });

        const backdrop =
            modalRoot.querySelector<HTMLDivElement>("#contact-modal");
        backdrop?.addEventListener("click", (event) => {
            if (event.target === backdrop) {
                modalItemId = null;
                render();
            }
        });

        const modalForm =
            modalRoot.querySelector<HTMLFormElement>("#contact-form");
        modalForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!currentRanking || !modalItemId) {
                return;
            }
            const item = currentRanking.getItemById(modalItemId);
            if (!item) {
                return;
            }
            const formData = new FormData(modalForm);
            item.description = String(formData.get("description") ?? "").trim();
            currentRanking.updateItem(item);
            await repository.saveRanking(currentRanking);
            render();
        });
    };

    render();
}
