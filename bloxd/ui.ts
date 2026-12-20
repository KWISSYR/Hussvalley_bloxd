import { CONFIG } from "./config";
import { formatTime } from "./math";
import {
    getArenaMax,
    getArenaMin,
    getLobbyMax,
    getLobbyMin,
} from "./world";
import type { CustomButton, Phase, PlayerId, PlayerState, Vec3 } from "./types";

const RULES = CONFIG.estimate.rules;
const MOVEMENT = CONFIG.estimate.movement;
const UI = CONFIG.estimate.ui;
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
        let description = button.description || "";
        if (isGadgetButton(button.id)) {
            const gadget = CONFIG.estimate.gadgets[button.id as keyof typeof CONFIG.estimate.gadgets];
            if (typeof gadget === "object" && "cost" in gadget) {
                description += " — " + gadget.cost + " practice gems";
            }
        }
        buttons.push({
            id: button.id,
            icon: button.icon,
            keycode: button.keycode,
            description,
        });
    }
    return buttons;
}

function protectRect(playerId: PlayerId, minimum: Vec3, maximum: Vec3): void {
    try {
        api.setCantChangeBlockRect(playerId, minimum, maximum);
    } catch (error) {
        reportUiError(error);
    }
}

export function configurePlayer(playerId: PlayerId): void {
    try {
        api.setClientOptions(playerId, {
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
            customButtons: makeButtons(),
            touchscreenActionButton: UI.touchscreenActionText,
            lobbyLeaderboardInfo: UI.leaderboard,
            RightInfoText: "",
            middleTextUpper: "",
            crosshairText: "",
        });
    } catch (error) {
        reportUiError(error);
    }
    try {
        api.setClientOptions(playerId, {
            groundFrictionScale: MOVEMENT.groundFrictionScale,
            airFrictionScale: MOVEMENT.airFrictionScale,
            airMomentumConservation: MOVEMENT.airMomentumConservation,
            jumpAmount: MOVEMENT.jumpAmount,
        });
    } catch (error) {
        reportUiError(error);
    }
    try {
        api.clearInventory(playerId);
    } catch (error) {
        reportUiError(error);
    }
    protectRect(playerId, getArenaMin(), getArenaMax());
    protectRect(playerId, getLobbyMin(), getLobbyMax());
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
