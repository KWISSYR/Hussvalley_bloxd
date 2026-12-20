# Complete delivery contents

Generated from the workspace on 2026-12-20 UTC. Each section below reproduces the complete file contents without truncation. These files are delivery views; Bloxd imports only the TypeScript entry or the standalone JavaScript entry, never this document.

The complete contents of `docs/FULL_SOURCE.md` are the document you are reading; it is not recursively embedded inside itself.

## `README.md`

````markdown
# Huss Valley–style Bloxd World Code

This repository contains a complete, editable Bloxd World Code implementation of a classic-style tag game, plus a standalone JavaScript fallback. It is an original implementation inspired by Huss Valley–style play, not an official Huss Valley release and not a Roblox port.

## Deliverables

- `bloxd/` — eight TypeScript source files. `index.ts` is the World Code entry file and owns every callback assignment.
- `standalone/HussValley.classic.js` — the same implementation bundled into one import-free JavaScript file for editors or clients where relative imports are a problem.
- `tests/standalone-smoke.cjs` — a dependency-free mocked-API smoke test for the standalone file.
- `docs/FULL_SOURCE.md` — complete contents of the guide, runtime source, standalone fallback, and smoke test.
- This `README.md` — setup, source audit, tuning labels, limitations, and manual test plan.

No Cash, Stars, Bounty, Hero/Chicken choice, Rescue Kit, or other newer/uncertain Huss Valley mechanic is presented as implemented. The shop uses custom **practice gems** stored in the player database; it is not a real-money shop and is not Bloxd's currency system.

## Quick start

Use a private test world and back up any existing blocks first. World construction replaces the two rectangles listed below.

### Option A: upload the TypeScript files

1. Open World Code as the world owner with **F8**.
2. Use `index.ts` as the entry file. Add the other seven files with the exact names `types.ts`, `math.ts`, `config.ts`, `persistence.ts`, `world.ts`, `ui.ts`, and `game.ts` in the same directory.
3. Copy the complete contents of those files from `docs/FULL_SOURCE.md` or directly from `bloxd/`.
4. Keep the relative `import`/`export` statements unchanged. Bloxd documents TypeScript, `@bloxd` type imports, multiple files, and entry-file callbacks; the exact editor resolver still needs an in-game load check.
5. Save and reload World Code. Check the editor Console for import, type, or runtime errors.
6. Do not also upload the standalone file as another entry file. Use either this option or Option B, not both.

### Option B: upload only the standalone JavaScript

1. Open World Code with **F8** and use `index.js` as the entry file.
2. Replace its entire contents with the complete contents of `standalone/HussValley.classic.js`.
3. Remove or disable other World Code files and callbacks so initialization is not run twice.
4. Save and reload. This file has no relative imports and no Node, browser, network, or storage API dependency, but it still requires an actual Bloxd runtime check.

### First in-game checks

- The arena and lobby should appear after their chunks load. Construction retries while a checked corner is `Unloaded`.
- Five mesh entities are requested: three checkpoint boxes, one start box, and one shop Person mesh. A mesh-budget failure is logged and does not stop the game loop.
- With fewer than two players, automatic start does not begin a round. Press **H** to request a start; the requesting player receives the minimum-player message.
- With two or three players, **H** starts the five-second countdown. Automatic start uses a ten-second lobby delay when enabled in `config.ts`.
- Test both the multi-file and standalone forms in the actual Bloxd client before publishing. The local mocks are not proof of client compatibility.

### Startup argument hardening

Initialization now avoids two risky API shapes: the combined client-options payload is split into small groups, and large block rectangles are recursively divided into writes of at most 256 blocks. The full `[playerId, options]` argument list is checked against a defensive 1,000-character budget before `setClientOptions` is called. These are implementation safeguards, **not documented Bloxd limits**.

The custom-button payload contains only `id`, `icon`, and `keycode`; the longer descriptions remain in `config.ts` and this guide instead of being sent as button tooltips. Large per-player `setCantChangeBlockRect` registrations are no longer used. The supplied startup screenshot did not include a stack trace, so the exact original failing argument remains unconfirmed. If the error persists, capture the Details/stack trace and test the standalone file separately in a private world.

## Implemented classic-style rules

These are the rules implemented by this repository, not claims about unpublished official Huss Valley rules.

1. A round starts with exactly one Chaser and all other players as Runners.
2. Each Runner has three ordered checkpoints. Visiting them in order records one clean lap. A Runner needs three clean laps to win the round.
3. A tag can come from the chaser's player-damage callback or from the configurable proximity fallback. A tag downs the Runner instead of killing them.
4. A downed Runner's current lap is invalidated. After a revive, the route restarts at checkpoint 1 and the lap remains unclean; reviving does not erase the tag penalty.
5. A nearby active Runner can revive with **E** or **R**. The touchscreen action button also requests a revive.
6. If the downed timeout expires, that Runner becomes the Chaser and the previous Chaser becomes a Runner. Temporary speed, cloak, dagger, and lateral-input state is cleared.
7. The round ends when a Runner records three clean laps, or at the five-minute time limit. At the time limit, the unique Runner with the most clean laps wins; a tie is a draw.
8. If there are not enough players, the round is settled or returned to the lobby. If the Chaser leaves during a round with enough players remaining, a replacement Chaser is selected.
9. Matches, wins, total clean laps, and practice gems are saved per player. The leaderboard shows current-lobby rows only.

The per-Runner win rule and role-swap conversion are explicit implementation choices. They are not represented as verified official Huss Valley team rules.

## Controls

| Input | Implemented action | Notes |
| --- | --- | --- |
| WASD / Bloxd movement | Move with the configured momentum tuning | Bloxd remains responsible for ordinary movement and collision. |
| Hold **A** or **D**, then **Space** | Camera-relative lateral dash | A/D custom-button press and release callbacks track the held direction. Space retains its normal action unless the client's jump binding/amount prevents it. |
| **Q** | Camera-direction dash fallback | Useful if a client does not deliver the A/D custom-button callbacks. |
| **X** | Instant horizontal stop, preserving vertical velocity | Supported fallback for the requested Huss Valley Alt stop. |
| **E** | Revive a nearby downed Runner; normal alt-action interaction is also handled for start/shop meshes | E can produce both a custom-button callback and an alt-action callback; successful revives are debounced. |
| **R** | Revive a nearby downed Runner | Alternative revive binding. |
| Touchscreen action button | Revive request | Requires the `touchscreenActionButton` client option, which is set by the code. |
| **H** | Start or request a round | Also usable through the start mesh's alt action. |
| **1–7** | Practice gadgets | Costs, durations, and cooldowns are estimates in `config.ts`. |

The button tooltips are intentionally compact to keep the startup API argument small. The complete control guide is above and in `showShopGuide`; no control callback was removed.

### Alt limitation

The documented Bloxd `customButtons` keycodes are letters, digits, arrow keys, and `Space`. World Code does not expose a raw keyboard-event API for a literal Alt key binding. Therefore this implementation does **not** claim that pressing Alt will stop a player. **X** is the explicit supported instant-stop fallback. If literal Alt is mandatory, it needs a Bloxd API capability that is not present in the audited reference.

The momentum friction values, zero jump amount, dash impulse, and all game/map timings are estimates. They are not Roblox stud values and are not official Huss Valley measurements. Bloxd coordinates and velocity values are Bloxd blocks/engine units.

## Tuning audit

### Verified platform facts and asset identifiers

These values come from the official Bloxd reference/changelog or its asset lists. “Verified” describes the Bloxd platform fact or identifier, not an official Huss Valley value.

| Setting | Value | Audit meaning |
| --- | --- | --- |
| Tick | `50 ms`, 20 times/sec | Official callback timing. |
| Default speed multiplier | `1` | Official client-option default. |
| Default/max health used by setup | `100` | Official client-option default. |
| Non-physics mesh limit | `400` | Official mesh-entity limit; audio entities also count. |
| Physics mesh limit | `100` | Official mesh-entity limit. |
| Nearest meshes visible per kind | `100` | Official per-player visibility limit. |
| Total code size | `512000` characters | Official changelog value for the multi-file update. |
| Airhorn sound identifier | `carHorn` | Official sound list identifier. |
| Block identifiers | `Stone Bricks`, `Block of Gold`, `Lime Wool`, `Blue Wool` | Identifiers are official assets; choosing them for this map is an implementation decision. |
| TypeScript / multi-file / `@bloxd` types | Supported | Official 18 August 2026 changelog. |
| `Space` custom button | Supported | Official 5 November 2026 changelog; normal jump behavior can still apply. |

### Estimated game and map defaults

Everything under `CONFIG.estimate` is tuning chosen for this implementation. Change it in `bloxd/config.ts`; do not treat it as an official Huss Valley value.

