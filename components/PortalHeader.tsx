'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import { useEffect, useRef, useState } from 'react';
import {sharedPhone} from '@/lib/class-session';
import {Gateway} from "./Gateway";
import { ArrowLeft, Bookmark, Moon, Sun, Menu, Search } from 'lucide-react';
import { ThemeSwitcher } from './ThemeSwitcher';
import { AngkorWatIcon } from './AngkorWatIcon';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { guideHref, guideId } from '@/lib/tool-guides';
import { practiceHref, practiceId } from '@/lib/practice';
import { markDirectoryReturn, readDirectoryReturn, type DirectoryReturn } from '@/lib/directory-navigation';

export function PortalHeader({ settings, tool = false, view, saved }: { view?:string; saved?:boolean; settings: ReturnType<typeof usePortalSettings>; tool?: boolean }) {
  const { locale, setLocale, theme, setTheme, accent, setAccent, lowData, setLowData } = settings;
  const en = locale === 'en';
  const menu = useRef<HTMLDetailsElement>(null);
  const [back, setBack] = useState<DirectoryReturn | null>(null);
  const [guide,setGuide]=useState<string|null>(null);
  const [shared,lock]=useState(false);const [practice, setPractice] = useState<string | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => { lock(sharedPhone());if (tool) {setBack(readDirectoryReturn()); setPractice(practiceId(location.pathname,location.hash)); setGuide(guideId(location.pathname,location.hash));} });
    const close = (event: PointerEvent) => { if (event.target instanceof Node && !menu.current?.contains(event.target)) menu.current?.removeAttribute('open'); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && menu.current?.open && !menu.current.querySelector('.theme-picker')) { menu.current.open = false; menu.current.querySelector('summary')?.focus(); } };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [tool]);
  return <><a href="#main" className="directory-skip">{en ? 'Skip to content' : 'ទៅមាតិកា'}</a>
    <Gateway locale={locale} view={view} saved={saved}/><header className="portal-bar"><div className="wrap portal-bar-inner">
      <a className="portal-brand" href="/" aria-label="Khmer One"><AngkorWatIcon/><span><strong>Khmer One</strong><small lang="km">ខ្មែរ វ័ន</small></span></a>
      <nav className="portal-bar-links" aria-label={en ? 'Main navigation' : 'ម៉ឺនុយមេ'}>
        <a href="/?view=tools#search-tools" aria-label={en ? "Search" : "ស្វែងរក"}><Search size={19}/><span>{en ? 'Search' : 'ស្វែងរក'}</span></a>
        <a href="/?saved=1#directory" aria-label={en ? "Saved" : "បានរក្សា"}><Bookmark size={19}/><span>{en ? 'Saved' : 'បានរក្សា'}</span></a>
      </nav>
      <div className="gw-lang"><button lang="km" aria-pressed={!en} onClick={()=>setLocale('km')}>ខ្មែរ</button><button lang="en" aria-pressed={en} onClick={()=>setLocale('en')}>EN</button></div>
      <button className="gw-light" aria-label={en?'Switch light or dark theme':'ប្ដូរពន្លឺ'} onClick={()=>setTheme(theme==='light'||theme==='sepia'?'gateway':'light')}>{theme==='light'||theme==='sepia'?<Moon size={20}/>:<Sun size={20}/>}</button>
      <details ref={menu} className="portal-menu"><summary aria-label={en ? 'Menu' : 'ម៉ឺនុយ'}><Menu size={23}/><span>{en ? 'Menu' : 'ម៉ឺនុយ'}</span></summary>
        <div className="portal-menu-panel">
          <nav aria-label={en ? 'More navigation' : 'តំណផ្សេងទៀត'}>
            <a href="/khmer-maps/">{en?'Khmer Maps':'ផែនទីខ្មែរ'}</a><a href="/guide">{en?'How to use tools':'របៀបប្រើឧបករណ៍'}</a>
            <a href="/classroom">{en?'Prepare a lesson':'រៀបចំមេរៀន'}</a>
            <a href="/classroom?role=student">{en?'Practise a skill':'ហាត់ជំនាញ'}</a>
            <a href="/settings">{en ? "Appearance & accessibility" : "រូបរាង និងមធ្យោបាយងាយស្រួល"}</a><a href="/?view=categories">{en ? 'Categories' : 'ប្រភេទ'}</a><a href="/?view=tools#search-tools">{en ? 'All tools & search' : 'ឧបករណ៍ និងស្វែងរក'}</a><a href="/?saved=1#directory">{en ? 'Saved tools' : 'ឧបករណ៍បានរក្សា'}</a><a href="/everyday">{en ? "Everyday life tools" : "ឧបករណ៍ប្រចាំថ្ងៃ"}</a><a href="/my-learning">{en ? "My learning" : "ការសិក្សារបស់ខ្ញុំ"}</a><a href="/courses">{en ? "Learning pathways" : "ផ្លូវសិក្សា"}</a><a href="/?view=collections#collections">{en ? 'Lesson collections' : 'កម្រងមេរៀន'}</a><a href="/learning">{en ? 'Learning studio' : 'កន្លែងសិក្សា'}</a><a href="/school-connect">School Connect Cambodia</a><a href="/offline-guide">{en ? 'Offline guide' : 'មគ្គុទ្ទេសក៍ក្រៅបណ្ដាញ'}</a><a href="/pathways">{en ? 'Skill pathways' : 'ផ្លូវជំនាញ'}</a><a href="/community">{en ? 'Community' : 'សហគមន៍'}</a><a href="/cambodia-tomorrow">Cambodia Tomorrow</a>
          </nav>
          <div className="portal-settings"><strong>{en ? 'Settings' : 'ការកំណត់'}</strong><div className="portal-setting-row"><span>{en ? 'Appearance' : 'រូបរាង'}</span><ThemeSwitcher locale={locale} theme={theme} accent={accent} onThemeChange={setTheme} onAccentChange={setAccent}/></div><div className="portal-setting-row"><span>{en ? 'Music' : 'តន្ត្រី'}</span><div id="background-audio-controls" className="audio-header-slot"/></div><button className="directory-button" aria-pressed={lowData} onClick={() => setLowData(!lowData)}>{en ? 'Low data' : 'សន្សំទិន្នន័យ'} · {lowData ? (en ? 'On' : 'បើក') : (en ? 'Off' : 'បិទ')}</button></div>
        </div>
      </details>
    </div></header>
    {shared&&<div className="wrap ko-privacy">{en?'Shared tab · personal lists and classroom drafts hidden. History, downloads and other apps remain.':'ផ្ទាំងប្រើរួម · លាក់បញ្ជី និងសេចក្តីព្រាង។ ប្រវត្តិ ការទាញយក និងកម្មវិធីផ្សេងនៅដដែល។'}<button onClick={()=>{try{sessionStorage.removeItem('ko-shared');location.replace('/')}catch{}}}>{en?'End session':'បញ្ចប់'}</button></div>}
    {tool && <div className="wrap portal-return"><a href={back?.href || '/?view=tools#directory'} onClick={() => { if (back) markDirectoryReturn(); }}><ArrowLeft size={17}/>{back ? (en ? 'Back to your results' : 'ត្រឡប់ទៅលទ្ធផលរបស់អ្នក') : (en ? 'Browse tools' : 'រកមើលឧបករណ៍')}</a>{guide&&<a className="portal-help25" href={guideHref(guide)}>{en?'Rasmey · How to use':'រស្មី · របៀបប្រើ'} →</a>}{practice&&<a href={'/classroom?role=student&tool='+practice}>{en?'Class activity':'សកម្មភាពថ្នាក់'}</a>}{practice && <a className="portal-practice" href={practiceHref(practice)}>{en ? 'Guided practice' : 'សកម្មភាពហាត់'} →</a>}</div>}
  </>;
}
