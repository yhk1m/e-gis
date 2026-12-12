// © 2026 김용현
import { describe, it, expect, beforeEach } from 'vitest';
import { t, setDict, pickLang } from './index.js';

describe('t', () => {
  beforeEach(() => setDict(null));
  it('표가 없으면 원문', () => { expect(t('파일 열기')).toBe('파일 열기'); });
  it('표에 있으면 번역', () => { setDict({ '파일 열기': 'Open file' }); expect(t('파일 열기')).toBe('Open file'); });
  it('표에 없는 문구는 원문', () => { setDict({}); expect(t('저장')).toBe('저장'); });
  it('빈칸 채우기 (원문)', () => { expect(t('{n}개 불러옴', { n: 3 })).toBe('3개 불러옴'); });
  it('빈칸 채우기 (번역)', () => { setDict({ '{n}개 불러옴': '{n} loaded' }); expect(t('{n}개 불러옴', { n: 3 })).toBe('3 loaded'); });
  it('없는 빈칸은 그대로', () => { expect(t('{a}와 {b}', { a: 1 })).toBe('1와 {b}'); });
  it('빈 번역은 원문', () => { setDict({ '저장': '' }); expect(t('저장')).toBe('저장'); });
});

describe('pickLang', () => {
  it('저장된 값 우선', () => { expect(pickLang('en', ['ja'])).toBe('en'); });
  it('잘못 저장된 값은 무시', () => { expect(pickLang('xx', ['ja-JP'])).toBe('ja'); });
  it('브라우저 언어', () => { expect(pickLang(null, ['en-US'])).toBe('en'); });
  it('번체', () => {
    expect(pickLang(null, ['zh-TW'])).toBe('zh-TW');
    expect(pickLang(null, ['zh-HK'])).toBe('zh-TW');
    expect(pickLang(null, ['zh-Hant-TW'])).toBe('zh-TW');
  });
  it('간체', () => { expect(pickLang(null, ['zh'])).toBe('zh-CN'); expect(pickLang(null, ['zh-CN'])).toBe('zh-CN'); });
  it('베트남어, 러시아어, 몽골어', () => {
    expect(pickLang(null, ['vi-VN'])).toBe('vi');
    expect(pickLang(null, ['ru'])).toBe('ru');
    expect(pickLang(null, ['mn-MN'])).toBe('mn');
  });
  it('맞는 게 없으면 ko', () => { expect(pickLang(null, ['fr-FR'])).toBe('ko'); expect(pickLang(null, [])).toBe('ko'); });
  it('앞쪽 언어 우선', () => { expect(pickLang(null, ['fr', 'ko-KR', 'en'])).toBe('ko'); });
});
