'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- Preserve native history and avoid preloading the directory. */
import {lazy,Suspense,useRef, useState, type CSSProperties} from 'react';
import {ArrowRight, Atom, Bookmark, BookOpen, Bot, ChevronLeft, ChevronRight, Compass, Eye, FileText, FlaskConical, House, LayoutGrid, MapPin, Menu, MessagesSquare, Moon, PanelsTopLeft, ScanLine, Search, Store, Sun, Wallet, X} from 'lucide-react';
import type {usePortalSettings} from '@/hooks/usePortalSettings';
import type {Locale} from '@/types/app';
import {directoryCategories} from '@/lib/directory-categories';
import {rememberDirectoryReturn} from '@/lib/directory-navigation';
import {AngkorWatIcon} from './AngkorWatIcon';
import {Rasmey} from './Rasmey';
import {Speak} from './life/Speech';
import {Scene} from './woven/Scene';
import './woven.css';

const Town=lazy(()=>import('./town/Town'));
export type Landing='riverside'|'home'|'town'|'workbench'|'classic';
export function landingView(search:string, hash:string):Landing {
  const view=new URLSearchParams(search).get('view');
  if(view==='riverside'||view==='town'||view==='workbench'||view==='classic')return view;
  if(hash==='#mission'||hash==='#search-tools')return 'classic';
  return 'home';
}
const town='/?view=town', bench='/?view=workbench';
const category=(id:typeof directoryCategories[number]['id'])=>'/?category='+id+'#directory';
const tasks=[
  ['Practise English','ហាត់ភាសាអង់គ្លេស', MessagesSquare, category('english-reading'),'#42fff0'],
  ['Explore science','ស្វែងយល់វិទ្យាសាស្ត្រ', Atom, category('science-math-computing'),'#54baff'],
  ['Prepare a lesson','រៀបចំមេរៀន', BookOpen, bench,'#ffd15a'],
  ['Find a place','រកទីតាំង', MapPin, '/khmer-maps/','#ff8964'],
  ['Scan a document','ស្កេនឯកសារ', ScanLine, '/everyday/document-scanner','#db99ff'],
  ['Manage money','គ្រប់គ្រងប្រាក់', Wallet, category('work-money-skills'),'#5bfab3']
] as const;
const stops=[
  ['School','សាលារៀន',BookOpen,category('teaching-classroom'),'Lesson plans and classroom tools','ផែនការមេរៀន និងឧបករណ៍ក្នុងថ្នាក់'],
  ['Science lab','មន្ទីរពិសោធន៍',FlaskConical,category('science-math-computing'),'Try an experiment or a simulation','សាកល្បងពិសោធន៍ ឬការក្លែងធ្វើ'],
  ['Market','ផ្សារ',Store,'/everyday/market','Practise paying and checking change','ហាត់បង់ប្រាក់ និងពិនិត្យប្រាក់អាប់'],
  ['Khmer Maps','ផែនទីខ្មែរ',MapPin,'/khmer-maps/','Find places and plan a route','ស្វែងរកទីតាំង និងរៀបចំផ្លូវ']
] as const;
const nav=[
  ['Home','ដើម',House,'/'],['Search','ស្វែងរក',Search,'/?view=tools#search-tools'],
  ['All tools','ឧបករណ៍ទាំងអស់',LayoutGrid,'/?view=tools#directory'],['Saved','បានរក្សា',Bookmark,'/?saved=1#directory']
] as const;
const links=[
  [town,'Explore the town','ស្វែងយល់ពីទីក្រុង'],[bench,'Workbench','កន្លែងបង្កើត'],
  ['/everyday','Everyday tools','ឧបករណ៍ប្រចាំថ្ងៃ'],['/classroom','Classroom','ថ្នាក់រៀន'],
  ['/classroom?role=student','Practise a skill','ហាត់ជំនាញ'],['/courses','Learning pathways','ផ្លូវសិក្សា'],
  ['/my-learning','My learning','ការសិក្សារបស់ខ្ញុំ'],['/?view=collections#collections','Lesson collections','កម្រងមេរៀន'],
  ['/learning','Learning studio','កន្លែងសិក្សា'],['/atlas/','3D studio','ស្ទូឌីយោ 3D'],
  ['/khmer-maps/','Khmer Maps','ផែនទីខ្មែរ'],['/school-connect','School Connect Cambodia','ជួយសាលា'],
  ['/guide','How to use tools','របៀបប្រើឧបករណ៍'],['/offline-guide','Offline guide','របៀបប្រើក្រៅបណ្ដាញ'],
  ['/settings','Appearance & accessibility','រូបរាង និងភាពងាយស្រួល'],['/?view=classic','Classic homepage','ទំព័រដើមចាស់']
] as const;

