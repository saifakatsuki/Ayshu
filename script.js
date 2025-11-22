/* ===================== PROTECTION / USER DISPLAY ===================== */
// If not logged in, main.html already redirected on load.
// Show username in the profile name if available


/* Logout button */
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('currentUser');
    // optional: keep credentials for re-login or remove them as you prefer
    window.location.href = 'login.html';
  });
}

/* ===================== BACKGROUND PARTICLES ===================== */
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas && bgCanvas.getContext ? bgCanvas.getContext('2d') : null;
function resizeBG(){ if(bgCanvas){ bgCanvas.width = innerWidth; bgCanvas.height = innerHeight; } }
resizeBG();
window.addEventListener('resize', () => { resizeBG(); initParticles(); });

let bgParticles = [];
function initParticles(){
  if(!bgCanvas) return;
  bgParticles = [];
  const count = Math.floor(Math.max(80, innerWidth / 12));
  for(let i=0;i<count;i++){
    bgParticles.push({
      x: Math.random()*innerWidth,
      y: Math.random()*innerHeight,
      r: Math.random()*2.6 + 0.6,
      vx: (Math.random()-0.5)*0.3,
      vy: (Math.random()-0.5)*0.25,
      alpha: Math.random()*0.9 + 0.1
    });
  }
}
function drawBG(){
  if(!bgCtx) return;
  bgCtx.clearRect(0,0,bgCanvas.width,bgCanvas.height);
  for(const p of bgParticles){
    p.x += p.vx; p.y += p.vy;
    if(p.x < -10) p.x = innerWidth + 10;
    if(p.x > innerWidth + 10) p.x = -10;
    if(p.y < -10) p.y = innerHeight + 10;
    if(p.y > innerHeight + 10) p.y = -10;
    bgCtx.beginPath();
    bgCtx.fillStyle = `rgba(255,120,180, ${p.alpha})`;
    bgCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
    bgCtx.fill();
  }
  requestAnimationFrame(drawBG);
}
initParticles(); drawBG();

/* ===================== FALLING SNOW ===================== */
const existingSnowLayer = document.getElementById('snowLayer');
const snowLayer = existingSnowLayer || document.createElement('div');
if(!existingSnowLayer){
  snowLayer.id = 'snowLayer';
  document.body.appendChild(snowLayer);
}

function createSnowflake(){
  const flake = document.createElement('div');
  flake.className = 'snow';
  const size = Math.random()*10 + 6;
  flake.style.width = `${size}px`;
  flake.style.height = `${size}px`;
  flake.style.left = `${Math.random()*100}%`;
  const duration = Math.random()*7 + 5; // 5s - 12s
  flake.style.animationDuration = `${duration}s`;
  if(Math.random() < 0.3) flake.classList.add('sparkle');
  snowLayer.appendChild(flake);
  flake.addEventListener('animationend', () => flake.remove());
}
setInterval(() => {
  createSnowflake();
  if(Math.random() < 0.4) createSnowflake();
}, 100);

/* ===================== FLOATING BUTTERFLIES ===================== */
const butterflyLayer = document.getElementById('butterflyLayer');
function spawnButterfly(){
  if(!butterflyLayer) return;
  const b = document.createElement('div');
  b.className='butterfly';
  b.innerHTML = '🦋';
  b.style.position='absolute';
  b.style.left = `${Math.random()*100}%`;
  b.style.top = `${Math.random()*60 + 5}%`;
  b.style.fontSize = `${Math.random()*18 + 18}px`;
  b.style.opacity = 0.95;
  b.style.transition = 'transform 6s linear, left 6s linear, top 6s linear';
  butterflyLayer.appendChild(b);
  const dx = Math.random()*80 + 10;
  const dy = Math.random()*60 + 10;
  setTimeout(()=> {
    b.style.left = `${dx}%`; b.style.top = `${dy}%`;
    b.style.transform = `rotate(${Math.random()*360}deg) translateX(${(Math.random()-0.5)*20}px)`;
  }, 50);
  setTimeout(()=> b.remove(), 6500);
}
setInterval(()=> { if(Math.random()<0.7) spawnButterfly(); }, 1500);

/* ===================== MUSIC VISUALIZER ===================== */
const audioEl = document.getElementById('audio');
const visCanvas = document.getElementById('visCanvas');
const vCtx = visCanvas && visCanvas.getContext ? visCanvas.getContext('2d') : null;
function resizeVis(){
  try {
    if(!visCanvas) return;
    visCanvas.width = Math.min(800, document.querySelector('.music-card').clientWidth);
    visCanvas.height = 120;
    vCtx && vCtx.clearRect(0,0,visCanvas.width,visCanvas.height);
  } catch(e){}
}
resizeVis(); window.addEventListener('resize', resizeVis);

let audioCtx, analyser, source, dataArray, bufferLength;
function setupAudio(){
  if(audioCtx) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
    source = audioCtx.createMediaElementSource(audioEl);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    drawVisualizer();
  } catch(e){}
}
if (audioEl) {
  audioEl.addEventListener('play', ()=> { setupAudio(); if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); });
}

function drawVisualizer(){
  requestAnimationFrame(drawVisualizer);
  if(!analyser || !vCtx) return;
  analyser.getByteFrequencyData(dataArray);
  vCtx.clearRect(0,0,visCanvas.width,visCanvas.height);
  const barWidth = (visCanvas.width / bufferLength) * 1.6;
  let x = 0;
  for(let i=0;i<bufferLength;i++){
    const v = dataArray[i] / 255;
    const h = v * visCanvas.height;
    const hue = 320 - (i / bufferLength) * 160;
    vCtx.fillStyle = `hsl(${hue} 85% ${40 + v*30}%)`;
    vCtx.beginPath();
    vCtx.roundRect(x, visCanvas.height - h, barWidth*0.8, h, 6);
    vCtx.fill();
    x += barWidth + 1;
  }
}
if(!CanvasRenderingContext2D.prototype.roundRect){
  CanvasRenderingContext2D.prototype.roundRect = function(x,y,w,h,r){
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.beginPath();
    this.moveTo(x+r, y);
    this.arcTo(x+w, y, x+w, y+h, r);
    this.arcTo(x+w, y+h, x, y+h, r);
    this.arcTo(x, y+h, x, y, r);
    this.arcTo(x, y, x+w, y, r);
    this.closePath();
    return this;
  }
}

/* ===================== MOBILE MENU / THEME SWITCH ===================== */
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if(menuBtn && mobileMenu) menuBtn.addEventListener('click', ()=> mobileMenu.classList.toggle('hidden'));

const themeToggle = document.getElementById('themeToggle');
if(themeToggle){
  themeToggle.addEventListener('click', ()=>{
    document.body.classList.toggle('theme-pink');
    document.body.classList.toggle('theme-dark');
    themeToggle.textContent = document.body.classList.contains('theme-pink') ? '🌙' : '🌸';
  });
}

/* ===================== INIT ===================== */
document.addEventListener('DOMContentLoaded', ()=> {
  resizeBG();
  resizeVis();
  for(let i=0;i<3;i++) setTimeout(spawnButterfly, i*700);
});
