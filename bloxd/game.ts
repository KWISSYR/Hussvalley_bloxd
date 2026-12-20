import { CONFIG } from "./config";
import {
    addVec,
    clamp,
    cloneVec,
    distance3,
    distanceXZ,
    normalizeHorizontal,
    scaleVec,
    subtractVec,
    vec,
} from "./math";
import { flushDirtyPlayers, loadPersistentStats, savePlayer } from "./persistence";
import {
    ensureWorld,
    getArenaMax,
    getArenaMin,
    getChaserSpawn,
    getCheckpoint,
    getLobbySpawn,
    getRunnerSpawn,
    getShopMeshId,
    getStartMeshId,
    isManagedMesh,
    isProtectedPosition,
    removeMeshes,
    updateStartMesh,
} from "./world";
import {
    broadcastAnnouncement,
    clearLeaderboardRow,
    configurePlayer,
    sendPlayerMessage,
    showShopGuide,
    updateLeaderboardRow,
    updatePlayerUi,
} from "./ui";
import type {
    EntityId,
    GadgetDefinition,
    GadgetId,
    Phase,
    PlayerId,
    PlayerState,
    Vec3,
} from "./types";

const RULES = CONFIG.estimate.rules;
const MOVEMENT = CONFIG.estimate.movement;
const GADGETS = CONFIG.estimate.gadgets;
const UI = CONFIG.estimate.ui;

const players: Record<string, PlayerState> = {};
let phase: Phase = "lobby";
let chaserId: PlayerId | null = null;
let clockMs = 0;
let phaseStartedAt = -1;
let tickCount = 0;
let initialized = false;
let initializing = false;
let worldPlacementDone = false;
let roundNumber = 0;
let roundSettled = false;
let winnerId: PlayerId | null = null;
let announcementText = "";
let announcementUntil = 0;
let lastSaveCheckAt = 0;
let gameApiErrorLogged = false;

function reportGameApiError(context: string, error: unknown): void {
    if (gameApiErrorLogged) {
        return;
    }
    gameApiErrorLogged = true;
    try {
        api.log("Huss Valley: " + context + " fallback: " + error);
    } catch (_error) {
        // The game loop must not depend on logging being available.
    }
}

function playerIds(): PlayerId[] {
    return Object.keys(players) as PlayerId[];
}

function activeCount(): number {
    return playerIds().length;
}

function playerName(playerId: PlayerId): string {
    try {
        return api.getEntityName(playerId) || "Player";
    } catch (error) {
        reportGameApiError("player name", error);
        return "Player";
    }
}

function ensurePlayer(playerId: PlayerId): PlayerState {
    const existing = players[playerId];
    if (existing) {
        return existing;
    }
    const stats = loadPersistentStats(playerId);
    const state: PlayerState = {
        id: playerId,
        role: "lobby",
        gems: stats.gems,
        wins: stats.wins,
        matches: stats.matches,
        totalCrossings: stats.totalCrossings,
        roundCrossings: 0,
        nextCheckpoint: 0,
        lapClean: true,
        downed: false,
        downedAt: 0,
        lastSafePosition: getLobbySpawn(),
        lastCheckpointAt: 0,
        tagImmuneUntil: 0,
        speedUntil: 0,
        speedBonus: 1,
        cloakUntil: 0,
        daggerUntil: 0,
        leftHeld: false,
        rightHeld: false,
        lastLateralDirection: 0,
        lastDashAt: -100000,
        lastBrakeAt: -100000,
        lastInteractAt: -100000,
        cooldowns: {},
        dirty: false,
    };
    players[playerId] = state;
    return state;
}

function safePosition(entityId: EntityId): Vec3 | null {
    try {
        const position = api.getPosition(entityId);
        if (position && position.length >= 3) {
            return [Number(position[0]), Number(position[1]), Number(position[2])];
        }
    } catch (_error) {
        // The entity may have left between the callback and this read.
    }
    return null;
}

function facingDirection(playerId: PlayerId): Vec3 {
    try {
        const info = api.getPlayerFacingInfo(playerId);
        const direction = normalizeHorizontal(info.dir);
        if (direction[0] !== 0 || direction[2] !== 0) {
            return direction;
        }
    } catch (_error) {
        // Use the configured fallback below.
    }
    return cloneVec(MOVEMENT.fallbackFacing);
}

function resetTransientState(state: PlayerState, spawn: Vec3): void {
    state.roundCrossings = 0;
    state.nextCheckpoint = 0;
    state.lapClean = true;
    state.downed = false;
    state.downedAt = 0;
    state.lastSafePosition = cloneVec(spawn);
    state.lastCheckpointAt = clockMs - RULES.checkpointCooldownMs;
    state.tagImmuneUntil = clockMs + RULES.tagImmunityMs;
    state.speedUntil = 0;
    state.speedBonus = 1;
    state.cloakUntil = 0;
    state.daggerUntil = 0;
    state.leftHeld = false;
    state.rightHeld = false;
    state.lastLateralDirection = 0;
    state.lastDashAt = clockMs - MOVEMENT.dashCooldownMs;
    state.lastBrakeAt = clockMs - MOVEMENT.brakeCooldownMs;
    state.lastInteractAt = clockMs - MOVEMENT.interactDebounceMs;
    state.cooldowns = {};
}

