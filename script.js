/* ============================================================
   Feliz Cumple mi Amor — script.js
   Carrusel 3D + Textos Rotativos + Partículas + Reproductor
   ============================================================ */

'use strict';

/* ══════════════════════════════════════════
   1. DATOS
   ══════════════════════════════════════════ */

const FOTOS = Array.from({ length: 10 }, (_, i) => `assets/fotos/foto${i + 1}.jpg`);

const FRASES = [
  "Eres mi universo entero 💖",
  "Contigo todo tiene sentido ✨",
  "Eres la más bella y única 🌌",
  "Eres la magia de mi vida 💫",
  "Cada día resplandeces más 🌹",
  "Tú eres mi lugar favorito 🏡",
  "Eres la otra mitad de mi alma 💕",
  "Eres mi luz en cada día ☀️",
  "Mi corazón solo late por ti 💓",
  "Siempre serás tú 🤍",
];

const TEXTOS_ROTATIVOS = [
  "Te Amo con toda mi alma 💖",
  "Eres mi razón de sonreír 🌸",
  "Mi amor hasta más allá del fin",
  "Todo es mejor contigo 🌌",
  "Eres mi felicidad perfecta ✨",
  "Eres mi universo 💫",
  "Amo todo de tí 💕",
  "Eres la la perfección de mi existencia 🌟",
  "Cada latido es tuyo 💗",
  "Nunca te sueltes de mí 🫂",
];

// Canciones en assets/music (rutas relativas)
// Agrega aquí los nombres exactos de tus archivos de música.
// El reproductor las cargará automáticamente.
const CANCIONES_AUTO = [
  { nombre: "Los Parras - Por Verte Feliz", ruta: "assets/music/Los Parras - Por Verte Feliz.mp3" },
  { nombre: "Ben E. King - Stand By Me", ruta: "assets/music/Ben E. King - Stand By Me.mp3" },
  { nombre: "Prince Royce - La Carretera", ruta: "assets/music/Prince Royce - La Carretera.mp3" },
];

/* ══════════════════════════════════════════
   2. CARRUSEL 3D CIRCULAR
   ══════════════════════════════════════════ */

const carouselEl = document.getElementById('carousel');
const sceneEl    = document.getElementById('scene');
const N          = FOTOS.length;
const PASO_DEG   = 360 / N;

// Construir tarjetas
FOTOS.forEach((rutaFoto, i) => {
  const card = document.createElement('div');
  card.className = 'card';

  // Imagen
  const img = document.createElement('img');
  img.src   = rutaFoto;
  img.alt   = `Foto ${i + 1}`;
  img.loading = 'lazy';
  img.decoding = 'async';

  // Si la imagen no carga, mostrar placeholder de emoji
  img.onerror = function () {
    this.remove();
    const ph = document.createElement('div');
    ph.className = 'card-placeholder';
    ph.textContent = '💖';
    card.insertBefore(ph, card.firstChild);
  };

  // Pie de tarjeta
  const pie   = document.createElement('div');
  pie.className = 'card-pie';

  const frase = document.createElement('div');
  frase.className = 'card-frase';
  frase.textContent = FRASES[i % FRASES.length];

  const num = document.createElement('div');
  num.className = 'card-numero';
  num.textContent = `${i + 1} / ${N}`;

  pie.append(frase, num);
  card.append(img, pie);
  carouselEl.appendChild(card);
});

// Calcular radio 3D según cantidad de tarjetas
function calcularRadio() {
  const cardW = parseFloat(
    getComputedStyle(document.documentElement)
      .getPropertyValue('--card-w') || '200'
  );
  return Math.round(cardW / (2 * Math.tan(Math.PI / N))) + 10;
}

function posicionarTarjetas() {
  const r = calcularRadio();
  Array.from(carouselEl.children).forEach((card, i) => {
    const angDeg = PASO_DEG * i;
    card.style.transform = `rotateY(${angDeg}deg) translateZ(${r}px)`;
  });
}

posicionarTarjetas();
window.addEventListener('resize', posicionarTarjetas);

