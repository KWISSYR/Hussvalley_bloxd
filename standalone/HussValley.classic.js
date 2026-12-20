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