function applyMovement(state: PlayerState): void {
    let base = CONFIG.verified.defaultSpeedMultiplier;
    if (state.role === "chaser") {
        base = MOVEMENT.chaserSpeedMultiplier;
    } else if (state.role === "runner") {
        base = MOVEMENT.runnerSpeedMultiplier;
    }
    if (state.downed) {
        base = MOVEMENT.downedSpeedMultiplier;
    }
    const multiplier = clockMs < state.speedUntil ? base * state.speedBonus : base;
    api.setClientOption(state.id, "speedMultiplier", multiplier);
}

function applyOpacity(state: PlayerState): void {
    const opacity = clockMs < state.cloakUntil ? GADGETS.cloak.opacity : 1;
    api.setTargetedPlayerSettingForEveryone(state.id, "opacity", opacity, true);
}

function applyRoleVisual(state: PlayerState): void {
    let colour: "default" | "yellow" | "aqua" | "red" | "orange" = UI.entityColors.default;
    if (state.downed) {
        colour = UI.entityColors.downed;
    } else if (clockMs < state.daggerUntil) {
        colour = UI.entityColors.dagger;
    } else if (state.role === "chaser") {
        colour = UI.entityColors.chaser;
    } else if (state.role === "runner") {
        colour = UI.entityColors.runner;
    }
    api.setTargetedPlayerSettingForEveryone(state.id, "nameColour", colour, true);
}

function refreshVisuals(state: PlayerState): void {
    try {
        applyMovement(state);
        applyOpacity(state);
        applyRoleVisual(state);
    } catch (error) {
        reportGameApiError("player visuals", error);
    }
}

function setPose(state: PlayerState, pose: "standing" | "sleeping"): void {
    try {
        api.setPlayerPose(state.id, pose);
    } catch (error) {
        reportGameApiError("pose change", error);
    }
}

function teleport(state: PlayerState, position: Vec3): void {
    try {
        api.setPosition(state.id, position);
    } catch (error) {
        reportGameApiError("teleport", error);
    }
    state.lastSafePosition = cloneVec(position);
}

function announce(text: string, durationMs: number): void {
    announcementText = text;
    announcementUntil = clockMs + durationMs;
    broadcastAnnouncement(text);
}

function updateAllUi(force: boolean): void {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        if (force || tickCount % UI.hudRefreshEveryTicks === 0) {
            updatePlayerUi(state, phase, clockMs, phaseStartedAt, announcementText, announcementUntil);
        }
        if (force || tickCount % UI.leaderboardRefreshEveryTicks === 0) {
            updateLeaderboardRow(state);
        }
    }
}

function awardGems(state: PlayerState, amount: number): void {
    state.gems += amount;
    state.dirty = true;
    updateLeaderboardRow(state);
}

function spendGems(state: PlayerState, amount: number): boolean {
    if (state.gems < amount) {
        sendPlayerMessage(state.id, "Not enough practice gems. You need " + amount + ".");
        return false;
    }
    state.gems -= amount;
    state.dirty = true;
    updateLeaderboardRow(state);
    return true;
}

function setupPlayer(playerId: PlayerId): PlayerState {
    const state = ensurePlayer(playerId);
    configurePlayer(playerId);
    try {
        api.setHealth(playerId, CONFIG.verified.defaultMaxHealth);
    } catch (error) {
        reportGameApiError("health setup", error);
    }
    setPose(state, "standing");
    return state;
}

function placePlayersForReadyWorld(): void {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        if (phase === "playing" && state.role !== "lobby") {
            const spawn = state.role === "chaser"
                ? getChaserSpawn()
                : getRunnerSpawn(Math.max(0, ids.indexOf(state.id)));
            teleport(state, spawn);
            setPose(state, "standing");
            refreshVisuals(state);
        } else {
            state.role = "lobby";
            resetTransientState(state, getLobbySpawn());
            teleport(state, getLobbySpawn());
            setPose(state, "standing");
            refreshVisuals(state);
        }
    }
    worldPlacementDone = true;
    updateAllUi(true);
}

export function initialize(): void {
    if (initialized || initializing) {
        return;
    }
    initializing = true;
    try {
        const worldReady = ensureWorld();
        let ids: PlayerId[] = [];
        try {
            ids = api.getPlayerIds();
        } catch (error) {
            reportGameApiError("player discovery", error);
        }
        for (let i = 0; i < ids.length; i += 1) {
            const state = setupPlayer(ids[i]);
            state.role = "lobby";
            resetTransientState(state, getLobbySpawn());
            if (worldReady) {
                teleport(state, getLobbySpawn());
            }
            refreshVisuals(state);
        }
        initialized = true;
        worldPlacementDone = worldReady;
        phaseStartedAt = -1;
        updateStartMesh(phase);
        updateAllUi(true);
    } finally {
        initializing = false;
    }
}

