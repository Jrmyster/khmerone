'use client';
import { useState } from 'react';
import { Speak } from './Speech';
import rows from '../../data/life.json';
import { translator, type Props } from './shared';

const paths = [
  ['Calculate money', 'គណនាប្រាក់', 'market budget money'],
  ['Find work', 'រកការងារ', 'cv skills jobs'],
  ['Manage a farm', 'ធ្វើកសិកម្ម', 'farm land costs harvest weather rice'],
  ['Learn English', 'រៀនអង់គ្លេស', 'speaking reading books'],
  ['Teach a class', 'បង្រៀន', 'class math lessons cpd'],
  ['Prepare documents', 'រៀបចំឯកសារ', 'repair scanner pdf cv'],
  ['Stay safe online', 'សុវត្ថិភាពអនឡាញ', 'scam camcert qr'],
  ['Help my family', 'ជួយគ្រួសារ', 'family clinic parenting budget'],
  ['Run a shop', 'លក់ដូរ', 'shop stock price receipt menu orders poster'],
  ['Learn my phone', 'រៀនទូរស័ព្ទ', 'phone chat forms map payment storage online listen dictate'],
  ['Plan my home', 'រៀបចំផ្ទះ', 'power water appliance solar materials rent homecare'],
  ['Get around', 'ធ្វើដំណើរ', 'bus maps weather alerts fuel tuktuk trip'],
];
const existing = [
  ['speaking', '/learning/speaking', 'Speaking practice', 'ហាត់និយាយ'],
  ['lessons', '/teacher-toolkit', 'Teacher Toolkit', 'ឧបករណ៍គ្រូ'],
  ['scanner', '/everyday/document-scanner', 'Scan a document', 'ស្កេនឯកសារ'],
  ['pdf', '/everyday/pdf-tools', 'Organise PDFs', 'រៀបចំ PDF'],
  ['qr', '/everyday/qr-reader', 'Read QR codes', 'អានកូដ QR'],
];
export function Navigator({ locale }: Pick<Props, 'locale'>) {
  const t = translator(locale),
    [goal, setGoal] = useState(-1),
    [local, setLocal] = useState(false),
    [saved, save] = useState(-1),
    [error, fail] = useState(false);
  const key = 'ko-rasmey-goal-v1';
  function remember(value: number) {
    try {
      if (sessionStorage.getItem('ko-shared') === '1') return fail(true);
      if (value === -1) localStorage.removeItem(key);
      else localStorage.setItem(key, paths[value][2]);
      save(value);
      fail(false);
    } catch {
      fail(true);
    }
  }
  const [loaded, load] = useState(false);
  function restore(el: HTMLElement | null) {
    if (!el || loaded) return;
    load(true);
    try {
      if (sessionStorage.getItem('ko-shared') === '1') return;
      const pref = localStorage.getItem(key);
      const i = paths.findIndex((path) => path[2] === pref);
      setGoal(i);
      save(i);
    } catch {
      fail(true);
    }
  }
  return (
    <section className="life-nav" ref={restore} lang={locale}>
      <h3>{t('How can I help you?', 'តើខ្ញុំអាចជួយអ្នកអ្វីបានខ្លះ?')}</h3>
      <Speak
        locale={locale}
        text={
          goal < 0
            ? t('How can I help you? Choose what you want to do.', 'តើខ្ញុំអាចជួយអ្នកអ្វីបានខ្លះ? ជ្រើសរើសការងារ។')
            : [
                t(paths[goal][0], paths[goal][1]),
                ...paths[goal][2].split(' ').map((k) => {
                  const r = rows.find((x) => x.id === k),
                    other = existing.find((x) => x[0] === k);
                  if (local && (!r || r.provider || k === 'listen' || k === 'dictate')) return '';
                  return r?.title[locale] || (other && t(other[2], other[3]));
                }),
              ]
                .filter(Boolean)
                .join(locale === 'km' ? '។ ' : '. ')
        }
      />
      <div>
        {paths.map(([en, km], i) => (
          <button type="button" key={i} onClick={() => setGoal(i)} aria-pressed={goal === i}>
            {t(en, km)}
          </button>
        ))}
      </div>
      {goal >= 0 && (
        <>
          <label>
            <input type="checkbox" checked={local} onChange={() => setLocal(!local)} />{' '}
            {t('Only tools in the offline kit', 'តែឧបករណ៍ក្នុងកញ្ចប់ក្រៅបណ្ដាញ')}
          </label>
          {local && (
            <a href="/khmer-life.html" download>
              {t('Download all 62 tools (HTML)', 'ទាញយកឧបករណ៍ ៦២ (HTML)')} ↓
            </a>
          )}
          <ol aria-live="polite">
            {paths[goal][2].split(' ').map((k) => {
              const r = rows.find((x) => x.id === k),
                other = existing.find((x) => x[0] === k);
              if (local && (!r || r.provider || k === 'listen' || k === 'dictate')) return null;
              return (
                <li key={k}>
                  <a href={r ? '/everyday/' + r.id : other![1]}>
                    {r ? r.title[locale] : t(other![2], other![3])}{' '}
                    {r?.provider ? t('· Guide', '· ណែនាំ') : ''} →
                  </a>
                </li>
              );
            })}
          </ol>
          <div>
            {goal !== saved && (
              <button type="button" onClick={() => remember(goal)}>
                {t('Remember goal here', 'ចងចាំគោលដៅនៅទីនេះ')}
              </button>
            )}
            {saved >= 0 && (
              <button
                type="button"
                onClick={() => {
                  remember(-1);
                  setGoal(-1);
                }}
              >
                {t('Forget saved goal', 'លុបគោលដៅដែលបានរក្សា')}
              </button>
            )}
          </div>
          {error && <small>{t('Device storage unavailable', 'មិនអាចរក្សានៅលើឧបករណ៍នេះ')}</small>}
        </>
      )}
    </section>
  );
}