// ── Interacción: touch + mouse ──
let rotY     = 0;
let startX   = null;
let startRot = 0;
let velX     = 0;
let lastX    = 0;
let raf      = null;
const SENS   = 0.32;

function aplicarRotacion(deg) {
  carouselEl.style.transform = `rotateY(${deg}deg)`;
}

// Inercia suave al soltar
function inercia() {
  if (Math.abs(velX) < 0.05) return;
  rotY  += velX;
  velX  *= 0.92;
  aplicarRotacion(rotY);
  raf = requestAnimationFrame(inercia);
}

// Touch
sceneEl.addEventListener('touchstart', (e) => {
  cancelAnimationFrame(raf);
  startX   = e.touches[0].clientX;
  startRot = rotY;
  lastX    = startX;
  velX     = 0;
}, { passive: true });

sceneEl.addEventListener('touchmove', (e) => {
  if (startX === null) return;
  const cx = e.touches[0].clientX;
  velX  = (cx - lastX) * SENS;
  lastX = cx;
  const dx = cx - startX;
  rotY = startRot + dx * SENS;
  aplicarRotacion(rotY);
}, { passive: true });

sceneEl.addEventListener('touchend', () => {
  startX = null;
  raf = requestAnimationFrame(inercia);
});

// Mouse
sceneEl.addEventListener('mousedown', (e) => {
  cancelAnimationFrame(raf);
  startX   = e.clientX;
  startRot = rotY;
  lastX    = startX;
  velX     = 0;
  sceneEl.style.cursor = 'grabbing';
  e.preventDefault();
});

window.addEventListener('mousemove', (e) => {
  if (startX === null) return;
  velX  = (e.clientX - lastX) * SENS;
  lastX = e.clientX;
  const dx = e.clientX - startX;
  rotY = startRot + dx * SENS;
  aplicarRotacion(rotY);
});

window.addEventListener('mouseup', () => {
  if (startX === null) return;
  startX = null;
  sceneEl.style.cursor = 'grab';
  raf = requestAnimationFrame(inercia);
});

/* ══════════════════════════════════════════
   3. TEXTOS ROTATIVOS
   ══════════════════════════════════════════ */

const textoEl = document.getElementById('textoAmor');
let textoIdx  = 0;

function cambiarTexto() {
  textoEl.style.opacity = '0';
  setTimeout(() => {
    textoEl.textContent = TEXTOS_ROTATIVOS[textoIdx % TEXTOS_ROTATIVOS.length];
    textoIdx++;
    textoEl.style.opacity = '1';
  }, 650);
}

cambiarTexto();
setInterval(cambiarTexto, 4200);

/* ══════════════════════════════════════════
   4. REPRODUCTOR DE MÚSICA
   ══════════════════════════════════════════ */

const audio        = document.getElementById('audioPlayer');
const btnPlay      = document.getElementById('btnPlay');
const btnAnterior  = document.getElementById('btnAnterior');
const btnSiguiente = document.getElementById('btnSiguiente');
const progreso     = document.getElementById('progreso');
const volumenSlider= document.getElementById('volumen');
const tiempoActual = document.getElementById('tiempoActual');
const tiempoTotal  = document.getElementById('tiempoTotal');
const repCancion   = document.getElementById('repCancion');
const repArtista   = document.getElementById('repArtista');
const repPortada   = document.getElementById('repPortada');
const repLista     = document.getElementById('repLista');
const repToggle    = document.getElementById('repToggle');
const repBody      = document.getElementById('repBody');
const repHeader    = document.getElementById('repHeader');

let canciones   = [];   // { nombre, url }
let idxActual   = -1;
let reproduciendo = false;

// ── Toggle panel ──
function togglePanel() {
  const abierto = repBody.classList.toggle('visible');
  repToggle.classList.toggle('abierto', abierto);
  repHeader.setAttribute('aria-expanded', String(abierto));
  repBody.setAttribute('aria-hidden', String(!abierto));
}

repToggle.addEventListener('click', togglePanel);
repHeader.addEventListener('click', (e) => {
  if (e.target !== repToggle) togglePanel();
});
repHeader.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePanel(); }
});

