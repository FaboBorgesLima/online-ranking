import { RankingItem } from "./ranking-item";

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export function renderItemModal(
    modalItem: RankingItem,
    inputClass: string,
    btnGhostClass: string,
    btnPrimaryClass: string,
): string {
    return `
        <div id="contact-modal" class="fixed inset-0 z-50 grid place-content-center bg-black/50 px-4 py-6">
            <div class="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
                <div class="mb-4 flex items-start justify-between">
                    <div>
                        <p class="text-xs uppercase tracking-wider text-violet-500 dark:text-violet-300">Detalhes do item</p>
                        <h3 class="text-xl font-bold text-violet-900 dark:text-violet-100">${escapeHtml(modalItem.name)}</h3>
                    </div>
                    <button type="button" data-close-modal class="rounded-lg bg-violet-100 p-2 text-violet-700 hover:bg-violet-200 dark:bg-violet-900/50 dark:text-violet-200 dark:hover:bg-violet-900/70"><i class="bi bi-x-lg"></i></button>
                </div>

                <form id="contact-form" class="grid gap-3">
                    <div>
                        <label class="mb-1 block text-sm font-medium text-violet-700 dark:text-violet-200" for="modal-description">Observacoes</label>
                        <input id="modal-description" name="description" class="${inputClass}" value="${escapeHtml(modalItem.description)}" placeholder="Contexto, anotacoes..." />
                    </div>
                    <div class="mt-1 flex flex-col gap-2 sm:flex-row sm:justify-end">
                        <button type="button" data-close-modal class="${btnGhostClass}"><i class="bi bi-x-circle"></i>Fechar</button>
                        <button type="submit" class="${btnPrimaryClass}"><i class="bi bi-floppy"></i>Salvar detalhes</button>
                    </div>
                </form>
            </div>
        </div>
    `;
}
