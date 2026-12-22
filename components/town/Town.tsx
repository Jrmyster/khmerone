'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- Carry the current place in native browser history. */
import {useEffect,useRef,useState,useSyncExternalStore,type CSSProperties} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,BusFront,ChevronRight,Church,Cross,FlaskConical,GraduationCap,House,Landmark,List,Map,Monitor,Route,ShoppingBasket,Sprout,Tractor,Wallet,Wifi,Download,Volume2,VolumeX,Wrench,Sun,Moon,Clock3,Check,Compass} from 'lucide-react';
import {apps} from '@/data/apps';
import {directoryCategories} from '@/lib/directory-categories';
import {connectionLabels,directoryMeta} from '@/lib/directory';
import {rememberDirectoryReturn} from '@/lib/directory-navigation';
import {sharedPhone} from '@/lib/class-session';
import {categoryPlaces,destinations,districts,guide,steps,tasks,type Place} from '@/lib/town';
import type {usePortalSettings} from '@/hooks/usePortalSettings';
import {Speak} from '../life/Speech';
import {Scene} from '../woven/Scene';
import {Sound} from './Sound';
import './town.css';

const icons=[ShoppingBasket,BusFront,Wallet,Landmark,Cross,GraduationCap,FlaskConical,BookOpen,Monitor,Wrench,Tractor,House,Sprout,Church];
const index=Object.fromEntries(apps.map(a=>[a.id,a]));
const all=destinations.map(p=>p.id);
const lookup=(id:string)=>destinations.find(p=>p.id===id);
const recentKey='ko-town-recent-1';
const locationKey=()=>location.hash.slice(1);
function listen(fn:()=>void){
 window.addEventListener('hashchange',fn);
 return ()=>window.removeEventListener('hashchange',fn);
}
function readRecent():string[]|null{
 if(sharedPhone())return null;
 try{
  const items:unknown=JSON.parse(localStorage.getItem(recentKey)||'null');
  return Array.isArray(items)?items.filter(id=>typeof id==='string'&&Object.hasOwn(index,id)).slice(0,5):null;
 }catch{return null;}
}
function hour(){
 const h=(new Date().getUTCHours()+7)%24;
 return h<6||h>=18?'night':h===6||h===17?'dusk':'day';
}
function subscribeClock(fn:()=>void){
 const id=setInterval(fn,30000);return ()=>clearInterval(id);
}
type Settings=ReturnType<typeof usePortalSettings>;
type Style=CSSProperties&Record<string,string|number>;
export default function Town({s,shared}:{s:Settings;shared:boolean}){
 const i=s.locale==='en'?0:1;
 const tr=(en:string,km:string)=>i?km:en;
 const hash=useSyncExternalStore(listen,locationKey,()=>''),[kind,id,focusTool]=hash.split('/');
 const task=kind==='task'?tasks.find(v=>v[0]===id):undefined;
 const current=lookup(task?.[3]|| (kind==='place'?id:''));
 const d=current?.district??(kind==='district'&&['0','1','2'].includes(id)?Number(id):0);
 const district=districts[d],part=district[2],inArea=destinations.filter(p=>p.district===d);
 const art=s.ready&&!s.lowData&&!s.contrast;
 const [list,setList]=useState(false), [simple,setSimple]=useState(false);
 const textView=list||simple||!art;
 const [recent,setRecent]=useState<string[]|null>(readRecent);
 const [msg,setMsg]=useState('');
 const panel=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null);
 const clock=useSyncExternalStore(subscribeClock,hour,()=> 'day');
 const [light,setLight]=useState('auto');
 const time=light==='auto'?clock:light;
 const [marks,setMarks]=useState<string[]>(()=>{
   try{const value=JSON.parse(sessionStorage.getItem('ko-town-steps')||'[]');return !sharedPhone()&&Array.isArray(value)?value.filter(v=>typeof v==='string'):[];}catch{return [];}
 });
 const self=kind==='guide'||kind==='tasks'||kind==='places'||kind==='recent';
 const showing=!!current||self;
 const root='#district/'+d;
 const label=(task?task[i===0?1:2]:'')||current?.name[i]||(kind==='guide'?tr('What do you need?','តើអ្នកត្រូវការអ្វី?'):kind==='tasks'?tr('Everyday tasks','កិច្ចការប្រចាំថ្ងៃ'):kind==='recent'?tr('Recent tools','ឧបករណ៍ថ្មីៗ'):kind==='places'?tr('All places','ទីកន្លែងទាំងអស់'):tr('Where would you like to go?','តើអ្នកចង់ទៅណា?'));
 const story=kind==='recent'?[tr('Tools opened on this device','ឧបករណ៍ដែលបានបើកលើឧបករណ៍នេះ')]:task?task[4].map(v=>v[i]):current?[current.description[i]]:kind==='guide'?guide.map(g=>g[i]):kind==='tasks'?tasks.map(v=>v[i===0?1:2]):(kind==='places'?destinations:inArea).map(p=>p.name[i]);
 useEffect(()=>{
   const move=()=>{
     const next=locationKey().split('/')[0];
     const target=['district',''].includes(next)?stage.current:panel.current;
     target?.focus({preventScroll:true});
     if(target&&(target.getBoundingClientRect().top<0||target.getBoundingClientRect().top>innerHeight*.5)){
       target.scrollIntoView({block:'start',behavior:'instant'});
     }
   };
   window.addEventListener('hashchange',move);
   return ()=>window.removeEventListener('hashchange',move);
 },[]);
 useEffect(()=>()=>{window.speechSynthesis?.cancel();},[hash,s.locale]);
 function saveRecent(value:string[]|null){
   if(shared||sharedPhone())return;
   try{
    if(value===null)localStorage.removeItem(recentKey);
    else localStorage.setItem(recentKey,JSON.stringify(value));
    setRecent(value);setMsg('');
   }catch{setMsg(tr('Device storage unavailable.','មិនអាចរក្សាទុកលើឧបករណ៍នេះទេ។'));}
 }
 function mark(key:string){
   const next=marks.includes(key)?marks.filter(v=>v!==key):[...marks,key];
   setMarks(next);
   try{if(!sharedPhone())sessionStorage.setItem('ko-town-steps',JSON.stringify(next));}catch{}
 }
 function tool(key:string){
   const a=index[key];if(!a?.url)return null;
   const m=directoryMeta(a),LinkIcon=m.external?ArrowUpRight:ChevronRight, Signal=m.connection==='download'?Download:Wifi;
   const net=m.connection==='download'?tr('Download first for offline use','ទាញយកជាមុនសម្រាប់ប្រើក្រៅបណ្ដាញ'):connectionLabels[m.connection][s.locale];
   return <div className="tn-tool" data-tool={key} key={key} id={'town-'+key}>
     <a href={a.url} onClick={()=>{
       rememberDirectoryReturn(a.url!,'town-'+key);
       const old=readRecent();
       if(old)saveRecent([key,...old.filter(k=>k!==key)].slice(0,5));
     }}>
       <strong>{a.title[s.locale]}<LinkIcon size={19}/></strong>
       <span>{a.tagline[s.locale]}</span>
       <small><Signal size={15}/>{net}{m.external&&' ↗'}</small>
     </a>
     <Speak locale={s.locale} text={[a.title[s.locale],a.tagline[s.locale],net].join('. ')}/>
   </div>;
 }
 function row(p:Place){
   const Icon=icons[all.indexOf(p.id)];
   return <a className="tn-row" href={'#place/'+p.id} key={p.id} style={{'--tone':p.color} as Style}>
     <Icon/><span>{p.name[i]}<small>{p.description[i]}</small></span><ChevronRight/>
   </a>;
 }
 const recentLabel=tr('Recent','ថ្មីៗ');
 const taskLabel=tr('Guided tasks','ការណែនាំ');
 const guideLabel=tr('Help me choose','ជួយខ្ញុំជ្រើសរើស');
 const tools=current?.tools||[];
 const sorted=tools.includes(focusTool)?[focusTool,...tools.filter(k=>k!==focusTool)]:tools;
 const back=task?'#tasks':focusTool&&current?'#guide':root;
 return <section className="tn" data-simple={simple} data-view={textView?'list':'map'}>
   <div className="tn-title"><div><h1>{tr('Explore the town','ស្វែងយល់ពីទីក្រុង')}</h1>
    <p>{textView?tr('Choose a place to see its tools.','ជ្រើសរើសទីកន្លែង ដើម្បីមើលឧបករណ៍។'):tr('Tap a building to see what you can do there.','ចុចលើអគារដើម្បីមើលអ្វីដែលអ្នកអាចធ្វើនៅទីនោះ។')}</p></div>
    <div className="tn-controls">
     {art&&!simple&&<button onClick={()=>setList(!list)}>{list?<Map/>:<List/>}{list?tr('Map','ផែនទី'):tr('List','បញ្ជី')}</button>}
     <button aria-pressed={simple} onClick={()=>setSimple(!simple)}>{simple?tr('Full view','មើលពេញ'):tr('Simple view','មើលបែបសាមញ្ញ')}</button>
     {!shared&&!simple&&<a href="#recent"><Clock3/>{recentLabel}</a>}
    </div>
   </div>
   <div className="tn-grid">
    <div className="tn-stage" tabIndex={-1} ref={stage}>
     <nav className="tn-tabs" aria-label={tr('Neighborhoods','តំបន់')}>{districts.map((district,j)=><a key={j} href={'#district/'+j} aria-current={j===d?'page':undefined}>{district[i]}</a>)}</nav>
     {!textView&&<div className="tn-viewport" data-time={time}>
      <div key={part} className="tn-world" data-selected={!!current} style={{transformOrigin:(current?.x??50)+'% '+(current?.y??50)+'%'}}>
       <picture><source media="(max-width: 650px)" srcSet={'/woven/'+part+'-sm.webp'}/><img src={'/woven/'+part+'.webp'} alt="" width="1350" height="900"/></picture>
       <div className="tn-light"/>
       <Scene kind={part} settings={s}/>
       <a className="tn-road" href={'#district/'+((d+1)%3)} style={{top:[44,45,36][d]+'%'}} aria-label={tr('Follow the road to ','តាមផ្លូវទៅកាន់')+districts[(d+1)%3][i]}><ArrowRight/></a>
       {inArea.map(p=>{
         const Icon=icons[all.indexOf(p.id)];
         return <a key={p.id} href={'#place/'+p.id} title={p.name[i]} aria-label={p.name[i]} aria-current={p===current?'location':undefined}
           className="tn-place" style={{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%','--tone':p.color} as Style}>
           <span><Icon/>{p.short[i]}</span><b aria-hidden="true"/>
         </a>;
       })}
       <div key={current?.id||'idle'} className="tn-robot" style={{left:(current?.x??51)+'%',top:(current?Math.min(74,current.y+current.h/2-2):72)+'%','--from':((50-(current?.x??50))*12.5)+'%'} as Style}/>
      </div>
      <a href={'#district/'+((d+1)%3)} className="tn-cross" data-boat={d!==1} aria-label={tr('Go to ','ទៅកាន់')+districts[(d+1)%3][i]}>{d===0?'⛵':d===1?'🛺':'🚲'} {districts[(d+1)%3][i]} <ArrowRight size={17}/></a>
     </div>}
     <div className="tn-quick">
       <a className="tn-ask" href="#guide">{art?<i/>:<Compass/>}{guideLabel}<ChevronRight/></a>
       <a href="#tasks"><Route/>{taskLabel}<ChevronRight/></a>
     </div>
     {!simple&&<div className="tn-options">
       {!textView&&<><button onClick={()=>setLight(light==='auto'?'day':light==='day'?'night':'auto')} title={tr('Switch lighting','ប្ដូរពន្លឺ')}>{time==='night'?<Moon/>:<Sun/>}{light==='auto'?tr('Cambodia time','ម៉ោងកម្ពុជា'):light==='night'?tr('Night','យប់'):tr('Day','ថ្ងៃ')}</button>
       <Sound district={d} km={!!i} onIcon={<Volume2/>} offIcon={<VolumeX/>}/>
       <button aria-pressed={s.reduce} onClick={()=>s.setReduce(!s.reduce)}>{s.reduce?tr('Resume motion','បន្តចលនា'):tr('Reduce motion','បន្ថយចលនា')}</button></>}
       <a href="#places">{tr('All places','គ្រប់ទីកន្លែង')}</a>
     </div>}
    </div>
    <div key={hash} className="tn-panel" ref={panel} tabIndex={-1} aria-label={String(label)} role="region">
     {showing&&<a className="tn-back" href={back}><ArrowLeft/>{task?taskLabel:focusTool&&current?guideLabel:district[i]}</a>}
     <h2>{label}</h2>
     {current&&<small className="tn-at">{district[i]} · {current.name[i]}</small>}
     <div className="tn-read"><Speak key={label} locale={s.locale} text={[label,...story].join('. ')}/></div>
     {task?<><p>{tr('Open each tool, then come back and check off the step.','បើកឧបករណ៍នីមួយៗ រួចត្រឡប់មកគូសសញ្ញាធីក។')}</p>
       {steps[task[0]].map((key,j)=>{
         const done=marks.includes(id+j);
         return <section key={key} className="tn-step">
           <button aria-pressed={done} onClick={()=>mark(id+j)}><b>{done?<Check/>:j+1}</b>{task[4][j][i]}</button>{tool(key)}
         </section>;
       })}
       <p role="status">{marks.filter(v=>v.startsWith(id)).length} / {steps[id].length} {tr('steps checked','ជំហានបានគូសធីក')}</p></>
      :current?<><p>{current.description[i]}</p>
       {current.id==='workshop'&&<a className="tn-row" href="/?view=workbench">{tr('Open the workbench','បើកកន្លែងបង្កើត')} <ArrowRight/></a>}
       {focusTool&&tools.includes(focusTool)&&<h3>{tr('Rasmey suggests starting here','រស្មីណែនាំឱ្យចាប់ផ្ដើមនៅទីនេះ')}</h3>}
       {sorted.map(tool)}
       <a className="tn-row" href={'/?tools='+tools.join(',')+'#directory'}>{tr('View in directory','មើលក្នុងបញ្ជី')} <ArrowRight/></a></>
      :kind==='guide'?guide.map(([en,km,p,k])=><a className="tn-row" key={k} href={'#place/'+p+'/'+k}><span>{i?km:en}<small>{lookup(p)?.name[i]} · {index[k].title[s.locale]}</small></span><ChevronRight/></a>)
      :kind==='tasks'?tasks.map(([key,en,km])=><a key={key} className="tn-row" href={'#task/'+key}><span>{i?km:en}</span><ChevronRight/></a>)
      :kind==='recent'&&!shared?<><p>{tr('Remember up to five tools opened here on this device. Only enable on a personal device.','ចងចាំឧបករណ៍ប្រាំចុងក្រោយនៅទីនេះលើឧបករណ៍ផ្ទាល់ខ្លួនប៉ុណ្ណោះ។')}</p>
      <button className="tn-switch" onClick={()=>saveRecent(recent?null:[])}>{recent?tr('Clear and turn off','លុប និងបិទ'):tr('Remember my tools','ចងចាំឧបករណ៍ខ្ញុំ')}</button><p role="status">{msg}</p>{recent?.map(tool)}</>
      :kind==='places'?districts.map((v,j)=><section key={j}><h3>{v[i]}</h3>{destinations.filter(p=>p.district===j).map(row)}</section>)
      :inArea.map(row)}
     {showing&&<a className="tn-back" href={root}><ArrowLeft/>{tr('Back to places','ត្រឡប់ទៅទីកន្លែង')}</a>}
    </div>
   </div>
   {!simple&&<div className="tn-bottom"><div><h2>{tr('What do you need to do?','តើអ្នកចង់ធ្វើអ្វី?')}</h2>
    <div className="tn-taskgrid">{tasks.map(([key,en,km])=><a key={key} href={'#task/'+key}>{i?km:en}<ChevronRight/></a>)}</div></div>
    <div><h2>{tr('Find a subject in town','រកមុខវិជ្ជាក្នុងទីក្រុង')}</h2>
    {directoryCategories.map((category,n)=><a key={category.id} href={'#place/'+categoryPlaces[n]}>{category.label[s.locale]}<ArrowRight/>{lookup(categoryPlaces[n])?.name[i]}</a>)}</div>
   </div>}
   <div className="tn-end"><a href="/?view=workbench">{tr('Open the workbench','បើកកន្លែងបង្កើត')} →</a><a href="/?view=riverside">{tr('Visit the original riverside','ទស្សនាមាត់ទន្លេដើម')} →</a></div>
 </section>;
}
