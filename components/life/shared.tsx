import { useState, type ReactNode } from 'react';
import type { Locale } from '../../types/app';
export type Props = { locale: Locale; id: string; offline?: boolean };
export const translator = (locale: Locale) => (en: string, km: string) => (locale === 'km' ? km : en);
export const fmt = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString('en-US', { maximumFractionDigits: 4 }) : '—';
export function Field({
  label,
  value,
  set,
  text = false,
  multi = false,
  date = false,
  time = false,
  placeholder,
}: {
  label: string;
  value: string;
  set: (s: string) => void;
  text?: boolean;
  multi?: boolean;
  date?: boolean;
  time?: boolean;
  placeholder?: string;
}) {
  return (
    <label>
      {label}
      {multi ? (
        <textarea maxLength={5000} value={value} onChange={(e) => set(e.target.value)} rows={4} />
      ) : (
        <input
          maxLength={text ? 200 : 18}
          type={time ? 'time' : date ? 'date' : 'text'}
          autoComplete="off"
          inputMode={text || time || date ? undefined : 'decimal'}
          value={value}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
        />
      )}
    </label>
  );
}
export function useFields(initial: Record<string, string> = {}) {
  const [v, set] = useState(initial);
  const field = (key: string, label: string, mode = 'number', hint?: string) => (
    <Field
      key={key}
      label={label}
      value={v[key] ?? ''}
      set={(x) => set((old) => ({ ...old, [key]: x }))}
      multi={mode === 'multi'}
      text={mode === 'text'}
      date={mode === 'date'}
      time={mode === 'time'}
      placeholder={hint}
    />
  );
  return { v, set, field };
}
export function Result({ children }: { children: ReactNode }) {
  return (
    <div className="life-output" aria-live="polite">
      {children}
    </div>
  );
}
export function saveFile(filename: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function Actions({ locale, clear, body }: { locale: Locale; clear: () => void; body?: string }) {
  const t = translator(locale);
  return (
    <div className="life-actions no-paper">
      <button onClick={() => window.print()}>{t('Print / Save PDF', 'បោះពុម្ព / រក្សា PDF')}</button>
      {body && (
        <button onClick={() => saveFile('Khmer-One.txt', body)}>{t('Export text', 'នាំចេញអត្ថបទ')}</button>
      )}
      <button
        className="quiet"
        onClick={() => {
          if (confirm(t('Clear this form?', 'សម្អាតទម្រង់នេះ?'))) clear();
        }}
      >
        {t('Clear', 'សម្អាត')}
      </button>
    </div>
  );
}
