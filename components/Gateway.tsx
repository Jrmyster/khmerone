'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import {useEffect,useState} from 'react';
import {House,LayoutGrid,Layers,BookOpen,Briefcase,Bookmark,Download,Settings,Search,PanelLeft} from 'lucide-react';
import type {Locale,AppEntry} from '@/types/app';
import {directoryCategoryFor} from '@/lib/directory-categories';

const photos=new Set('engine-lab computer-engineering virtual-microscope learning-labs brain-scan-explorer khmer-lab-tech document-scanner pdf-tools image-compressor khmer-keyboard qr-reader khmer-calendar teacher-audio teacher-toolkit anatomykh finlitkh khmer-vocation khmer-english-exam chhouk-baby world-game typing-garden khmer-history-guide school-connect-cambodia khmercancer srey-enterprise learning-dictionary cambodia-geography learning-live-quiz'.split(' '));
const related:Record<string,string>={'khmer-maps':'cambodia-geography','human-atlas':'anatomykh','learning-speaking':'khmer-vocation','fast-and-faster':'typing-garden','learning-quiz-maker':'learning-live-quiz','learning-stories':'english-reading','learning-announcements':'teacher-audio','learning-exchange':'school-connect-cambodia','vocabulary-review':'learning-dictionary','classroom-tools':'teacher-toolkit','science-measurement':'lab'};
export function Artwork({app,name}:{app?:AppEntry;name?:string}){
 if(app?.id.startsWith('atlas-'))return <span aria-hidden="true" className="gw-photo" style={{backgroundImage:'url(/atlas/views/'+app.id.slice(6)+'0.webp)',backgroundSize:'contain',backgroundColor:'#0c1832'}}/>;
 const file=app?(photos.has(app.id)?app.id:related[app.id]||directoryCategoryFor(app)):name;
 return <span aria-hidden="true" className="gw-photo" style={{backgroundImage:'url(/gateway/'+file+'.webp)'}}/>;
}

const links=[
 ['/',House,'Home','ដើម'],
 ['/?view=categories',LayoutGrid,'Explore apps','រកមើលកម្មវិធី'],
 ['/courses',Layers,'Learning pathways','ផ្លូវសិក្សា'],
 ['/my-learning',BookOpen,'My learning','ការសិក្សារបស់ខ្ញុំ'],
 ['/everyday',Briefcase,'Everyday tools','ឧបករណ៍ប្រចាំថ្ងៃ'],
 ['/?saved=1#directory',Bookmark,'Saved','បានរក្សា'],
 ['/offline-guide',Download,'Offline','ក្រៅបណ្ដាញ'],
 ['/settings',Settings,'Settings','ការកំណត់'],
 ['/?view=tools#search-tools',Search,'Search','ស្វែងរក']
] as const;
export function Gateway({locale,view,saved}:{locale:Locale;view?:string;saved?:boolean}){
 const en=locale==='en', [path,setPath]=useState(''),[small,setSmall]=useState(false);
 useEffect(()=>{const frame=requestAnimationFrame(()=>{setPath(location.pathname);try{setSmall(localStorage.getItem('khmerone-rail')==='small')}catch{}});return()=>cancelAnimationFrame(frame)},[]);
 const current=saved?5:view==='home'?0:view==='content'?8:view?1:path==='/'?0:links.findIndex(([url])=>url!=='/'&&path.startsWith(url));
 const nav=(i:number,mobile=false)=>{
 const [url,Icon,label,km]=links[i],title=mobile&&i===1?(en?'Explore':'រកមើល'):mobile&&i===3?(en?'Learn':'រៀន'):en?label:km;
 return <a href={url} key={url} aria-current={current===i?'page':undefined} aria-label={title} title={title}><Icon aria-hidden size={22}/><span>{title}</span></a>};
 return <><aside className={'gw-rail'+(small?' folded':'')}>
 <a className="gw-logo" href="/" aria-label="Khmer One"><span><b lang="km">ខ្មែរ វ័ន</b><strong>Khmer One</strong><small>{en?'Gateway to Tomorrow':'ច្រកទៅកាន់ថ្ងៃស្អែក'}</small></span></a>
 <nav aria-label={en?'Site sections':'ផ្នែកគេហទំព័រ'}>{[0,1,2,3,4,5,6,7].map(i=>nav(i))}</nav>
 <button aria-expanded={!small} aria-label={en?'Toggle sidebar':'ប្ដូររបារចំហៀង'} onClick={()=>{setSmall(!small);try{localStorage.setItem('khmerone-rail',small?'wide':'small')}catch{}}}><PanelLeft size={19}/><span>{en?'Collapse':'បង្រួម'}</span></button>
 </aside><nav aria-label={en?'Quick access':'ចូលរហ័ស'} className="gw-dock">{[0,1,8,3,5].map(i=>nav(i,true))}</nav></>;
}
