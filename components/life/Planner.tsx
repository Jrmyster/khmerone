import { useState } from 'react';
import { plans, compute, classExamples } from '../../lib/plans';
import { amount } from '../../lib/life';
import { Actions, fmt, Result, translator, useFields, type Props } from './shared';
import rows from '../../data/life.json';

export function Calculator({ id, locale }: Props) {
  const t = translator(locale),
    { field, set, v } = useFields(),
    [en, km, out] = plans[id],
    labels = t(en, km).split('|');
  const [sample, tip, kh] = classExamples[id];
  const nums = labels.map((_, i) => amount(v[i], 5));
  const reason =
    ['power', 'water'].includes(id) && nums[1] < nums[0]
      ? t('Current reading is lower. Check the order.', 'លេខថ្មីតូចជាង។ ពិនិត្យលំដាប់។')
      : id === 'goal' && nums[2] === 0 && nums[0] > nums[1]
        ? t('Enter monthly savings above zero.', 'បញ្ចូលការសន្សំលើសសូន្យ។')
        : id === 'price' && nums.every((n) => Number.isFinite(n)) && (!nums[0] || !nums[1])
          ? t(
              'A zero base makes the percentage undefined. Profit = ',
              'ភាគរយមិនកំណត់ពេលភាគបែងសូន្យ។ ចំណេញ = ',
            ) + fmt((nums[1] - nums[0]) * nums[2])
          : '';
  const results = compute(
    id,
    labels.map((_, i) => amount(v[i], 5)),
  );
  return (
    <>
      <p>
        {t(
          'Estimate only. Use one currency unless labelled. Enter 0 for unused costs.',
          'សម្រាប់ប៉ាន់ស្មាន។ ប្រើរូបិយប័ណ្ណតែមួយ បើគ្មានស្លាកផ្សេង។ បញ្ចូល ០ សម្រាប់ថ្លៃដែលគ្មាន។',
        )}
      </p>
      <button
        className="quiet no-paper"
        onClick={() => {
          if (
            !Object.values(v).some(Boolean) ||
            confirm(t('Replace these values with a sample?', 'ជំនួសដោយតម្លៃគំរូ?'))
          )
            set(Object.fromEntries(sample.map((n, i) => [i, String(n)])));
        }}
      >
        {t('Try a fictional example', 'សាកឧទាហរណ៍ប្រឌិត')}
      </button>
      <p>{t(tip, kh)}</p>
      <div className="life-grid">{labels.map((name, i) => field(String(i), name))}</div>
      <Result>
        {results.length
          ? results.map((n, i) => {
              const [a, b] = out.split('|')[i].split('/');
              return (
                <div key={i}>
                  {t(a, b || a)}
                  <strong>{fmt(n)}</strong>
                </div>
              );
            })
          : reason ||
            t('Complete all fields. Check units and values.', 'បំពេញគ្រប់ប្រអប់ ហើយពិនិត្យឯកតា និងតម្លៃ។')}
      </Result>
      <Actions locale={locale} clear={() => set({})} />
    </>
  );
}

