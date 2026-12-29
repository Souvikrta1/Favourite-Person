// ---------- Scene Navigation ----------
let currentScene = 1;
function goToScene(num) {
  document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
  const next = document.getElementById(`scene-${num}`);
  if (next) next.classList.add('active');
  currentScene = num;

  if (num === 5) spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
  if (num === 6) spawnConfettiBurst(window.innerWidth * 0.65, window.innerHeight * 0.4);
  if (num === 8) startFinaleSequence();
}

// ---------- Background Mini Lanterns ----------
const miniContainer = document.getElementById('mini-lanterns');
for (let i = 0; i < 18; i++) {
  const l = document.createElement('div');
  l.className = 'mini-lantern';
  l.style.left = Math.random() * 100 + 'vw';
  l.style.animationDuration = (10 + Math.random() * 12) + 's';
  l.style.animationDelay = (Math.random() * 12) + 's';
  const scale = 0.55 + Math.random() * 0.7;
  l.style.transform = `scale(${scale})`;
  miniContainer.appendChild(l);
}

// ---------- Scene 2: Lantern Click ----------
function releaseLantern() {
  const lantern = document.getElementById('main-lantern');
  lantern.classList.add('fly-away');
  setTimeout(() => goToScene(3), 1500);
}

// ---------- Scene 4: Rockets / Wishes ----------
let launchedCount = 0;
function launchRocket(el, message) {
  if (el.classList.contains('launched')) return;
  el.classList.add('launched');
  document.getElementById('wish-text').textContent = message;
  spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.3, true);
  launchedCount++;
  if (launchedCount >= 3) {
    setTimeout(() => {
      document.getElementById('wishes-next-btn').style.display = 'inline-block';
    }, 700);
  }
}

// ---------- Scene 5: Promises ----------
const promises = [
  'Choosing you, every day',
  'Holding your hand, always',
  'Cheering loudest for you'
];
let pIndex = 0;
function nextPromise() {
  pIndex = (pIndex + 1) % promises.length;
  document.getElementById('promise-text').textContent = promises[pIndex];
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === pIndex));
  spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
  if (pIndex === promises.length - 1) {
    document.getElementById('promise-next-btn').style.display = 'inline-block';
  }
}

// ---------- Scene 7: Polaroid Stack (Reads directly from HTML) ----------
let activeCard = 0;
const polaroidCards = document.querySelectorAll('#polaroid-stage .polaroid');

function updatePolaroidStack() {
  const total = polaroidCards.length;
  polaroidCards.forEach((card, idx) => {
    const offset = (idx - activeCard + total) % total;
    const rot = offset === 0 ? -2 : offset === 1 ? 7 : -9;
    const transX = offset === 0 ? 0 : offset === 1 ? 22 : -22;
    const scale = offset === 0 ? 1 : 0.88;
    card.style.zIndex = total - offset;
    card.style.transform = `translateX(${transX}px) rotate(${rot}deg) scale(${scale})`;
    card.style.opacity = offset === 0 ? 1 : 0.72;
  });
}

function cyclePolaroid() {
  activeCard = (activeCard + 1) % polaroidCards.length;
  updatePolaroidStack();
}

updatePolaroidStack();

// ---------- Scene 8: Finale Sequence ----------
function startFinaleSequence() {
  ['f-1', 'f-2', 'f-3', 'f-4', 'f-5'].forEach((id, i) => {
    setTimeout(() => document.getElementById(id).classList.add('show'), i * 650);
  });
  setTimeout(() => {
    document.getElementById('f-big').style.opacity = '1';
    spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.35, true);
  }, 3600);
  setTimeout(() => {
    document.getElementById('f-sub').style.opacity = '1';
    spawnConfettiBurst(window.innerWidth * 0.3, window.innerHeight * 0.45, true);
    spawnConfettiBurst(window.innerWidth * 0.7, window.innerHeight * 0.45, true);
  }, 4500);
}

// ---------- Starfield + Sparkles/Confetti Canvas ----------
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let width, height;
const stars = [];
const particles = [];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

for (let i = 0; i < 120; i++) {
  stars.push({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.8 + 0.3,
    alpha: Math.random(),
    speed: 0.008 + Math.random() * 0.02
  });
}

function spawnConfettiBurst(x, y, golden = false) {
  const colors = golden
    ? ['#ffe88a', '#f5d061', '#ffffff', '#ff9f43']
    : ['#f5d061', '#ff7b9c', '#ffffff', '#a29bfe', '#55efc4'];
  for (let i = 0; i < 45; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 3 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    });
  }
}

function animate() {
  ctx.clearRect(0, 0, width, height);

  // Stars
  stars.forEach(s => {
    s.alpha += s.speed;
    const op = (Math.sin(s.alpha) + 1) / 2;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + op * 0.75})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Confetti & Sparkles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.life -= 0.018;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(animate);
}
animate();