export function handleJoin(playerId: PlayerId): void {
    if (!initialized && !initializing) {
        initialize();
    }
    const worldReady = ensureWorld();
    const state = setupPlayer(playerId);
    let spawn = getLobbySpawn();
    if (phase === "playing") {
        if (chaserId === null) {
            chaserId = playerId;
            state.role = "chaser";
        } else {
            state.role = "runner";
        }
        spawn = state.role === "chaser" ? getChaserSpawn() : getRunnerSpawn(activeCount() - 1);
    } else {
        state.role = "lobby";
    }
    resetTransientState(state, spawn);
    if (worldReady) {
        teleport(state, spawn);
    } else {
        worldPlacementDone = false;
    }
    setPose(state, "standing");
    refreshVisuals(state);
    if (phase === "lobby") {
        phaseStartedAt = -1;
    }
    updateAllUi(true);
}

function returnToLobby(): void {
    phase = "lobby";
    phaseStartedAt = -1;
    chaserId = null;
    winnerId = null;
    roundSettled = false;
    announcementText = "";
    announcementUntil = 0;
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        state.role = "lobby";
        resetTransientState(state, getLobbySpawn());
        teleport(state, getLobbySpawn());
        setPose(state, "standing");
        refreshVisuals(state);
    }
    updateStartMesh(phase);
    updateAllUi(true);
}

function chooseNewChaser(): void {
    const ids = playerIds();
    if (ids.length === 0) {
        chaserId = null;
        return;
    }
    let candidate = ids[0];
    for (let i = 0; i < ids.length; i += 1) {
        if (players[ids[i]].role === "runner" && !players[ids[i]].downed) {
            candidate = ids[i];
            break;
        }
    }
    chaserId = candidate;
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        state.role = state.id === candidate ? "chaser" : "runner";
        state.tagImmuneUntil = clockMs + RULES.tagImmunityMs;
        state.leftHeld = false;
        state.rightHeld = false;
        state.lastLateralDirection = 0;
        if (state.id === candidate) {
            state.downed = false;
            state.downedAt = 0;
            state.roundCrossings = 0;
            state.nextCheckpoint = 0;
            state.lapClean = true;
            teleport(state, getChaserSpawn());
            setPose(state, "standing");
        }
        refreshVisuals(state);
    }
    announce(playerName(candidate) + " is the new Chaser", UI.announcementMs.roleChange);
}

function startCountdown(): void {
    if (activeCount() < RULES.minPlayers) {
        returnToLobby();
        return;
    }
    phase = "countdown";
    phaseStartedAt = clockMs;
    chaserId = null;
    winnerId = null;
    roundSettled = false;
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        state.role = "lobby";
        resetTransientState(state, getLobbySpawn());
        teleport(state, getLobbySpawn());
        setPose(state, "standing");
        refreshVisuals(state);
    }
    updateStartMesh(phase);
    announce("Round starts in " + Math.ceil(RULES.countdownMs / 1000) + " seconds", RULES.countdownMs);
    updateAllUi(true);
}

function startRound(): void {
    const ids = playerIds();
    if (ids.length < RULES.minPlayers) {
        returnToLobby();
        return;
    }
    roundNumber += 1;
    const selected = ids[(roundNumber - 1) % ids.length];
    chaserId = selected;
    phase = "playing";
    phaseStartedAt = clockMs;
    roundSettled = false;
    winnerId = null;
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        const isChaser = state.id === selected;
        state.role = isChaser ? "chaser" : "runner";
        const spawn = isChaser ? getChaserSpawn() : getRunnerSpawn(i);
        resetTransientState(state, spawn);
        teleport(state, spawn);
        setPose(state, "standing");
        refreshVisuals(state);
    }
    updateStartMesh(phase);
    announce("Round " + roundNumber + " — " + playerName(selected) + " is Chaser", UI.announcementMs.roundStart);
    updateAllUi(true);
}

export function requestStart(playerId?: PlayerId): void {
    const recipient = playerId || chaserId || playerIds()[0];
    if ((phase === "lobby" || phase === "ended") && activeCount() >= RULES.minPlayers) {
        startCountdown();
    } else if (phase === "countdown") {
        if (recipient) {
            sendPlayerMessage(recipient, "The round is already starting.");
        }
    } else if (phase === "playing") {
        if (recipient) {
            sendPlayerMessage(recipient, "The round is already playing.");
        }
    } else if (recipient) {
        sendPlayerMessage(recipient, "At least " + RULES.minPlayers + " players are needed.");
    }
}

function finishRound(winner: PlayerId | null, reason: string): void {
    if (roundSettled || phase !== "playing") {
        return;
    }
    roundSettled = true;
    phase = "ended";
    phaseStartedAt = clockMs;
    winnerId = winner;
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        state.matches += 1;
        state.dirty = true;
        if (state.id === winner) {
            state.wins += 1;
            awardGems(state, RULES.winRewardGems);
        }
    }
    flushDirtyPlayers(players);
    const result = winner === null ? reason : playerName(winner) + " wins! " + reason;
    announce(result, RULES.roundEndDelayMs);
    updateStartMesh(phase);
    updateAllUi(true);
}

