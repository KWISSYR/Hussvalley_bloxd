import type { EntityId, PlayerId } from "@bloxd";

export type { EntityId, PlayerId };

export type Vec3 = [number, number, number];
export type Role = "lobby" | "runner" | "chaser";
export type Phase = "lobby" | "countdown" | "playing" | "ended";
export type GadgetId =
    | "cloak"
    | "door"
    | "airhorn"
    | "leash"
    | "dagger"
    | "rockets"
    | "adrenaline";

export interface CustomButton {
    id: string;
    icon: string;
    keycode: string;
    description?: string;
}

export interface PersistentStats {
    gems: number;
    wins: number;
    matches: number;
    totalCrossings: number;
}

export interface PlayerState extends PersistentStats {
    id: PlayerId;
    role: Role;
    roundCrossings: number;
    nextCheckpoint: number;
    lapClean: boolean;
    downed: boolean;
    downedAt: number;
    lastSafePosition: Vec3;
    lastCheckpointAt: number;
    tagImmuneUntil: number;
    speedUntil: number;
    speedBonus: number;
    cloakUntil: number;
    daggerUntil: number;
    leftHeld: boolean;
    rightHeld: boolean;
    lastLateralDirection: -1 | 0 | 1;
    lastDashAt: number;
    lastBrakeAt: number;
    lastInteractAt: number;
    cooldowns: Record<string, number>;
    dirty: boolean;
}

export interface GadgetDefinition {
    cost: number;
    cooldownMs: number;
    durationMs?: number;
    opacity?: number;
    distanceBlocks?: number;
    minDistanceBlocks?: number;
    radiusBlocks?: number;
    velocity?: number;
    rangeBlocks?: number;
    speedMultiplier?: number;
    tagRangeMultiplier?: number;
    soundVolume?: number;
    soundRate?: number;
}