| Group | Defaults |
| --- | --- |
| Arena | Minimum `[1000, 64, 1000]`, size `[32, 6, 32]`; floor at Y=64 and walls through Y=69. |
| Lobby | Minimum `[1040, 64, 1000]`, size `[32, 6, 32]`; floor at Y=64 and walls through Y=69. |
| Spawns | Lobby offset `[15, 1, 15]`; Chaser offset `[15, 1, 15]`; four Runner offsets `[8,1,8]`, `[23,1,8]`, `[23,1,23]`, `[8,1,23]`. |
| Checkpoints | Offsets `[5,1,5]`, `[26,1,15]`, `[15,1,26]`; radius `2.25` blocks; vertical tolerance `3` blocks. |
| Round rules | Minimum `2`, soft max `3`, hard max `4`; three clean laps; lobby delay `10000 ms`; countdown `5000 ms`; end delay `10000 ms`; time limit `300000 ms`. |
| Tag/revive | Proximity check every `3` ticks; proximity range `1.35`; attack range `2.25`; vertical tolerance `2`; immunity `2000 ms`; downed timeout `8000 ms`; revive range `3` blocks; checkpoint cooldown `1000 ms`. |
| Rewards | Starting practice gems `1500`; clean lap `100`; revive `100`; tag `50`; win `500`. |
| Movement | Chaser multiplier `1.12`; Runner `1`; downed `0.25`; dash velocity `12`; dash cooldown `2500 ms`; brake cooldown `1000 ms`; interaction debounce `800 ms`. |
| Momentum tuning | Ground friction `0.85`; air friction `0.95`; airborne momentum conservation `true`; jump amount `0`. These are estimates, not official movement values. |
| Persistence | Namespace `hussvalley.classic`; variation included in keys; periodic check `30000 ms`; respawn delay `2` seconds. |
| Gadgets | Cloak `1000` gems / `3000 ms` / `15000 ms` cooldown / opacity `0.35`; Pocket Door `400` / `6000 ms` / distance `6`; Airhorn `1000` / `20000 ms` / radius `6` / velocity `8`; Leash `1200` / `15000 ms` / range `6` / velocity `8`; Big Dagger `900` / `5000 ms` / `20000 ms` / tag range ×`2`; Rocket Shoes `850` / `5000 ms` / `20000 ms` / speed ×`1.35`; Adrenaline `500` / `5000 ms` / `20000 ms` / speed ×`1.5`. |
| UI | HUD refresh every `10` ticks; leaderboard refresh every `20` ticks; role colours and announcement durations are implementation choices. |

The full literal values, including mesh dimensions and button keycodes, are in `bloxd/config.ts` and reproduced in `docs/FULL_SOURCE.md`.

## World construction and protection

The initial construction writes:

- Arena rectangle `[1000,64,1000]` through `[1031,69,1031]`.
- Lobby rectangle `[1040,64,1000]` through `[1071,69,1031]`.

Each rectangle receives a floor and four walls. There is no ceiling. The code checks the four corners for `Unloaded` chunks before construction and retries on later ticks. Players are placed after the world is ready. Rectangle construction is split into bounded writes so a large floor is not sent as one 1,024-block API operation.

Player block changes are disabled with `canChange: false` and the global `onPlayerAttemptChangeBlock` prevention callback. `onWorldAttemptChangeBlock` also prevents non-null player-initiated changes inside the protected rectangles; null-initiated game-code changes are allowed so construction and owner tools can work. The coordinate checks and callbacks are the protection mechanism; large per-player protection rectangles are not registered. Test prevention in the client because some client-predicted actions may not be cancellable perfectly.

**Back up the world before loading this code.** The map coordinates are intentionally separate from the lobby but are still destructive rectangle writes.

## Persistence and leaderboard scope

Database keys have this form:

```text
hussvalley.classic.<variation>.gems
hussvalley.classic.<variation>.wins
hussvalley.classic.<variation>.matches
hussvalley.classic.<variation>.totalCrossings
```

For the default variation, `<variation>` is `default`. Values are read as numbers or numeric strings and sanitized to non-negative integers. Saves occur at match settlement, leave, close, the periodic-save callback, and the 30-second dirty-player check. A failed save leaves the player dirty for a later attempt.

Bloxd player database values are shared across variations unless the key includes the variation; this implementation deliberately includes it. The leaderboard is populated with `lobbyLeaderboardInfo` columns and per-player `lobbyLeaderboardValues` rows. It is a **current-lobby board**, not a global, offline, or cross-server ranking. No such ranking service is implemented or claimed.

## API and callback audit

The implementation uses the following documented APIs. “Guarded” means an optional call is caught or has a fallback; it does not mean the method was executed in Bloxd during this local test.

| API area | Use | Fallback / limitation |
| --- | --- | --- |
| `getPlayerIds`, `getEntityName`, `getPosition`, `setPosition` | Player discovery, names, spawns, movement checks | Position/name reads are guarded; teleport failures are logged and state continues. |
| `getPlayerFacingInfo`, `getVelocity`, `setVelocity` | Camera direction, dash, brake, pushes | Facing fallback and velocity error handling are present. |
| `getPlayerDbValue`, `setPlayerDbValue`, `getVariation` | Persistent stats | Reads/writes are guarded; numeric strings are accepted; variation is in the key. |
| `setClientOptions`, `setClientOption` | Movement, inventory restrictions, HUD, buttons, leaderboard schema | Options are split and size-checked during setup; individual UI calls are guarded. If UI options fail, core round logic continues. |
| `clearInventory` | Remove inventory | The call is guarded. |
| `setHealth`, `setPlayerPose` | Health setup and downed/standing feedback | Failures are logged; poses are optional feedback. |
| `setTargetedPlayerSettingForEveryone` | Opacity, name colour, leaderboard rows, mesh interaction settings | UI/mesh settings are guarded; cloak is translucency, not guaranteed invisibility. |
| `getBlock`, `getBlockSolidity` | Chunk readiness and door destination clearance | Unloaded chunks delay construction; unclear destinations reject the door purchase. |
| `setBlockRect`, `setMaxPlayers` | Arena/lobby construction and matchmaking limits | Rectangle writes are split to at most 256 blocks; construction retries after errors and matchmaking-limit failure is logged. |
| `attemptCreateMeshEntity`, `updateMeshEntity`, `deleteMeshEntity` | Checkpoint/start/shop meshes | Creation/update/delete failures are logged; gameplay continues without those visuals. |
| `broadcastSound` | Airhorn `carHorn` | Sound failure is caught and does not undo the gadget effect. |
| `sendMessage`, `api.log` | Instructions and diagnostics | Message/UI errors are guarded; logging is best effort. |

Callbacks assigned in `bloxd/index.ts`:

- `tick`, `onClose`, `onPlayerJoin`, `onPlayerLeave`, `onRespawnRequest`.
- `onPlayerPressedButton`, `onPlayerReleasedButton`, `onTouchscreenActionButton`.
- `onPlayerAttemptAltAction`, `onPlayerAltAction`.
- `onPlayerAttemptChangeBlock`, `onWorldAttemptChangeBlock`.
- `onPlayerDamagingOtherPlayer`, `onAttemptKillPlayer`, `doPeriodicSave`.

Additional callback behavior:

- Alt-action coordinates can be `undefined`, the block can be `Air`, and the target can be `null`; the handlers do not dereference those values.
- Damage and kill callbacks prevent ordinary damage/death because this mode uses custom downed/conversion state.
- Repeated alt actions are debounced for rewards and mesh interactions.
- Custom-button keys retain their normal Bloxd actions. In particular, Space can jump unless the client's jump binding/amount prevents it; test this and use Q if necessary.
- Exact leaderboard sorting/display behavior and client-predicted action prevention must be checked in-game. The code does not assume a global ranking API.

## API limitations and fallbacks

1. **Literal Alt stop:** not exposed by the audited custom-button API. X is the implemented fallback; see the controls table.
2. **Raw keyboard state:** there is no browser `keydown`/`keyup` API in World Code. A/D press and release custom buttons are used instead of DOM events.
3. **Relative imports:** multi-file `import`/`export` is documented, but the exact editor resolver was not tested in a live Bloxd client. Use the standalone bundle if imports fail; do not use `require` as the primary approach.
4. **Type declarations:** the strict local check used copied third-party declarations with `skipLibCheck`. Official documentation supports `@bloxd` type imports, but the third-party package is not an official runtime guarantee.
5. **Mesh limits:** 400 non-physics and 100 physics entities, with only the nearest 100 of a kind visible per player. This game requests five non-physics meshes and uses no physics meshes.
6. **Cloak:** opacity `0.35` is a visual effect. Bloxd documents that zero opacity can hide an entity without hiding its name tag; this implementation does not promise perfect invisibility.
7. **Combat:** ordinary damage and death are prevented. Tags come from the custom damage callback and/or proximity fallback; there is no inventory knife, official combat balance, or official Huss Valley hitbox claim.
8. **Persistence durability:** periodic saves reduce loss but cannot guarantee persistence after a non-graceful crash. Database/API failures are logged and retried when dirty.
9. **Chunk loading:** construction waits for checked chunks. If the current `getBlock` API is unavailable, this version cannot complete world construction; use a current Bloxd version.
10. **External services:** no network requests, browser storage, global leaderboard, offline ranking, real-money purchase, Cash, Stars, or Bounty system is included.
11. **Units:** no Roblox stud conversion is made. All map coordinates, ranges, and velocity values are Bloxd blocks/engine units.
12. **Third-party game values:** fan guides were used only as qualitative inspiration. Prices, durations, movement values, and newer mechanics in `CONFIG.estimate` are not official Huss Valley values.