function downRunner(runner: PlayerState, chaser: PlayerState): void {
    runner.downed = true;
    runner.downedAt = clockMs;
    runner.nextCheckpoint = 0;
    runner.lapClean = false;
    runner.speedUntil = 0;
    runner.speedBonus = 1;
    runner.cloakUntil = 0;
    runner.daggerUntil = 0;
    runner.leftHeld = false;
    runner.rightHeld = false;
    runner.lastLateralDirection = 0;
    setPose(runner, "sleeping");
    refreshVisuals(runner);
    awardGems(chaser, RULES.tagRewardGems);
    announce(playerName(runner.id) + " is down! Revive with E or R within " + Math.ceil(RULES.downedTimeoutMs / 1000) + " seconds.", UI.announcementMs.tag);
    updateAllUi(true);
}

function convertDowned(runner: PlayerState): void {
    const oldChaser = chaserId === null ? null : players[chaserId];
    if (oldChaser === null || oldChaser.id === runner.id) {
        return;
    }
    const oldChaserId = oldChaser.id;
    const newChaserId = runner.id;
    chaserId = newChaserId;

    runner.downed = false;
    runner.downedAt = 0;
    runner.role = "chaser";
    runner.roundCrossings = 0;
    runner.nextCheckpoint = 0;
    runner.lapClean = true;
    runner.speedUntil = 0;
    runner.speedBonus = 1;
    runner.cloakUntil = 0;
    runner.daggerUntil = 0;
    runner.leftHeld = false;
    runner.rightHeld = false;
    runner.lastLateralDirection = 0;
    oldChaser.role = "runner";
    oldChaser.roundCrossings = 0;
    oldChaser.nextCheckpoint = 0;
    oldChaser.lapClean = true;
    oldChaser.speedUntil = 0;
    oldChaser.speedBonus = 1;
    oldChaser.cloakUntil = 0;
    oldChaser.daggerUntil = 0;
    oldChaser.leftHeld = false;
    oldChaser.rightHeld = false;
    oldChaser.lastLateralDirection = 0;

    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        players[ids[i]].tagImmuneUntil = clockMs + RULES.tagImmunityMs;
    }
    teleport(runner, getChaserSpawn());
    teleport(oldChaser, getRunnerSpawn(Math.max(0, ids.indexOf(oldChaserId))));
    setPose(runner, "standing");
    setPose(oldChaser, "standing");
    refreshVisuals(runner);
    refreshVisuals(oldChaser);
    announce(playerName(newChaserId) + " is converted to Chaser; " + playerName(oldChaserId) + " is a Runner.", UI.announcementMs.conversion);
    updateAllUi(true);
}

function checkDownedTimeouts(): void {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        if (state.role === "runner" && state.downed && clockMs - state.downedAt >= RULES.downedTimeoutMs) {
            convertDowned(state);
            return;
        }
    }
}

function checkTags(): void {
    if (!RULES.proximityTagEnabled || phase !== "playing" || chaserId === null) {
        return;
    }
    const chaser = players[chaserId];
    if (!chaser || chaser.downed || clockMs < chaser.tagImmuneUntil) {
        return;
    }
    const chaserPosition = safePosition(chaser.id);
    if (chaserPosition === null) {
        return;
    }
    let range = RULES.tagRangeBlocks;
    if (clockMs < chaser.daggerUntil) {
        range *= GADGETS.dagger.tagRangeMultiplier;
    }
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const runner = players[ids[i]];
        if (runner.role !== "runner" || runner.downed || clockMs < runner.tagImmuneUntil) {
            continue;
        }
        const runnerPosition = safePosition(runner.id);
        if (runnerPosition === null) {
            continue;
        }
        if (
            distanceXZ(chaserPosition, runnerPosition) <= range &&
            Math.abs(chaserPosition[1] - runnerPosition[1]) <= RULES.tagVerticalToleranceBlocks
        ) {
            downRunner(runner, chaser);
            return;
        }
    }
}

