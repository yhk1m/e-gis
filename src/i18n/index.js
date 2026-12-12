// © 2026 김용현
// 한국어 원문을 열쇠로 쓰는 번역 장치. 표에 없으면 원문을 보여 준다.
import { LANG_CODES } from './languages.js';

const STORE_KEY = 'egis-lang';
let dict = null;
let lang = 'ko';

export function setDict(d) { dict = d; }
export function getLang() { return lang; }

export function t(text, vars) {
  let out = (dict && dict[text]) || text;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return out;
}

export function pickLang(saved, browserLangs = []) {
  if (saved && LANG_CODES.includes(saved)) return saved;
  for (const raw of browserLangs) {
    const l = String(raw || '').toLowerCase();
    if (l.startsWith('ko')) return 'ko';
    if (l.startsWith('en')) return 'en';
    if (l.startsWith('ja')) return 'ja';
    if (l.startsWith('vi')) return 'vi';
    if (l.startsWith('ru')) return 'ru';
    if (l.startsWith('mn')) return 'mn';
    if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-TW' : 'zh-CN';
  }
  return 'ko';
}

function readSaved() {
  try { return localStorage.getItem(STORE_KEY); } catch { return null; }
}

// 앱 시작 전에 한 번 부른다 (src/boot.js). loadDict(code) 는 그 언어 표를 돌려주는 함수.
// import.meta.glob 은 boot.js 에 두어, 이 파일은 Node 스크립트에서도 그대로 불러올 수 있다.
export async function loadLocale(loadDict) {
  const langs = typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : [];
  lang = pickLang(readSaved(), langs);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  if (lang === 'ko' || !loadDict) { dict = null; return lang; }
  try {
    dict = (await loadDict(lang)) || null;
  } catch {
    dict = null;
  }
  return lang;
}

export function setLang(code) {
  if (!LANG_CODES.includes(code) || code === lang) return;
  try { localStorage.setItem(STORE_KEY, code); } catch { /* 저장 못 해도 이번만 바꾼다 */ }
  location.reload();
}

// 자료 목록(JSON)의 항목에 든 언어별 값: item.i18n.en.name 처럼 두고, 없으면 원래 값
export function pickLocalized(item, field) {
  if (!item) return '';
  return (item.i18n && item.i18n[lang] && item.i18n[lang][field]) || item[field] || '';
}
