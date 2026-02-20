// game.js

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const paddleW = 10, paddleH = 100;
const ballR = 8;

let leftY = (H - paddleH) / 2;
let rightY = (H - paddleH) / 2;
let ballX = W / 2;
let ballY = H / 2;
let speedX = 3;
let speedY = 3;
let leftScore = 0;
let rightScore = 0;

let animationId;
let paused = false;

// Input handling
const keys = {};
window.addEventListener('keydown', e => keys[e.key] = true);
window.addEventListener('keyup', e => keys[e.key] = false);

function updatePaddles() {
  const paddleSpeed = 6;
  if (keys['w'] && leftY > 0) leftY -= paddleSpeed;
  if (keys['s'] && leftY < H - paddleH) leftY += paddleSpeed;
  if (keys['ArrowUp'] && rightY > 0) rightY -= paddleSpeed;
  if (keys['ArrowDown'] && rightY < H - paddleH) rightY += paddleSpeed;
}

// Simple sound using Web Audio API
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, duration = 0.05) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  osc.type = 'square';
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}
function playHit() { playTone(440); }
function playScore() { playTone(880); }

function resetBall() {
  ballX = W / 2;
  ballY = H / 2;
  // Preserve current speed magnitude, randomize direction
  const dirX = Math.sign(speedX);
  const dirY = Math.sign(speedY);
  // If speedX or speedY is 0 (initially), set to 3
  speedX = dirX === 0 ? 3 : Math.abs(speedX) * dirX;
  speedY = dirY === 0 ? 3 : Math.abs(speedY) * dirY;
}

function updateBall() {
  ballX += speedX;
  ballY += speedY;

  // Top / Bottom
  if (ballY - ballR <= 0 || ballY + ballR >= H) {
    speedY = -speedY;
  }

  // Left paddle
  if (ballX - ballR <= paddleW && ballY >= leftY && ballY <= leftY + paddleH) {
    speedX = Math.abs(speedX);
    playHit();
  }

  // Right paddle
  if (ballX + ballR >= W - paddleW && ballY >= rightY && ballY <= rightY + paddleH) {
    speedX = -Math.abs(speedX);
    playHit();
  }

  // Score
  if (ballX < 0) {
    rightScore++;
    playScore();
    speedX = Math.abs(speedX);
    increaseDifficulty();
    resetBall();
  }
  if (ballX > W) {
    leftScore++;
    playScore();
    speedX = -Math.abs(speedX);
    increaseDifficulty();
    resetBall();
  }
}

function increaseDifficulty() {
  const factor = 1.05;
  const maxSpeed = 10;
  speedX = Math.sign(speedX) * Math.min(maxSpeed, Math.abs(speedX) * factor);
  speedY = Math.sign(speedY) * Math.min(maxSpeed, Math.abs(speedY) * factor);
}

function draw() {
  ctx.clearRect(0,0,W,H);
  // Paddles
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, leftY, paddleW, paddleH);
  ctx.fillRect(W - paddleW, rightY, paddleW, paddleH);

  // Ball
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballR, 0, Math.PI*2);
  ctx.fill();

  // Scores
  ctx.font = '30px Arial';
  ctx.fillText(leftScore, W/4, 50);
  ctx.fillText(rightScore, 3*W/4, 50);
}

function loop() {
  if (paused) {
    animationId = requestAnimationFrame(loop);
    return;
  }
  updatePaddles();
  updateBall();
  draw();
  animationId = requestAnimationFrame(loop);
}

document.getElementById('startBtn').addEventListener('click', () => { audioCtx.resume();
  if (animationId) cancelAnimationFrame(animationId);
  resetBall(); leftScore = 0; rightScore = 0; paused = false;
  document.getElementById('pauseBtn').textContent = 'Pause';
  loop();
});

document.getElementById('pauseBtn').addEventListener('click', () => {
  paused = !paused;
  document.getElementById('pauseBtn').textContent = paused ? 'Resume' : 'Pause';
});

document.getElementById('fsBtn').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    canvas.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
});
