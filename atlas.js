'use strict';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const sheet = $('#sheet');
const panel = $('#panel');
const sheetKicker = $('#sheetKicker');
const paper = $('#paper');
const mapplate = $('#mapplate');
const gallery = $('#gallery');
const recentModal = $('#recent-photo');

const sites = [
  {
    name: 'Fish Mouth',
    cn: '鱼嘴',
    desc: 'A stone divider splits the Min River. One channel leads toward the farms; the other carries water downstream.',
    callout: 'Divides the Min River into Inner (irrigation) & Outer (floodway) channels.',
    glyph:
      '<svg class="stop-glyph" viewBox="0 0 28 28" aria-hidden="true">' +
      '<path d="M14 4v7m0 0L6.5 23m7.5-12 7.5 12" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M14 11l-3 6h6l-3-6Z" fill="currentColor" opacity=".28"/>' +
      '</svg>'
  },
  {
    name: 'Flying Sand Weir',
    cn: '飞沙堰',
    desc: 'When the inner river rises, extra water and sand can flow over this low wall and back into the outer river.',
    callout: 'Spills excess floodwater & sediment over a low stone wall back to the Outer River.',
    glyph:
      '<svg class="stop-glyph" viewBox="0 0 28 28" aria-hidden="true">' +
      '<path d="M4 20h20M7 16h14" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>' +
      '<path d="M5 11.5c3-3.5 6-3.5 9 0s6 3.5 9 0" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>' +
      '<path d="M19.5 8.5 23 11.5l-3.5 2.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
  },
  {
    name: 'Bottle Neck',
    cn: '宝瓶口',
    desc: 'A narrow opening limits how much water enters the canals. They carry it across the Chengdu Plain.',
    callout: 'Carved through Mt. Yulei to regulate steady, flood-safe flow into Chengdu Plain canals.',
    glyph:
      '<svg class="stop-glyph" viewBox="0 0 28 28" aria-hidden="true">' +
      '<path d="M5 7c4 0 5.5 3.5 7 7-1.5 3.5-3 7-7 7M23 7c-4 0-5.5 3.5-7 7 1.5 3.5 3 7 7 7" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>' +
      '<path d="M14 5v18m0 0-3-3m3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
  }
];

let activeSite = 0;

function setCallout(i) {
  const s = sites[i];
  $('#callout-num').textContent = '0' + (i + 1);
  $('#callout-title').textContent = s.name + ' · ' + s.cn;
  $('#callout-note').textContent = s.callout;
}

function view(isDiagram) {
  paper.classList.toggle('diagram', isDiagram);
  document.body.classList.toggle('diagram', isDiagram);
  mapplate.hidden = !isDiagram;
  $('#land').setAttribute('aria-pressed', String(!isDiagram));
  $('#mapmode').setAttribute('aria-pressed', String(isDiagram));
  if (!isDiagram) {
    $$('#stops .stop-btn, .pin').forEach((el) => {
      el.classList.remove('active');
      el.setAttribute('aria-pressed', 'false');
    });
    if (document.activeElement && document.activeElement.classList.contains('stop-btn')) {
      document.activeElement.blur();
    }
  }
}

function select(i) {
  activeSite = i;
  view(true);
  mapplate.dataset.focus = String(i);
  setCallout(i);
  for (const sel of ['#stops .stop-btn', '.pin']) {
    $$(sel).forEach((el, n) => {
      el.classList.toggle('active', n === i);
      el.setAttribute('aria-pressed', String(n === i));
    });
  }
}

$('#land').onclick = () => view(false);
$('#mapmode').onclick = () => select(activeSite);

// Build the three hydraulic structure cards & bind map pins
const stopsContainer = $('#stops');
sites.forEach((site, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'stop-btn';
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
  btn.setAttribute('aria-label', site.name + '. ' + site.desc + ' Show on the flow diagram.');
  btn.onclick = () => select(i);
  stopsContainer.append(btn);

  const pin = $$('.pin')[i];
  if (pin) {
    pin.setAttribute('role', 'button');
    pin.setAttribute('tabindex', '0');
    pin.setAttribute('aria-label', site.name + ' (' + site.cn + ')');
    pin.onclick = () => select(i);
    pin.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(i);
      }
    };
  }
});

