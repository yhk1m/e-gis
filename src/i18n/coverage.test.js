// 화면 문구(t 로 감싼 한국어)가 모든 언어 표에 있어야 한다. 새 문구를 넣으면
// node scripts/i18n-check.cjs --lang <code> --write-missing 으로 빈 칸을 만들고 번역을 채운다.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import en from './locales/en.json';
import ja from './locales/ja.json';
import zhCN from './locales/zh-CN.json';
import zhTW from './locales/zh-TW.json';
import vi from './locales/vi.json';
import ru from './locales/ru.json';
import mn from './locales/mn.json';

const require = createRequire(import.meta.url);
const { collectKeys } = require('../../scripts/i18n-check.cjs');

const placeholders = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
const keys = [...collectKeys().keys()];

for (const [code, dict] of Object.entries({ en, ja, 'zh-CN': zhCN, 'zh-TW': zhTW, vi, ru, mn })) {
  describe(`${code} 번역`, () => {
    it('빠진 문구가 없다', () => {
      expect(keys.filter(k => !dict[k])).toEqual([]);
    });
    it('빈칸 이름이 원문과 같다', () => {
      expect(keys.filter(k => dict[k] && placeholders(k) !== placeholders(dict[k]))).toEqual([]);
    });
    it('가운데 점과 긴 대시를 쓰지 않는다', () => {
      expect(Object.entries(dict).filter(([, v]) => /[·—・]/.test(v)).map(([k]) => k)).toEqual([]);
    });
  });
}
