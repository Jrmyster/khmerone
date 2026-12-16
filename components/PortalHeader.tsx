'use client';
/* Native navigation deliberately restores URL filters and browser-local state, without speculative route downloads. */
/* eslint-disable @next/next/no-html-link-for-pages */
import { Languages } from 'lucide-react';
import { ThemeSwitcher } from './ThemeSwitcher';
import { AngkorWatIcon } from './AngkorWatIcon';
import { usePortalSettings } from '@/hooks/usePortalSettings';
export function PortalHeader({ settings }: { settings: ReturnType<typeof usePortalSettings> }) {
  const { locale, setLocale, theme, setTheme, accent, setAccent, lowData, setLowData } = settings;
  const en = locale === 'en';
  return <><a href="#main" className="directory-skip">{en ? 'Skip to content' : 'ទៅមាតិកា'}</a><header className="main-header wrap portal-header">
    <a className="brand" href="/" aria-label="Khmer One home"><AngkorWatIcon/><span className="brand-lockup"><span className="brand-title">Khmer<span className="brand-accent">One</span></span><span className="brand-khmer" lang="km">ខ្មែរ វ័ន</span></span></a>
    <div className="header-actions"><div id="background-audio-controls" className="audio-header-slot"/><ThemeSwitcher locale={locale} theme={theme} accent={accent} onThemeChange={setTheme} onAccentChange={setAccent}/><button className="language-button" onClick={() => setLocale(en ? 'km' : 'en')} aria-label={en ? 'Switch to Khmer' : 'Switch to English'}><Languages size={17}/>{en ? 'ភាសាខ្មែរ' : 'English'}</button><button className="directory-button" aria-pressed={lowData} onClick={() => setLowData(!lowData)}>{en ? 'Low data' : 'សន្សំទិន្នន័យ'} {lowData ? '✓' : ''}</button></div>
  </header><nav className="portal-nav wrap" aria-label={en ? 'Main navigation' : 'ម៉ឺនុយមេ'}><a href="/#directory">{en ? 'All tools' : 'ឧបករណ៍ទាំងអស់'}</a><a href="/?saved=1#directory">{en ? 'Saved tools' : 'ឧបករណ៍បានរក្សា'}</a><a href="/#collections">{en ? 'Lesson collections' : 'កម្រងមេរៀន'}</a><a href="/school-connect">School Connect Cambodia</a><a href="/offline-guide">{en ? 'Offline guide' : 'មគ្គុទ្ទេសក៍ក្រៅបណ្ដាញ'}</a><a href="/search">{en ? 'Search all content' : 'ស្វែងរកមាតិកាទាំងអស់'}</a></nav></>;
}
