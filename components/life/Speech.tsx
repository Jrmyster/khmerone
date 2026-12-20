'use client';
import { useEffect, useRef, useState } from 'react';
import { translator, type Props } from './shared';
import type { Locale } from '../../types/app';
type Listener = {
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void;
  onerror: () => void;
  onend: () => void;
};
export function Speak({
  locale,
  text,
  privateText = false,
}: {
  locale: Locale;
  text: string;
  privateText?: boolean;
}) {
  const t = translator(locale),
    [msg, say] = useState(''),
    [playing, set] = useState(false);
  const fallback = t(
    'Voice unavailable. Check speech settings or read the text on screen.',
    'មិនមានសំឡេង។ ពិនិត្យការកំណត់សំឡេង ឬអានអត្ថបទលើអេក្រង់។',
  );
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [locale],
  );
  function run() {
    const synth = window.speechSynthesis;
    try {
      if (!synth) return say(fallback);
      synth.cancel();
      say('');
      if (playing) {
        set(false);
        return;
      }
      const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(locale));
      const voice = voices.find((v) => v.localService) || voices[0];
      if (!voice && synth.getVoices().length) return say(fallback);
      if (
        privateText &&
        !voice?.localService &&
        !confirm(
          t(
            'The browser may send text to a speech service. Continue only with non-private text?',
            'កម្មវិធីអាចផ្ញើអត្ថបទទៅសេវាសំឡេង។ បន្តតែបើគ្មានព័ត៌មានឯកជន?',
          ),
        )
      )
        return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = locale === 'km' ? 'km-KH' : 'en-US';
      if (voice) u.voice = voice;
      u.rate = 0.87;
      u.onend = () => set(false);
      u.onerror = (e) => {
        set(false);
        if (!['canceled', 'interrupted'].includes(e.error)) say(fallback);
      };
      set(true);
      synth.speak(u);
    } catch {
      set(false);
      say(fallback);
    }
  }
  return (
    <span className="voice18">
      <button type="button" disabled={!text.trim()} onClick={run}>
        {playing ? t('■ Stop', '■ បញ្ឈប់') : t('🔊 Listen', '🔊 ស្ដាប់')}
      </button>
      {msg && <small role="status">{msg}</small>}
    </span>
  );
}
export function VoiceTool({ id, locale }: Props) {
  const t = translator(locale),
    [text, set] = useState(''),
    [error, fail] = useState(false),
    [busy, mark] = useState(false);
  const ref = useRef<Listener | null>(null);
  useEffect(
    () => () => {
      ref.current?.abort();
    },
    [],
  );
  function start() {
    if (busy) {
      ref.current?.abort();
      return;
    }
    const w = window as Window & {
      SpeechRecognition?: new () => Listener;
      webkitSpeechRecognition?: new () => Listener;
    };
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return fail(true);
    if (
      !confirm(
        t(
          'Your browser may send audio to its speech provider. Avoid private details. Start?',
          'កម្មវិធីអាចផ្ញើសំឡេងទៅសេវាសម្គាល់សំឡេង។ កុំប្រើព័ត៌មានឯកជន។ ចាប់ផ្ដើម?',
        ),
      )
    )
      return;
    try {
      const r = (ref.current = new R());
      r.lang = locale === 'km' ? 'km-KH' : 'en-US';
      r.onresult = (e) => set((s) => (s + ' ' + e.results[0][0].transcript).trim().slice(0, 3000));
      r.onerror = () => {
        mark(false);
        fail(true);
      };
      r.onend = () => mark(false);
      fail(false);
      mark(true);
      r.start();
    } catch {
      mark(false);
      fail(true);
    }
  }
  return (
    <>
      {id === 'dictate' && (
        <button onClick={start}>{busy ? t('Stop', 'បញ្ឈប់') : t('Speak now', 'និយាយឥឡូវ')}</button>
      )}
      {error && (
        <p role="status">
          {t(
            'Speech unavailable. Try your keyboard microphone or type below.',
            'មិនអាចប្រើសំឡេង។ ប្រើមីក្រូហ្វូនក្ដារចុច ឬវាយខាងក្រោម។',
          )}
        </p>
      )}
      <label>
        {t('Editable text · use the selected language', 'អត្ថបទអាចកែបាន · ប្រើភាសាដែលបានជ្រើស')}
        <textarea rows={6} value={text} maxLength={3000} onChange={(e) => set(e.target.value)} />
      </label>
      <div className="life-actions">
        <Speak locale={locale} text={text} privateText />
        <button
          onClick={() => {
            set('');
            window.speechSynthesis?.cancel();
            ref.current?.abort();
          }}
        >
          {t('Clear', 'សម្អាត')}
        </button>
      </div>
      {/* Keep this standalone component free of router dependencies for the downloaded kit. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="life-link" href="/everyday/document-scanner">
        {t('Scan an image first, then paste its text here', 'ស្កេនរូបភាពសិន រួចបិទភ្ជាប់អក្សរនៅទីនេះ')}
      </a>
    </>
  );
}