function checkCheckpoints(): void {
    const ids = playerIds();
    const checkpointCount = CONFIG.estimate.world.checkpointOffsets.length;
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        if (state.role !== "runner" || state.downed) {
            continue;
        }
        const position = safePosition(state.id);
        if (position === null) {
            continue;
        }
        const expected = getCheckpoint(state.nextCheckpoint);
        if (
            distanceXZ(position, expected) <= CONFIG.estimate.world.checkpointRadiusBlocks &&
            Math.abs(position[1] - expected[1]) <= CONFIG.estimate.world.checkpointVerticalToleranceBlocks &&
            clockMs - state.lastCheckpointAt >= RULES.checkpointCooldownMs
        ) {
            state.lastCheckpointAt = clockMs;
            if (state.nextCheckpoint < checkpointCount - 1) {
                state.nextCheckpoint += 1;
                sendPlayerMessage(state.id, "Checkpoint " + (state.nextCheckpoint + 1) + " reached.");
            } else {
                state.nextCheckpoint = 0;
                if (state.lapClean) {
                    state.roundCrossings += 1;
                    state.totalCrossings += 1;
                    state.dirty = true;
                    awardGems(state, RULES.crossingRewardGems);
                    if (state.roundCrossings >= RULES.crossingsToWin) {
                        finishRound(state.id, "completed " + RULES.crossingsToWin + " clean laps");
                        return;
                    }
                    state.lapClean = true;
                    sendPlayerMessage(state.id, "Clean lap " + state.roundCrossings + " recorded.");
                } else {
                    state.lapClean = true;
                    sendPlayerMessage(state.id, "Tagged lap discarded; restart at checkpoint 1.");
                }
            }
        }
    }
}

function checkRoundTime(): void {
    if (clockMs - phaseStartedAt < RULES.roundTimeLimitMs) {
        return;
    }
    let best: PlayerState | null = null;
    let tied = false;
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        if (state.role !== "runner" || state.downed) {
            continue;
        }
        if (best === null || state.roundCrossings > best.roundCrossings) {
            best = state;
            tied = false;
        } else if (state.roundCrossings === best.roundCrossings) {
            tied = true;
        }
    }
    const winner = best !== null && !tied ? best.id : null;
    finishRound(
        winner,
        winner !== null ? "Time limit — most clean laps" : "Time limit — draw",
    );
}

function expireEffects(): void {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const state = players[ids[i]];
        let changed = false;
        if (state.speedUntil > 0 && clockMs >= state.speedUntil) {
            state.speedUntil = 0;
            state.speedBonus = 1;
            changed = true;
        }
        if (state.cloakUntil > 0 && clockMs >= state.cloakUntil) {
            state.cloakUntil = 0;
            changed = true;
        }
        if (state.daggerUntil > 0 && clockMs >= state.daggerUntil) {
            state.daggerUntil = 0;
            changed = true;
        }
        if (changed) {
            refreshVisuals(state);
        }
    }
}

export function handleLeave(playerId: PlayerId): void {
    const state = players[playerId];
    if (state) {
        savePlayer(state);
        clearLeaderboardRow(playerId);
    }
    delete players[playerId];
    if (chaserId === playerId) {
        chaserId = null;
    }
    if (phase === "playing") {
        if (activeCount() < RULES.minPlayers) {
            finishRound(null, "Not enough players");
        } else if (chaserId === null) {
            chooseNewChaser();
        }
    } else if (phase === "countdown" && activeCount() < RULES.minPlayers) {
        returnToLobby();
    } else if (phase === "lobby") {
        phaseStartedAt = -1;
    }
    updateAllUi(true);
}

function isClearForPlayer(position: Vec3): boolean {
    try {
        const feet = vec(Math.floor(position[0]), Math.floor(position[1]), Math.floor(position[2]));
        const head = vec(feet[0], feet[1] + 1, feet[2]);
        return !api.getBlockSolidity(feet) && !api.getBlockSolidity(head);
    } catch (_error) {
        return false;
    }
}

function doorDestination(state: PlayerState): Vec3 | null {
    const position = safePosition(state.id);
    if (position === null) {
        return null;
    }
    const direction = facingDirection(state.id);
    const minimum = getArenaMin();
    const maximum = getArenaMax();
    const distance = GADGETS.door.distanceBlocks;
    const margin = CONFIG.estimate.world.teleportMarginBlocks;
    for (let current = distance; current >= GADGETS.door.minDistanceBlocks; current -= 1) {
        const candidate = addVec(position, scaleVec(direction, current));
        candidate[0] = clamp(candidate[0], minimum[0] + margin, maximum[0] - margin);
        candidate[1] = minimum[1] + CONFIG.estimate.world.chaserSpawnOffset[1];
        candidate[2] = clamp(candidate[2], minimum[2] + margin, maximum[2] - margin);
        if (isClearForPlayer(candidate)) {
            return candidate;
        }
    }
    return null;
}

function nearestOtherPlayer(state: PlayerState, range: number): PlayerState | null {
    const position = safePosition(state.id);
    if (position === null) {
        return null;
    }
    let nearest: PlayerState | null = null;
    let nearestDistance = range;
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const other = players[ids[i]];
        if (other.id === state.id) {
            continue;
        }
        const otherPosition = safePosition(other.id);
        if (otherPosition === null) {
            continue;
        }
        const distance = distance3(position, otherPosition);
        if (distance <= nearestDistance) {
            nearest = other;
            nearestDistance = distance;
        }
    }
    return nearest;
}

