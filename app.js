'use strict';

const el = id => document.getElementById(id);
const Engine = window.LastSliverEngine;
const AudioFX = window.LastSliverAudio;

const storageKey = 'last-sliver.language';
const bestKeyPrefix = 'last-sliver.best.';
const SHARE_URL = 'https://peterkuo.github.io/last-sliver/';

const language = el('language');
const dialog = document.querySelector('dialog');
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}

const SUPPORTED_UI_LANGS = ['en', 'zh-TW'];
const CANCEL_RADIUS = 24;

el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const code of SUPPORTED_UI_LANGS) {
  if (messages[code]) language.add(new Option(messages[code].name, code));
}

const UI = {
  en: {
    brandTitle: 'LAST SLIVER',
    modeEndless: 'Endless',
    modeDaily: 'Daily',
    lblArea: 'ISLAND',
    lblTime: 'TIME',
    lblScore: 'SCORE',
    lblBest: 'BEST',
    startTagline: 'Drag across the island — heavier half plunges',
    startBtn: 'PLAY',
    overTitle: 'SLICE ENDED',
    reasonBomb: 'CORE DETONATED ON ISLAND',
    reasonSmall: 'ISLAND SHRANK BELOW 8%',
    mScoreLbl: 'SCORE',
    mTimeLbl: 'SURVIVED',
    mComboLbl: 'MAX COMBO',
    mGodLbl: 'GOD SLICES',
    retryBtn: 'PLAY AGAIN',
    copyBtn: 'Copy Report',
    shareBtn: 'Share',
    copied: 'Report copied!',
    copyFail: 'Copy failed',
    newBest: '★ NEW BEST RECORD!',
    lowestBadge: pct => `Survived at ${pct}%`,
    sliverCap: pct => `Lowest: ${pct}%`,
    fallTag: 'FALL',
    keepTag: 'KEEP',
    healTag: '⚡ HEAL!',
    godTag: '✦ GOD SLICE!',
    heavyTag: 'HEAVY',
    cancelTag: 'CANCEL',
    cancelledTag: 'CANCELLED',
    tooThinTag: 'TOO THIN',
    missTag: 'MISS',
    fatalTag: 'FATAL < 8%',
    confirmSwitchMode: 'Game in progress — tap again to switch mode',
    guideRulesTitle: 'How to Play',
    guideRulesBody: 'Drag across the glowing island to cut it in two. Every bomb adds heavy weight (purple HEAVY cores weigh more). The heavier half plunges into the abyss. Drag back to the start ring, tap with a second finger, right-click, or press Esc to cancel a slice. Cut a bomb with ≤ 0.8s left for a mid-air shockwave that inflates your island back; cut at ≤ 0.25s for a GOD SLICE! Survive above 8% area.',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    report: (r) => [
      `⚔️ LAST SLIVER (${r.modeLabel})`,
      `🏆 Score: ${r.score} | ⏱ ${r.time}s`,
      `🔥 Max Combo: ${r.maxCombo}× | ✦ GOD SLICE: ${r.godCount}`,
      `🏝️ Lowest Survived: ${r.lowestPct}%`,
      SHARE_URL
    ].join('\n')
  },
  'zh-TW': {
    brandTitle: '斷崖一刀',
    modeEndless: '無盡模式',
    modeDaily: '每日同島',
    lblArea: '浮島面積',
    lblTime: '存活時間',
    lblScore: '分數',
    lblBest: '最高分',
    startTagline: '劃開浮島，較重那半墜落深淵',
    startBtn: '開始斬擊',
    overTitle: '斷崖落幕',
    reasonBomb: '爆裂核在島上引爆',
    reasonSmall: '浮島面積低於 8% 崩解',
    mScoreLbl: '總分',
    mTimeLbl: '存活秒數',
    mComboLbl: '最高連爆',
    mGodLbl: '神斬次數',
    retryBtn: '再來一局',
    copyBtn: '複製戰報',
    shareBtn: '分享戰績',
    copied: '已複製戰報！',
    copyFail: '無法複製，請手動選取',
    newBest: '★ 刷新最高紀錄！',
    lowestBadge: pct => `曾於 ${pct}% 逆轉存活`,
    sliverCap: pct => `最低逆轉 ${pct}%`,
    fallTag: '墜落',
    keepTag: '保留',
    healTag: '⚡ 衝擊回血！',
    godTag: '✦ GOD SLICE!',
    heavyTag: '重核',
    cancelTag: '取消',
    cancelledTag: '已取消',
    tooThinTag: '切面過薄',
    missTag: '未切中',
    fatalTag: '切下必崩 (<8%)',
    confirmSwitchMode: '對局進行中：再點一次確認切換模式',
    guideRulesTitle: '玩法說明',
    guideRulesBody: '按住拖曳拉出一道直線刀光切開浮島。每顆炸彈都帶有顯著重量（紫色「重核」更重），總重量（面積＋炸彈）較重的那一半會墜入深淵。拉刀中途可拖回起點圓環內、第二指點擊、滑鼠右鍵或按 Esc 安全取消。在炸彈倒數 ≤ 0.8 秒時切落它，半空爆裂衝擊波會反向撐大主島回血；≤ 0.25 秒完成極限切斷更會觸發 120ms 黑白負片定格（GOD SLICE!）、大幅回血並將場上其他炸彈震退延時！浮島低於 8% 或炸彈在島上歸零即結束。',
    soundOn: '音效開啟',
    soundOff: '已靜音',
    report: (r) => [
      `⚔️ 斷崖一刀 LAST SLIVER（${r.modeLabel}）`,
      `🏆 分數：${r.score} ｜ ⏱ 存活 ${r.time} 秒`,
      `🔥 最高連爆：${r.maxCombo}× ｜ ✦ 神斬：${r.godCount} 次`,
      `🏝️ 曾於 ${r.lowestPct}% 逆轉存活`,
      SHARE_URL
    ].join('\n')
  }
};

function uiLang() {
  const code = document.documentElement.lang || 'en';
  return code === 'zh-TW' ? 'zh-TW' : 'en';
}

function ui() {
  return UI[uiLang()];
}

// Game state
let mode = 'endless'; // 'endless' | 'daily'
let state = 'ready';  // 'ready' | 'playing' | 'over'
let dailyInfo = Engine.getDailySeedInfo();
let rng = Engine.createRng(Date.now());

let island = [];
let initialArea = 1;
let bombs = [];
let bombIdSeq = 1;
let fallingPieces = [];
let slashTrails = [];
let shockwaves = [];
let particles = [];
let floatingTexts = [];
let stars = [];

