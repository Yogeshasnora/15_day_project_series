
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let W = canvas.width = innerWidth;
let H = canvas.height = innerHeight;
window.addEventListener('resize', ()=>{ W=canvas.width=innerWidth; H=canvas.height=innerHeight; initDots(); });

let dots = [];
function initDots(count = 90){
  dots = [];
  for(let i=0;i<count;i++){
    dots.push({
      x: Math.random()*W,
      y: Math.random()*H,
      r: 0.6 + Math.random()*2.0,
      vx: (Math.random()-0.5)*0.15,
      vy: (Math.random()-0.5)*0.15,
      alpha: 0.08 + Math.random()*0.22,
      phase: Math.random()*Math.PI*2
    });
  }
}
function drawDots(t){
  ctx.clearRect(0,0,W,H);
  // soft vignette
  const g = ctx.createRadialGradient(W/2,H/2,10, W/2,H/2, Math.max(W,H)/1.1);
  g.addColorStop(0, 'rgba(255,255,255,0.02)');
  g.addColorStop(1, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

  for(const d of dots){
    d.x += d.vx + Math.cos(d.phase + t/8000)*0.02;
    d.y += d.vy + Math.sin(d.phase + t/7000)*0.02;
    // wrap
    if(d.x < -10) d.x = W+10;
    if(d.x > W+10) d.x = -10;
    if(d.y < -10) d.y = H+10;
    if(d.y > H+10) d.y = -10;
    ctx.beginPath();
    ctx.fillStyle = `rgba(255,255,255,${d.alpha})`;
    ctx.arc(d.x, d.y, d.r, 0, Math.PI*2);
    ctx.fill();
  }
  requestAnimationFrame(drawDots);
}
initDots();
requestAnimationFrame(drawDots);

/* ---------------------------
   palette UI + copy logic
   ---------------------------*/
const paletteBox = document.getElementById('paletteBox');
const generateBtn = document.getElementById('generateBtn');
const particleLayer = document.getElementById('particle-layer');

function genColor(){
  return '#'+Math.floor(Math.random()*0xFFFFFF).toString(16).padStart(6,'0').toUpperCase();
}

function spawnParticles(x,y,color){
  // small nice burst
  for(let i=0;i<12;i++){
    const el = document.createElement('div');
    const size = 6 + Math.random()*8;
    el.style.position = 'absolute';
    el.style.left = x + (Math.random()*40-20) + 'px';
    el.style.top = y + (Math.random()*40-20) + 'px';
    el.style.width = el.style.height = size+'px';
    el.style.borderRadius = '50%';
    el.style.background = color;
    el.style.opacity = '0.95';
    el.style.pointerEvents = 'none';
    el.style.zIndex = 40;
    particleLayer.appendChild(el);

    const dx = (Math.random()*2-1)*140;
    const dy = (Math.random()*2-1)*80;
    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0 }
    ], { duration: 700 + Math.random()*500, easing: 'cubic-bezier(.2,.9,.2,1)'});

    setTimeout(()=> el.remove(), 1400);
  }
}

function copyToClipboard(text){
  if(navigator.clipboard && navigator.clipboard.writeText){
    return navigator.clipboard.writeText(text);
  }
  // fallback
  const tmp = document.createElement('input');
  document.body.appendChild(tmp);
  tmp.value = text; tmp.select();
  try{ document.execCommand('copy'); }catch(e){}
  tmp.remove();
  return Promise.resolve();
}

function showCheck(card){
  let badge = card.querySelector('.check-badge');
  if(!badge){
    badge = document.createElement('div');
    badge.className = 'check-badge';
    badge.innerHTML = '<i class="fas fa-check"></i>&nbsp;<span>Copied</span>';
    card.appendChild(badge);
  }
  badge.classList.add('show');
  setTimeout(()=> badge.classList.remove('show'), 1100);
}

function createCard(hex, idx){
  const card = document.createElement('div');
  card.className = 'color-card';
  card.setAttribute('data-idx', idx);
  card.innerHTML = `
    <div class="swatch" aria-hidden="true" style="background:${hex};"></div>
    <div class="meta">
      <div class="hex">${hex}</div>
      <button class="icon-btn copy" title="Copy color">
        <i class="far fa-copy"></i>
      </button>
    </div>
  `;
  // click on swatch or copy button copies color
  const swatch = card.querySelector('.swatch');
  const copyBtn = card.querySelector('.icon-btn.copy');
  //speak
//   function speakColorName(hex) {
//     const apiUrl = `https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}`;
//     fetch(apiUrl)
//         .then(response => response.json())
//         .then(data => {
//             if (data.name && data.name.value) {
//                 const colorName = data.name.value;
//                 const utterance = new SpeechSynthesisUtterance(colorName);
//                 utterance.lang = 'en-US';
//                 utterance.rate = 0.9;
//                 utterance.pitch = 1.5;
//                 speechSynthesis.speak(utterance);
//             }
//         })
//         .catch(err => console.error("Color name fetch error:", err));
// }

// for female voice 
function speakColorName(hex) {
    const apiUrl = `https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}`;
    fetch(apiUrl)
        .then(response => response.json())
        .then(data => {
            if (data.name && data.name.value) {
                const colorName = data.name.value;
                const utterance = new SpeechSynthesisUtterance(colorName);
                utterance.lang = 'en-US';
                utterance.rate = 0.8; // slower speech
                utterance.pitch = 1.2; // slightly higher pitch for a softer tone

                // Try to pick a female voice
                const voices = speechSynthesis.getVoices();
                const femaleVoice = voices.find(v => 
                    v.name.toLowerCase().includes('zira') || 
                    v.name.toLowerCase().includes('woman') || 
                    v.name.toLowerCase().includes('samantha') || 
                    v.name.toLowerCase().includes('female')
                );
                if (femaleVoice) {
                    utterance.voice = femaleVoice;
                }

                speechSynthesis.speak(utterance);
            }
        })
        .catch(err => console.error('Error fetching color name:', err));
}



  function handleCopy(e){
    e && e.stopPropagation();
    copyToClipboard(hex).then(()=>{
      // icon -> check
      const icon = copyBtn.querySelector('i');
      icon.className = 'fas fa-check';
      copyBtn.classList.add('copied');
      // show check badge & particles
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width/2;
      const cy = r.top + r.height/2;
      spawnParticles(cx, cy, hex);
      showCheck(card);
      speakColorName(hex);
      setTimeout(()=> { icon.className = 'far fa-copy'; copyBtn.classList.remove('copied'); }, 900);
    });
  }

  swatch.addEventListener('click', handleCopy);
  copyBtn.addEventListener('click', handleCopy);

  // small entrance animation
  card.style.opacity = 0;
  card.style.transform = 'translateY(18px)';
  requestAnimationFrame(()=> {
    setTimeout(()=> { card.style.transition = 'all .45s cubic-bezier(.2,.9,.25,1)'; card.style.opacity=1; card.style.transform='translateY(0)'; }, idx*80);
  });

  return card;
}

function generatePalette(){
  paletteBox.innerHTML = '';
  const colors = [];
  for(let i=0;i<5;i++){
    colors.push(genColor());
  }
  colors.forEach((c,i)=> paletteBox.appendChild(createCard(c,i)));
}

// attach
generateBtn.addEventListener('click', generatePalette);

// initial
generatePalette();