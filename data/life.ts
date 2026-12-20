import rows from './life.json';
import { AppCategory, type AppEntry } from '../types/app';
export const lifeApps: AppEntry[] = rows.map((r) => ({
  id: 'life-' + r.id,
  category: r.category as AppCategory,
  title: r.title,
  guideProvider: r.provider || undefined,
  categoryLabel: r.provider
    ? { en: 'Provider guide', km: 'មគ្គុទ្ទេសក៍សេវា' }
    : { en: 'Daily life', km: 'ជីវិតប្រចាំថ្ងៃ' },
  tagline: r.summary,
  description: r.summary,
  audience: { en: 'Families, learners and workers', km: 'គ្រួសារ អ្នកសិក្សា និងអ្នកធ្វើការ' },
  grades: [
    'lower-secondary',
    'high-school',
    'vocational-adult',
    ...(['class', 'reading', 'family', 'plp', 'books', 'math', 'dictionary'].includes(r.id)
      ? ['primary' as const]
      : []),
  ],
  features: [r.summary],
  tags: [r.tags, r.provider, r.id],
  icon: r.category === 'finance' ? 'finance' : r.category === 'languages' ? 'language' : 'school',
  hasBilingualToggle: true,
  offlineReady: false,
  url: '/everyday/' + r.id,
}));