function pushPlayer(sourcePosition: Vec3, target: PlayerState, velocity: number): void {
    const targetPosition = safePosition(target.id);
    if (targetPosition === null) {
        return;
    }
    let direction = normalizeHorizontal(subtractVec(targetPosition, sourcePosition));
    if (direction[0] === 0 && direction[2] === 0) {
        return;
    }
    try {
        const current = api.getVelocity(target.id);
        api.setVelocity(
            target.id,
            current[0] + direction[0] * velocity,
            current[1],
            current[2] + direction[2] * velocity,
        );
    } catch (error) {
        reportGameApiError("push", error);
    }
}

function isGadgetId(id: string): id is GadgetId {
    return ["cloak", "door", "airhorn", "leash", "dagger", "rockets", "adrenaline"].indexOf(id) >= 0;
}

function activateGadget(state: PlayerState, id: GadgetId): void {
    if (!GADGETS.enabled || phase !== "playing" || state.downed) {
        return;
    }
    const definition: GadgetDefinition = GADGETS[id];
    const lastUsed = state.cooldowns[id] === undefined ? -100000 : state.cooldowns[id];
    if (clockMs - lastUsed < definition.cooldownMs) {
        sendPlayerMessage(state.id, id + " is still on cooldown.");
        return;
    }

    let destination: Vec3 | null = null;
    let leashTarget: PlayerState | null = null;
    if (id === "door") {
        destination = doorDestination(state);
        if (destination === null) {
            sendPlayerMessage(state.id, "Pocket Door needs a clear destination inside the arena.");
            return;
        }
    } else if (id === "leash") {
        leashTarget = nearestOtherPlayer(state, definition.rangeBlocks || 0);
        if (leashTarget === null) {
            sendPlayerMessage(state.id, "Leash needs another player in range.");
            return;
        }
    }

    if (!spendGems(state, definition.cost)) {
        return;
    }
    state.cooldowns[id] = clockMs;
    const duration = definition.durationMs || 0;

    if (id === "cloak") {
        state.cloakUntil = clockMs + duration;
        refreshVisuals(state);
        sendPlayerMessage(state.id, "Cloak active for " + Math.ceil(duration / 1000) + " seconds.");
    } else if (id === "door" && destination !== null) {
        teleport(state, destination);
        sendPlayerMessage(state.id, "Pocket Door used.");
    } else if (id === "airhorn") {
        const position = safePosition(state.id);
        try {
            api.broadcastSound(
                CONFIG.verified.sounds.airhorn,
                definition.soundVolume === undefined ? 0.8 : definition.soundVolume,
                definition.soundRate === undefined ? 1 : definition.soundRate,
                position === null ? undefined : { playerIdOrPos: position },
                state.id,
            );
        } catch (error) {
            reportGameApiError("airhorn sound", error);
        }
        if (position !== null) {
            const ids = playerIds();
            for (let i = 0; i < ids.length; i += 1) {
                const other = players[ids[i]];
                if (other.id === state.id) {
                    continue;
                }
                const otherPosition = safePosition(other.id);
                if (otherPosition !== null && distance3(position, otherPosition) <= (definition.radiusBlocks || 0)) {
                    pushPlayer(position, other, definition.velocity || 0);
                }
            }
        }
        sendPlayerMessage(state.id, "Airhorn used.");
    } else if (id === "leash" && leashTarget !== null) {
        const position = safePosition(state.id);
        const targetPosition = safePosition(leashTarget.id);
        if (position !== null && targetPosition !== null) {
            const direction = normalizeHorizontal(subtractVec(position, targetPosition));
            if (direction[0] !== 0 || direction[2] !== 0) {
                try {
                    const current = api.getVelocity(leashTarget.id);
                    api.setVelocity(
                        leashTarget.id,
                        current[0] + direction[0] * (definition.velocity || 0),
                        current[1],
                        current[2] + direction[2] * (definition.velocity || 0),
                    );
                } catch (error) {
                    reportGameApiError("leash", error);
                }
            }
        }
        sendPlayerMessage(state.id, "Leash used on " + playerName(leashTarget.id) + ".");
    } else if (id === "dagger") {
        state.daggerUntil = clockMs + duration;
        refreshVisuals(state);
        sendPlayerMessage(state.id, "Big Dagger active: double tag range.");
    } else if (id === "rockets" || id === "adrenaline") {
        state.speedBonus = definition.speedMultiplier || 1;
        state.speedUntil = clockMs + duration;
        refreshVisuals(state);
        sendPlayerMessage(state.id, id + " active for " + Math.ceil(duration / 1000) + " seconds.");
    }
}

function applyDash(state: PlayerState, direction: Vec3): void {
    if (clockMs - state.lastDashAt < MOVEMENT.dashCooldownMs) {
        return;
    }
    try {
        const current = api.getVelocity(state.id);
        api.setVelocity(
            state.id,
            current[0] + direction[0] * MOVEMENT.dashVelocity,
            current[1],
            current[2] + direction[2] * MOVEMENT.dashVelocity,
        );
        state.lastDashAt = clockMs;
    } catch (error) {
        reportGameApiError("dash", error);
    }
}

function dash(state: PlayerState): void {
    if (phase !== "playing" || state.downed) {
        return;
    }
    applyDash(state, facingDirection(state.id));
}

