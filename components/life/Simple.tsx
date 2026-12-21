'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import { useState, useEffect } from 'react';
import { apps } from '../../data/apps';
import { Speak } from './Speech';
import { translator } from './shared';
import sections from '../../data/sections.json';
import type { Locale } from '../../types/app';
import './simple.css';

const tiles = [
  ['💵', 'Manage money', 'គ្រប់គ្រងប្រាក់', 'market budget money ' + sections[0][2], 'finlitkh'],
  ['🌾', 'Farm & grow', 'ធ្វើកសិកម្ម', 'farm harvest land costs rice ' + sections[1][2], 'farm'],
  [
    '🩺',
    'Health & family',
    'សុខភាព និងគ្រួសារ',
    'clinic family parenting nssf ' + sections[5][2],
    'health-family',
  ],
  ['🛵', 'Travel', 'ធ្វើដំណើរ', 'bus maps ' + sections[3][2], 'cambodia-geography'],
  ['🏠', 'Home & building', 'ផ្ទះ និងសំណង់', sections[2][2], 'desk'],
  ['💼', 'Find work', 'រកការងារ', 'cv skills jobs salary', 'khmer-vocation'],
  [
    '📚',
    'Learn & teach',
    'រៀន និងបង្រៀន',
    'reading math class books plp dictionary sisters cpd @teacher-toolkit @learning-speaking @learning-dictionary',
    'teaching-classroom',
  ],
  [
    '📄',
    'Documents',
    'ឯកសារ',
    'repair cv @document-scanner @pdf-tools @image-compressor @khmer-keyboard',
    'document-scanner',
  ],
  ['🛒', 'Run a shop', 'លក់ដូរ', 'market ' + sections[4][2], 'srey-enterprise'],
  ['🌦️', 'Weather & alerts', 'អាកាសធាតុ', 'weather alerts @community-safety', 'sky'],
  ['📱', 'Learn my phone', 'រៀនប្រើទូរស័ព្ទ', sections[6][2] + ' scam camcert @qr-reader', 'khmer-keyboard'],
  [
    '🏛️',
    'Public services',
    'សេវាសាធារណៈ',
    '@government-services @ministries @interior @social-support @international-services nssf',
    'cambodia-community-services',
  ],
];
const profiles = [
  ['Farmer', 'កសិករ', 'farm rice harvest costs seed weather'],
  ['Factory worker', 'កម្មកររោងចក្រ', 'salary goal budget nssf cv jobs'],
  ['Driver', 'អ្នកបើកបរ', 'tuktuk fuel service signs maps weather'],
  ['Teacher', 'គ្រូ', '@teacher-toolkit class math plp cpd @classroom-tools'],
  [
    'Student',
    'សិស្ស',
    'reading math @learning-dictionary @learning-speaking @vocabulary-review @learning-labs',
  ],
  ['Vendor', 'អាជីវករ', 'market shop stock receipt price groceries'],
  ['Parent', 'ឪពុកម្ដាយ', 'family parenting reading calendar meals clinic'],
  ['Older adult', 'មនុស្សចាស់', 'listen phone meds contact family chat'],
  ['Builder', 'ជាងសំណង់', 'materials land water power salary equipment'],
  ['Shop owner', 'ម្ចាស់ហាង', 'shop stock orders menu poster receipt'],
];
const ids = (s: string) => s.split(' ').map((k) => (k.startsWith('@') ? k.slice(1) : 'life-' + k));
const find = (key: string) => apps.find((x) => x.id === key);
const boxKey = 'ko-toolbox-v1',
  modeKey = 'ko-simple-v1';
import { sharedPhone, saveKey } from '@/lib/class-session';
import { parseSavedTools } from '@/lib/directory';
export { sharedPhone };
const savedList = () =>
  parseSavedTools(
    localStorage.getItem(saveKey),
    apps.map((a) => a.id),
  );
