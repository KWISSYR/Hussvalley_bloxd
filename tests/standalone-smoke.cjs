const assert = require("node:assert/strict");

const ids = ["p1", "p2", "p3"];
const positions = new Map(ids.map((id) => [id, [1055, 65, 1015]]));
const velocities = new Map(ids.map((id) => [id, [0, 0, 0]]));
const poses = new Map();
const db = new Map();
const calls = { blocks: 0, meshes: 0, saves: 0 };
const clientOptions = [];
const blockRects = [];
const writtenBlocks = new Set();
let protectedRectCalls = 0;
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
    setClientOptions: (playerId, options) => {
        clientOptions.push({ playerId, options, argumentSize: JSON.stringify([playerId, options]).length });
    },
    setClientOption: () => {},
    clearInventory: () => {},
    setCantChangeBlockRect: () => {
        protectedRectCalls += 1;
    },
    setHealth: () => {},
    setPlayerPose: (id, pose) => poses.set(id, pose),
    setTargetedPlayerSettingForEveryone: () => {},
    log: () => {},
    setMaxPlayers: () => {},
    setBlockRect: (minimum, maximum, blockName) => {
        calls.blocks += 1;
        const low = [0, 1, 2].map((axis) => Math.min(minimum[axis], maximum[axis]));
        const high = [0, 1, 2].map((axis) => Math.max(minimum[axis], maximum[axis]));
        const volume = (high[0] - low[0] + 1) * (high[1] - low[1] + 1) * (high[2] - low[2] + 1);
        blockRects.push({ low, high, volume, blockName });
        for (let x = low[0]; x <= high[0]; x += 1) {
            for (let y = low[1]; y <= high[1]; y += 1) {
                for (let z = low[2]; z <= high[2]; z += 1) {
                    writtenBlocks.add(x + "," + y + "," + z);
                }
            }
        }
    },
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
assert.ok(calls.blocks >= 10, "world construction did not run");
assert.equal(calls.meshes, 5);

// These are defensive test budgets, not claims about a published Bloxd limit.
// Report both old failure modes together so one cannot hide the other.
const oversizedClientOptions = clientOptions
    .filter(({ argumentSize }) => argumentSize > 1000)
    .map(({ argumentSize }) => argumentSize);
const oversizedBlockRects = blockRects
    .filter(({ volume }) => volume > 256)
    .map(({ volume }) => volume);
assert.deepEqual(
    { clientOptions: oversizedClientOptions, blockRects: oversizedBlockRects },
    { clientOptions: [], blockRects: [] },
    "oversized API arguments",
);
assert.equal(protectedRectCalls, 0, "large per-player protection rectangles must not be registered");
assert.ok(
    clientOptions.some(({ options }) => options.canChange === false && options.creative === false),
    "the critical client restrictions were not sent",
);
assert.ok(
    clientOptions.some(({ options }) => options.lobbyLeaderboardInfo),
    "the leaderboard schema was not sent",
);
const buttonIds = new Set();
for (const { options } of clientOptions) {
    for (const button of options.customButtons || []) {
        buttonIds.add(button.id);
    }
}
assert.deepEqual(Array.from(buttonIds).sort(), [
    "adrenaline", "airhorn", "brake", "cloak", "dagger", "dash", "door",
    "interact", "lateralDash", "leash", "left", "revive", "right", "rockets", "start",
]);
// Two 32x6x32 boxes: 1,024 floor blocks plus 620 unique wall blocks each.
assert.equal(writtenBlocks.size, 3288, "rectangle batching changed the constructed geometry");
assert.equal(globalThis.onPlayerAttemptChangeBlock(), "preventChange");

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
