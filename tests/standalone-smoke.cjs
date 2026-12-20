const assert = require("node:assert/strict");

const ids = ["p1", "p2", "p3"];
const positions = new Map(ids.map((id) => [id, [1055, 65, 1015]]));
const velocities = new Map(ids.map((id) => [id, [0, 0, 0]]));
const poses = new Map();
const db = new Map();
const calls = { blocks: 0, meshes: 0, saves: 0 };
let nextMesh = 1;

global.api = {
    getPlayerIds: () => ids.slice(),
    getEntityName: (id) => id,
    getPosition: (id) => (positions.get(id) || [0, 65, 0]).slice(),
    setPosition: (id, x, y, z) => positions.set(id, Array.isArray(x) ? x.slice() : [x, y, z]),
    getPlayerFacingInfo: () => ({ camPos: [0, 0, 0], dir: [1, 0, 0], angleDir: [0, 0, 0], moveHeading: 0 }),
    getVelocity: (id) => (velocities.get(id) || [0, 0, 0]).slice(),
    setVelocity: (id, x, y, z) => velocities.set(id, [x, y, z]),
    getPlayerDbValue: (id, key) => db.has(id + "|" + key) ? db.get(id + "|" + key) : null,
    setPlayerDbValue: (id, key, value) => {
        db.set(id + "|" + key, value);
        calls.saves += 1;
    },
    getVariation: () => "default",
    setClientOptions: () => {},
    setClientOption: () => {},
    clearInventory: () => {},
    setCantChangeBlockRect: () => {},
    setHealth: () => {},
    setPlayerPose: (id, pose) => poses.set(id, pose),
    setTargetedPlayerSettingForEveryone: () => {},
    log: () => {},
    setMaxPlayers: () => {},
    setBlockRect: () => { calls.blocks += 1; },
    attemptCreateMeshEntity: () => {
        calls.meshes += 1;
        return "mesh-" + nextMesh++;
    },
    updateMeshEntity: () => {},
    deleteMeshEntity: () => true,
    getBlock: () => "Air",
    getBlockSolidity: () => false,
    broadcastSound: () => {},
    sendMessage: () => {},
};

const callbackNames = [
    "tick",
    "onClose",
    "onPlayerJoin",
    "onPlayerLeave",
    "onRespawnRequest",
    "onPlayerPressedButton",
    "onPlayerReleasedButton",
    "onTouchscreenActionButton",
    "onPlayerAttemptAltAction",
    "onPlayerAltAction",
    "onPlayerAttemptChangeBlock",
    "onPlayerDamagingOtherPlayer",
    "onWorldAttemptChangeBlock",
    "onAttemptKillPlayer",
    "doPeriodicSave",
];
for (const name of callbackNames) {
    globalThis[name] = undefined;
}

require("../standalone/HussValley.classic.js");

for (const name of callbackNames) {
    assert.equal(typeof globalThis[name], "function", name + " was not registered");
}
assert.deepEqual(positions.get("p1"), [1055, 65, 1015]);
assert.equal(calls.blocks, 10);
assert.equal(calls.meshes, 5);

globalThis.onPlayerPressedButton("p1", "start");
for (let i = 0; i < 102; i += 1) {
    globalThis.tick(50);
}
assert.deepEqual(positions.get("p1"), [1015, 65, 1015]);

velocities.set("p2", [0, 4, 0]);
globalThis.onPlayerPressedButton("p2", "right");
globalThis.onPlayerPressedButton("p2", "lateralDash");
assert.deepEqual(velocities.get("p2"), [0, 4, 12]);
globalThis.onPlayerReleasedButton("p2", "right");

for (let i = 0; i < 41; i += 1) {
    globalThis.tick(50);
}
positions.set("p1", [1010, 65, 1010]);
positions.set("p2", [1011, 65, 1010]);
assert.equal(
    globalThis.onPlayerDamagingOtherPlayer("p1", "p2", 20, "fist", "body", "db-p1"),
    "preventDamage",
);
assert.equal(poses.get("p2"), "sleeping");

assert.equal(
    globalThis.onWorldAttemptChangeBlock(1000, 64, 1000, "Air", "Stone Bricks", "player-db"),
    "preventChange",
);
assert.equal(
    globalThis.onWorldAttemptChangeBlock(1000, 64, 1000, "Air", "Stone Bricks", null),
    undefined,
);

globalThis.onPlayerLeave("p2");
assert.ok(db.has("p2|hussvalley.classic.default.gems"));
assert.ok(calls.saves > 0);

console.log("STANDALONE SMOKE OK", JSON.stringify({ callbacks: callbackNames.length, ...calls }));
