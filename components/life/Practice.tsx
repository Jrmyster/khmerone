import { useState } from 'react';
import { amount, latin } from '../../lib/life';
import { Actions, Result, translator, useFields, type Props } from './shared';

const sources: Record<string, string> = {
  signs: 'https://www.mpwt.gov.kh/en/press/30142',
  food: 'https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/cambodia/en/',
  foodsafe: 'https://www.who.int/docs/default-source/food-safety/five-keys-to-safer-food-poster/5keys-en.pdf',
};
export function Practice({ locale, id }: Props) {
  const t = translator(locale),
    [step, go] = useState(0),
    [msg, note] = useState(''),
    [checked, tick] = useState<number[]>([]),
    [chat, send] = useState<string[]>([]),
    { v, field, set } = useFields();
  const yes = t('Correct!', 'ត្រឹមត្រូវ!'),
    no = t('Try again', 'សាកម្ដងទៀត');
  const quiz: Record<string, string[][]> = {
    online: [
      [
        '🎁 ' + t('A stranger asks for a password', 'អ្នកមិនស្គាល់សុំលេខសម្ងាត់'),
        t('Share', 'ផ្ដល់'),
        t('Refuse', 'បដិសេធ'),
        '1',
      ],
      [
        '📣 ' + t('An ad promises instant wealth', 'ផ្សាយថាអាចក្លាយជាអ្នកមានភ្លាម'),
        t('Check the source first', 'ពិនិត្យប្រភពសិន'),
        t('Pay now', 'បង់ភ្លាម'),
        '0',
      ],
      [
        '📰 ' + t('Undated news screenshot', 'រូបព័ត៌មានគ្មានថ្ងៃ'),
        t('Forward', 'ចែករំលែក'),
        t('Find the original and date', 'រកប្រភព និងថ្ងៃ'),
        '1',
      ],
    ],
    foodsafe: [
      ['🥩 🥗 ' + t('Raw meat and salad', 'សាច់ឆៅ និងសាឡាត់'), t('Separate', 'បំបែក'), t('Mix', 'លាយ'), '0'],
      [
        '👐 ' + t('Before preparing food', 'មុនរៀបចំអាហារ'),
        t('Only wipe hands', 'ជូតដៃប៉ុណ្ណោះ'),
        t('Wash hands', 'លាងដៃ'),
        '1',
      ],
      [
        '🥤 ' + t('Preparing drinks', 'រៀបចំភេសជ្ជៈ'),
        t('Use safe water', 'ប្រើទឹកស្អាតមានសុវត្ថិភាព'),
        t('Any water', 'ទឹកអ្វីក៏បាន'),
        '0',
      ],
    ],
    signs: [
      ['!', t('General danger', 'គ្រោះថ្នាក់ផ្សេងៗ'), t('Parking', 'ចំណត'), '0'],
      ['↱', t('Left bend', 'ផ្លូវកោងឆ្វេង'), t('Right bend', 'ផ្លូវកោងស្តាំ'), '1'],
      ['↰', t('Left bend', 'ផ្លូវកោងឆ្វេង'), t('Right bend', 'ផ្លូវកោងស្តាំ'), '0'],
    ],
    food: [
      [
        '🍚 ' + t('Rice', 'បាយ'),
        t('Staple grain · carbohydrate', 'ធញ្ញជាតិ · កាបូអ៊ីដ្រាត'),
        t('Fruit', 'ផ្លែឈើ'),
        '0',
      ],
      ['🐟 ' + t('Fish', 'ត្រី'), t('Fruit', 'ផ្លែឈើ'), t('Protein food', 'អាហារប្រូតេអ៊ីន'), '1'],
      [
        '🥬 ' + t('Leafy greens', 'បន្លែស្លឹក'),
        t('Vegetables · fibre', 'បន្លែ · ជាតិសរសៃ'),
        t('Grains', 'ធញ្ញជាតិ'),
        '0',
      ],
      ['🥚 ' + t('Egg', 'ស៊ុត'), t('Vegetable', 'បន្លែ'), t('Protein food', 'អាហារប្រូតេអ៊ីន'), '1'],
    ],
    phone: [
      ['📱 ' + t('Open settings', 'បើកការកំណត់'), '⚙️', '📷', '0'],
      ['⚙️ ' + t('Choose display', 'ជ្រើសអេក្រង់'), t('Sound', 'សំឡេង'), t('Display', 'អេក្រង់'), '1'],
    ],
  };
  const pick = (i: number) => tick(checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i]);
  const list = (a: string[]) => (
    <>
      {a.map((x, i) => (
        <label key={i}>
          <input type="checkbox" checked={checked.includes(i)} onChange={() => pick(i)} /> {x}
        </label>
      ))}
    </>
  );
  const q = quiz[id]?.[step],
    paid = ['Dara · 8,000 ៛', 'Dara · 80,000 ៛', 'Sok · 8,000 ៛'];
  const place = t('School Market Clinic', 'សាលា ផ្សារ គ្លីនិក').split(' ');
  const answer = (ok: boolean) => note(ok ? yes : no);
  return (
    <>
      <small>
        {t(
          'Practice only · no real transactions or submissions',
          'ហាត់ប៉ុណ្ណោះ · គ្មានប្រតិបត្តិការ ឬការបញ្ជូនពិតទេ',
        )}
      </small>
      {sources[id] && (
        <p>
          {t(
            'Illustrative exercise pending specialist review. See the original source.',
            'លំហាត់គំរូរង់ចាំអ្នកជំនាញពិនិត្យ។ មើលប្រភពដើម។',
          )}{' '}
          <a className="life-link" href={sources[id]} target="_blank" rel="noreferrer">
            {new URL(sources[id]).hostname} ↗
          </a>
        </p>
      )}
      {q && (
        <>
          <h2>
            {id === 'signs' ? (
              <svg width="125" height="110" viewBox="0 0 120 110" role="img" aria-label={q[0]}>
                <path d="M60 8L112 100H8Z" fill="#ffe161" stroke="#dc3636" strokeWidth="8" />
                <text x="60" y="83" textAnchor="middle" fontSize="54" fill="black">
                  {q[0]}
                </text>
              </svg>
            ) : (
              q[0]
            )}
          </h2>
          <div className="life-actions">
            {q.slice(1, 3).map((x, i) => (
              <button
                key={i}
                onClick={() => {
                  if (i === +q[3]) go(step + 1);
                  answer(i === +q[3]);
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </>
      )}
      {quiz[id] && !q && (
        <>
          <h2>✓ {t('Complete', 'រួចរាល់')}</h2>
          {id === 'phone' && (
            <label>
              {t('Practice brightness', 'ហាត់កែពន្លឺ')}
              <div
                style={{ background: '#246cab', padding: 30, filter: 'brightness(' + (v.light || '1') + ')' }}
              >
                🌤️　12:30
              </div>
              <input
                type="range"
                min=".3"
                max="1.5"
                step=".1"
                value={v.light || '1'}
                onChange={(e) => set({ light: e.target.value })}
              />
            </label>
          )}
        </>
      )}
      {id === 'vehicle' &&
        list([
          t('Match seller and ownership documents', 'ផ្ទៀងផ្ទាត់ម្ចាស់ និងឯកសារ'),
          t('Ask about repairs and accidents', 'សួរពីការជួសជុល និងគ្រោះថ្នាក់'),
          t('Request a separate mechanic inspection', 'ស្នើសុំជាងឯករាជ្យពិនិត្យ'),
          t('Request an estimate for upcoming repairs', 'សុំការប៉ាន់ស្មានថ្លៃជួសជុល'),
          t('Confirm transfer steps with authorities', 'សួរអាជ្ញាធរពីការផ្ទេរកម្មសិទ្ធិ'),
        ])}
      {id === 'count' && (
        <>
          <div className="life-actions">
            {[100, 500, 1000, 2000, 5000, 10000].map((x) => (
              <button key={x} onClick={() => send([...chat, String(x)])}>
                ៛ {x} × {chat.filter((c) => c === String(x)).length}
              </button>
            ))}
          </div>
          {field('total', t('Tap notes. Enter the total.', 'ចុចក្រដាសប្រាក់។ បញ្ចូលចំនួនសរុប។'))}
          <button
            disabled={!chat.length}
            onClick={() => answer(amount(v.total) === chat.reduce((a, c) => a + Number(c), 0))}
          >
            {t('Check', 'ពិនិត្យ')}
          </button>
        </>
      )}
      {id === 'storage' && (
        <>
          <h2>{t('Select duplicates to free 150 MB', 'ជ្រើសឯកសារស្ទួនដើម្បីបាន ១៥០ MB')}</h2>
          {list([
            t('Duplicate photo', 'រូបស្ទួន') + ' 10 MB',
            t('Only family video', 'វីដេអូគ្រួសារតែមួយ') + ' 200 MB',
            t('Duplicate download', 'ឯកសារស្ទួន') + ' 140 MB',
          ])}
          <p>{checked.reduce((a, i) => a + [10, 200, 140][i], 0)} MB</p>
          <button onClick={() => answer(!checked.includes(1) && checked.length === 2)}>
            {t('Check selection', 'ពិនិត្យជម្រើស')}
          </button>
        </>
      )}
      {id === 'forms' && (
        <>
          <p>Dara · 1234</p>
          {field('person', t('Name', 'ឈ្មោះ'), 'text')}
          {field('code', t('Example code', 'លេខគំរូ'))}
          <button
            onClick={() =>
              answer(v.person?.trim().toLowerCase() === 'dara' && latin(v.code || '') === '1234')
            }
          >
            {t('Check form', 'ពិនិត្យទម្រង់')}
          </button>
        </>
      )}
      {id === 'payment' && (
        <>
          <h2>{t('Pay Dara 8,000 riel', 'បង់ទៅ Dara ៨០០០ រៀល')}</h2>
          <Result>{paid[[1, 2, 0][step]]}</Result>
          <div className="life-actions">
            {[t('Reject', 'បដិសេធ'), t('Approve', 'បញ្ជាក់')].map((x, i) => (
              <button
                key={x}
                onClick={() => {
                  const ok = (step === 2) === (i === 1);
                  const clue = [
                    t('Amount differs by a zero.', 'ចំនួនប្រាក់ខុសសូន្យមួយ។'),
                    t('Recipient is Sok, not Dara.', 'អ្នកទទួលគឺ សុខ មិនមែន ដារ៉ា។'),
                    t('Both name and amount match.', 'ឈ្មោះ និងចំនួនត្រូវគ្នា។'),
                  ];
                  note((ok ? yes : no) + ' ' + clue[step]);
                  if (ok) go((step + 1) % 3);
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </>
      )}
      {id === 'chat' && (
        <>
          <p>
            {t(
              'Try sending a greeting and two sample attachments. No camera or microphone needed.',
              'សាកផ្ញើសារ និងឯកសារគំរូពីរ។ មិនប្រើកាមេរ៉ា ឬមីក្រូហ្វូនទេ។',
            )}
          </p>
          {chat.map((x, i) => (
            <Result key={i}>{x} ✓</Result>
          ))}
          {field('text', t('Message', 'សារ'), 'text')}
          <div className="life-actions">
            {['➤', '🌅', '🎙️ ▸ 0:04'].map((x, i) => (
              <button
                key={x}
                aria-label={
                  [
                    t('Send practice message', 'ផ្ញើសារសាកល្បង'),
                    t('Sample photo', 'រូបគំរូ'),
                    t('Sample voice note', 'សំឡេងគំរូ'),
                  ][i]
                }
                disabled={!i && !v.text}
                onClick={() => {
                  send([...chat, i ? x : v.text]);
                  set({});
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </>
      )}
      {id === 'map' && (
        <>
          <p>🏠 → {place[step % 3]}</p>
          {field('place', t('Search for a place', 'ស្វែងរកទីកន្លែង'), 'text')}
          <div className="life-actions">
            {place.map(
              (p, i) =>
                p.toLowerCase().includes((v.place || '').toLowerCase()) && (
                  <button
                    key={p}
                    onClick={() => {
                      answer(step % 3 === i);
                      if (step % 3 === i) {
                        set({});
                        go(step + 1);
                      }
                    }}
                  >
                    {['🏫', '🛒', '🏥'][i]} {p}
                  </button>
                ),
            )}
          </div>
          <Result>
            🏠 ━ 🏫 ━ 🛒 ━ 🏥
            <br />
            {t('Places reached', 'ទីតាំងបានទៅដល់')} · {step}
          </Result>
        </>
      )}
      <p role="status">{msg}</p>
      <Actions
        locale={locale}
        clear={() => {
          go(0);
          note('');
          send([]);
          tick([]);
          set({});
        }}
      />
    </>
  );
}

export function Card({ locale, id }: Props) {
  const t = translator(locale),
    { field, v, set } = useFields(),
    [style, paint] = useState(0);
  const meds = id === 'meds',
    contact = id === 'contact';
  const lines = meds
    ? [
        t('Reminder label (avoid personal details)', 'ឈ្មោះរំឭក (កុំបញ្ចូលព័ត៌មានផ្ទាល់ខ្លួន)'),
        t('Date', 'ថ្ងៃ'),
      ]
    : contact
      ? [
          t('Name', 'ឈ្មោះ'),
          t('Contact 1 · name and phone', 'ទំនាក់ទំនង ១ · ឈ្មោះ និងលេខ'),
          t('Contact 2 · name and phone', 'ទំនាក់ទំនង ២ · ឈ្មោះ និងលេខ'),
        ]
      : [t('Shop', 'ហាង'), t('Offer', 'ការផ្ដល់ជូន'), t('Price', 'តម្លៃ')];
  function calendar() {
    const stamp = v[1].replaceAll('-', '') + 'T' + v.time.replace(':', '') + '00';
    const title = (v[0] || 'Reminder').replace(/[\\,;\r\n]/g, ' ');
    const utc = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const file = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Khmer One//Reminder//EN',
      'BEGIN:VEVENT',
      'UID:' + crypto.randomUUID() + '@khmerone',
      'DTSTAMP:' + utc,
      'DTSTART:' + stamp,
      'DURATION:PT5M',
      'SUMMARY:' + title,
      'BEGIN:VALARM',
      'TRIGGER:PT0S',
      'ACTION:DISPLAY',
      'DESCRIPTION:Reminder',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
    a.download = 'Reminder.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <>
      <div className="no-paper">
        {lines.map((x, i) => field(String(i), x, meds && i === 1 ? 'date' : 'text'))}
        {meds ? (
          <>
            <label>
              {t('Local time', 'ម៉ោងតំបន់')}
              <input type="time" value={v.time || ''} onChange={(e) => set({ ...v, time: e.target.value })} />
            </label>
            <p>
              {t(
                'Import the file and verify the one-time alert in your calendar. This site cannot guarantee notifications. It provides no dosing advice.',
                'នាំចូលឯកសារ រួចផ្ទៀងផ្ទាត់ការរំឭកម្ដងក្នុងប្រតិទិន។ គេហទំព័រមិនធានាការជូនដំណឹង និងមិនណែនាំកម្រិតថ្នាំទេ។',
              )}
            </p>
            <button disabled={!v.time || !v[1]} onClick={calendar}>
              {t('Download calendar event', 'ទាញយកព្រឹត្តិការណ៍')}
            </button>
          </>
        ) : (
          <button onClick={() => paint((style + 1) % 3)}>{t('Change colour', 'ប្ដូរពណ៌')}</button>
        )}
      </div>
      <article className={'life-paper paper-style style' + style + (contact ? ' pocket' : ' poster')}>
        <h2>{v[0] || lines[0]}</h2>
        {contact && <b>Emergency · បន្ទាន់</b>}
        <p>{v[1]}</p>
        <strong>{v[2] || v.time}</strong>
      </article>
      <Actions locale={locale} clear={() => set({})} />
    </>
  );
}