let elapsed = 0;
let score = 0;
let combo = 0;
let maxCombo = 0;
let godSlices = 0;
let spawnTimer = 0;
let lowestRatio = 1;
let lowestPoly = [];
let hadComeback = false;
let lastReason = 'bomb';
let isNewBest = false;

let impactFreeze = 0; // seconds remaining for 120ms B&W impact frame
let shakeTime = 0;
let shakeMag = 0;
let slowEnergy = 1.0; // 0..1 bullet time meter
let heartbeatTimer = 0;

// Dragging state
let dragging = false;
let activePointerId = null;
let dragStart = null; // world coords
let dragCurr = null;  // world coords
let dragMovedFar = false;
let previewEval = null;

// Mode switch confirmation (R099) & Top Layer Toast (R098)
let armedMode = null;
let armedTimer = null;
let toastTimer = null;

function clearArmedMode() {
  armedMode = null;
  if (armedTimer) {
    clearTimeout(armedTimer);
    armedTimer = null;
  }
  el('modeEndless').removeAttribute('data-armed');
  el('modeDaily').removeAttribute('data-armed');
}

function showToast(msg, tone = 'info', ms = 2200) {
  const toast = el('appToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.dataset.tone = tone;
  if (toastTimer) clearTimeout(toastTimer);
  try {
    if (typeof toast.showPopover === 'function') {
      if (!toast.matches(':popover-open')) toast.showPopover();
    } else {
      toast.classList.add('is-open');
    }
  } catch {
    toast.classList.add('is-open');
  }
  toastTimer = setTimeout(() => {
    try {
      if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
        toast.hidePopover();
      }
    } catch {}
    toast.classList.remove('is-open');
    toastTimer = null;
  }, ms);
}

// Canvas & viewport mapping
const canvas = el('arena');
const ctx = canvas.getContext('2d');
const arenaWrap = el('arenaWrap');
const sliverCanvas = el('sliverCanvas');
const sliverCtx = sliverCanvas.getContext('2d');
let viewW = 600;
let viewH = 600;
let dpr = 1;
let worldScale = 1.25;
let worldCenterX = 300;
let worldCenterY = 300;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function isGameRunning() {
  return state === 'playing';
}
window.isGameRunning = isGameRunning;

function getBestKey() {
  return mode === 'daily' ? `${bestKeyPrefix}daily.${dailyInfo.label}` : `${bestKeyPrefix}endless`;
}

function loadBest() {
  try {
    const v = Number(localStorage.getItem(getBestKey()) || '0');
    return Number.isFinite(v) ? v : 0;
  } catch {
    return 0;
  }
}

function saveBest(val) {
  try {
    localStorage.setItem(getBestKey(), String(Math.floor(val)));
  } catch {}
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = SUPPORTED_UI_LANGS.includes(choice) ? choice : 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];

  const u = ui();
  el('brandTitle').textContent = u.brandTitle;
  el('modeEndless').textContent = u.modeEndless;
  el('modeDaily').textContent = `${u.modeDaily} · ${dailyInfo.label.slice(5)}`;
  el('lblArea').textContent = u.lblArea;
  el('lblTime').textContent = u.lblTime;
  el('lblScore').textContent = u.lblScore;
  el('lblBest').textContent = u.lblBest;
  el('startTagline').textContent = u.startTagline;
  el('startBtn').textContent = u.startBtn;
  el('overTitle').textContent = u.overTitle;
  el('overReason').textContent = lastReason === 'small' ? u.reasonSmall : u.reasonBomb;
  el('mScoreLbl').textContent = u.mScoreLbl;
  el('mTimeLbl').textContent = u.mTimeLbl;
  el('mComboLbl').textContent = u.mComboLbl;
  el('mGodLbl').textContent = u.mGodLbl;
  el('retryBtn').textContent = u.retryBtn;
  el('copyBtn').textContent = u.copyBtn;
  el('shareBtn').textContent = u.shareBtn;
  el('guideRulesTitle').textContent = u.guideRulesTitle;
  el('guideRulesBody').textContent = u.guideRulesBody;
  if (isNewBest) el('overRecord').textContent = u.newBest;
  updateMuteButton();
  updateLowestBadge();
  if (state === 'over') {
    el('sliverCaption').textContent = u.sliverCap((lowestRatio * 100).toFixed(1));
  }
}

function updateMuteButton() {
  const muted = AudioFX.isMuted();
  const btn = el('muteBtn');
  btn.dataset.muted = muted ? 'true' : 'false';
  btn.setAttribute('aria-label', muted ? ui().soundOff : ui().soundOn);
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();
el('muteBtn').onclick = () => {
  AudioFX.toggleMute();
  updateMuteButton();
};

function initStars() {
  stars = [];
  for (let i = 0; i < 48; i++) {
    stars.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.5,
      a: 0.15 + Math.random() * 0.45,
      sp: 0.006 + Math.random() * 0.015
    });
  }
}

function resizeCanvas() {
  const rect = arenaWrap.getBoundingClientRect();
  viewW = Math.max(280, Math.floor(rect.width));
  viewH = Math.max(320, Math.floor(rect.height));
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(viewW * dpr);
  canvas.height = Math.floor(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  worldCenterX = viewW * 0.5;
  worldCenterY = viewH * 0.5;
  worldScale = Math.min(viewW, viewH) / 430;
}

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  return {
    x: (sx - worldCenterX) / worldScale,
    y: (sy - worldCenterY) / worldScale
  };
}

function worldToScreen(pt) {
  return {
    x: worldCenterX + pt.x * worldScale,
    y: worldCenterY + pt.y * worldScale
  };
}

function updateLowestBadge() {
  const badge = el('lowestBadge');
  if (hadComeback && lowestRatio < 0.75) {
    badge.hidden = false;
    badge.textContent = ui().lowestBadge((lowestRatio * 100).toFixed(1));
  } else {
    badge.hidden = true;
  }
}

function updateHud() {
  const ratio = initialArea > 0 ? Engine.polygonArea(island) / initialArea : 0;
  const pct = Math.max(0, Math.round(ratio * 100));
  el('valArea').textContent = `${pct}%`;
  const areaBox = el('valArea').parentElement;
  areaBox.classList.toggle('warn', pct < 32 && pct >= 16);
  areaBox.classList.toggle('danger', pct < 16);
  el('valTime').textContent = `${elapsed.toFixed(1)}s`;
  el('valScore').textContent = String(Math.floor(score));
  el('valBest').textContent = String(Math.max(Math.floor(score), loadBest()));
}

