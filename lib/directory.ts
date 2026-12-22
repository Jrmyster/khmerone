import {courseLevels, featuredTeachers, phones, schoolTools, suggestions} from './classroom';
import type { AppEntry, GradeLevel } from '../types/app';
import { directoryCategories, directoryCategoryFor, type DirectorySelection } from './directory-categories';
import { matchesSearchFields } from './search';

export type Audience = 'student' | 'teacher' | 'family' | 'girls';
export type Connectivity = 'download' | 'partial' | 'online' | 'external';
export const connectionLabels = {
  download: { en: 'Download first', km: 'ទាញយកជាមុន' },
  partial: { en: 'Some features offline', km: 'មុខងារខ្លះប្រើក្រៅបណ្ដាញ' },
  online: { en: 'Internet required', km: 'ត្រូវការអ៊ីនធឺណិត' },
  external: { en: 'Internet to open · check provider', km: 'ប្រើអ៊ីនធឺណិតដើម្បីបើក · ពិនិត្យអ្នកផ្ដល់' },
};
const everyday = new Set(['document-scanner','pdf-tools','image-compressor','khmer-keyboard','qr-reader','khmer-calendar']);
const teaching = new Set(['classroom-tools', 'teacher-toolkit', 'teacher-audio', 'learning-quiz-maker', 'learning-announcements', 'learning-translation', 'learning-live-quiz', 'learning-exchange']);
const anatomy = new Set(['anatomykh', 'human-atlas', 'khmer-ear-anatomy', 'brain-scan-explorer', 'virtual-microscope', 'body-works', 'eye-optics']);
const packs = new Set(['learning-labs','eye-optics','virtual-microscope','brain-scan-explorer','body-works']);
const services = new Set(['ministries','posts-and-telecommunications','interior','inspection','international-services','community-safety','government-services','social-support']);
const simulations = new Set(['engine-lab', 'computer-engineering', 'world-game', 'khmer-lab-tech', 'learning-labs', 'phet-math', 'codap-evidence-lab', ...anatomy]);
export function directoryMeta(app: AppEntry) {
  const life=app.id.startsWith('life-');
  const portable=life&&!app.guideProvider&&!['life-listen','life-dictate'].includes(app.id);
  const atlas=app.id.startsWith('atlas-');
  const external = Boolean(app.url?.startsWith('https://'));
  const categories: DirectorySelection[] = [directoryCategoryFor(app)];
  if (['pdf-tools','document-scanner','image-compressor'].includes(app.id) && !categories.includes('teaching-classroom')) categories.push('teaching-classroom');
  if (['atlas-body','atlas-computer','atlas-village','atlas-tomorrow'].includes(app.id) && !categories.includes('science-math-computing')) categories.push('science-math-computing');
  if (['atlas-computer','atlas-solar'].includes(app.id)) categories.push('work-money-skills');
  if (['atlas-museum','atlas-words','atlas-geometry'].includes(app.id)) categories.push('teaching-classroom');
  if (anatomy.has(app.id)) categories.push('health-family');
  if (app.id === 'social-support') categories.push('health-family');
  if (app.id === 'learning-labs') categories.push('teaching-classroom', 'english-reading');
  if (app.id === 'khmer-vocation') categories.push('work-money-skills');
  if (app.id === 'srey-enterprise' || app.id === 'school-connect-cambodia') categories.push('science-math-computing');
  const audiences: Audience[] = teaching.has(app.id) || ['life-class','life-cpd'].includes(app.id) ? ['teacher'] : ['student'];
  if(schoolTools.has(app.id)&&!audiences.includes('teacher')) audiences.push('teacher');

  if (everyday.has(app.id) || services.has(app.id) || ['chhouk-baby', 'khmercancer', 'school-connect-cambodia', 'finlitkh', 'learning-stories','hygiene-learning','cambodia-geography','khmer-maps'].includes(app.id)) audiences.push('family');
  if (life) audiences.push('family');
  if(['life-phone','life-chat','life-forms','life-payment','life-online','life-storage','life-dictate','life-listen','life-map'].includes(app.id))categories.push('work-money-skills');
  if(['life-fuel','life-tuktuk','life-buyers','life-equipment','life-rent'].includes(app.id))categories.push('work-money-skills');
  if (['life-reading','life-books','life-parenting'].includes(app.id)) categories.push('health-family');
  if (['life-math','life-reading'].includes(app.id)) categories.push('teaching-classroom');
  if (['life-farm','life-harvest','life-land','life-scam','life-repair','life-sisters'].includes(app.id)) categories.push('work-money-skills');
  if (app.id==='life-sisters') audiences.push('girls');
  if (app.id === 'srey-enterprise') audiences.push('girls');
  const connection: Connectivity = (portable || atlas || app.id === 'teacher-toolkit' || packs.has(app.id)) ? 'download' : ['learning-dictionary', 'learning-stories', 'learning-quiz-maker', 'learning-translation', 'teacher-audio', 'learning-announcements'].includes(app.id) ? 'partial' : external ? 'external' : 'online';
  const languages = ['human-atlas', 'khmer-history-guide'].includes(app.id) ? ['en'] : ['en', 'km'];
  return { categories:[...new Set(categories)], audiences:[...new Set(audiences)], connection, languages, format: atlas || simulations.has(app.id) ? 'simulation' : 'activity', external,
    provider: external && app.url ? new URL(app.url).hostname : app.guideProvider || 'Khmer One',
    // A source review is not a live service check or endorsement.
    sourceReviewed: app.id === 'khmer-maps' ? '2026-12-21' : life || atlas || everyday.has(app.id) ? '2026-12-20' : ['vocabulary-review','science-measurement','classroom-tools','spreadsheet-practice','hygiene-learning','cambodia-geography'].includes(app.id) ? '2026-12-19' : packs.has(app.id) || services.has(app.id) || ['typing-garden','phet-math','codap-evidence-lab'].includes(app.id) ? '2026-12-19' : '2026-12-16', lastLiveChecked: null as string | null,
  };
}
export const initialFilters = { q: '', category: 'all' as DirectorySelection, audience: 'all', grade: 'all' as GradeLevel | 'all', language: 'all', connection: 'all', format: 'all', saved: false, shared: [] as string[] };
export type DirectoryFilters = typeof initialFilters;
const allowed = (v: string | null, options: readonly string[], fallback = 'all') => v && options.includes(v) ? v : fallback;
export function parseDirectoryState(search: string, ids: readonly string[]): DirectoryFilters {
  const p = new URLSearchParams(search);
  return { q: (p.get('q') || '').slice(0, 240),
    category: allowed(p.get('category'), directoryCategories.map(x => x.id)) as DirectorySelection,
    audience: allowed(p.get('audience'), ['student', 'teacher', 'family', 'girls']),
    grade: allowed(p.get('grade'), ['primary', 'lower-secondary', 'high-school', 'vocational-adult']) as DirectoryFilters['grade'],
    language: allowed(p.get('language'), ['en', 'km']), connection: allowed(p.get('connection'), Object.keys(connectionLabels)),
    format: allowed(p.get('format'), ['simulation','one-phone']), saved: p.get('saved') === '1',
    shared: [...new Set((p.get('tools') || '').split(',').filter(id => ids.includes(id)))].slice(0, 180),
  };
}
export function directoryQuery(f: DirectoryFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  for (const key of ['category', 'audience', 'grade', 'language', 'connection', 'format'] as const) if (f[key] !== 'all') p.set(key, f[key]);
  if (f.saved) p.set('saved', '1');
  if (f.shared.length) p.set('tools', f.shared.join(','));
  return p.size ? '?' + p.toString() : '';
}
const portableForClass=(id:string)=>phones.includes(id)||['life-market','life-count','life-scam','life-land','life-harvest','life-split','life-budget','life-trip','life-groceries','life-stock','life-receipt'].includes(id);
export function filterDirectory(apps: AppEntry[], f: DirectoryFilters, saved: string[]) {
  const ranked=suggestions(f.q);
  const list=apps.filter(app => {
    const m = directoryMeta(app);
    return (f.category === 'all' || m.categories.includes(f.category)) &&
      (f.audience === 'all' || m.audiences.includes(f.audience as Audience)) &&
      (f.grade === 'all' || courseLevels(app).includes(f.grade)) &&
      (f.language === 'all' || m.languages.includes(f.language)) &&
      (f.connection === 'all' || m.connection === f.connection) &&
      (f.format === 'all' || m.format === f.format || (f.format==='one-phone' && (schoolTools.has(app.id)||portableForClass(app.id)))) &&
      (!f.saved || saved.includes(app.id)) && (!f.shared.length || f.shared.includes(app.id)) &&
      (ranked.includes(app.id)||matchesSearchFields([...Object.values(app.title), ...Object.values(app.tagline), ...Object.values(app.description), ...(app.tags || []), app.category, ...m.categories, ...Object.values(app.audience)], f.q));
  });
  const order=ranked.length?ranked:f.saved?saved: f.category==='teaching-classroom'||f.audience==='teacher'?featuredTeachers:[];
  const weight=(a:AppEntry)=>order.includes(a.id)?order.indexOf(a.id):1000;
  return order.length?list.sort((a,b)=>weight(a)-weight(b)):list
}
export function parseSavedTools(raw: string | null, ids: readonly string[]): string[] {
  if (!raw) return [];
  const value = JSON.parse(raw);
  const list = Array.isArray(value) ? value : value?.version === 1 ? value.tools : null;
  if (!Array.isArray(list) || list.length > 180 || list.some(id => typeof id !== 'string')) throw new Error('Invalid saved tools');
  return [...new Set(list.filter(id => ids.includes(id)))];
}
export const collections = [
  { id: 'lesson', title: { en: 'Prepare a lesson', km: 'រៀបចំមេរៀន' }, summary: { en: 'Choose words → make audio → print a worksheet → check understanding.', km: 'ជ្រើសពាក្យ → បង្កើតសំឡេង → បោះពុម្ពសន្លឹកកិច្ចការ → ពិនិត្យការយល់ដឹង។' }, ids: ['learning-dictionary', 'teacher-audio', 'teacher-toolkit', 'learning-quiz-maker'] },
  { id: 'science', title: { en: 'Start learning science', km: 'ចាប់ផ្ដើមរៀនវិទ្យាសាស្ត្រ' }, summary: { en: 'Learn key words, explore a model, then explain what changed.', km: 'រៀនពាក្យសំខាន់ៗ ស្វែងយល់គំរូ រួចពន្យល់អ្វីដែលបានផ្លាស់ប្ដូរ។' }, ids: ['learning-dictionary', 'computer-engineering', 'engine-lab', 'anatomykh'] },
  { id: 'slow', title: { en: 'Use with a slow connection', km: 'ប្រើជាមួយអ៊ីនធឺណិតយឺត' }, summary: { en: 'Prepare text packs and printable materials while connected. Audio needs a separate download.', km: 'រៀបចំកញ្ចប់អត្ថបទ និងឯកសារបោះពុម្ពពេលមានអ៊ីនធឺណិត។ សំឡេងត្រូវទាញយកដាច់ដោយឡែក។' }, ids: ['teacher-toolkit', 'learning-dictionary', 'learning-stories'] },
  { id: 'girls', title: { en: 'Girls building their future', km: 'ក្មេងស្រីកសាងអនាគត' }, summary: { en: 'STEM, money skills and entrepreneurship for girls and young women.', km: 'ស្ទែម ហិរញ្ញវត្ថុ និងសហគ្រិនភាពសម្រាប់ក្មេងស្រី និងស្ត្រីវ័យក្មេង។' }, ids: ['srey-enterprise', 'computer-engineering', 'finlitkh'] },
];
