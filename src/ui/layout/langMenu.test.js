// © 2026 김용현
// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { createLangList } from './langMenu.js';
import { LANGUAGES, FAMILIES } from '../../i18n/languages.js';

const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
const mk = (current = 'ko') => {
  const onCommit = vi.fn();
  const el = createLangList({ languages: LANGUAGES, families: FAMILIES, current, onCommit });
  document.body.replaceChildren(el);
  return { el, onCommit, opts: [...el.querySelectorAll('.lang-option')] };
};

describe('langMenu', () => {
  it('한국어가 맨 위, 묶음 이름 없이', () => {
    const { el, opts } = mk('en');
    expect(opts[0].dataset.code).toBe('ko');
    expect(el.querySelector('.lang-group-top .lang-group-name')).toBeNull();
  });
  it('언어가 있는 어족만 묶음으로', () => {
    const names = [...mk().el.querySelectorAll('.lang-group-name')].map(n => n.textContent);
    expect(names).toEqual(['중국티베트어족', '일본어족', '인도유럽어족', '오스트로아시아어족', '몽골어족']);
  });
  it('모든 언어가 한 번씩', () => { expect(mk().opts.map(o => o.dataset.code).sort()).toEqual([...LANGUAGES.map(l => l.code)].sort()); });
  it('지금 언어 표시', () => {
    const { opts } = mk('en');
    const on = opts.filter(o => o.getAttribute('aria-selected') === 'true');
    expect(on.map(o => o.dataset.code)).toEqual(['en']);
    expect(on[0].querySelector('.lang-check')).not.toBeNull();
  });
  it('누르면 바꾸기', () => { const { opts, onCommit } = mk(); opts.find(o => o.dataset.code === 'ja').click(); expect(onCommit).toHaveBeenCalledWith('ja'); });
  it('지금 언어를 누르면 아무 일 없음', () => { const { opts, onCommit } = mk(); opts[0].click(); expect(onCommit).not.toHaveBeenCalled(); });
  it('화살표와 Enter', () => {
    const { el, opts, onCommit } = mk();
    el.focusCurrent();
    expect(document.activeElement).toBe(opts[0]);
    key(el, 'ArrowDown');
    expect(document.activeElement).toBe(opts[1]);
    key(el, 'Enter');
    expect(onCommit).toHaveBeenCalledWith(opts[1].dataset.code);
  });
});
