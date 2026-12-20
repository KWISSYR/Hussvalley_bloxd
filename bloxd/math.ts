import type { Vec3 } from "./types";

export function vec(x: number, y: number, z: number): Vec3 {
    return [x, y, z];
}

export function cloneVec(value: Vec3): Vec3 {
    return [value[0], value[1], value[2]];
}

export function addVec(a: Vec3, b: Vec3): Vec3 {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function subtractVec(a: Vec3, b: Vec3): Vec3 {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scaleVec(value: Vec3, scale: number): Vec3 {
    return [value[0] * scale, value[1] * scale, value[2] * scale];
}

export function distanceXZ(a: Vec3, b: Vec3): number {
    const dx = a[0] - b[0];
    const dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dz * dz);
}

export function distance3(a: Vec3, b: Vec3): number {
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    const dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function normalizeHorizontal(value: Vec3): Vec3 {
    const length = Math.sqrt(value[0] * value[0] + value[2] * value[2]);
    if (length < 0.0001) {
        return [0, 0, 0];
    }
    return [value[0] / length, 0, value[2] / length];
}

export function clamp(value: number, minimum: number, maximum: number): number {
    return Math.max(minimum, Math.min(maximum, value));
}

export function withinRect(point: Vec3, minimum: Vec3, maximum: Vec3): boolean {
    return (
        point[0] >= minimum[0] && point[0] <= maximum[0] &&
        point[1] >= minimum[1] && point[1] <= maximum[1] &&
        point[2] >= minimum[2] && point[2] <= maximum[2]
    );
}

export function formatTime(milliseconds: number): string {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
}
