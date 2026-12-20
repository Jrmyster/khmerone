import { useState } from 'react';
import { amount } from '../../lib/life';
import { saveFile, Result, fmt, translator, useFields, type Props } from './shared';
type Entry = { date: string; group: string; note: string; kind: number; currency: string; cents: number };
function valid(r: Entry, count: number) {
  return (
    r &&
    [r.date, r.group, r.note].every((x) => typeof x === 'string') &&
    Number.isInteger(r.kind) &&
    r.kind >= 0 &&
    r.kind < count &&
    ['KHR', 'USD'].includes(r.currency) &&
    Number.isSafeInteger(r.cents) &&
    r.cents >= 0
  );
}
export function Records({ id, locale, offline }: Props) {
  const t = translator(locale),
    diary = id === 'farm',
    money = id === 'budget',
    key = 'ko-life-v1-' + id;
  const [rows, update] = useState<Entry[]>([]),
    [msg, setMsg] = useState(''),
    [filter, select] = useState('');
  const [kind, change] = useState(0),
    [currency, unit] = useState('KHR');
  const { field, v, set } = useFields();
  const labels = money
    ? [t('Income', 'ចំណូល'), t('Expense', 'ចំណាយ')]
    : diary
      ? [t('Planting', 'ដាំដុះ'), t('Field visit', 'ពិនិត្យស្រែ'), t('Water', 'ទឹក'), t('Harvest', 'ប្រមូលផល')]
      : [
          t('Seed', 'ពូជ'),
          t('Labour', 'កម្លាំងពលកម្ម'),
          t('Equipment', 'ឧបករណ៍'),
          t('Transport', 'ដឹកជញ្ជូន'),
          t('Supplies', 'សម្ភារៈ'),
          t('Other', 'ផ្សេងទៀត'),
        ];
  const amt = amount(v.cost, currency === 'KHR' ? 0 : 2);
  const visible = rows.filter((r) => !filter || filter === r.group);
  const totals = (c: string) =>
    visible
      .filter((r) => r.currency === c)
      .reduce((sum, r) => sum + (money && r.kind === 1 ? -1 : 1) * r.cents, 0) / 100;
  const group = money ? t('Budget or month', 'ថវិកា ឬខែ') : t('Field / season', 'ស្រែ / រដូវ');
  const heading = t('Date', 'កាលបរិច្ឆេទ');
  const save = (action: string) => {
    try {
      if (!offline && sessionStorage.getItem('ko-shared') === '1') {
        if (action === 'clear') {
          update([]);
          set({});
          select('');
          return;
        }
        setMsg(t('Shared phone. Export instead.', 'ទូរស័ព្ទប្រើរួម។ សូមនាំចេញ។'));
        return;
      }
      if (action === 'save') {
        if (
          localStorage.getItem(key) &&
          !confirm(t('Replace the previous saved copy?', 'ជំនួសច្បាប់ចាស់ដែលបានរក្សាទុក?'))
        )
          return;
        localStorage.setItem(key, JSON.stringify(rows));
      } else if (action === 'load') {
        const from = JSON.parse(localStorage.getItem(key) || 'null');
        if (!Array.isArray(from) || from.length > 2000 || !from.every((x) => valid(x, labels.length)))
          throw Error();
        if (
          rows.length &&
          !confirm(t('Replace the current list with the saved copy?', 'ជំនួសបញ្ជីបច្ចុប្បន្នដោយច្បាប់ដែលបានរក្សា?'))
        )
          return;
        update(from);
        select('');
      } else {
        if (
          !confirm(
            t('Erase this list and its saved copy from this browser?', 'លុបបញ្ជី និងច្បាប់ដែលបានរក្សានៅទីនេះ?'),
          )
        )
          return;
        update([]);
        select('');
        set({});
        if (!offline) localStorage.removeItem(key);
      }
      setMsg(
        action === 'save'
          ? t('Saved here. Save again after editing.', 'បានរក្សានៅទីនេះ។ រក្សាម្ដងទៀតក្រោយកែ។')
          : action === 'load'
            ? t('Restored.', 'បានស្ដារ។')
            : t('Cleared.', 'បានលុប។'),
      );
    } catch {
      setMsg(
        t(
          'Storage unavailable or no valid copy. Export before leaving.',
          'គ្មានច្បាប់ត្រឹមត្រូវ ឬមិនអាចប្រើកន្លែងផ្ទុក។ នាំចេញមុនចាកចេញ។',
        ),
      );
    }
  };
  return (
    <>
      <p>{t('Enter a date and a group name for each entry.', 'បញ្ចូលកាលបរិច្ឆេទ និងឈ្មោះក្រុមសម្រាប់កំណត់ត្រានីមួយៗ។')}</p>
      <div className="life-grid">
        {field('date', heading, 'date')}
        {field('group', group, 'text')}
        <label>
          {t('Type', 'ប្រភេទ')}
          <select value={kind} onChange={(e) => change(+e.target.value)}>
            {labels.map((l, i) => (
              <option value={i} key={i}>
                {l}
              </option>
            ))}
          </select>
        </label>
        {!diary && (
          <>
            <label>
              {t('Currency', 'រូបិយប័ណ្ណ')}
              <select value={currency} onChange={(e) => unit(e.target.value)}>
                <option>KHR</option>
                <option>USD</option>
              </select>
            </label>
            {field('cost', t('Amount', 'ចំនួនប្រាក់'))}
          </>
        )}
        {field(
          'note',
          diary
            ? t('Variety, observations & next task', 'ពូជ ការសង្កេត និងការងារបន្ទាប់')
            : t('Description', 'បរិយាយ'),
          'text',
        )}
      </div>
      <button
        disabled={
          !v.date || !v.group?.trim() || (diary ? !v.note?.trim() : !(amt > 0)) || rows.length >= 2000
        }
        onClick={() => {
          const name = v.group.trim();
          update([
            {
              date: v.date,
              group: name,
              note: v.note || '',
              kind,
              currency,
              cents: diary ? 0 : Math.round(amt * 100),
            },
            ...rows,
          ]);
          set({ group: name, date: v.date });
          select(name);
          setMsg('');
        }}
      >
        {t('Add entry', 'បន្ថែមកំណត់ត្រា')}
      </button>
      {!diary && v.cost && !(amt > 0) && (
        <p role="status">
          {t(
            'Use whole riel or dollars with up to two decimals, greater than zero.',
            'បញ្ចូលប្រាក់ធំជាងសូន្យ ជារៀលគត់ ឬដុល្លារដែលមានខ្ទង់ទសភាគរហូតដល់ពីរ។',
          )}
        </p>
      )}
      <h2>
        {t('Records', 'បញ្ជី')} · {visible.length}
      </h2>
      <label>
        {group}
        <select value={filter} onChange={(e) => select(e.target.value)}>
          <option value="">{t('All', 'ទាំងអស់')}</option>
          {[...new Set(rows.map((r) => r.group))].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      {!diary && (
        <Result>
          {money ? t('Balance', 'សមតុល្យ') : t('Total expenses', 'ចំណាយសរុប')}
          <strong>
            {fmt(totals('KHR'))} ៛ · $ {fmt(totals('USD'))}
          </strong>
        </Result>
      )}
      {visible.map((r, i) => (
        <div className="life-row" key={i}>
          <div>
            {r.date} · {r.group} · {labels[r.kind]}
            <br />
            {r.note}{' '}
            {!diary && (
              <b>
                {fmt(r.cents / 100)} {r.currency}
              </b>
            )}
          </div>
          <button
            className="quiet"
            onClick={() => {
              update(rows.filter((x) => x !== r));
              if (visible.length === 1) select('');
              setMsg('');
            }}
          >
            {t('Remove', 'លុប')}
          </button>
        </div>
      ))}
      <p>
        {offline
          ? t('Export before closing this file.', 'នាំចេញមុនបិទឯកសារ។')
          : t(
              'Save manually in this browser. Others using it can read saved lists. Export a backup before clearing browser data.',
              'រក្សាដោយដៃក្នុងកម្មវិធីរុករកនេះ។ អ្នកផ្សេងអាចអានបាន។ នាំចេញច្បាប់ចម្លងមុនសម្អាតទិន្នន័យ។',
            )}
      </p>
      <div className="life-actions">
        {!offline && (
          <>
            <button disabled={!rows.length} onClick={() => save('save')}>
              {t('Save all here', 'រក្សាទាំងអស់នៅទីនេះ')}
            </button>
            <button onClick={() => save('load')}>{t('Restore', 'ស្ដារ')}</button>
          </>
        )}
        <button
          disabled={!rows.length}
          onClick={() =>
            saveFile(
              id + '.txt',
              rows
                .map((r) =>
                  [
                    r.date,
                    r.group,
                    labels[r.kind],
                    r.note,
                    diary ? '' : r.cents / 100 + ' ' + r.currency,
                  ].join(' · '),
                )
                .join('\n'),
            )
          }
        >
          {t('Export all', 'នាំចេញទាំងអស់')}
        </button>
        <button className="quiet" onClick={() => save('clear')}>
          {t('Erase all', 'លុបទាំងអស់')}
        </button>
      </div>
      <p role="status">{msg}</p>
    </>
  );
}
