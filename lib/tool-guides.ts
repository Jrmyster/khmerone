import records from '../data/tool-guides.json';
import { apps } from '../data/apps';
import { navigationPath } from './directory-navigation';
import type { AppEntry } from '../types/app';

export const toolGuides = records as Record<string, {purpose: {en:string;km:string};action:{en:string;km:string}}>;
export const guideHref = (id:string) => '/guide?tool='+encodeURIComponent(id);
export function guideId(path:string, hash='') {
  const normalized = navigationPath(path);
  if (normalized === '/learning-labs' && hash === '#eye') return 'eye-optics';
  if (normalized.startsWith('/ministries/')) return 'ministries';
  return apps.find(a => a.url?.startsWith('/') && navigationPath(a.url)===normalized)?.id || null;
}
export function providerGuide(a:AppEntry) {
  return Boolean(a.guideProvider || a.url?.startsWith('https://'));
}
