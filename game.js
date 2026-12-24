const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('filterAngle');
const angleVal = document.getElementById('angleVal');

const COLS = 13, ROWS = 11, TILE = 40;
let level = 1, score = 0, running = false;
let player = { x: 1, y: 5 };
let trail = [];
let bridges = [];
let cornices = [];
let startTime = 0, lastCornice = 0;

slider.addEventListener('input', () => {
  angleVal.textContent = slider.value + '°';
  checkBridgeAlignment();
});

window.addEventListener('keydown', e => {
  if (!running) return;
  if (e.key === 'ArrowUp' || e.key === 'w') move(0, -1);
  if (e.key === 'ArrowDown' || e.key === 's') move(0, 1);
  if (e.key === 'ArrowLeft' || e.key === 'a') move(-1, 0);
  if (e.key === 'ArrowRight' || e.key === 'd') move(1, 0);
  if (e.key === 'q') { slider.value = Math.max(0, +slider.value - 10); slider.dispatchEvent(new Event('input')); }
  if (e.key === 'e') { slider.value = Math.min(180, +slider.value + 10); slider.dispatchEvent(new Event('input')); }
});

function initLevel() {
  player = { x: 1, y: 5 };
  trail = [{ x: 1, y: 5, t: performance.now() }];
  bridges = [];
  cornices = [];
  const count = 2 + level;
  const used = new Set(['1,5']);
  while (bridges.length < count) {
    const bx = 3 + Math.floor(Math.random() * (COLS - 4));
    const by = 1 + Math.floor(Math.random() * (ROWS - 2));
    const key = `${bx},${by}`;
    if (!used.has(key)) {
      used.add(key);
      bridges.push({
        x: bx, y: by,
        targetAngle: (Math.floor(Math.random() * 16) + 1) * 10,
        revealed: false
      });
    }
  }
  updateHUD();
}

function startGame() {
  level = 1; score = 0; running = true;
  startTime = performance.now();
  lastCornice = startTime;
  document.getElementById('overlay').style.display = 'none';
  initLevel();
  requestAnimationFrame(loop);
}

function move(dx, dy) {
  if (!running) return;
  const nx = Math.max(0, Math.min(COLS - 1, player.x + dx));
  const ny = Math.max(0, Math.min(ROWS - 1, player.y + dy));
  if (nx !== player.x || ny !== player.y) {
    player.x = nx;
    player.y = ny;
    trail.push({ x: nx, y: ny, t: performance.now() });
    checkBridgeAlignment();
  }
}

function checkBridgeAlignment() {
  const curAngle = +slider.value;
  bridges.forEach(b => {
    if (!b.revealed && b.x === player.x && b.y === player.y) {
      if (Math.abs(curAngle - b.targetAngle) <= 12) {
        b.revealed = true;
        score += 100 * level;
        updateHUD();
        if (bridges.every(br => br.revealed)) {
  if (level < 4) {
    level++;
    setTimeout(initLevel, 400);
  } else {
    gameOver("Congratulations! All 4 Levels Completed!");
  }
}

      }
    }
  });
}

function updateHUD() {
  document.getElementById('lvl').textContent = level;
  const done = bridges.filter(b => b.revealed).length;
  document.getElementById('prog').textContent = `${done}/${bridges.length}`;
  document.getElementById('score').textContent = score;
}

function gameOver(reason) {
  running = false;
  const ov = document.getElementById('overlay');
  ov.style.display = 'flex';
  ov.innerHTML = `
    <h1 style="color:#f87171">EXPEDITION FAILED</h1>
    <p>${reason}<br><br>Final Score: <b>${score}</b> (Stage ${level})</p>
    <button id="startBtn" onclick="startGame()">RETRY</button>
  `;
}

function loop(now) {
  if (!running) return;

  // Spawn shearing snow cornices
  const spawnRate = Math.max(1200, 2600 - level * 250);
  if (now - lastCornice > spawnRate) {
    lastCornice = now;
    const fromTop = Math.random() > 0.5;
    cornices.push({
      x: 2 + Math.floor(Math.random() * (COLS - 3)),
      y: fromTop ? -0.5 : ROWS + 0.5,
      vy: (fromTop ? 1 : -1) * (0.04 + level * 0.008)
    });
  }

  // Update cornices
  for (let i = cornices.length - 1; i >= 0; i--) {
    cornices[i].y += cornices[i].vy;
    if (Math.abs(cornices[i].x - player.x) < 0.55 && Math.abs(cornices[i].y - player.y) < 0.55) {
      return gameOver("Hit by a shearing snow cornice!");
    }
    if (cornices[i].y < -1 || cornices[i].y > ROWS + 1) cornices.splice(i, 1);
  }

  // 3-second trailing shadow hazard
  let shadowPos = null;
  for (let i = trail.length - 1; i >= 0; i--) {
    if (now - trail[i].t >= 3000) {
      shadowPos = trail[i];
      trail.splice(0, i);
      break;
    }
  }

  if (shadowPos && shadowPos.x === player.x && shadowPos.y === player.y) {
    return gameOver("Caught by the 3-second trailing shadow hazard!");
  }

  draw(shadowPos);
  requestAnimationFrame(loop);
}

function draw(shadowPos) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Icefield grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath(); ctx.moveTo(c * TILE, 0); ctx.lineTo(c * TILE, canvas.height); ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * TILE); ctx.lineTo(canvas.width, r * TILE); ctx.stroke();
  }

  // Crevasse bridges & polarized stress lines
  const curAngle = +slider.value;
  bridges.forEach(b => {
    const cx = b.x * TILE + TILE / 2;
    const cy = b.y * TILE + TILE / 2;
    ctx.fillStyle = b.revealed ? 'rgba(34, 197, 94, 0.25)' : 'rgba(14, 165, 233, 0.2)';
    ctx.fillRect(b.x * TILE + 3, b.y * TILE + 3, TILE - 6, TILE - 6);
    ctx.strokeStyle = b.revealed ? '#4ade80' : '#38bdf8';
    ctx.strokeRect(b.x * TILE + 3, b.y * TILE + 3, TILE - 6, TILE - 6);

    // Stress line visibility depends on cross-filter alignment
    const diff = Math.abs(curAngle - b.targetAngle);
    const clarity = b.revealed ? 1 : Math.max(0.1, 1 - diff / 90);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((b.targetAngle * Math.PI) / 180);
    ctx.strokeStyle = b.revealed ? '#4ade80' : `rgba(250, 204, 21, ${clarity})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.stroke();
    ctx.restore();

    if (b.revealed && b.x === player.x && b.y === player.y) {
      ctx.fillStyle = '#fde047';
      ctx.font = '10px sans-serif';
      ctx.fillText(`${b.targetAngle}°`, b.x * TILE + 8, b.y * TILE + 13);
    }
  });

  // Shearing snow cornices
  cornices.forEach(cn => {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cn.x * TILE + TILE / 2, cn.y * TILE + 4);
    ctx.lineTo(cn.x * TILE - 4, cn.y * TILE + TILE - 4);
    ctx.lineTo(cn.x * TILE + 4, cn.y * TILE + TILE - 4);
    ctx.closePath();
    ctx.fill();
  });

  // Trailing shadow hazard
  if (shadowPos) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.beginPath();
    ctx.arc(shadowPos.x * TILE + TILE / 2, shadowPos.y * TILE + TILE / 2, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player (Polariscope unit)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(player.x * TILE + TILE / 2, player.y * TILE + TILE / 2, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
}