// ── Cargar canciones desde assets/music automáticamente ──
function cargarCancionesAuto() {
  // Limpia la lista y agrega las canciones predefinidas
  canciones = [];
  CANCIONES_AUTO.forEach((c) => {
    canciones.push({ nombre: c.nombre, url: c.ruta });
  });
  renderLista();
  if (canciones.length > 0) {
    cargarCancion(0);
    // Abrir el panel automáticamente
    if (!repBody.classList.contains('visible')) togglePanel();
  }
}

// ── Render lista ──
function renderLista() {
  repLista.innerHTML = '';

  const tit = document.createElement('div');
  tit.className   = 'rep-lista-titulo';
  tit.textContent = 'Lista de reproducción';
  repLista.appendChild(tit);

  if (canciones.length === 0) {
    const info = document.createElement('div');
    info.style.cssText = 'font-size:11px;color:rgba(255,255,255,0.4);padding:4px 0;';
    info.textContent = 'No se encontraron canciones en assets/music';
    repLista.appendChild(info);
    return;
  }

  canciones.forEach((c, i) => {
    const item = document.createElement('div');
    item.className   = 'rep-item' + (i === idxActual ? ' activo' : '');
    item.textContent = `♫ ${c.nombre}`;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.addEventListener('click', () => cargarCancion(i));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') cargarCancion(i);
    });
    repLista.appendChild(item);
  });
}

// ── Cargar canción ──
function cargarCancion(idx) {
  if (idx < 0 || idx >= canciones.length) return;
  idxActual = idx;
  const c   = canciones[idx];
  audio.src = c.url;
  repCancion.textContent      = c.nombre;
  repArtista.textContent      = '— Te Dedico Cada Canción Mi Amor —';
  tiempoActual.textContent    = '0:00';
  tiempoTotal.textContent     = '0:00';
  progreso.value              = 0;
  renderLista();

  if (reproduciendo) {
    audio.play().catch(() => {
      reproduciendo = false;
      sincronizarUI();
    });
  }
}

// ── UI sincronizada ──
function sincronizarUI() {
  if (!audio.paused) {
    btnPlay.textContent = '⏸️';
    btnPlay.setAttribute('aria-label', 'Pausar');
    repPortada.classList.add('girando');
  } else {
    btnPlay.textContent = '▶️';
    btnPlay.setAttribute('aria-label', 'Reproducir');
    repPortada.classList.remove('girando');
  }
}

// ── Controles ──
btnPlay.addEventListener('click', () => {
  if (!canciones.length) return;
  if (idxActual === -1) cargarCancion(0);
  if (audio.paused) {
    audio.play().then(() => {
      reproduciendo = true;
      sincronizarUI();
    }).catch(console.warn);
  } else {
    audio.pause();
    reproduciendo = false;
    sincronizarUI();
  }
});

btnAnterior.addEventListener('click', () => {
  if (!canciones.length) return;
  const nuevo = (idxActual - 1 + canciones.length) % canciones.length;
  cargarCancion(nuevo);
  if (reproduciendo) audio.play().catch(console.warn);
});

btnSiguiente.addEventListener('click', () => {
  if (!canciones.length) return;
  const nuevo = (idxActual + 1) % canciones.length;
  cargarCancion(nuevo);
  if (reproduciendo) audio.play().catch(console.warn);
});

// Pasar al siguiente al terminar
audio.addEventListener('ended', () => {
  const nuevo = (idxActual + 1) % canciones.length;
  cargarCancion(nuevo);
  audio.play().catch(console.warn);
});

