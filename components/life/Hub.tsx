'use client';
import { useState } from 'react';
import { Pilot } from './Pilot';
/* eslint-disable @next/next/no-html-link-for-pages */
import {
  ArrowUpRight,
  Download,
  Landmark,
  BookOpen,
  Heart,
  Leaf,
  Wallet,
  GraduationCap,
  Languages,
} from 'lucide-react';
import sections from '../../data/sections.json';
import { Speak } from './Speech';
import rows from '@/data/life.json';
import { PortalHeader } from '@/components/PortalHeader';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { translator, type Props } from './shared';
import { Tools } from './Tools';
import { Navigator } from './Navigator';
import './life.css';

const groups = [
  ['Daily essentials', 'ប្រើរាល់ថ្ងៃ', 'market cv budget scam repair math'],
  ['Farming & rural life', 'កសិកម្ម និងជីវិតជនបទ', 'farm costs land harvest rice weather alerts'],
  ['At home & at school', 'នៅផ្ទះ និងសាលា', 'reading clinic class family'],
  [
    'Cambodian resources',
    'ធនធានកម្ពុជា',
    'dictionary books plp sisters cpd skills jobs money parenting nssf bus maps camcert',
  ],
  ...sections,
];
const icons: Record<string, typeof Leaf> = {
  'social-studies': Landmark,
  stem: Leaf,
  finance: Wallet,
  languages: Languages,
  utilities: GraduationCap,
  health: Heart,
};
const related: Record<string, string> = {
  cv: 'jobs skills scam',
  market: 'budget money math',
  budget: 'market money',
  scam: 'camcert jobs',
  repair: 'dictionary cv',
  math: 'class market land',
  land: 'harvest farm',
  farm: 'costs rice weather harvest',
  costs: 'farm harvest',
  harvest: 'land costs rice',
  class: 'math plp cpd',
  family: 'parenting reading',
  reading: 'books dictionary family',
  clinic: 'nssf parenting',
};
export function LifeHub({ locale }: Pick<Props, 'locale'>) {
  const t = translator(locale);
  return (
    <section className="life" lang={locale} id="life">
      <nav className="life-jump" aria-label={t('Jump to a section', 'ទៅកាន់ផ្នែក')}>
        <a href="#devices">{t('Documents & devices', 'ឯកសារ និងឧបករណ៍')}</a>
        {groups.map(([en, km], i) => (
          <a
            key={en}
            href={
              '#' +
              [
                'daily',
                'rural',
                'home-school',
                'providers',
                'money-tools',
                'farming',
                'housing',
                'transport',
                'business',
                'families',
                'digital',
              ][i]
            }
          >
            {t(en, km)}
          </a>
        ))}
      </nav>
      <Navigator locale={locale} />
      <a className="life-link" download href="/khmer-life.html">
        <Download size={19} />
        {t('Download 62 tools for offline use', 'ទាញយកឧបករណ៍ ៦២ សម្រាប់ក្រៅបណ្ដាញ')}
      </a>
      <p>
        {t(
          'Save the HTML file and open it in a browser. Keep a separate copy of your records. Provider guides and online services are excluded.',
          'រក្សាឯកសារ HTML ហើយបើកក្នុងកម្មវិធីរុករក។ រក្សាកំណត់ត្រាដាច់ដោយឡែក។ មិនរួមបញ្ចូលមគ្គុទ្ទេសក៍ និងសេវាអនឡាញទេ។',
        )}
      </p>
      {groups.map(([en, km, list], i) => (
        <section
          key={en}
          id={
            [
              'daily',
              'rural',
              'home-school',
              'providers',
              'money-tools',
              'farming',
              'housing',
              'transport',
              'business',
              'families',
              'digital',
            ][i]
          }
        >
          <h2>{t(en, km)}</h2>
          <div className="life-cards">
            {list.split(' ').map((id) => {
              const r = rows.find((a) => a.id === id)!;
              const Icon = icons[r.category];
              return (
                <a key={id} href={'/everyday/' + id} data-topic={r.category}>
                  <Icon aria-hidden />
                  <small>
                    {r.provider
                      ? t('Guide · ', 'ណែនាំ · ') + r.provider
                      : t('Khmer One tool', 'ឧបករណ៍ខ្មែរវ័ន')}
                  </small>
                  <strong>{r.title[locale]} →</strong>
                  {r.summary[locale]}
                </a>
              );
            })}
          </div>
        </section>
      ))}
      <Pilot locale={locale} />
    </section>
  );
}
export function LifePage({ id }: { id: string }) {
  const settings = usePortalSettings(),
    { locale } = settings,
    t = translator(locale),
    r = rows.find((a) => a.id === id)!;
  const Icon = icons[r.category] || BookOpen;
  const [issue, report] = useState('');
  const store = r.url.includes('play.google.com');
  return (
    <div className="site-shell everyday-shell">
      <PortalHeader settings={settings} tool />
      <main className="life wrap" id="main" lang={locale} data-topic={r.category}>
        <nav className="no-paper">
          <a href={'/classroom?role=student&tool=life-' + id}>{t('Class activity', 'សកម្មភាពថ្នាក់')}</a>
          <a href="/everyday#life">← {t('Everyday tools', 'ឧបករណ៍ប្រចាំថ្ងៃ')}</a>
          <a href="/">{t('Home', 'ដើម')}</a>
        </nav>
        <header>
          <Icon size={36} aria-hidden />
          <small>
            KHMER ONE　/　{r.provider ? t('PROVIDER GUIDE', 'មគ្គុទ្ទេសក៍សេវា') : t('EVERYDAY', 'ប្រចាំថ្ងៃ')}
          </small>
          <h1>{r.title[locale]}</h1>
          <p>{r.summary[locale]}</p>
          <Speak locale={locale} text={r.title[locale] + '. ' + r.summary[locale]} />
        </header>
        {r.provider ? (
          <article className="life-panel">
            <small>
              {t('Independent guide · checked 20 Dec 2026', 'ការណែនាំឯករាជ្យ · ពិនិត្យ ២០ ធ្នូ ២០២៦')}
            </small>
            <h2>{r.provider}</h2>
            {store && (
              <p>
                Android{r.ios ? ' · iOS' : ''} ·{' '}
                {t('Check download size before installing', 'ពិនិត្យទំហំមុនដំឡើង')}
              </p>
            )}
            <div className="life-actions no-paper">
              <button
                onClick={async () => {
                  const details = r.title[locale] + ' · ' + locale;
                  report(details);
                  try {
                    await navigator.clipboard.writeText(details);
                    report(t('Copied', 'បានចម្លង') + ' · ' + details);
                  } catch {}
                }}
              >
                {t('Copy issue details', 'ចម្លងព័ត៌មានបញ្ហា')}
              </button>
              <button onClick={() => window.print()}>{t('Print guide', 'បោះពុម្ពការណែនាំ')}</button>
            </div>
            <p role="status">{issue}</p>
            <p>{new URL(r.url).hostname}</p>
            <ol>
              <li>
                {store
                  ? t(
                      'Open the store listing and check the publisher, device support and permissions.',
                      'បើកទំព័រកម្មវិធី ហើយពិនិត្យអ្នកបោះពុម្ព ឧបករណ៍ និងការអនុញ្ញាត។',
                    )
                  : t(
                      'Open the provider page and check the latest instructions and any costs.',
                      'បើកទំព័រអ្នកផ្ដល់ ហើយពិនិត្យការណែនាំថ្មី និងតម្លៃ។',
                    )}
              </li>
              <li>{r.summary[locale]}</li>
            </ol>
            {id === 'money' && (
              <p role="note">
                {t(
                  'This site returned a service error on our last check. Try later or open Household budget below.',
                  'គេហទំព័រនេះមានបញ្ហាពេលពិនិត្យ។ សាកម្ដងទៀតពេលក្រោយ ឬបើកថវិកាគ្រួសារខាងក្រោម។',
                )}
              </p>
            )}
            <div className="life-actions">
              <a href={r.url} target="_blank" rel="noopener noreferrer">
                {store ? 'Google Play' : t('Visit provider', 'ទៅកាន់អ្នកផ្តល់សេវា')}{' '}
                <ArrowUpRight size={18} />
              </a>
              {r.ios && (
                <a href={r.ios} target="_blank" rel="noopener noreferrer">
                  App Store ↗
                </a>
              )}
            </div>
            <p>
              {t(
                'Internet needed. Languages, accounts and downloads depend on the provider. A link implies no endorsement, enrolment or eligibility. Keep credentials on the official service.',
                'ត្រូវការអ៊ីនធឺណិត។ ភាសា គណនី និងការទាញយកអាស្រ័យលើអ្នកផ្ដល់។ តំណមិនបញ្ជាក់ការគាំទ្រ ការចុះឈ្មោះ ឬសិទ្ធិទទួលទេ។ ប្រើព័ត៌មានចូលតែលើសេវាផ្លូវការ។',
              )}
            </p>
            <a
              className="life-link"
              href={
                'https://github.com/Jrmyster/khmerone/issues/new?title=' +
                encodeURIComponent('Guide link · ' + r.title.en)
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(
                'Report a link problem on GitHub. Omit personal details.',
                'រាយការណ៍បញ្ហាតំណក្នុង GitHub។ កុំផ្ដល់ព័ត៌មានផ្ទាល់ខ្លួន។',
              )}
            </a>
          </article>
        ) : (
          <Tools id={id} locale={locale} />
        )}
        <section className="no-paper">
          <h2>{t('Try next', 'សាកបន្ទាប់')}</h2>
          <nav>
            {(r.related || related[id]).split(' ').map((key) => (
              <a key={key} href={'/everyday/' + key}>
                {rows.find((x) => x.id === key)!.title[locale]} →
              </a>
            ))}
          </nav>
          {!r.provider && !['listen', 'dictate'].includes(r.id) && (
            <a className="life-link" href="/everyday#life">
              <Download size={18} />
              {t('Offline kit & instructions', 'កញ្ចប់ក្រៅបណ្ដាញ និងការណែនាំ')}
            </a>
          )}
          <p>
            {t(
              'Khmer wording awaits qualified review. Check results before relying on them.',
              'អត្ថបទខ្មែរកំពុងរង់ចាំការពិនិត្យពីអ្នកជំនាញ។ ផ្ទៀងផ្ទាត់លទ្ធផលមុនប្រើប្រាស់។',
            )}
          </p>
        </section>
      </main>
    </div>
  );
}
