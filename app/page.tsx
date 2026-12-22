'use client';
import { WovenHome, landingView, type Landing } from '@/components/WovenHome';
import {School,BookOpen,Wrench,MapPin} from 'lucide-react';
import {sharedPhone,pins,updatePins} from '@/lib/class-session';
import {pack,courseLevels} from '@/lib/classroom';
import {Simple,useMode} from '@/components/life/Simple';
import { toolGuides, guideHref } from '@/lib/tool-guides';
import {Rasmey, DirectoryBuddy} from '@/components/Rasmey';
import {RasmeySky} from '@/components/RasmeySky';
import {Artwork} from '@/components/Gateway';
import {LayoutGrid,List,ScanText,FileText,ImageDown,Keyboard,QrCode,CalendarDays} from 'lucide-react';
import {phaseSixApps} from '@/data/phase6/catalog';
import './everyday/everyday.css';
/* Native navigation deliberately restores URL filters and browser-local state, without speculative route downloads. */
/* eslint-disable @next/next/no-html-link-for-pages */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Search, Bot, Download, Upload, Printer, Link as LinkIcon } from 'lucide-react';
import { apps, gradeLabels } from '@/data/apps';
import { PortalHeader } from '@/components/PortalHeader';
import { DirectoryCategories } from '@/components/DirectoryCategories';
import { ContentSearch } from '@/components/SiteSearch';
import { directoryView, rememberDirectoryReturn, restoreDirectoryReturn, type DirectoryView } from '@/lib/directory-navigation';
import { directoryCategories } from '@/lib/directory-categories';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { useCyberProgress } from '@/hooks/useCyberProgress';
import { collections, connectionLabels, directoryMeta, directoryQuery, filterDirectory, initialFilters, parseDirectoryState, parseSavedTools, type DirectoryFilters } from '@/lib/directory';
import { directoryLabel } from '@/lib/directory-categories';
import type { AppEntry } from '@/types/app';
import { practiceHref } from '@/lib/practice';

