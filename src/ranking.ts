import { RankingItem } from "./ranking-item";

export class Ranking {
    id: string;
    name: string;
    items: RankingItem[];
    createdAt: Date;

    constructor(
        id: string,
        name: string,
        items: RankingItem[],
        createdAt: Date,
    ) {
        this.id = id;
        this.name = name;
        this.items = items;
        this.createdAt = createdAt;
    }

    toString(): string {
        return `{ id: ${this.id}, name: ${this.name}, items: [${this.items.map((item) => item.toString()).join(", ")}], createdAt: ${this.createdAt.toISOString()} }`;
    }
    static create(name: string): Ranking {
        return new Ranking(crypto.randomUUID(), name, [], new Date());
    }

    static parse(data: string): Ranking {
        const obj = JSON.parse(data);
        return new Ranking(
            obj.id,
            obj.name,
            obj.items.map((item: any) =>
                RankingItem.parse(JSON.stringify(item)),
            ),
            new Date(obj.createdAt),
        );
    }

    updateName(name: string): void {
        this.name = name;
    }

    addItem(item: RankingItem): void {
        this.items.push(item);
    }

    updateItem(updatedItem: RankingItem): void {
        const index = this.items.findIndex(
            (item) => item.id === updatedItem.id,
        );
        if (index !== -1) {
            this.items[index] = updatedItem;
        }
    }

    deleteItem(itemId: string): void {
        this.items = this.items.filter((item) => item.id !== itemId);
    }

    getItemById(itemId: string): RankingItem | undefined {
        return this.items.find((item) => item.id === itemId);
    }

    getOrderedItems(): RankingItem[] {
        return [...this.items].sort((a, b) => b.points - a.points);
    }

    pickRandomItem(): RankingItem | null {
        if (this.items.length === 0) {
            return null;
        }
        const index = Math.floor(Math.random() * this.items.length);
        return this.items[index];
    }

    pickWeightedByPoints(): RankingItem | null {
        if (this.items.length === 0) {
            return null;
        }

        const weighted = this.items.map((item) => ({
            item,
            weight: Math.max(0, item.points),
        }));

        const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
        if (total <= 0) {
            return this.pickRandomItem();
        }

        let ticket = Math.random() * total;
        for (const entry of weighted) {
            ticket -= entry.weight;
            if (ticket <= 0) {
                return entry.item;
            }
        }

        return weighted[weighted.length - 1].item;
    }
}