function resetWorld(autoStart) {
  dailyInfo = Engine.getDailySeedInfo();
  rng = mode === 'daily'
    ? Engine.createRng(dailyInfo.seed)
    : Engine.createRng((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);

  island = Engine.createInitialIsland(Engine.WORLD_RADIUS, 16, rng);
  initialArea = Engine.polygonArea(island);
  bombs = [];
  fallingPieces = [];
  slashTrails = [];
  shockwaves = [];
  particles = [];
  floatingTexts = [];
  elapsed = 0;
  score = 0;
  combo = 0;
  maxCombo = 0;
  godSlices = 0;
  spawnTimer = 0.35;
  lowestRatio = 1;
  lowestPoly = island.map(p => ({ x: p.x, y: p.y }));
  hadComeback = false;
  isNewBest = false;
  impactFreeze = 0;
  shakeTime = 0;
  shakeMag = 0;
  slowEnergy = 1.0;
  heartbeatTimer = 0;
  dragging = false;
  activePointerId = null;
  dragStart = null;
  dragCurr = null;
  dragMovedFar = false;
  previewEval = null;
  clearArmedMode();
  AudioFX.stopCharge();

  el('overRecord').hidden = true;
  updateLowestBadge();

  if (autoStart) {
    state = 'playing';
    el('startDock').hidden = true;
    el('overOverlay').hidden = true;
    // Spawn opening bomb quickly so the weight-balance mechanic shines immediately
    spawnBomb(5.2, false, 0.28);
    spawnTimer = 1.15;
  } else {
    state = 'ready';
    el('startDock').hidden = false;
    el('overOverlay').hidden = true;
    // Paused tutorial bomb on idle island — starts ticking only after first slice or PLAY
    spawnBomb(4.5, false, 0.30);
  }
  updateHud();
}

function spawnBomb(customFuse, forceHeavy, customWeight) {
  if (island.length < 3) return;
  const pt = Engine.randomPointInIsland(island, rng, bombs);
  const difficulty = Math.min(1, elapsed / 75);
  const heavy = forceHeavy !== undefined ? forceHeavy : (elapsed > 14 && rng() < 0.28 + difficulty * 0.16);
  const maxFuse = customFuse || Math.max(3.3, 5.1 - difficulty * 1.45 + (rng() - 0.5) * 0.6);
  const weight = customWeight || (heavy ? 0.36 : 0.25);

  bombs.push({
    id: bombIdSeq++,
    x: pt.x,
    y: pt.y,
    fuse: maxFuse,
    maxFuse,
    weight,
    heavy,
    spawnAnim: 1.0
  });
}

function addFloatingText(x, y, text, color, size = 20) {
  floatingTexts.push({
    x, y, text, color, size,
    life: 1.05,
    maxLife: 1.05,
    vy: -42
  });
}

function spawnParticles(x, y, color, count, speed = 130) {
  const n = reducedMotion ? Math.ceil(count * 0.4) : count;
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const sp = speed * (0.35 + Math.random() * 0.9);
    particles.push({
      x, y,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      r: 2 + Math.random() * 3.5,
      color,
      life: 0.45 + Math.random() * 0.4,
      maxLife: 0.85
    });
  }
}

function triggerShake(mag, duration) {
  if (reducedMotion) return;
  shakeMag = Math.max(shakeMag, mag);
  shakeTime = Math.max(shakeTime, duration);
}

function executeSlice(a, b) {
  const ev = Engine.evaluateSlice(island, bombs, a, b, initialArea);
  if (!ev.valid) {
    if (ev.reason === 'thin') {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      addFloatingText(mx, my - 10, ui().tooThinTag, '#ff6b81', 15);
    }
    return false;
  }

  // Compute separation normal pointing from survivor toward falling half
  const cSurv = Engine.polygonCentroid(ev.survivor);
  const cFall = Engine.polygonCentroid(ev.falling);
  let nx = cFall.x - cSurv.x;
  let ny = cFall.y - cSurv.y;
  const nlen = Math.hypot(nx, ny) || 1;
  nx /= nlen;
  ny /= nlen;

  // Slash visual trail
  const seg = ev.cutSegment || [a, b];
  const tier = ev.godCount > 0 ? 'god' : (ev.goldenCount > 0 ? 'golden' : 'normal');
  slashTrails.push({
    a: seg[0],
    b: seg[1],
    tier,
    life: tier === 'god' ? 0.52 : 0.34,
    maxLife: tier === 'god' ? 0.52 : 0.34
  });

  // Update main island
  island = ev.survivor;
  bombs = ev.survivorBombs;

  const newRatio = Engine.polygonArea(island) / initialArea;

  // Track lowest survived sliver (only if still alive >= 8%)
  if (newRatio >= Engine.MIN_SURVIVAL_RATIO && newRatio < lowestRatio) {
    lowestRatio = newRatio;
    lowestPoly = island.map(p => ({ x: p.x, y: p.y }));
    if (lowestRatio < 0.65) hadComeback = true;
    updateLowestBadge();
  }

  // Create falling chunk
  const midairTier = ev.godCount > 0 ? 'god' : (ev.goldenCount > 0 ? 'golden' : null);
  fallingPieces.push({
    poly: ev.falling,
    centroid: cFall,
    bombs: ev.fallingBombs.map(bm => ({ ...bm })),
    vx: nx * (65 + Math.random() * 30),
    vy: ny * 45 + 48,
    ang: 0,
    angVel: (nx >= 0 ? 1 : -1) * (1.2 + Math.random() * 1.1),
    scale: 1,
    alpha: 1,
    age: 0,
    blastDelay: midairTier === 'god' ? 0.16 : (midairTier === 'golden' ? 0.22 : -1),
    midairTier,
    goldenCount: ev.goldenCount,
    godCount: ev.godCount,
    blasted: false
  });

  // Audio & immediate effects
  if (tier === 'god') {
    AudioFX.playSlice('god');
    impactFreeze = reducedMotion ? 0.04 : 0.12; // 120ms anime B&W impact frame!
    triggerShake(13, 0.32);
    godSlices++;
    combo += ev.godCount;
    maxCombo = Math.max(maxCombo, combo);
    score += 320 * ev.godCount + combo * 60;

    // Shockwave delays all remaining bombs on the island!
    const midX = (seg[0].x + seg[1].x) * 0.5;
    const midY = (seg[0].y + seg[1].y) * 0.5;
    shockwaves.push({ x: midX, y: midY, r: 10, maxR: 250, color: '#fbbf24', life: 0.45, maxLife: 0.45, width: 6 });
    for (const bm of bombs) {
      bm.fuse = Math.min(bm.maxFuse, bm.fuse + 1.4);
      const dx = bm.x - midX;
      const dy = bm.y - midY;
      const dl = Math.hypot(dx, dy) || 1;
      const pushed = { x: bm.x + (dx / dl) * 10, y: bm.y + (dy / dl) * 10 };
      if (Engine.pointInPolygon(pushed, island)) {
        bm.x = pushed.x;
        bm.y = pushed.y;
      }
    }
    addFloatingText(midX, midY - 12, ui().godTag, '#fde047', 26);
    spawnParticles(midX, midY, '#fde047', 26, 210);
  } else if (tier === 'golden') {
    AudioFX.playSlice('golden');
    triggerShake(7, 0.18);
    combo += ev.goldenCount;
    maxCombo = Math.max(maxCombo, combo);
    score += 140 * ev.goldenCount + combo * 30;
    const midX = (seg[0].x + seg[1].x) * 0.5;
    const midY = (seg[0].y + seg[1].y) * 0.5;
    spawnParticles(midX, midY, '#38e8ff', 16, 150);
  } else {
    AudioFX.playSlice('normal');
    AudioFX.playFall();
    triggerShake(3.5, 0.1);
    if (ev.fallingBombs.length > 0) {
      score += 40 * ev.fallingBombs.length;
    } else {
      combo = 0;
    }
  }

  // Check collapse below 8%
  if (newRatio < Engine.MIN_SURVIVAL_RATIO) {
    endGame('small');
    return true;
  }

  updateHud();
  return true;
}