type Settings=ReturnType<typeof usePortalSettings>;
function Helper({settings:s}:{settings:Settings}){
  return <div className="we-help">
    {(s.lowData||s.contrast)&&<Bot aria-hidden/>}
    <Rasmey locale={s.locale} reduce={s.reduce||s.lowData||s.contrast} label={s.locale==='en'?'Help me choose':'ជួយខ្ញុំជ្រើសរើស'}/>
    <ArrowRight aria-hidden/>
  </div>;
}
function Actions({settings:s}:{settings:Settings}){
  const en=s.locale==='en', i=en?0:1;
  const heading=en?'I want to…':'ខ្ញុំចង់…';
  return <div className="we-start">
    <section className="we-silk">
      <Scene kind="silk" settings={s}/>
      <div className="we-intro">
        <h1>{heading}</h1>
        <Speak key={s.locale} locale={s.locale} text={heading+' '+tasks.map(t=>t[i]).join(en?'. ':'។ ')}/>
      </div>
      <div className="we-actions">
        {tasks.map(([label,km,Icon,href,color])=>
          <a key={href} href={href} style={{'--thread':color} as CSSProperties}
            onClick={()=>rememberDirectoryReturn(href)}>
            <Icon aria-hidden/><span>{en?label:km}</span><ArrowRight aria-hidden/>
          </a>)}
        <Helper settings={s}/>
      </div>
    </section>
    <nav className="we-discover" aria-label={en?'Explore and create':'ស្វែងយល់ និងបង្កើត'}>
      <a className="we-town-card" href={town}><Scene kind="preview" settings={s}/><Compass aria-hidden/><span>{en?'Explore the town':'ស្វែងយល់ពីទីក្រុង'}</span><ArrowRight aria-hidden/></a>
      <a className="we-bench-card" href={bench}><PanelsTopLeft aria-hidden/><span>{en?'Workbench':'កន្លែងបង្កើត'}</span><ArrowRight aria-hidden/></a>
    </nav>
  </div>;
}
function Riverside({settings:s}:{settings:Settings}){
  const en=s.locale==='en';
  return <section className="we-river">
    <div className="we-map">
      <Scene kind="town" settings={s}/>
      <div className="we-town-title"><h1>{en?'Explore the town':'ស្វែងយល់ពីទីក្រុង'}</h1>
        <p>{en?'Tap a place to find tools.':'ចុចទីតាំងដើម្បីរកឧបករណ៍។'}</p></div>
      {stops.map(([label,km,Icon,href],index)=>
        <a key={href} className={'we-stop we-s'+index} href={href} onClick={()=>rememberDirectoryReturn(href)}>
          <Icon aria-hidden/>{en?label:km}<ChevronRight aria-hidden/>
        </a>)}
      <Helper settings={s}/>
    </div>
    <div className="we-stops">
      <h2>{en?'Where would you like to go?':'តើអ្នកចង់ទៅណា?'}</h2>
      {stops.map(([label,km,Icon,href,enDetail,kmDetail])=>
        <a key={href} href={href} onClick={()=>rememberDirectoryReturn(href)}><Icon aria-hidden/><span>{en?label:km}<small>{en?enDetail:kmDetail}</small></span><ChevronRight aria-hidden/></a>)}
      <a href={bench}><PanelsTopLeft aria-hidden/>{en?'Open the workbench':'បើកកន្លែងបង្កើត'}<ArrowRight aria-hidden/></a>
    </div>
  </section>;
}
const creations=[
  {name:['Lesson','មេរៀន'],title:['A printable lesson','មេរៀនសម្រាប់បោះពុម្ព'],detail:['Plan activities, add questions and print.','រៀបចំសកម្មភាព បន្ថែមសំណួរ និងបោះពុម្ព។'],action:['Create a lesson','បង្កើតមេរៀន'],url:'/teacher-toolkit?kind=lesson',
   example:['The water cycle','វដ្តទឹក'],lines:[['Draw a lake, a cloud and a mountain.','គូរបឹង ពពក និងភ្នំ។'],['Add arrows for evaporation, condensation and rainfall.','គូរព្រួញបង្ហាញការហួត ការកកជាញើស និងការធ្លាក់ភ្លៀង។'],['Ask where the water goes after it rains.','សួរថា តើទឹកទៅណាបន្ទាប់ពីភ្លៀងធ្លាក់?']]},
  {name:['Quiz','សំណួរ'],title:['A classroom quiz','កម្រងសំណួរក្នុងថ្នាក់'],detail:['Write questions and print an answer key.','សរសេរសំណួរ និងបោះពុម្ពចម្លើយ។'],action:['Create a quiz','បង្កើតសំណួរ'],url:'/teacher-toolkit?kind=quiz',
   example:['How do clouds form?','តើពពកកើតឡើងដូចម្ដេច?'],lines:[['A. Water vapour cools into droplets.','ក. ចំហាយទឹកត្រជាក់ក្លាយជាដំណក់ទឹក។'],['B. Rain flows into a river.','ខ. ទឹកភ្លៀងហូរចូលទន្លេ។'],['Answer A. The process is called condensation.','ចម្លើយ ក។ ដំណើរការនេះហៅថា ការកកជាញើស។']]},
  {name:['Audio','សំឡេង'],title:['A listening activity','សកម្មភាពស្ដាប់'],detail:['Turn Khmer text into an MP3 online.','បម្លែងអត្ថបទខ្មែរទៅជា MP3 តាមអ៊ីនធឺណិត។'],action:['Make audio','បង្កើតសំឡេង'],url:'/teacher-audio',
   example:['Listen and repeat','ស្ដាប់ ហើយនិយាយតាម'],lines:[['Rain falls on the rice fields.','ភ្លៀងធ្លាក់លើវាលស្រែ។'],['Water flows into the river.','ទឹកហូរចូលទន្លេ។']]},
  {name:['PDF','PDF'],title:['An organised PDF','ឯកសារ PDF'],detail:['Combine files or put pages in order.','បញ្ចូលឯកសារចូលគ្នា ឬតម្រៀបទំព័រ។'],action:['Organise a PDF','រៀបចំ PDF'],url:'/everyday/pdf-tools',
   example:['A class handout','ឯកសារសម្រាប់ថ្នាក់'],lines:[['Page 1 · Water cycle diagram','ទំព័រ ១ · គំនូសបង្ហាញវដ្តទឹក'],['Page 2 · Practice questions','ទំព័រ ២ · សំណួរអនុវត្ត'],['Page 3 · Answer key','ទំព័រ ៣ · ចម្លើយ']]}
];
function Workbench({locale}:{locale:Locale}){
  const en=locale==='en',i=en?0:1;
  const [index,select]=useState(0);
  const preview=useRef<HTMLDialogElement>(null);
  const item=creations[index];
  const show=(step:number)=>select((index+step+creations.length)%creations.length);
  return <section className="we-bench">
    <h1>{en?'What will you make?':'តើអ្នកចង់បង្កើតអ្វី?'}</h1>
    <div className="we-types" role="group" aria-label={en?'Project type':'ប្រភេទគម្រោង'}>
      {creations.map((c,k)=><button key={c.url} aria-pressed={index===k} onClick={()=>select(k)}>{c.name[i]}</button>)}
    </div>
    <div className={'we-sample we-type'+index}>
      <button aria-label={en?'Previous project':'គម្រោងមុន'} onClick={()=>show(-1)}><ChevronLeft/></button>
      <div className="we-object" aria-hidden>
        {index===1&&<span>?</span>}
        {index===2&&<div className="we-wave">{Array.from({length:30},(_,n)=><i key={n} style={{height:20+Math.abs(Math.round(76*Math.sin(n*.33)*Math.cos(n*.52)))+'%'}}/>)}</div>}
        {index===3&&<><FileText size={52}/>PDF</>}
      </div>
      <button aria-label={en?'Next project':'គម្រោងបន្ទាប់'} onClick={()=>show(1)}><ChevronRight/></button>
    </div>
    <div className="we-product" aria-live="polite">
      <h2>{item.title[i]}</h2><p>{item.detail[i]}</p>
      <a href={item.url} onClick={()=>rememberDirectoryReturn(item.url)}>{item.action[i]} <ArrowRight/></a>
      <button onClick={()=>preview.current?.showModal()}><Eye size={20}/>{en?'Preview example':'មើលឧទាហរណ៍'}</button>
    </div>
    <dialog className="we-modal" onClose={()=>{if(index===2)window.speechSynthesis?.cancel()}} ref={preview} aria-labelledby="we-example">
      <button className="we-close" aria-label={en?'Close':'បិទ'} onClick={()=>preview.current?.close()}><X/></button>
      <h2 id="we-example">{item.example[i]}</h2>
      {item.lines.map(line=><p key={line[0]}>{line[i]}</p>)}
      {index===2&&<Speak locale={locale} text={item.lines.map(line=>line[i]).join(' ')}/>}
    </dialog>
  </section>;
}

