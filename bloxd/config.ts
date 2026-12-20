import { vec } from "./math";
import type { CustomButton } from "./types";

/*
 * The two top-level groups are the source audit for this project.
 *
 * verified: values copied from the official Bloxd API reference or asset list.
 * estimate: gameplay/map tuning chosen for this implementation. These are not
 * claims about Huss Valley's unpublished Roblox values. Change them here, not
 * throughout the game modules.
 */
export const CONFIG = {
    verified: {
        tickMs: 50,
        defaultSpeedMultiplier: 1,
        defaultMaxHealth: 100,
        nonPhysicsEntityLimit: 400,
        physicsEntityLimit: 100,
        nearestMeshLimitPerKind: 100,
        codeCharacterLimit: 512000,
        sounds: {
            airhorn: "carHorn",
        } as const,
        blocks: {
            floor: "Stone Bricks",
            wall: "Stone Bricks",
            checkpoint: "Block of Gold",
            start: "Lime Wool",
            lobby: "Blue Wool",
        } as const,
    },
    estimate: {
        apiSafety: {
            // Defensive implementation budgets, not published Bloxd limits.
            // Keep each structured API argument small enough for the engine.
            maxClientOptionJsonChars: 1000,
            maxBlockRectBlocks: 256,
        },
        world: {
            // A private test world is recommended: these rectangles are replaced.
            arenaMin: vec(1000, 64, 1000),
            arenaSize: vec(32, 6, 32),
            lobbyMin: vec(1040, 64, 1000),
            lobbySize: vec(32, 6, 32),
            lobbySpawnOffset: vec(15, 1, 15),
            shopOffset: vec(10, 1, 15),
            startOffset: vec(20, 0.15, 15),
            chaserSpawnOffset: vec(15, 1, 15),
            runnerSpawnOffsets: [
                vec(8, 1, 8),
                vec(23, 1, 8),
                vec(23, 1, 23),
                vec(8, 1, 23),
            ],
            checkpointOffsets: [
                vec(5, 1, 5),
                vec(26, 1, 15),
                vec(15, 1, 26),
            ],
            checkpointRadiusBlocks: 2.25,
            checkpointVerticalToleranceBlocks: 3,
            wallBaseOffset: 1,
            meshGroundOffset: 0.15,
            teleportMarginBlocks: 1,
            meshes: {
                checkpoint: { width: 2.5, height: 0.15, depth: 2.5, color: [255, 215, 0] },
                start: {
                    width: 3,
                    height: 0.15,
                    depth: 3,
                    color: [80, 255, 80],
                    playingColor: [255, 80, 80],
                    endedColor: [255, 215, 0],
                },
                shop: { size: 1 },
            },
        },
        rules: {
            minPlayers: 2,
            softMaxPlayers: 3,
            maxPlayers: 4,
            crossingsToWin: 3,
            autoStart: true,
            lobbyStartDelayMs: 10000,
            countdownMs: 5000,
            roundEndDelayMs: 10000,
            roundTimeLimitMs: 300000,
            tagCheckEveryTicks: 3,
            proximityTagEnabled: true,
            tagRangeBlocks: 1.35,
            attackRangeBlocks: 2.25,
            tagVerticalToleranceBlocks: 2,
            tagImmunityMs: 2000,
            downedTimeoutMs: 8000,
            reviveRangeBlocks: 3,
            checkpointCooldownMs: 1000,
            startingGems: 1500,
            crossingRewardGems: 100,
            reviveRewardGems: 100,
            tagRewardGems: 50,
            winRewardGems: 500,
        },
        movement: {
            chaserSpeedMultiplier: 1.12,
            runnerSpeedMultiplier: 1,
            downedSpeedMultiplier: 0.25,
            // Velocity units are Bloxd engine units; they are not Roblox studs.
            dashVelocity: 12,
            dashCooldownMs: 2500,
            brakeCooldownMs: 1000,
            // Estimated momentum tuning; Bloxd's defaults are 1, 1, false, and 8.
            groundFrictionScale: 0.85,
            airFrictionScale: 0.95,
            airMomentumConservation: true,
            jumpAmount: 0,
            interactDebounceMs: 800,
            fallbackFacing: vec(0, 0, -1),
        },
        persistence: {
            namespace: "hussvalley.classic",
            includeVariationInKeys: true,
            saveIntervalMs: 30000,
            respawnSeconds: 2,
        },
        gadgets: {
            enabled: true,
            cloak: {
                cost: 1000,
                durationMs: 3000,
                cooldownMs: 15000,
                opacity: 0.35,
            },
            door: {
                cost: 400,
                cooldownMs: 6000,
                distanceBlocks: 6,
                minDistanceBlocks: 1,
            },
            airhorn: {
                cost: 1000,
                cooldownMs: 20000,
                radiusBlocks: 6,
                velocity: 8,
                soundVolume: 0.8,
                soundRate: 1,
            },
            leash: {
                cost: 1200,
                cooldownMs: 15000,
                rangeBlocks: 6,
                velocity: 8,
            },
            dagger: {
                cost: 900,
                durationMs: 5000,
                cooldownMs: 20000,
                tagRangeMultiplier: 2,
            },
            rockets: {
                cost: 850,
                durationMs: 5000,
                cooldownMs: 20000,
                speedMultiplier: 1.35,
            },
            adrenaline: {
                // The fan guide gives a duration, but no authoritative price.
                cost: 500,
                durationMs: 5000,
                cooldownMs: 20000,
                speedMultiplier: 1.5,
            },
        },
        ui: {
            hudRefreshEveryTicks: 10,
            leaderboardRefreshEveryTicks: 20,
            touchscreenActionText: "Revive",
            leaderboard: {
                crossings: { displayName: "Clean laps", sortPriority: 0, sortOrder: "descending" },
                wins: { displayName: "Wins", sortPriority: 1, sortOrder: "descending" },
                gems: { displayName: "Gems", sortPriority: 2, sortOrder: "descending" },
                name: { displayName: "Player", sortPriority: 3, sortOrder: "ascending" },
                role: { displayName: "Role", sortPriority: 4, sortOrder: "ascending" },
            } as const,
            leaderboardColors: {
                lobby: "gray",
                runner: "aqua",
                chaser: "red",
                downed: "yellow",
            },
            entityColors: {
                default: "default",
                runner: "aqua",
                chaser: "red",
                downed: "yellow",
                dagger: "orange",
            } as const,
            announcementMs: {
                roleChange: 3000,
                conversion: 4000,
                revive: 2500,
                roundStart: 3000,
                tag: 3000,
            },
            buttons: [
                { id: "start", icon: "play", keycode: "KeyH", description: "Start or restart a round" },
                { id: "left", icon: "arrow-left", keycode: "KeyA", description: "Hold for a left lateral dash" },
                { id: "right", icon: "arrow-right", keycode: "KeyD", description: "Hold for a right lateral dash" },
                { id: "lateralDash", icon: "bolt", keycode: "Space", description: "Dash sideways while holding A or D" },
                { id: "interact", icon: "user-plus", keycode: "KeyE", description: "Interact or revive a nearby Runner" },
                { id: "dash", icon: "bolt", keycode: "KeyQ", description: "Camera-direction dash fallback" },
                { id: "brake", icon: "stopwatch", keycode: "KeyX", description: "Instant stop; supported fallback for Alt" },
                { id: "revive", icon: "user-plus", keycode: "KeyR", description: "Revive a nearby downed Runner" },
                { id: "cloak", icon: "user-secret", keycode: "Digit1", description: "Cloak for 3 seconds" },
                { id: "door", icon: "door-open", keycode: "Digit2", description: "Pocket Door: short teleport" },
                { id: "airhorn", icon: "volume", keycode: "Digit3", description: "Airhorn and nearby push" },
                { id: "leash", icon: "link", keycode: "Digit4", description: "Pull the nearest player" },
                { id: "dagger", icon: "crosshairs", keycode: "Digit5", description: "Double tag range for 5 seconds" },
                { id: "rockets", icon: "boot", keycode: "Digit6", description: "Rocket Shoes speed for 5 seconds" },
                { id: "adrenaline", icon: "zap", keycode: "Digit7", description: "Adrenaline speed for 5 seconds" },
            ] as CustomButton[],
        },
    },
};

export const VERIFIED_CONFIG = CONFIG.verified;
export const ESTIMATED_CONFIG = CONFIG.estimate;
