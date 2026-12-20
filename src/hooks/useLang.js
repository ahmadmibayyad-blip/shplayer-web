import { Lang } from '../lang.jsx';

/** Returns the active language code and a translator that falls back to English. */
export function useLang() {
  const code = localStorage.getItem('lang') === 'ar' ? 'ar' : 'en';
  const dict = Lang[code];
  const t = (key) => dict[key] ?? Lang.en[key] ?? key;
  return { code, t, isRtl: code === 'ar' };
}
