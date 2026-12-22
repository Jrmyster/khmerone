'use client';

import {useEffect, useRef, useState} from 'react';
import {Navigator} from './life/Navigator';
import './life/life.css';
import {Lightbulb, X} from 'lucide-react';
import type {Locale} from '@/types/app';

const facts = [
  ['Sunlight takes about eight minutes to reach Earth.', 'ពន្លឺព្រះអាទិត្យចំណាយពេលប្រហែលប្រាំបីនាទីដើម្បីមកដល់ផែនដី។'],
  ['Each water molecule contains two hydrogen atoms and one oxygen atom.', 'ម៉ូលេគុលទឹកនីមួយៗមានអាតូមអ៊ីដ្រូសែនពីរ និងអាតូមអុកស៊ីសែនមួយ។'],
  ['The Tonle Sap River changes direction with the seasons.', 'ទន្លេសាបប្ដូរទិសលំហូរទឹកទៅតាមរដូវ។'],
  ['An octopus has three hearts.', 'មឹកយក្សប្រភេទអុកតូពូសមានបេះដូងបី។'],
  ['Sound needs matter to travel through. It cannot travel through a vacuum.', 'សំឡេងត្រូវការរូបធាតុដើម្បីសាយភាយ។ វាមិនអាចសាយភាយក្នុងសុញ្ញាកាសបានទេ។'],
  ['The Moon shines by reflecting sunlight.', 'ព្រះចន្ទភ្លឺដោយសារវាឆ្លុះបញ្ចាំងពន្លឺព្រះអាទិត្យ។'],
  ['A byte contains eight bits.', 'មួយបៃមានប្រាំបីប៊ីត។'],
  ['A square has four lines of symmetry. Two pass through opposite corners.', 'ការេមានអ័ក្សឆ្លុះបួន។ អ័ក្សពីរឆ្លងកាត់កំពូលទល់មុខគ្នា។'],
];

function Portrait({wave=false}:{wave?:boolean}){
  return <span className="gw-rasmey" aria-hidden="true">
    <span className="ras-body"/>
    <span className="ras-head"><i/><i/></span>
    <span className="ras-page"/>
    {wave && <svg className="ras-wave" viewBox="0 0 460 460" fill="#09213e" stroke="#24e7fc" strokeWidth="4" strokeLinejoin="round">
      {/* Continue the torso and cover behind the lifted arm. */}
      <path d="M220 347 L285 348 L307 325 L308 398 Q288 419 225 414Z" stroke="none"/>
      <path d="M202 358 L239 345 L258 397 L197 415" fill="#142942" stroke="none"/>
      <path d="M230 329 L258 397 L185 418" stroke="#518ab0" fill="none" strokeWidth="2"/>
      <path d="M309 329 L299 395 Q282 408 250 409" stroke="#16cce6" fill="none" strokeWidth="3"/>
      <path d="M338 312 Q370 298 382 342 L397 363 Q402 390 378 399 Q358 405 346 377 L327 339Z"/>
      <g><path d="M366 375 Q364 348 394 284 L425 295 L402 379 Q396 403 377 396 Q363 392 366 375Z"/>
      <path d="M388 294 L399 277 L430 284 L430 304Z"/>
      <path d="M401 281 Q388 270 380 249 Q377 237 388 240 L399 251 L394 219 Q394 208 404 213 L410 240 L413 204 Q420 194 425 206 L423 240 L434 211 Q444 206 445 218 L435 246 L448 231 Q459 228 456 242 L435 276 Q429 285 421 286Z"/>
      <circle cx="418" cy="261" r="9" fill="#0beaff"/></g>
    </svg>}
    <span className="ras-zzz">z Z</span>
  </span>;
}

