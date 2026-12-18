'use strict';

/* ==========================================================================
   PHÙ ẤN BÍ CẢNH — THIÊN CƠ PHÙ
   Vạn Tiên Bí Cảnh: Ngũ Hành Độ Kiếp

   ➜ BTC CHỈ CẦN SỬA PHẦN "CẤU HÌNH" NGAY DƯỚI ĐÂY (5 mục). Phần còn lại là logic game.
   ========================================================================== */


/* ==========================================================================
   [CẤU HÌNH 1] CHẾ ĐỘ DEBUG (dành cho BTC)
   - false: người chơi dùng bình thường.
   - true : click/chạm vào bất kỳ đâu trên ảnh sẽ in tọa độ { xPercent, yPercent }
            ra console.log, hiện tooltip tại điểm chạm, và gom vào bảng debug ở đáy
            màn hình (có nút "Copy" để dán thẳng vào mảng DIFFERENCES bên dưới).
   ➜ NHỚ ĐỔI LẠI THÀNH false TRƯỚC KHI DEPLOY!
   ========================================================================== */
const DEBUG_MODE = false;


/* ==========================================================================
   [CẤU HÌNH 2] LINK GOOGLE FORM xác nhận nhận thưởng
   ➜ Thay bằng link Form thật của bạn.
   ========================================================================== */
const FORM_URL = 'https://forms.gle/99aX6JYiddYe7dg4A';


/* ==========================================================================
   [CẤU HÌNH 3] ĐƯỜNG DẪN 2 ẢNH
   - Hiện đang dùng 2 ảnh SVG placeholder để test ngay.
   - Khi có ảnh thật: chép image-original.jpg và image-diff.jpg vào thư mục assets/
     rồi đổi đường dẫn thành 'assets/image-original.jpg' và 'assets/image-diff.jpg'.
   - YÊU CẦU: 2 ảnh phải CÙNG KÍCH THƯỚC (cùng tỉ lệ), chỉ khác nhau 5 điểm.
   ========================================================================== */
const IMAGE_ORIGINAL = 'assets/image-original.svg';   // ảnh gốc
const IMAGE_DIFF     = 'assets/image-diff.svg';       // ảnh đã chỉnh sửa 5 điểm


/* ==========================================================================
   [CẤU HÌNH 4] 5 ĐIỂM KHÁC BIỆT + KÝ TỰ MẬT MÃ
   - xPercent, yPercent : tâm điểm khác biệt, tính theo % so với chiều RỘNG / CAO ảnh
                          (0–100, gốc ở góc trên-trái). Dùng DEBUG_MODE để lấy số này.
   - radiusPercent      : bán kính vùng chạm, tính theo % CHIỀU RỘNG ảnh.
                          Gợi ý 5–7 để ngón tay chạm dễ (tối thiểu ~4).
   - char               : ký tự mật mã (1 ký tự). Ô thứ i của mật mã = phần tử thứ i.
                          Mật mã cuối cùng = nối 5 ký tự theo ĐÚNG THỨ TỰ MẢNG này.
   ➜ Các số dưới đây chỉ khớp với 2 ảnh SVG placeholder. Hãy thay khi dùng ảnh thật.
   ========================================================================== */
const DIFFERENCES = [
  { xPercent: 78.0, yPercent: 16.0, radiusPercent: 7.0, char: 'N' },  // Mặt trăng (nhỏ hơn)
  { xPercent: 25.0, yPercent: 50.3, radiusPercent: 5.5, char: '0' },  // Đèn lồng (biến mất)
  { xPercent: 48.0, yPercent: 23.7, radiusPercent: 5.5, char: 'B' },  // Chim (biến mất)
  { xPercent: 14.0, yPercent: 14.0, radiusPercent: 5.5, char: 'U' },  // Ngôi sao vàng (xuất hiện thêm)
  { xPercent: 68.0, yPercent: 84.7, radiusPercent: 6.0, char: 'G' },  // Hoa sen (đổi màu)
];


/* ==========================================================================
   [CẤU HÌNH 5] THỜI GIAN & CHỐNG SPAM
   - COUNTDOWN_SECONDS      : 0 = đồng hồ đếm xuôi (stopwatch). Ví dụ 120 = đếm ngược 120 giây
                              (hết giờ sẽ hiện bảng "Hết Giờ" và cho thử lại).
   - WRONG_LOCK_MS          : sau khi chạm sai, khóa chạm trong bao nhiêu mili-giây (chống tap bừa).
   - WRONG_PENALTY_SECONDS  : phạt thêm bao nhiêu giây cho mỗi lần chạm sai (0 = không phạt).
   ========================================================================== */
const COUNTDOWN_SECONDS = 0;
const WRONG_LOCK_MS = 500;
const WRONG_PENALTY_SECONDS = 0;


