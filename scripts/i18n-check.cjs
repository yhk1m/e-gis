// 번역 검사: src 에서 t('...') 문구를 모아 언어 표와 비교한다.
//   node scripts/i18n-check.cjs --lang en            빠진 문구, 안 쓰는 문구 수
//   node scripts/i18n-check.cjs --lang en --list     빠진 문구 목록
//   node scripts/i18n-check.cjs --lang en --write-missing   빠진 문구를 빈 값으로 표에 더함
//   node scripts/i18n-check.cjs --unwrapped [dir]    t() 로 감싸지 않은 한글 문자열 (파일:줄)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const LOCALES = path.join(SRC, 'i18n', 'locales');
// 개인정보 처리방침은 한국 법에 따른 글이라 한국어로 둔다
const SKIP_FILES = new Set(['privacy-page.js', 'PrivacyPolicyPanel.js']);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) { if (name !== 'i18n') walk(p, out); }
    else if (name.endsWith('.js') && !name.endsWith('.test.js') && !SKIP_FILES.has(name)) out.push(p);
  }
  return out;
}

function unescape(s, q) {
  return s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (m, c) => {
    if (c[0] === 'u' && c.length > 1) return String.fromCodePoint(parseInt(c.replace(/[u{}]/g, ''), 16));
    if (c[0] === 'x' && c.length === 3) return String.fromCharCode(parseInt(c.slice(1), 16));
    return { n: '\n', t: '\t', r: '\r', '0': '\0' }[c] ?? c;
  });
}

// t('..'), tr('..'), t("..") , t(`..`) (빈칸 ${} 없는 것)
const CALL_RE = /(?<![\w$.])(?:t|tr)\(\s*(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\$]|\\.|\$(?!\{))*)`)/g;

function collectKeys(files = walk(SRC)) {
  const keys = new Map(); // key -> [file:line]
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    let m;
    CALL_RE.lastIndex = 0;
    while ((m = CALL_RE.exec(src))) {
      const raw = m[1] ?? m[2] ?? m[3];
      const k = unescape(raw);
      if (!/[가-힣]/.test(k)) continue;
      const line = src.slice(0, m.index).split('\n').length;
      if (!keys.has(k)) keys.set(k, []);
      keys.get(k).push(`${path.relative(ROOT, f).replace(/\\/g, '/')}:${line}`);
    }
  }
  return keys;
}

function loadLocale(lang) {
  const p = path.join(LOCALES, `${lang}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
}

function sortObj(o) {
  return Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
}

// 주석과 console 을 지운 뒤 남은 한글 문자열 리터럴 중 t( 바로 안이 아닌 것
function findUnwrapped(files) {
  const out = [];
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
    let inBlock = false;
    lines.forEach((line, i) => {
      let s = line;
      if (inBlock) { const e = s.indexOf('*/'); if (e < 0) return; s = s.slice(e + 2); inBlock = false; }
      s = s.replace(/\/\*.*?\*\//g, '').replace(/<!--.*?-->/g, '');
      // 'image/*' 같은 문자열 속 /* 는 주석이 아니다: 줄 처음이나 공백, 괄호 뒤의 /* 만 주석으로 본다
      const bm = s.match(/(^|[\s;{}()])\/\*/);
      if (bm) { s = s.slice(0, bm.index + bm[1].length); inBlock = true; }
      s = s.replace(/(^|[^:'"`\\])\/\/.*$/, '$1');
      if (/console\.(log|warn|error|info|debug)\(/.test(s)) return;
      if (!/[가-힣]/.test(s)) return;
      // t(...) 안의 문자열 지우기
      const rest = s.replace(CALL_RE, 't(');
      if (/[가-힣]/.test(rest)) out.push(`${path.relative(ROOT, f).replace(/\\/g, '/')}:${i + 1}: ${line.trim().slice(0, 140)}`);
    });
  }
  return out;
}

module.exports = { collectKeys, loadLocale, findUnwrapped, walk };

if (require.main === module) {
  const args = process.argv.slice(2);
  const opt = (n) => args.includes(n);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };

  if (opt('--unwrapped')) {
    const dir = val('--unwrapped');
    const base = dir && !dir.startsWith('--') ? path.resolve(ROOT, dir) : SRC;
    const files = fs.statSync(base).isDirectory() ? walk(base) : [base];
    const list = findUnwrapped(files);
    list.forEach(l => console.log(l));
    console.log(`\n감싸지 않은 한글 줄: ${list.length}`);
    process.exit(0);
  }

  const lang = val('--lang') || 'en';
  const keys = collectKeys();
  const dict = loadLocale(lang);
  const missing = [...keys.keys()].filter(k => !dict[k]);
  const unused = Object.keys(dict).filter(k => !keys.has(k));
  if (opt('--list')) missing.forEach(k => console.log(JSON.stringify(k)));
  if (opt('--write-missing')) {
    for (const k of missing) if (!(k in dict)) dict[k] = '';
    fs.writeFileSync(path.join(LOCALES, `${lang}.json`), JSON.stringify(sortObj(dict), null, 2) + '\n');
  }
  console.log(`[${lang}] 문구 ${keys.size}개, 빠진 번역 ${missing.length}개, 안 쓰는 번역 ${unused.length}개`);
}
