const LEVEL_CONFIG = {
  cols: 11,
  rows: 11,
  tileSize: 40,
  startPos: { x: 1, y: 5 },
  alignmentToleranceDeg: 12,
  baseBridgeCount: 2,
  baseSpawnRateMs: 2600,
  spawnRateStepMs: 250,
  minSpawnRateMs: 1200,
  baseCorniceSpeed: 0.04,
  corniceSpeedStep: 0.008,
  shadowDelayMs: 3000
};

function createLevelData(level, cols = LEVEL_CONFIG.cols, rows = LEVEL_CONFIG.rows) {
  const count = LEVEL_CONFIG.baseBridgeCount + level;
  const used = new Set([`${LEVEL_CONFIG.startPos.x},${LEVEL_CONFIG.startPos.y}`]);
  const bridges = [];

  while (bridges.length < count) {
    const bx = 3 + Math.floor(Math.random() * (cols - 4));
    const by = 1 + Math.floor(Math.random() * (rows - 2));
    const key = `${bx},${by}`;
    if (!used.has(key)) {
      used.add(key);
      bridges.push({
        x: bx,
        y: by,
        targetAngle: (Math.floor(Math.random() * 16) + 1) * 10,
        revealed: false
      });
    }
  }

  return bridges;
}

function getCorniceSpawnRate(level) {
  return Math.max(
    LEVEL_CONFIG.minSpawnRateMs,
    LEVEL_CONFIG.baseSpawnRateMs - level * LEVEL_CONFIG.spawnRateStepMs
  );
}

function getCorniceSpeed(level) {
  return LEVEL_CONFIG.baseCorniceSpeed + level * LEVEL_CONFIG.corniceSpeedStep;
}
