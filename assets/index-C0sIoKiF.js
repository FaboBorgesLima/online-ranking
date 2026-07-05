(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=class e{id;points;name;description;createdAt;constructor(e,t,n,r,i){this.id=e,this.points=t,this.name=n,this.description=r,this.createdAt=i}toString(){return`{ points: ${this.points}, name: ${this.name}, description: ${this.description}, createdAt: ${this.createdAt.toISOString()} }`}static create(t,n,r){return new e(crypto.randomUUID(),r,t,n,new Date)}static parse(t){let n=JSON.parse(t);return new e(n.id,n.points,n.name,n.description,new Date(n.createdAt))}},t=class t{id;name;items;createdAt;constructor(e,t,n,r){this.id=e,this.name=t,this.items=n,this.createdAt=r}toString(){return`{ id: ${this.id}, name: ${this.name}, items: [${this.items.map(e=>e.toString()).join(`, `)}], createdAt: ${this.createdAt.toISOString()} }`}static create(e){return new t(crypto.randomUUID(),e,[],new Date)}static parse(n){let r=JSON.parse(n);return new t(r.id,r.name,r.items.map(t=>e.parse(JSON.stringify(t))),new Date(r.createdAt))}updateName(e){this.name=e}addItem(e){this.items.push(e)}updateItem(e){let t=this.items.findIndex(t=>t.id===e.id);t!==-1&&(this.items[t]=e)}deleteItem(e){this.items=this.items.filter(t=>t.id!==e)}getItemById(e){return this.items.find(t=>t.id===e)}getOrderedItems(){return[...this.items].sort((e,t)=>t.points-e.points)}pickRandomItem(){if(this.items.length===0)return null;let e=Math.floor(Math.random()*this.items.length);return this.items[e]}pickWeightedByPoints(){if(this.items.length===0)return null;let e=this.items.map(e=>({item:e,weight:Math.max(0,e.points)})),t=e.reduce((e,t)=>e+t.weight,0);if(t<=0)return this.pickRandomItem();let n=Math.random()*t;for(let t of e)if(n-=t.weight,n<=0)return t.item;return e[e.length-1].item}},n=class n{static key=`RANKINGS-DATA-IDK`;async getRankings(){return await this.loadRankings()}async getRankingById(e){return(await this.loadRankings()).find(t=>t.id===e)}async deleteRanking(e){let t=await this.loadRankings(),n=t.findIndex(t=>t.id===e);n!==-1&&(t.splice(n,1),await this.saveRankings(t))}async saveRanking(e){let t=await this.loadRankings(),n=t.findIndex(t=>t.id===e.id);n===-1?t.push(e):t[n]=e,await this.saveRankings(t)}parseRankings(n){return JSON.parse(n).map(n=>new t(n.id,n.name,n.items.map(t=>new e(t.id,t.points,t.name,t.description,new Date(t.createdAt))),new Date(n.createdAt)))}stringifyRankings(e){return JSON.stringify(e.map(e=>({id:e.id,name:e.name,items:e.items.map(e=>({id:e.id,points:e.points,name:e.name,description:e.description,createdAt:e.createdAt.toISOString()})),createdAt:e.createdAt.toISOString()})))}loadRankings(){return new Promise((e,t)=>{try{let t=localStorage.getItem(n.key);e(t?this.parseRankings(t):[])}catch(e){t(e)}})}saveRankings(e){return new Promise((t,r)=>{try{let r=this.stringifyRankings(e);localStorage.setItem(n.key,r),t()}catch(e){r(e)}})}};function r(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`).replaceAll(`'`,`&#39;`)}async function i(e,i){let a=new n,o=await a.getRankings(),s=null,c=async()=>{o=await a.getRankings()},l=()=>{let n=o.find(e=>e.id===s);e.innerHTML=`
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
                                placeholder="${n?`Editar nome do ranking`:`Novo ranking`}"
                                value="${r(n?.name??``)}"
                            />
                            <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800">
                                <i class="bi bi-floppy"></i>
                                ${n?`Salvar ranking`:`Criar ranking`}
                            </button>
                        </form>
                        ${n?`<button type="button" id="cancel-ranking-edit" class="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60"><i class="bi bi-x-circle"></i>Cancelar edicao</button>`:``}

                        <h2 class="text-sm font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                            Lista de rankings
                        </h2>

                        ${o.length===0?`<div class="rounded-xl border border-dashed border-violet-300 p-8 text-center text-sm text-violet-700 dark:border-violet-800 dark:text-violet-300">Nenhum ranking encontrado.</div>`:o.map(e=>`
                                            <article class="rounded-xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-800 dark:bg-violet-900/20">
                                                <div class="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <strong class="block text-base text-violet-900 dark:text-violet-100">${r(e.name)}</strong>
                                                    </div>
                                                    <div class="flex flex-wrap gap-2">
                                                        <button type="button" data-open-ranking="${e.id}" class="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                                            <i class="bi bi-box-arrow-up-right"></i>Abrir
                                                        </button>
                                                        <button type="button" data-edit-ranking="${e.id}" class="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-800">
                                                            <i class="bi bi-pencil"></i>Editar
                                                        </button>
                                                        <button type="button" data-delete-ranking="${e.id}" class="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700">
                                                            <i class="bi bi-trash"></i>Excluir
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        `).join(``)}
                    </section>
                </div>
            </div>
        `,e.querySelectorAll(`[data-open-ranking]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.openRanking;t&&i(`/?rankingId=${t}`)})});let u=e.querySelector(`#ranking-form`);u?.addEventListener(`submit`,async e=>{e.preventDefault();let n=new FormData(u),r=String(n.get(`name`)??``).trim();if(r){if(s){let e=o.find(e=>e.id===s);if(!e)return;e.updateName(r),await a.saveRanking(e)}else await a.saveRanking(t.create(r));s=null,await c(),l()}}),e.querySelectorAll(`[data-edit-ranking]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.editRanking;t&&(s=t,l())})}),e.querySelectorAll(`[data-delete-ranking]`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.deleteRanking;if(!t)return;let n=o.find(e=>e.id===t);n&&window.confirm(`Excluir o ranking "${n.name}"?`)&&(await a.deleteRanking(t),s===t&&(s=null),await c(),l())})}),e.querySelector(`#cancel-ranking-edit`)?.addEventListener(`click`,()=>{s=null,l()})};l()}function a(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`).replaceAll(`'`,`&#39;`)}function o(e,t,n,r){return`
        <div id="contact-modal" class="fixed inset-0 z-50 grid place-content-center bg-black/50 px-4 py-6">
            <div class="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
                <div class="mb-4 flex items-start justify-between">
                    <div>
                        <p class="text-xs uppercase tracking-wider text-violet-500 dark:text-violet-300">Detalhes do item</p>
                        <h3 class="text-xl font-bold text-violet-900 dark:text-violet-100">${a(e.name)}</h3>
                    </div>
                    <button type="button" data-close-modal class="rounded-lg bg-violet-100 p-2 text-violet-700 hover:bg-violet-200 dark:bg-violet-900/50 dark:text-violet-200 dark:hover:bg-violet-900/70"><i class="bi bi-x-lg"></i></button>
                </div>

                <form id="contact-form" class="grid gap-3">
                    <div>
                        <label class="mb-1 block text-sm font-medium text-violet-700 dark:text-violet-200" for="modal-description">Observacoes</label>
                        <input id="modal-description" name="description" class="${t}" value="${a(e.description)}" placeholder="Contexto, anotacoes..." />
                    </div>
                    <div class="mt-1 flex flex-col gap-2 sm:flex-row sm:justify-end">
                        <button type="button" data-close-modal class="${n}"><i class="bi bi-x-circle"></i>Fechar</button>
                        <button type="submit" class="${r}"><i class="bi bi-floppy"></i>Salvar detalhes</button>
                    </div>
                </form>
            </div>
        </div>
    `}function s(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`).replaceAll(`'`,`&#39;`)}function c(e){return e===0?`bi-trophy-fill text-amber-400`:e===1?`bi-award-fill text-slate-400`:e===2?`bi-gem text-orange-500`:`bi-dot text-violet-300`}async function l(t,r,i){let a=new n,l=document.querySelector(`#modal-root`);if(!l)throw Error(`Modal root not found`);let u=await a.getRankingById(r),d=null,f=null,p=null,m=()=>{let n=u,r=n?.getOrderedItems()??[],h=n?.getItemById(d??``),g=n?.getItemById(f??``);t.innerHTML=n?`
                <div class="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 px-4 py-8 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900 sm:px-6 lg:px-8">
                    <div class="mx-auto w-full max-w-6xl space-y-4">
                        <header class="rounded-2xl border border-violet-200 bg-white/90 p-5 shadow-sm dark:border-violet-900/60 dark:bg-slate-900/75">
                            <button type="button" id="back-to-list" class="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                <i class="bi bi-arrow-left"></i>
                                Voltar
                            </button>
                            <p class="mt-3 text-xs uppercase tracking-wider text-violet-600 dark:text-violet-300">Exibicao do ranking</p>
                            <h1 class="text-2xl font-bold text-violet-900 dark:text-violet-100 sm:text-3xl">${s(n.name)}</h1>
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
                            ${p?`<div class="mt-3 rounded-xl border border-violet-200/40 bg-violet-50/10 p-3 text-sm"><strong>${p.mode===`weighted`?`Ponderado`:`Randomico`}:</strong> vencedor ${s(p.winnerName)}</div>`:``}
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
                                    value="${s(g?.name??``)}"
                                />
                                <input
                                    name="points"
                                    type="number"
                                    step="1"
                                    required
                                    class="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm text-violet-950 placeholder:text-violet-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-100 dark:placeholder:text-violet-500"
                                    placeholder="Pontos"
                                    value="${g?String(g.points):`0`}"
                                />
                                <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800">
                                    <i class="bi bi-floppy"></i>${g?`Atualizar`:`Adicionar`}
                                </button>
                            </form>
                            ${g?`<button type="button" id="cancel-edit-item" class="mt-2 inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60"><i class="bi bi-x-circle"></i>Cancelar edicao</button>`:``}
                        </section>

                        <section class="grid grid-cols-1 gap-3 xl:grid-cols-2">
                            ${r.length===0?`<div class="rounded-xl border border-dashed border-violet-300 bg-white p-8 text-center text-sm text-violet-700 dark:border-violet-800 dark:bg-slate-900/75 dark:text-violet-300 xl:col-span-2">Sem itens nesse ranking.</div>`:r.map((e,t)=>{let n=t===0;return`
                                                <article class="rounded-2xl border ${n?`border-violet-300 bg-gradient-to-br from-violet-100 to-purple-100 p-6 shadow-md dark:border-violet-700 dark:from-violet-950/60 dark:to-purple-950/60 xl:col-span-2`:`border-violet-200 bg-white p-4 dark:border-violet-900/60 dark:bg-slate-900/75`}">
                                                    <div class="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p class="inline-flex items-center gap-1 rounded-full ${n?`bg-violet-200 text-violet-800 dark:bg-violet-800/50 dark:text-violet-100`:`bg-violet-100 text-violet-700 dark:bg-violet-900/70 dark:text-violet-200`} px-2 py-1 text-xs font-semibold">
                                                                <i class="bi ${c(t)}"></i>#${t+1}
                                                            </p>
                                                            <h2 class="mt-2 font-bold ${n?`text-3xl text-violet-950 dark:text-violet-50`:`text-lg text-violet-950 dark:text-violet-100`}">${s(e.name)}</h2>
                                                            <p class="mt-1 text-sm text-violet-700 dark:text-violet-300">${e.points} pontos</p>
                                                        </div>
                                                        <button type="button" data-open-modal-item="${e.id}" class="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                                            <i class="bi bi-info-circle"></i>
                                                            Detalhes
                                                        </button>
                                                        <button type="button" data-edit-item="${e.id}" class="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60">
                                                            <i class="bi bi-pencil"></i>
                                                            Editar
                                                        </button>
                                                        <button type="button" data-delete-item="${e.id}" class="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50">
                                                            <i class="bi bi-trash"></i>
                                                            Excluir
                                                        </button>
                                                    </div>
                                                </article>
                                            `}).join(``)}
                        </section>
                    </div>
                </div>
            `:`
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
            `,l.innerHTML=h?o(h,`w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm text-violet-950 placeholder:text-violet-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-100 dark:placeholder:text-violet-500`,`inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-white px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-900 dark:text-violet-200 dark:hover:bg-violet-950/60`,`inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800`):``,t.querySelector(`#back-to-list`)?.addEventListener(`click`,()=>{l.innerHTML=``,i(`/`)}),t.querySelectorAll(`[data-draw-mode]`).forEach(e=>{e.addEventListener(`click`,()=>{if(!n)return;let t=e.dataset.drawMode,r=t===`weighted`?n.pickWeightedByPoints():n.pickRandomItem();if(!r){p=null,m();return}p={mode:t,winnerName:r.name},m()})}),t.querySelectorAll(`[data-open-modal-item]`).forEach(e=>{e.addEventListener(`click`,()=>{d=e.dataset.openModalItem??null,m()})});let _=t.querySelector(`#item-form`);_?.addEventListener(`submit`,async t=>{if(t.preventDefault(),!n)return;let r=new FormData(_),i=String(r.get(`name`)??``).trim(),o=Number(r.get(`points`)??0);if(!(!i||Number.isNaN(o))){if(f){let e=n.getItemById(f);if(!e)return;e.name=i,e.points=o,n.updateItem(e)}else n.addItem(e.create(i,``,o));f=null,p=null,await a.saveRanking(n),m()}}),t.querySelectorAll(`[data-edit-item]`).forEach(e=>{e.addEventListener(`click`,()=>{f=e.dataset.editItem??null,m()})}),t.querySelectorAll(`[data-delete-item]`).forEach(e=>{e.addEventListener(`click`,async()=>{if(!n)return;let t=e.dataset.deleteItem;t&&(n.deleteItem(t),f===t&&(f=null),d===t&&(d=null),p=null,await a.saveRanking(n),m())})}),t.querySelector(`#cancel-edit-item`)?.addEventListener(`click`,()=>{f=null,m()}),l.querySelectorAll(`[data-close-modal]`).forEach(e=>{e.addEventListener(`click`,()=>{d=null,m()})});let v=l.querySelector(`#contact-modal`);v?.addEventListener(`click`,e=>{e.target===v&&(d=null,m())});let y=l.querySelector(`#contact-form`);y?.addEventListener(`submit`,async e=>{if(e.preventDefault(),!n||!d)return;let t=n.getItemById(d);if(!t)return;let r=new FormData(y);t.description=String(r.get(`description`)??``).trim(),n.updateItem(t),await a.saveRanking(n),m()})};m()}var u=document.querySelector(`#app`);if(!u)throw Error(`App root not found`);var d=e=>{history.pushState({},``,e),f()},f=async()=>{let e=new URLSearchParams(window.location.search).get(`rankingId`);if(e){await l(u,e,d);return}await i(u,d)};window.addEventListener(`popstate`,()=>{f()}),f();