setCallout(0);
view(false);

// Full-screen projection toggle
const projectBtn = $('#project');
projectBtn.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    alert('Use your browser’s full-screen command (F11).');
  }
};
document.onfullscreenchange = () => {
  projectBtn.querySelector('span').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
};

// Backdrop click-to-close on all dialogs
[sheet, gallery, recentModal].forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    const rect = dlg.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) dlg.close();
  });
});

$('#closeSheet').onclick = () => sheet.close();

// Speaker notes modal
$('#notes').onclick = () => {
  sheetKicker.textContent = 'DUJIANGYAN · SIX-SPEAKER REHEARSAL GUIDE';
  panel.replaceChildren($('#script').content.cloneNode(true));
  sheet.showModal();
};

// ==========================================================================
// MUSIC ENGINE: "RIVER IN TWO" (6 bars · 4 beats/bar · 90 BPM · 16 seconds)
// Pure deterministic Web Audio API + Live Dual-Channel Beat Visualizer + WAV
// ==========================================================================

const def = '101001100';
const valid = (x) => /^[01]{8}[012]$/.test(x || '');
const fromLink = new URLSearchParams(location.hash.slice(1)).get('score');
let saved = '';
try { saved = localStorage.getItem('riverScore'); } catch {}
let score = valid(fromLink) ? fromLink : valid(saved) ? saved : def;

function save() {
  try { localStorage.setItem('riverScore', score); } catch {}
  try { history.replaceState(null, '', '#score=' + score); } catch {}
  renderBeatRiver();
}

const beatColumnsEl = $('#beat-columns');

function renderBeatRiver() {
  beatColumnsEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const k = i % 4;
    const col = document.createElement('div');
    col.className = 'beat-col' + (i === 8 ? ' split-mark' : '');
    col.dataset.beat = String(i);

    const innerActive = i < 21 && (score[k] === '1' || i === 20);
    const outerActive = i >= 8 && i < 21 && (score[4 + k] === '1' || i === 20);
    const isEnding = i === 16 || i === 18 || i === 20;

    const d1 = document.createElement('span');
    d1.className = 'beat-dot' + (innerActive ? (isEnding && i === 20 ? ' ending' : ' on-inner') : '');

    const d2 = document.createElement('span');
    d2.className = 'beat-dot' + (outerActive ? (isEnding && i === 20 ? ' ending' : ' on-outer') : isEnding ? ' ending' : '');

    col.append(d1, d2);
    beatColumnsEl.append(col);
  }
}

renderBeatRiver();

let ctx = null;
let rafId = null;
let startAt = 0;

function clearActiveBeat() {
  $$('.beat-col.now').forEach((el) => el.classList.remove('now'));
}

function stop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (ctx) {
    ctx.close();
    ctx = null;
  }
  document.body.classList.remove('playing');
  $('#play').setAttribute('aria-label', 'Play the 16-second group score');
  document.body.style.setProperty('--progress', '0%');
  $('#clock').textContent = '0:00 / 0:16';
  clearActiveBeat();
}