function lateralDash(state: PlayerState): void {
    if (phase !== "playing" || state.downed) {
        return;
    }
    let lateral = 0;
    if (state.leftHeld && !state.rightHeld) {
        lateral = -1;
    } else if (state.rightHeld && !state.leftHeld) {
        lateral = 1;
    } else if (state.leftHeld || state.rightHeld) {
        lateral = state.lastLateralDirection;
    }
    if (lateral === 0) {
        sendPlayerMessage(state.id, "Hold A or D while pressing Space for a lateral dash.");
        return;
    }
    const forward = facingDirection(state.id);
    const right = vec(-forward[2], 0, forward[0]);
    applyDash(state, scaleVec(right, lateral));
}

function brake(state: PlayerState): void {
    if (phase !== "playing" || state.downed || clockMs - state.lastBrakeAt < MOVEMENT.brakeCooldownMs) {
        return;
    }
    try {
        const current = api.getVelocity(state.id);
        api.setVelocity(state.id, 0, current[1], 0);
        state.lastBrakeAt = clockMs;
    } catch (error) {
        reportGameApiError("brake", error);
    }
}

function reviveNearest(reviverId: PlayerId, silent: boolean = false): void {
    if (phase !== "playing") {
        return;
    }
    const reviver = players[reviverId];
    if (!reviver || reviver.role !== "runner" || reviver.downed) {
        if (!silent) {
            sendPlayerMessage(reviverId, "Only an active Runner can revive.");
        }
        return;
    }
    if (clockMs - reviver.lastInteractAt < MOVEMENT.interactDebounceMs) {
        return;
    }
    const reviverPosition = safePosition(reviver.id);
    if (reviverPosition === null) {
        return;
    }
    let best: PlayerState | null = null;
    let bestDistance = RULES.reviveRangeBlocks;
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        const candidate = players[ids[i]];
        if (candidate.id === reviver.id || candidate.role !== "runner" || !candidate.downed) {
            continue;
        }
        const candidatePosition = safePosition(candidate.id);
        if (candidatePosition === null) {
            continue;
        }
        const distance = distance3(reviverPosition, candidatePosition);
        if (distance <= bestDistance) {
            best = candidate;
            bestDistance = distance;
        }
    }
    if (best === null) {
        if (!silent) {
            sendPlayerMessage(reviver.id, "No downed Runner is close enough to revive.");
        }
        return;
    }
    reviver.lastInteractAt = clockMs;
    best.downed = false;
    best.downedAt = 0;
    best.nextCheckpoint = 0;
    best.leftHeld = false;
    best.rightHeld = false;
    best.lastLateralDirection = 0;
    // A revive restarts the route, but being tagged still invalidates this lap.
    best.tagImmuneUntil = clockMs + RULES.tagImmunityMs;
    setPose(best, "standing");
    refreshVisuals(best);
    awardGems(reviver, RULES.reviveRewardGems);
    sendPlayerMessage(reviver.id, "Revived " + playerName(best.id) + ".");
    announce(playerName(best.id) + " was revived by " + playerName(reviver.id), UI.announcementMs.revive);
    updateAllUi(true);
}

export function handleButton(playerId: PlayerId, buttonId: string): void {
    const state = ensurePlayer(playerId);
    if (buttonId === "left" || buttonId === "right") {
        const direction: -1 | 1 = buttonId === "left" ? -1 : 1;
        if (buttonId === "left") {
            state.leftHeld = true;
        } else {
            state.rightHeld = true;
        }
        state.lastLateralDirection = direction;
        return;
    }
    if (buttonId === "start") {
        requestStart(playerId);
        return;
    }
    if (buttonId === "revive") {
        reviveNearest(playerId);
        return;
    }
    if (buttonId === "interact") {
        reviveNearest(playerId, true);
        return;
    }
    if (buttonId === "lateralDash") {
        lateralDash(state);
        return;
    }
    if (buttonId === "dash") {
        dash(state);
        return;
    }
    if (buttonId === "brake") {
        brake(state);
        return;
    }
    if (isGadgetId(buttonId)) {
        activateGadget(state, buttonId);
    }
}

export function handleButtonReleased(playerId: PlayerId, buttonId: string): void {
    const state = players[playerId];
    if (!state) {
        return;
    }
    if (buttonId === "left") {
        state.leftHeld = false;
    } else if (buttonId === "right") {
        state.rightHeld = false;
    }
}

export function handleAttemptAltAction(_playerId: PlayerId, _x: number | undefined, _y: number | undefined, _z: number | undefined, _block: string, targetEId: EntityId | null): "preventAction" | void {
    if (isManagedMesh(targetEId)) {
        return;
    }
    return "preventAction";
}

