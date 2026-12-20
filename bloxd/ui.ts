import { CONFIG } from "./config";
import { formatTime } from "./math";
import type { CustomButton, Phase, PlayerId, PlayerState } from "./types";

const RULES = CONFIG.estimate.rules;
const MOVEMENT = CONFIG.estimate.movement;
const UI = CONFIG.estimate.ui;
const API_SAFETY = CONFIG.estimate.apiSafety;
type ClientOptionsPayload = Parameters<typeof api.setClientOptions>[1];
let uiErrorLogged = false;

function reportUiError(error: unknown): void {
    if (uiErrorLogged) {
        return;
    }
    uiErrorLogged = true;
    try {
        api.log("Huss Valley: UI API fallback: " + error);
    } catch (_error) {
        // Logging is best-effort; gameplay must continue without it.
    }
}

function isGadgetButton(id: string): boolean {
    return ["cloak", "door", "airhorn", "leash", "dagger", "rockets", "adrenaline"].indexOf(id) >= 0;
}

function makeButtons(): CustomButton[] {
    const buttons: CustomButton[] = [];
    const configuredButtons = UI.buttons;
    for (let i = 0; i < configuredButtons.length; i += 1) {
        const button = configuredButtons[i];
        if (isGadgetButton(button.id) && !CONFIG.estimate.gadgets.enabled) {
            continue;
        }
        // Descriptions make this array grow beyond a safe engine argument.
        // Keep the full control guide in config.ts/README instead of sending it
        // as button tooltips on every player join.
        buttons.push({
            id: button.id,
            icon: button.icon,
            keycode: button.keycode,
        });
    }
    return buttons;
}

function setClientOptionsSafely(playerId: PlayerId, options: ClientOptionsPayload): void {
    let serialized = "";
    try {
        serialized = JSON.stringify([playerId, options]) || "";
    } catch (error) {
        reportUiError(error);
        return;
    }
    // This is a defensive implementation budget, not a claimed official limit.
    // Refuse an unexpectedly large payload before the engine can abort init.
    if (serialized.length > API_SAFETY.maxClientOptionJsonChars) {
        reportUiError("client options argument skipped: " + serialized.length + " characters");
        return;
    }
    try {
        api.setClientOptions(playerId, options);
    } catch (error) {
        reportUiError(error);
    }
}

export function configurePlayer(playerId: PlayerId): void {
    // Send partial option objects separately so no single argument contains
    // the buttons, leaderboard schema, and base options together.
    setClientOptionsSafely(playerId, {
        canChange: false,
        creative: false,
        canCraft: false,
        canPickUpItems: false,
        fallDamage: false,
        canAltAction: true,
        useInventory: false,
        useFullInventory: false,
        autoRespawn: true,
        secsToRespawn: CONFIG.estimate.persistence.respawnSeconds,
        useRespawnButton: true,
        respawnButtonText: "Return to arena",
        usePlayAgainButton: false,
        maxHealth: CONFIG.verified.defaultMaxHealth,
        speedMultiplier: CONFIG.verified.defaultSpeedMultiplier,
        touchscreenActionButton: UI.touchscreenActionText,
        RightInfoText: "",
        middleTextUpper: "",
        crosshairText: "",
    });
    setClientOptionsSafely(playerId, { customButtons: makeButtons() });
    setClientOptionsSafely(playerId, { lobbyLeaderboardInfo: UI.leaderboard });
    setClientOptionsSafely(playerId, {
        groundFrictionScale: MOVEMENT.groundFrictionScale,
        airFrictionScale: MOVEMENT.airFrictionScale,
        airMomentumConservation: MOVEMENT.airMomentumConservation,
        jumpAmount: MOVEMENT.jumpAmount,
    });
    try {
        api.clearInventory(playerId);
    } catch (error) {
        reportUiError(error);
    }
    // Protection is enforced by the global attempt-change callbacks in
    // index.ts/game.ts. Do not register large per-player protection zones here.
}