function queueScore(ac, start, arrangement) {
  const master = ac.createGain();
  master.gain.value = 0.92;
  master.connect(ac.destination);

  // 1. Subtle flowing Min River water-bed murmur (deterministic seeded noise)
  const sr = ac.sampleRate;
  const dur = 15.8;
  const lenSamples = Math.floor(sr * dur);
  const waterBuf = ac.createBuffer(1, lenSamples, sr);
  const ch = waterBuf.getChannelData(0);
  let seed = 133791;
  let last = 0;
  for (let i = 0; i < lenSamples; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    // Soft pink-ish smoothing for gentle stream current
    last = (last + 0.055 * white) / 1.055;
    ch[i] = last * 1.9;
  }
  const waterSrc = ac.createBufferSource();
  waterSrc.buffer = waterBuf;
  const waterFilter = ac.createBiquadFilter();
  waterFilter.type = 'bandpass';
  waterFilter.frequency.setValueAtTime(520, start);
  waterFilter.frequency.linearRampToValueAtTime(760, start + 5.33);
  waterFilter.frequency.linearRampToValueAtTime(540, start + 15.4);
  waterFilter.Q.value = 0.9;
  const waterGain = ac.createGain();
  waterGain.gain.setValueAtTime(0.0001, start);
  waterGain.gain.linearRampToValueAtTime(0.032, start + 0.9);
  waterGain.gain.setValueAtTime(0.032, start + 13.6);
  waterGain.gain.exponentialRampToValueAtTime(0.0001, start + 15.6);
  waterSrc.connect(waterFilter).connect(waterGain).connect(master);
  waterSrc.start(start);
  waterSrc.stop(start + dur);

  // 2. Expressive Guqin / Guzheng / Bamboo-Chime additive synthesis
  function pluck(t, freq, vol, decay, warmth) {
    const partials = warmth === 'deep'
      ? [[1, 0.84, decay], [2.002, 0.28, decay * 0.48], [3.005, 0.11, decay * 0.26]]
      : warmth === 'bright'
        ? [[1, 0.78, decay], [2.004, 0.34, decay * 0.52], [3.009, 0.15, decay * 0.28], [4.015, 0.05, decay * 0.15]]
        : [[1, 0.80, decay], [2.003, 0.26, decay * 0.45], [3.006, 0.10, decay * 0.25]];

    for (const [ratio, level, d] of partials) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio * 1.005, t);
      osc.frequency.exponentialRampToValueAtTime(freq * ratio, t + 0.065);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol * level, t + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + d + 0.025);
    }
  }

  const endNotes = [329.63, 392.0, 440.0]; // E4, G4, A4
  const endFreq = endNotes[+arrangement[8]] || 329.63;

  for (let i = 0; i < 24; i++) {
    const t = start + (i * 2) / 3; // 90 BPM -> 0.6667s per beat
    const k = i % 4;
    if (i >= 21) continue;

    // Channel 1 — Inner River (warm deep D3 pulse, plays solo in Bars 1-2, continues through Bar 6)
    if (arrangement[k] === '1' || i === 20) {
      pluck(t, 146.83, i === 20 ? 0.27 : 0.24, i === 20 ? 1.85 : 0.72, 'deep');
    }

    // Channel 2 — Outer River (enters at Bar 3 / Beat 8 as the Min River splits at Fish Mouth!)
    if (i >= 8 && (arrangement[4 + k] === '1' || i === 20)) {
      pluck(t, 293.66, i === 20 ? 0.17 : 0.145, i === 20 ? 1.6 : 0.48, 'bright');
      // Soft pentatonic fifth resonance on downbeats after the split
      if (k === 0 && i < 20) {
        pluck(t + 0.012, 440.0, 0.045, 0.58, 'melody');
      }
    }

    // Flying Sand Weir delicate droplet shimmer (end of bars 3, 4, 5)
    if (i === 11 || i === 15 || i === 19) {
      pluck(t, 587.33, 0.095, 0.42, 'bright');
      pluck(t + 0.09, 880.0, 0.042, 0.34, 'bright');
    }

    // Bar 5-6 resonant pentatonic closing phrase resolving onto group's ending note
    if (i === 16 || i === 18 || i === 20) {
      const f = endFreq * (i === 18 ? 1.125 : 1);
      pluck(t, f, i === 20 ? 0.14 : 0.11, i === 20 ? 2.1 : 1.05, 'melody');
    }
  }
}

