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
