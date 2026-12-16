'use client';
/* Native navigation deliberately restores URL filters and browser-local state, without speculative route downloads. */
/* eslint-disable @next/next/no-html-link-for-pages */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Search, Download, Upload, Printer, Link as LinkIcon } from 'lucide-react';
import { apps, gradeLabels } from '@/data/apps';
import { PortalHeader } from '@/components/PortalHeader';
import { DirectoryCategories } from '@/components/DirectoryCategories';
import { MascotBot } from '@/components/MascotBot';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { useCyberProgress } from '@/hooks/useCyberProgress';
import { collections, connectionLabels, directoryMeta, directoryQuery, filterDirectory, initialFilters, parseDirectoryState, parseSavedTools, type DirectoryFilters } from '@/lib/directory';
import { directoryCategoryFor, directoryLabel } from '@/lib/directory-categories';
import type { AppEntry } from '@/types/app';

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
  const [filters, setFilters] = useState<DirectoryFilters>(initialFilters);
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [offline, setOffline] = useState(false);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [storageReady, setStorageReady] = useState(false);
  useEffect(() => {
    const readUrl = () => setFilters(parseDirectoryState(window.location.search, ids));
    const updateConnection = () => setOffline(!navigator.onLine);
    const frame = requestAnimationFrame(() => {
    readUrl(); updateConnection();
    try { setSaved(parseSavedTools(localStorage.getItem(savedKey), ids)); }
    catch { setNotice('Saved tools could not be read. Your other drafts have not been changed. Export this session before closing it.'); }
    setStorageReady(true);
    });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const oldAnchor = window.location.hash.slice(1);
    if (oldAnchor === 'power-skills' || oldAnchor.startsWith('pathway-')) window.location.replace('/pathways#' + oldAnchor);
    else if (oldAnchor === 'crew-directory' || oldAnchor.startsWith('crew-')) window.location.replace('/community#' + oldAnchor);
    window.addEventListener('popstate', readUrl); window.addEventListener('online', updateConnection); window.addEventListener('offline', updateConnection);
    const sync = (event: StorageEvent) => { if (event.key === savedKey) { try { setSaved(parseSavedTools(event.newValue, ids)); } catch { /* Keep the current list. */ } } };
    window.addEventListener('storage', sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('popstate', readUrl); window.removeEventListener('online', updateConnection); window.removeEventListener('offline', updateConnection); window.removeEventListener('storage', sync); };
  }, []);
  const results = useMemo(() => filterDirectory(apps, filters, saved), [filters, saved]);
  const update = (patch: Partial<DirectoryFilters>, focus = false, replace = false) => {
    const next = { ...filters, ...patch }; setFilters(next);
    window.history[replace ? 'replaceState' : 'pushState']({}, '', '/' + directoryQuery(next) + '#directory');
    if (focus) requestAnimationFrame(() => resultsHeading.current?.focus());
  };
  const reset = () => update({ ...initialFilters, shared: [] }, true);
  const storeSaved = (list: string[]) => {
    const unique = [...new Set(list)].filter(id => ids.includes(id)); setSaved(unique);
    try { localStorage.setItem(savedKey, JSON.stringify({ version: 1, tools: unique })); setNotice(en ? 'Saved on this browser. Export a backup to use on another device.' : 'បានរក្សាក្នុងកម្មវិធីរុករកនេះ។ នាំចេញច្បាប់ចម្លងសម្រាប់ឧបករណ៍ផ្សេង។'); }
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
    if (app.id === 'teacher-toolkit') return en ? 'Open online and select Make available offline. Wait for confirmation, then test airplane mode. Drafts remain on this browser.' : 'បើកពេលមានអ៊ីនធឺណិត រួចជ្រើសប្រើក្រៅបណ្ដាញ។ រង់ចាំបញ្ជាក់ ហើយសាកល្បងបិទអ៊ីនធឺណិត។ សេចក្ដីព្រាងនៅលើកម្មវិធីរុករកនេះ។';
    if (['learning-dictionary', 'learning-stories'].includes(app.id)) return en ? 'Download the offline text pack first. The downloaded HTML file contains reading text; voice generation needs internet.' : 'ទាញយកកញ្ចប់អត្ថបទជាមុន។ ឯកសារ HTML មានអត្ថបទអាន។ ការបង្កើតសំឡេងត្រូវការអ៊ីនធឺណិត។';
    if (directoryMeta(app).connection === 'partial') return en ? 'Creating speech or translating requires the online service. Download generated audio or export/print your work before disconnecting.' : 'ការបង្កើតសំឡេង ឬបកប្រែត្រូវការអ៊ីនធឺណិត។ ទាញយកសំឡេង ឬបោះពុម្ពការងារមុនផ្ដាច់អ៊ីនធឺណិត។';
    return en ? 'Open with internet access. A listing does not include this site in Khmer One’s offline downloads. Check the destination’s own availability and permissions.' : 'បើកដោយមានអ៊ីនធឺណិត។ តំណនេះមិនបញ្ចូលគេហទំព័រនោះក្នុងការទាញយកក្រៅបណ្ដាញរបស់ខ្មែរវ័នទេ។';
  };
  return <div className={`site-shell directory-release ${locale === 'km' ? 'khmer' : 'english'}`}><PortalHeader settings={settings}/>
    <main id="main">
      <section className="directory-intro wrap"><span className="eyebrow">{en ? 'FREE TOOLS · ONE STARTING POINT' : 'ឧបករណ៍ឥតគិតថ្លៃ · ចាប់ផ្ដើមពីទីនេះ'}</span><h1>{en ? 'What will you learn today?' : 'តើអ្នកចង់រៀនអ្វីថ្ងៃនេះ?'}</h1><p>{en ? 'Find the right tool for your lesson, your next skill or your family. Start with a word or a category.' : 'ស្វែងរកឧបករណ៍សម្រាប់មេរៀន ជំនាញថ្មី ឬគ្រួសារ។ ចាប់ផ្ដើមដោយពាក្យ ឬប្រភេទ។'}</p></section>
      <section id="directory" className="wrap directory-workspace" aria-label={en ? 'Tool directory' : 'បញ្ជីឧបករណ៍'}><span id="apps"/>
        <label className="directory-search"><Search aria-hidden="true" size={23}/><span className="sr-only">{en ? 'Search tools in English or Khmer' : 'ស្វែងរកឧបករណ៍ជាខ្មែរ ឬអង់គ្លេស'}</span><input ref={searchRef} type="search" maxLength={240} value={filters.q} placeholder={en ? 'Search tools in English or Khmer…' : 'ស្វែងរកឧបករណ៍ជាខ្មែរ ឬអង់គ្លេស…'} onChange={e => update({ q: e.target.value }, false, true)}/>{filters.q && <button onClick={() => { update({q:''}, false, true); searchRef.current?.focus(); }} aria-label={en ? 'Clear search' : 'លុបពាក្យស្វែងរក'}>×</button>}</label>
        <DirectoryCategories apps={apps} locale={locale} selected={filters.category} onSelect={category => update({ ...initialFilters, category, shared: [] }, true)}/>
        <details className="directory-filters" open><summary>{en ? 'Refine your results' : 'តម្រងលទ្ធផល'}</summary><div className="directory-filter-grid">
          <label>{en ? 'Audience' : 'អ្នកប្រើ'}<select value={filters.audience} onChange={e => update({ audience: e.target.value })}><option value="all">{en ? 'Everyone' : 'គ្រប់គ្នា'}</option><option value="student">{en ? 'Students' : 'សិស្ស'}</option><option value="teacher">{en ? 'Teachers' : 'គ្រូ'}</option><option value="family">{en ? 'Families' : 'គ្រួសារ'}</option><option value="girls">{en ? 'Girls & young women' : 'ក្មេងស្រី និងស្ត្រីវ័យក្មេង'}</option></select></label>
          <label>{en ? 'Level' : 'កម្រិត'}<select value={filters.grade} onChange={e => update({ grade: e.target.value as DirectoryFilters['grade'] })}><option value="all">{en ? 'All levels' : 'គ្រប់កម្រិត'}</option>{Object.entries(gradeLabels).map(([id, label]) => <option key={id} value={id}>{label[locale]}</option>)}</select></label>
          <label>{en ? 'Language listed' : 'ភាសាក្នុងបញ្ជី'}<select value={filters.language} onChange={e => update({ language: e.target.value })}><option value="all">{en ? 'Any language' : 'គ្រប់ភាសា'}</option><option value="km">ខ្មែរ</option><option value="en">English</option></select></label>
          <label>{en ? 'Connection' : 'ការតភ្ជាប់'}<select value={filters.connection} onChange={e => update({ connection: e.target.value })}><option value="all">{en ? 'Any connection' : 'គ្រប់ប្រភេទ'}</option>{Object.entries(connectionLabels).map(([id, label]) => <option key={id} value={id}>{label[locale]}</option>)}</select></label>
          <label>{en ? 'Format' : 'ទម្រង់'}<select value={filters.format} onChange={e => update({ format: e.target.value })}><option value="all">{en ? 'All formats' : 'គ្រប់ទម្រង់'}</option><option value="simulation">{en ? 'Simulation / model' : 'ការក្លែងធ្វើ / គំរូ'}</option></select></label>
        </div></details>
        <div className="directory-results-head"><div><h2 ref={resultsHeading} tabIndex={-1} id="directory-results-title">{filters.shared.length ? (en ? 'Shared collection' : 'កម្រងដែលបានចែករំលែក') : filters.saved ? (en ? 'Your saved tools' : 'ឧបករណ៍បានរក្សារបស់អ្នក') : directoryLabel(filters.category, locale)}</h2><p aria-live="polite" aria-atomic="true">{results.length} {en ? (results.length === 1 ? 'tool' : 'tools') : 'ឧបករណ៍'}</p></div><div className="directory-actions"><button className="directory-button" aria-pressed={filters.saved} onClick={() => update({ saved: !filters.saved }, true)}><Bookmark size={16}/>{en ? 'Saved' : 'បានរក្សា'} ({saved.length})</button><button className="directory-button" onClick={reset}>{en ? 'Clear all filters' : 'លុបតម្រងទាំងអស់'}</button></div></div>
        {offline && <p role="status" className="directory-notice">{en ? 'You are offline. Saved links are a shortlist, not downloaded apps. Open a previously downloaded pack or reconnect.' : 'អ្នកនៅក្រៅបណ្ដាញ។ តំណបានរក្សាមិនមែនជាកម្មវិធីបានទាញយកទេ។ សូមបើកកញ្ចប់បានទាញយក ឬភ្ជាប់អ៊ីនធឺណិត។'}</p>}
        {(filters.saved || filters.shared.length > 0) && <div className="collection-controls"><p>{en ? 'Saved on this browser only. Export a backup before moving to another device or web address.' : 'រក្សាលើកម្មវិធីរុករកនេះតែប៉ុណ្ណោះ។ នាំចេញមុនផ្លាស់ឧបករណ៍ ឬអាសយដ្ឋានគេហទំព័រ។'}</p><div className="directory-actions"><button className="directory-button" disabled={!results.length} onClick={share}><LinkIcon size={16}/>{en ? 'Copy public links' : 'ចម្លងតំណសាធារណៈ'}</button><button className="directory-button" onClick={() => saveFile('Khmer-One-Saved-Tools.json', JSON.stringify({ version: 1, tools: saved }, null, 2))}><Download size={16}/>{en ? 'Export saved tools' : 'នាំចេញឧបករណ៍បានរក្សា'}</button><button className="directory-button" onClick={() => importRef.current?.click()}><Upload size={16}/>{en ? 'Import' : 'នាំចូល'}</button><button className="directory-button" onClick={() => window.print()}><Printer size={16}/>{en ? 'Print this list' : 'បោះពុម្ពបញ្ជីនេះ'}</button>{filters.shared.length > 0 && <button className="directory-button" onClick={() => storeSaved([...saved, ...filters.shared])}>{en ? 'Save this collection' : 'រក្សាកម្រងនេះ'}</button>}{saved.length > 0 && <button className="directory-button" onClick={() => { if (window.confirm(en ? 'Clear saved tool links? Your lesson drafts and downloads will stay untouched.' : 'លុបតំណដែលបានរក្សា? សេចក្ដីព្រាង និងការទាញយកនៅដដែល។')) storeSaved([]); }}>{en ? 'Clear saved tools' : 'លុបឧបករណ៍បានរក្សា'}</button>}</div></div>}
        <input ref={importRef} type="file" accept=".json,application/json" hidden aria-label="Import saved tools" onChange={e => void importSaved(e.target.files?.[0])}/>
        <p className="directory-status" role="status">{notice}</p>
        <div id="directory-results" className="compact-tool-grid">{results.map(app => { const meta = directoryMeta(app); const selected = saved.includes(app.id); return <article className="compact-tool-card" key={app.id} id={`tool-${app.id}`}>
          <div className="tool-type">{meta.external ? (en ? 'Separate website ↗' : 'គេហទំព័រផ្សេង ↗') : (en ? 'Khmer One tool' : 'ឧបករណ៍ខ្មែរវ័ន')}</div><h3>{app.title[locale]}</h3><p className="tool-summary">{app.tagline[locale]}</p><div className="tool-badges"><span>{meta.languages.includes('km') ? 'ខ្មែរ / English' : 'English'}</span><span>{connectionLabels[meta.connection][locale]}</span></div>
          <div className="tool-actions">{app.url && <a href={app.url} className="tool-open" onClick={() => cyber.exploreApp(app.id)} {...(meta.external ? {target:'_blank', rel:'noopener noreferrer'} : {})} aria-label={`${en ? 'Open' : 'បើក'} ${app.title[locale]}${meta.external ? (en ? ' (new tab)' : ' (ផ្ទាំងថ្មី)') : ''}`}>{en ? 'Open' : 'បើក'}<ArrowUpRight size={17}/></a>}<button className="directory-button" disabled={!storageReady} aria-pressed={selected} aria-label={`${selected ? (en ? 'Unsave' : 'ដកចេញ') : (en ? 'Save' : 'រក្សា')} ${app.title[locale]}`} onClick={() => storeSaved(selected ? saved.filter(id => id !== app.id) : [...saved, app.id])}><Bookmark size={16} fill={selected ? 'currentColor' : 'none'}/>{selected ? (en ? 'Saved' : 'បានរក្សា') : (en ? 'Save' : 'រក្សា')}</button></div>
          <details className="tool-details"><summary aria-label={`${en ? 'Details for' : 'ព័ត៌មាន'} ${app.title[locale]}`}>{en ? 'Details' : 'ព័ត៌មានលម្អិត'}</summary><p>{app.description[locale]}</p><p>{connectionDetail(app)}</p><dl><dt>{en ? 'Provider / destination' : 'អ្នកផ្ដល់ / គោលដៅ'}</dt><dd>{meta.provider}</dd><dt>{en ? 'Level' : 'កម្រិត'}</dt><dd>{app.grades.map(g => gradeLabels[g][locale]).join(' · ')}</dd><dt>{en ? 'Catalog source reviewed' : 'បានពិនិត្យប្រភពបញ្ជី'}</dt><dd>{meta.sourceReviewed}</dd><dt>{en ? 'Live interactions verified' : 'បានពិនិត្យមុខងារផ្ទាល់'}</dt><dd>{en ? 'Not yet recorded for this release' : 'មិនទាន់បានកត់ត្រាសម្រាប់កំណែនេះ'}</dd></dl>{app.notice && <p className="directory-notice">{app.notice[locale]}</p>}<p className="tool-fine">{en ? 'Language and features follow the project listing. Khmer text needs qualified review. A listing does not establish ownership, partnership or endorsement.' : 'ភាសា និងមុខងារផ្អែកលើបញ្ជីគម្រោង។ អត្ថបទខ្មែរត្រូវការអ្នកជំនាញពិនិត្យ។ បញ្ជីនេះមិនបញ្ជាក់ភាពជាម្ចាស់ ដៃគូ ឬការគាំទ្រទេ។'}</p><a href={`https://github.com/Jrmyster/khmerone/issues/new?title=${encodeURIComponent('Directory problem: ' + app.title.en)}`} target="_blank" rel="noopener noreferrer">{en ? 'Report a problem (GitHub)' : 'រាយការណ៍បញ្ហា (GitHub)'}</a></details>
        </article>; })}</div>
        {!results.length && <div className="empty-state"><Search size={28}/><h3>{en ? 'No tools match yet' : 'មិនទាន់មានឧបករណ៍ត្រូវគ្នា'}</h3><p>{en ? 'Try fewer filters, another word, or save a tool from All apps.' : 'សាកតម្រងតិចជាងនេះ ពាក្យផ្សេង ឬរក្សាឧបករណ៍ពីកម្មវិធីទាំងអស់។'}</p><button onClick={reset}>{en ? 'Show all tools' : 'បង្ហាញឧបករណ៍ទាំងអស់'}</button></div>}
        {filters.q && <p className="directory-more"><a href={`/search?q=${encodeURIComponent(filters.q)}`}>{en ? 'Looking for a word, story or lesson? Search all content →' : 'ចង់រកពាក្យ រឿង ឬមេរៀន? ស្វែងរកមាតិកាទាំងអស់ →'}</a></p>}
      </section>
      <section id="collections" className="wrap directory-collections"><span className="eyebrow">{en ? 'A GOOD PLACE TO START' : 'កន្លែងល្អសម្រាប់ចាប់ផ្ដើម'}</span><h2>{en ? 'Turn tools into a learning journey' : 'ប្រើឧបករណ៍សម្រាប់ដំណើរសិក្សា'}</h2><p>{en ? 'Suggested sequences to adapt with your class. Teacher review is still pending.' : 'លំដាប់សកម្មភាពដែលអ្នកអាចកែសម្រួលសម្រាប់ថ្នាក់។ ការពិនិត្យដោយគ្រូនៅរង់ចាំ។'}</p><div className="learning-collection-grid">{collections.map(c => <article key={c.id}><h3>{c.title[locale]}</h3><p>{c.summary[locale]}</p><ol>{c.ids.map(id => { const app = apps.find(a => a.id === id)!; return <li key={id}><a href={app.url!}>{app.title[locale]}</a></li>; })}</ol><div className="directory-actions"><button className="directory-button" onClick={() => update({ ...initialFilters, shared: c.ids }, true)}>{en ? 'View tools' : 'មើលឧបករណ៍'}</button><button className="directory-button" disabled={!storageReady} onClick={() => storeSaved([...saved, ...c.ids])}>{en ? 'Save collection' : 'រក្សាកម្រង'}</button></div></article>)}</div></section>
      <section id="mission" className="wrap directory-mission"><h2>{en ? 'Learning should be easy to find.' : 'ការសិក្សាគួរតែងាយស្រួលស្វែងរក។'}</h2><p>{en ? 'Khmer One brings learning tools together for Cambodian students, teachers and families. Choose a useful activity, practise a skill and share what you learn.' : 'ខ្មែរវ័នប្រមូលឧបករណ៍សម្រាប់សិស្ស គ្រូ និងគ្រួសារកម្ពុជា។ ជ្រើសសកម្មភាព ហាត់ជំនាញ និងចែករំលែកចំណេះដឹង។'}</p><div className="directory-actions"><a href="/pathways">{en ? 'Skill pathways' : 'ផ្លូវជំនាញ'}</a><a href="/community">{en ? 'Community ideas & health links' : 'គំនិតសហគមន៍ និងតំណសុខភាព'}</a><a href="/cambodia-tomorrow">{en ? 'Cambodia Tomorrow & future concepts' : 'កម្ពុជាថ្ងៃស្អែក និងគំនិតអនាគត'}</a></div></section>
    </main><footer className="wrap directory-footer">Khmer One · {en ? 'Public tools. Local saved lists. No account required to browse.' : 'ឧបករណ៍សាធារណៈ។ បញ្ជីរក្សាលើឧបករណ៍។ មិនត្រូវការគណនីសម្រាប់មើល។'}</footer>
    <MascotBot locale={locale} query={filters.q} resultCount={results.length} onSelectFilter={f => { const app = apps.find(a => a.category === f); update({ ...initialFilters, category: app ? directoryCategoryFor(app) : 'all' }, true); }} onFocusSearch={() => searchRef.current?.focus()}/>
  </div>;
}
