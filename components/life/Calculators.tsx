import { useState } from 'react';
import { amount, areaM2, change, harvest, words } from '../../lib/life';
import { Actions, fmt, Result, translator, useFields, type Props } from './shared';

export function Market({ locale }: Props) {
  const t = translator(locale);
  const { v, set, field } = useFields({ price: '12500', usd: '3', riel: '2000', rate: '4000' });
  const total = change(v.price, v.riel, v.usd, v.rate);
  const unit = (s: string) => amount(v[s]) / amount(v[s + 'q']);
  const a = unit('a'),
    b = unit('b');
  return (
    <>
      <h2>{t('At the counter', 'នៅកន្លែងបង់ប្រាក់')}</h2>
      <p>
        {t(
          'Example values. Enter the rate agreed with the seller. This is not a live quote.',
          'តម្លៃគំរូ។ បញ្ចូលអត្រាដែលព្រមព្រៀងជាមួយអ្នកលក់។ នេះមិនមែនជាអត្រាផ្ទាល់ទេ។',
        )}
      </p>
      <div className="life-grid life-pairs">
        {field('price', t('Price · KHR', 'តម្លៃ · រៀល'))}
        {field('rate', t('KHR per USD', 'រៀលក្នុងមួយដុល្លារ'))}
        {field('usd', t('Paid · USD', 'បានបង់ · ដុល្លារ'))}
        {field('riel', t('Paid · KHR', 'បានបង់ · រៀល'))}
      </div>
      <Result>
        {Number.isFinite(total) ? (
          <>
            {total < 0 ? t('Still owed', 'នៅខ្វះ') : t('Change due', 'ប្រាក់អាប់')}
            <strong>{fmt(Math.abs(total))} ៛</strong>
            <span lang="km">{Number.isInteger(total) && words(Math.abs(total)) + ' រៀល'}</span>
          </>
        ) : (
          t(
            'Enter a positive price and rate in whole riel. USD accepts cents.',
            'បញ្ចូលតម្លៃ និងអត្រាជាចំនួនរៀលគត់វិជ្ជមាន។ ដុល្លារអាចមានសេន។',
          )
        )}
      </Result>
      <button className="quiet" onClick={() => set({ price: '', usd: '', riel: '', rate: v.rate })}>
        {t('New purchase', 'ទិញថ្មី')}
      </button>
      <h2>{t('Which pack costs less per unit?', 'កញ្ចប់ណាថោកជាងក្នុងមួយឯកតា?')}</h2>
      <p>{t('Use the same unit for both packs, such as grams.', 'ប្រើឯកតាដូចគ្នាសម្រាប់ទាំងពីរ ឧទាហរណ៍ ក្រាម។')}</p>
      <div className="life-grid life-pairs">
        {['a', 'b'].map((k) => (
          <div key={k}>
            {field(k, k.toUpperCase() + ' · ' + t('Price (KHR)', 'តម្លៃ (រៀល)'))}
            {field(k + 'q', t('Quantity', 'បរិមាណ'))}
          </div>
        ))}
      </div>
      <Result>
        {a > 0 && b > 0 && Number.isFinite(a + b) ? (
          <>
            A · {fmt(a)} ៛　 B · {fmt(b)} ៛
            <strong>
              {a === b
                ? t('Same unit price', 'តម្លៃដូចគ្នា')
                : t('Better value', 'ថោកជាង') + ' · ' + (a < b ? 'A' : 'B')}
            </strong>
          </>
        ) : (
          t('Enter two prices and quantities.', 'បញ្ចូលតម្លៃ និងបរិមាណទាំងពីរ។')
        )}
      </Result>
    </>
  );
}