// Progreso
audio.addEventListener('timeupdate', () => {
  if (!audio.duration || isNaN(audio.duration)) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progreso.value              = pct;
  tiempoActual.textContent    = formatTiempo(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  tiempoTotal.textContent = formatTiempo(audio.duration);
});

// Seek manual
progreso.addEventListener('input', () => {
  if (!audio.duration || isNaN(audio.duration)) return;
  audio.currentTime = (progreso.value / 100) * audio.duration;
});

// Volumen
volumenSlider.addEventListener('input', () => {
  audio.volume = volumenSlider.value / 100;
});

audio.volume = 0.7;

// Formato tiempo
function formatTiempo(s) {
  if (isNaN(s) || !isFinite(s)) return '0:00';
  const m   = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ── Iniciar con canciones de assets/music ──
cargarCancionesAuto();

/* ══════════════════════════════════════════
   5. PARTÍCULAS 2D (canvas 2D — sobre galaxia)
   Pequeñas estrellas, corazones y destellos
   flotando en primer plano
   ══════════════════════════════════════════ */

(function initParticulas() {
  // Crear canvas 2D sobre el fondo Three.js pero debajo del UI
  const cvs = document.createElement('canvas');
  cvs.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none;';
  document.body.appendChild(cvs);
  const ctx = cvs.getContext('2d');

  function resize() {
    cvs.width  = window.innerWidth;
    cvs.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORES = [
    '#ff4d8d', '#ff85b3', '#ffd700', '#cc00aa',
    '#9b5de5', 'rgba(255,255,255,0.9)', '#ff6699',
  ];

  class Particula {
    constructor() { this.init(); }
    init() {
      this.x    = Math.random() * cvs.width;
      this.y    = Math.random() * cvs.height;
      this.r    = Math.random() * 2 + 0.4;
      this.vx   = (Math.random() - 0.5) * 0.28;
      this.vy   = (Math.random() - 0.5) * 0.28;
      this.alfa = Math.random() * 0.5 + 0.15;
      this.dAlfa= (Math.random() * 0.004 + 0.001) * (Math.random() < 0.5 ? 1 : -1);
      this.col  = COLORES[Math.floor(Math.random() * COLORES.length)];
      this.tipo = Math.random() < 0.12 ? 'heart' : 'circle';
    }
    update() {
      this.x    += this.vx;
      this.y    += this.vy;
      this.alfa += this.dAlfa;
      if (this.alfa <= 0.05 || this.alfa >= 0.7) this.dAlfa *= -1;
      if (this.x < -8)             this.x = cvs.width  + 8;
      if (this.x > cvs.width  + 8) this.x = -8;
      if (this.y < -8)             this.y = cvs.height + 8;
      if (this.y > cvs.height + 8) this.y = -8;
    }
    draw() {
      ctx.globalAlpha = Math.max(0, Math.min(1, this.alfa));
      ctx.fillStyle   = this.col;
      if (this.tipo === 'heart') {
        drawHeart(ctx, this.x, this.y, this.r * 2.8);
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawHeart(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.3);
    c.bezierCurveTo(x, y,             x - s * 0.5, y,             x - s * 0.5, y + s * 0.3);
    c.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.88, x, y + s);
    c.bezierCurveTo(x, y + s * 0.88, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.3);
    c.bezierCurveTo(x + s * 0.5, y,  x, y,             x, y + s * 0.3);
    c.fill();
  }

  // Anillos orbitales tenues (efecto galaxia 2D)
  function drawRings() {
    const cx = cvs.width  / 2;
    const cy = cvs.height / 2;
    const rings = [
      { rx: cvs.width * 0.37, ry: cvs.height * 0.11, a: -0.24, col: 'rgba(255,77,141,0.055)', lw: 24 },
      { rx: cvs.width * 0.44, ry: cvs.height * 0.155, a: -0.21, col: 'rgba(204,0,170,0.04)',  lw: 20 },
      { rx: cvs.width * 0.51, ry: cvs.height * 0.19,  a: -0.19, col: 'rgba(155,93,229,0.032)',lw: 18 },
    ];
    rings.forEach(({ rx, ry, a, col, lw }) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = col;
      ctx.lineWidth   = lw;
      ctx.stroke();
      ctx.restore();
    });
  }

  const NUM_P = 110;
  const parts = Array.from({ length: NUM_P }, () => new Particula());

  function loop() {
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    drawRings();
    parts.forEach(p => { p.update(); p.draw(); });
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }

  loop();
})();
