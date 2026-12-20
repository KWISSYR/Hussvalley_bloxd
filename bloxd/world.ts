import { CONFIG } from "./config";
import { addVec, vec, withinRect } from "./math";
import type { BlockName, MeshEntityOpts } from "@bloxd";
import type { EntityId, Phase, Vec3 } from "./types";

const WORLD = CONFIG.estimate.world;
const BLOCKS = CONFIG.verified.blocks;
const API_SAFETY = CONFIG.estimate.apiSafety;

const arenaMax = addVec(WORLD.arenaMin, vec(
    WORLD.arenaSize[0] - 1,
    WORLD.arenaSize[1] - 1,
    WORLD.arenaSize[2] - 1,
));
const lobbyMax = addVec(WORLD.lobbyMin, vec(
    WORLD.lobbySize[0] - 1,
    WORLD.lobbySize[1] - 1,
    WORLD.lobbySize[2] - 1,
));

let worldBuilt = false;
let worldErrorLogged = false;
let meshesAttempted = false;
let managedMeshIds: EntityId[] = [];
let checkpointMeshIds: EntityId[] = [];
let shopMeshId: EntityId | null = null;
let startMeshId: EntityId | null = null;

export function getArenaMin(): Vec3 {
    return [WORLD.arenaMin[0], WORLD.arenaMin[1], WORLD.arenaMin[2]];
}

export function getArenaMax(): Vec3 {
    return [arenaMax[0], arenaMax[1], arenaMax[2]];
}

export function getLobbyMin(): Vec3 {
    return [WORLD.lobbyMin[0], WORLD.lobbyMin[1], WORLD.lobbyMin[2]];
}

export function getLobbyMax(): Vec3 {
    return [lobbyMax[0], lobbyMax[1], lobbyMax[2]];
}

export function getLobbySpawn(): Vec3 {
    return addVec(WORLD.lobbyMin, WORLD.lobbySpawnOffset);
}

export function getChaserSpawn(): Vec3 {
    return addVec(WORLD.arenaMin, WORLD.chaserSpawnOffset);
}

export function getRunnerSpawn(index: number): Vec3 {
    const offsets = WORLD.runnerSpawnOffsets;
    const offset = offsets[index % offsets.length];
    return addVec(WORLD.arenaMin, offset);
}

export function getCheckpoint(index: number): Vec3 {
    const offsets = WORLD.checkpointOffsets;
    const offset = offsets[index % offsets.length];
    return addVec(WORLD.arenaMin, offset);
}

export function getCheckpointMeshPosition(index: number): Vec3 {
    const detectionPosition = getCheckpoint(index);
    return vec(
        detectionPosition[0],
        WORLD.arenaMin[1] + WORLD.meshGroundOffset,
        detectionPosition[2],
    );
}

export function getShopMeshPosition(): Vec3 {
    return addVec(WORLD.lobbyMin, WORLD.shopOffset);
}

export function getStartMeshPosition(): Vec3 {
    return addVec(WORLD.lobbyMin, WORLD.startOffset);
}

function setBlockRectBounded(minimum: Vec3, maximum: Vec3, blockName: BlockName): void {
    const low: Vec3 = [
        Math.min(minimum[0], maximum[0]),
        Math.min(minimum[1], maximum[1]),
        Math.min(minimum[2], maximum[2]),
    ];
    const high: Vec3 = [
        Math.max(minimum[0], maximum[0]),
        Math.max(minimum[1], maximum[1]),
        Math.max(minimum[2], maximum[2]),
    ];
    const lengths: Vec3 = [
        high[0] - low[0] + 1,
        high[1] - low[1] + 1,
        high[2] - low[2] + 1,
    ];
    const volume = lengths[0] * lengths[1] * lengths[2];
    if (volume <= API_SAFETY.maxBlockRectBlocks) {
        api.setBlockRect(low, high, blockName);
        return;
    }

    // Split the longest axis until every individual API write is bounded.
    // Inclusive endpoints make the two halves tile the original rectangle
    // exactly, including when a rectangle is only one block thick.
    let axis = 0;
    if (lengths[1] > lengths[axis]) {
        axis = 1;
    }
    if (lengths[2] > lengths[axis]) {
        axis = 2;
    }
    const middle = low[axis] + Math.floor((lengths[axis] - 1) / 2);
    const firstHigh: Vec3 = [high[0], high[1], high[2]];
    const secondLow: Vec3 = [low[0], low[1], low[2]];
    firstHigh[axis] = middle;
    secondLow[axis] = middle + 1;
    setBlockRectBounded(low, firstHigh, blockName);
    setBlockRectBounded(secondLow, high, blockName);
}

function buildProtectedBox(minimum: Vec3, maximum: Vec3, floorBlock: BlockName, wallBlock: BlockName): void {
    setBlockRectBounded(minimum, vec(maximum[0], minimum[1], maximum[2]), floorBlock);
    setBlockRectBounded(
        vec(minimum[0], minimum[1] + WORLD.wallBaseOffset, minimum[2]),
        vec(minimum[0], maximum[1], maximum[2]),
        wallBlock,
    );
    setBlockRectBounded(
        vec(maximum[0], minimum[1] + WORLD.wallBaseOffset, minimum[2]),
        vec(maximum[0], maximum[1], maximum[2]),
        wallBlock,
    );
    setBlockRectBounded(
        vec(minimum[0], minimum[1] + WORLD.wallBaseOffset, minimum[2]),
        vec(maximum[0], maximum[1], minimum[2]),
        wallBlock,
    );
    setBlockRectBounded(
        vec(minimum[0], minimum[1] + WORLD.wallBaseOffset, maximum[2]),
        vec(maximum[0], maximum[1], maximum[2]),
        wallBlock,
    );
}

