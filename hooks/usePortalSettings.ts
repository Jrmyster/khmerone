'use client';
import { useEffect, useState } from 'react';
import { rainbowAccents, themePresets, type AccentId, type ThemeId } from '@/data/themes';
import type { Locale } from '@/types/app';
export function usePortalSettings() {
  const [locale, setLocale] = useState<Locale>('en');
  const [theme, setTheme] = useState<ThemeId>('gateway');
  const [accent, setAccent] = useState<AccentId>('default');
  const [lowData, setLowData] = useState(false);
  const [size,setSize]=useState('standard'),[reduce,setReduce]=useState(false),[contrast,setContrast]=useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
    try {
      const l = localStorage.getItem('khmerone-locale') || localStorage.getItem('khmerone-learning-language'); if (l === 'en' || l === 'km') setLocale(l);
      const t = localStorage.getItem('khmerone-theme-v3') || localStorage.getItem('khmerone-theme-v2'); if (themePresets.some(x => x.id === t)) setTheme(t as ThemeId);
      const a = localStorage.getItem('khmerone-accent-v2'); if (rainbowAccents.some(x => x.id === a)) setAccent(a as AccentId);
      const size=localStorage.getItem('khmerone-size'); if(size==='large'||size==='xl')setSize(size);
      setReduce(localStorage.getItem('khmerone-motion')==='reduce');
      setContrast(localStorage.getItem('khmerone-contrast')==='true');
      setLowData(localStorage.getItem('khmerone-low-data') === 'true');
    } catch { /* Settings remain usable without storage. */ }
    setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready) return;
    Object.assign(document.documentElement.dataset,{size,motion:reduce?'reduce':'auto',contrast:String(contrast),gatewayReady:'true'});
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.accent = accent;
    document.documentElement.dataset.lowData = String(lowData);
    window.dispatchEvent(new Event('khmerone-preferences'));
    try {
      localStorage.setItem('khmerone-size',size);localStorage.setItem('khmerone-contrast',String(contrast));localStorage.setItem('khmerone-motion',reduce?'reduce':'auto');
      localStorage.setItem('khmerone-locale', locale); localStorage.setItem('khmerone-theme-v3', theme);
      localStorage.setItem('khmerone-accent-v2', accent); localStorage.setItem('khmerone-low-data', String(lowData));
    } catch { /* No personal data is required to browse. */ }
  }, [ready, locale, theme, accent, lowData,size,reduce,contrast]);
  return { size,setSize,reduce,setReduce,contrast,setContrast,locale, setLocale, theme, setTheme, accent, setAccent, lowData, setLowData, ready };
}
