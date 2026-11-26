'use strict';

const $ = (sel) => document.querySelector(sel);
const bgm = $('#bgm');
const playBtn = $('#play');
const clockEl = $('#clock');
const soundline = $('#soundline');
const fsBtn = $('#project');

// Support ?static=1 for clean borderless static poster capture
if (new URLSearchParams(location.search).get('static') === '1') {
  document.documentElement.classList.add('static-mode');
}

function fmt(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function syncUI() {
  const dur = Number.isFinite(bgm.duration) && bgm.duration > 0 ? bgm.duration : 16;
  const cur = Math.min(dur, bgm.currentTime || 0);
  document.body.style.setProperty('--progress', ((cur / dur) * 100).toFixed(2) + '%');
  clockEl.textContent = fmt(cur);
}

async function toggleAudio() {
  if (bgm.paused) {
    try {
      await bgm.play();
    } catch {
      alert('Click Play again to start the background music.');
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
  playBtn.setAttribute('aria-label', 'Play background music');
});

bgm.addEventListener('ended', () => {
  document.body.classList.remove('playing');
  playBtn.setAttribute('aria-label', 'Play background music');
  bgm.currentTime = 0;
  syncUI();
});

bgm.addEventListener('loadedmetadata', syncUI);
bgm.addEventListener('timeupdate', syncUI);

soundline.onclick = (e) => {
  const dur = bgm.duration;
  if (!Number.isFinite(dur) || dur <= 0) return;
  const r = soundline.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  bgm.currentTime = ratio * dur;
  syncUI();
};

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    alert('Press F11 for full screen.');
  }
}

fsBtn.onclick = toggleFullscreen;

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
    e.preventDefault();
    toggleAudio();
  } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    toggleFullscreen();
  }
});