function triggerMidairBlast(piece) {
  piece.blasted = true;
  piece.bombs = [];
  const isGod = piece.midairTier === 'god';
  const heal = isGod
    ? 0.24 + Math.max(0, piece.godCount - 1) * 0.08 + Math.max(0, piece.goldenCount - piece.godCount) * 0.05
    : 0.13 + Math.max(0, piece.goldenCount - 1) * 0.05;

  AudioFX.playMidairBlast(isGod);
  triggerShake(isGod ? 11 : 6.5, isGod ? 0.26 : 0.18);

  const bx = piece.centroid.x;
  const by = piece.centroid.y;
  shockwaves.push({
    x: bx, y: by,
    r: 14, maxR: isGod ? 260 : 190,
    color: isGod ? '#fde047' : '#38e8ff',
    life: 0.42, maxLife: 0.42,
    width: isGod ? 6 : 4
  });
  spawnParticles(bx, by, isGod ? '#fde047' : '#ff922b', isGod ? 30 : 20, isGod ? 220 : 165);

  if (state === 'playing' && island.length >= 3) {
    const beforeArea = Engine.polygonArea(island);
    const beforeC = Engine.polygonCentroid(island);
    island = Engine.inflateIsland(island, heal, initialArea);
    const afterArea = Engine.polygonArea(island);
    const afterC = Engine.polygonCentroid(island);
    const gainPct = Math.max(1, Math.round(((afterArea - beforeArea) / initialArea) * 100));

    // Keep surviving bombs safely inside expanded island
    const scaleRatio = Math.sqrt(afterArea / Math.max(1, beforeArea));
    for (const bm of bombs) {
      const nx = afterC.x + (bm.x - beforeC.x) * Math.min(1.12, scaleRatio);
      const ny = afterC.y + (bm.y - beforeC.y) * Math.min(1.12, scaleRatio);
      if (Engine.pointInPolygon({ x: nx, y: ny }, island)) {
        bm.x = nx;
        bm.y = ny;
      }
    }

    addFloatingText(
      afterC.x,
      afterC.y - 8,
      isGod ? `+${gainPct}% GOD HEAL!` : `+${gainPct}% HEAL`,
      isGod ? '#fde047' : '#38e8ff',
      isGod ? 24 : 20
    );
    updateHud();
  }
}

function endGame(reason) {
  if (state === 'over') return;
  state = 'over';
  lastReason = reason;
  dragging = false;
  activePointerId = null;
  dragStart = null;
  dragCurr = null;
  previewEval = null;
  AudioFX.stopCharge();
  AudioFX.playGameOver();
  triggerShake(14, 0.35);

  const finalScore = Math.floor(score);
  const prevBest = loadBest();
  if (finalScore > prevBest) {
    saveBest(finalScore);
    isNewBest = true;
  }

  const u = ui();
  el('overReason').textContent = reason === 'small' ? u.reasonSmall : u.reasonBomb;
  el('mScoreVal').textContent = String(finalScore);
  el('mTimeVal').textContent = `${elapsed.toFixed(1)}s`;
  el('mComboVal').textContent = `${maxCombo}×`;
  el('mGodVal').textContent = String(godSlices);
  el('sliverCaption').textContent = u.sliverCap((lowestRatio * 100).toFixed(1));
  if (isNewBest) {
    el('overRecord').textContent = u.newBest;
    el('overRecord').hidden = false;
  } else {
    el('overRecord').hidden = true;
  }

  drawSliverPreview(lowestPoly.length >= 3 ? lowestPoly : island);
  el('overOverlay').hidden = false;
  updateHud();
}

function drawSliverPreview(poly) {
  const w = sliverCanvas.width;
  const h = sliverCanvas.height;
  sliverCtx.clearRect(0, 0, w, h);

  // Background grid circle
  sliverCtx.save();
  sliverCtx.strokeStyle = 'rgba(56, 232, 255, 0.14)';
  sliverCtx.lineWidth = 1.5;
  sliverCtx.beginPath();
  sliverCtx.arc(w / 2, h / 2, w * 0.4, 0, Math.PI * 2);
  sliverCtx.stroke();

  if (poly && poly.length >= 3) {
    const c = Engine.polygonCentroid(poly);
    let maxR = 20;
    for (const p of poly) {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d > maxR) maxR = d;
    }
    const sc = (w * 0.38) / maxR;

    sliverCtx.translate(w / 2, h / 2);
    sliverCtx.beginPath();
    poly.forEach((p, i) => {
      const px = (p.x - c.x) * sc;
      const py = (p.y - c.y) * sc;
      if (i === 0) sliverCtx.moveTo(px, py);
      else sliverCtx.lineTo(px, py);
    });
    sliverCtx.closePath();

    const grad = sliverCtx.createLinearGradient(-40, -40, 40, 40);
    grad.addColorStop(0, '#e0fcff');
    grad.addColorStop(1, '#22d3ee');
    sliverCtx.fillStyle = grad;
    sliverCtx.shadowColor = 'rgba(56, 232, 255, 0.7)';
    sliverCtx.shadowBlur = 14;
    sliverCtx.fill();
    sliverCtx.lineWidth = 2;
    sliverCtx.strokeStyle = '#ffffff';
    sliverCtx.stroke();
  }
  sliverCtx.restore();
}

