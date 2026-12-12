// © 2026 김용현
// 언어 목록. name 은 그 언어로 쓴 이름, ko 는 한국어 이름, family 는 드롭다운에서 묶는 어족
// 한국어(family: null)는 묶음 없이 맨 위에 둔다.
// 새 언어는 여기에 한 줄 더하고 locales/<code>.json 을 만들면 된다. 어족이 없으면 FAMILIES 에도 더한다.
export const FAMILIES = [
  { id: 'sino-tibetan', ko: '중국티베트어족' },
  { id: 'japonic', ko: '일본어족' },
  { id: 'indo-european', ko: '인도유럽어족' },
  { id: 'austroasiatic', ko: '오스트로아시아어족' },
  { id: 'mongolic', ko: '몽골어족' },
];

export const LANGUAGES = [
  { code: 'ko', name: '한국어', ko: '한국어', family: null },
  { code: 'zh-CN', name: '简体中文', ko: '중국어 간체', family: 'sino-tibetan' },
  { code: 'zh-TW', name: '繁體中文', ko: '중국어 번체', family: 'sino-tibetan' },
  { code: 'ja', name: '日本語', ko: '일본어', family: 'japonic' },
  { code: 'en', name: 'English', ko: '영어', family: 'indo-european' },
  { code: 'ru', name: 'Русский', ko: '러시아어', family: 'indo-european' },
  { code: 'vi', name: 'Tiếng Việt', ko: '베트남어', family: 'austroasiatic' },
  { code: 'mn', name: 'Монгол', ko: '몽골어', family: 'mongolic' },
];

export const LANG_CODES = LANGUAGES.map(l => l.code);