export function Land({ locale }: Props) {
  const t = translator(locale),
    { v, field, set } = useFields();
  const [parts, partsSet] = useState<number[]>([]),
    [tri, shape] = useState(false);
  const current = areaM2(amount(v.width), amount(v.length), tri),
    sum = parts.reduce((a, b) => a + b, 0);
  return (
    <>
      <p>
        {t(
          'Split irregular land into non-overlapping pieces. This is an estimate, not a boundary survey.',
          'បែងចែកដីជាបំណែកមិនត្រួតគ្នា។ នេះជាការប៉ាន់ស្មាន មិនមែនការវាស់ព្រំដីផ្លូវការទេ។',
        )}
      </p>
      <div className="life-actions">
        {[t('Rectangle', 'ចតុកោណកែង'), t('Triangle', 'ត្រីកោណ')].map((x, i) => (
          <button key={i} aria-pressed={tri === !!i} onClick={() => shape(!!i)}>
            {x}
          </button>
        ))}
      </div>
      <div className="life-grid">
        {field('width', tri ? t('Base (m)', 'បាត (ម)') : t('Length (m)', 'បណ្ដោយ (ម)'))}
        {field('length', tri ? t('Perpendicular height (m)', 'កម្ពស់កែង (ម)') : t('Width (m)', 'ទទឹង (ម)'))}
      </div>
      <p>
        {tri ? 'a × h ÷ 2' : 'a × b'} = {fmt(current)} m²
      </p>
      <button
        disabled={!Number.isFinite(current)}
        onClick={() => {
          partsSet([...parts, current]);
          set({});
        }}
      >
        {t('Add piece', 'បន្ថែមបំណែក')}
      </button>
      <ol>
        {parts.map((n, i) => (
          <li key={i}>
            {fmt(n)} m²{' '}
            <button className="quiet" onClick={() => partsSet(parts.filter((_, j) => i !== j))}>
              {t('Remove', 'ដកចេញ')}
            </button>
          </li>
        ))}
      </ol>
      <Result>
        {t('Total added area', 'ផ្ទៃដីដែលបានបូក')}
        <strong>{fmt(sum)} m²</strong>
        {(sum / 10000).toLocaleString('en-US', { maximumFractionDigits: 8 })} ha · {fmt(sum / 100)} a
      </Result>
      <Actions
        locale={locale}
        clear={() => {
          partsSet([]);
          set({});
        }}
      />
    </>
  );
}

export function Harvest({ locale }: Props) {
  const t = translator(locale);
  const { v, set, field } = useFields({
    area: '1.5',
    yield: '3000',
    bag: '50',
    price: '1000',
    cost: '2600000',
  });
  const h = harvest(amount(v.area, 4), amount(v.yield), amount(v.bag), amount(v.price, 0), amount(v.cost, 0));
  return (
    <>
      <p>
        {t(
          'Sample season only. Replace all figures with your estimates. Assume the entire crop sells.',
          'រដូវគំរូប៉ុណ្ណោះ។ ប្ដូរលេខតាមការប៉ាន់ស្មានរបស់អ្នក។ សន្មតថាផលទាំងអស់លក់បាន។',
        )}
      </p>
      <div className="life-grid">
        {field('area', t('Field size (ha)', 'ផ្ទៃដី (ហិកតា)'))}
        {field('yield', t('Yield (kg/ha)', 'ទិន្នផល (គីឡូក្រាម/ហិកតា)'))}
        {field('bag', t('Sack capacity (kg)', 'ទម្ងន់ក្នុងមួយបាវ (គីឡូក្រាម)'))}
        {field('price', t('Selling price (KHR/kg)', 'តម្លៃលក់ (រៀល/គីឡូក្រាម)'))}
        {field('cost', t('All costs (KHR)', 'ចំណាយសរុប (រៀល)'))}
      </div>
      <Result>
        {h ? (
          <>
            {fmt(h.kg)} kg · {fmt(h.sacks)} {t('sacks needed', 'បាវ')}
            <br />
            {t('Gross sales', 'ការលក់សរុប')} · {fmt(h.sales)} ៛
            <strong>
              {t('Net', 'ចំណេញ ឬខាត')} · {fmt(h.net)} ៛
            </strong>
            {t('Break-even, rounded up', 'តម្លៃរួចដើម បង្គត់ឡើង')} · {fmt(h.minimum)} ៛/kg
          </>
        ) : (
          t('Check the area, yield, capacity and amounts.', 'ពិនិត្យផ្ទៃដី ទិន្នផល ចំណុះ និងចំនួនប្រាក់។')
        )}
      </Result>
      <Actions locale={locale} clear={() => set({})} />
    </>
  );
}
