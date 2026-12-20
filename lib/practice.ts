import type { Question } from '../data/phase3/types';
import { navigationPath } from './directory-navigation';

export const practiceHref = (id: string) => id.startsWith('atlas-') ? '/atlas/'+encodeURIComponent(id.slice(6))+'/#quiz' : '/practice/' + encodeURIComponent(id);
export const practiceRouteIds: Record<string,string> = {
  '/learning/dictionary':'learning-dictionary','/learning/speaking':'learning-speaking','/learning/quiz-maker':'learning-quiz-maker',
  '/learning/stories':'learning-stories','/learning/announcements':'learning-announcements','/learning/translation':'learning-translation',
  '/learning/live-quiz':'learning-live-quiz','/learning/exchange':'learning-exchange',
  '/teacher-audio':'teacher-audio','/computer-engineering':'computer-engineering','/engine-lab':'engine-lab','/teacher-toolkit':'teacher-toolkit',
  '/ministries':'ministries','/posts-and-telecommunications':'posts-and-telecommunications','/interior':'interior','/inspection':'inspection',
  '/international-services':'international-services','/community-safety':'community-safety','/public-services':'government-services','/social-support':'social-support',
  '/typing':'typing-garden','/learning-labs':'learning-labs','/virtual-microscope':'virtual-microscope','/brain-scan-explorer':'brain-scan-explorer',
  '/body-works':'body-works','/phet-math':'phet-math','/codap-lab':'codap-evidence-lab',
  '/vocabulary-review':'vocabulary-review','/science-measurement':'science-measurement','/classroom-tools':'classroom-tools',
  '/spreadsheet-practice':'spreadsheet-practice','/hygiene-learning':'hygiene-learning','/cambodia-geography':'cambodia-geography',
};
export function practiceId(path: string, hash = '') {
  const normalized = navigationPath(path);
  if (normalized === '/learning-labs' && hash === '#eye') return 'eye-optics';
  if (normalized.startsWith('/ministries/')) return 'ministries';
  return practiceRouteIds[normalized] || null;
}
export function questionOptions(question: Question, lessonId: string, index: number) {
  const order = [question.correct,...question.distractors].map((label,i)=>({label,correct:i===0}));
  const shift = (Array.from(lessonId).reduce((sum,c)=>sum+c.charCodeAt(0),0)+index) % order.length;
  return [...order.slice(shift),...order.slice(0,shift)];
}
export const progressKey = (id: string) => 'khmerone-practice-v1:' + id;
export function readProgress(raw: string | null, count: number): number | null {
  if (!raw) return null;
  try { const value = JSON.parse(raw); if (value.version===1 && Number.isInteger(value.best) && value.best>=0 && value.best<=count) return value.best; } catch { /* corrupted or unavailable */ }
  return null;
}
