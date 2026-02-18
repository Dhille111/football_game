const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const width = canvas.width;
const height = canvas.height;

const player = { x: 100, y: height/2, w: 20, h: 20, speed: 4 };
const enemy = { x: 680, y: height/2, w: 20, h: 20, speed: 2.2 };
const ball = { x: width/2, y: height/2, r: 8, vx: 0, vy: 0 };

let keys = {};
let score = { player: 0, enemy: 0 };
let running = false;
let spacePressed = false;

window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

// Hook UI buttons
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
if(startBtn) startBtn.addEventListener('click', ()=> { running = true; startBtn.disabled = true; });
if(restartBtn) restartBtn.addEventListener('click', ()=> { score.player = 0; score.enemy = 0; resetBall(); running = true; startBtn.disabled = true; });

function resetBall(lastScorer){
  ball.x = width/2; ball.y = height/2; ball.vx = (Math.random()*2-1)*2; ball.vy = (Math.random()*2-1)*2;
}

function update(){
  if(!running) return;
  // player movement
  if(keys['ArrowUp']) player.y -= player.speed;
  if(keys['ArrowDown']) player.y += player.speed;
  if(keys['ArrowLeft']) player.x -= player.speed;
  if(keys['ArrowRight']) player.x += player.speed;

  // bounds
  player.x = Math.max(0, Math.min(width-player.w, player.x));
  player.y = Math.max(0, Math.min(height-player.h, player.y));

  // simple enemy AI: move towards ball
  const dx = ball.x - enemy.x;
  const dy = ball.y - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  enemy.x += (dx/dist) * enemy.speed;
  enemy.y += (dy/dist) * enemy.speed;

  // ball physics
  ball.x += ball.vx; ball.y += ball.vy;
  ball.vx *= 0.995; ball.vy *= 0.995;

  // collisions with walls
  if(ball.y - ball.r < 0 || ball.y + ball.r > height) ball.vy *= -1;

  // player-ball collision
  if(rectCircleColliding(player, ball)){
    // if space pressed, stronger kick outward
    if(keys['Space'] && !spacePressed){
      spacePressed = true;
      const nx = (ball.x - (player.x+player.w/2));
      const ny = (ball.y - (player.y+player.h/2));
      const mag = Math.hypot(nx, ny) || 1;
      ball.vx = (nx/mag) * 8 + (Math.random()*1-0.5);
      ball.vy = (ny/mag) * 8 + (Math.random()*1-0.5);
    } else if(!keys['Space']){
      // gentle nudge when colliding without space
      const nx = (ball.x - (player.x+player.w/2));
      const ny = (ball.y - (player.y+player.h/2));
      ball.vx = nx*0.12 + 1.5;
      ball.vy = ny*0.12;
    }
  }

  // reset spacePressed when key released
  if(!keys['Space']) spacePressed = false;

  // enemy-ball collision
  if(rectCircleColliding(enemy, ball)){
    const nx = (ball.x - (enemy.x+enemy.w/2));
    const ny = (ball.y - (enemy.y+enemy.h/2));
    ball.vx = nx*0.12 - 2;
    ball.vy = ny*0.12;
  }

  // simple goals
  if(ball.x < 0){ score.enemy += 1; resetBall(); }
  if(ball.x > width){ score.player += 1; resetBall(); }
}

function rectCircleColliding(rect, circle){
  const distX = Math.abs(circle.x - rect.x-rect.w/2);
  const distY = Math.abs(circle.y - rect.y-rect.h/2);
  if (distX > (rect.w/2 + circle.r)) return false;
  if (distY > (rect.h/2 + circle.r)) return false;
  if (distX <= (rect.w/2) || distY <= (rect.h/2)) return true;
  const dx = distX-rect.w/2; const dy = distY-rect.h/2;
  return (dx*dx+dy*dy <= (circle.r*circle.r));
}

function draw(){
  ctx.fillStyle = '#2b7a2b';
  ctx.fillRect(0, 0, width, height);

  // midline
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(width/2, 0); ctx.lineTo(width/2, height); ctx.stroke();

  // goals (simple)
  ctx.fillStyle = '#ccc'; ctx.fillRect(0, height/2-60, 8, 120);
  ctx.fillRect(width-8, height/2-60, 8, 120);

  // players
  ctx.fillStyle = '#0044cc'; ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#cc0000'; ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);

  // ball
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2); ctx.fill();

  // score
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
  ctx.fillText(`Player: ${score.player}`, 16, 24);
  ctx.fillText(`Enemy: ${score.enemy}`, width-120, 24);
}

function loop(){ update(); draw(); requestAnimationFrame(loop); }

resetBall();
requestAnimationFrame(loop);
