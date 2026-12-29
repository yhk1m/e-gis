// © 2026 김용현
// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { shouldShowNotice, showNoticePopup, NOTICE } from './NoticePopup.js';

const at = (s) => Date.parse(`${s}+09:00`);
const popup = () => document.querySelector('.notice-overlay');

beforeEach(() => { document.body.innerHTML = ''; localStorage.clear(); });
afterEach(() => vi.useRealTimers());

describe('NoticePopup', () => {
  it('한국 시간 2027년 1월 31일 밤까지만 뜬다', () => {
    expect(shouldShowNotice(at('2027-01-31T23:59:59'))).toBe(true);
    expect(shouldShowNotice(at('2027-02-01T00:00:00'))).toBe(false);
    showNoticePopup(at('2027-02-01T00:00:00'));
    expect(popup()).toBeNull();
  });

  it('오늘 하루 보지 않기: 그날은 안 뜨고 다음 날 다시 뜬다', () => {
    vi.useFakeTimers();
    vi.setSystemTime(at('2027-01-05T08:00:00')); // UTC 로는 전날
    showNoticePopup();
    popup().querySelector('.notice-hide').click();
    expect(popup()).toBeNull();
    expect(shouldShowNotice(at('2027-01-05T23:59:00'))).toBe(false);
    expect(shouldShowNotice(at('2027-01-06T00:00:00'))).toBe(true);
  });

  it('닫기와 Esc 는 이번만 닫고, 링크는 카페를 새 탭으로 연다', () => {
    const now = at('2027-01-05T08:00:00');
    showNoticePopup(now);
    const link = popup().querySelector('.notice-link');
    expect([link.href, link.target]).toEqual([NOTICE.url, '_blank']);
    popup().querySelector('.notice-close').click();
    expect(popup()).toBeNull();
    showNoticePopup(now);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(popup()).toBeNull();
    expect(shouldShowNotice(now)).toBe(true);
  });
});
