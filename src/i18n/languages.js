// © 2026 김용현
// 슬라이더 칸 순서. name 은 그 언어로 쓴 이름, ko 는 한국어 이름
export const LANGUAGES = [
  { code: 'ko', name: '한국어', ko: '한국어' },
  { code: 'en', name: 'English', ko: '영어' },
  { code: 'ja', name: '日本語', ko: '일본어' },
  { code: 'zh-CN', name: '简体中文', ko: '중국어 간체' },
  { code: 'zh-TW', name: '繁體中文', ko: '중국어 번체' },
];

export const LANG_CODES = LANGUAGES.map(l => l.code);