function buildReportText() {
  const modeLabel = mode === 'daily'
    ? `${ui().modeDaily} ${dailyInfo.label}`
    : ui().modeEndless;
  return ui().report({
    modeLabel,
    score: Math.floor(score),
    time: elapsed.toFixed(1),
    maxCombo,
    godCount: godSlices,
    lowestPct: (lowestRatio * 100).toFixed(1)
  });
}

async function copyReport() {
  const text = buildReportText();
  try {
    await navigator.clipboard.writeText(text);
    showToast(ui().copied, 'info', 2200);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(ui().copied, 'info', 2200);
    } catch {
      showToast(ui().copyFail, 'danger', 2400);
    }
    ta.remove();
  }
}

async function shareReport() {
  const text = buildReportText();
  if (navigator.share) {
    try {
      await navigator.share({
        title: ui().brandTitle,
        text
      });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copyReport();
}

// Pointer / Touch Controls
function cancelDrag(showFeedback = false) {
  if (!dragging) return;
  const pt = dragStart ? { x: dragStart.x, y: dragStart.y } : null;
  dragging = false;
  activePointerId = null;
  dragStart = null;
  dragCurr = null;
  dragMovedFar = false;
  previewEval = null;
  AudioFX.stopCharge();
  if (showFeedback && pt) {
    addFloatingText(pt.x, pt.y - 14, ui().cancelledTag, '#94a3b8', 15);
  }
}

function onPointerDown(e) {
  if (dialog.open) return;
  if (state === 'over') return;

  // Second finger touch or right-click cancels active drag safely
  if (dragging) {
    if (e.pointerId !== activePointerId || (e.pointerType === 'mouse' && e.button === 2)) {
      cancelDrag(true);
    }
    return;
  }
  if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

  dragging = true;
  activePointerId = e.pointerId;
  dragStart = screenToWorld(e.clientX, e.clientY);
  dragCurr = { x: dragStart.x, y: dragStart.y };
  dragMovedFar = false;
  previewEval = null;
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  AudioFX.startCharge();
}

function onPointerMove(e) {
  if (!dragging || e.pointerId !== activePointerId) return;
  dragCurr = screenToWorld(e.clientX, e.clientY);
  const dist = Math.hypot(dragCurr.x - dragStart.x, dragCurr.y - dragStart.y);
  if (dist >= CANCEL_RADIUS) {
    dragMovedFar = true;
    previewEval = Engine.evaluateSlice(island, bombs, dragStart, dragCurr, initialArea);
    AudioFX.updateCharge(dist / 260, Boolean(previewEval && previewEval.valid && previewEval.goldenCount > 0));
  } else {
    previewEval = null;
    AudioFX.updateCharge(0.05, false);
  }
}

function onPointerUp(e) {
  if (!dragging || e.pointerId !== activePointerId) return;
  dragCurr = screenToWorld(e.clientX, e.clientY);
  const startPt = dragStart;
  const endPt = dragCurr;
  const movedFar = dragMovedFar;
  const dist = startPt && endPt ? Math.hypot(endPt.x - startPt.x, endPt.y - startPt.y) : 0;

  dragging = false;
  activePointerId = null;
  dragStart = null;
  dragCurr = null;
  dragMovedFar = false;
  previewEval = null;
  AudioFX.stopCharge();

  if (dist < CANCEL_RADIUS) {
    if (movedFar && startPt) {
      addFloatingText(startPt.x, startPt.y - 14, ui().cancelledTag, '#94a3b8', 15);
    }
    return;
  }

  if (state === 'ready') {
    const check = Engine.evaluateSlice(island, bombs, startPt, endPt, initialArea);
    if (check.valid) {
      state = 'playing';
      el('startDock').hidden = true;
      spawnTimer = 0.85;
      executeSlice(startPt, endPt);
    } else if (check.reason === 'thin') {
      addFloatingText((startPt.x + endPt.x) * 0.5, (startPt.y + endPt.y) * 0.5 - 10, ui().tooThinTag, '#ff6b81', 15);
    }
    return;
  }

  if (state === 'playing' && startPt && endPt) {
    executeSlice(startPt, endPt);
  }
}

canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerup', onPointerUp);
canvas.addEventListener('pointercancel', () => cancelDrag(false));
canvas.addEventListener('contextmenu', e => {
  if (dragging) {
    e.preventDefault();
    cancelDrag(true);
  }
});

el('startBtn').onclick = () => resetWorld(true);
el('retryBtn').onclick = () => resetWorld(true);
el('copyBtn').onclick = copyReport;
el('shareBtn').onclick = shareReport;

function requestModeSwitch(targetMode) {
  if (mode === targetMode) {
    clearArmedMode();
    return;
  }
  const activeRun = state === 'playing' && (elapsed > 1.2 || score > 20);
  if (activeRun && armedMode !== targetMode) {
    clearArmedMode();
    armedMode = targetMode;
    el(targetMode === 'daily' ? 'modeDaily' : 'modeEndless').dataset.armed = 'true';
    showToast(ui().confirmSwitchMode, 'warn', 3000);
    armedTimer = setTimeout(clearArmedMode, 3000);
    return;
  }
  clearArmedMode();
  mode = targetMode;
  el('modeEndless').classList.toggle('active', mode === 'endless');
  el('modeDaily').classList.toggle('active', mode === 'daily');
  resetWorld(state === 'playing');
}

el('modeEndless').onclick = () => requestModeSwitch('endless');
el('modeDaily').onclick = () => requestModeSwitch('daily');

window.addEventListener('keydown', e => {
  if (dialog.open) return;
  if (e.key === 'Escape' && dragging) {
    e.preventDefault();
    cancelDrag(true);
    return;
  }
  if (e.code === 'Space' || e.code === 'Enter') {
    if (state === 'ready' || state === 'over') {
      e.preventDefault();
      resetWorld(true);
    }
  } else if (e.key === 'm' || e.key === 'M') {
    AudioFX.toggleMute();
    updateMuteButton();
  }
});

// Simulation step
function step(rawDt) {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  // Ambient stars always drift
  for (const s of stars) {
    s.y += s.sp * dt;
    if (s.y > 1) {
      s.y = 0;
      s.x = Math.random();
    }
  }

  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - dt);
    if (shakeTime === 0) shakeMag = 0;
  }

  // Impact Frame (120ms dramatic freeze)
  if (impactFreeze > 0) {
    impactFreeze = Math.max(0, impactFreeze - dt);
    return;
  }

  // Bullet-time slow motion while aiming
  let timeScale = 1.0;
  if (state === 'playing' && dragging && slowEnergy > 0.04) {
    timeScale = 0.28;
    slowEnergy = Math.max(0, slowEnergy - dt * 0.62);
  } else {
    slowEnergy = Math.min(1, slowEnergy + dt * 0.85);
  }

  const gdt = dt * timeScale;

  // Update visual FX
  for (let i = slashTrails.length - 1; i >= 0; i--) {
    slashTrails[i].life -= dt;
    if (slashTrails[i].life <= 0) slashTrails.splice(i, 1);
  }
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life -= dt;
    sw.r = sw.maxR * (1 - Math.pow(Math.max(0, sw.life) / sw.maxLife, 2));
    if (sw.life <= 0) shockwaves.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  // Falling pieces physics
  for (let i = fallingPieces.length - 1; i >= 0; i--) {
    const fp = fallingPieces[i];
    fp.age += dt;
    fp.vy += 290 * dt;
    fp.centroid.x += fp.vx * dt;
    fp.centroid.y += fp.vy * dt;
    fp.ang += fp.angVel * dt;
    fp.scale = Math.max(0.35, 1 - fp.age * 0.42);
    fp.alpha = Math.max(0, 1 - fp.age * 0.85);

    if (!fp.blasted && fp.blastDelay >= 0 && fp.age >= fp.blastDelay) {
      triggerMidairBlast(fp);
    }
    if (fp.alpha <= 0.01) fallingPieces.splice(i, 1);
  }

  if (state !== 'playing') return;

  elapsed += gdt;
  score += gdt * 12;

  // Gently recenter island toward (0,0) so it never drifts off screen
  if (island.length >= 3) {
    const c = Engine.polygonCentroid(island);
    const pull = 1 - Math.exp(-3.4 * dt);
    const dx = -c.x * pull;
    const dy = -c.y * pull;
    if (Math.hypot(dx, dy) > 0.01) {
      island = Engine.translatePolygon(island, dx, dy);
      for (const bm of bombs) {
        bm.x += dx;
        bm.y += dy;
      }
      if (dragging && dragStart && dragCurr) {
        dragStart.x += dx;
        dragStart.y += dy;
        dragCurr.x += dx;
        dragCurr.y += dy;
        if (Math.hypot(dragCurr.x - dragStart.x, dragCurr.y - dragStart.y) >= CANCEL_RADIUS) {
          previewEval = Engine.evaluateSlice(island, bombs, dragStart, dragCurr, initialArea);
        } else {
          previewEval = null;
        }
      }
    }
  }

  // Spawn new bombs
  spawnTimer -= gdt;
  const maxBombs = elapsed > 38 ? 6 : 5;
  if (spawnTimer <= 0 && bombs.length < maxBombs) {
    spawnBomb();
    const difficulty = Math.min(1, elapsed / 75);
    spawnTimer = Math.max(1.1, 2.55 - difficulty * 1.25) * (0.85 + rng() * 0.3);
  } else if (bombs.length === 0 && spawnTimer > 0.45) {
    spawnTimer = 0.45;
  }

  // Update bombs & heartbeat
  let minFuse = Infinity;
  for (const bm of bombs) {
    bm.fuse -= gdt;
    bm.spawnAnim = Math.max(0, bm.spawnAnim - dt * 3.5);
    if (bm.fuse < minFuse) minFuse = bm.fuse;
    if (bm.fuse <= 0) {
      // Detonated on island -> Game Over!
      shockwaves.push({ x: bm.x, y: bm.y, r: 8, maxR: 260, color: '#ff4d6d', life: 0.55, maxLife: 0.55, width: 7 });
      spawnParticles(bm.x, bm.y, '#ff4d6d', 36, 240);
      endGame('bomb');
      return;
    }
  }

  // Refresh slice preview during countdown so golden/GOD timing highlights live!
  if (dragging && dragStart && dragCurr && Math.hypot(dragCurr.x - dragStart.x, dragCurr.y - dragStart.y) >= CANCEL_RADIUS) {
    previewEval = Engine.evaluateSlice(island, bombs, dragStart, dragCurr, initialArea);
  }

  // Heartbeat tick when any bomb <= 1.6s
  if (minFuse <= 1.6) {
    const urgency = Math.max(0, Math.min(1, 1 - minFuse / 1.6));
    const interval = 0.42 - urgency * 0.28;
    heartbeatTimer -= dt;
    if (heartbeatTimer <= 0) {
      AudioFX.playHeartbeat(urgency);
      heartbeatTimer = interval;
    }
  } else {
    heartbeatTimer = 0;
  }

  updateHud();
}

