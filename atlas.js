'use strict';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const poster = $('#poster');
const modal = $('#photo-modal');
const bgm = $('#bgm');
const playBtn = $('#play');
const clockEl = $('#clock');
const soundline = $('#soundline');
const trackName = $('#track-name');

const sites = [
  {
    name: 'Fish Mouth',
    cn: '鱼嘴',
    desc: 'Splits the Min River into <strong>Inner</strong> (farms) &amp; <strong>Outer</strong> (floodway) channels — no dam needed.',
    glyph:
      '<svg class="stop-glyph" viewBox="0 0 28 28" aria-hidden="true">' +
      '<path d="M14 4v7m0 0L6.5 23m7.5-12 7.5 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M14 11l-3 6h6l-3-6Z" fill="currentColor" opacity=".28"/>' +
      '</svg>'
  },
  {
    name: 'Flying Sand Weir',
    cn: '飞沙堰',
    desc: 'Low stone wall spills <strong>excess floodwater and sand</strong> safely back into the Outer River.',
    glyph:
      '<svg class="stop-glyph" viewBox="0 0 28 28" aria-hidden="true">' +
      '<path d="M4 20h20M7 16h14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M5 11.5c3-3.5 6-3.5 9 0s6 3.5 9 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M19.5 8.5 23 11.5l-3.5 2.5" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
  },
  {
    name: 'Bottle Neck',
    cn: '宝瓶口',
    desc: 'Narrow rock gorge <strong>limits inflow</strong>, delivering steady irrigation across the <strong>Chengdu Plain</strong>.',
    glyph:
      '<svg class="stop-glyph" viewBox="0 0 28 28" aria-hidden="true">' +
      '<path d="M5 7c4 0 5.5 3.5 7 7-1.5 3.5-3 7-7 7M23 7c-4 0-5.5 3.5-7 7 1.5 3.5 3 7 7 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M14 5v18m0 0-3-3m3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
  }
];

let spotIndex = null;

function setSpotlight(i) {
  if (i === null || i === spotIndex) {
    spotIndex = null;
    delete poster.dataset.spot;
    $$('.stop-btn, .pin').forEach((el) => {
      el.classList.remove('active');
      el.setAttribute('aria-pressed', 'false');
    });
    if (document.activeElement && document.activeElement.classList.contains('stop-btn')) {
      document.activeElement.blur();
    }
    return;
  }
  spotIndex = i;
  poster.dataset.spot = String(i);
  for (const sel of ['.stop-btn', '.pin']) {
    $$(sel).forEach((el, n) => {
      el.classList.toggle('active', n === i);
      el.setAttribute('aria-pressed', String(n === i));
    });
  }
}

// Render the three stage engineering pillars & wire pins
const stopsContainer = $('#stops');
sites.forEach((site, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'stop-btn';
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML =
    '<div class="stop-head">' +
      '<span class="stitle">' +
        '<i class="num">0' + (i + 1) + '</i>' +
        '<b>' + site.name + '</b>' +
        '<span class="cn" lang="zh">' + site.cn + '</span>' +
      '</span>' +
      site.glyph +
    '</div>' +
    '<span class="desc">' + site.desc + '</span>';
  btn.onclick = () => setSpotlight(i);
  stopsContainer.append(btn);

  const pin = $$('.pin')[i];
  if (pin) {
    pin.setAttribute('role', 'button');
    pin.setAttribute('tabindex', '0');
    pin.setAttribute('aria-pressed', 'false');
    pin.setAttribute('aria-label', site.name + ' (' + site.cn + ')');
    pin.onclick = () => setSpotlight(i);
    pin.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setSpotlight(i);
      }
    };
  }
});

// Full-screen projection toggle
const fsBtn = $('#project');
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    alert('Press F11 to enter full screen.');
  }
}
fsBtn.onclick = toggleFullscreen;
document.onfullscreenchange = () => {
  fsBtn.querySelector('span').textContent = document.fullscreenElement ? 'Exit' : 'Full screen';
};