export function Rasmey({locale,reduce,label}:{locale:Locale;reduce:boolean;label?:string}){
  const en=locale==='en';
  const [wave,setWave]=useState(false);
  const [sleep,setSleep]=useState(false);
  const [fact,setFact]=useState(-1);
  const dialog=useRef<HTMLDialogElement>(null);
  const button=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let idle=0, greeting=0;
    const wake=()=>{
      window.clearTimeout(idle);
      setSleep(false);
      if(!reduce&&!media.matches) idle=window.setTimeout(()=>setSleep(true),60000);
    };
    const events=['pointermove','pointerdown','keydown','scroll','focusin','pageshow'];
    events.forEach(event=>window.addEventListener(event,wake,{passive:true}));
    media.addEventListener('change',wake);
    wake();
    const observer=new IntersectionObserver(entries=>{
      if(entries[0].intersectionRatio<.5||reduce||media.matches)return;
      observer.disconnect();
      try{
        if(sessionStorage.getItem('rasmey-hi'))return;
        sessionStorage.setItem('rasmey-hi','1');
      }catch{/* Private browsing may disable storage. */}
      setWave(true);
      greeting=window.setTimeout(()=>setWave(false),2200);
    },{threshold:.5});
    if(button.current)observer.observe(button.current);
    return ()=>{
      observer.disconnect();
      window.clearTimeout(idle);
      window.clearTimeout(greeting);
      events.forEach(event=>window.removeEventListener(event,wake));
      media.removeEventListener('change',wake);
    };
  },[reduce]);
  const next=()=>setFact(i=>i<0?Math.floor(Math.random()*facts.length):(i+1+Math.floor(Math.random()*(facts.length-1)))%facts.length);
  const title=en?'Ask Rasmey for tools or a fact':'សួររស្មីរកឧបករណ៍ ឬចំណេះដឹង';
  return <>
    <button ref={button} type="button" className="ras-button" title={title} aria-label={label || title} aria-haspopup="dialog"
      data-asleep={sleep} onClick={()=>{next();dialog.current?.showModal()}}>
      <Portrait wave={wave}/>{label ? <span>{label}</span> : <span className="ras-bulb"><Lightbulb size={17} aria-hidden/></span>}
    </button>
    <dialog className="ras-dialog" aria-label={title} ref={dialog} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <div>
        <button className="ras-close" type="button" aria-label={en?'Close':'បិទ'} onClick={()=>dialog.current?.close()}><X/></button>
        <Portrait/>
        <Navigator locale={locale}/>
        <h2 id="ras-title">{en?'Did you know?':'តើអ្នកដឹងទេ?'}</h2>
        <div className="ras-fact" id="ras-fact" role="status">{fact>=0&&facts[fact][en?0:1]}</div>
        <button type="button" className="ras-next" onClick={next}>{en?'Another fact':'ចំណេះដឹងបន្ថែម'} →</button>
      </div>
    </dialog>
  </>;
}

// React in the directory without delaying navigation or changing a link's target.
export function DirectoryBuddy({searching}:{searching:boolean}){
  const [reaction,setReaction]=useState<{left:number;top:number}|null>(null);
  useEffect(()=>{
    let timer=0;
    const celebrate=(e:Event)=>{
      const target=e.target instanceof Element?e.target.closest('.compact-tool-card :is(a,button,summary),.gw-preview a'):null;
      if(!target)return;
      const rect=target.getBoundingClientRect();
      setReaction({left:Math.max(0,Math.min(innerWidth-76,rect.left+rect.width/2-38)),top:rect.top>135?rect.top-76:rect.bottom});
      window.clearTimeout(timer);
      timer=window.setTimeout(()=>setReaction(null),1100);
    };
    const clear=()=>setReaction(null);
    const events=['pointerdown','focusin','click'];
    events.forEach(event=>document.addEventListener(event,celebrate,true));
    window.addEventListener('scroll',clear);
    return ()=>{
      events.forEach(event=>document.removeEventListener(event,celebrate,true));
      window.removeEventListener('scroll',clear);
      window.clearTimeout(timer);
    };
  },[]);
  return <>
    {searching&&<span className="ras-search"><Portrait/></span>}
    {reaction&&<span className="ras-discovery" style={reaction}><Portrait/></span>}
  </>;
}
