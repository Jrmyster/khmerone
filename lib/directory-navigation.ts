export type DirectoryView = 'home' | 'categories' | 'tools' | 'content' | 'collections';
export function directoryView(path: string, search: string, hash: string): DirectoryView {
  const p = new URLSearchParams(search);
  const view = p.get('view');
  if (view === 'categories' || view === 'tools' || view === 'content' || view === 'collections') return view;
  if (path === '/search') return 'content';
  if (hash === '#collections') return 'collections';
  if (['#directory', '#apps', '#directory-results', '#educational-tools'].includes(hash) || ['q', 'category', 'audience', 'grade', 'language', 'connection', 'format', 'saved', 'tools'].some(k => p.has(k))) return 'tools';
  return 'home';
}
export function safeDirectoryHref(href: unknown): href is string {
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') || href.includes('\\')) return false;
  try { const u = new URL(href, 'https://directory.invalid'); return u.origin === 'https://directory.invalid' && (u.pathname === '/' || u.pathname === '/search'); } catch { return false; }
}
export function navigationPath(path: string) {
  return path.replace(/\/index\.html$/, '').replace(/\/$/, '').replace(/^(\/engine-lab|\/codap-lab)\.html$/, '$1') || '/';
}
export const returnKey = 'khmerone-directory-return-v1';
export type DirectoryReturn = { href: string; destination: string; scroll: number; focusId?: string };
export function rememberDirectoryReturn(destination: string, focusId?: string) {
  try {
    const target = new URL(destination, location.origin);
    const href = location.pathname + location.search + location.hash;
    if (target.origin !== location.origin || !safeDirectoryHref(href)) return;
    sessionStorage.setItem(returnKey, JSON.stringify({ href, destination: navigationPath(target.pathname), scroll: window.scrollY, focusId }));
  } catch { /* Browser back remains available. */ }
}
export function readDirectoryReturn(): DirectoryReturn | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(returnKey) || 'null');
    if (value && navigationPath(value.destination) === navigationPath(location.pathname) && safeDirectoryHref(value.href) && Number.isFinite(value.scroll) && value.scroll >= 0) return value;
  } catch { /* No stored context. */ }
  return null;
}
export function markDirectoryReturn() {
  try { sessionStorage.setItem(returnKey + ':pending', '1'); } catch { /* Native navigation still works. */ }
}
export function restoreDirectoryReturn() {
  try {
    if (sessionStorage.getItem(returnKey + ':pending') !== '1') return;
    sessionStorage.removeItem(returnKey + ':pending');
    const value = JSON.parse(sessionStorage.getItem(returnKey) || 'null');
    if (!value || !safeDirectoryHref(value.href) || value.href !== location.pathname + location.search + location.hash || !Number.isFinite(value.scroll)) return;
    const target = typeof value.focusId === 'string' ? document.getElementById(value.focusId) : null;
    target?.querySelector<HTMLElement>('a,button')?.focus({ preventScroll: true });
    window.scrollTo({ top: Math.max(0, value.scroll), behavior: 'instant' });
  } catch { /* Native navigation still works. */ }
}