## Manual in-game test plan

Perform these tests in a private world with at least two players. Record the Bloxd client version and any Console errors.

1. **Load and construction:** load each delivery form separately. Confirm the previous `init` / `Argument too large` error no longer appears, with no import/runtime errors, the two rectangles, and five requested meshes. Wait for unloaded chunks and confirm construction appears later. If it persists, capture the Details/stack trace before changing the defensive budgets.
2. **Minimum players:** with one player, wait through the lobby delay and press H. Confirm no round starts and the requester sees the minimum-player message.
3. **Round start:** with two and three players, press H and also test automatic start. Confirm one Chaser, the other players as Runners, correct spawns, and the countdown.
4. **Momentum and stop:** move and release a movement key to observe coasting under the estimated tuning. Press X and confirm horizontal velocity stops while vertical velocity is preserved. Test Q separately.
5. **Lateral dash:** hold A and press Space; then hold D and press Space. Confirm camera-relative left/right motion. Release A/D before Space and confirm no lateral dash and an instructional message. Check whether Space also jumps; if it does, rebind jump or use Q and record the client behavior.
6. **Attack tag:** as Chaser, attack an immune-expired Runner in range. Confirm the Runner enters the sleeping/downed pose and ordinary health depletion does not kill them.
7. **Proximity fallback:** disable or enable `proximityTagEnabled` in `config.ts` and verify the corresponding behavior. Confirm immunity prevents immediate repeated tags.
8. **Revive:** down a Runner, move a nearby active Runner to them, and press E and R in separate attempts. Confirm revival, standing pose, reward, and that the tagged lap remains invalid.
9. **Touch revive:** use the touchscreen action button near a downed Runner and confirm the same revive path.
10. **Timeout conversion:** leave a Runner downed for eight seconds. Confirm that Runner becomes Chaser, the previous Chaser becomes Runner, and temporary effects/input state clear.
11. **Checkpoint order:** visit checkpoint 2 before checkpoint 1 and confirm no lap progress. Then visit 1 → 2 → 3 and confirm one clean lap.
12. **Tagged lap:** get tagged during a route, revive, and complete the route. Confirm the lap is discarded rather than counted as clean.
13. **Win:** complete three clean laps as one Runner. Confirm the round ends, the winner and stats update, and the next countdown/lobby transition occurs.
14. **Time limit:** temporarily reduce `roundTimeLimitMs` for a test, then restore it. Test a unique leader and a tie; confirm “most clean laps” versus “draw” text.
15. **Leave/rejoin:** leave as Chaser with enough players remaining and confirm replacement selection. Leave with too few players and confirm settlement/lobby behavior. Rejoin and confirm state setup.
16. **Persistence:** earn gems and a win, leave, rejoin, and reload the world. Confirm values survive and variation-specific keys are used. Check periodic save, match-end save, leave save, and close save in the Console/database.
17. **Leaderboard:** confirm current-lobby rows show name, role, clean laps, wins, and gems. Confirm leaving removes the row and no global/offline ranking is implied.
18. **Protection:** attempt to break/place blocks in both rectangles and confirm prevention. Separately verify that null-initiated game-code changes are not blocked by the world callback.
19. **Mesh interaction:** use E/right-click on the start and shop meshes. Confirm H as the start fallback and number keys as the gadget fallback if client prediction suppresses mesh interaction.
20. **Gadgets:** test insufficient funds, successful purchase, cooldown rejection, door clearance, airhorn sound/push, leash target selection, dagger range, and speed expiry. Confirm a sound/API failure does not break the round.
21. **Standalone parity:** load only `standalone/HussValley.classic.js` as `index.js` and repeat the start, movement, tag/revive, persistence, and protection checks.
22. **Final sign-off:** inspect the Console for repeated errors, verify 20 Hz tick behavior and reasonable UI/save frequency, and test with the actual target Bloxd client before publishing.

## Validation performed

- Strict TypeScript checking passed against copied third-party Bloxd declarations with `skipLibCheck`; this is not an official runtime compatibility proof.
- The TypeScript entry bundled successfully with esbuild.
- Sixteen mocked gameplay scenario groups passed during earlier development, covering chunk retry, persistence parsing, tagged-lap invalidation, clean-lap wins, conversion, Chaser replacement, movement, gadgets, sound/UI/mesh fallbacks, protection, attack tagging, lateral dash, E revive, and time-limit results. The current startup-hardening revision was additionally checked with strict TypeScript, esbuild, the delivered standalone smoke test, and a no-player mocked initialization check.
- `node tests/standalone-smoke.cjs` passes against the delivered standalone file: 15 callbacks registered, 16 bounded block-rectangle writes, five mesh requests, all 3,288 unique protected-box blocks preserved, compact client-option arguments, no large protection-rectangle registrations, and leave-save behavior verified.
- The smoke test was also run against the pre-fix bundle and failed as expected, reporting the old 2,437-character client-options arguments and two 1,024-block floor writes.
- `node --check standalone/HussValley.classic.js` passes, and the bundle contains no Node/browser/network/storage API references.
- **No live Bloxd import or in-game runtime validation has been performed.** Complete the manual plan above before calling the implementation client-verified.

## Complete contents and file tree

```text
README.md
bloxd/
  config.ts
  game.ts
  index.ts
  math.ts
  persistence.ts
  types.ts
  ui.ts
  world.ts
standalone/
  HussValley.classic.js
tests/
  standalone-smoke.cjs
docs/
  FULL_SOURCE.md
```

Open `docs/FULL_SOURCE.md` for the complete contents of every guide, runtime, fallback, and test file listed above. The source files themselves are the authoritative editable copies; the document is a delivery view, not an additional Bloxd module.

## References and provenance

Official Bloxd material (platform behavior, not Huss Valley tuning):