export function handleAltAction(playerId: PlayerId, _x: number | undefined, _y: number | undefined, _z: number | undefined, _block: string, targetEId: EntityId | null): void {
    const state = players[playerId];
    if (!state || clockMs - state.lastInteractAt < MOVEMENT.interactDebounceMs) {
        return;
    }
    if (targetEId !== null && targetEId === getShopMeshId()) {
        state.lastInteractAt = clockMs;
        showShopGuide(playerId);
    } else if (targetEId !== null && targetEId === getStartMeshId()) {
        state.lastInteractAt = clockMs;
        requestStart(playerId);
    }
}

export function handlePlayerDamagingOtherPlayer(
    attackingPlayer: PlayerId,
    damagedPlayer: PlayerId,
    _damageDealt: number,
    _withItem: string,
    _bodyPartHit: string,
    _damagerDbId: string | null,
): "preventDamage" {
    const attacker = players[attackingPlayer];
    const target = players[damagedPlayer];
    if (
        phase === "playing" &&
        attacker && attacker.role === "chaser" && !attacker.downed &&
        clockMs >= attacker.tagImmuneUntil &&
        target && target.role === "runner" && !target.downed &&
        clockMs >= target.tagImmuneUntil
    ) {
        const attackerPosition = safePosition(attacker.id);
        const targetPosition = safePosition(target.id);
        if (attackerPosition !== null && targetPosition !== null) {
            let range = RULES.attackRangeBlocks;
            if (clockMs < attacker.daggerUntil) {
                range *= GADGETS.dagger.tagRangeMultiplier;
            }
            if (
                distanceXZ(attackerPosition, targetPosition) <= range &&
                Math.abs(attackerPosition[1] - targetPosition[1]) <= RULES.tagVerticalToleranceBlocks
            ) {
                downRunner(target, attacker);
            }
        }
    }
    // This mode uses downs and conversion, never ordinary health depletion.
    return "preventDamage";
}

export function handleRespawnRequest(playerId: PlayerId): true | Vec3 {
    const state = players[playerId];
    if (!state) {
        return getLobbySpawn();
    }
    if (phase === "playing" && state.role === "chaser") {
        return getChaserSpawn();
    }
    if (phase === "playing" && state.role === "runner") {
        return getRunnerSpawn(Math.max(0, playerIds().indexOf(playerId)));
    }
    return getLobbySpawn();
}

export function handleTick(ms: number): void {
    if (!initialized) {
        initialize();
    }
    const step = typeof ms === "number" && isFinite(ms) && ms > 0 ? ms : CONFIG.verified.tickMs;
    clockMs += step;
    tickCount += 1;
    const worldReady = ensureWorld();
    if (!worldReady) {
        updateAllUi(false);
        return;
    }
    if (!worldPlacementDone) {
        placePlayersForReadyWorld();
    }
    expireEffects();

    if (phase === "lobby") {
        if (activeCount() < RULES.minPlayers || !RULES.autoStart) {
            phaseStartedAt = -1;
        } else {
            if (phaseStartedAt < 0) {
                phaseStartedAt = clockMs;
            }
            if (clockMs - phaseStartedAt >= RULES.lobbyStartDelayMs) {
                startCountdown();
            }
        }
    } else if (phase === "countdown") {
        if (activeCount() < RULES.minPlayers) {
            returnToLobby();
        } else if (clockMs - phaseStartedAt >= RULES.countdownMs) {
            startRound();
        }
    } else if (phase === "playing") {
        checkDownedTimeouts();
        if (tickCount % RULES.tagCheckEveryTicks === 0) {
            checkTags();
        }
        if (phase === "playing") {
            checkCheckpoints();
        }
        if (phase === "playing") {
            checkRoundTime();
        }
    } else if (phase === "ended") {
        if (clockMs - phaseStartedAt >= RULES.roundEndDelayMs) {
            if (activeCount() >= RULES.minPlayers) {
                startCountdown();
            } else {
                returnToLobby();
            }
        }
    }

    if (clockMs - lastSaveCheckAt >= CONFIG.estimate.persistence.saveIntervalMs) {
        flushDirtyPlayers(players);
        lastSaveCheckAt = clockMs;
    }
    updateAllUi(false);
}

export function handlePeriodicSave(): void {
    flushDirtyPlayers(players);
    lastSaveCheckAt = clockMs;
}

export function handleClose(_serverIsShuttingDown: boolean): void {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
        savePlayer(players[ids[i]]);
    }
    removeMeshes();
}

export function handleWorldAttemptChangeBlock(
    x: number,
    y: number,
    z: number,
    _fromBlock: string,
    _toBlock: string,
    initiatorDbId: string | null,
): "preventChange" | void {
    if (initiatorDbId !== null && isProtectedPosition(vec(x, y, z))) {
        return "preventChange";
    }
}

export function getDebugSnapshot(): {
    phase: Phase;
    chaserId: PlayerId | null;
    roundNumber: number;
    winnerId: PlayerId | null;
    players: PlayerState[];
} {
    const ids = playerIds();
    const snapshotPlayers: PlayerState[] = [];
    for (let i = 0; i < ids.length; i += 1) {
        snapshotPlayers.push(players[ids[i]]);
    }
    return { phase, chaserId, roundNumber, winnerId, players: snapshotPlayers };
}
