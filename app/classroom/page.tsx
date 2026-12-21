'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Printer,
  Presentation,
  ChevronRight,
  School,
  Lightbulb,
  Link2,
  CheckCircle,
  Timer,
  Users,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { toolkitUnits } from '@/data/teacherToolkit';
import { PortalHeader } from '@/components/PortalHeader';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { apps, gradeLabels } from '@/data/apps';
import { directoryCategories } from '@/lib/directory-categories';
import { directoryMeta, filterDirectory, initialFilters } from '@/lib/directory';
import { getPractice } from '@/data/phase3';
import paired from '@/data/class-prompts.json';
import starters from '@/data/classroom.json';
import { courseLevels, pack, featuredTeachers, phones } from '@/lib/classroom';
import { Speak } from '@/components/life/Speech';
import { practiceHref } from '@/lib/practice';
import { markDirectoryReturn, readDirectoryReturn } from '@/lib/directory-navigation';
import './room.css';

const fallback = 'teacher-toolkit';
const topic = (id: string) => apps.find((a) => a.id === id) || apps.find((a) => a.id === fallback)!;
const times = [10, 15, 30, 45, 60];
const paths = [
  ['learning-dictionary', 'virtual-microscope', 'body-works'],
  ['teacher-toolkit', 'learning-speaking', 'learning-quiz-maker'],
  ['life-math', 'life-market', 'life-receipt'],
  ['life-phone', 'life-chat', 'life-payment'],
  ['life-irrigation', 'life-harvest', 'life-costs'],
  ['atlas-geometry', 'science-measurement', 'spreadsheet-practice'],
];
const initial = { id: fallback, teacher: true, minutes: 45, grade: 7, people: 32 };
function url(cfg: typeof initial) {
  return (
    '/classroom?' +
    new URLSearchParams({
      tool: cfg.id,
      role: cfg.teacher ? 'teacher' : 'student',
      minutes: String(cfg.minutes),
      grade: String(cfg.grade),
      size: String(cfg.people),
    }).toString()
  );
}
function read() {
  const p = new URLSearchParams(location.search),
    num = (k: string, min: number, max: number, f: number) => {
      const n = Number(p.get(k));
      return Number.isInteger(n) && n >= min && n <= max ? n : f;
    };
  const teacher = p.get('role') !== 'student';
  return {
    teacher,
    id: topic(p.get('tool') || (teacher ? fallback : 'life-math')).id,
    minutes: times.includes(Number(p.get('minutes'))) ? Number(p.get('minutes')) : teacher ? 45 : 15,
    grade: num('grade', 1, 12, 7),
    people: num('size', 1, 80, 32),
  };
}
function Code({ value }: { value: string }) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    const target = node.current;
    target?.replaceChildren();
    import('@zxing/browser')
      .then(({ BrowserQRCodeSvgWriter }) => {
        if (active && target) {
          const svg = new BrowserQRCodeSvgWriter().write(location.origin + value, 200, 200);
          target.replaceChildren(svg);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value]);
  return <div className="room-code" aria-hidden ref={node} />;
}
function Clock({ mins, km }: { mins: number; km: boolean }) {
  const [left, setLeft] = useState(mins * 60),
    [end, start] = useState(0);
  useEffect(() => {
    if (!end) return;
    const interval = setInterval(() => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(n);
      if (n === 0) start(0);
    }, 250);
    return () => clearInterval(interval);
  }, [end]);
  return (
    <div className="room-clock">
      <strong role="timer">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </strong>
      <button disabled={!left} onClick={() => start(end ? 0 : Date.now() + left * 1000)}>
        {end ? (km ? 'ផ្អាក' : 'Pause') : km ? 'ចាប់ផ្ដើម' : 'Start'}
      </button>
      <button
        onClick={() => {
          start(0);
          setLeft(mins * 60);
        }}
        aria-label={km ? 'កំណត់ឡើងវិញ' : 'Reset timer'}
      >
        <RotateCcw />
      </button>
      <span role="status">{left === 0 && (km ? 'ដល់ម៉ោងហើយ' : 'Time is up')}</span>
    </div>
  );
}
export default function Room() {
  const settings = usePortalSettings(),
    l = settings.locale,
    km = l === 'km',
    t = (en: string, kh: string) => (km ? kh : en);
  const [cfg, config] = useState(initial),
    [query, search] = useState(''),
    [cat, filter] = useState('all'),
    [picker, pick] = useState(false);
  const [project, projector] = useState(false),
    [stage, move] = useState(0),
    [answer, reveal] = useState(false),
    [hint, help] = useState(0),
    [level, levelSet] = useState(0),
    [share, sharing] = useState(false),
    [copied, copy] = useState(false),
    [text, edit] = useState(''),
    [finished, finish] = useState(false);
  const [back, returnTo] = useState('');
  const header = useRef<HTMLHeadingElement>(null);
  function reset() {
    reveal(false);
    move(0);
    help(0);
    edit('');
    finish(false);
    sharing(false);
    copy(false);
    levelSet(0);
    projector(false);
    pick(false);
  }
  useEffect(() => {
    const sync = () => {
      returnTo(readDirectoryReturn()?.href || '');
      config(read());
      reset();
    };
    const frame = requestAnimationFrame(sync);
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        projector(false);
        reveal(false);
      }
    };
    addEventListener('popstate', sync);
    addEventListener('keydown', escape);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('popstate', sync);
      removeEventListener('keydown', escape);
    };
  }, []);
  function change(p: Partial<typeof cfg>) {
    const next = { ...cfg, ...p };
    const replace = !p.id && p.teacher === undefined;
    if (replace) history.replaceState(history.state, '', url(next));
    else {
      history.pushState(history.state, '', url(next));
      reset();
      window.scrollTo(0, 0);
      requestAnimationFrame(() => header.current?.focus());
    }
    config(next);
    copy(false);
    reveal(false);
  }
  const { teacher, id, minutes, grade, people } = cfg,
    a = topic(id),
    lesson = getPractice(id),
    custom = starters[id as keyof typeof starters],
    i = km ? 1 : 0;
  const task =
      id === fallback
        ? t(
            'Show that one half and two quarters cover the same amount. Use two equal paper strips.',
            'បង្ហាញថាមួយភាគពីរ និងពីរភាគបួនមានទំហំស្មើគ្នា។ ប្រើក្រដាសស្មើគ្នាពីរសន្លឹក។',
          )
        : custom?.[0][i] || lesson?.task[i] || a.tagline[l],
    model =
      id === fallback
        ? t(
            'One of two equal pieces matches two of four smaller pieces. The whole strip must be the same size.',
            'មួយក្នុងពីរចំណែកស្មើនឹងពីរក្នុងបួនចំណែកតូច។ ក្រដាសទាំងពីរត្រូវមានទំហំស្មើគ្នា។',
          )
        : custom?.[1][i] || lesson?.model[i] || a.description[l];
  const concept = lesson?.concept[i] || a.tagline[l],
    meta = directoryMeta(a),
    catName = directoryCategories.find((c) => c.id === meta.categories[0])!;
  const choices = filterDirectory(apps, { ...initialFilters, q: query }, []).filter(
    (x) =>
      cat === 'all' ||
      (cat === 'phones'
        ? phones.includes(x.id)
        : directoryMeta(x).categories.includes(cat as typeof catName.id)),
  );
  const flow = phones.includes(id)
    ? phones
    : paths.find((x) => x.includes(id)) || [
        id,
        ...apps
          .filter((x) => x.id !== id && directoryMeta(x).categories[0] === catName.id)
          .slice(0, 2)
          .map((x) => x.id),
      ];
  const focus = Math.max(2, Math.round(minutes / 5)),
    work = minutes - focus * 2;
  const stepNames = [t('Predict', 'ទាយ'), t('Try together', 'សាកជាមួយគ្នា'), t('Explain', 'ពន្យល់')];
  const compare =
    meta.categories.includes('work-money-skills') || meta.categories.includes('science-math-computing');
  const pair = paired[id as keyof typeof paired]?.[i];
  const short =
    pair || t('What do you already know? Draw or say one idea.', 'តើអ្នកដឹងអ្វីខ្លះ? គូរ ឬនិយាយគំនិតមួយ។');
  const exit = compare
    ? t(
        'Change one value or condition. How would the result change? Explain why.',
        'ប្ដូរតម្លៃ ឬលក្ខខណ្ឌមួយ។ តើលទ្ធផលផ្លាស់ប្ដូរយ៉ាងណា? ពន្យល់មូលហេតុ។',
      )
    : t(
        'Give a different example. What detail supports your answer?',
        'ផ្ដល់ឧទាហរណ៍ផ្សេងមួយ។ តើព័ត៌មានណាគាំទ្រចម្លើយអ្នក?',
      );
  const prompts = [short, task, exit],
    duration = [focus, work, focus];
  const sharePath = url({ ...cfg, teacher: false });
  const print = (key: boolean) => {
    document.body.classList.toggle('print-key', key);
    window.print();
    document.body.classList.remove('print-key');
  };
  const examples = id === fallback ? [] : lesson?.questions || [];
  const quick = teacher
    ? featuredTeachers
    : [
        'life-math',
        'learning-stories',
        'virtual-microscope',
        'learning-speaking',
        'learning-labs',
        'atlas-geometry',
        'life-phone',
        'vocabulary-review',
      ];
  const number = (v: number) => (km ? String(v).replace(/[0-9]/g, (d) => '០១២៣៤៥៦៧៨៩'[+d]) : String(v));
  const title = teacher ? t('Teacher desk', 'តុគ្រូ') : t('Student practice', 'លំហាត់សិស្ស');
  const link = a.url || '/';
  if (!settings.ready)
    return (
      <main className="room wrap" id="main" aria-busy="true">
        <p>Khmer One · ថ្នាក់រៀន · Classroom…</p>
      </main>
    );
  if (project)
    return (
      <main id="main" className="room room-show" lang={l}>
        <nav>
          <button
            onClick={() => {
              projector(false);
              reveal(false);
            }}
          >
            ← {title}
          </button>
          <button onClick={() => sharing(!share)}>{t('Join on a phone', 'ចូលតាមទូរស័ព្ទ')} · QR</button>
        </nav>
        {share && (
          <div className="room-share">
            <Code value={sharePath} />
            <a href={sharePath}>{sharePath}</a>
          </div>
        )}
        <span>
          {a.title[l]} · {stage + 1}/3 · {stepNames[stage]}
        </span>
        <h1>{prompts[stage]}</h1>
        {stage === 1 && (
          <>
            <button aria-pressed={answer} onClick={() => reveal(!answer)}>
              {answer ? t('Hide example', 'លាក់ឧទាហរណ៍') : t('Show model answer', 'បង្ហាញចម្លើយគំរូ')}
            </button>
            {answer && <p>{model}</p>}
          </>
        )}
        <Clock key={stage} mins={duration[stage]} km={km} />
        <nav>
          {stepNames.map((n, j) => (
            <button
              key={j}
              aria-pressed={stage === j}
              onClick={() => {
                move(j);
                reveal(false);
              }}
            >
              {j + 1}. {n}
            </button>
          ))}
        </nav>
      </main>
    );
  return (
    <div className="site-shell">
      <PortalHeader settings={settings} />
      <main className="room wrap" id="main" lang={l}>
        <nav>
          <a
            href={back || '/'}
            onClick={() => {
              if (back) markDirectoryReturn();
            }}
          >
            ← {back ? t('Back to results', 'ត្រឡប់ទៅលទ្ធផល') : t('Home', 'ដើម')}
          </a>
          <button aria-pressed={teacher} onClick={() => change({ teacher: true })}>
            <School />
            {t('Teach', 'បង្រៀន')}
          </button>
          <button aria-pressed={!teacher} onClick={() => change({ teacher: false })}>
            <BookOpen />
            {t('Practise', 'ហាត់')}
          </button>
        </nav>
        <div className="room-banner">
          <div>
            <small>
              {title}　/　{catName.label[l]}
            </small>
            <h1 ref={header} tabIndex={-1}>
              {a.title[l]}
            </h1>
            <span>
              {courseLevels(a)
                .map((g) => gradeLabels[g][l])
                .join(' · ')}
            </span>
          </div>
          <button aria-expanded={picker} onClick={() => pick(!picker)}>
            {t('Choose an activity', 'ជ្រើសសកម្មភាព')} · {apps.length}
          </button>
        </div>
        {picker && (
          <section className="room-pane">
            <div className="room-fields">
              <label>
                {t('Search', 'ស្វែងរក')}
                <input type="search" value={query} onChange={(e) => search(e.target.value)} />
              </label>
              <label>
                {t('Category', 'ប្រភេទ')}
                <select value={cat} onChange={(e) => filter(e.target.value)}>
                  <option value="all">{t('All activities', 'គ្រប់សកម្មភាព')}</option>
                  <option value="phones">{t('Phone skills', 'ជំនាញទូរស័ព្ទ')}</option>
                  {directoryCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label[l]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p role="status">
              {choices.length} {t('activities', 'សកម្មភាព')}
            </p>
            <div className="room-picks">
              {choices.map((x) => (
                <button key={x.id} aria-pressed={x.id === id} onClick={() => change({ id: x.id })}>
                  {x.title[l]}
                </button>
              ))}
            </div>
          </section>
        )}
        <div className="room-grid">
          <section className="room-pane">
            <small>
              {teacher
                ? t('Lesson plan · one device per group', 'ផែនការមេរៀន · ឧបករណ៍មួយក្នុងមួយក្រុម')
                : t('Start here · think before checking', 'ចាប់ផ្ដើមនៅទីនេះ · គិតមុនពិនិត្យ')}
            </small>
            {teacher ? (
              <>
                <h2>{task}</h2>
                <div className="room-fields">
                  <label>
                    {t('Grade', 'ថ្នាក់')}
                    <select value={grade} onChange={(e) => change({ grade: +e.target.value })}>
                      {Array.from({ length: 12 }, (_, n) => (
                        <option key={n} value={n + 1}>
                          {number(n + 1)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('Minutes', 'នាទី')}
                    <select value={minutes} onChange={(e) => change({ minutes: +e.target.value })}>
                      {times.map((n) => (
                        <option key={n} value={n}>
                          {number(n)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('Learners', 'សិស្ស')}
                    <select value={people} onChange={(e) => change({ people: +e.target.value })}>
                      {Array.from({ length: 80 }, (_, n) => (
                        <option key={n} value={n + 1}>
                          {number(n + 1)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p>
                  <Users /> {t('Groups of up to four', 'ក្រុមរហូតដល់បួននាក់')} ·{' '}
                  {number(Math.ceil(people / 4))}{' '}
                  {t(
                    'groups. Swap the reader, recorder, speaker and checker roles.',
                    'ក្រុម។ ប្ដូរវេនអ្នកអាន កត់ត្រា និយាយ និងពិនិត្យ។',
                  )}
                </p>
                <nav>
                  <button
                    className="go"
                    onClick={() => {
                      sharing(false);
                      projector(true);
                      reveal(false);
                      move(0);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <Presentation />
                    {t('Project lesson', 'បញ្ចាំងមេរៀន')}
                  </button>
                  <button onClick={() => sharing(!share)}>
                    <Link2 />
                    {t('Share activity', 'ចែករំលែកសកម្មភាព')}
                  </button>
                </nav>
                {share && (
                  <div className="room-share">
                    <Code value={sharePath} />
                    <a href={sharePath}>{sharePath}</a>
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(location.origin + sharePath);
                          copy(true);
                        } catch {
                          window.prompt(t('Copy link', 'ចម្លងតំណ'), location.origin + sharePath);
                        }
                      }}
                    >
                      {copied ? '✓ ' : ''}
                      {t('Copy student link', 'ចម្លងតំណសិស្ស')}
                    </button>
                  </div>
                )}
                <ol>
                  {prompts.map((p, j) => (
                    <li key={j}>
                      <b>
                        {stepNames[j]} · {number(duration[j])} {t('min', 'នាទី')}
                      </b>
                      <p>{p}</p>
                    </li>
                  ))}
                </ol>
                <details>
                  <summary>{t('Teacher notes & sample answer', 'កំណត់ត្រាគ្រូ និងចម្លើយគំរូ')}</summary>
                  <p>{concept}</p>
                  <p>{model}</p>
                  <p>
                    {t(
                      'Check for a clear claim, one relevant detail and an explanation.',
                      'ពិនិត្យគំនិតច្បាស់ ព័ត៌មានគាំទ្រមួយ និងការពន្យល់។',
                    )}
                  </p>
                </details>
                <nav>
                  <button onClick={() => print(false)}>
                    <Printer />
                    {t('Student copy', 'ច្បាប់សិស្ស')}
                  </button>
                  <button onClick={() => print(true)}>
                    {t('Teacher copy + key', 'ច្បាប់គ្រូ និងចម្លើយ')}
                  </button>
                </nav>
                <p className="fine">
                  {t(
                    'Planning estimates. Adjust the wording for your class. Use fictional details only.',
                    'ផែនការគំរូ។ កែពាក្យឱ្យសមនឹងថ្នាក់។ ប្រើតែព័ត៌មានគំរូ។',
                  )}
                </p>
              </>
            ) : (
              <>
                {pair && <p>{pair}</p>}
                <h2>{task}</h2>
                <Speak locale={l} text={task} />
                <nav>
                  {[t('Simple', 'សាមញ្ញ'), t('Details', 'លម្អិត'), t('Challenge', 'កម្រិតខ្ពស់')].map(
                    (x, j) => (
                      <button key={j} aria-pressed={level === j} onClick={() => levelSet(j)}>
                        {x}
                      </button>
                    ),
                  )}
                </nav>
                <p>
                  {
                    [
                      a.tagline[l],
                      concept === a.tagline[l]
                        ? t(
                            'Work with a partner. One person draws or lists the steps. The other checks the order and explains one decision.',
                            'ធ្វើការជាគូ។ ម្នាក់គូរ ឬសរសេរជំហាន។ ម្នាក់ទៀតពិនិត្យលំដាប់ និងពន្យល់ជម្រើសមួយ។',
                          )
                        : concept,
                      exit,
                    ][level]
                  }
                </p>
                <label>
                  {t(
                    'Your idea · cleared on leaving. Use sample information.',
                    'គំនិតអ្នក · លុបពេលចាកចេញ។ ប្រើព័ត៌មានគំរូ។',
                  )}
                  <textarea
                    autoComplete="off"
                    rows={3}
                    maxLength={1200}
                    value={text}
                    onChange={(e) => edit(e.target.value)}
                  />
                </label>
                <nav>
                  <button onClick={() => help((hint + 1) % 3)}>
                    <Lightbulb />
                    {t('Rasmey’s hint', 'តម្រុយរបស់រស្មី')}
                  </button>
                  <button onClick={() => reveal(!answer)}>
                    {answer ? t('Hide model', 'លាក់គំរូ') : t('Compare my answer', 'ប្រៀបធៀបចម្លើយ')}
                  </button>
                </nav>
                <div role="status">
                  {hint > 0 && <p>{hint === 1 ? short : concept}</p>}
                  {answer && (
                    <>
                      <h3>{t('One possible answer', 'ចម្លើយគំរូ')}</h3>
                      <p>{model}</p>
                      <p>{exit}</p>
                      <button
                        onClick={() => {
                          finish(true);
                          reveal(false);
                          help(0);
                        }}
                      >
                        <CheckCircle />
                        {t('I can explain it', 'ខ្ញុំអាចពន្យល់បាន')}
                      </button>
                    </>
                  )}
                  {finished && (
                    <p>
                      ✓{' '}
                      {t(
                        'Self-check complete. Try a related activity below.',
                        'បានពិនិត្យខ្លួនឯង។ សាកសកម្មភាពបន្ទាប់។',
                      )}
                    </p>
                  )}
                </div>
                <button onClick={() => print(false)}>
                  <Printer />
                  {t('Print worksheet', 'បោះពុម្ពសន្លឹកកិច្ចការ')}
                </button>
              </>
            )}
          </section>
          <aside>
            <section className="room-pane">
              <h2>{t('Use the tool', 'ប្រើឧបករណ៍')}</h2>
              <p>{pack(a, km)}</p>
              {(a.guideProvider || meta.external) && (
                <p>
                  {t(
                    'Check the provider, permissions and data cost first. You can do the activity on paper without an account.',
                    'ពិនិត្យអ្នកផ្ដល់សេវា សិទ្ធិ និងថ្លៃអ៊ីនធឺណិត។ អាចហាត់លើក្រដាសដោយគ្មានគណនី។',
                  )}
                </p>
              )}
              {meta.external && <p>{new URL(link).hostname}</p>}
              <a className="go" href={link} target="_blank" rel="noopener noreferrer">
                {a.title[l]} ↗
              </a>
              {lesson && <a href={practiceHref(id)}>{t('Guided practice', 'លំហាត់មានការណែនាំ')} →</a>}
              <a href="/offline-guide">{t('Offline guide', 'ការប្រើក្រៅបណ្ដាញ')}</a>
            </section>
            {teacher && (
              <section className="room-pane">
                <details open={id === fallback}>
                  <summary>{t('Editable worksheet starters', 'គំរូសន្លឹកកិច្ចការ')}</summary>
                  <p>
                    {t(
                      'Uses your local Toolkit draft. Export current changes first. Minimum 30 min.',
                      'ប្រើសេចក្តីព្រាងក្នុងឧបករណ៍គ្រូ។ នាំចេញការកែប្រែជាមុន។ យ៉ាងតិច ៣០ នាទី។',
                    )}
                  </p>
                  {toolkitUnits.map((u) => (
                    <a
                      key={u.id}
                      href={
                        '/teacher-toolkit?kind=worksheet&unit=' +
                        u.id +
                        '&grade=' +
                        grade +
                        '&size=' +
                        people +
                        '&minutes=' +
                        Math.max(30, minutes)
                      }
                    >
                      {u.title[l]} →
                    </a>
                  ))}
                </details>
              </section>
            )}
            <section className="room-pane">
              <h3>{t('Connect activities', 'ភ្ជាប់សកម្មភាព')}</h3>
              {flow
                .filter((k) => k !== id)
                .map((k) => (
                  <a key={k} href={url({ ...cfg, id: k })}>
                    {topic(k).title[l]} <ChevronRight />
                  </a>
                ))}
              {teacher && (
                <>
                  <h3>{t('Classroom tools', 'ឧបករណ៍ក្នុងថ្នាក់')}</h3>
                  <a href="/classroom-tools">
                    <Timer />
                    {t('Timer & teams', 'នាឡិកា និងក្រុម')}
                  </a>
                  <a href="/everyday/class">{t('Attendance & marks', 'វត្តមាន និងពិន្ទុ')}</a>
                  <a href="/?saved=1">{t('Saved lessons', 'មេរៀនបានរក្សា')}</a>
                </>
              )}
            </section>
          </aside>
        </div>
        <details>
          <summary>{t('Using a shared phone?', 'ប្រើទូរស័ព្ទរួម?')}</summary>
          <p>
            {t(
              'Use an alias. These responses disappear on reload. A shared tab hides Saved, pins, Teacher Toolkit and Learning Studio drafts and blocks daily record storage. Your old copies remain. Downloads, browser history, progress and other tools may persist.',
              'ប្រើឈ្មោះក្លែងក្លាយ។ ចម្លើយបាត់ពេលផ្ទុកឡើងវិញ។ ផ្ទាំងរួមលាក់បញ្ជី និងសេចក្តីព្រាងគ្រូ និងមិនរក្សាកំណត់ត្រាប្រចាំថ្ងៃ។ ឯកសារចាស់ ប្រវត្តិ ការទាញយក និងវឌ្ឍនភាពអាចនៅសល់។',
            )}
          </p>
          <button
            onClick={() => {
              try {
                sessionStorage.setItem('ko-shared', '1');
                location.reload();
              } catch {
                alert(t('Tab storage unavailable', 'មិនអាចរក្សាទិន្នន័យបាន'));
              }
            }}
          >
            {t('Start shared session', 'ចាប់ផ្តើមប្រើរួម')}
          </button>
        </details>
        <a className="room-link" href="/everyday#community-practice">
          {t('Facilitator checklist', 'បញ្ជីសម្រាប់អ្នកសម្របសម្រួល')}
        </a>
        <h2>{t('Quick picks', 'ជម្រើសរហ័ស')}</h2>
        <div className="room-picks">
          {quick.map((k) => (
            <button key={k} onClick={() => change({ id: k })}>
              {topic(k).title[l]} <ArrowRight />
            </button>
          ))}
        </div>
        <p className="fine">
          {t(
            'Khmer drafts await teacher review. Use this for practice only. Verify health, safety and public information with qualified local sources.',
            'អត្ថបទខ្មែររង់ចាំគ្រូពិនិត្យ។ សម្រាប់ហាត់ប៉ុណ្ណោះ។ ផ្ទៀងផ្ទាត់ព័ត៌មានសុខភាព សុវត្ថិភាព និងសេវាជាមួយអ្នកជំនាញក្នុងស្រុក។',
          )}
        </p>
        <section className="room-paper">
          <h1>{a.title[l]}</h1>
          <p>
            Khmer One · {t('Grade', 'ថ្នាក់')} {number(grade)} · {number(minutes)} {t('min', 'នាទី')}
          </p>
          {prompts.map((p, j) => (
            <div key={j}>
              <h3>
                {stepNames[j]} · {number(duration[j])} {t('min', 'នាទី')}
              </h3>
              <p>{p}</p>
              <hr />
              <hr />
            </div>
          ))}
          {examples.map((q, j) => (
            <div key={j}>
              <p>{q.prompt[i]}</p>
              <p>
                {[q.correct, ...q.distractors]
                  .sort((x, y) => x[i].localeCompare(y[i]))
                  .map((c) => c[i])
                  .join('　/　')}
              </p>
              <hr />
            </div>
          ))}
          {teacher && (
            <div className="key-only">
              <h2>{t('Teacher key', 'ចម្លើយសម្រាប់គ្រូ')}</h2>
              <p>{model}</p>
              {examples.map((q, j) => (
                <p key={j}>
                  {q.correct[i]} · {q.explanation[i]}
                </p>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
