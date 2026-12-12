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
    if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-TW' : 'zh-CN';
  }
  return 'ko';
}

function readSaved() {
  try { return localStorage.getItem(STORE_KEY); } catch { return null; }
}

const loaders = import.meta.glob('./locales/*.json', { import: 'default' });

// 앱 시작 전에 한 번 부른다 (src/boot.js)
export async function loadLocale() {
  const langs = typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : [];
  lang = pickLang(readSaved(), langs);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  if (lang === 'ko') { dict = null; return lang; }
  try {
    const load = loaders[`./locales/${lang}.json`];
    dict = load ? await load() : null;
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