const ids = apps.map(a => a.id);
const savedKey = 'khmerone-saved-tools-v1';
function saveFile(filename: string, contents: string) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'application/json;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function Home() {
  const settings = usePortalSettings(); const { locale } = settings; const en = locale === 'en';
  const cyber = useCyberProgress();
  const [landing,setLanding]=useState<Landing>('home');
  const [view, setView] = useState<DirectoryView>('home');
  const [compact,setCompact]=useState(false);
  const [preview,setPreview]=useState('');
  const browsing=view==='home'||view==='categories';
  const [help, setHelp] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<DirectoryFilters>(initialFilters);
  const [anon,anonSet]=useState(false);const [undo,undoSet]=useState<{list:string[],pins:string[]}|null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [offline, setOffline] = useState(false);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [storageReady, setStorageReady] = useState(false);
  useEffect(() => {
    const readUrl = () => { setLanding(landingView(location.search,location.hash)); setFilters(parseDirectoryState(window.location.search, ids)); setView(directoryView(location.pathname, location.search, location.hash)); };
    const updateConnection = () => setOffline(!navigator.onLine);
    const frame = requestAnimationFrame(() => {
    readUrl(); updateConnection();
    if(location.hash==='#search-tools')requestAnimationFrame(()=>searchRef.current?.focus());
    try{setCompact(localStorage.getItem('khmerone-directory-mode')==='list')}catch{}
    try { anonSet(sharedPhone());if(!sharedPhone())setSaved([...new Set([...pins().filter(id=>ids.includes(id)),...parseSavedTools(localStorage.getItem(savedKey), ids)])]); }
    catch { setNotice('Saved tools could not be read. Your other drafts have not been changed. Export this session before closing it.'); }
    setStorageReady(true);
    requestAnimationFrame(() => requestAnimationFrame(restoreDirectoryReturn));
    });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const oldAnchor = window.location.hash.slice(1);
    if (oldAnchor === 'power-skills' || oldAnchor.startsWith('pathway-')) window.location.replace('/pathways#' + oldAnchor);
    else if (oldAnchor === 'crew-directory' || oldAnchor.startsWith('crew-')) window.location.replace('/community#' + oldAnchor);
    window.addEventListener('popstate', readUrl); window.addEventListener('online', updateConnection); window.addEventListener('offline', updateConnection);
    const sync = (event: StorageEvent) => { if (!sharedPhone()&&(event.key === savedKey||event.key==='ko-toolbox-v1')) { try { setSaved([...new Set([...pins().filter(id=>ids.includes(id)),...parseSavedTools(localStorage.getItem(savedKey), ids)])]); } catch { /* Keep the current list. */ } } };
    window.addEventListener('storage', sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('popstate', readUrl); window.removeEventListener('online', updateConnection); window.removeEventListener('offline', updateConnection); window.removeEventListener('storage', sync); };
  }, []);
  const results = useMemo(() => filterDirectory(apps, filters, saved), [filters, saved]);
  const featured=results.find(a=>a.id===preview)??results[0];
  const subject=directoryCategories.find(c=>c.id===filters.category);
  const update = (patch: Partial<DirectoryFilters>, focus = false, replace = false, nextView: DirectoryView = 'tools') => {
    const next = { ...filters, ...patch }; setFilters(next); setView(nextView);
    const params = new URLSearchParams(directoryQuery(next));
    if (nextView !== 'home') params.set('view', nextView);
    if (nextView === 'content' && view === 'content') { const kind = new URLSearchParams(location.search).get('kind'); if (kind) params.set('kind', kind); }
    window.history[replace ? 'replaceState' : 'pushState'](window.history.state, '', '/' + (params.size ? '?' + params : '') + (nextView === 'tools' ? '#directory' : nextView === 'collections' ? '#collections' : ''));
    if (focus) { setFiltersOpen(false); requestAnimationFrame(() => { resultsHeading.current?.focus({preventScroll:true}); window.scrollTo({top:0, behavior:'instant'}); }); }
  };
  const reset = () => update({ ...initialFilters, shared: [] }, true);
  const browse = () => { update({ ...initialFilters, shared: [] }, false, false, 'categories'); requestAnimationFrame(()=>{ document.getElementById('category-browser-title')?.focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'}); }); };
  const switchSearch = (nextView: 'tools' | 'content') => { if (view !== nextView) update({ saved:false, shared:[] }, false, false, nextView); };
  const labels: Record<string, string> = { student: en ? 'Students' : 'សិស្ស', teacher: en ? 'Teachers' : 'គ្រូ', family: en ? 'Families' : 'គ្រួសារ', girls: en ? 'Girls & young women' : 'ក្មេងស្រី និងស្ត្រីវ័យក្មេង', km:'ខ្មែរ', en:'English', 'one-phone':en?'One phone per group':'ទូរស័ព្ទមួយក្នុងក្រុម',simulation:en ? 'Simulation' : 'ការក្លែងធ្វើ' };
  const activeFilters = (['audience','grade','language','connection','format'] as const).filter(key => filters[key] !== 'all');
  const storeSaved = (list: string[]) => {
    const unique = [...new Set(list)].filter(id => ids.includes(id)); setSaved(unique);
    if(sharedPhone()){setNotice(en?'Temporary list · cleared when you leave this page':'បញ្ជីបណ្តោះអាសន្ន · សម្អាតពេលចាកចេញ');return}
    undoSet({list:saved,pins:pins()});
    try { if(pins().some(id=>!unique.includes(id)))updatePins(pins().filter(id=>unique.includes(id)));localStorage.setItem(savedKey, JSON.stringify({ version: 1, tools: unique })); setNotice(en ? 'Saved on this browser. Export a backup to use on another device.' : 'បានរក្សាក្នុងកម្មវិធីរុករកនេះ។ នាំចេញច្បាប់ចម្លងសម្រាប់ឧបករណ៍ផ្សេង។'); }
    catch { setNotice(en ? 'Browser storage is unavailable. Your list works for this session; export it before leaving.' : 'មិនអាចរក្សាទុកក្នុងកម្មវិធីរុករកបានទេ។ សូមនាំចេញបញ្ជីមុនចាកចេញ។'); }
  };
  const share = async () => {
    const url = new URL('/', window.location.origin); url.searchParams.set('tools', results.map(a => a.id).join(',')); url.hash = 'directory';
    try { await navigator.clipboard.writeText(url.href); setNotice(en ? 'Copied a link containing only public tool IDs. No drafts or personal information are included.' : 'បានចម្លងតំណឧបករណ៍សាធារណៈ។ មិនមានសេចក្ដីព្រាង ឬព័ត៌មានឯកជនទេ។'); }
    catch { setNotice(url.href); }
  };
  const importSaved = async (file?: File) => {
    if (!file) return;
    try { if (file.size > 20000) throw new Error(); const list = parseSavedTools(await file.text(), ids); storeSaved([...saved, ...list]); }
    catch { setNotice(en ? 'Use a Khmer One saved-tools JSON export smaller than 20 KB. Your current list is unchanged.' : 'សូមប្រើឯកសារ JSON របស់ខ្មែរវ័នតូចជាង 20 KB។ បញ្ជីបច្ចុប្បន្នមិនបានផ្លាស់ប្ដូរ។'); }
    if (importRef.current) importRef.current.value = '';
  };
  const connectionDetail = (app: AppEntry) => {
    if(['life-dictate','life-listen'].includes(app.id))return en?'Requires compatible speech support. A network connection may be needed.':'ត្រូវការមុខងារសំឡេងដែលគាំទ្រ និងអាចត្រូវការអ៊ីនធឺណិត។';
    if(app.id.startsWith('life-')) return app.guideProvider?(en?'Khmer One guide. Provider links require internet and may have different languages and access rules.':'មគ្គុទ្ទេសក៍ខ្មែរវ័ន។ តំណត្រូវការអ៊ីនធឺណិត ហើយអាចមានភាសា និងលក្ខខណ្ឌផ្សេង។'):(en?'Open online or download the separate offline kit from Everyday tools.':'បើកអនឡាញ ឬទាញយកកញ្ចប់ក្រៅបណ្ដាញពីឧបករណ៍ប្រចាំថ្ងៃ។');
    if(app.id.startsWith('atlas-')) return en?'Open the lesson and save it offline first. Narration needs a compatible device voice.':'បើកមេរៀន រួចរក្សាទុកក្រៅបណ្ដាញ។ ការអានឮៗត្រូវការសំឡេងដែលឧបករណ៍គាំទ្រ។';
    if (['vocabulary-review','science-measurement','classroom-tools','spreadsheet-practice','hygiene-learning','cambodia-geography'].includes(app.id)) return en ? 'Open online. Core activities run in the browser without a separate service; offline reopening is not guaranteed.' : 'បើកពេលមានអ៊ីនធឺណិត។ សកម្មភាពដំណើរការក្នុងកម្មវិធីរុករកដោយមិនប្រើសេវាផ្សេង។ មិនធានាថាអាចបើកឡើងវិញក្រៅបណ្ដាញបានទេ។';
    if (['learning-labs','eye-optics','virtual-microscope','brain-scan-explorer','body-works'].includes(app.id)) return en ? 'Open online and download the learning pack. Wait for confirmation; optional audio and linked external sites may still need internet.' : 'បើកពេលមានអ៊ីនធឺណិត ហើយទាញយកកញ្ចប់មេរៀន។ រង់ចាំការបញ្ជាក់។ សំឡេង និងគេហទំព័រខាងក្រៅអាចត្រូវការអ៊ីនធឺណិត។';
    if (['phet-math','codap-evidence-lab'].includes(app.id)) return en ? 'Khmer One guide; the separate PhET or CODAP activity needs internet and is not included in the offline pack.' : 'មគ្គុទ្ទេសក៍ខ្មែរ វ័ន។ សកម្មភាព PhET ឬ CODAP ត្រូវការអ៊ីនធឺណិត និងមិនរួមក្នុងកញ្ចប់ក្រៅបណ្ដាញទេ។';
    if (app.id === 'teacher-toolkit') return en ? 'Open online and select Make available offline. Wait for confirmation, then test airplane mode. Drafts remain on this browser.' : 'បើកពេលមានអ៊ីនធឺណិត រួចជ្រើសប្រើក្រៅបណ្ដាញ។ រង់ចាំបញ្ជាក់ ហើយសាកល្បងបិទអ៊ីនធឺណិត។ សេចក្ដីព្រាងនៅលើកម្មវិធីរុករកនេះ។';
    if (['learning-dictionary', 'learning-stories'].includes(app.id)) return en ? 'Download the offline text pack first. The downloaded HTML file contains reading text; voice generation needs internet.' : 'ទាញយកកញ្ចប់អត្ថបទជាមុន។ ឯកសារ HTML មានអត្ថបទអាន។ ការបង្កើតសំឡេងត្រូវការអ៊ីនធឺណិត។';
    if (directoryMeta(app).connection === 'partial') return en ? 'Creating speech or translating requires the online service. Download generated audio or export/print your work before disconnecting.' : 'ការបង្កើតសំឡេង ឬបកប្រែត្រូវការអ៊ីនធឺណិត។ ទាញយកសំឡេង ឬបោះពុម្ពការងារមុនផ្ដាច់អ៊ីនធឺណិត។';
    return en ? 'Open with internet access. A listing does not include this site in Khmer One’s offline downloads. Check the destination’s own availability and permissions.' : 'បើកដោយមានអ៊ីនធឺណិត។ តំណនេះមិនបញ្ចូលគេហទំព័រនោះក្នុងការទាញយកក្រៅបណ្ដាញរបស់ខ្មែរវ័នទេ។';
  };
  const mode=useMode();
  if(view==='home'&&mode.simple)return <Simple low={settings.lowData||settings.contrast} locale={locale} language={settings.setLocale} advanced={()=>mode.choose(false)}/>;
  if(view==='home' && landing!=='classic')return <WovenHome page={landing} settings={settings} count={apps.length} shared={anon} simple={()=>mode.choose(true)}/>;
  const showRasmey=settings.ready && !settings.lowData && !settings.contrast;
  return <div className={`site-shell directory-release ${locale === 'km' ? 'khmer' : 'english'}`}>{view==="home" && showRasmey && <RasmeySky/>}<PortalHeader settings={settings} view={view} saved={filters.saved}/>
    <main id="main" data-page={view}>
      {view !== 'collections' && <section id="directory" className="wrap directory-workspace" aria-label={en ? 'Tool directory' : 'បញ្ជីឧបករណ៍'}><span id="apps"/>
        <label className="directory-search"><Search aria-hidden="true" size={23}/><span className="sr-only">{en ? 'Search in English or Khmer' : 'ស្វែងរកជាខ្មែរ ឬអង់គ្លេស'}</span><input id="search-tools" ref={searchRef} type="search" maxLength={240} value={filters.q} placeholder={en ? 'Search tools, words or lessons…' : 'ស្វែងរកឧបករណ៍ ពាក្យ ឬមេរៀន…'} onChange={e => update({q:e.target.value}, false, true, view === 'content' ? 'content' : 'tools')}/>{filters.q && <button onClick={() => { update({q:''}, false, true, view === 'content' ? 'content' : 'tools'); searchRef.current?.focus(); }} aria-label={en ? 'Clear search' : 'លុបពាក្យស្វែងរក'}>×</button>}</label>
        {view === 'home' && <section className="directory-intro">
          <button className="mode18" onClick={()=>mode.choose(true)}>{en?'Simple mode':'របៀបងាយស្រួល'} →</button>
          <h1>{en?'One place to learn, teach and get things done.':'កន្លែងតែមួយសម្រាប់រៀន បង្រៀន និងបំពេញការងារប្រចាំថ្ងៃ។'}</h1>
          <p>{en?'Search by name or browse by category.':'ស្វែងរកតាមឈ្មោះ ឬមើលតាមប្រភេទ។'} <a href="/?view=tools#directory"><span>{en?apps.length:String(apps.length).replace(/[0-9]/g,d=>'០១២៣៤៥៦៧៨៩'[+d])}</span> {en?'apps, tools & guides':'កម្មវិធី ឧបករណ៍ និងការណែនាំ'} →</a></p>
        </section>}
        {view==='home'&&<nav className="ko-start" aria-label={en?'Start here':'ចាប់ផ្តើមនៅទីនេះ'}>
          <a href="/classroom"><School/>{en?'Prepare a lesson':'រៀបចំមេរៀន'}</a>
          <a href="/classroom?role=student"><BookOpen/>{en?'Practise a skill':'ហាត់ជំនាញ'}</a>
          <a href="/everyday"><Wrench/>{en?'Everyday tools':'ឧបករណ៍ប្រចាំថ្ងៃ'}</a>
          <a href="/khmer-maps/"><MapPin/>{en?'Khmer Maps':'ផែនទីខ្មែរ'}</a><a href="/guide"><BookOpen/>{en?'How to use tools':'របៀបប្រើឧបករណ៍'}</a><button onClick={()=>{const b=document.querySelector<HTMLButtonElement>('.ras-button');if(b)b.click();else document.querySelector<HTMLAnchorElement>('.everyday-home-collection a')?.click()}}><Bot/>{en?'Help me choose':'ជួយខ្ញុំជ្រើសរើស'}</button>
        </nav>}
        {view==='categories'&&<h1 className="gw-explore">{en?'Explore categories':'រកមើលតាមប្រភេទ'}</h1>}
        {browsing ? <><DirectoryCategories mascot={view==="home" && showRasmey && <Rasmey locale={locale} reduce={settings.reduce}/>} apps={apps} locale={locale} selected="all" onSelect={category => update({ ...initialFilters, category, shared: [] }, true)}/><a className="directory-button" style={{marginTop:16}} href="/atlas/">{en?'Explore the 3D studio →':'ចូលស្ទូឌីយោ 3D →'}</a><section className="everyday-home-collection"><h2>{en ? "Everyday life tools" : "ឧបករណ៍ប្រចាំថ្ងៃ"}</h2><nav aria-label={en ? 'Choose a task' : 'ជ្រើសការងារ'}><a href="/everyday#life">{en?'Ask Rasmey':'សួររស្មី'} →</a><a href="/everyday#daily">{en?'Money & work':'ប្រាក់ និងការងារ'} →</a><a href="/everyday#rural">{en?'Farming & rural life':'កសិកម្ម និងជីវិតជនបទ'} →</a><a href="/everyday#home-school">{en?'Home & school':'ផ្ទះ និងសាលា'} →</a><a href="/everyday#providers">{en?'Provider guides':'ណែនាំសេវា'} →</a></nav><nav aria-label={en ? "Everyday tools"  : "ឧបករណ៍ប្រចាំថ្ងៃ"}>{phaseSixApps.map((a,i)=>{const Icon=[ScanText,FileText,ImageDown,Keyboard,QrCode,CalendarDays][i];return <a key={a.id} href={a.url??"/everyday"}><Icon size={20} aria-hidden/>{a.title[locale]}</a>})}</nav><a className="directory-button" href="/everyday">{en ? "Open everyday toolkit" : "បើកកញ្ចប់ឧបករណ៍ប្រចាំថ្ងៃ"} →</a></section><div className="directory-course-callout"><div><strong>{en ? "Learn step by step" : "រៀនមួយជំហានម្តងៗ"}</strong><p>{en ? "Choose a structured pathway with guided activities and a final project." : "ជ្រើសផ្លូវសិក្សាមានសកម្មភាពណែនាំ និងគម្រោងចុងក្រោយ។"}</p></div><div className="directory-actions"><a className="directory-button" href="/my-learning">{en ? "My learning" : "ការសិក្សារបស់ខ្ញុំ"} →</a><a className="directory-button" href="/courses">{en ? "Explore learning pathways" : "ស្វែងរកផ្លូវសិក្សា"} →</a></div></div></> : <>
        {showRasmey && <DirectoryBuddy searching={!!filters.q}/>}
        <button className="directory-back" onClick={browse}>← {en ? 'All categories' : 'ប្រភេទទាំងអស់'}</button>
        {(filters.q || view === 'content' || (!filters.saved && filters.category === 'all' && !filters.shared.length)) && <div className="directory-search-tabs" role="group" aria-label={en ? 'Search type' : 'ប្រភេទស្វែងរក'}><button aria-pressed={view === 'tools'} onClick={() => switchSearch('tools')}>{en ? 'Tools' : 'ឧបករណ៍'}</button><button aria-pressed={view === 'content'} onClick={() => switchSearch('content')}>{en ? 'Lessons & content' : 'មេរៀន និងមាតិកា'}</button></div>}
        {view === 'content' ? <ContentSearch query={filters.q} locale={locale} onQuery={q => update({q},false,true,'content')}/> : <>
        <div className={'directory-results-head'+(subject?' gw-subject':'')}>{subject&&<Artwork name={subject.icon==='lab'?'lab':subject.id}/>}<div><h1 ref={resultsHeading} tabIndex={-1} id="directory-results-title">{filters.shared.length ? (en ? 'Shared collection' : 'កម្រងដែលបានចែករំលែក') : filters.saved ? (en ? 'Your saved tools' : 'ឧបករណ៍បានរក្សារបស់អ្នក') : directoryLabel(filters.category, locale)}</h1><p aria-live="polite" aria-atomic="true">{results.length} {en ? (results.length === 1 ? 'tool' : 'tools') : 'ឧបករណ៍'}</p></div></div>
        {!filters.saved && !filters.shared.length && filters.category !== "all" && <p><a className="directory-button" href={"/courses?category="+encodeURIComponent(filters.category)}>{en ? "Learning pathways in this category" : "ផ្លូវសិក្សាក្នុងប្រភេទនេះ"} →</a></p>}
        {!filters.saved && !filters.shared.length && <label className="directory-category-select">{en ? 'Category' : 'ប្រភេទ'} <select aria-label={en ? 'Category' : 'ប្រភេទ'} value={filters.category} onChange={e=>update({category:e.target.value as DirectoryFilters['category']},true)}><option value="all">{en ? 'All tools' : 'ឧបករណ៍ទាំងអស់'}</option>{directoryCategories.map(c=><option key={c.id} value={c.id}>{c.label[locale]}</option>)}</select></label>}
        {filters.category==='teaching-classroom'&&!filters.q&&<><nav className="ko-start">
          <a href="/teacher-toolkit?kind=lesson">{en?'Lesson plan':'ផែនការមេរៀន'}</a><a href="/teacher-toolkit?kind=worksheet">{en?'Worksheet':'សន្លឹកកិច្ចការ'}</a>
          <a href="/teacher-toolkit?kind=quiz">{en?'Quiz':'សំណួរ'}</a><a href="/classroom-tools">{en?'Run a class':'គ្រប់គ្រងថ្នាក់'}</a>
        </nav><a className="room-link" href="/classroom?tool=life-phone&role=student">{en?'Digital skills · 9 phone activities':'ជំនាញឌីជីថល · ៩ សកម្មភាពតាមទូរស័ព្ទ'} →</a></>}
        {(!filters.saved || saved.length > 0) && <details className="directory-filters" open={filtersOpen} onToggle={e=>setFiltersOpen(e.currentTarget.open)}><summary>{en ? 'Filters' : 'តម្រង'}{activeFilters.length ? ' ('+activeFilters.length+')' : ''}</summary><div className="directory-filter-grid">
          <label>{en ? 'Audience' : 'អ្នកប្រើ'}<select value={filters.audience} onChange={e => update({ audience: e.target.value })}><option value="all">{en ? 'Everyone' : 'គ្រប់គ្នា'}</option><option value="student">{en ? 'Students' : 'សិស្ស'}</option><option value="teacher">{en ? 'Teachers' : 'គ្រូ'}</option><option value="family">{en ? 'Families' : 'គ្រួសារ'}</option><option value="girls">{en ? 'Girls & young women' : 'ក្មេងស្រី និងស្ត្រីវ័យក្មេង'}</option></select></label>
          <label>{en ? 'Level' : 'កម្រិត'}<select value={filters.grade} onChange={e => update({ grade: e.target.value as DirectoryFilters['grade'] })}><option value="all">{en ? 'All levels' : 'គ្រប់កម្រិត'}</option>{Object.entries(gradeLabels).map(([id, label]) => <option key={id} value={id}>{label[locale]}</option>)}</select></label>
          <label>{en ? 'Language listed' : 'ភាសាក្នុងបញ្ជី'}<select value={filters.language} onChange={e => update({ language: e.target.value })}><option value="all">{en ? 'Any language' : 'គ្រប់ភាសា'}</option><option value="km">ខ្មែរ</option><option value="en">English</option></select></label>
          <label>{en ? 'Connection' : 'ការតភ្ជាប់'}<select value={filters.connection} onChange={e => update({ connection: e.target.value })}><option value="all">{en ? 'Any connection' : 'គ្រប់ប្រភេទ'}</option>{Object.entries(connectionLabels).map(([id, label]) => <option key={id} value={id}>{label[locale]}</option>)}</select></label>
          <label>{en ? 'Format' : 'ទម្រង់'}<select value={filters.format} onChange={e => update({ format: e.target.value })}><option value="all">{en ? 'All formats' : 'គ្រប់ទម្រង់'}</option><option value="one-phone">{labels['one-phone']}</option><option value="simulation">{en ? 'Simulation / model' : 'ការក្លែងធ្វើ / គំរូ'}</option></select></label>
        </div></details>}
        {activeFilters.length > 0 && <div className="active-filters" aria-label={en ? 'Active filters' : 'តម្រងសកម្ម'}>{activeFilters.map(key => <button className="directory-button" key={key} onClick={() => update({[key]:'all'})}>{key==='grade' ? gradeLabels[filters.grade as keyof typeof gradeLabels]?.[locale] : key==='connection' ? connectionLabels[filters.connection as keyof typeof connectionLabels]?.[locale] : labels[filters[key]]} ×</button>)}<button className="directory-button" onClick={()=>update({audience:'all',grade:'all',language:'all',connection:'all',format:'all'})}>{en ? 'Clear filters' : 'លុបតម្រង'}</button></div>}
        {offline && <p role="status" className="directory-notice">{en ? 'You are offline. Saved links are a shortlist, not downloaded apps. Open a previously downloaded pack or reconnect.' : 'អ្នកនៅក្រៅបណ្ដាញ។ តំណបានរក្សាមិនមែនជាកម្មវិធីបានទាញយកទេ។ សូមបើកកញ្ចប់បានទាញយក ឬភ្ជាប់អ៊ីនធឺណិត។'}</p>}
        {(filters.saved || filters.shared.length > 0) && <div className="collection-controls"><p>{anon?(en?'Temporary links · cleared when you leave':'តំណបណ្តោះអាសន្ន · សម្អាតពេលចាកចេញ'):en ? 'Saved on this browser only. Export a backup before moving to another device or web address.' : 'រក្សាលើកម្មវិធីរុករកនេះតែប៉ុណ្ណោះ។ នាំចេញមុនផ្លាស់ឧបករណ៍ ឬអាសយដ្ឋានគេហទំព័រ។'}</p><div className="directory-actions">{results.length > 0 && <button className="directory-button" onClick={share}><LinkIcon size={16}/>{en ? 'Copy public links' : 'ចម្លងតំណសាធារណៈ'}</button>}{saved.length > 0 && <button className="directory-button" onClick={() => saveFile('Khmer-One-Saved-Tools.json', JSON.stringify({ version: 1, tools: saved }, null, 2))}><Download size={16}/>{en ? 'Export saved tools' : 'នាំចេញឧបករណ៍បានរក្សា'}</button>}<button className="directory-button" onClick={() => importRef.current?.click()}><Upload size={16}/>{en ? 'Import' : 'នាំចូល'}</button>{results.length > 0 && <button className="directory-button" onClick={() => window.print()}><Printer size={16}/>{en ? 'Print this list' : 'បោះពុម្ពបញ្ជីនេះ'}</button>}{filters.shared.length > 0 && <button className="directory-button" onClick={() => storeSaved([...saved, ...filters.shared])}>{en ? 'Save this collection' : 'រក្សាកម្រងនេះ'}</button>}{saved.length > 0 && <button className="directory-button" onClick={() => { if (window.confirm(en ? 'Clear saved tool links? Your lesson drafts and downloads will stay untouched.' : 'លុបតំណដែលបានរក្សា? សេចក្ដីព្រាង និងការទាញយកនៅដដែល។')) storeSaved([]); }}>{en ? 'Clear saved tools' : 'លុបឧបករណ៍បានរក្សា'}</button>}</div></div>}
        <input ref={importRef} type="file" accept=".json,application/json" hidden aria-label="Import saved tools" onChange={e => void importSaved(e.target.files?.[0])}/>
        <p className="directory-status" role="status">{notice} {undo&&<button className="directory-button" onClick={()=>{storeSaved(undo.list);try{updatePins(undo.pins)}catch{}undoSet(null)}}>{en?'Undo':'មិនធ្វើវិញ'}</button>}</p>
        <div className="gw-modes">
        {filters.q&&<div className="gw-suggest">{(en?['Microscope','Math','English','PDF']:['មីក្រូទស្សន៍','គណិតវិទ្យា','ភាសាអង់គ្លេស','PDF']).map(q=><button key={q} onClick={()=>update({q})}>{q}</button>)}</div>}
        {[false,true].map(list=><button key={String(list)} aria-pressed={compact===list} onClick={()=>{setCompact(list);try{localStorage.setItem('khmerone-directory-mode',list?'list':'grid')}catch{}}}>{list?<List size={18}/>:<LayoutGrid size={18}/>}{list?(en?'List':'បញ្ជី'):(en?'Grid':'ក្រឡា')}</button>)}</div>
        <div className={filters.q&&featured?'gw-search-results':'gw-results'}>
        <div id="directory-results" className={'compact-tool-grid'+(compact?' gw-list':'')}>{results.map(app => { const meta = directoryMeta(app); const selected = saved.includes(app.id); return <article className="compact-tool-card" key={app.id} id={`tool-${app.id}`}>
          <Artwork app={app}/><div className="tool-type">{app.guideProvider?app.categoryLabel[locale]:meta.external ? (en ? 'Separate website ↗' : 'គេហទំព័រផ្សេង ↗') : (en ? 'Khmer One tool' : 'ឧបករណ៍ខ្មែរវ័ន')}</div><h3>{filters.q?<button className="gw-preview-link" onClick={()=>{setPreview(app.id);document.getElementById('gw-preview')?.focus()}}>{app.title[locale]}</button>:app.title[locale]}</h3><p className="tool-summary">{toolGuides[app.id]?.purpose[locale] || app.tagline[locale]}</p><div className="tool-badges"><span>{meta.languages.includes('km') ? 'ខ្មែរ / English' : 'English'}</span><span>{connectionLabels[meta.connection][locale]}</span></div>
          <div className="tool-actions">{app.url && <a href={app.url} className="tool-open" onClick={() => { cyber.exploreApp(app.id); if (!meta.external && app.url) rememberDirectoryReturn(app.url, `tool-${app.id}`); }} {...(meta.external ? {target:'_blank', rel:'noopener noreferrer'} : {})} aria-label={`${en ? 'Open' : 'បើក'} ${app.title[locale]}${meta.external ? (en ? ' (new tab)' : ' (ផ្ទាំងថ្មី)') : ''}`}>{en ? 'Open' : 'បើក'}<ArrowUpRight size={17}/></a>}<button className="directory-button" disabled={!storageReady} aria-pressed={selected} aria-label={`${selected ? (en ? 'Unsave' : 'ដកចេញ') : (en ? 'Save' : 'រក្សា')} ${app.title[locale]}`} onClick={() => storeSaved(selected ? saved.filter(id => id !== app.id) : [...saved, app.id])}><Bookmark size={16} fill={selected ? 'currentColor' : 'none'}/>{selected ? (en ? 'Saved' : 'បានរក្សា') : (en ? 'Save' : 'រក្សា')}</button></div>
          <a className="tool-guide-link" href={guideHref(app.id)} onClick={()=>rememberDirectoryReturn(guideHref(app.id), 'tool-'+app.id)}>{en?'How to use':'របៀបប្រើ'} →</a>
          {app.id!=='khmer-maps'&&!app.url?.startsWith('/everyday/')&&<a className="tool-practice-link"  href={practiceHref(app.id)} onClick={()=>rememberDirectoryReturn(practiceHref(app.id), `tool-${app.id}`)} aria-label={`${en ? "Practise" : "ហាត់"} ${app.title[locale]}`}>{en ? "Guided practice" : "សកម្មភាពហាត់"} →</a>}
          <div><a className="room-link" href={'/classroom?role=student&tool='+app.id} onClick={()=>rememberDirectoryReturn('/classroom','tool-'+app.id)}>{en?'Practise':'ហាត់'}</a>
          <a className="room-link" href={'/classroom?tool='+app.id} onClick={()=>rememberDirectoryReturn('/classroom','tool-'+app.id)}>{en?'Teach':'បង្រៀន'}</a></div>
          <details className="tool-details"><summary aria-label={`${en ? 'Details for' : 'ព័ត៌មាន'} ${app.title[locale]}`}>{en ? 'Details' : 'ព័ត៌មានលម្អិត'}</summary><p>{app.description[locale]}</p><p>{connectionDetail(app)}</p><p>{pack(app,!en)}</p><p>{courseLevels(app).map(g=>gradeLabels[g][locale]).join(' · ')}</p><dl><dt>{en ? 'Provider / destination' : 'អ្នកផ្ដល់ / គោលដៅ'}</dt><dd>{meta.provider}</dd><dt>{en ? 'Level' : 'កម្រិត'}</dt><dd>{app.grades.map(g => gradeLabels[g][locale]).join(' · ')}</dd><dt>{en ? 'Catalog source reviewed' : 'បានពិនិត្យប្រភពបញ្ជី'}</dt><dd>{meta.sourceReviewed}</dd><dt>{en ? 'Live interactions verified' : 'បានពិនិត្យមុខងារផ្ទាល់'}</dt><dd>{en ? 'Not yet recorded for this release' : 'មិនទាន់បានកត់ត្រាសម្រាប់កំណែនេះ'}</dd></dl>{app.notice && <p className="directory-notice">{app.notice[locale]}</p>}<p className="tool-fine">{en ? 'Language and features follow the project listing. Khmer text needs qualified review. A listing does not establish ownership, partnership or endorsement.' : 'ភាសា និងមុខងារផ្អែកលើបញ្ជីគម្រោង។ អត្ថបទខ្មែរត្រូវការអ្នកជំនាញពិនិត្យ។ បញ្ជីនេះមិនបញ្ជាក់ភាពជាម្ចាស់ ដៃគូ ឬការគាំទ្រទេ។'}</p><a href={`https://github.com/Jrmyster/khmerone/issues/new?title=${encodeURIComponent('Directory problem: ' + app.title.en)}`} target="_blank" rel="noopener noreferrer">{en ? 'Report a problem (GitHub)' : 'រាយការណ៍បញ្ហា (GitHub)'}</a></details>
        </article>; })}</div>
        {filters.q&&featured&&<aside id="gw-preview" tabIndex={-1}><Artwork app={featured}/><h2>{featured.title[locale]}</h2><p>{featured.description[locale]}</p><p>{connectionLabels[directoryMeta(featured).connection][locale]}</p>
        {featured.url&&<a className="tool-open" href={featured.url} onClick={()=>{cyber.exploreApp(featured.id);if(featured.url&&!directoryMeta(featured).external)rememberDirectoryReturn(featured.url,'tool-'+featured.id)}} {...(directoryMeta(featured).external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{directoryMeta(featured).external?(en?'Open external website ↗':'បើកគេហទំព័រផ្សេង ↗'):(en?'Open tool':'បើកឧបករណ៍')}</a>}
        <button className="directory-button" disabled={!storageReady} aria-pressed={saved.includes(featured.id)} onClick={()=>storeSaved(saved.includes(featured.id)?saved.filter(x=>x!==featured.id):[...saved,featured.id])}>{saved.includes(featured.id)?(en?'Saved':'បានរក្សា'):(en?'Save for later':'រក្សាទុក')}</button></aside>}</div>
        {!results.length && <div className="empty-state"><Search size={28}/><h3>{filters.saved && !saved.length ? (en ? 'No saved tools yet' : 'មិនទាន់មានឧបករណ៍បានរក្សា') : (en ? 'No tools match yet' : 'មិនទាន់មានឧបករណ៍ត្រូវគ្នា')}</h3><p>{filters.saved && !saved.length ? (en ? 'Tap Save on any tool to find it here later. Your list stays on this device.' : 'ចុច រក្សា លើឧបករណ៍ណាមួយ ដើម្បីរកឃើញនៅទីនេះ។ បញ្ជីនៅលើឧបករណ៍នេះ។') : (en ? 'Try fewer filters or another word.' : 'សាកតម្រងតិចជាងនេះ ឬពាក្យផ្សេង។')}</p><button onClick={reset}>{en ? 'Show all tools' : 'បង្ហាញឧបករណ៍ទាំងអស់'}</button></div>}
        </>}</>}
      </section>}
      {(view === 'home' || view === 'collections') &&       <section id="collections" className="wrap directory-collections"><h2>{en ? 'Lesson collections' : 'កម្រងមេរៀន'}</h2>{view === 'collections' && <p>{en ? 'Suggested sequences to adapt with your class. Teacher review is still pending.' : 'លំដាប់សកម្មភាពដែលអ្នកអាចកែសម្រួលសម្រាប់ថ្នាក់។ ការពិនិត្យដោយគ្រូនៅរង់ចាំ។'}</p>}<div className="learning-collection-grid">{(view === 'home' ? collections.slice(0,3) : collections).map(c => <article key={c.id}><h3>{c.title[locale]}</h3>{view === 'collections' && <><p>{c.summary[locale]}</p><ol>{c.ids.map(id => { const app = apps.find(a => a.id === id)!; return <li key={id}><a href={app.url!} onClick={()=>rememberDirectoryReturn(app.url!)}>{app.title[locale]}</a></li>; })}</ol></>}<div className="directory-actions"><button className="directory-button" onClick={() => update({ ...initialFilters, shared: c.ids }, true)}>{en ? 'View tools' : 'មើលឧបករណ៍'}</button>{view === 'collections' && <button className="directory-button" disabled={!storageReady} onClick={() => storeSaved([...saved, ...c.ids])}>{en ? 'Save collection' : 'រក្សាកម្រង'}</button>}</div></article>)}</div>{view === 'home' && <a className="directory-button collection-all" href="/?view=collections#collections">{en ? 'See all collections' : 'មើលកម្រងទាំងអស់'} →</a>}</section>}
      {view === 'home' && <section id="mission" className="wrap directory-mission"><h2>{en ? 'Learning should be easy to find.' : 'ការសិក្សាគួរតែងាយស្រួលស្វែងរក។'}</h2><p>{en ? 'Khmer One brings learning tools together for Cambodian students, teachers and families. Choose a useful activity, practise a skill and share what you learn.' : 'ខ្មែរវ័នប្រមូលឧបករណ៍សម្រាប់សិស្ស គ្រូ និងគ្រួសារកម្ពុជា។ ជ្រើសសកម្មភាព ហាត់ជំនាញ និងចែករំលែកចំណេះដឹង។'}</p><div className="directory-actions"><a href="/pathways">{en ? 'Skill pathways' : 'ផ្លូវជំនាញ'}</a><a href="/community">{en ? 'Community ideas & health links' : 'គំនិតសហគមន៍ និងតំណសុខភាព'}</a><a href="/cambodia-tomorrow">{en ? 'Cambodia Tomorrow & future concepts' : 'កម្ពុជាថ្ងៃស្អែក និងគំនិតអនាគត'}</a></div></section>}
    </main><footer className="wrap directory-footer">Khmer One · {en ? 'Public tools. Local saved lists. No account required to browse.' : 'ឧបករណ៍សាធារណៈ។ បញ្ជីរក្សាលើឧបករណ៍។ មិនត្រូវការគណនីសម្រាប់មើល។'}</footer>
    <aside className="directory-help wrap"><button className="directory-button" aria-expanded={help} onClick={()=>setHelp(!help)}><Bot size={18} aria-hidden="true"/>{en ? (help ? 'Close help' : 'Need help?') : (help ? 'បិទជំនួយ' : 'ត្រូវការជំនួយ?')}</button>{help && <p>{en ? 'Choose a category or search in either language. Save tools to find them again on this device.' : 'ជ្រើសប្រភេទ ឬស្វែងរកជាភាសាណាមួយ។ រក្សាឧបករណ៍ ដើម្បីប្រើម្ដងទៀតលើឧបករណ៍នេះ។'} <a href="/offline-guide">{en ? 'Offline guide' : 'មគ្គុទ្ទេសក៍ក្រៅបណ្ដាញ'}</a> <button className="directory-button" onClick={()=>{browse();requestAnimationFrame(()=>searchRef.current?.focus());}}>{en ? "Search tools" : "ស្វែងរកឧបករណ៍"}</button></p>}</aside>
  </div>;
}
