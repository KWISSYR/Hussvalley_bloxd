import type { EntityId, PlayerId, Vec3 } from "./types";
import {
    handleAltAction,
    handleAttemptAltAction,
    handleButton,
    handleButtonReleased,
    handleClose,
    handleJoin,
    handleLeave,
    handlePeriodicSave,
    handlePlayerDamagingOtherPlayer,
    handleRespawnRequest,
    handleTick,
    handleWorldAttemptChangeBlock,
    initialize,
} from "./game";

// Callbacks must be assigned here, in index.ts. Do not move them into imported modules.
tick = (ms: number): void => handleTick(ms);
onClose = (serverIsShuttingDown: boolean): void => handleClose(serverIsShuttingDown);
onPlayerJoin = (playerId: PlayerId): void => handleJoin(playerId);
onPlayerLeave = (playerId: PlayerId): void => handleLeave(playerId);
onRespawnRequest = (playerId: PlayerId): true | Vec3 => handleRespawnRequest(playerId);
onPlayerPressedButton = (playerId: PlayerId, buttonId: string): void => handleButton(playerId, buttonId);
onPlayerReleasedButton = (playerId: PlayerId, buttonId: string): void => handleButtonReleased(playerId, buttonId);
onTouchscreenActionButton = (playerId: PlayerId, touchDown: boolean): void => {
    if (touchDown) {
        handleButton(playerId, "revive");
    }
};
onPlayerAttemptAltAction = (
    playerId: PlayerId,
    x: number | undefined,
    y: number | undefined,
    z: number | undefined,
    block: string,
    targetEId: EntityId | null,
): "preventAction" | void => handleAttemptAltAction(playerId, x, y, z, block, targetEId);
onPlayerAltAction = (
    playerId: PlayerId,
    x: number | undefined,
    y: number | undefined,
    z: number | undefined,
    block: string,
    targetEId: EntityId | null,
): void => handleAltAction(playerId, x, y, z, block, targetEId);
onPlayerAttemptChangeBlock = (): "preventChange" => "preventChange";
onPlayerDamagingOtherPlayer = (
    attackingPlayer: PlayerId,
    damagedPlayer: PlayerId,
    damageDealt: number,
    withItem: string,
    bodyPartHit: string,
    damagerDbId: string | null,
): "preventDamage" => handlePlayerDamagingOtherPlayer(
    attackingPlayer,
    damagedPlayer,
    damageDealt,
    withItem,
    bodyPartHit,
    damagerDbId,
);
onWorldAttemptChangeBlock = (
    x: number,
    y: number,
    z: number,
    fromBlock: string,
    toBlock: string,
    initiatorDbId: string | null,
): "preventChange" | void => handleWorldAttemptChangeBlock(x, y, z, fromBlock, toBlock, initiatorDbId);
onAttemptKillPlayer = (): "preventDeath" => "preventDeath";
doPeriodicSave = (): void => handlePeriodicSave();

// Set up players who were already in the lobby when World Code was loaded.
initialize();
