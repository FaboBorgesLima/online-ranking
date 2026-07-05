import { RankingItem } from "./ranking-item";
import { RankingRepository } from "./ranking-repository";
import { Ranking } from "./ranking";
import { renderItemModal } from "./ranking-modal-helper";

type ViewMode = "manage" | "ranking";
type DrawMode = "uniform" | "weighted";

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function formatDate(date: Date): string {
    return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(date);
}

function getMedalIcon(index: number): string {
    if (index === 0) {
        return "bi-trophy-fill text-amber-500";
    }
    if (index === 1) {
        return "bi-award-fill text-slate-500";
    }
    if (index === 2) {
        return "bi-gem text-orange-600";
    }
    return "bi-dot text-slate-400";
}

export default async function main(app: HTMLDivElement) {
    const repository = new RankingRepository();
    const modalRoot = document.querySelector<HTMLDivElement>("#modal-root");

    if (!modalRoot) {
        throw new Error("Modal root not found");
    }

    let rankings = await repository.getRankings();
    let selectedRankingId: string | null = rankings[0]?.id ?? null;
    let editingItemId: string | null = null;
    let modalItemId: string | null = null;
    let viewMode: ViewMode = "manage";
    let drawResult: {
        mode: DrawMode;
        winnerId: string;
        winnerName: string;
    } | null = null;

    const getSelectedRanking = (): Ranking | undefined => {
        if (!selectedRankingId) {
            return undefined;
        }
        return rankings.find((ranking) => ranking.id === selectedRankingId);
    };

    const persistAndRefresh = async () => {
        rankings = await repository.getRankings();
        if (!rankings.find((ranking) => ranking.id === selectedRankingId)) {
            selectedRankingId = rankings[0]?.id ?? null;
            editingItemId = null;
            modalItemId = null;
            drawResult = null;
        }
        render();
    };

    const attachEvents = () => {
        const createRankingForm = app.querySelector<HTMLFormElement>(
            "#create-ranking-form",
        );
        createRankingForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            const formData = new FormData(createRankingForm);
            const name = String(formData.get("name") ?? "").trim();
            if (!name) {
                return;
            }
            const ranking = Ranking.create(name);
            await repository.saveRanking(ranking);
            selectedRankingId = ranking.id;
            createRankingForm.reset();
            await persistAndRefresh();
        });

        const selectButtons = app.querySelectorAll<HTMLButtonElement>(
            "[data-select-ranking]",
        );
        selectButtons.forEach((button) => {
            button.addEventListener("click", () => {
                selectedRankingId = button.dataset.selectRanking ?? null;
                editingItemId = null;
                modalItemId = null;
                drawResult = null;
                render();
            });
        });

        const viewButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-view-mode]");
        viewButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const nextMode = button.dataset.viewMode;
                if (nextMode === "manage" || nextMode === "ranking") {
                    viewMode = nextMode;
                    modalItemId = null;
                    render();
                }
            });
        });

        const deleteRankingButton =
            app.querySelector<HTMLButtonElement>("#delete-ranking");
        deleteRankingButton?.addEventListener("click", async () => {
            const ranking = getSelectedRanking();
            if (!ranking) {
                return;
            }
            const accepted = window.confirm(
                `Excluir o ranking "${ranking.name}"? Esta ação não pode ser desfeita.`,
            );
            if (!accepted) {
                return;
            }
            await repository.deleteRanking(ranking.id);
            await persistAndRefresh();
        });

        const updateRankingForm = app.querySelector<HTMLFormElement>(
            "#update-ranking-form",
        );
        updateRankingForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            const ranking = getSelectedRanking();
            if (!ranking) {
                return;
            }
            const formData = new FormData(updateRankingForm);
            const name = String(formData.get("name") ?? "").trim();
            if (!name) {
                return;
            }
            ranking.updateName(name);
            await repository.saveRanking(ranking);
            await persistAndRefresh();
        });

        const itemForm = app.querySelector<HTMLFormElement>("#item-form");
        itemForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            const ranking = getSelectedRanking();
            if (!ranking) {
                return;
            }
            const formData = new FormData(itemForm);
            const name = String(formData.get("name") ?? "").trim();
            const description = String(
                formData.get("description") ?? "",
            ).trim();
            const points = Number(formData.get("points") ?? 0);
            if (!name || Number.isNaN(points)) {
                return;
            }

            if (editingItemId) {
                const item = ranking.getItemById(editingItemId);
                if (!item) {
                    return;
                }
                item.name = name;
                item.points = points;
                ranking.updateItem(item);
            } else {
                const item = RankingItem.create(name, description, points);
                ranking.addItem(item);
            }

            editingItemId = null;
            itemForm.reset();
            await repository.saveRanking(ranking);
            await persistAndRefresh();
        });

        const cancelItemEditButton =
            app.querySelector<HTMLButtonElement>("#cancel-item-edit");
        cancelItemEditButton?.addEventListener("click", () => {
            editingItemId = null;
            render();
        });

        const editItemButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-edit-item]");
        editItemButtons.forEach((button) => {
            button.addEventListener("click", () => {
                editingItemId = button.dataset.editItem ?? null;
                render();
            });
        });

        const deleteItemButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-delete-item]");
        deleteItemButtons.forEach((button) => {
            button.addEventListener("click", async () => {
                const ranking = getSelectedRanking();
                if (!ranking) {
                    return;
                }
                const itemId = button.dataset.deleteItem;
                if (!itemId) {
                    return;
                }
                ranking.deleteItem(itemId);
                if (editingItemId === itemId) {
                    editingItemId = null;
                }
                await repository.saveRanking(ranking);
                await persistAndRefresh();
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
            const ranking = getSelectedRanking();
            if (!ranking || !modalItemId) {
                return;
            }
            const modalItem = ranking.getItemById(modalItemId);
            if (!modalItem) {
                return;
            }

            const formData = new FormData(modalForm);
            modalItem.description = String(
                formData.get("description") ?? "",
            ).trim();
            ranking.updateItem(modalItem);
            await repository.saveRanking(ranking);
            await persistAndRefresh();
        });

        const drawButtons =
            app.querySelectorAll<HTMLButtonElement>("[data-draw-mode]");
        drawButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const ranking = getSelectedRanking();
                if (!ranking) {
                    return;
                }
                const mode = button.dataset.drawMode as DrawMode;
                const winner =
                    mode === "weighted"
                        ? ranking.pickWeightedByPoints()
                        : ranking.pickRandomItem();
                if (!winner) {
                    drawResult = null;
                    return;
                }

                drawResult = {
                    mode,
                    winnerId: winner.id,
                    winnerName: winner.name,
                };
                render();
            });
        });
    };

    const render = () => {
        const selectedRanking = getSelectedRanking();
        const editingItem = selectedRanking?.getItemById(editingItemId ?? "");
        const orderedItems = selectedRanking?.getOrderedItems() ?? [];
        const modalItem = selectedRanking?.getItemById(modalItemId ?? "");

        const viewSwitchButton = (
            mode: ViewMode,
            icon: string,
            label: string,
        ) => {
            const active = viewMode === mode;
            return `<button class="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                active
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:border-teal-400"
            }" data-view-mode="${mode}"><i class="bi ${icon}"></i>${label}</button>`;
        };

        const inputClass =
            "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200";
        const btnPrimaryClass =
            "inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800";
        const btnGhostClass =
            "inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50";
        const btnDangerClass =
            "inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800";
        const btnIconClass =
            "inline-flex items-center rounded-lg bg-stone-100 p-2 text-stone-700 transition hover:bg-stone-200";

        app.innerHTML = `
			<div class="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-teal-50 px-4 py-6 sm:px-6 lg:px-8">
				<div class="mx-auto w-full max-w-7xl">
                    <header class="mb-6 rounded-2xl border border-stone-200 bg-white/85 p-5 shadow-sm backdrop-blur">
						<h1 class="flex items-center gap-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl"><i class="bi bi-bar-chart-line-fill text-teal-700"></i> Online Ranking</h1>
						<p class="mt-1 text-sm text-stone-600 sm:text-base">Gerencie rankings e itens com pontuação em uma interface rápida e simples.</p>
                        <div class="mt-4 flex flex-wrap gap-2">
                            ${viewSwitchButton("manage", "bi-sliders2", "Gestao")}
                            ${viewSwitchButton("ranking", "bi-trophy", "Tela Ranking")}
                        </div>
				</header>

                    <main class="grid grid-cols-1 gap-4 ${
                        viewMode === "manage"
                            ? "lg:grid-cols-[360px_minmax(0,1fr)]"
                            : "lg:grid-cols-[300px_minmax(0,1fr)]"
                    }">
						<section class="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
							<div class="mb-3">
								<h2 class="flex items-center gap-2 text-lg font-semibold text-stone-900"><i class="bi bi-collection-fill text-teal-700"></i> Rankings</h2>
						</div>

							<form id="create-ranking-form" class="mb-4 space-y-2">
								<label for="ranking-name" class="block text-sm font-medium text-stone-600">Novo ranking</label>
								<div class="flex flex-col gap-2 sm:flex-row">
									<input class="${inputClass}" id="ranking-name" name="name" required maxlength="80" placeholder="Ex.: Melhores filmes" />
									<button type="submit" class="${btnPrimaryClass}">
									<i class="bi bi-plus-circle"></i>
									Criar
								</button>
							</div>
						</form>

							<div class="max-h-[60vh] space-y-2 overflow-auto pr-1">
							${
                                rankings.length === 0
                                    ? `<p class="rounded-xl border border-dashed border-stone-300 p-4 text-sm text-stone-500">Nenhum ranking criado ainda.</p>`
                                    : rankings
                                          .map((ranking) => {
                                              const selectedClass =
                                                  ranking.id ===
                                                  selectedRankingId
                                                      ? "border-teal-500 bg-teal-50"
                                                      : "border-stone-300 bg-white hover:border-stone-400";
                                              return `
												  <button class="flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${selectedClass}" data-select-ranking="${ranking.id}">
													  <span class="block">
														  <strong>${escapeHtml(ranking.name)}</strong>
														  <small class="mt-0.5 block text-xs text-stone-500">${ranking.items.length} item(ns)</small>
													  </span>
													  <i class="bi bi-chevron-right text-stone-400"></i>
												  </button>
											  `;
                                          })
                                          .join("")
                            }
						</div>
					</section>

					<section class="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
						${
                            !selectedRanking
                                ? `
									<div class="grid min-h-[360px] place-content-center gap-2 text-center text-stone-500">
										<i class="bi bi-stars text-2xl text-teal-700"></i>
										<p>Selecione ou crie um ranking para começar.</p>
									</div>
								`
                                : viewMode === "manage"
                                  ? `
									<div class="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
										<h2 class="flex items-center gap-2 text-lg font-semibold text-stone-900"><i class="bi bi-list-ol text-teal-700"></i> ${escapeHtml(selectedRanking.name)}</h2>
										<button id="delete-ranking" class="${btnDangerClass}" type="button">
											<i class="bi bi-trash3"></i>
											Excluir ranking
										</button>
									</div>

									<form id="update-ranking-form" class="mb-4 space-y-2">
										<label for="update-ranking-name" class="block text-sm font-medium text-stone-600">Editar nome do ranking</label>
										<div class="flex flex-col gap-2 sm:flex-row">
											<input class="${inputClass}" id="update-ranking-name" name="name" value="${escapeHtml(selectedRanking.name)}" required maxlength="80" />
											<button type="submit" class="${btnGhostClass}">
												<i class="bi bi-pencil-square"></i>
												Salvar nome
											</button>
										</div>
									</form>

									<div class="mb-4 rounded-xl border border-dashed border-stone-300 bg-stone-50/60 p-4">
										<h3 class="mb-2 flex items-center gap-2 text-sm font-medium text-stone-600"><i class="bi bi-pen text-teal-700"></i> ${editingItem ? "Editar item" : "Novo item"}</h3>
										<form id="item-form" class="grid gap-2">
											<input class="${inputClass}" name="name" placeholder="Nome" required maxlength="80" value="${escapeHtml(editingItem?.name ?? "")}" />
											<input class="${inputClass}" name="points" type="number" step="1" required placeholder="Pontos" value="${editingItem ? String(editingItem.points) : "0"}" />
											<div class="flex flex-col gap-2 sm:flex-row">
												<button type="submit" class="${btnPrimaryClass}">
													<i class="bi bi-floppy"></i>
													${editingItem ? "Atualizar item" : "Adicionar item"}
												</button>
												${
                                                    editingItem
                                                        ? `
															<button type="button" id="cancel-item-edit" class="${btnGhostClass}">
																<i class="bi bi-x-circle"></i>
																Cancelar edição
															</button>
														`
                                                        : ""
                                                }
											</div>
										</form>
									</div>

									<div class="overflow-auto rounded-xl border border-stone-200">
										<table class="min-w-full border-collapse text-sm">
											<thead class="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone-500">
												<tr>
													<th class="px-3 py-2">#</th>
													<th class="px-3 py-2">Nome</th>
													<th class="px-3 py-2">Pontos</th>
													<th class="px-3 py-2">Criado em</th>
													<th class="px-3 py-2">Ações</th>
												</tr>
											</thead>
											<tbody>
												${
                                                    orderedItems.length === 0
                                                        ? `
															<tr>
                                                                <td colspan="5" class="px-3 py-8 text-center text-sm text-stone-500">Sem itens nesse ranking.</td>
															</tr>
														`
                                                        : orderedItems
                                                              .map(
                                                                  (
                                                                      item,
                                                                      index,
                                                                  ) => {
                                                                      return `
																	  <tr class="border-t border-stone-200">
																		  <td class="px-3 py-2"><i class="bi text-lg ${getMedalIcon(index)}"></i></td>
																		  <td class="px-3 py-2 font-medium text-stone-900">${escapeHtml(item.name)}</td>
																		  <td class="px-3 py-2"><strong>${item.points}</strong></td>
																		  <td class="px-3 py-2 text-xs text-stone-500">${formatDate(item.createdAt)}</td>
																		  <td class="px-3 py-2">
																			  <div class="flex gap-1">
																				  <button class="${btnIconClass}" data-edit-item="${item.id}" type="button" title="Editar item">
																					  <i class="bi bi-pencil"></i>
																				  </button>
																				  <button class="${btnIconClass} text-red-700 hover:bg-red-50" data-delete-item="${item.id}" type="button" title="Excluir item">
																					  <i class="bi bi-trash"></i>
																				  </button>
																			  </div>
																		  </td>
																	  </tr>
																  `;
                                                                  },
                                                              )
                                                              .join("")
                                                }
											</tbody>
										</table>
									</div>
                                `
                                  : `
                                    <div class="space-y-4">
                                        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-600 p-4 text-white">
                                            <div>
                                                <p class="text-xs uppercase tracking-wider text-teal-100">Ranking em destaque</p>
                                                <h2 class="text-xl font-bold sm:text-2xl">${escapeHtml(selectedRanking.name)}</h2>
                                            </div>
                                            <div class="flex flex-wrap gap-2">
                                                <button type="button" data-draw-mode="uniform" class="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25"><i class="bi bi-shuffle"></i>Sorteio randomico</button>
                                                <button type="button" data-draw-mode="weighted" class="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"><i class="bi bi-graph-up-arrow"></i>Sorteio ponderado</button>
                                            </div>
                                        </div>

                                        ${
                                            drawResult
                                                ? `<div class="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><strong>${drawResult.mode === "weighted" ? "Ponderado" : "Randomico"}:</strong> vencedor ${escapeHtml(drawResult.winnerName)}</div>`
                                                : ""
                                        }

                                        <div class="grid grid-cols-1 gap-3 xl:grid-cols-2">
                                            ${
                                                orderedItems.length === 0
                                                    ? `<div class="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500 xl:col-span-2">Sem itens nesse ranking.</div>`
                                                    : orderedItems
                                                          .map(
                                                              (item, index) => {
                                                                  const isTop =
                                                                      index ===
                                                                      0;
                                                                  return `
                                                    <article class="rounded-2xl border ${
                                                        isTop
                                                            ? "border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-md xl:col-span-2"
                                                            : "border-stone-200 bg-white p-4"
                                                    }">
                                                        <div class="flex items-start justify-between gap-3">
                                                            <div>
                                                                <p class="inline-flex items-center gap-1 rounded-full ${
                                                                    isTop
                                                                        ? "bg-amber-100 text-amber-800"
                                                                        : "bg-stone-100 text-stone-600"
                                                                } px-2 py-1 text-xs font-semibold">
                                                                    <i class="bi ${getMedalIcon(index)}"></i>#${index + 1}
                                                                </p>
                                                                <h3 class="mt-2 text-lg font-bold ${isTop ? "text-stone-900 sm:text-3xl" : "text-stone-900"}">${escapeHtml(item.name)}</h3>
                                                                <p class="mt-1 text-sm ${isTop ? "text-stone-700" : "text-stone-500"}">${item.points} pontos</p>
                                                            </div>
                                                            <button type="button" data-open-modal-item="${item.id}" class="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-white px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50">
                                                                <i class="bi bi-person-vcard"></i>Detalhes
                                                            </button>
                                                        </div>
                                                    </article>
                                                `;
                                                              },
                                                          )
                                                          .join("")
                                            }
                                        </div>
                                    </div>
                                    `
                        }
					</section>
					</main>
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

        attachEvents();
    };

    render();
}