async function play() {
  if (ctx) {
    stop();
    return;
  }
  const ac = new AudioContext();
  ctx = ac;
  await ac.resume();
  if (ctx !== ac) return;

  startAt = ac.currentTime + 0.08;
  queueScore(ac, startAt, score);

  document.body.classList.add('playing');
  $('#play').setAttribute('aria-label', 'Stop music');

  let prevBeat = -1;
  function tick() {
    if (ctx !== ac) return;
    const elapsed = Math.max(0, ac.currentTime - startAt);
    const pct = Math.min(100, (elapsed / 16) * 100);
    document.body.style.setProperty('--progress', pct.toFixed(2) + '%');

    const sec = Math.min(16, Math.floor(elapsed));
    $('#clock').textContent = '0:' + String(sec).padStart(2, '0') + ' / 0:16';

    const beatIdx = Math.floor(elapsed * 1.5); // 90 BPM = 1.5 beats/sec
    if (beatIdx !== prevBeat) {
      clearActiveBeat();
      if (beatIdx >= 0 && beatIdx < 24) {
        const col = beatColumnsEl.children[beatIdx];
        if (col) col.classList.add('now');
      }
      prevBeat = beatIdx;
    }

    if (elapsed >= 16) {
      stop();
      document.body.style.setProperty('--progress', '100%');
      $('#clock').textContent = '0:16 / 0:16';
      return;
    }
    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);
}

$('#play').onclick = play;

// Score Composer Modal
const presets = [
  { label: 'Classic Split', code: '101001100' },
  { label: 'Gentle Current', code: '100101011' },
  { label: 'Flood Surge', code: '110110112' }
];

function openEditor() {
  sheetKicker.textContent = 'RIVER IN TWO · GROUP SCORE COMPOSER';
  panel.innerHTML =
    '<h2 id="sheetTitle">River in Two</h2>' +
    '<p>Compose your group’s 16-second piece. Toggle beats for each river channel and choose the ending note. <strong>Inner river</strong> plays solo for two bars; <strong>Outer river</strong> enters at bar 3 as the Min River splits at Fish Mouth.</p>' +
    '<p class="muted">小组作曲：点击方格设定两条水道的节奏，选择收尾音。修改自动保存；复制带 #score 的网址到课堂电脑即可同步版本。</p>';

  const wrap = document.createElement('div');
  wrap.className = 'beats-wrap';

  [
    { name: 'Inner river', hint: 'Bars 1–6 (Deep pulse)', offset: 0, cls: 'on' },
    { name: 'Outer river', hint: 'Enters Bar 3 (Split)', offset: 4, cls: 'on-outer' }
  ].forEach((ch) => {
    const row = document.createElement('div');
    row.className = 'beats';
    const label = document.createElement('b');
    label.textContent = ch.name;
    row.append(label);

    for (let k = 0; k < 4; k++) {
      const idx = ch.offset + k;
      const active = score[idx] === '1';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'beat-toggle' + (active ? ' ' + ch.cls : '');
      b.textContent = String(k + 1);
      b.setAttribute('aria-pressed', String(active));
      b.onclick = () => {
        score = score.slice(0, idx) + (active ? '0' : '1') + score.slice(idx + 1);
        save();
        openEditor();
      };
      row.append(b);
    }

    const hint = document.createElement('small');
    hint.textContent = ch.hint;
    row.append(hint);
    wrap.append(row);
  });

  const presetRow = document.createElement('div');
  presetRow.className = 'preset-row';
  presetRow.innerHTML = '<span>Quick patterns:</span>';
  presets.forEach((p) => {
    const pb = document.createElement('button');
    pb.type = 'button';
    pb.className = 'preset-btn';
    pb.textContent = p.label;
    pb.onclick = () => {
      score = p.code;
      save();
      openEditor();
    };
    presetRow.append(pb);
  });
  wrap.append(presetRow);
  panel.append(wrap);

  const footer = document.createElement('div');
  footer.className = 'editor-footer';
  footer.innerHTML =
    '<label>Ending note <select><option value="0">E (Serene)</option><option value="1">G (Open)</option><option value="2">A (Bright)</option></select></label>' +
    '<button type="button" class="btn-primary">Play this score ▶</button>' +
    '<span class="muted">6 bars · 4 beats/bar · 90 BPM · 16s</span>';
  panel.append(footer);

  const sel = footer.querySelector('select');
  sel.selectedIndex = +score[8];
  sel.onchange = () => {
    score = score.slice(0, 8) + sel.selectedIndex;
    save();
  };
  footer.querySelector('.btn-primary').onclick = () => {
    sheet.close();
    if (ctx) stop();
    play();
  };
}

