'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import {useEffect,useMemo,useState} from 'react';
import { ArrowRight,BookOpen,CheckCircle2,Clock,Search,ChevronRight } from 'lucide-react';
import {PortalHeader} from '@/components/PortalHeader';
import {usePortalSettings} from '@/hooks/usePortalSettings';
import {directoryCategories,type DirectorySelection} from '@/lib/directory-categories';
import {courseHref,courseProgressKey,courseStatus,emptyCourseProgress,parseCourseProgress,type CourseProgress} from '@/lib/course-progress';
import type {Course,CourseLevel} from '@/data/phase4/types';
import type {Pair} from '@/data/phase3/types';
import type {Locale} from '@/types/app';
export const levelLabels:Record<CourseLevel,Pair>={beginner:['Beginner','អ្នកចាប់ផ្តើម'],intermediate:['Intermediate','មធ្យម'],teacher:['Teachers','គ្រូបង្រៀន'],community:['Community & families','សហគមន៍ និងគ្រួសារ']};
type Summary=Pick<Course,'id'|'category'|'level'|'title'|'summary'|'objective'|'steps'|'criteria'>;
const readCategory=():DirectorySelection=>{const value=new URLSearchParams(location.search).get('category');return directoryCategories.find(c=>c.id===value)?.id??'all';};
export function CourseIndex({courses}:{courses:Summary[]}){
 const settings=usePortalSettings(),{locale}=settings,en=locale==='en',p=(pair:Pair)=>pair[en?0:1];
 const [category,setCategory]=useState<DirectorySelection>('all'),[query,setQuery]=useState(''),[started,setStarted]=useState(false);
 const [progress,setProgress]=useState<Record<string,CourseProgress>>({}),[ready,setReady]=useState(false),[storageProblem,setStorageProblem]=useState(false);
 useEffect(()=>{
  const sync=()=>{const next:Record<string,CourseProgress>={};try{for(const c of courses)next[c.id]=parseCourseProgress(localStorage.getItem(courseProgressKey(c.id)),c);}catch{setStorageProblem(true);}setProgress(next);setReady(true);};
  const loadCategory=()=>setCategory(readCategory());
  const frame=requestAnimationFrame(()=>{loadCategory();sync();});
  window.addEventListener('storage',sync);window.addEventListener('pageshow',sync);window.addEventListener('focus',sync);window.addEventListener('popstate',loadCategory);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('storage',sync);window.removeEventListener('pageshow',sync);window.removeEventListener('focus',sync);window.removeEventListener('popstate',loadCategory);};
 },[courses]);
 const select=(id:DirectorySelection)=>{setCategory(id);const url=new URL(location.href);if(id==='all')url.searchParams.delete('category');else url.searchParams.set('category',id);history.pushState(null,'',url.pathname+url.search);};
 const statuses=useMemo(()=>Object.fromEntries(courses.map(c=>[c.id,courseStatus(progress[c.id]??emptyCourseProgress(),c)])),[courses,progress]);
 const visible=courses.filter(c=>(category==='all'||c.category===category)&&(!started||statuses[c.id].completed>0||statuses[c.id].reviewed>0)&&(!query.trim()||[...c.title,...c.summary,...c.objective].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
 const totalApps=new Set(courses.flatMap(c=>c.steps.map(s=>s.appId))).size;
 return <div className="site-shell phase2-shell course-shell"><PortalHeader settings={settings}/><main className="wrap course-main" id="main" lang={locale}>
 <header className="course-hero"><div><a className="course-crumb" href="/">{en?'← Browse tools':'← រកមើលឧបករណ៍'}</a><h1>{en?'Learning pathways':'ផ្លូវសិក្សាតាមមុខវិជ្ជា'}</h1><p>{en?'Follow a course, practise with Khmer One tools and finish with a small project. Choose a subject to begin.':'សិក្សាតាមវគ្គ ហាត់ជាមួយឧបករណ៍ខ្មែរវ័ន និងបញ្ចប់ដោយគម្រោងតូចមួយ។ ជ្រើសមុខវិជ្ជាដើម្បីចាប់ផ្តើម។'}</p></div><div className="course-stats" aria-label={en?'Course catalog summary':'សង្ខេបបញ្ជីវគ្គសិក្សា'}><div><strong>{courses.length}</strong><span>{en?'Courses':'វគ្គសិក្សា'}</span></div><div><strong>{totalApps}</strong><span>{en?'Existing apps':'កម្មវិធីមានស្រាប់'}</span></div><div><strong>{courses.reduce((n,c)=>n+c.steps.length,0)}</strong><span>{en?'Learning steps':'ជំហានសិក្សា'}</span></div></div></header>
 <p><a className="course-action" href="/my-learning">{en?"My learning dashboard":"ផ្ទាំងសិក្សារបស់ខ្ញុំ"} <ArrowRight size={17}/></a></p>
 <section className="course-filter" aria-label={en?'Course filters':'តម្រងវគ្គសិក្សា'}>
 <label className="course-search"><Search aria-hidden="true" size={20}/><span className="sr-only">{en?'Search courses':'ស្វែងរកវគ្គសិក្សា'}</span><input value={query} maxLength={120} onChange={e=>setQuery(e.target.value)} placeholder={en?'Search courses in English or Khmer':'ស្វែងរកវគ្គជាអង់គ្លេស ឬខ្មែរ'}/></label>
 <label className="course-check"><input type="checkbox" checked={started} onChange={e=>setStarted(e.target.checked)} disabled={!ready}/>{en?'My started courses':'វគ្គដែលខ្ញុំបានចាប់ផ្តើម'}</label>
 <div className="course-category-list" role="group" aria-label={en?'Choose category':'ជ្រើសប្រភេទ'}><button aria-pressed={category==='all'} onClick={()=>select('all')}>{en?'All courses':'វគ្គទាំងអស់'}</button>{directoryCategories.map(c=><button key={c.id} aria-pressed={category===c.id} onClick={()=>select(c.id)}>{c.label[locale]}</button>)}</div>
 </section>
 {storageProblem&&<p className="course-note" role="status">{en?'Course progress could not be loaded from browser storage. Courses remain available.':'មិនអាចផ្ទុកវឌ្ឍនភាពពីកម្មវិធីរុករក។ វគ្គសិក្សានៅតែអាចប្រើបាន។'}</p>}
 <p className="course-result-count" role="status">{visible.length} {en?'courses':'វគ្គសិក្សា'}</p>
 {directoryCategories.filter(cat=>visible.some(c=>c.category===cat.id)).map(cat=><section className="course-group" aria-labelledby={'category-'+cat.id} key={cat.id}><h2 id={'category-'+cat.id}>{cat.label[locale]}</h2><div className="course-grid">{visible.filter(c=>c.category===cat.id).map(c=>{
 const status=statuses[c.id];const hasStarted=status.completed>0||status.reviewed>0;const minutes=c.steps.reduce((n,step)=>n+step.minutes,0);
 return <article key={c.id} className="course-card"><div className="course-card-meta"><span>{p(levelLabels[c.level])}</span><span><Clock size={16} aria-hidden="true"/>{minutes} {en?'min':'នាទី'}</span></div><h3><a href={courseHref(c.id)}>{p(c.title)}</a></h3><p>{p(c.summary)}</p><div className="course-card-progress"><span>{status.completed}/{c.steps.length} {en?'steps completed':'ជំហានបានបញ្ចប់'}</span>{status.finished&&<span className="course-done"><CheckCircle2 size={17} aria-hidden="true"/>{en?'Complete':'បានបញ្ចប់'}</span>}<progress value={status.completed} max={c.steps.length} aria-label={p(c.title)}/></div><a className="course-action" href={courseHref(c.id)+(hasStarted&&status.next?'#step-'+status.next:hasStarted&&!status.finished?'#project':'')}>{status.finished?(en?'Review course':'ពិនិត្យវគ្គឡើងវិញ'):hasStarted?(en?'Resume course':'បន្តវគ្គ'):(en?'Start course':'ចាប់ផ្តើមវគ្គ')} <ArrowRight size={18} aria-hidden="true"/></a></article>;
 })}</div></section>)}
 {!visible.length&&<div className="course-empty"><BookOpen size={28}/><p>{en?'No courses match these filters.':'គ្មានវគ្គត្រូវនឹងតម្រងនេះ។'}</p><button className="directory-button" onClick={()=>{setQuery('');setStarted(false);select('all');}}>{en?'Show all courses':'បង្ហាញវគ្គទាំងអស់'}</button></div>}
 <footer className="course-note"><p>{en?'Courses are self-paced practice. Progress stays in this browser; it is not a qualification. English and Khmer curriculum drafts await qualified review. Some original tools are external or require internet; use the guided lesson and a paper activity when needed.':'វគ្គសិក្សាជាការហាត់តាមល្បឿនផ្ទាល់ខ្លួន។ វឌ្ឍនភាពនៅក្នុងកម្មវិធីរុករកនេះ មិនមែនគុណវុឌ្ឍិទេ។ មាតិកាព្រាងអង់គ្លេស និងខ្មែររង់ចាំការពិនិត្យពីអ្នកជំនាញ។ ឧបករណ៍ដើមខ្លះនៅគេហទំព័រផ្សេង ឬត្រូវការអ៊ីនធឺណិត។ ប្រើមេរៀនណែនាំ និងសកម្មភាពលើក្រដាសតាមតម្រូវការ។'}</p><a href="/pathways">{en?'Explore the original career and skill pathways':'ស្វែងយល់ផ្លូវអាជីព និងជំនាញដើម'} <ChevronRight size={16} aria-hidden="true"/></a></footer>
 </main></div>;
}