/* ==========================================================================
   ──────────────  TỪ ĐÂY TRỞ XUỐNG LÀ LOGIC GAME, KHÔNG CẦN SỬA  ──────────────
   ========================================================================== */

const TOTAL = DIFFERENCES.length;
const SECRET_CODE = DIFFERENCES.map(d => d.char).join('');

// Cảnh báo sớm nếu cấu hình sai
if (TOTAL !== 5) console.warn(`[Phù Ấn] DIFFERENCES đang có ${TOTAL} điểm (đề bài yêu cầu 5).`);
DIFFERENCES.forEach((d, i) => {
  if (typeof d.char !== 'string' || d.char.length !== 1) {
    console.warn(`[Phù Ấn] DIFFERENCES[${i}].char phải là đúng 1 ký tự, hiện là:`, d.char);
  }
});

const $ = (sel, root = document) => root.querySelector(sel);

const els = {
  board: $('#board'),
  foundCount: $('#found-count'),
  timer: $('#timer'),
  slots: $('#code-slots'),
  soundBtn: $('#sound-btn'),
  stages: [$('#stage-original'), $('#stage-diff')],
  imgs: [$('#img-original'), $('#img-diff')],
  introModal: $('#intro-modal'),
  startBtn: $('#start-btn'),
  winModal: $('#win-modal'),
  winCode: $('#win-code'),
  winTime: $('#win-time'),
  copyBtn: $('#copy-btn'),
  formLink: $('#form-link'),
  replayBtn: $('#replay-btn'),
  timeoutModal: $('#timeout-modal'),
  retryBtn: $('#retry-btn'),
};

const state = {
  started: false,
  finished: false,
  locked: false,
  found: new Set(),
  startTime: 0,
  penaltyMs: 0,
  timerId: null,
  lockTimerId: null,
};

const ringsByIndex = [];   // ringsByIndex[i] = [ring ở ảnh 1, ring ở ảnh 2]
let audioCtx = null;
let soundOn = true;

/* ---------------------------------------------------------------- Tiện ích */

function overlayOf(stage) { return $('.overlay', stage); }

function formatTime(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function elapsedMs() {
  return performance.now() - state.startTime + state.penaltyMs;
}

function vibrate(pattern) {
  if ('vibrate' in navigator) {
    try { navigator.vibrate(pattern); } catch (e) { /* bỏ qua */ }
  }
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* thử cách dự phòng */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

/* ------------------------------------------------------------------ Âm thanh
   Tạo tiếng bằng Web Audio API nên không cần file âm thanh nào. */

function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, startSec, durSec, type = 'sine', vol = 0.16) {
  if (!audioCtx || !soundOn) return;
  try {
    const t0 = audioCtx.currentTime + startSec;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + durSec + 0.02);
  } catch (e) { /* bỏ qua */ }
}

const sfx = {
  correct() { tone(660, 0, 0.14); tone(990, 0.09, 0.22); },
  wrong()   { tone(170, 0, 0.18, 'sawtooth', 0.09); },
  win()     { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3)); },
  lose()    { tone(260, 0, 0.25, 'triangle'); tone(180, 0.2, 0.4, 'triangle'); },
};

/* ---------------------------------------------------------------------- HUD */

function buildSlots() {
  els.slots.innerHTML = '';
  DIFFERENCES.forEach((_, i) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.dataset.index = String(i);
    slot.textContent = '_';
    els.slots.appendChild(slot);
  });
}

function fillSlot(i) {
  const slot = els.slots.children[i];
  if (!slot) return;
  slot.textContent = DIFFERENCES[i].char;
  slot.classList.add('filled');
}

function updateCounter() {
  els.foundCount.textContent = `${state.found.size}/${TOTAL}`;
}

/* ---------------------------------------------------------------- Đồng hồ */

function tick() {
  const ms = elapsedMs();
  if (COUNTDOWN_SECONDS > 0) {
    const remainMs = COUNTDOWN_SECONDS * 1000 - ms;
    els.timer.textContent = formatTime(Math.ceil(Math.max(0, remainMs) / 1000));
    els.timer.classList.toggle('warn', remainMs <= 15000);
    if (remainMs <= 0) timeUp();
  } else {
    els.timer.textContent = formatTime(Math.floor(ms / 1000));
  }
}