const fields: Record<string, string[]> = {
  crops: ['Field • crop/ស្រែ និងដំណាំ', 'Plant/ដាំ', 'Tend/ថែទាំ', 'Harvest/ប្រមូលផល'],
  animals: [
    'Animal/សត្វ',
    'Opening count/ចំនួនដើម',
    'Births/កូនកើត',
    'Sold/លក់',
    'Other losses/បាត់បង់',
    'Costs ៛/ចំណាយ ៛',
    'Sales ៛/ចំណូល ៛',
  ],
  buyers: ['Buyer/អ្នកទិញ', 'Offer ៛ per kg/តម្លៃរៀលក្នុងមួយគីឡូក្រាម'],
  homecare: ['Repair or check/ជួសជុល ឬពិនិត្យ', 'Due/កាលកំណត់', 'Cost ៛/ថ្លៃ ៛'],
  service: [
    'Vehicle and work/យានយន្ត និងការជួសជុល',
    'Date/ថ្ងៃ',
    'Mileage km/ចម្ងាយ km',
    'Cost ៛/ថ្លៃ ៛',
    'Next service/លើកក្រោយ',
  ],
  shop: ['Item/ទំនិញ', 'Date/ថ្ងៃ', 'Sales ៛/លក់ ៛', 'Expense ៛/ចំណាយ ៛'],
  stock: ['Item/ទំនិញ', 'In stock/នៅសល់', 'Alert below/រំឭកក្រោម'],
  receipt: ['Item • មុខទំនិញ', 'Quantity • ចំនួន', 'Price • តម្លៃ ៛'],
  menu: ['Khmer name/ឈ្មោះខ្មែរ', 'English name/ឈ្មោះអង់គ្លេស', 'Price ៛/តម្លៃ ៛'],
  orders: ['Order number/លេខបញ្ជាទិញ', 'Due/កាលកំណត់', 'Price ៛/តម្លៃ ៛', 'Deposit ៛/កក់ ៛'],
  meals: ['Meal/មុខម្ហូប', 'Ingredients/គ្រឿងផ្សំ', 'Cost ៛/ថ្លៃ ៛'],
  groceries: ['Item/ទំនិញ', 'Quantity/ចំនួន', 'Price ៛/តម្លៃ ៛'],
  calendar: ['Event/ព្រឹត្តិការណ៍', 'Date/ថ្ងៃ', 'Time/ម៉ោង'],
};
const modes: Record<string, string> = {
  crops: 'tddd',
  animals: 'tnnnnnn',
  buyers: 'tn',
  homecare: 'tdn',
  service: 'tdnnd',
  shop: 'tdnn',
  stock: 'tnn',
  receipt: 'tnn',
  menu: 'ttn',
  orders: 'tdnn',
  meals: 'ttn',
  groceries: 'tnn',
  calendar: 'tdt',
};
export const isBook = (id: string) => Object.hasOwn(fields, id);
export function Notebook({ locale, id, offline }: Props) {
  const t = translator(locale),
    { v, set, field } = useFields(),
    [items, update] = useState<string[][]>([]),
    [title, name] = useState(''),
    [status, message] = useState(''),
    [color, paint] = useState(0);
  const labels = fields[id].map((label) => {
      const [a, b] = label.split('/');
      return t(a, b || a);
    }),
    m = modes[id],
    entry = labels.map((_, i) => v[i]?.trim() || '');
  const num = (r: string[], i: number) => amount(r[i], 0);
  const check = (r: string[]) =>
    Array.isArray(r) &&
    r.length === labels.length &&
    r.every(
      (x, i) =>
        typeof x === 'string' && x.length > 0 && x.length <= 200 && (m[i] !== 'n' || num(r, i) <= 1e9),
    ) &&
    (id !== 'crops' || (r[1] <= r[2] && r[2] <= r[3])) &&
    (id !== 'animals' || num(r, 1) + num(r, 2) >= num(r, 3) + num(r, 4)) &&
    (!['receipt', 'groceries'].includes(id) || (num(r, 1) > 0 && num(r, 1) * num(r, 2) < 1e12));
  const excess = id === 'orders' && num(entry, 3) > num(entry, 2);
  const clash = id === 'calendar' && items.some((r) => r[1] === entry[1] && r[2] === entry[2]);
  const valid = !excess && check(entry) && items.length < 500;
  const total = (i: number) => items.reduce((a, r) => a + num(r, i), 0);
  const cost = items.reduce((a, r) => a + (id === 'meals' ? num(r, 2) : num(r, 1) * num(r, 2)), 0);
  const design = id === 'menu' || id === 'receipt',
    key = 'ko-book-1-' + id;
  const safe = !offline && !['calendar', 'receipt', 'meals', 'groceries'].includes(id);
  function persist(action: string) {
    try {
      if (sessionStorage.getItem('ko-shared') === '1' && action !== 'clear') {
        message(t('Shared phone. Use export.', 'ទូរស័ព្ទរួម។ ប្រើការនាំចេញ។'));
        return;
      }
      if (action === 'restore') {
        const data = JSON.parse(localStorage.getItem(key) || 'null');
        if (
          !data ||
          !Array.isArray(data.items) ||
          data.items.length > 500 ||
          !data.items.every(check) ||
          typeof data.title !== 'string'
        )
          throw Error();
        if (items.length && !confirm(t('Replace this list?', 'ជំនួសបញ្ជីនេះ?'))) return;
        update(data.items);
        name(data.title);
      } else if (action === 'save') {
        if (localStorage.getItem(key) && !confirm(t('Replace saved copy?', 'ជំនួសច្បាប់ដែលបានរក្សា?')))
          return;
        localStorage.setItem(key, JSON.stringify({ items, title }));
      } else {
        update([]);
        set({});
        name('');
        if (safe && sessionStorage.getItem('ko-shared') !== '1') localStorage.removeItem(key);
      }
      message(t('Done', 'រួចរាល់'));
    } catch {
      message(t('No usable copy or storage unavailable.', 'គ្មានច្បាប់ ឬមិនអាចផ្ទុក។'));
    }
  }
  const lines = items.map((r) => {
    const n = (i: number) => num(r, i);
    const extra =
      id === 'animals'
        ? t('Remaining ', 'នៅសល់ ') + fmt(n(1) + n(2) - n(3) - n(4))
        : id === 'stock' && n(1) === n(2)
          ? t('At threshold', 'ដល់កម្រិត')
          : id === 'stock' && n(1) < n(2)
            ? t('⚠ Low stock', '⚠ ស្តុកទាប')
            : id === 'orders'
              ? t('Balance ', 'ប្រាក់នៅខ្វះ ') + fmt(n(2) - n(3)) + ' ៛'
              : id === 'receipt' || id === 'groceries'
                ? '= ' + fmt(n(1) * n(2)) + ' ៛'
                : '';
    return r.map((x, i) => labels[i] + ' · ' + x).join('   |   ') + '  ' + extra;
  });
  const sum =
    id === 'shop'
      ? t('Net ', 'សុទ្ធ ') + fmt(total(2) - total(3))
      : id === 'buyers' && items.length
        ? t('Best offer ', 'តម្លៃខ្ពស់ ') +
          items.reduce((a, b) => (num(a, 1) >= num(b, 1) ? a : b)).join(' · ')
        : ['receipt', 'groceries', 'meals'].includes(id)
          ? 'Total • សរុប ' + fmt(cost)
          : id === 'animals'
            ? t('Net ', 'សុទ្ធ ') + fmt(total(6) - total(5))
            : id === 'orders'
              ? t('Balance ', 'នៅខ្វះ ') + fmt(total(2) - total(3))
              : id === 'homecare'
                ? fmt(total(2))
                : id === 'service'
                  ? fmt(total(3))
                  : '';
  const heading = rows.find((x) => x.id === id)!.title[locale];
  return (
    <>
      <div className="no-paper">
        <label>
          {id === 'meals' ? t('Budget ៛', 'ថវិកា ៛') : t('List title or shop name', 'ឈ្មោះបញ្ជី ឬហាង')}
          <input maxLength={100} value={title} onChange={(e) => name(e.target.value)} />
        </label>
        {design && (
          <button className="quiet" onClick={() => paint((color + 1) % 3)}>
            {t('Change style', 'ប្ដូររចនាប័ទ្ម')}
          </button>
        )}
        {id === 'groceries' && (
          <div className="life-actions">
            {['🍚', '🥚', '🥬', '🐟', '🍌', '🍅'].map((x, i) => (
              <button
                key={x}
                aria-label={
                  t('Rice Egg Greens Fish Banana Tomato', 'អង្ករ ស៊ុត ស្ពៃ ត្រី ចេក ប៉េងប៉ោះ').split(' ')[i]
                }
                onClick={() =>
                  set({
                    ...v,
                    0:
                      x +
                      ' ' +
                      t('Rice Egg Greens Fish Banana Tomato', 'អង្ករ ស៊ុត ស្ពៃ ត្រី ចេក ប៉េងប៉ោះ').split(' ')[
                        i
                      ],
                  })
                }
              >
                {x}
              </button>
            ))}
          </div>
        )}
        <div className="life-grid">
          {labels.map((l, i) =>
            field(
              String(i),
              l,
              id === 'calendar' && i === 2
                ? 'time'
                : m[i] === 'n'
                  ? 'number'
                  : m[i] === 't'
                    ? 'text'
                    : 'date',
            ),
          )}
        </div>
        {clash && <p role="status">{t('An event already uses this time.', 'មានព្រឹត្តិការណ៍នៅម៉ោងនេះ។')}</p>}
        {excess && <p role="status">{t('Deposit exceeds the price.', 'ប្រាក់កក់លើសតម្លៃ។')}</p>}
        {!valid && !excess && (
          <p>
            {t(
              'Fill every box. Use whole numbers, 0 for none, and dates in order.',
              'បំពេញគ្រប់ប្រអប់។ ប្រើចំនួនគត់ ០ បើគ្មាន និងថ្ងៃតាមលំដាប់។',
            )}
          </p>
        )}
        <button
          disabled={!valid}
          onClick={() => {
            const copy = [...items, entry];
            if (m[1] === 'd')
              copy.sort(
                (a, b) => a[1].localeCompare(b[1]) || (id === 'calendar' ? a[2].localeCompare(b[2]) : 0),
              );
            update(copy);
            set({});
            message('');
          }}
        >
          {t('Add entry', 'បន្ថែម')}
        </button>
      </div>
      <article className={'life-paper paper-style style' + color}>
        <h2>{id === 'receipt' ? 'Receipt • បង្កាន់ដៃ' : heading}</h2>
        {id !== 'meals' && <h3>{title}</h3>}
        {lines.map((s, i) => (
          <div className="life-row" key={i}>
            <span>{id === 'menu' ? items[i].join(' · ') + ' ៛' : s}</span>
            <button
              className="quiet"
              onClick={() => {
                update(items.filter((_, j) => i !== j));
                message('');
              }}
            >
              {t('Remove', 'លុប')}
            </button>
          </div>
        ))}
        {sum && <strong>{sum} ៛</strong>}
        {id === 'meals' && Number.isFinite(amount(title)) && (
          <p>
            {t('Remaining', 'សល់')} {fmt(amount(title) - cost)} ៛
          </p>
        )}
      </article>
      <p className="no-paper">
        {t(
          'No autosave. Use aliases. Export before leaving. Clear also removes the saved copy on a personal device.',
          'មិនរក្សាស្វ័យប្រវត្តិ។ ប្រើឈ្មោះហៅក្រៅ។ នាំចេញមុនចាកចេញ។ ការសម្អាតក៏លុបច្បាប់លើឧបករណ៍ផ្ទាល់ខ្លួន។',
        )}
      </p>
      {safe && (
        <div className="life-actions">
          <button disabled={!items.length} onClick={() => persist('save')}>
            {t('Save here', 'រក្សានៅទីនេះ')}
          </button>
          <button onClick={() => persist('restore')}>{t('Restore', 'ស្ដារ')}</button>
        </div>
      )}
      <p role="status">{status}</p>
      <Actions
        locale={locale}
        body={[heading, title, ...lines, sum].join('\n')}
        clear={() => persist('clear')}
      />
    </>
  );
}
