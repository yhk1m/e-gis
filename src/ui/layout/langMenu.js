// © 2026 김용현
// 언어 목록 드롭다운: 한국어를 맨 위에 두고, 나머지는 어족별로 묶는다.
// 항목을 누르거나 Enter 를 누르면 그 언어로 바꾼다.
import { escapeHtml } from '../../utils/escapeHtml.js';
import { t } from '../../i18n/index.js';

const CHECK = '<svg class="lang-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

// 한국어 이름을 화면 언어로 (번역 검사가 문자열을 모을 수 있게 여기에 적어 둔다)
const KO_NAMES = {
  '중국티베트어족': () => t('중국티베트어족'), '일본어족': () => t('일본어족'), '인도유럽어족': () => t('인도유럽어족'),
  '오스트로아시아어족': () => t('오스트로아시아어족'), '몽골어족': () => t('몽골어족'),
  '한국어': () => t('한국어'), '영어': () => t('영어'), '일본어': () => t('일본어'),
  '중국어 간체': () => t('중국어 간체'), '중국어 번체': () => t('중국어 번체'),
  '러시아어': () => t('러시아어'), '베트남어': () => t('베트남어'), '몽골어': () => t('몽골어'),
};
const local = (ko) => (KO_NAMES[ko] ? KO_NAMES[ko]() : ko);

export function createLangList({ languages, families, current, onCommit, idPrefix = 'lang' }) {
  const root = document.createElement('div');
  root.className = 'lang-list';
  root.setAttribute('role', 'listbox');
  root.setAttribute('aria-label', 'Language');

  const option = (l) => {
    const on = l.code === current;
    const sub = local(l.ko);
    return `<div class="lang-option${on ? ' on' : ''}" role="option" tabindex="-1" data-code="${escapeHtml(l.code)}" aria-selected="${on}" lang="${escapeHtml(l.code)}">
      <span class="lang-option-name">${escapeHtml(l.name)}</span>
      ${sub !== l.name ? `<span class="lang-option-sub">${escapeHtml(sub)}</span>` : ''}
      ${on ? CHECK : ''}
    </div>`;
  };

  const top = languages.filter(l => !l.family);
  const groups = families
    .map(f => ({ f, items: languages.filter(l => l.family === f.id) }))
    .filter(g => g.items.length);

  root.innerHTML = `
    ${top.length ? `<div class="lang-group lang-group-top" role="group" aria-label="${escapeHtml(top.map(l => l.name).join(', '))}">${top.map(option).join('')}</div>` : ''}
    ${groups.map(({ f, items }) => `
      <div class="lang-group" role="group" aria-labelledby="${idPrefix}-g-${f.id}">
        <div class="lang-group-name" id="${idPrefix}-g-${f.id}">${escapeHtml(local(f.ko))}</div>
        ${items.map(option).join('')}
      </div>`).join('')}`;

  const options = [...root.querySelectorAll('.lang-option')];
  const choose = (el) => { const code = el.dataset.code; if (code !== current) onCommit(code); };
  options.forEach(o => o.addEventListener('click', () => choose(o)));
  root.addEventListener('keydown', (e) => {
    const i = options.indexOf(document.activeElement);
    let next = null;
    if (e.key === 'ArrowDown') next = options[Math.min(options.length - 1, i + 1)];
    else if (e.key === 'ArrowUp') next = options[Math.max(0, i - 1)];
    else if (e.key === 'Home') next = options[0];
    else if (e.key === 'End') next = options[options.length - 1];
    else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); choose(options[i]); return; }
    else return;
    e.preventDefault();
    next?.focus();
  });

  // 열 때 고른 언어에 초점
  root.focusCurrent = () => (options.find(o => o.classList.contains('on')) || options[0])?.focus();
  return root;
}