// Rendering
function drawPolygonPath(c, poly) {
  if (!poly || poly.length < 3) return;
  c.beginPath();
  for (let i = 0; i < poly.length; i++) {
    if (i === 0) c.moveTo(poly[i].x, poly[i].y);
    else c.lineTo(poly[i].x, poly[i].y);
  }
  c.closePath();
}

function drawBomb(bm, impactMode) {
  const ratio = Math.max(0, Math.min(1, bm.fuse / bm.maxFuse));
  const isGolden = bm.fuse <= Engine.GOLDEN_WINDOW;
  const isGod = bm.fuse <= Engine.GOD_WINDOW;
  const baseR = bm.heavy ? 18 : 14;
  const pulse = isGolden ? (1 + Math.sin(performance.now() * (isGod ? 0.045 : 0.025)) * 0.16) : 1;
  const pop = 1 + bm.spawnAnim * 0.35;
  const r = (baseR + (1 - ratio) * 7.5) * pulse * pop;

  ctx.save();
  ctx.translate(bm.x, bm.y);

  if (impactMode) {
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Outer danger halo
  const haloColor = isGod ? 'rgba(253, 224, 71, 0.55)' : (isGolden ? 'rgba(255, 77, 109, 0.5)' : 'rgba(251, 146, 60, 0.25)');
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
  ctx.fillStyle = haloColor;
  ctx.fill();

  // Core gradient
  const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r);
  if (isGod) {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#fde047');
    grad.addColorStop(1, '#ff2e63');
  } else if (isGolden) {
    grad.addColorStop(0, '#ffe4e6');
    grad.addColorStop(0.45, '#ff4d6d');
    grad.addColorStop(1, '#9f1239');
  } else if (bm.heavy) {
    grad.addColorStop(0, '#f5d0fe');
    grad.addColorStop(0.5, '#d946ef');
    grad.addColorStop(1, '#701a75');
  } else {
    grad.addColorStop(0, '#ffedd5');
    grad.addColorStop(0.5, '#fb923c');
    grad.addColorStop(1, '#c2410c');
  }

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Countdown ring
  ctx.beginPath();
  ctx.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
  ctx.lineWidth = isGolden ? 3.5 : 2.5;
  ctx.strokeStyle = isGod ? '#fde047' : (isGolden ? '#ff4d6d' : '#fff7ed');
  ctx.stroke();

  // Countdown text
  ctx.fillStyle = '#070b14';
  ctx.font = `800 ${bm.heavy ? 11 : 10}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bm.fuse.toFixed(1), 0, 0.5);

  // Weight indicator dots under bomb
  const dots = bm.heavy ? 3 : 2;
  ctx.fillStyle = isGod ? '#fde047' : '#ffffff';
  for (let i = 0; i < dots; i++) {
    const ox = (i - (dots - 1) / 2) * 6;
    ctx.beginPath();
    ctx.arc(ox, r + 10, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Heavy core outer ring & clear weight tag (uses UI.heavyTag)
  if (bm.heavy) {
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = isGod ? '#fde047' : '#e879f9';
    ctx.beginPath();
    ctx.arc(0, 0, r + 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const label = ui().heavyTag;
    ctx.font = '800 9px system-ui, sans-serif';
    const tw = Math.max(30, ctx.measureText(label).width + 10);
    ctx.fillStyle = 'rgba(112, 26, 117, 0.9)';
    ctx.beginPath();
    ctx.roundRect(-tw * 0.5, -r - 22, tw, 15, 5);
    ctx.fill();
    ctx.strokeStyle = '#f0abfc';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#fae8ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -r - 14.5);
    ctx.restore();
  }

  ctx.restore();
}

function render() {
  const impactMode = impactFreeze > 0;

  ctx.save();
  // Background
  if (impactMode) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, viewW, viewH);
  } else {
    ctx.clearRect(0, 0, viewW, viewH);

    // Subtle abyss grid & stars
    for (const s of stars) {
      ctx.fillStyle = `rgba(186, 230, 253, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x * viewW, s.y * viewH, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Danger vignette if any bomb <= 0.8s
    let urgent = false;
    for (const bm of bombs) if (bm.fuse <= Engine.GOLDEN_WINDOW) urgent = true;
    if (urgent && state === 'playing') {
      const vg = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.25, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.65);
      vg.addColorStop(0, 'rgba(255, 77, 109, 0)');
      vg.addColorStop(1, 'rgba(255, 77, 109, 0.22)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, viewW, viewH);
    }
  }

  // Camera shake & world transform
  let sx = 0, sy = 0;
  if (shakeTime > 0 && shakeMag > 0) {
    sx = (Math.random() - 0.5) * 2 * shakeMag;
    sy = (Math.random() - 0.5) * 2 * shakeMag;
  }
  ctx.translate(worldCenterX + sx, worldCenterY + sy);
  ctx.scale(worldScale, worldScale);

  // Reference faint initial ring
  if (!impactMode) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.08)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, Engine.WORLD_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Falling pieces
  for (const fp of fallingPieces) {
    ctx.save();
    ctx.globalAlpha = fp.alpha;
    ctx.translate(fp.centroid.x, fp.centroid.y);
    ctx.rotate(fp.ang);
    ctx.scale(fp.scale, fp.scale);
    ctx.translate(-fp.centroid.x, -fp.centroid.y);

    drawPolygonPath(ctx, fp.poly);
    ctx.fillStyle = impactMode ? '#333333' : 'rgba(255, 77, 109, 0.26)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = impactMode ? '#ffffff' : 'rgba(255, 77, 109, 0.72)';
    ctx.stroke();

    for (const bm of fp.bombs) {
      drawBomb(bm, impactMode);
    }
    ctx.restore();
  }

  // Main Island (or live 0-misjudge preview split!)
  const hasValidPreview = dragging && previewEval && previewEval.valid && !impactMode;
  const islandRatio = initialArea > 0 ? Engine.polygonArea(island) / initialArea : 0;

  if (hasValidPreview) {
    // 1. Draw SURVIVOR (lighter) half glowing bright
    ctx.save();
    drawPolygonPath(ctx, previewEval.survivor);
    const survGrad = ctx.createLinearGradient(-150, -150, 150, 150);
    survGrad.addColorStop(0, '#ecfeff');
    survGrad.addColorStop(1, '#38e8ff');
    ctx.fillStyle = survGrad;
    ctx.shadowColor = 'rgba(56, 232, 255, 0.65)';
    ctx.shadowBlur = 22;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();

    // 2. Draw FALLING (heavier) half dimmed, slightly sunk, red-tinted with dashed warning
    ctx.save();
    ctx.translate(0, 7);
    drawPolygonPath(ctx, previewEval.falling);
    ctx.fillStyle = 'rgba(136, 19, 55, 0.52)';
    ctx.fill();
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ff4d6d';
    ctx.stroke();
    ctx.restore();

    // Labels on both halves so player NEVER misjudges!
    const u = ui();
    const totalW = Math.max(0.001, previewEval.totalWeight);
    const fallPctW = Math.round((previewEval.fallingWeight / totalW) * 100);
    const keepPctW = 100 - fallPctW;
    const keepAreaPct = Math.round(previewEval.survivorRatio * 100);

    const cFall = Engine.polygonCentroid(previewEval.falling);
    const cKeep = Engine.polygonCentroid(previewEval.survivor);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Falling side badge
    ctx.fillStyle = 'rgba(7, 11, 20, 0.78)';
    ctx.beginPath();
    ctx.roundRect(cFall.x - 42, cFall.y - 16 + 7, 84, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ff6b81';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillText(`▼ ${u.fallTag}`, cFall.x, cFall.y - 4 + 7);
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillText(`⚖ ${fallPctW}%`, cFall.x, cFall.y + 10 + 7);

    // Survivor side badge
    ctx.fillStyle = 'rgba(7, 11, 20, 0.78)';
    ctx.beginPath();
    ctx.roundRect(cKeep.x - 44, cKeep.y - 16, 88, 34, 8);
    ctx.fill();
    ctx.strokeStyle = keepAreaPct < 8 ? '#ff4d6d' : '#38e8ff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = keepAreaPct < 8 ? '#ff6b81' : '#67e8f9';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillText(`${u.keepTag} → ${keepAreaPct}%`, cKeep.x, cKeep.y - 4);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillText(`⚖ ${keepPctW}%`, cKeep.x, cKeep.y + 10);
    ctx.restore();
  } else if (island.length >= 3) {
    // Normal island rendering
    ctx.save();
    drawPolygonPath(ctx, island);
    if (impactMode) {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000000';
      ctx.stroke();
    } else {
      const grad = ctx.createLinearGradient(-160, -160, 160, 160);
      if (islandRatio < 0.16) {
        grad.addColorStop(0, '#fff1f2');
        grad.addColorStop(1, '#fb7185');
      } else if (islandRatio < 0.32) {
        grad.addColorStop(0, '#fef9c3');
        grad.addColorStop(1, '#fbbf24');
      } else {
        grad.addColorStop(0, '#ecfeff');
        grad.addColorStop(0.55, '#67e8f9');
        grad.addColorStop(1, '#0ea5e9');
      }
      ctx.fillStyle = grad;
      ctx.shadowColor = islandRatio < 0.16 ? 'rgba(255, 77, 109, 0.55)' : 'rgba(56, 232, 255, 0.5)';
      ctx.shadowBlur = 24;
      ctx.fill();

      // Subtle inner facet
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Center area watermark on island
      const c = Engine.polygonCentroid(island);
      ctx.fillStyle = 'rgba(7, 11, 20, 0.28)';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(islandRatio * 100)}%`, c.x, c.y);
    }
    ctx.restore();
  }

  // Bombs on island
  for (const bm of bombs) {
    drawBomb(bm, impactMode);
  }

  // Active drag blade line & cancel zone
  if (dragging && dragStart && dragCurr && !impactMode) {
    const dragDist = Math.hypot(dragCurr.x - dragStart.x, dragCurr.y - dragStart.y);
    const inCancelZone = dragDist < CANCEL_RADIUS;
    const isInvalidSlice = !inCancelZone && previewEval && !previewEval.valid;
    const isFatalSlice = hasValidPreview && previewEval.survivorRatio < Engine.MIN_SURVIVAL_RATIO;
    const isGod = hasValidPreview && previewEval.godCount > 0;
    const isGolden = hasValidPreview && previewEval.goldenCount > 0;

    ctx.save();
    // Draw origin cancel ring
    ctx.beginPath();
    ctx.arc(dragStart.x, dragStart.y, CANCEL_RADIUS, 0, Math.PI * 2);
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = inCancelZone && dragMovedFar ? 2.2 : 1.3;
    ctx.strokeStyle = inCancelZone && dragMovedFar ? 'rgba(226, 232, 240, 0.9)' : 'rgba(148, 163, 184, 0.38)';
    ctx.fillStyle = inCancelZone && dragMovedFar ? 'rgba(15, 23, 42, 0.72)' : 'rgba(15, 23, 42, 0.2)';
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    if (inCancelZone) {
      if (dragMovedFar) {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '800 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ui().cancelTag, dragStart.x, dragStart.y);
      }
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.moveTo(dragStart.x, dragStart.y);
      ctx.lineTo(dragCurr.x, dragCurr.y);
      if (isInvalidSlice) {
        ctx.setLineDash([7, 6]);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#ff4d6d';
        ctx.shadowColor = 'rgba(255, 77, 109, 0.45)';
        ctx.shadowBlur = 8;
      } else if (isFatalSlice) {
        ctx.lineWidth = 3.8;
        ctx.strokeStyle = '#ff4d6d';
        ctx.shadowColor = '#ff4d6d';
        ctx.shadowBlur = 14;
      } else {
        ctx.lineWidth = isGod ? 5 : (isGolden ? 4 : 3);
        ctx.strokeStyle = isGod ? '#fde047' : (isGolden ? '#fbbf24' : (hasValidPreview ? '#ffffff' : 'rgba(255,255,255,0.45)'));
        ctx.shadowColor = isGod ? '#fde047' : (isGolden ? '#f59e0b' : '#38e8ff');
        ctx.shadowBlur = isGod ? 18 : 10;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Endpoints
      ctx.fillStyle = isInvalidSlice || isFatalSlice ? '#ff6b81' : '#ffffff';
      ctx.beginPath();
      ctx.arc(dragStart.x, dragStart.y, 4, 0, Math.PI * 2);
      ctx.arc(dragCurr.x, dragCurr.y, 5, 0, Math.PI * 2);
      ctx.fill();

      // Timing / Warning callout near blade midpoint
      const mx = (dragStart.x + dragCurr.x) * 0.5;
      const my = (dragStart.y + dragCurr.y) * 0.5 - 22;
      ctx.shadowBlur = 0;
      ctx.textAlign = 'center';
      if (isInvalidSlice) {
        ctx.font = '800 12px system-ui, sans-serif';
        ctx.fillStyle = '#ff6b81';
        ctx.fillText(previewEval.reason === 'thin' ? ui().tooThinTag : ui().missTag, mx, my);
      } else if (isFatalSlice) {
        ctx.font = '900 13px system-ui, sans-serif';
        ctx.fillStyle = '#ff4d6d';
        ctx.fillText(ui().fatalTag, mx, my);
      } else if (isGod || isGolden) {
        ctx.font = '900 14px system-ui, sans-serif';
        ctx.fillStyle = isGod ? '#fde047' : '#fbbf24';
        ctx.fillText(isGod ? ui().godTag : ui().healTag, mx, my);
      }
      ctx.restore();
    }
  }

  // Slash trails
  for (const st of slashTrails) {
    const t = Math.max(0, st.life / st.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.beginPath();
    ctx.moveTo(st.a.x, st.a.y);
    ctx.lineTo(st.b.x, st.b.y);
    ctx.lineWidth = (st.tier === 'god' ? 12 : 6) * t;
    ctx.strokeStyle = impactMode ? '#ff2e63' : (st.tier === 'god' ? '#fde047' : (st.tier === 'golden' ? '#fbbf24' : '#ffffff'));
    ctx.shadowColor = st.tier === 'god' ? '#fde047' : '#38e8ff';
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  }

  // Shockwaves
  if (!impactMode) {
    for (const sw of shockwaves) {
      const t = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = t * 0.85;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.lineWidth = sw.width * t;
      ctx.strokeStyle = sw.color;
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of particles) {
      const t = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * t, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating texts
    for (const ft of floatingTexts) {
      const t = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 1.5);
      ctx.font = `900 ${ft.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#070b14';
      ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  ctx.restore();

  // Bullet-time bar at top of arena when aiming
  if (state === 'playing' && dragging && !impactMode) {
    const barW = Math.min(160, viewW * 0.42);
    const bx = (viewW - barW) * 0.5;
    const by = 12;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 20, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx, by, barW, 6, 3);
    ctx.fill();
    ctx.fillStyle = slowEnergy > 0.25 ? '#38e8ff' : '#ff4d6d';
    ctx.beginPath();
    ctx.roundRect(bx, by, barW * slowEnergy, 6, 3);
    ctx.fill();
    ctx.restore();
  }
}

let lastFrame = performance.now();
function loop(now) {
  const dt = (now - lastFrame) / 1000;
  lastFrame = now;
  step(dt);
  render();
  requestAnimationFrame(loop);
}

// Init
el('shareBtn').hidden = !navigator.share;
initStars();
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
translate();
resetWorld(false);
requestAnimationFrame(loop);