export function useMode() {
  const [simple, set] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        set(
          location.hash === '#simple' ||
            (location.pathname === '/' &&
              !location.search &&
              !location.hash &&
              localStorage.getItem(modeKey) === '1') ||
            (location.pathname === '/settings' && localStorage.getItem(modeKey) === '1'),
        );
      } catch {
        set(location.hash === '#simple');
      }
    };
    const frame = requestAnimationFrame(read);
    window.addEventListener('pageshow', read);
    window.addEventListener('hashchange', read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pageshow', read);
      window.removeEventListener('hashchange', read);
    };
  }, []);
  return {
    simple,
    choose: (on: boolean) => {
      set(on);
      try {
        localStorage.setItem(modeKey, on ? '1' : '0');
      } catch {}
      if (!on && location.hash === '#simple') history.replaceState(null, '', '/');
      window.scrollTo(0, 0);
    },
  };
}
type Install = Event & { prompt: () => Promise<void> };
export function Simple({
  locale,
  language,
  advanced,
  low,
}: {
  locale: Locale;
  language: (l: Locale) => void;
  advanced: () => void;
  low: boolean;
}) {
  const t = translator(locale),
    [section, open] = useState(-1),
    [box, show] = useState<string[]>([]),
    [roles, select] = useState<number[]>([]),
    [saved, merge] = useState<string[]>([]),
    [shared, lock] = useState(false),
    [notice, warn] = useState(''),
    [query, search] = useState(''),
    [install, promptInstall] = useState<Install>();
  const failed = t('Preferences not saved.', 'មិនបានរក្សាការកំណត់។');
  useEffect(() => {
    const load = () => {
      lock(sharedPhone());
      merge([]);
      if (sharedPhone()) {
        show([]);
        select([]);
        return;
      }
      try {
        merge(savedList());
        const data = JSON.parse(localStorage.getItem(boxKey) || '{}');
        show((data.tools || []).filter((k: string) => find(k)).slice(0, 12));
        select((data.roles || []).filter((i: number) => profiles[i]));
      } catch {
        show([]);
        select([]);
      }
    };
    const frame = requestAnimationFrame(load);
    window.addEventListener('pageshow', load);
    const ready = (e: Event) => {
      e.preventDefault();
      promptInstall(e as Install);
    };
    window.addEventListener('beforeinstallprompt', ready);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('beforeinstallprompt', ready);
      window.removeEventListener('pageshow', load);
    };
  }, []);
  function save(tools: string[], selected = roles) {
    if (tools.length > 12) {
      warn(t('Remove one of your 12 shortcuts first.', 'ដកផ្លូវកាត់មួយក្នុងចំណោម ១២ សិន។'));
      return;
    }
    warn('');
    show(tools);
    select(selected);
    try {
      if (!sharedPhone()) {
        const next = [...new Set([...savedList(), ...box, ...tools])];
        merge(next);
        localStorage.setItem(saveKey, JSON.stringify({ version: 1, tools: next }));
        localStorage.setItem(boxKey, JSON.stringify({ tools, roles: selected }));
      }
    } catch {
      warn(failed);
    }
  }
  function move(i: number) {
    open(i);
    search('');
    warn('');
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById('simple-title')?.focus());
  }
  const pick = tiles[section];
  const suggest = [...new Set(roles.flatMap((i) => ids(profiles[i][2])))];
  const title = pick
    ? t(pick[1], pick[2])
    : section === -2
      ? t('My toolbox', 'ប្រអប់ឧបករណ៍ខ្ញុំ')
      : t('What do you need?', 'តើអ្នកត្រូវការអ្វី?');
  const list = pick
    ? ids(pick[3])
    : section === -2
      ? query
        ? apps
            .filter((a) =>
              [a.title.en, a.title.km, a.id].join(' ').toLowerCase().includes(query.toLowerCase()),
            )
            .map((a) => a.id)
        : [...new Set([...box, ...saved, ...suggest, ...apps.map((a) => a.id)])]
      : box;
  return (
    <main id="main" className="simple18" lang={locale}>
      <nav>
        <button onClick={() => move(-1)}>⌂ {t('Home', 'ដើម')}</button>
        <button onClick={() => language(locale === 'km' ? 'en' : 'km')}>{t('ខ្មែរ', 'English')}</button>
        <button onClick={advanced}>{t('Advanced', 'កម្រិតខ្ពស់')}</button>
      </nav>
      <header>
        {!low && <span aria-hidden />}
        <div>
          <small>KHMER ONE　/　{t('Simple', 'ងាយស្រួល')}</small>
          <h1 id="simple-title" tabIndex={-1}>
            {title}
          </h1>
          <Speak locale={locale} text={title} />
        </div>
      </header>
      <nav>
        {section !== -1 && <button onClick={() => move(-1)}>← {t('Back', 'ត្រឡប់')}</button>}
        <button onClick={() => move(-2)}>
          ★ {t('My toolbox', 'ប្រអប់ឧបករណ៍ខ្ញុំ')} {box.length}/12
        </button>
        <a href="/classroom">{t('Teach', 'បង្រៀន')}</a>
        <a href="/classroom?role=student">{t('Practise', 'ហាត់')}</a>
        <a href="/?saved=1#directory">{t('Saved links', 'តំណបានរក្សា')}</a>
        <a href="/settings">⚙ {t('Settings', 'ការកំណត់')}</a>
      </nav>
      {section === -2 && (
        <>
          <p>
            {t(
              'Pick profiles for suggestions. Tap a star to keep up to 12 tools on Home.',
              'ជ្រើសរើសតួនាទីដើម្បីមើលការណែនាំ។ ចុចផ្កាយដើម្បីទុកឧបករណ៍រហូតដល់ ១២ នៅទំព័រដើម។',
            )}
          </p>
          <nav>
            {profiles.map(([a, b], i) => (
              <button
                key={i}
                aria-pressed={roles.includes(i)}
                onClick={() => save(box, roles.includes(i) ? roles.filter((j) => i !== j) : [...roles, i])}
              >
                {t(a, b)}
              </button>
            ))}
          </nav>
          <label>
            {t('Search all tools', 'ស្វែងរកទាំងអស់')}
            <input type="search" value={query} onChange={(e) => search(e.target.value)} />
          </label>
          {suggest.length > 0 && !query && (
            <button onClick={() => save([...new Set([...box, ...suggest])].slice(0, 12))}>
              {t('Add suggested tools up to 12', 'បន្ថែមឧបករណ៍ណែនាំដល់ ១២')}
            </button>
          )}
          <button onClick={() => save([], [])}>
            {t('Clear shortcuts & profiles', 'លុបផ្លូវកាត់ និងតួនាទី')}
          </button>
        </>
      )}
      <div role="status">{notice}</div>
      <section>
        {list.map((k) => {
          const a = find(k);
          if (!a?.url) return null;
          return (
            <article key={k}>
              <a href={a.url}>
                {a.title[locale]} {a.url.startsWith('http') ? '↗' : '→'}
                <small>{a.tagline[locale]}</small>
              </a>
              <footer>
                <Speak locale={locale} text={a.title[locale] + '. ' + a.tagline[locale]} />
                <button
                  aria-label={t('Pin ', 'ដាក់ផ្កាយ ') + a.title[locale]}
                  aria-pressed={box.includes(k)}
                  onClick={() => save(box.includes(k) ? box.filter((s) => s !== k) : [...box, k])}
                >
                  {box.includes(k) ? '★' : '☆'}
                </button>
              </footer>
            </article>
          );
        })}
      </section>
      {section === -1 && (
        <section>
          {tiles.map(([icon, a, b, , img], i) => (
            <article key={a}>
              <button className="tile18" onClick={() => move(i)}>
                {low ? (
                  <b>{icon}</b>
                ) : (
                  <span
                    style={{ backgroundImage: 'url(/gateway/' + img + (img === 'farm' ? '.svg)' : '.webp)') }}
                  />
                )}
                {t(a, b)}
              </button>
              <Speak locale={locale} text={t(a, b)} />
            </article>
          ))}
        </section>
      )}
      <aside>
        <label>
          <input
            type="checkbox"
            checked={shared}
            onChange={(e) => {
              try {
                sessionStorage.setItem('ko-shared', e.target.checked ? '1' : '0');
                location.reload();
              } catch {
                warn(failed);
              }
            }}
          />{' '}
          {t('Shared phone · this tab', 'ទូរស័ព្ទប្រើរួម · ផ្ទាំងនេះ')}
        </label>
        <p>
          {t(
            'Hides this toolbox and disables daily record storage. Existing data, other apps, downloads and browser history remain.',
            'លាក់ប្រអប់នេះ និងបិទការរក្សាបញ្ជីប្រចាំថ្ងៃ។ ទិន្នន័យចាស់ កម្មវិធីផ្សេង ឯកសារទាញយក និងប្រវត្តិនៅដដែល។',
          )}
        </p>
        <a href="/everyday#life">{t('Download tools for offline use', 'ទាញយកឧបករណ៍ក្រៅបណ្ដាញ')} ↓</a>
        {install && (
          <button
            onClick={() => {
              install.prompt();
              promptInstall(undefined);
            }}
          >
            {t('Install', 'ដំឡើង')}
          </button>
        )}
        <p>
          {t(
            'To add Khmer One to your home screen, open your browser menu or Share and choose Add to Home Screen if available.',
            'ដើម្បីដាក់នៅអេក្រង់ដើម សូមបើកម៉ឺនុយ ឬចែករំលែក រួចជ្រើសបន្ថែមទៅអេក្រង់ដើម បើមាន។',
          )}
        </p>
      </aside>
    </main>
  );
}
