import { useState } from 'react';
import { amount, repair } from '../../lib/life';
import { Actions, Field, Result, translator, useFields, type Props } from './shared';
export function Documents({ locale, id }: Props) {
  const clinic = id === 'clinic',
    t = translator(locale),
    { v, set, field } = useFields();
  const fields = clinic
    ? [
        ['date', t('Appointment date', 'ថ្ងៃណាត់ជួប'), 'date'],
        ['where', t('Place and time', 'ទីកន្លែង និងម៉ោង')],
        ['bring', t('Things to bring', 'របស់ត្រូវយកទៅ'), 'multi'],
        ['ask', t('Questions to ask', 'សំណួរដែលត្រូវសួរ'), 'multi'],
        ['next', t('Next visit / notes', 'ជួបលើកក្រោយ / កំណត់ត្រា'), 'multi'],
      ]
    : [
        ['name', t('Full name', 'ឈ្មោះពេញ')],
        ['role', t('Position', 'តួនាទី')],
        ['contact', t('Phone or email', 'ទូរស័ព្ទ ឬអ៊ីមែល')],
        ['company', t('Employer', 'និយោជក')],
        ['skills', t('Skills & languages', 'ជំនាញ និងភាសា'), 'multi'],
        ['education', t('Education', 'ការសិក្សា'), 'multi'],
        ['experience', t('Experience or projects', 'បទពិសោធន៍ ឬគម្រោង'), 'multi'],
        ['letter', t('Why you fit the role', 'មូលហេតុដែលស័ក្តិសមនឹងការងារ'), 'multi'],
      ];
  const preview = fields
    .slice(0, clinic ? 5 : 7)
    .filter(([k]) => v[k]?.trim())
    .map(([k, title]) => title + '\n' + v[k])
    .join('\n\n');
  const letter = clinic
    ? ''
    : [
        v.company,
        t('Dear hiring team,', 'ជូនចំពោះក្រុមជ្រើសរើសបុគ្គលិក'),
        t('I am applying for the position of ', 'ខ្ញុំសូមដាក់ពាក្យសម្រាប់មុខតំណែង ') + (v.role || '…') + '.',
        v.letter,
        t('Thank you for considering my application.', 'សូមអរគុណចំពោះការពិចារណាពាក្យរបស់ខ្ញុំ។'),
        v.name,
        v.contact,
      ]
        .filter(Boolean)
        .join('\n\n');
  return (
    <>
      <div className="no-paper">
        <p>
          {t(
            'Temporary form. No automatic save. The language switch changes labels only. Review before printing.',
            'ទម្រង់បណ្ដោះអាសន្ន។ មិនរក្សាស្វ័យប្រវត្តិទេ។ ប្ដូរភាសាប្ដូរតែស្លាក។ ពិនិត្យមុនបោះពុម្ព។',
          )}
        </p>
        {clinic && (
          <p>
            {t(
              'For planning only. No diagnosis or booking. Leave out private medical details.',
              'សម្រាប់រៀបចំប៉ុណ្ណោះ។ មិនធ្វើរោគវិនិច្ឆ័យ ឬកក់ពេលទេ។ កុំបញ្ចូលព័ត៌មានសុខភាពសម្ងាត់។',
            )}
          </p>
        )}
        <div className="life-grid">{fields.map(([k, label, mode]) => field(k, label, mode || 'text'))}</div>
        {clinic && (
          <button
            onClick={() =>
              set({
                ...v,
                ask: [
                  v.ask,
                  t(
                    'What is the next step? When should I return?',
                    'តើត្រូវធ្វើអ្វីបន្ទាប់? តើគួរត្រឡប់មកវិញនៅពេលណា?',
                  ),
                ]
                  .filter(Boolean)
                  .join('\n'),
              })
            }
          >
            {t('Add sample questions', 'បន្ថែមសំណួរគំរូ')}
          </button>
        )}
      </div>
      <div className="life-paper">
        <h2>{clinic ? t('Visit checklist', 'បញ្ជីសម្រាប់ទៅពេទ្យ') : t('Curriculum vitae', 'ប្រវត្តិរូប')}</h2>
        {preview || '…'}
      </div>
      {letter && <div className="life-paper">{letter}</div>}
      <Actions locale={locale} body={preview + '\n\n' + letter} clear={() => set({})} />
    </>
  );
}
export function Repair({ locale }: Props) {
  const t = translator(locale),
    [source, edit] = useState(''),
    [spaces, toggle] = useState(true),
    [msg, status] = useState('');
  const result = repair(source, spaces);
  return (
    <>
      <p>
        {t(
          'Normalises Unicode, repairs a few misplaced Khmer marks and merges repeated invisible separators. Compare names by eye. Legacy fonts and spelling need separate review.',
          'កែទម្រង់យូនីកូដ ទីតាំងសញ្ញាខ្លះ និងចន្លោះលាក់ស្ទួន។ ពិនិត្យឈ្មោះដោយផ្ទាល់។ ពុម្ពអក្សរចាស់ និងអក្ខរាវិរុទ្ធត្រូវពិនិត្យផ្សេង។',
        )}
      </p>
      <Field
        label={t('Original', 'អត្ថបទដើម')}
        value={source}
        multi
        set={(s) => {
          edit(s);
          status('');
        }}
      />
      <label>
        <input type="checkbox" checked={spaces} onChange={() => toggle(!spaces)} />{' '}
        {t('Trim and merge extra spaces', 'កាត់ចន្លោះលើស')}
      </label>
      <label>
        {t('Preview', 'មើលជាមុន')}
        <textarea readOnly rows={5} value={result} />
      </label>
      <p>
        {source === result
          ? t('Unchanged', 'មិនប្រែប្រួល')
          : t('Changes suggested. Your original is untouched.', 'មានការកែស្នើ។ អត្ថបទដើមនៅដដែល។')}
      </p>
      <button
        disabled={!result}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(result);
            status(t('Copied', 'បានចម្លង'));
          } catch {
            status(t('Select the preview and copy manually.', 'ជ្រើសរើសអត្ថបទថ្មី រួចចម្លងដោយដៃ។'));
          }
        }}
      >
        {t('Copy preview', 'ចម្លងអត្ថបទថ្មី')}
      </button>
      <p role="status">{msg}</p>
      <Actions
        locale={locale}
        body={result}
        clear={() => {
          edit('');
          status('');
        }}
      />
    </>
  );
}
type Student = { name: string; present: boolean; score: string };
export function ClassList({ locale }: Props) {
  const t = translator(locale),
    [hide, privacy] = useState(true),
    [names, edit] = useState(''),
    [rows, set] = useState<Student[]>([]),
    [size, group] = useState('4');
  const n = amount(size, 0);
  return (
    <>
      <div className="no-paper">
        <p>
          {t(
            'Use aliases or numbers. Print or export before leaving.',
            'ប្រើឈ្មោះហៅក្រៅ ឬលេខ។ បោះពុម្ព ឬនាំចេញមុនចាកចេញ។',
          )}
        </p>
        <Field
          multi
          label={t('One pupil per line · up to 100', 'សិស្សម្នាក់ក្នុងមួយបន្ទាត់ · ដល់ ១០០ នាក់')}
          value={names}
          set={edit}
        />
        <button
          disabled={!names.trim() || names.trim().split('\n').length > 100}
          onClick={() => {
            if (!rows.length || confirm(t('Replace roster and marks?', 'ប្ដូរបញ្ជី និងពិន្ទុ?')))
              set(
                names
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((name) => ({ name, present: true, score: '' })),
              );
          }}
        >
          {t('Create roster', 'បង្កើតបញ្ជី')}
        </button>
        <button
          onClick={() => {
            if (!rows.length || confirm(t('Replace roster and marks?', 'ប្ដូរបញ្ជី និងពិន្ទុ?'))) {
              edit('');
              group('4');
              privacy(true);
              set(Array.from({ length: 32 }, (_, i) => ({ name: '#' + (i + 1), present: true, score: '' })));
            }
          }}
        >
          {t('32 aliases · 8 teams', 'លេខ ៣២ · ៨ ក្រុម')}
        </button>
        <label>
          <input type="checkbox" checked={hide} onChange={(e) => privacy(e.target.checked)} />
          {t(
            'Attendance only · hide marks in print and export',
            'វត្តមានប៉ុណ្ណោះ · លាក់ពិន្ទុពេលបោះពុម្ព និងនាំចេញ',
          )}
        </label>
        <Field label={t('Pupils per team', 'សិស្សក្នុងមួយក្រុម')} value={size} set={group} />
        <button
          disabled={!rows.length || !(n >= 1 && n <= 100)}
          onClick={() => {
            const a = rows.filter((r) => r.present);
            for (let i = a.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [a[i], a[j]] = [a[j], a[i]];
            }
            set([...a, ...rows.filter((r) => !r.present)]);
          }}
        >
          {t('Shuffle teams', 'ចែកក្រុមចៃដន្យ')}
        </button>
      </div>
      <Result>
        {t('Present', 'វត្តមាន')} {rows.filter((r) => r.present).length} / {rows.length}
      </Result>
      {rows.map((r, i) => {
        const patch = (x: Partial<Student>) => set(rows.map((row, j) => (j === i ? { ...row, ...x } : row)));
        return (
          <div className="life-row" key={i}>
            <label>
              <input type="checkbox" checked={r.present} onChange={() => patch({ present: !r.present })} />{' '}
              {r.name} ·{' '}
              {r.present && n > 0
                ? t('Team ', 'ក្រុម ') +
                  (1 + Math.floor(rows.slice(0, i).filter((s) => s.present).length / n))
                : r.present
                  ? '—'
                  : t('Absent', 'អវត្តមាន')}
            </label>
            {!hide && <Field label={t('Mark', 'ពិន្ទុ')} value={r.score} set={(score) => patch({ score })} />}
          </div>
        );
      })}
      <Actions
        locale={locale}
        body={rows
          .map((r) =>
            [
              r.name,
              r.present ? t('Present', 'វត្តមាន') : t('Absent', 'អវត្តមាន'),
              ...(hide ? [] : [r.score]),
            ].join(' · '),
          )
          .join('\n')}
        clear={() => {
          edit('');
          set([]);
        }}
      />
    </>
  );
}