function buildWorld(): void {
    buildProtectedBox(WORLD.arenaMin, arenaMax, BLOCKS.floor, BLOCKS.wall);
    buildProtectedBox(WORLD.lobbyMin, lobbyMax, BLOCKS.lobby, BLOCKS.wall);
    try {
        api.setMaxPlayers(CONFIG.estimate.rules.softMaxPlayers, CONFIG.estimate.rules.maxPlayers);
    } catch (error) {
        api.log("Huss Valley: matchmaking limit was not changed: " + error);
    }
}

function worldChunksLoaded(): boolean {
    const points = [
        WORLD.arenaMin,
        arenaMax,
        WORLD.lobbyMin,
        lobbyMax,
    ];
    try {
        for (let i = 0; i < points.length; i += 1) {
            const point = points[i];
            if (api.getBlock(point[0], point[1], point[2]) === "Unloaded") {
                return false;
            }
        }
        return true;
    } catch (_error) {
        return false;
    }
}

function createMesh<Kind extends "Box" | "Person">(
    kind: Kind,
    options: MeshEntityOpts[Kind],
    name: string,
    position: Vec3,
): EntityId | null {
    try {
        const id = api.attemptCreateMeshEntity(kind, options, name, { doPhysics: false });
        if (id === null) {
            api.log("Huss Valley: mesh budget prevented creating " + name);
            return null;
        }
        api.setPosition(id, position);
        managedMeshIds.push(id);
        return id;
    } catch (error) {
        api.log("Huss Valley: could not create mesh " + name + ": " + error);
        return null;
    }
}

function configureMeshInteraction(id: EntityId, prompt: string, canAttack?: boolean): void {
    try {
        api.setTargetedPlayerSettingForEveryone(id, "interactable", true, true);
    } catch (error) {
        api.log("Huss Valley: mesh interaction setting failed: " + error);
    }
    try {
        api.setTargetedPlayerSettingForEveryone(id, "interactionPrompt", prompt, true);
    } catch (error) {
        api.log("Huss Valley: mesh prompt setting failed: " + error);
    }
    if (canAttack !== undefined) {
        try {
            api.setTargetedPlayerSettingForEveryone(id, "canAttack", canAttack, true);
        } catch (error) {
            api.log("Huss Valley: mesh attack setting failed: " + error);
        }
    }
}

function ensureMeshes(): void {
    if (meshesAttempted) {
        return;
    }
    meshesAttempted = true;

    const checkpoint = WORLD.meshes.checkpoint;
    const checkpointOptions = {
        width: checkpoint.width,
        height: checkpoint.height,
        depth: checkpoint.depth,
        diffuseColor: checkpoint.color,
    };
    checkpointMeshIds = [];
    for (let i = 0; i < WORLD.checkpointOffsets.length; i += 1) {
        const id = createMesh(
            "Box",
            checkpointOptions,
            "Checkpoint " + (i + 1),
            getCheckpointMeshPosition(i),
        );
        if (id !== null) {
            checkpointMeshIds.push(id);
        }
    }

    const start = WORLD.meshes.start;
    startMeshId = createMesh(
        "Box",
        {
            width: start.width,
            height: start.height,
            depth: start.depth,
            diffuseColor: start.color,
        },
        "Start / restart (H)",
        getStartMeshPosition(),
    );
    if (startMeshId !== null) {
        configureMeshInteraction(startMeshId, "Start round");
    }

    shopMeshId = createMesh(
        "Person",
        { size: WORLD.meshes.shop.size, pose: "standing" },
        "Gadget Shop",
        getShopMeshPosition(),
    );
    if (shopMeshId !== null) {
        configureMeshInteraction(shopMeshId, "Open gadget guide", false);
    }
}

export function ensureWorld(): boolean {
    if (!worldBuilt) {
        if (!worldChunksLoaded()) {
            return false;
        }
        try {
            buildWorld();
            worldBuilt = true;
            worldErrorLogged = false;
        } catch (error) {
            if (!worldErrorLogged) {
                api.log("Huss Valley: world construction will retry: " + error);
                worldErrorLogged = true;
            }
            return false;
        }
    }
    ensureMeshes();
    return true;
}

export function isWorldReady(): boolean {
    return worldBuilt;
}

export function updateStartMesh(phase: Phase): void {
    if (startMeshId === null) {
        return;
    }
    const start = WORLD.meshes.start;
    const color = phase === "playing" ? start.playingColor : phase === "ended" ? start.endedColor : start.color;
    try {
        api.updateMeshEntity(startMeshId, "Box", {
            width: start.width,
            height: start.height,
            depth: start.depth,
            diffuseColor: color,
        });
    } catch (error) {
        api.log("Huss Valley: could not update start mesh: " + error);
    }
}

export function isManagedMesh(id: EntityId | null): boolean {
    return id !== null && managedMeshIds.indexOf(id) >= 0;
}

export function getShopMeshId(): EntityId | null {
    return shopMeshId;
}

export function getStartMeshId(): EntityId | null {
    return startMeshId;
}

export function isProtectedPosition(point: Vec3): boolean {
    return withinRect(point, WORLD.arenaMin, arenaMax) || withinRect(point, WORLD.lobbyMin, lobbyMax);
}

export function removeMeshes(): void {
    const ids = managedMeshIds.slice();
    managedMeshIds = [];
    checkpointMeshIds = [];
    shopMeshId = null;
    startMeshId = null;
    meshesAttempted = false;
    for (let i = 0; i < ids.length; i += 1) {
        try {
            api.deleteMeshEntity(ids[i]);
        } catch (error) {
            api.log("Huss Valley: could not delete mesh " + ids[i] + ": " + error);
        }
    }
}
