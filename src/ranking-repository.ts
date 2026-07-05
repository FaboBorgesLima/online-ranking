import { Ranking } from "./ranking";
import { RankingItem } from "./ranking-item";

export class RankingRepository {
    private static key = "RANKINGS-DATA-IDK";

    async getRankings(): Promise<Ranking[]> {
        return await this.loadRankings();
    }
    async getRankingById(id: string): Promise<Ranking | undefined> {
        const rankings = await this.loadRankings();
        return rankings.find((ranking) => ranking.id === id);
    }

    async deleteRanking(id: string): Promise<void> {
        const rankings = await this.loadRankings();
        const index = rankings.findIndex((ranking) => ranking.id === id);
        if (index !== -1) {
            rankings.splice(index, 1);
            await this.saveRankings(rankings);
        }
    }

    async saveRanking(ranking: Ranking): Promise<void> {
        const rankings = await this.loadRankings();
        const index = rankings.findIndex((r) => r.id === ranking.id);
        if (index !== -1) {
            rankings[index] = ranking;
        } else {
            rankings.push(ranking);
        }
        await this.saveRankings(rankings);
    }

    parseRankings(data: string): Ranking[] {
        return JSON.parse(data).map((ranking: any) => {
            return new Ranking(
                ranking.id,
                ranking.name,
                ranking.items.map(
                    (item: any) =>
                        new RankingItem(
                            item.id,
                            item.points,
                            item.name,
                            item.description,
                            new Date(item.createdAt),
                        ),
                ),
                new Date(ranking.createdAt),
            );
        });
    }

    stringifyRankings(rankings: Ranking[]): string {
        return JSON.stringify(
            rankings.map((ranking) => {
                return {
                    id: ranking.id,
                    name: ranking.name,
                    items: ranking.items.map((item) => {
                        return {
                            id: item.id,
                            points: item.points,
                            name: item.name,
                            description: item.description,
                            createdAt: item.createdAt.toISOString(),
                        };
                    }),
                    createdAt: ranking.createdAt.toISOString(),
                };
            }),
        );
    }

    loadRankings(): Promise<Ranking[]> {
        return new Promise((resolve, reject) => {
            try {
                const data = localStorage.getItem(RankingRepository.key);
                if (data) {
                    resolve(this.parseRankings(data));
                } else {
                    resolve([]);
                }
            } catch (error) {
                reject(error);
            }
        });
    }

    saveRankings(rankings: Ranking[]): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                const data = this.stringifyRankings(rankings);
                localStorage.setItem(RankingRepository.key, data);
                resolve();
            } catch (error) {
                reject(error);
            }
        });
    }
}
