// © 2026 김용현
// 언어 단계 슬라이더: 끄는 동안 윗줄만 바뀌고, 손을 떼거나 Enter 를 누르면 바꾼다
import { escapeHtml } from '../../utils/escapeHtml.js';

export function createLangSlider({ languages, current, onCommit }) {
  const n = languages.length;
  const start = Math.max(0, languages.findIndex(l => l.code === current));
  let idx = start;
  let done = false;
  const frac = (i) => (n === 1 ? 0.5 : i / (n - 1));

  const root = document.createElement('div');
  root.className = 'lang-slider';
  root.innerHTML = `
    <div class="lang-label" aria-hidden="true"></div>
    <div class="lang-frame">
      <div class="lang-track" role="slider" tabindex="0" aria-label="Language" aria-valuemin="0" aria-valuemax="${n - 1}">
        <div class="lang-fill"></div>
        ${languages.map((l, i) => `<button type="button" class="lang-dot" data-i="${i}" tabindex="-1" style="--t:${frac(i)}" aria-label="${escapeHtml(l.name)}"></button>`).join('')}
        <div class="lang-knob"></div>
      </div>
    </div>`;
  const label = root.querySelector('.lang-label');
  const track = root.querySelector('.lang-track');
  const dots = [...root.querySelectorAll('.lang-dot')];

  function show(i) {
    idx = Math.min(n - 1, Math.max(0, i));
    const l = languages[idx];
    label.innerHTML = l.code === 'ko'
      ? `<b>${escapeHtml(l.name)}</b>`
      : `<b>${escapeHtml(l.name)}</b> <span>${escapeHtml(l.ko)}</span>`;
    track.setAttribute('aria-valuenow', String(idx));
    track.setAttribute('aria-valuetext', l.name);
    track.style.setProperty('--lang-t', String(frac(idx)));
    dots.forEach((d, j) => d.classList.toggle('on', j <= idx));
  }
  function commit() {
    if (done || idx === start) return;
    done = true;
    onCommit(languages[idx].code);
  }

  function idxAt(clientX) {
    const r = track.getBoundingClientRect();
    if (!r.width) return idx;
    const pad = r.height / 2; // 양 끝 칸 중심은 손잡이 반지름만큼 안쪽
    const x = (clientX - r.left - pad) / Math.max(1, r.width - pad * 2);
    return Math.round(Math.min(1, Math.max(0, x)) * (n - 1));
  }

  let dragging = false;
  track.addEventListener('pointerdown', (e) => {
    dragging = true;
    try { track.setPointerCapture(e.pointerId); } catch { /* jsdom */ }
    show(idxAt(e.clientX));
    e.preventDefault();
  });
  track.addEventListener('pointermove', (e) => { if (dragging) show(idxAt(e.clientX)); });
  track.addEventListener('pointerup', () => { if (!dragging) return; dragging = false; commit(); });
  track.addEventListener('pointercancel', () => { dragging = false; show(start); });
  // 점 click 은 키보드 없이 누를 때 대비 (pointerup 에서 이미 바꿨으면 done 이 막는다)
  dots.forEach(d => d.addEventListener('click', () => { show(Number(d.dataset.i)); commit(); }));
  track.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') show(idx + 1);
    else if (k === 'ArrowLeft' || k === 'ArrowDown') show(idx - 1);
    else if (k === 'Home') show(0);
    else if (k === 'End') show(n - 1);
    else if (k === 'Enter' || k === ' ') commit();
    else return;
    e.preventDefault();
  });

  show(idx);
  return root;
}
