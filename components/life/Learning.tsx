import { useState } from 'react';
import { amount } from '../../lib/life';
import { Field, Result, translator, type Props } from './shared';
export function Maths({ locale }: Props) {
  const t = translator(locale),
    [round, next] = useState(0),
    [worked, explain] = useState(false),
    [guess, write] = useState(''),
    [show, reveal] = useState(false);
  const n = 2 + (Math.floor(round / 5) % 8);
  const problems: [string, string, number][] = [
    [
      t(
        'A notebook costs 2,500 riel. Find the cost of ' + n + ' notebooks.',
        'សៀវភៅមួយក្បាលតម្លៃ ២៥០០ រៀល។ តើ ' + n + ' ក្បាលថ្លៃប៉ុន្មានរៀល?',
      ),
      n + ' × 2500',
      n * 2500,
    ],
    [
      t(
        'Two cups of rice serve four. How many cups serve ' + n * 4 + ' at the same rate?',
        'អង្ករ ២ កែវសម្រាប់ ៤ នាក់។ តើ ' + n * 4 + ' នាក់ត្រូវការប៉ុន្មានកែវតាមសមាមាត្រដដែល?',
      ),
      n * 4 + ' ÷ 4 × 2',
      n * 2,
    ],
    [
      t(
        'A bus travels 40 km each hour. How many kilometres in ' + n + ' hours?',
        'ឡានក្រុងធ្វើដំណើរ ៤០ គីឡូម៉ែត្រក្នុងមួយម៉ោង។ ចុះ ' + n + ' ម៉ោងបានប៉ុន្មានគីឡូម៉ែត្រ?',
      ),
      '40 × ' + n,
      40 * n,
    ],
    [
      t(
        'A grower fills ' + n + ' sacks with 50 kg each. What is the total weight in kg?',
        'កសិករច្រកស្រូវ ' + n + ' បាវ មួយបាវ ៥០ គីឡូក្រាម។ តើទម្ងន់សរុបប៉ុន្មានគីឡូក្រាម?',
      ),
      n + ' × 50',
      n * 50,
    ],
    [
      t(
        'A floor is 4 m wide and ' + n + ' m long. Find its area in square metres.',
        'កម្រាលទទឹង ៤ ម៉ែត្រ បណ្ដោយ ' + n + ' ម៉ែត្រ។ តើផ្ទៃក្រឡាប៉ុន្មានម៉ែត្រការ៉េ?',
      ),
      '4 × ' + n,
      n * 4,
    ],
  ];
  const digits = (x: string) => (locale === 'km' ? x.replace(/[0-9]/g, (d) => '០១២៣៤៥៦៧៨៩'[+d]) : x);
  const hints = [
    t(
      'Draw a notebook for each pupil. Write 2,500 under each and add.',
      'គូរសៀវភៅនីមួយៗ។ សរសេរ ២៥០០ ក្រោមមួយៗ រួចបូក។',
    ),
    t(
      'Make groups of four people. Each group needs two cups.',
      'ចែកមនុស្សជាក្រុមបួននាក់។ មួយក្រុមត្រូវការពីរកែវ។',
    ),
    t(
      'Mark 40 km for each hour on a line. Count the jumps.',
      'គូស ៤០ គីឡូម៉ែត្រសម្រាប់មួយម៉ោង។ រាប់ចំនួនជំហាន។',
    ),
    t('Add 50 kg once for each sack.', 'បូក ៥០ គីឡូក្រាមសម្រាប់បាវនីមួយៗ។'),
    t(
      'Draw rows of four squares. Each row is one metre long along the floor.',
      'គូរជួរការេបួន។ មួយជួរតំណាងឱ្យមួយម៉ែត្រតាមបណ្ដោយ។',
    ),
  ];
  const [prompt, formula, answer] = problems[round % 5];
  return (
    <>
      <div className="no-paper">
        <h2>{digits(prompt)}</h2>
        <Field
          label={t('Your answer', 'ចម្លើយអ្នក')}
          value={guess}
          set={(s) => {
            write(s);
            explain(false);
            reveal(false);
          }}
        />
        <div className="life-actions">
          <button disabled={!guess.trim()} onClick={() => reveal(true)}>
            {t('Check', 'ផ្ទៀងផ្ទាត់')}
          </button>
          <button
            onClick={() => {
              explain(false);
              next((round + 1) % 40);
              write('');
              reveal(false);
            }}
          >
            {t('Next', 'បន្ទាប់')} →
          </button>
        </div>
        {show && (
          <Result>
            {amount(guess) === answer
              ? t('Correct!', 'ត្រឹមត្រូវ!')
              : t('Try again. ', 'សាកម្ដងទៀត។ ') + hints[round % 5]}
            {amount(guess) !== answer && !worked && (
              <button onClick={() => explain(true)}>{t('Show steps', 'បង្ហាញជំហាន')}</button>
            )}
            {(amount(guess) === answer || worked) && <strong>{digits(formula + ' = ' + answer)}</strong>}
          </Result>
        )}
        <button
          className="quiet"
          onClick={() => {
            document.body.classList.add('math-student');
            window.print();
            document.body.classList.remove('math-student');
          }}
        >
          {t('Print student copy', 'បោះពុម្ពច្បាប់សិស្ស')}
        </button>
        <button className="quiet" onClick={() => window.print()}>
          {t('Print five problems + answer key', 'បោះពុម្ពចំណោទប្រាំ និងចម្លើយ')}
        </button>
      </div>
      <div className="paper-only">
        <ol>
          {problems.map(([q]) => (
            <li key={q}>
              {digits(q)}
              <br />
              __________________
            </li>
          ))}
        </ol>
        <div className="life-paper math-key">
          {problems.map(([, f, a], i) => (
            <p key={i}>{digits(i + 1 + '. ' + f + ' = ' + a)}</p>
          ))}
        </div>
      </div>
    </>
  );
}
export function Scam({ locale }: Props) {
  const t = translator(locale),
    [index, next] = useState(0),
    [choice, choose] = useState(-1),
    [points, score] = useState(0);
  const rounds: [string, string, string, number, string][] = [
    [
      t('A buyer shows a screenshot and asks for your goods.', 'អ្នកទិញបង្ហាញរូបថតអេក្រង់ រួចសុំយកទំនិញ។'),
      t('Trust the image', 'ជឿរូបភាព'),
      t('Check your own account first', 'ពិនិត្យគណនីខ្លួនឯងសិន'),
      1,
      t(
        'An image can be edited. Confirm the payment independently.',
        'រូបអាចកែបាន។ ផ្ទៀងផ្ទាត់ការទូទាត់ដោយខ្លួនឯង។',
      ),
    ],
    [
      t(
        'A recruiter wants an urgent deposit before an interview.',
        'អ្នកជ្រើសរើសបុគ្គលិកសុំប្រាក់កក់បន្ទាន់មុនសម្ភាសន៍។',
      ),
      t('Pause and verify with the employer separately', 'ផ្អាក ហើយសួរនិយោជកដោយផ្ទាល់'),
      t('Pay to reserve the place', 'បង់ប្រាក់ដើម្បីកក់កន្លែង'),
      0,
      t(
        'Urgency can discourage careful checks. Use a known employer contact.',
        'ភាពបន្ទាន់អាចធ្វើឱ្យខ្វះការពិនិត្យ។ ប្រើទំនាក់ទំនងនិយោជកដែលអ្នកស្គាល់។',
      ),
    ],
    [
      t('A message asks for a sign-in code to release a prize.', 'សារសុំលេខកូដចូលគណនីដើម្បីប្រគល់រង្វាន់។'),
      t('Keep the code private', 'រក្សាលេខកូដជាសម្ងាត់'),
      t('Send the code', 'ផ្ញើលេខកូដ'),
      0,
      t('A sign-in code could give someone access to your account.', 'លេខកូដអាចឱ្យអ្នកដទៃចូលគណនីអ្នក។'),
    ],
    [
      t(
        'A QR sticker covers the usual payment code. The name differs.',
        'ស្ទីកគ័រ QR បិទលើលេខកូដទូទាត់ចាស់។ ឈ្មោះខុសគ្នា។',
      ),
      t('Approve anyway', 'បញ្ជាក់បង់ប្រាក់'),
      t('Stop and check the recipient with the seller', 'ឈប់ ហើយសួរអ្នកលក់ពីឈ្មោះអ្នកទទួល'),
      1,
      t('Check both recipient and amount before approving.', 'ពិនិត្យអ្នកទទួល និងចំនួនប្រាក់មុនបញ្ជាក់។'),
    ],
    [
      t(
        'A link warns your account will close in five minutes.',
        'តំណមួយព្រមានថាគណនីអ្នកនឹងបិទក្នុងប្រាំនាទី។',
      ),
      t('Open the official app yourself', 'បើកកម្មវិធីផ្លូវការដោយខ្លួនឯង'),
      t('Sign in through the message', 'ចូលតាមតំណក្នុងសារ'),
      0,
      t('A familiar logo can appear on a fake website.', 'គេហទំព័រក្លែងក្លាយអាចប្រើរូបសញ្ញាដែលអ្នកស្គាល់។'),
    ],
  ];
  const [q, a, b, correct, why] = rounds[index];
  return (
    <>
      <small>
        {index + 1} / {rounds.length} · {t('Practice only', 'សម្រាប់ហាត់ប៉ុណ្ណោះ')}
      </small>
      <h2>{q}</h2>
      <div className="life-actions">
        {[a, b].map((s, i) => (
          <button
            key={i}
            disabled={choice !== -1}
            aria-pressed={choice === i}
            onClick={() => {
              choose(i);
              if (i === correct) score(points + 1);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {choice !== -1 && (
        <>
          <Result>
            {choice === correct ? t('Good choice', 'ជម្រើសល្អ') : t('Safer option', 'ជម្រើសមានសុវត្ថិភាពជាង')}
            <strong>{[a, b][correct]}</strong>
            {why}
            <p>
              {t('Score', 'ពិន្ទុ')} {points} / {index + 1}
            </p>
          </Result>
          <button
            onClick={() => {
              if (index === rounds.length - 1) score(0);
              next((index + 1) % rounds.length);
              choose(-1);
            }}
          >
            {index === rounds.length - 1 ? t('Start again', 'ចាប់ផ្ដើមឡើងវិញ') : t('Next', 'បន្ទាប់')}
          </button>
        </>
      )}
    </>
  );
}
export function Together({ locale, id }: Props) {
  const t = translator(locale),
    read = id === 'reading',
    [i, next] = useState(0),
    [step, go] = useState(0);
  const items = read
    ? [
        [
          t('The missing sandal', 'ស្បែកជើងដែលបាត់'),
          t('Where would you look first?', 'តើអ្នករកនៅឯណាមុនគេ?'),
          t(
            'After the rain, Dara found only one sandal at the door. A trail of muddy paw prints led to the mango tree. Under it, a puppy slept on the other sandal.',
            'ក្រោយភ្លៀង ដារាឃើញស្បែកជើងតែម្ខាងនៅមាត់ទ្វារ។ ស្នាមជើងសត្វប្រឡាក់ភក់នាំទៅដល់ដើមស្វាយ។ នៅក្រោមដើមឈើ កូនឆ្កែដេកលើស្បែកជើងម្ខាងទៀត។',
          ),
          t('Retell the story. Which clue helped Dara?', 'និទានឡើងវិញ។ តើតម្រុយអ្វីជួយដារា?'),
        ],
        [
          t('The last seed', 'គ្រាប់ចុងក្រោយ'),
          t('What could happen to a dropped seed?', 'តើគ្រាប់ដែលជ្រុះអាចទៅជាយ៉ាងណា?'),
          t(
            'Sokha planted beans in three pots. One seed fell by the water jar. A week later, four green shoots appeared. The tallest grew beside the jar.',
            'សុខាដាំសណ្ដែកក្នុងផើងបី។ មួយគ្រាប់ធ្លាក់ក្បែរពាងទឹក។ មួយសប្ដាហ៍ក្រោយ មានពន្លកបៃតងបួន។ ពន្លកខ្ពស់បំផុតដុះក្បែរពាង។',
          ),
          t('Draw all four shoots. Explain the extra one.', 'គូរពន្លកទាំងបួន។ ពន្យល់ពីពន្លកដែលលើសមួយ។'),
        ],
        [
          t('A paper bridge', 'ស្ពានក្រដាស'),
          t('Can paper carry a pencil?', 'ក្រដាសអាចទ្រខ្មៅដៃបានទេ?'),
          t(
            'Maly laid paper across two books. Her pencil bent the paper. She folded the paper like a fan and tried again. This time it held two pencils.',
            'ម៉ាលីដាក់ក្រដាសឆ្លងពីសៀវភៅមួយទៅមួយ។ ខ្មៅដៃធ្វើឱ្យក្រដាសកោង។ នាងបត់ក្រដាសដូចផ្លិត រួចសាកម្ដងទៀត។ លើកនេះវាទ្រខ្មៅដៃបានពីរ។',
          ),
          t(
            'What changed between the two tests? Tell the story backwards.',
            'តើមានអ្វីផ្លាស់ប្ដូរ? និទានពីចុងទៅដើម។',
          ),
        ],
      ]
    : [
        [
          t('Family market', 'ផ្សារគ្រួសារ'),
          t('Choose three household items.', 'ជ្រើសរើសរបស់ប្រើបីមុខ។'),
          t(
            'Give each a pretend price. Take turns buying with paper money.',
            'ដាក់តម្លៃសន្មត។ ប្ដូរវេនគ្នាទិញដោយប្រើលុយក្រដាសក្លែង។',
          ),
          t('How did you check the change?', 'តើអ្នកផ្ទៀងផ្ទាត់ប្រាក់អាប់ដោយរបៀបណា?'),
        ],
        [
          t('Sound map', 'ផែនទីសំឡេង'),
          t('Sit together and listen for one minute.', 'អង្គុយស្ដាប់ជាមួយគ្នាមួយនាទី។'),
          t(
            'Draw yourself in the centre. Mark each sound near or far.',
            'គូរខ្លួនឯងចំកណ្ដាល។ គូសទីតាំងសំឡេងជិត ឬឆ្ងាយ។',
          ),
          t('Which sound did only one person hear?', 'តើសំឡេងណាដែលឮតែម្នាក់?'),
        ],
        [
          t('Build a bridge', 'សង់ស្ពាន'),
          t('Find paper, two books and pencils.', 'រកក្រដាស សៀវភៅពីរ និងខ្មៅដៃ។'),
          t(
            'Bridge the books with paper. Count pencils supported before and after folding the paper.',
            'ដាក់ក្រដាសឆ្លងសៀវភៅទាំងពីរ។ រាប់ខ្មៅដៃដែលវាអាចទ្របានមុន និងក្រោយបត់។',
          ),
          t('Which shape held more? Why?', 'តើរាងណាទ្របានច្រើនជាង? ហេតុអ្វី?'),
        ],
        [
          t('Family history', 'ប្រវត្តិគ្រួសារ'),
          t('Ask an elder about a childhood game.', 'សួរចាស់ទុំពីល្បែងកាលនៅក្មេង។'),
          t('Learn the rules and teach someone else.', 'រៀនច្បាប់លេង ហើយបង្រៀនអ្នកផ្សេង។'),
          t('How is it like games today?', 'តើវាស្រដៀងនឹងល្បែងសព្វថ្ងៃយ៉ាងដូចម្ដេច?'),
        ],
      ];
  return (
    <>
      <div className="life-actions">
        {items.map(([name], j) => (
          <button
            key={j}
            aria-pressed={i === j}
            onClick={() => {
              next(j);
              go(0);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <Result>
        {step + 1} / 3<strong>{items[i][0]}</strong>
        {items[i][step + 1]}
      </Result>
      <div className="life-actions">
        <button disabled={!step} onClick={() => go(step - 1)}>
          ← {t('Back', 'ថយក្រោយ')}
        </button>
        <button
          onClick={() => {
            if (step === 2) next((i + 1) % items.length);
            go((step + 1) % 3);
          }}
        >
          {step === 2 ? t('Try another', 'សាកមួយទៀត') : t('Continue', 'បន្ត')} →
        </button>
      </div>
    </>
  );
}
