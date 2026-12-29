// © 2026 김용현
/**
 * 기간이 정해진 공지 창. 사이트에 들어올 때 한 번 뜨고, 끝나는 때가 지나면 저절로 안 뜬다.
 * 새 공지를 띄울 때는 NOTICE 의 id, until, url 과 showNoticePopup 안의 문구를 바꾼다.
 */
import { t } from '../../i18n/index.js';

export const NOTICE = {
  id: 'cafe-share-2026',
  until: Date.parse('2027-02-01T00:00:00+09:00'), // 2027년 1월 31일까지 (한국 시간)
  url: 'https://cafe.naver.com/f-e/cafes/31658185/menus/2' // e-GIS 카페 사례 공유 게시판
};

const HIDE_KEY = 'egis_notice_hidden';

/** 한국 날짜 'YYYY-MM-DD' */
const kstDate = (now) => new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
const hideValue = (now) => `${NOTICE.id}:${kstDate(now)}`;

export function shouldShowNotice(now = Date.now()) {
  if (now >= NOTICE.until) return false;
  try { return localStorage.getItem(HIDE_KEY) !== hideValue(now); } catch { return true; }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/** 보여 줄 때가 아니거나 이미 떠 있으면 아무 일도 하지 않는다. */
export function showNoticePopup(now = Date.now()) {
  if (!shouldShowNotice(now) || document.querySelector('.notice-overlay')) return;

  const overlay = el('div', 'modal-overlay active notice-overlay');
  const box = el('div', 'modal notice-popup');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'notice-title');

  const header = el('div', 'modal-header');
  const title = el('h3', '', t('한 해 동안 e-GIS를 사용하신 선생님께'));
  title.id = 'notice-title';
  header.appendChild(title);

  const body = el('div', 'modal-body');
  body.append(
    el('p', '', t('e-GIS로 하신 수행평가나 수업 활동을 e-GIS 카페에 올려 주세요. 서로의 수업을 나누면 다음 수업을 준비할 때 큰 도움이 됩니다.')),
    el('p', '', t('활동지나 결과물 사진 한 장, 짧은 소감도 좋습니다. 학생의 이름과 얼굴은 가리고 올려 주세요.'))
  );

  const footer = el('div', 'modal-footer');
  const hideBtn = el('button', 'btn btn-secondary notice-hide', t('오늘 하루 보지 않기'));
  const closeBtn = el('button', 'btn btn-secondary notice-close', t('닫기'));
  hideBtn.type = closeBtn.type = 'button';
  const link = el('a', 'btn btn-primary notice-link', t('e-GIS 카페로 가기'));
  link.href = NOTICE.url;
  link.target = '_blank';
  link.rel = 'noopener';
  footer.append(hideBtn, closeBtn, link);

  box.append(header, body, footer);
  overlay.appendChild(box);

  function close() {
    document.removeEventListener('keydown', onKey, true);
    overlay.remove();
  }
  // 위에 다른 알림 창이 떠 있으면 Esc 는 그 창의 것이다
  function onKey(e) {
    if (e.key !== 'Escape' || document.querySelector('.egis-dialog-overlay')) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  }

  closeBtn.addEventListener('click', close);
  link.addEventListener('click', close);
  hideBtn.addEventListener('click', () => {
    try { localStorage.setItem(HIDE_KEY, hideValue(Date.now())); } catch { /* 저장 못 하면 이번만 닫는다 */ }
    close();
  });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey, true);

  document.body.appendChild(overlay);
  closeBtn.focus();
}
