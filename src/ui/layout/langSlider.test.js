// © 2026 김용현
// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { createLangSlider } from './langSlider.js';
import { LANGUAGES } from '../../i18n/languages.js';

const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
const mk = (current = 'ko') => {
  const onCommit = vi.fn();
  const el = createLangSlider({ languages: LANGUAGES, current, onCommit });
  document.body.append(el);
  return { el, onCommit, track: el.querySelector('.lang-track') };
};

describe('langSlider', () => {
  it('지금 언어 표시', () => {
    const { el, track } = mk('en');
    expect(track.getAttribute('aria-valuenow')).toBe('1');
    expect(el.querySelector('.lang-label').textContent).toContain('English');
    expect(el.querySelector('.lang-label').textContent).toContain('영어');
  });
  it('한국어는 이름 하나만', () => { expect(mk('ko').el.querySelector('.lang-label').textContent.trim()).toBe('한국어'); });
  it('점 5개', () => { expect(mk().el.querySelectorAll('.lang-dot').length).toBe(5); });
  it('화살표는 미리 보기만', () => {
    const { el, track, onCommit } = mk();
    key(track, 'ArrowRight');
    expect(track.getAttribute('aria-valuenow')).toBe('1');
    expect(el.querySelector('.lang-label').textContent).toContain('English');
    expect(onCommit).not.toHaveBeenCalled();
  });
  it('Enter 로 바꾸기', () => { const { track, onCommit } = mk(); key(track, 'ArrowRight'); key(track, 'Enter'); expect(onCommit).toHaveBeenCalledWith('en'); });
  it('같은 칸 Enter 는 아무 일 없음', () => { const { track, onCommit } = mk(); key(track, 'Enter'); expect(onCommit).not.toHaveBeenCalled(); });
  it('점 누르기', () => { const { el, onCommit } = mk(); el.querySelectorAll('.lang-dot')[2].click(); expect(onCommit).toHaveBeenCalledWith('ja'); expect(onCommit).toHaveBeenCalledTimes(1); });
  it('끝에서 더 가지 않음', () => { const { track } = mk('zh-TW'); key(track, 'ArrowRight'); expect(track.getAttribute('aria-valuenow')).toBe('4'); });
  it('Home, End', () => { const { track } = mk('en'); key(track, 'End'); expect(track.getAttribute('aria-valuenow')).toBe('4'); key(track, 'Home'); expect(track.getAttribute('aria-valuenow')).toBe('0'); });
});
