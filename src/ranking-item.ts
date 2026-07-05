export class RankingItem {
    id: string;
    points: number;
    name: string;
    description: string;
    createdAt: Date;

    constructor(
        id: string,
        points: number,
        name: string,
        description: string,
        createdAt: Date,
    ) {
        this.id = id;
        this.points = points;
        this.name = name;
        this.description = description;
        this.createdAt = createdAt;
    }

    toString(): string {
        return `{ points: ${this.points}, name: ${this.name}, description: ${this.description}, createdAt: ${this.createdAt.toISOString()} }`;
    }

    static create(
        name: string,
        description: string,
        points: number,
    ): RankingItem {
        return new RankingItem(
            crypto.randomUUID(),
            points,
            name,
            description,
            new Date(),
        );
    }

    static parse(data: string): RankingItem {
        const obj = JSON.parse(data);
        return new RankingItem(
            obj.id,
            obj.points,
            obj.name,
            obj.description,
            new Date(obj.createdAt),
        );
    }
}