// Simple Photo Lightbox (click either photo to inspect full-resolution authentic image)
const photos = {
  yuzui: {
    title: 'Yuzui · Fish Mouth Levee (Original Photograph)',
    src: 'assets/yuzui-2020.jpg',
    alt: 'Authentic photograph from the tip of Fish Mouth showing the stone levee dividing the Min River beneath misty Sichuan mountains.',
    desc: 'The real photograph underlying the poster’s celadon-ink scroll — unchanged river and stonework geometry.',
    credit: 'Photo: <a href="https://commons.wikimedia.org/wiki/File:%E9%83%BD%E6%B1%9F%E5%A0%B0%E9%B1%BC%E5%98%B4.jpg" target="_blank" rel="noopener">星星 · 22 May 2020 · Wikimedia Commons ↗</a> · CC BY-SA 4.0'
  },
  nanqiao: {
    title: 'South Bridge · Inner River (2024)',
    src: 'assets/nanqiao-2024.jpg',
    alt: 'Covered South Bridge above the emerald-green Inner River downstream of Bottle Neck, May 2024.',
    desc: 'Authentic 2024 photograph of the jade-green Inner River flowing past Bottle Neck toward the Chengdu Plain.',
    credit: 'Photo: <a href="https://commons.wikimedia.org/wiki/File:%E9%83%BD%E6%B1%9F%E5%A0%B0%E5%8D%97%E6%A1%A5_2024-05-01_01.jpg" target="_blank" rel="noopener">Kcx36 · 1 May 2024 · Wikimedia Commons ↗</a> · CC BY-SA 4.0'
  }
};

function openPhoto(key) {
  const p = photos[key];
  $('#modal-title').textContent = p.title;
  $('#modal-img').src = p.src;
  $('#modal-img').alt = p.alt;
  $('#modal-desc').textContent = p.desc;
  $('#modal-credit').innerHTML = p.credit;
  modal.showModal();
}

$('#hero-plate').onclick = (e) => {
  if (e.target.closest('a')) return;
  openPhoto('yuzui');
};
$('#hero-plate').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openPhoto('yuzui');
  }
};
$('#show-recent').onclick = () => openPhoto('nanqiao');

modal.addEventListener('click', (e) => {
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
    modal.close();
  }
});

// ==========================================================================
// STAGE AUDIO PLAYER (Plays River-in-Two-Demo.wav or any loaded group MP3/WAV)
// ==========================================================================

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function syncAudioUI() {
  const dur = Number.isFinite(bgm.duration) && bgm.duration > 0 ? bgm.duration : 16;
  const cur = Math.min(dur, bgm.currentTime || 0);
  const pct = (cur / dur) * 100;
  document.body.style.setProperty('--progress', pct.toFixed(2) + '%');
  soundline.setAttribute('aria-valuenow', String(Math.round(pct)));
  clockEl.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
}

async function toggleAudio() {
  if (bgm.paused) {
    try {
      await bgm.play();
    } catch {
      alert('Audio could not start. Click Play again or load your local audio file.');
    }
  } else {
    bgm.pause();
  }
}

playBtn.onclick = toggleAudio;

bgm.addEventListener('play', () => {
  document.body.classList.add('playing');
  playBtn.setAttribute('aria-label', 'Pause background music');
});

bgm.addEventListener('pause', () => {
  document.body.classList.remove('playing');
  playBtn.setAttribute('aria-label', 'Play group background music');
});

bgm.addEventListener('ended', () => {
  document.body.classList.remove('playing');
  playBtn.setAttribute('aria-label', 'Play group background music');
  bgm.currentTime = 0;
  syncAudioUI();
});

bgm.addEventListener('loadedmetadata', syncAudioUI);
bgm.addEventListener('timeupdate', syncAudioUI);

// Click progress bar to seek
soundline.onclick = (e) => {
  const dur = bgm.duration;
  if (!Number.isFinite(dur) || dur <= 0) return;
  const r = soundline.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  bgm.currentTime = ratio * dur;
  syncAudioUI();
};

// Swap in the group's own local audio file (.mp3 / .wav / .m4a) before going on stage
let objectUrl = null;
$('#audio-file').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  bgm.pause();
  bgm.src = objectUrl;
  bgm.load();
  trackName.textContent = file.name.replace(/\.[^.]+$/, '');
});

// Effortless stage keyboard controls:
// 1 / 2 / 3 -> spotlight structure; 0 / Esc -> clear spotlight; Space -> Play/Pause music; F -> Full screen
document.addEventListener('keydown', (e) => {
  if (modal.open) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (['1', '2', '3'].includes(e.key)) {
    setSpotlight(+e.key - 1);
  } else if (e.key === '0' || e.key === 'Escape') {
    setSpotlight(null);
  } else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
    e.preventDefault();
    toggleAudio();
  } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    toggleFullscreen();
  }
});