function startTimer() {
  state.startTime = performance.now();
  state.penaltyMs = 0;
  clearInterval(state.timerId);
  state.timerId = setInterval(tick, 200);
  tick();
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

/* ------------------------------------------------------- Vòng sáng / pop-up */

function placeRing(stage, i) {
  const d = DIFFERENCES[i];
  const ring = document.createElement('div');
  ring.className = 'ring';
  ring.style.left = d.xPercent + '%';
  ring.style.top = d.yPercent + '%';
  ring.style.width = (d.radiusPercent * 2) + '%';   // % theo chiều rộng ảnh; CSS aspect-ratio giữ hình tròn
  overlayOf(stage).appendChild(ring);
  return ring;
}

function popChar(stage, i) {
  const d = DIFFERENCES[i];
  const el = document.createElement('div');
  el.className = 'pop';
  el.textContent = d.char;
  el.style.left = d.xPercent + '%';
  el.style.top = d.yPercent + '%';
  overlayOf(stage).appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function showWrong(stage, x, y) {
  const el = document.createElement('div');
  el.className = 'wrong';
  el.textContent = '✕';
  el.style.left = x + '%';
  el.style.top = y + '%';
  overlayOf(stage).appendChild(el);
  setTimeout(() => el.remove(), 800);
}

function markFound(i) {
  ringsByIndex[i] = els.stages.map(stage => {
    const ring = placeRing(stage, i);
    popChar(stage, i);
    return ring;
  });
  fillSlot(i);
}

function pingFound(i) {
  (ringsByIndex[i] || []).forEach(ring => {
    ring.classList.add('ping');
    setTimeout(() => ring.classList.remove('ping'), 400);
  });
}

/* ------------------------------------------------------------ Xử lý chạm */

/** Trả về chỉ số điểm khác biệt gần nhất nằm trong vùng chạm, hoặc -1. */
function findHit(xPercent, yPercent, rect) {
  let best = -1;
  let bestDist = Infinity;
  DIFFERENCES.forEach((d, i) => {
    // Đổi sang pixel để vùng chạm là hình tròn thật, không bị méo theo tỉ lệ ảnh
    const dx = (xPercent - d.xPercent) / 100 * rect.width;
    const dy = (yPercent - d.yPercent) / 100 * rect.height;
    const dist = Math.hypot(dx, dy);
    const radiusPx = d.radiusPercent / 100 * rect.width;
    if (dist <= radiusPx && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}

function onStageClick(e, stage) {
  const rect = $('img', stage).getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const xPercent = (e.clientX - rect.left) / rect.width * 100;
  const yPercent = (e.clientY - rect.top) / rect.height * 100;
  if (xPercent < 0 || xPercent > 100 || yPercent < 0 || yPercent > 100) return;

  if (DEBUG_MODE) debugLog(stage, xPercent, yPercent);

  if (!state.started || state.finished || state.locked) return;

  const hit = findHit(xPercent, yPercent, rect);

  if (hit === -1) return handleWrong(stage, xPercent, yPercent);

  // Chạm lại điểm đã tìm thấy: không tính điểm, không phạt, chỉ nháy nhẹ vòng sáng
  if (state.found.has(hit)) return pingFound(hit);

  handleCorrect(hit);
}

function handleCorrect(i) {
  state.found.add(i);
  markFound(i);
  updateCounter();
  vibrate(50);
  sfx.correct();
  if (state.found.size === TOTAL) win();
}

function handleWrong(stage, x, y) {
  showWrong(stage, x, y);
  vibrate([30, 40, 30]);
  sfx.wrong();

  if (WRONG_PENALTY_SECONDS > 0) {
    state.penaltyMs += WRONG_PENALTY_SECONDS * 1000;
    tick();
  }

  // Khóa chạm ngắn để chống tap bừa
  state.locked = true;
  els.board.classList.add('is-locked');
  clearTimeout(state.lockTimerId);
  state.lockTimerId = setTimeout(() => {
    state.locked = false;
    els.board.classList.remove('is-locked');
  }, WRONG_LOCK_MS);
}

/* -------------------------------------------------- Bắt đầu / thắng / thua */

function startGame() {
  ensureAudio();
  state.started = true;
  state.finished = false;
  els.introModal.hidden = true;
  els.winModal.hidden = true;
  els.timeoutModal.hidden = true;
  els.board.classList.remove('is-idle');
  startTimer();
}

function resetGame() {
  stopTimer();
  clearTimeout(state.lockTimerId);
  state.started = false;
  state.finished = false;
  state.locked = false;
  state.found.clear();
  state.penaltyMs = 0;
  ringsByIndex.length = 0;
  els.stages.forEach(stage => { overlayOf(stage).innerHTML = ''; });
  els.board.classList.remove('is-locked');
  els.board.classList.add('is-idle');
  els.timer.classList.remove('warn');
  els.timer.textContent = formatTime(COUNTDOWN_SECONDS > 0 ? COUNTDOWN_SECONDS : 0);
  buildSlots();
  updateCounter();
  if (DEBUG_MODE) debugRebindOverlay();
}

function win() {
  state.finished = true;
  const finalMs = elapsedMs();
  stopTimer();
  sfx.win();
  vibrate([60, 50, 60, 50, 120]);

  els.winCode.innerHTML = '';
  SECRET_CODE.split('').forEach(ch => {
    const span = document.createElement('span');
    span.textContent = ch;
    els.winCode.appendChild(span);
  });
  els.winTime.textContent = formatTime(Math.floor(finalMs / 1000));

  // Chờ một nhịp để người chơi kịp thấy vòng sáng cuối cùng
  setTimeout(() => { els.winModal.hidden = false; }, 800);
}

function timeUp() {
  if (state.finished) return;
  state.finished = true;
  stopTimer();
  sfx.lose();
  vibrate([200, 80, 200]);
  els.timeoutModal.hidden = false;
}

/* ------------------------------------------------------------------ Debug */

const debugPoints = [];
let debugListEl = null;

function debugRebindOverlay() {
  debugPoints.length = 0;
  if (debugListEl) debugListEl.textContent = '(chưa có điểm nào — hãy chạm vào ảnh)';
}

function setupDebug() {
  document.body.classList.add('debug-on');
  const panel = document.createElement('div');
  panel.className = 'debug-panel';
  panel.innerHTML = `
    <div class="dbg-bar">
      <strong>🛠 DEBUG MODE</strong>
      <button type="button" id="dbg-copy">Copy các dòng</button>
      <button type="button" id="dbg-clear">Xóa</button>
      <span>Chạm vào tâm điểm khác biệt → dán vào mảng DIFFERENCES</span>
    </div>
    <pre id="dbg-list"></pre>`;
  document.body.appendChild(panel);
  debugListEl = $('#dbg-list', panel);
  debugRebindOverlay();

  $('#dbg-clear', panel).addEventListener('click', debugRebindOverlay);
  $('#dbg-copy', panel).addEventListener('click', async (ev) => {
    const ok = await copyText(debugLines());
    ev.target.textContent = ok ? 'Đã copy ✓' : 'Copy thất bại';
    setTimeout(() => { ev.target.textContent = 'Copy các dòng'; }, 1500);
  });
}

function debugLines() {
  return debugPoints
    .map(p => `  { xPercent: ${p.xPercent}, yPercent: ${p.yPercent}, radiusPercent: 6, char: '?' },`)
    .join('\n');
}

function debugLog(stage, x, y) {
  const point = { xPercent: Math.round(x * 10) / 10, yPercent: Math.round(y * 10) / 10 };
  console.log('[DEBUG] tọa độ:', point,
    `→ { xPercent: ${point.xPercent}, yPercent: ${point.yPercent}, radiusPercent: 6, char: '?' },`);

  debugPoints.push(point);
  if (debugListEl) debugListEl.textContent = debugLines();

  // Chấm + tooltip tại điểm chạm
  const overlay = overlayOf(stage);
  const dot = document.createElement('div');
  dot.className = 'debug-dot';
  dot.style.left = x + '%';
  dot.style.top = y + '%';
  const tip = document.createElement('div');
  tip.className = 'debug-tip';
  tip.textContent = `x: ${point.xPercent}%  y: ${point.yPercent}%`;
  tip.style.left = x + '%';
  tip.style.top = y + '%';
  overlay.append(dot, tip);
  setTimeout(() => { dot.remove(); tip.remove(); }, 3000);
}

/* --------------------------------------------------------------- Khởi tạo */

function init() {
  // Gán ảnh
  els.imgs[0].src = IMAGE_ORIGINAL;
  els.imgs[1].src = IMAGE_DIFF;
  els.imgs.forEach(img => {
    img.addEventListener('error', () => {
      img.classList.add('img-error');
      console.error('[Phù Ấn] Không tải được ảnh:', img.getAttribute('src'));
    });
  });

  els.formLink.href = FORM_URL;

  // Sự kiện chạm trên cả 2 ảnh
  els.stages.forEach(stage => {
    stage.addEventListener('click', e => onStageClick(e, stage));
  });

  els.startBtn.addEventListener('click', startGame);
  els.replayBtn.addEventListener('click', () => { resetGame(); startGame(); });
  els.retryBtn.addEventListener('click', () => { resetGame(); startGame(); });

  els.copyBtn.addEventListener('click', async () => {
    const ok = await copyText(SECRET_CODE);
    els.copyBtn.textContent = ok ? 'Đã sao chép ✓' : 'Hãy tự chép mã ở trên';
    setTimeout(() => { els.copyBtn.textContent = 'Copy Mật Mã'; }, 2000);
  });

  els.soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    els.soundBtn.textContent = soundOn ? '🔊' : '🔇';
    els.soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) ensureAudio();
  });

  if (DEBUG_MODE) setupDebug();

  resetGame();

  if (DEBUG_MODE) {
    startGame();   // Debug: bỏ qua màn mở đầu để BTC chạm lấy tọa độ ngay
  } else {
    els.startBtn.focus();
  }
}

init();
