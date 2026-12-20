import { CONFIG } from "./config";
import type { PersistentStats, PlayerId, PlayerState } from "./types";

type SaveablePlayer = PersistentStats & {
    id: PlayerId;
    dirty: boolean;
};

function variationSuffix(): string {
    if (!CONFIG.estimate.persistence.includeVariationInKeys) {
        return "";
    }
    try {
        return "." + api.getVariation();
    } catch (_error) {
        // Older worlds may not expose variations; the namespace still works.
        return "";
    }
}

function dbKey(field: string): string {
    return CONFIG.estimate.persistence.namespace + variationSuffix() + "." + field;
}

function readNumber(playerId: PlayerId, field: string, fallback: number): number {
    try {
        const value = api.getPlayerDbValue(playerId, dbKey(field));
        if (typeof value === "number" && isFinite(value)) {
            return Math.max(0, Math.floor(value));
        }
        if (typeof value === "string" && value.trim() !== "") {
            const parsed = Number(value);
            if (isFinite(parsed)) {
                return Math.max(0, Math.floor(parsed));
            }
        }
    } catch (_error) {
        // A missing/unavailable DB value must not prevent joining the lobby.
    }
    return fallback;
}

export function loadPersistentStats(playerId: PlayerId): PersistentStats {
    const startingGems = CONFIG.estimate.rules.startingGems;
    return {
        gems: readNumber(playerId, "gems", startingGems),
        wins: readNumber(playerId, "wins", 0),
        matches: readNumber(playerId, "matches", 0),
        totalCrossings: readNumber(playerId, "totalCrossings", 0),
    };
}

export function savePlayer(player: SaveablePlayer): boolean {
    try {
        api.setPlayerDbValue(player.id, dbKey("gems"), Math.max(0, Math.floor(player.gems)));
        api.setPlayerDbValue(player.id, dbKey("wins"), Math.max(0, Math.floor(player.wins)));
        api.setPlayerDbValue(player.id, dbKey("matches"), Math.max(0, Math.floor(player.matches)));
        api.setPlayerDbValue(player.id, dbKey("totalCrossings"), Math.max(0, Math.floor(player.totalCrossings)));
        player.dirty = false;
        return true;
    } catch (error) {
        api.log("Huss Valley: could not save player " + player.id + ": " + error);
        return false;
    }
}

export function flushDirtyPlayers(players: Record<string, PlayerState>): void {
    const ids = Object.keys(players);
    for (let i = 0; i < ids.length; i += 1) {
        const player = players[ids[i]];
        if (player.dirty) {
            savePlayer(player);
        }
    }
}
