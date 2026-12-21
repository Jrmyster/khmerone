import { useState } from 'react';
import { translator, type Props } from './shared';

const tasks = [
  ['Find a worksheet in Khmer in 30 seconds.', 'រកសន្លឹកកិច្ចការជាខ្មែរក្នុង ៣០ វិនាទី។'],
  [
    'Prepare and print a Grade 7 lesson without the key in 3 minutes.',
    'រៀបចំ និងបោះពុម្ពមេរៀនថ្នាក់ទី៧ ដោយគ្មានចម្លើយក្នុង ៣ នាទី។',
  ],
  ['Use a maths hint and solve another example.', 'ប្រើតម្រុយគណិត ហើយដោះស្រាយឧទាហរណ៍មួយទៀត។'],
  [
    'Join a shared activity, take turns and explain one finding.',
    'ចូលរួមសកម្មភាព ប្ដូរវេន និងពន្យល់លទ្ធផលមួយ។',
  ],
  ['End a shared session. Check the original draft remains.', 'បញ្ចប់ការប្រើរួម ហើយពិនិត្យសេចក្តីព្រាងដើម។'],
  ['Find a tool to estimate fuel costs.', 'រកឧបករណ៍ប៉ាន់ស្មានថ្លៃប្រេង។'],
  [
    'Calculate change for a 7,000 ៛ purchase paid with 10,000 ៛.',
    'រកប្រាក់អាប់ពេលទិញអស់ ៧០០០ រៀល ហើយបង់ ១០០០០ រៀល។',
  ],
  ['Choose a profile and add shortcuts to your toolbox.', 'ជ្រើសរើសតួនាទី រួចបន្ថែមផ្លូវកាត់ទៅប្រអប់ឧបករណ៍។'],
  ['Practise checking a payment without sending money.', 'ហាត់ផ្ទៀងផ្ទាត់ការបង់ប្រាក់ដោយមិនផ្ញើប្រាក់។'],
  ['Download the kit and open it with the internet off.', 'ទាញយកកញ្ចប់ ហើយបើកវាពេលបិទអ៊ីនធឺណិត។'],
];
export function Pilot({ locale }: Pick<Props, 'locale'>) {
  const t = translator(locale);
  const [results, mark] = useState<Record<number, string>>({});
  const [start, time] = useState(0),
    [elapsed, stop] = useState(0);
  const done = Object.values(results).filter((x) => x === '1').length;
  return (
    <details id="community-practice" className="life-panel">
      <summary>
        {t('Community trial · facilitator checklist', 'សាកល្បងក្នុងសហគមន៍ · បញ្ជីសម្រាប់អ្នកសម្របសម្រួល')}
      </summary>
      <p>
        {t(
          'Ask permission first. Use a second device for this checklist and sample data only. Time the first search. No names. Results disappear on reload.',
          'សុំការយល់ព្រមសិន។ ប្រើឧបករណ៍មួយទៀតសម្រាប់បញ្ជីនេះ និងប្រើតែទិន្នន័យគំរូ។ វាស់ពេលស្វែងរកដំបូង។ មិនបញ្ចូលឈ្មោះ។ លទ្ធផលបាត់ពេលផ្ទុកទំព័រឡើងវិញ។',
        )}
      </p>
      <button
        onClick={() => {
          if (start) {
            stop(Math.round((Date.now() - start) / 1000));
            time(0);
          } else {
            time(Date.now());
            stop(0);
          }
        }}
      >
        {start ? t('Stop timer', 'ឈប់រាប់ម៉ោង') : t('Time one task', 'ចាប់ម៉ោង')}
      </button>{' '}
      <output>
        {elapsed} {t('seconds', 'វិនាទី')}
      </output>
      {tasks.map(([en, km], i) => (
        <label key={i}>
          {i + 1}. {t(en, km)}
          {!i ? ' · 30 ' + t('seconds', 'វិនាទី') : ''}
          <select value={results[i] || ''} onChange={(e) => mark({ ...results, [i]: e.target.value })}>
            <option value="">{t('Not tried', 'មិនទាន់សាក')}</option>
            <option value="1">{t('Independently', 'ដោយខ្លួនឯង')}</option>
            <option value="2">{t('With help', 'មានជំនួយ')}</option>
            <option value="3">{t('Could not finish', 'មិនអាចធ្វើចប់')}</option>
          </select>
        </label>
      ))}
      <p role="status">
        {t('Completed independently', 'ធ្វើដោយខ្លួនឯង')} · {done}/{tasks.length}
      </p>
      <button
        onClick={() => {
          mark({});
          time(0);
          stop(0);
        }}
      >
        {t('Clear results', 'សម្អាតលទ្ធផល')}
      </button>
    </details>
  );
}