export function WovenHome({page,settings:s,count,shared,simple}:{
  page:Exclude<Landing,'classic'>; settings:Settings; count:number; shared:boolean; simple:()=>void
}){
  const menu=useRef<HTMLDialogElement>(null);
  const en=s.locale==='en';
  const light=s.theme==='light'||s.theme==='sepia';
  return <div className={'we-page we-'+page} data-light={light} data-art={s.ready&&!s.lowData&&!s.contrast} lang={s.locale}>
    <a href="#main" className="directory-skip">{en?'Skip to content':'ទៅមាតិកា'}</a>
    <header className="we-head">
      <a className="we-brand" href="/"><AngkorWatIcon/>Khmer One</a>
      <nav className="we-nav" aria-label={en?'Main navigation':'ម៉ឺនុយមេ'}>
        {nav.map(([label,km,Icon,href])=><a key={href} href={href} aria-current={page==='home'&&href==='/'?'page':undefined}><Icon aria-hidden/><span>{en?label:km}</span></a>)}
      </nav>
      <div className="we-language">
        <button lang="km" aria-pressed={!en} onClick={()=>s.setLocale('km')}>ខ្មែរ</button>
        <button lang="en" aria-pressed={en} onClick={()=>s.setLocale('en')}>EN</button>
      </div>
      <button className="we-menu" aria-label={en?'Menu':'ម៉ឺនុយ'} onClick={()=>menu.current?.showModal()}><Menu/></button>
    </header>
    {shared&&<p className="we-shared">{en?'Shared tab · personal lists and classroom drafts hidden':'ផ្ទាំងប្រើរួម · លាក់បញ្ជី និងសេចក្ដីព្រាងក្នុងថ្នាក់'}</p>}
    <main id="main">
      {page==='home'?<Actions settings={s}/>:page==='town'?<Suspense fallback={<a href="/?view=tools#directory">{en?'All tools':'ឧបករណ៍ទាំងអស់'}</a>}><Town s={s} shared={shared}/></Suspense>:page==='riverside'?<Riverside settings={s}/>:<Workbench locale={s.locale}/>}
      <section className="we-all">
        <div><h2>{en?'Browse categories':'រកមើលតាមប្រភេទ'}</h2>
          <p>{en?'Search by name or browse by category.':'ស្វែងរកតាមឈ្មោះ ឬមើលតាមប្រភេទ។'}</p>
          <a href="/?view=tools#directory">{en?'All tools':'ឧបករណ៍ទាំងអស់'} · {count} <ArrowRight size={18}/></a></div>
        <div>{directoryCategories.map(c=><a href={category(c.id)} key={c.id}>{c.label[s.locale]}<ChevronRight size={18}/></a>)}</div>
      </section>
    </main>
    <footer className="we-foot">
      <a href="/everyday">{en?'Everyday tools':'ឧបករណ៍ប្រចាំថ្ងៃ'}</a>
      <a href="/courses">{en?'Learning pathways':'ផ្លូវសិក្សា'}</a>
      <a href="/offline-guide">{en?'Offline guide':'របៀបប្រើក្រៅបណ្ដាញ'}</a>
      <button onClick={simple}>{en?'Simple mode':'របៀបងាយស្រួល'}</button>
    </footer>
    <dialog className="we-modal" ref={menu} aria-label={en?'Menu':'ម៉ឺនុយ'}>
      <button className="we-close" aria-label={en?'Close':'បិទ'} onClick={()=>menu.current?.close()}><X/></button>
      <h2>Khmer One</h2>
      <div className="we-preferences">
        <div id="background-audio-controls"/>
        <button onClick={()=>s.setTheme(light?'gateway':'light')}>{light?<Moon size={18}/>:<Sun size={18}/>}{light?(en?'Dark':'ងងឹត'):(en?'Light':'ភ្លឺ')}</button>
        <button aria-pressed={s.lowData} onClick={()=>s.setLowData(!s.lowData)}>{en?'Low data':'សន្សំទិន្នន័យ'} {s.lowData?'✓':''}</button>
        <button aria-pressed={s.reduce} className="we-reduce" onClick={()=>s.setReduce(!s.reduce)}>{en?'Reduce motion':'បន្ថយចលនា'} {s.reduce?'✓':''}</button>
        <button onClick={simple}>{en?'Simple mode':'របៀបងាយស្រួល'}</button>
      </div>
      {links.map(([href,label,km])=><a key={href} href={href}>{en?label:km}<ChevronRight size={18}/></a>)}
    </dialog>
  </div>;
}
