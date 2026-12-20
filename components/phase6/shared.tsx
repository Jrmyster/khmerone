'use client';
import {useEffect,useState,type ReactNode} from 'react';
import type {Locale} from '@/types/app';
export type T=(en:string,km:string)=>string;
export const tr=(locale:Locale):T=>(en,km)=>locale==='km'?km:en;
export function Panel({children}:{children:ReactNode}){return <section className="everyday-panel">{children}</section>}
export function Notice({children,error=false}:{children:ReactNode,error?:boolean}){return <p className={'everyday-notice'+(error?' everyday-error':'')} role={error?'alert':'status'}>{children}</p>}
export const limitImage=20*1024*1024;
export const limitPdf=25*1024*1024;
export function fileLabel(name:string,bytes:number){return name+' · '+sizeLabel(bytes)}
export function sizeLabel(bytes:number){return bytes>=1048576?(bytes/1048576).toFixed(2)+' MB':Math.max(1,Math.round(bytes/1024))+' KB';}
export function usePreview(blob:Blob|null){
 const [url,setUrl]=useState('');
 // Object URLs are browser resources; synchronize and revoke them with the selected blob.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{if(!blob){setUrl('');return;}const value=URL.createObjectURL(blob);setUrl(value);return()=>URL.revokeObjectURL(value);},[blob]);
 return url;
}
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
export function downloadText(value:string,name:string){download(new Blob([value],{type:'text/plain;charset=utf-8'}),name);}
export function Copy({value,t}:{value:string;t:T}){
 const [message,setMessage]=useState('');
 return <><button disabled={!value} onClick={async()=>{try{await navigator.clipboard.writeText(value);setMessage('ok');}catch{setMessage('fail');}}}>{t('Copy text','ចម្លងអត្ថបទ')}</button>{message&&<span role="status">{message==='ok'?t('Copied','បានចម្លង'):t('Select the text and copy manually.','ជ្រើសអត្ថបទ រួចចម្លងដោយដៃ។')}</span>}</>;
}
export function validImage(file:File){return /^image\//.test(file.type)&&file.size>0&&file.size<=limitImage;}
export async function loadImage(blob:Blob){
 const url=URL.createObjectURL(blob);
 try{const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('empty');return img;}finally{URL.revokeObjectURL(url);}
}
export async function canvasBlob(canvas:HTMLCanvasElement,type='image/png',quality?:number){return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('image')),type,quality));}
export async function makeSample(kind:'en'|'km'|'photo'){
 const c=document.createElement('canvas');c.width=1200;c.height=kind==='photo'?800:480;
 const ctx=c.getContext('2d');if(!ctx)throw Error('canvas');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
 if(kind==='photo'){
  const g=ctx.createLinearGradient(0,0,1200,800);g.addColorStop(0,'#1d4ed8');g.addColorStop(1,'#f59e0b');ctx.fillStyle=g;ctx.fillRect(0,0,1200,800);
  // Add deterministic texture to illustrate the compression trade-off.
  const d=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const n=((i*16807>>>7)%41)-20;for(let k=0;k<3;k++)d.data[i+k]=Math.max(0,Math.min(255,d.data[i+k]+n));}ctx.putImageData(d,0,0);
 }else{
  ctx.fillStyle='#111';
  if(kind==='km'){const face=new FontFace('EverydayKhmerSample','url(/learning-labs/fonts/khmer.woff2)');await face.load();document.fonts.add(face);ctx.font='52px EverydayKhmerSample';ctx.fillText('សួស្តី កម្ពុជា',65,140);ctx.fillText('សាលារៀន និង គ្រួសារ',65,245);}
  else{ctx.font='52px Arial';ctx.fillText('Khmer One',65,140);ctx.fillText('Learning for everyone',65,245);}
 }
 return new File([await canvasBlob(c)],kind+'-sample.png',{type:'image/png'});
}
