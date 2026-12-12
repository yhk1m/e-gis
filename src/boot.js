// 언어 표를 먼저 불러온 뒤 앱을 연다. 모듈 맨 위에서 만든 문구도 번역되게 하려는 순서다.
import { loadLocale } from './i18n/index.js';

const locales = import.meta.glob('./i18n/locales/*.json', { import: 'default' });
const loadDict = (code) => locales[`./i18n/locales/${code}.json`]?.();

loadLocale(loadDict).finally(() => import('./main.js'));