- [Getting started / World Code and F8](https://bloxd.io/docs/getting-started)
- [Changelog, including TypeScript/multi-file and Space custom buttons](https://bloxd.io/docs/changelog)
- [API reference](https://bloxd.io/docs/api-reference)
- [Callbacks](https://bloxd.io/docs/callbacks)
- [Client options](https://bloxd.io/docs/client-options)
- [Entity settings](https://bloxd.io/docs/entity-settings)
- Official reference snapshot: `https://github.com/Bloxdy/code-api` at commit `e2c21ac77c5a7dae61b4fcf644092311b8611f0f`.
- First-party examples snapshot: `https://github.com/Bloxdy/developedCustomGames` at commit `f540e40db75a32ce7564b67ab18fb6a80e6171eb`; examples are not formal schema guarantees.

Third-party declaration packages `bloxd-types@0.1.3` and `bloxd.io.d.ts@3.4.2` were inspected only to assist local type checking. They are not official Bloxd runtime documentation.

Qualitative Huss Valley fan guides informed the classic-style control/rule inspiration, but their prices, durations, movement values, and newer mechanics are not treated as authoritative. Examples consulted included [Huss Valley Controls](https://hussvalleyguides.wiki/controls/) and [GAMES.GG beginner guide](https://games.gg/roblox/guides/huss-valley-beginners-guide/). No third-party game value is labeled verified in this repository.

Audit date: **2026-12-20 UTC**.
````

## `bloxd/types.ts`

```ts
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
```

## `bloxd/math.ts`

```ts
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
```

## `bloxd/config.ts`

```ts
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
```

## `bloxd/persistence.ts`

```ts
import { CONFIG } from "./config";
import type { PersistentStats, PlayerId, PlayerState } from "./types";

type SaveablePlayer = PersistentStats & {
    id: PlayerId;
    dirty: boolean;
};

function variationSuffix(): string {
    if (!CONFIG.estimate.persistence.includeVariationInKeys) {
        return "";
    }
    try {
        return "." + api.getVariation();
    } catch (_error) {
        // Older worlds may not expose variations; the namespace still works.
        return "";
    }
}

function dbKey(field: string): string {
    return CONFIG.estimate.persistence.namespace + variationSuffix() + "." + field;
}

function readNumber(playerId: PlayerId, field: string, fallback: number): number {
    try {
        const value = api.getPlayerDbValue(playerId, dbKey(field));
        if (typeof value === "number" && isFinite(value)) {
            return Math.max(0, Math.floor(value));
        }
        if (typeof value === "string" && value.trim() !== "") {
            const parsed = Number(value);
            if (isFinite(parsed)) {
                return Math.max(0, Math.floor(parsed));
            }
        }
    } catch (_error) {
        // A missing/unavailable DB value must not prevent joining the lobby.
    }
    return fallback;
}

export function loadPersistentStats(playerId: PlayerId): PersistentStats {
    const startingGems = CONFIG.estimate.rules.startingGems;
    return {
        gems: readNumber(playerId, "gems", startingGems),
        wins: readNumber(playerId, "wins", 0),
        matches: readNumber(playerId, "matches", 0),
        totalCrossings: readNumber(playerId, "totalCrossings", 0),
    };
}

export function savePlayer(player: SaveablePlayer): boolean {
    try {
        api.setPlayerDbValue(player.id, dbKey("gems"), Math.max(0, Math.floor(player.gems)));
        api.setPlayerDbValue(player.id, dbKey("wins"), Math.max(0, Math.floor(player.wins)));
        api.setPlayerDbValue(player.id, dbKey("matches"), Math.max(0, Math.floor(player.matches)));
        api.setPlayerDbValue(player.id, dbKey("totalCrossings"), Math.max(0, Math.floor(player.totalCrossings)));
        player.dirty = false;
        return true;
    } catch (error) {
        api.log("Huss Valley: could not save player " + player.id + ": " + error);
        return false;
    }
}

export function flushDirtyPlayers(players: Record<string, PlayerState>): void {
    const ids = Object.keys(players);
    for (let i = 0; i < ids.length; i += 1) {
        const player = players[ids[i]];
        if (player.dirty) {
            savePlayer(player);
        }
    }
}
```

## `bloxd/world.ts`

```ts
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
```

## `bloxd/ui.ts`

```ts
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
```

## `bloxd/game.ts`

```ts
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
```

## `bloxd/index.ts`

```ts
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
```

## `standalone/HussValley.classic.js`

```js
(() => {
  // bloxd/math.ts
  function vec(x, y, z) {
    return [x, y, z];
  }
  function cloneVec(value) {
    return [value[0], value[1], value[2]];
  }
  function addVec(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }
  function subtractVec(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function scaleVec(value, scale) {
    return [value[0] * scale, value[1] * scale, value[2] * scale];
  }
  function distanceXZ(a, b) {
    const dx = a[0] - b[0];
    const dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dz * dz);
  }
  function distance3(a, b) {
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    const dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  function normalizeHorizontal(value) {
    const length = Math.sqrt(value[0] * value[0] + value[2] * value[2]);
    if (length < 1e-4) {
      return [0, 0, 0];
    }
    return [value[0] / length, 0, value[2] / length];
  }
  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }
  function withinRect(point, minimum, maximum) {
    return point[0] >= minimum[0] && point[0] <= maximum[0] && point[1] >= minimum[1] && point[1] <= maximum[1] && point[2] >= minimum[2] && point[2] <= maximum[2];
  }
  function formatTime(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1e3));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
  }

  // bloxd/config.ts
  var CONFIG = {
    verified: {
      tickMs: 50,
      defaultSpeedMultiplier: 1,
      defaultMaxHealth: 100,
      nonPhysicsEntityLimit: 400,
      physicsEntityLimit: 100,
      nearestMeshLimitPerKind: 100,
      codeCharacterLimit: 512e3,
      sounds: {
        airhorn: "carHorn"
      },
      blocks: {
        floor: "Stone Bricks",
        wall: "Stone Bricks",
        checkpoint: "Block of Gold",
        start: "Lime Wool",
        lobby: "Blue Wool"
      }
    },
    estimate: {
      apiSafety: {
        // Defensive implementation budgets, not published Bloxd limits.
        // Keep each structured API argument small enough for the engine.
        maxClientOptionJsonChars: 1e3,
        maxBlockRectBlocks: 256
      },
      world: {
        // A private test world is recommended: these rectangles are replaced.
        arenaMin: vec(1e3, 64, 1e3),
        arenaSize: vec(32, 6, 32),
        lobbyMin: vec(1040, 64, 1e3),
        lobbySize: vec(32, 6, 32),
        lobbySpawnOffset: vec(15, 1, 15),
        shopOffset: vec(10, 1, 15),
        startOffset: vec(20, 0.15, 15),
        chaserSpawnOffset: vec(15, 1, 15),
        runnerSpawnOffsets: [
          vec(8, 1, 8),
          vec(23, 1, 8),
          vec(23, 1, 23),
          vec(8, 1, 23)
        ],
        checkpointOffsets: [
          vec(5, 1, 5),
          vec(26, 1, 15),
          vec(15, 1, 26)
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
            endedColor: [255, 215, 0]
          },
          shop: { size: 1 }
        }
      },
      rules: {
        minPlayers: 2,
        softMaxPlayers: 3,
        maxPlayers: 4,
        crossingsToWin: 3,
        autoStart: true,
        lobbyStartDelayMs: 1e4,
        countdownMs: 5e3,
        roundEndDelayMs: 1e4,
        roundTimeLimitMs: 3e5,
        tagCheckEveryTicks: 3,
        proximityTagEnabled: true,
        tagRangeBlocks: 1.35,
        attackRangeBlocks: 2.25,
        tagVerticalToleranceBlocks: 2,
        tagImmunityMs: 2e3,
        downedTimeoutMs: 8e3,
        reviveRangeBlocks: 3,
        checkpointCooldownMs: 1e3,
        startingGems: 1500,
        crossingRewardGems: 100,
        reviveRewardGems: 100,
        tagRewardGems: 50,
        winRewardGems: 500
      },
      movement: {
        chaserSpeedMultiplier: 1.12,
        runnerSpeedMultiplier: 1,
        downedSpeedMultiplier: 0.25,
        // Velocity units are Bloxd engine units; they are not Roblox studs.
        dashVelocity: 12,
        dashCooldownMs: 2500,
        brakeCooldownMs: 1e3,
        // Estimated momentum tuning; Bloxd's defaults are 1, 1, false, and 8.
        groundFrictionScale: 0.85,
        airFrictionScale: 0.95,
        airMomentumConservation: true,
        jumpAmount: 0,
        interactDebounceMs: 800,
        fallbackFacing: vec(0, 0, -1)
      },
      persistence: {
        namespace: "hussvalley.classic",
        includeVariationInKeys: true,
        saveIntervalMs: 3e4,
        respawnSeconds: 2
      },
      gadgets: {
        enabled: true,
        cloak: {
          cost: 1e3,
          durationMs: 3e3,
          cooldownMs: 15e3,
          opacity: 0.35
        },
        door: {
          cost: 400,
          cooldownMs: 6e3,
          distanceBlocks: 6,
          minDistanceBlocks: 1
        },
        airhorn: {
          cost: 1e3,
          cooldownMs: 2e4,
          radiusBlocks: 6,
          velocity: 8,
          soundVolume: 0.8,
          soundRate: 1
        },
        leash: {
          cost: 1200,
          cooldownMs: 15e3,
          rangeBlocks: 6,
          velocity: 8
        },
        dagger: {
          cost: 900,
          durationMs: 5e3,
          cooldownMs: 2e4,
          tagRangeMultiplier: 2
        },
        rockets: {
          cost: 850,
          durationMs: 5e3,
          cooldownMs: 2e4,
          speedMultiplier: 1.35
        },
        adrenaline: {
          // The fan guide gives a duration, but no authoritative price.
          cost: 500,
          durationMs: 5e3,
          cooldownMs: 2e4,
          speedMultiplier: 1.5
        }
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
          role: { displayName: "Role", sortPriority: 4, sortOrder: "ascending" }
        },
        leaderboardColors: {
          lobby: "gray",
          runner: "aqua",
          chaser: "red",
          downed: "yellow"
        },
        entityColors: {
          default: "default",
          runner: "aqua",
          chaser: "red",
          downed: "yellow",
          dagger: "orange"
        },
        announcementMs: {
          roleChange: 3e3,
          conversion: 4e3,
          revive: 2500,
          roundStart: 3e3,
          tag: 3e3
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
          { id: "adrenaline", icon: "zap", keycode: "Digit7", description: "Adrenaline speed for 5 seconds" }
        ]
      }
    }
  };
  var VERIFIED_CONFIG = CONFIG.verified;
  var ESTIMATED_CONFIG = CONFIG.estimate;

  // bloxd/persistence.ts
  function variationSuffix() {
    if (!CONFIG.estimate.persistence.includeVariationInKeys) {
      return "";
    }
    try {
      return "." + api.getVariation();
    } catch (_error) {
      return "";
    }
  }
  function dbKey(field) {
    return CONFIG.estimate.persistence.namespace + variationSuffix() + "." + field;
  }
  function readNumber(playerId, field, fallback) {
    try {
      const value = api.getPlayerDbValue(playerId, dbKey(field));
      if (typeof value === "number" && isFinite(value)) {
        return Math.max(0, Math.floor(value));
      }
      if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        if (isFinite(parsed)) {
          return Math.max(0, Math.floor(parsed));
        }
      }
    } catch (_error) {
    }
    return fallback;
  }
  function loadPersistentStats(playerId) {
    const startingGems = CONFIG.estimate.rules.startingGems;
    return {
      gems: readNumber(playerId, "gems", startingGems),
      wins: readNumber(playerId, "wins", 0),
      matches: readNumber(playerId, "matches", 0),
      totalCrossings: readNumber(playerId, "totalCrossings", 0)
    };
  }
  function savePlayer(player) {
    try {
      api.setPlayerDbValue(player.id, dbKey("gems"), Math.max(0, Math.floor(player.gems)));
      api.setPlayerDbValue(player.id, dbKey("wins"), Math.max(0, Math.floor(player.wins)));
      api.setPlayerDbValue(player.id, dbKey("matches"), Math.max(0, Math.floor(player.matches)));
      api.setPlayerDbValue(player.id, dbKey("totalCrossings"), Math.max(0, Math.floor(player.totalCrossings)));
      player.dirty = false;
      return true;
    } catch (error) {
      api.log("Huss Valley: could not save player " + player.id + ": " + error);
      return false;
    }
  }
  function flushDirtyPlayers(players2) {
    const ids = Object.keys(players2);
    for (let i = 0; i < ids.length; i += 1) {
      const player = players2[ids[i]];
      if (player.dirty) {
        savePlayer(player);
      }
    }
  }

  // bloxd/world.ts
  var WORLD = CONFIG.estimate.world;
  var BLOCKS = CONFIG.verified.blocks;
  var API_SAFETY = CONFIG.estimate.apiSafety;
  var arenaMax = addVec(WORLD.arenaMin, vec(
    WORLD.arenaSize[0] - 1,
    WORLD.arenaSize[1] - 1,
    WORLD.arenaSize[2] - 1
  ));
  var lobbyMax = addVec(WORLD.lobbyMin, vec(
    WORLD.lobbySize[0] - 1,
    WORLD.lobbySize[1] - 1,
    WORLD.lobbySize[2] - 1
  ));
  var worldBuilt = false;
  var worldErrorLogged = false;
  var meshesAttempted = false;
  var managedMeshIds = [];
  var checkpointMeshIds = [];
  var shopMeshId = null;
  var startMeshId = null;
  function getArenaMin() {
    return [WORLD.arenaMin[0], WORLD.arenaMin[1], WORLD.arenaMin[2]];
  }
  function getArenaMax() {
    return [arenaMax[0], arenaMax[1], arenaMax[2]];
  }
  function getLobbySpawn() {
    return addVec(WORLD.lobbyMin, WORLD.lobbySpawnOffset);
  }
  function getChaserSpawn() {
    return addVec(WORLD.arenaMin, WORLD.chaserSpawnOffset);
  }
  function getRunnerSpawn(index) {
    const offsets = WORLD.runnerSpawnOffsets;
    const offset = offsets[index % offsets.length];
    return addVec(WORLD.arenaMin, offset);
  }
  function getCheckpoint(index) {
    const offsets = WORLD.checkpointOffsets;
    const offset = offsets[index % offsets.length];
    return addVec(WORLD.arenaMin, offset);
  }
  function getCheckpointMeshPosition(index) {
    const detectionPosition = getCheckpoint(index);
    return vec(
      detectionPosition[0],
      WORLD.arenaMin[1] + WORLD.meshGroundOffset,
      detectionPosition[2]
    );
  }
  function getShopMeshPosition() {
    return addVec(WORLD.lobbyMin, WORLD.shopOffset);
  }
  function getStartMeshPosition() {
    return addVec(WORLD.lobbyMin, WORLD.startOffset);
  }
  function setBlockRectBounded(minimum, maximum, blockName) {
    const low = [
      Math.min(minimum[0], maximum[0]),
      Math.min(minimum[1], maximum[1]),
      Math.min(minimum[2], maximum[2])
    ];
    const high = [
      Math.max(minimum[0], maximum[0]),
      Math.max(minimum[1], maximum[1]),
      Math.max(minimum[2], maximum[2])
    ];
    const lengths = [
      high[0] - low[0] + 1,
      high[1] - low[1] + 1,
      high[2] - low[2] + 1
    ];
    const volume = lengths[0] * lengths[1] * lengths[2];
    if (volume <= API_SAFETY.maxBlockRectBlocks) {
      api.setBlockRect(low, high, blockName);
      return;
    }
    let axis = 0;
    if (lengths[1] > lengths[axis]) {
      axis = 1;
    }
    if (lengths[2] > lengths[axis]) {
      axis = 2;
    }
    const middle = low[axis] + Math.floor((lengths[axis] - 1) / 2);
    const firstHigh = [high[0], high[1], high[2]];
    const secondLow = [low[0], low[1], low[2]];
    firstHigh[axis] = middle;
    secondLow[axis] = middle + 1;
    setBlockRectBounded(low, firstHigh, blockName);
    setBlockRectBounded(secondLow, high, blockName);
  }
  function buildProtectedBox(minimum, maximum, floorBlock, wallBlock) {
    setBlockRectBounded(minimum, vec(maximum[0], minimum[1], maximum[2]), floorBlock);
    setBlockRectBounded(
      vec(minimum[0], minimum[1] + WORLD.wallBaseOffset, minimum[2]),
      vec(minimum[0], maximum[1], maximum[2]),
      wallBlock
    );
    setBlockRectBounded(
      vec(maximum[0], minimum[1] + WORLD.wallBaseOffset, minimum[2]),
      vec(maximum[0], maximum[1], maximum[2]),
      wallBlock
    );
    setBlockRectBounded(
      vec(minimum[0], minimum[1] + WORLD.wallBaseOffset, minimum[2]),
      vec(maximum[0], maximum[1], minimum[2]),
      wallBlock
    );
    setBlockRectBounded(
      vec(minimum[0], minimum[1] + WORLD.wallBaseOffset, maximum[2]),
      vec(maximum[0], maximum[1], maximum[2]),
      wallBlock
    );
  }
  function buildWorld() {
    buildProtectedBox(WORLD.arenaMin, arenaMax, BLOCKS.floor, BLOCKS.wall);
    buildProtectedBox(WORLD.lobbyMin, lobbyMax, BLOCKS.lobby, BLOCKS.wall);
    try {
      api.setMaxPlayers(CONFIG.estimate.rules.softMaxPlayers, CONFIG.estimate.rules.maxPlayers);
    } catch (error) {
      api.log("Huss Valley: matchmaking limit was not changed: " + error);
    }
  }
  function worldChunksLoaded() {
    const points = [
      WORLD.arenaMin,
      arenaMax,
      WORLD.lobbyMin,
      lobbyMax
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
  function createMesh(kind, options, name, position) {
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
  function configureMeshInteraction(id, prompt, canAttack) {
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
    if (canAttack !== void 0) {
      try {
        api.setTargetedPlayerSettingForEveryone(id, "canAttack", canAttack, true);
      } catch (error) {
        api.log("Huss Valley: mesh attack setting failed: " + error);
      }
    }
  }
  function ensureMeshes() {
    if (meshesAttempted) {
      return;
    }
    meshesAttempted = true;
    const checkpoint = WORLD.meshes.checkpoint;
    const checkpointOptions = {
      width: checkpoint.width,
      height: checkpoint.height,
      depth: checkpoint.depth,
      diffuseColor: checkpoint.color
    };
    checkpointMeshIds = [];
    for (let i = 0; i < WORLD.checkpointOffsets.length; i += 1) {
      const id = createMesh(
        "Box",
        checkpointOptions,
        "Checkpoint " + (i + 1),
        getCheckpointMeshPosition(i)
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
        diffuseColor: start.color
      },
      "Start / restart (H)",
      getStartMeshPosition()
    );
    if (startMeshId !== null) {
      configureMeshInteraction(startMeshId, "Start round");
    }
    shopMeshId = createMesh(
      "Person",
      { size: WORLD.meshes.shop.size, pose: "standing" },
      "Gadget Shop",
      getShopMeshPosition()
    );
    if (shopMeshId !== null) {
      configureMeshInteraction(shopMeshId, "Open gadget guide", false);
    }
  }
  function ensureWorld() {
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
  function updateStartMesh(phase2) {
    if (startMeshId === null) {
      return;
    }
    const start = WORLD.meshes.start;
    const color = phase2 === "playing" ? start.playingColor : phase2 === "ended" ? start.endedColor : start.color;
    try {
      api.updateMeshEntity(startMeshId, "Box", {
        width: start.width,
        height: start.height,
        depth: start.depth,
        diffuseColor: color
      });
    } catch (error) {
      api.log("Huss Valley: could not update start mesh: " + error);
    }
  }
  function isManagedMesh(id) {
    return id !== null && managedMeshIds.indexOf(id) >= 0;
  }
  function getShopMeshId() {
    return shopMeshId;
  }
  function getStartMeshId() {
    return startMeshId;
  }
  function isProtectedPosition(point) {
    return withinRect(point, WORLD.arenaMin, arenaMax) || withinRect(point, WORLD.lobbyMin, lobbyMax);
  }
  function removeMeshes() {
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

  // bloxd/ui.ts
  var RULES = CONFIG.estimate.rules;
  var MOVEMENT = CONFIG.estimate.movement;
  var UI = CONFIG.estimate.ui;
  var API_SAFETY2 = CONFIG.estimate.apiSafety;
  var uiErrorLogged = false;
  function reportUiError(error) {
    if (uiErrorLogged) {
      return;
    }
    uiErrorLogged = true;
    try {
      api.log("Huss Valley: UI API fallback: " + error);
    } catch (_error) {
    }
  }
  function isGadgetButton(id) {
    return ["cloak", "door", "airhorn", "leash", "dagger", "rockets", "adrenaline"].indexOf(id) >= 0;
  }
  function makeButtons() {
    const buttons = [];
    const configuredButtons = UI.buttons;
    for (let i = 0; i < configuredButtons.length; i += 1) {
      const button = configuredButtons[i];
      if (isGadgetButton(button.id) && !CONFIG.estimate.gadgets.enabled) {
        continue;
      }
      buttons.push({
        id: button.id,
        icon: button.icon,
        keycode: button.keycode
      });
    }
    return buttons;
  }
  function setClientOptionsSafely(playerId, options) {
    let serialized = "";
    try {
      serialized = JSON.stringify([playerId, options]) || "";
    } catch (error) {
      reportUiError(error);
      return;
    }
    if (serialized.length > API_SAFETY2.maxClientOptionJsonChars) {
      reportUiError("client options argument skipped: " + serialized.length + " characters");
      return;
    }
    try {
      api.setClientOptions(playerId, options);
    } catch (error) {
      reportUiError(error);
    }
  }
  function configurePlayer(playerId) {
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
      crosshairText: ""
    });
    setClientOptionsSafely(playerId, { customButtons: makeButtons() });
    setClientOptionsSafely(playerId, { lobbyLeaderboardInfo: UI.leaderboard });
    setClientOptionsSafely(playerId, {
      groundFrictionScale: MOVEMENT.groundFrictionScale,
      airFrictionScale: MOVEMENT.airFrictionScale,
      airMomentumConservation: MOVEMENT.airMomentumConservation,
      jumpAmount: MOVEMENT.jumpAmount
    });
    try {
      api.clearInventory(playerId);
    } catch (error) {
      reportUiError(error);
    }
  }
  function updateLeaderboardRow(player) {
    try {
      const role = player.downed ? "Downed" : player.role === "chaser" ? "Chaser" : player.role === "runner" ? "Runner" : "Lobby";
      const name = api.getEntityName(player.id) || "Player";
      const values = {
        name,
        role,
        crossings: player.roundCrossings,
        wins: player.wins,
        gems: Math.floor(player.gems)
      };
      api.setTargetedPlayerSettingForEveryone(player.id, "lobbyLeaderboardValues", values, true);
      const color = player.downed ? UI.leaderboardColors.downed : player.role === "chaser" ? UI.leaderboardColors.chaser : player.role === "runner" ? UI.leaderboardColors.runner : UI.leaderboardColors.lobby;
      api.setTargetedPlayerSettingForEveryone(player.id, "colorInLobbyLeaderboard", color, true);
    } catch (error) {
      reportUiError(error);
    }
  }
  function clearLeaderboardRow(playerId) {
    try {
      api.setTargetedPlayerSettingForEveryone(playerId, "lobbyLeaderboardValues", {}, true);
      api.setTargetedPlayerSettingForEveryone(playerId, "colorInLobbyLeaderboard", "", true);
    } catch (error) {
      reportUiError(error);
    }
  }
  function updatePlayerUi(player, phase2, now, phaseStartedAt2, announcementText2, announcementUntil2) {
    let roleText = "Lobby";
    if (player.downed) {
      roleText = "Downed";
    } else if (player.role === "chaser") {
      roleText = "Chaser";
    } else if (player.role === "runner") {
      roleText = "Runner";
    }
    let status = "Press H to start";
    if (phase2 === "countdown") {
      status = "Starts in " + formatTime(phaseStartedAt2 + CONFIG.estimate.rules.countdownMs - now);
    } else if (phase2 === "playing") {
      const elapsed = now - phaseStartedAt2;
      const remaining = CONFIG.estimate.rules.roundTimeLimitMs - elapsed;
      if (player.role === "chaser") {
        status = "Chase! Time " + formatTime(remaining);
      } else {
        status = "Lap " + player.roundCrossings + "/" + RULES.crossingsToWin + " | Next pad " + (player.nextCheckpoint + 1) + " | Time " + formatTime(remaining);
      }
    } else if (phase2 === "ended") {
      status = "Round over | Next round soon";
    }
    try {
      api.setClientOption(player.id, "RightInfoText", roleText + " | " + status + " | Gems " + Math.floor(player.gems));
      api.setClientOption(player.id, "middleTextUpper", now < announcementUntil2 ? announcementText2 : "");
      api.setClientOption(
        player.id,
        "crosshairText",
        player.downed ? "Downed \u2014 a nearby Runner can press E or R" : phase2 === "lobby" ? "Press H to start" : ""
      );
    } catch (error) {
      reportUiError(error);
    }
  }
  function broadcastAnnouncement(text) {
    let ids;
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
  function sendPlayerMessage(playerId, text) {
    try {
      api.sendMessage(playerId, text);
    } catch (error) {
      reportUiError(error);
    }
  }
  function showShopGuide(playerId) {
    sendPlayerMessage(playerId, "Huss Valley practice shop \u2014 gems are earned in this world; no real-money purchases.");
    sendPlayerMessage(playerId, "1 Cloak | 2 Pocket Door | 3 Airhorn | 4 Leash | 5 Big Dagger | 6 Rocket Shoes | 7 Adrenaline");
    sendPlayerMessage(playerId, "Space + A/D lateral dash | E/R revive | X instant stop | Q camera dash | H start/restart.");
    sendPlayerMessage(playerId, "X is the supported stop fallback; World Code cannot capture a raw Alt key binding. Prices are in config.ts.");
  }

  // bloxd/game.ts
  var RULES2 = CONFIG.estimate.rules;
  var MOVEMENT2 = CONFIG.estimate.movement;
  var GADGETS = CONFIG.estimate.gadgets;
  var UI2 = CONFIG.estimate.ui;
  var players = {};
  var phase = "lobby";
  var chaserId = null;
  var clockMs = 0;
  var phaseStartedAt = -1;
  var tickCount = 0;
  var initialized = false;
  var initializing = false;
  var worldPlacementDone = false;
  var roundNumber = 0;
  var roundSettled = false;
  var winnerId = null;
  var announcementText = "";
  var announcementUntil = 0;
  var lastSaveCheckAt = 0;
  var gameApiErrorLogged = false;
  function reportGameApiError(context, error) {
    if (gameApiErrorLogged) {
      return;
    }
    gameApiErrorLogged = true;
    try {
      api.log("Huss Valley: " + context + " fallback: " + error);
    } catch (_error) {
    }
  }
  function playerIds() {
    return Object.keys(players);
  }
  function activeCount() {
    return playerIds().length;
  }
  function playerName(playerId) {
    try {
      return api.getEntityName(playerId) || "Player";
    } catch (error) {
      reportGameApiError("player name", error);
      return "Player";
    }
  }
  function ensurePlayer(playerId) {
    const existing = players[playerId];
    if (existing) {
      return existing;
    }
    const stats = loadPersistentStats(playerId);
    const state = {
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
      lastDashAt: -1e5,
      lastBrakeAt: -1e5,
      lastInteractAt: -1e5,
      cooldowns: {},
      dirty: false
    };
    players[playerId] = state;
    return state;
  }
  function safePosition(entityId) {
    try {
      const position = api.getPosition(entityId);
      if (position && position.length >= 3) {
        return [Number(position[0]), Number(position[1]), Number(position[2])];
      }
    } catch (_error) {
    }
    return null;
  }
  function facingDirection(playerId) {
    try {
      const info = api.getPlayerFacingInfo(playerId);
      const direction = normalizeHorizontal(info.dir);
      if (direction[0] !== 0 || direction[2] !== 0) {
        return direction;
      }
    } catch (_error) {
    }
    return cloneVec(MOVEMENT2.fallbackFacing);
  }
  function resetTransientState(state, spawn) {
    state.roundCrossings = 0;
    state.nextCheckpoint = 0;
    state.lapClean = true;
    state.downed = false;
    state.downedAt = 0;
    state.lastSafePosition = cloneVec(spawn);
    state.lastCheckpointAt = clockMs - RULES2.checkpointCooldownMs;
    state.tagImmuneUntil = clockMs + RULES2.tagImmunityMs;
    state.speedUntil = 0;
    state.speedBonus = 1;
    state.cloakUntil = 0;
    state.daggerUntil = 0;
    state.leftHeld = false;
    state.rightHeld = false;
    state.lastLateralDirection = 0;
    state.lastDashAt = clockMs - MOVEMENT2.dashCooldownMs;
    state.lastBrakeAt = clockMs - MOVEMENT2.brakeCooldownMs;
    state.lastInteractAt = clockMs - MOVEMENT2.interactDebounceMs;
    state.cooldowns = {};
  }
  function applyMovement(state) {
    let base = CONFIG.verified.defaultSpeedMultiplier;
    if (state.role === "chaser") {
      base = MOVEMENT2.chaserSpeedMultiplier;
    } else if (state.role === "runner") {
      base = MOVEMENT2.runnerSpeedMultiplier;
    }
    if (state.downed) {
      base = MOVEMENT2.downedSpeedMultiplier;
    }
    const multiplier = clockMs < state.speedUntil ? base * state.speedBonus : base;
    api.setClientOption(state.id, "speedMultiplier", multiplier);
  }
  function applyOpacity(state) {
    const opacity = clockMs < state.cloakUntil ? GADGETS.cloak.opacity : 1;
    api.setTargetedPlayerSettingForEveryone(state.id, "opacity", opacity, true);
  }
  function applyRoleVisual(state) {
    let colour = UI2.entityColors.default;
    if (state.downed) {
      colour = UI2.entityColors.downed;
    } else if (clockMs < state.daggerUntil) {
      colour = UI2.entityColors.dagger;
    } else if (state.role === "chaser") {
      colour = UI2.entityColors.chaser;
    } else if (state.role === "runner") {
      colour = UI2.entityColors.runner;
    }
    api.setTargetedPlayerSettingForEveryone(state.id, "nameColour", colour, true);
  }
  function refreshVisuals(state) {
    try {
      applyMovement(state);
      applyOpacity(state);
      applyRoleVisual(state);
    } catch (error) {
      reportGameApiError("player visuals", error);
    }
  }
  function setPose(state, pose) {
    try {
      api.setPlayerPose(state.id, pose);
    } catch (error) {
      reportGameApiError("pose change", error);
    }
  }
  function teleport(state, position) {
    try {
      api.setPosition(state.id, position);
    } catch (error) {
      reportGameApiError("teleport", error);
    }
    state.lastSafePosition = cloneVec(position);
  }
  function announce(text, durationMs) {
    announcementText = text;
    announcementUntil = clockMs + durationMs;
    broadcastAnnouncement(text);
  }
  function updateAllUi(force) {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
      const state = players[ids[i]];
      if (force || tickCount % UI2.hudRefreshEveryTicks === 0) {
        updatePlayerUi(state, phase, clockMs, phaseStartedAt, announcementText, announcementUntil);
      }
      if (force || tickCount % UI2.leaderboardRefreshEveryTicks === 0) {
        updateLeaderboardRow(state);
      }
    }
  }
  function awardGems(state, amount) {
    state.gems += amount;
    state.dirty = true;
    updateLeaderboardRow(state);
  }
  function spendGems(state, amount) {
    if (state.gems < amount) {
      sendPlayerMessage(state.id, "Not enough practice gems. You need " + amount + ".");
      return false;
    }
    state.gems -= amount;
    state.dirty = true;
    updateLeaderboardRow(state);
    return true;
  }
  function setupPlayer(playerId) {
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
  function placePlayersForReadyWorld() {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
      const state = players[ids[i]];
      if (phase === "playing" && state.role !== "lobby") {
        const spawn = state.role === "chaser" ? getChaserSpawn() : getRunnerSpawn(Math.max(0, ids.indexOf(state.id)));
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
  function initialize() {
    if (initialized || initializing) {
      return;
    }
    initializing = true;
    try {
      const worldReady = ensureWorld();
      let ids = [];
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
  function handleJoin(playerId) {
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
  function returnToLobby() {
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
  function chooseNewChaser() {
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
      state.tagImmuneUntil = clockMs + RULES2.tagImmunityMs;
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
    announce(playerName(candidate) + " is the new Chaser", UI2.announcementMs.roleChange);
  }
  function startCountdown() {
    if (activeCount() < RULES2.minPlayers) {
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
    announce("Round starts in " + Math.ceil(RULES2.countdownMs / 1e3) + " seconds", RULES2.countdownMs);
    updateAllUi(true);
  }
  function startRound() {
    const ids = playerIds();
    if (ids.length < RULES2.minPlayers) {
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
    announce("Round " + roundNumber + " \u2014 " + playerName(selected) + " is Chaser", UI2.announcementMs.roundStart);
    updateAllUi(true);
  }
  function requestStart(playerId) {
    const recipient = playerId || chaserId || playerIds()[0];
    if ((phase === "lobby" || phase === "ended") && activeCount() >= RULES2.minPlayers) {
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
      sendPlayerMessage(recipient, "At least " + RULES2.minPlayers + " players are needed.");
    }
  }
  function finishRound(winner, reason) {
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
        awardGems(state, RULES2.winRewardGems);
      }
    }
    flushDirtyPlayers(players);
    const result = winner === null ? reason : playerName(winner) + " wins! " + reason;
    announce(result, RULES2.roundEndDelayMs);
    updateStartMesh(phase);
    updateAllUi(true);
  }
  function downRunner(runner, chaser) {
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
    awardGems(chaser, RULES2.tagRewardGems);
    announce(playerName(runner.id) + " is down! Revive with E or R within " + Math.ceil(RULES2.downedTimeoutMs / 1e3) + " seconds.", UI2.announcementMs.tag);
    updateAllUi(true);
  }
  function convertDowned(runner) {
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
      players[ids[i]].tagImmuneUntil = clockMs + RULES2.tagImmunityMs;
    }
    teleport(runner, getChaserSpawn());
    teleport(oldChaser, getRunnerSpawn(Math.max(0, ids.indexOf(oldChaserId))));
    setPose(runner, "standing");
    setPose(oldChaser, "standing");
    refreshVisuals(runner);
    refreshVisuals(oldChaser);
    announce(playerName(newChaserId) + " is converted to Chaser; " + playerName(oldChaserId) + " is a Runner.", UI2.announcementMs.conversion);
    updateAllUi(true);
  }
  function checkDownedTimeouts() {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
      const state = players[ids[i]];
      if (state.role === "runner" && state.downed && clockMs - state.downedAt >= RULES2.downedTimeoutMs) {
        convertDowned(state);
        return;
      }
    }
  }
  function checkTags() {
    if (!RULES2.proximityTagEnabled || phase !== "playing" || chaserId === null) {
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
    let range = RULES2.tagRangeBlocks;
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
      if (distanceXZ(chaserPosition, runnerPosition) <= range && Math.abs(chaserPosition[1] - runnerPosition[1]) <= RULES2.tagVerticalToleranceBlocks) {
        downRunner(runner, chaser);
        return;
      }
    }
  }
  function checkCheckpoints() {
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
      if (distanceXZ(position, expected) <= CONFIG.estimate.world.checkpointRadiusBlocks && Math.abs(position[1] - expected[1]) <= CONFIG.estimate.world.checkpointVerticalToleranceBlocks && clockMs - state.lastCheckpointAt >= RULES2.checkpointCooldownMs) {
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
            awardGems(state, RULES2.crossingRewardGems);
            if (state.roundCrossings >= RULES2.crossingsToWin) {
              finishRound(state.id, "completed " + RULES2.crossingsToWin + " clean laps");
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
  function checkRoundTime() {
    if (clockMs - phaseStartedAt < RULES2.roundTimeLimitMs) {
      return;
    }
    let best = null;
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
      winner !== null ? "Time limit \u2014 most clean laps" : "Time limit \u2014 draw"
    );
  }
  function expireEffects() {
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
  function handleLeave(playerId) {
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
      if (activeCount() < RULES2.minPlayers) {
        finishRound(null, "Not enough players");
      } else if (chaserId === null) {
        chooseNewChaser();
      }
    } else if (phase === "countdown" && activeCount() < RULES2.minPlayers) {
      returnToLobby();
    } else if (phase === "lobby") {
      phaseStartedAt = -1;
    }
    updateAllUi(true);
  }
  function isClearForPlayer(position) {
    try {
      const feet = vec(Math.floor(position[0]), Math.floor(position[1]), Math.floor(position[2]));
      const head = vec(feet[0], feet[1] + 1, feet[2]);
      return !api.getBlockSolidity(feet) && !api.getBlockSolidity(head);
    } catch (_error) {
      return false;
    }
  }
  function doorDestination(state) {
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
  function nearestOtherPlayer(state, range) {
    const position = safePosition(state.id);
    if (position === null) {
      return null;
    }
    let nearest = null;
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
  function pushPlayer(sourcePosition, target, velocity) {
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
        current[2] + direction[2] * velocity
      );
    } catch (error) {
      reportGameApiError("push", error);
    }
  }
  function isGadgetId(id) {
    return ["cloak", "door", "airhorn", "leash", "dagger", "rockets", "adrenaline"].indexOf(id) >= 0;
  }
  function activateGadget(state, id) {
    if (!GADGETS.enabled || phase !== "playing" || state.downed) {
      return;
    }
    const definition = GADGETS[id];
    const lastUsed = state.cooldowns[id] === void 0 ? -1e5 : state.cooldowns[id];
    if (clockMs - lastUsed < definition.cooldownMs) {
      sendPlayerMessage(state.id, id + " is still on cooldown.");
      return;
    }
    let destination = null;
    let leashTarget = null;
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
      sendPlayerMessage(state.id, "Cloak active for " + Math.ceil(duration / 1e3) + " seconds.");
    } else if (id === "door" && destination !== null) {
      teleport(state, destination);
      sendPlayerMessage(state.id, "Pocket Door used.");
    } else if (id === "airhorn") {
      const position = safePosition(state.id);
      try {
        api.broadcastSound(
          CONFIG.verified.sounds.airhorn,
          definition.soundVolume === void 0 ? 0.8 : definition.soundVolume,
          definition.soundRate === void 0 ? 1 : definition.soundRate,
          position === null ? void 0 : { playerIdOrPos: position },
          state.id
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
              current[2] + direction[2] * (definition.velocity || 0)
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
      sendPlayerMessage(state.id, id + " active for " + Math.ceil(duration / 1e3) + " seconds.");
    }
  }
  function applyDash(state, direction) {
    if (clockMs - state.lastDashAt < MOVEMENT2.dashCooldownMs) {
      return;
    }
    try {
      const current = api.getVelocity(state.id);
      api.setVelocity(
        state.id,
        current[0] + direction[0] * MOVEMENT2.dashVelocity,
        current[1],
        current[2] + direction[2] * MOVEMENT2.dashVelocity
      );
      state.lastDashAt = clockMs;
    } catch (error) {
      reportGameApiError("dash", error);
    }
  }
  function dash(state) {
    if (phase !== "playing" || state.downed) {
      return;
    }
    applyDash(state, facingDirection(state.id));
  }
  function lateralDash(state) {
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
  function brake(state) {
    if (phase !== "playing" || state.downed || clockMs - state.lastBrakeAt < MOVEMENT2.brakeCooldownMs) {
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
  function reviveNearest(reviverId, silent = false) {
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
    if (clockMs - reviver.lastInteractAt < MOVEMENT2.interactDebounceMs) {
      return;
    }
    const reviverPosition = safePosition(reviver.id);
    if (reviverPosition === null) {
      return;
    }
    let best = null;
    let bestDistance = RULES2.reviveRangeBlocks;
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
    best.tagImmuneUntil = clockMs + RULES2.tagImmunityMs;
    setPose(best, "standing");
    refreshVisuals(best);
    awardGems(reviver, RULES2.reviveRewardGems);
    sendPlayerMessage(reviver.id, "Revived " + playerName(best.id) + ".");
    announce(playerName(best.id) + " was revived by " + playerName(reviver.id), UI2.announcementMs.revive);
    updateAllUi(true);
  }
  function handleButton(playerId, buttonId) {
    const state = ensurePlayer(playerId);
    if (buttonId === "left" || buttonId === "right") {
      const direction = buttonId === "left" ? -1 : 1;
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
  function handleButtonReleased(playerId, buttonId) {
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
  function handleAttemptAltAction(_playerId, _x, _y, _z, _block, targetEId) {
    if (isManagedMesh(targetEId)) {
      return;
    }
    return "preventAction";
  }
  function handleAltAction(playerId, _x, _y, _z, _block, targetEId) {
    const state = players[playerId];
    if (!state || clockMs - state.lastInteractAt < MOVEMENT2.interactDebounceMs) {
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
  function handlePlayerDamagingOtherPlayer(attackingPlayer, damagedPlayer, _damageDealt, _withItem, _bodyPartHit, _damagerDbId) {
    const attacker = players[attackingPlayer];
    const target = players[damagedPlayer];
    if (phase === "playing" && attacker && attacker.role === "chaser" && !attacker.downed && clockMs >= attacker.tagImmuneUntil && target && target.role === "runner" && !target.downed && clockMs >= target.tagImmuneUntil) {
      const attackerPosition = safePosition(attacker.id);
      const targetPosition = safePosition(target.id);
      if (attackerPosition !== null && targetPosition !== null) {
        let range = RULES2.attackRangeBlocks;
        if (clockMs < attacker.daggerUntil) {
          range *= GADGETS.dagger.tagRangeMultiplier;
        }
        if (distanceXZ(attackerPosition, targetPosition) <= range && Math.abs(attackerPosition[1] - targetPosition[1]) <= RULES2.tagVerticalToleranceBlocks) {
          downRunner(target, attacker);
        }
      }
    }
    return "preventDamage";
  }
  function handleRespawnRequest(playerId) {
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
  function handleTick(ms) {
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
      if (activeCount() < RULES2.minPlayers || !RULES2.autoStart) {
        phaseStartedAt = -1;
      } else {
        if (phaseStartedAt < 0) {
          phaseStartedAt = clockMs;
        }
        if (clockMs - phaseStartedAt >= RULES2.lobbyStartDelayMs) {
          startCountdown();
        }
      }
    } else if (phase === "countdown") {
      if (activeCount() < RULES2.minPlayers) {
        returnToLobby();
      } else if (clockMs - phaseStartedAt >= RULES2.countdownMs) {
        startRound();
      }
    } else if (phase === "playing") {
      checkDownedTimeouts();
      if (tickCount % RULES2.tagCheckEveryTicks === 0) {
        checkTags();
      }
      if (phase === "playing") {
        checkCheckpoints();
      }
      if (phase === "playing") {
        checkRoundTime();
      }
    } else if (phase === "ended") {
      if (clockMs - phaseStartedAt >= RULES2.roundEndDelayMs) {
        if (activeCount() >= RULES2.minPlayers) {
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
  function handlePeriodicSave() {
    flushDirtyPlayers(players);
    lastSaveCheckAt = clockMs;
  }
  function handleClose(_serverIsShuttingDown) {
    const ids = playerIds();
    for (let i = 0; i < ids.length; i += 1) {
      savePlayer(players[ids[i]]);
    }
    removeMeshes();
  }
  function handleWorldAttemptChangeBlock(x, y, z, _fromBlock, _toBlock, initiatorDbId) {
    if (initiatorDbId !== null && isProtectedPosition(vec(x, y, z))) {
      return "preventChange";
    }
  }

  // bloxd/index.ts
  tick = (ms) => handleTick(ms);
  onClose = (serverIsShuttingDown) => handleClose(serverIsShuttingDown);
  onPlayerJoin = (playerId) => handleJoin(playerId);
  onPlayerLeave = (playerId) => handleLeave(playerId);
  onRespawnRequest = (playerId) => handleRespawnRequest(playerId);
  onPlayerPressedButton = (playerId, buttonId) => handleButton(playerId, buttonId);
  onPlayerReleasedButton = (playerId, buttonId) => handleButtonReleased(playerId, buttonId);
  onTouchscreenActionButton = (playerId, touchDown) => {
    if (touchDown) {
      handleButton(playerId, "revive");
    }
  };
  onPlayerAttemptAltAction = (playerId, x, y, z, block, targetEId) => handleAttemptAltAction(playerId, x, y, z, block, targetEId);
  onPlayerAltAction = (playerId, x, y, z, block, targetEId) => handleAltAction(playerId, x, y, z, block, targetEId);
  onPlayerAttemptChangeBlock = () => "preventChange";
  onPlayerDamagingOtherPlayer = (attackingPlayer, damagedPlayer, damageDealt, withItem, bodyPartHit, damagerDbId) => handlePlayerDamagingOtherPlayer(
    attackingPlayer,
    damagedPlayer,
    damageDealt,
    withItem,
    bodyPartHit,
    damagerDbId
  );
  onWorldAttemptChangeBlock = (x, y, z, fromBlock, toBlock, initiatorDbId) => handleWorldAttemptChangeBlock(x, y, z, fromBlock, toBlock, initiatorDbId);
  onAttemptKillPlayer = () => "preventDeath";
  doPeriodicSave = () => handlePeriodicSave();
  initialize();
})();
```

## `tests/standalone-smoke.cjs`

```js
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
```