$('#edit').onclick = () => {
  openEditor();
  sheet.showModal();
};

// Keyboard shortcuts for classroom presentation (1, 2, 3 -> flow diagram sites; 0 -> ink scroll)
document.addEventListener('keydown', (e) => {
  if (sheet.open || gallery.open || recentModal.open) return;
  if (['1', '2', '3'].includes(e.key)) {
    select(+e.key - 1);
  } else if (e.key === '0') {
    view(false);
  }
});

// ==========================================================================
// AUTHENTIC PHOTO vs INK-WASH SPLIT COMPARISON MODAL
// ==========================================================================

const divider = $('#ink-divider');
const compareBox = $('#compare-image');

function setOriginal(val) {
  const clamped = Math.max(0, Math.min(100, Math.round(val)));
  divider.value = String(clamped);
  compareBox.style.setProperty('--original', clamped + '%');
  compareBox.classList.toggle('split', clamped > 0 && clamped < 100);
  divider.setAttribute('aria-valuetext', clamped + '% original photograph');
}

divider.oninput = () => setOriginal(Number(divider.value));
$('#all-photo').onclick = () => setOriginal(100);
$('#all-ink').onclick = () => setOriginal(0);
$('#close-gallery').onclick = () => gallery.close();
$('#unroll').onclick = () => {
  setOriginal(50);
  gallery.showModal();
};

// Direct pointer-drag on the comparison image (ideal for classroom touchboards!)
let draggingSplit = false;
function updateFromPointer(e) {
  const rect = compareBox.getBoundingClientRect();
  if (!rect.width) return;
  const pct = ((e.clientX - rect.left) / rect.width) * 100;
  setOriginal(pct);
}
compareBox.addEventListener('pointerdown', (e) => {
  draggingSplit = true;
  compareBox.setPointerCapture(e.pointerId);
  updateFromPointer(e);
});
compareBox.addEventListener('pointermove', (e) => {
  if (draggingSplit) updateFromPointer(e);
});
compareBox.addEventListener('pointerup', () => { draggingSplit = false; });
compareBox.addEventListener('pointercancel', () => { draggingSplit = false; });

// Recent 2024 South Bridge enlarged photo modal
$('#show-recent').onclick = () => recentModal.showModal();
$('#show-recent-title').onclick = () => recentModal.showModal();

// ==========================================================================
// OFFLINE 44.1 kHz 16-BIT WAV EXPORT
// ==========================================================================

async function renderWav(arrangement) {
  const rate = 44100;
  const count = rate * 16;
  const offline = new OfflineAudioContext(1, count, rate);
  queueScore(offline, 0.08, arrangement);
  const samples = (await offline.startRendering()).getChannelData(0);

  const data = new ArrayBuffer(44 + 2 * count);
  const viewBuf = new DataView(data);
  const str = (pos, text) => {
    for (let i = 0; i < text.length; i++) viewBuf.setUint8(pos + i, text.charCodeAt(i));
  };

  str(0, 'RIFF');
  viewBuf.setUint32(4, data.byteLength - 8, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  viewBuf.setUint32(16, 16, true);
  viewBuf.setUint16(20, 1, true);
  viewBuf.setUint16(22, 1, true);
  viewBuf.setUint32(24, rate, true);
  viewBuf.setUint32(28, rate * 2, true);
  viewBuf.setUint16(32, 2, true);
  viewBuf.setUint16(34, 16, true);
  str(36, 'data');
  viewBuf.setUint32(40, count * 2, true);

  for (let i = 0; i < count; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    viewBuf.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }
  return new Blob([data], { type: 'audio/wav' });
}

const exportButton = $('#save-wav');
exportButton.onclick = async () => {
  exportButton.disabled = true;
  const arrangement = score;
  try {
    const url = URL.createObjectURL(await renderWav(arrangement));
    const link = document.createElement('a');
    link.href = url;
    link.download = arrangement === def ? 'River-in-Two-Demo.wav' : 'River-in-Two-Group.wav';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch {
    alert('WAV export did not run in this browser. The demo WAV is in the offline package.');
  } finally {
    exportButton.disabled = false;
  }
};