export function updateLeaderboardRow(player: PlayerState): void {
    try {
        const role = player.downed ? "Downed" : player.role === "chaser" ? "Chaser" : player.role === "runner" ? "Runner" : "Lobby";
        const name = api.getEntityName(player.id) || "Player";
        const values = {
            name,
            role,
            crossings: player.roundCrossings,
            wins: player.wins,
            gems: Math.floor(player.gems),
        };
        // LobbyLeaderboardValues is Record<string, string | number | CustomTextStyling>.
        api.setTargetedPlayerSettingForEveryone(player.id, "lobbyLeaderboardValues", values, true);
        const color = player.downed
            ? UI.leaderboardColors.downed
            : player.role === "chaser"
                ? UI.leaderboardColors.chaser
                : player.role === "runner"
                    ? UI.leaderboardColors.runner
                    : UI.leaderboardColors.lobby;
        api.setTargetedPlayerSettingForEveryone(player.id, "colorInLobbyLeaderboard", color, true);
    } catch (error) {
        reportUiError(error);
    }
}

export function clearLeaderboardRow(playerId: PlayerId): void {
    try {
        api.setTargetedPlayerSettingForEveryone(playerId, "lobbyLeaderboardValues", {}, true);
        api.setTargetedPlayerSettingForEveryone(playerId, "colorInLobbyLeaderboard", "", true);
    } catch (error) {
        reportUiError(error);
    }
}

export function updatePlayerUi(
    player: PlayerState,
    phase: Phase,
    now: number,
    phaseStartedAt: number,
    announcementText: string,
    announcementUntil: number,
): void {
    let roleText = "Lobby";
    if (player.downed) {
        roleText = "Downed";
    } else if (player.role === "chaser") {
        roleText = "Chaser";
    } else if (player.role === "runner") {
        roleText = "Runner";
    }

    let status = "Press H to start";
    if (phase === "countdown") {
        status = "Starts in " + formatTime(phaseStartedAt + CONFIG.estimate.rules.countdownMs - now);
    } else if (phase === "playing") {
        const elapsed = now - phaseStartedAt;
        const remaining = CONFIG.estimate.rules.roundTimeLimitMs - elapsed;
        if (player.role === "chaser") {
            status = "Chase! Time " + formatTime(remaining);
        } else {
            status = "Lap " + player.roundCrossings + "/" + RULES.crossingsToWin +
                " | Next pad " + (player.nextCheckpoint + 1) + " | Time " + formatTime(remaining);
        }
    } else if (phase === "ended") {
        status = "Round over | Next round soon";
    }

    try {
        api.setClientOption(player.id, "RightInfoText", roleText + " | " + status + " | Gems " + Math.floor(player.gems));
        api.setClientOption(player.id, "middleTextUpper", now < announcementUntil ? announcementText : "");
        api.setClientOption(
            player.id,
            "crosshairText",
            player.downed ? "Downed — a nearby Runner can press E or R" : phase === "lobby" ? "Press H to start" : "",
        );
    } catch (error) {
        reportUiError(error);
    }
}

export function broadcastAnnouncement(text: string): void {
    let ids: PlayerId[];
    try {
        ids = api.getPlayerIds();
    } catch (error) {
        reportUiError(error);
        return;
    }
    for (let i = 0; i < ids.length; i += 1) {
        try {
            api.setClientOption(ids[i], "middleTextUpper", text);
        } catch (error) {
            reportUiError(error);
        }
    }
}

export function sendPlayerMessage(playerId: PlayerId, text: string): void {
    try {
        api.sendMessage(playerId, text);
    } catch (error) {
        reportUiError(error);
    }
}

export function showShopGuide(playerId: PlayerId): void {
    sendPlayerMessage(playerId, "Huss Valley practice shop — gems are earned in this world; no real-money purchases.");
    sendPlayerMessage(playerId, "1 Cloak | 2 Pocket Door | 3 Airhorn | 4 Leash | 5 Big Dagger | 6 Rocket Shoes | 7 Adrenaline");
    sendPlayerMessage(playerId, "Space + A/D lateral dash | E/R revive | X instant stop | Q camera dash | H start/restart.");
    sendPlayerMessage(playerId, "X is the supported stop fallback; World Code cannot capture a raw Alt key binding. Prices are in config.ts.");
}
