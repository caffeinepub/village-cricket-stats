import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Player {
    id: bigint;
    totalWickets: bigint;
    name: string;
    totalRuns: bigint;
    matchesPlayed: bigint;
}
export interface backendInterface {
    addPlayer(name: string, matchesPlayed: bigint, totalRuns: bigint, totalWickets: bigint): Promise<Player>;
    clearAllPlayers(): Promise<void>;
    deletePlayer(id: bigint): Promise<boolean>;
    getPlayers(): Promise<Array<Player>>;
    updatePlayer(id: bigint, matchesPlayed: bigint, totalRuns: bigint, totalWickets: bigint): Promise<Player | null>;
}
