import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import rows from '../../data/life.json';
import { Tools } from './Tools';
import type { Locale } from '../../types/app';
function Kit() {
  const [locale, set] = useState<Locale>('km'),
    [id, change] = useState('market');
  const row = rows.find((r) => r.id === id)!;
  const en = locale === 'en';
  return (
    <main className="life" lang={locale} data-topic={row.category}>
      <nav className="no-paper">
        <strong>Khmer One · {en ? 'Offline' : 'ក្រៅបណ្ដាញ'}</strong>
        <button onClick={() => set(en ? 'km' : 'en')}>{en ? 'ខ្មែរ' : 'English'}</button>
      </nav>
      <div className="no-paper">
        <label>
          {en ? 'Choose a tool' : 'ជ្រើសឧបករណ៍'}
          <select
            value={id}
            onChange={(e) => {
              if (
                confirm(
                  en ? 'Switch tools? Export first to keep your entries.' : 'ប្ដូរឧបករណ៍? នាំចេញមុន ដើម្បីទុកទិន្នន័យ។',
                )
              )
                change(e.target.value);
            }}
          >
            {rows
              .filter((r) => !r.provider && !['listen', 'dictate'].includes(r.id))
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title[locale]}
                </option>
              ))}
          </select>
        </label>
        <p>{row.summary[locale]}</p>
      </div>
      <Tools key={id} id={id} locale={locale} offline />
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Kit />);
