'use client';
import {useEffect,useRef} from 'react';
import type {usePortalSettings} from '@/hooks/usePortalSettings';

type SceneKind='silk'|'town'|'preview'|'river'|'study'|'fields';
export function Scene({kind,settings:s}:{kind:SceneKind,settings:ReturnType<typeof usePortalSettings>}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const enabled=s.ready&&!s.reduce&&!s.contrast&&!s.lowData;
  useEffect(()=>{
    const el=canvas.current;
    if(!el||!enabled) return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const ctx=el.getContext('2d');
    if(!ctx) return;
    let visible=false, disposed=false, frame=0, last=0, time=0;
    let draw:((ctx:CanvasRenderingContext2D,t:number)=>void)|undefined;
    let waiting=false;
    const awake=()=>!disposed&&visible&&!document.hidden&&!motion.matches;
    function tick(now:number){
      if(!awake()||!draw)return;
      frame=requestAnimationFrame(tick);
      if(now-last<39)return;
      if(last) time+=Math.min(0.1,(now-last)/1000);
      last=now;
      const c=ctx!,w=el!.width,h=el!.height;
      c.resetTransform();c.clearRect(0,0,w,h);
      if(kind==='silk') c.scale(w/740,h/1603);
      else if(kind==='town') c.scale(w/810,h/1525);
      else if(kind!=='preview') c.scale(w/1536,h/1024);
      else {
        // The card uses the 560 x 570 centre crop with background-position: 50% 43%.
        const scale=Math.max(w/560,h/570);
        c.translate((w-560*scale)*.5,(h-570*scale)*.43);
        c.scale(scale*560/810,scale*560/810);
        c.translate(0,-350);
      }
      c.save();draw(c,time);c.restore();
    }
    function sync(){
      cancelAnimationFrame(frame);last=0;
      if(motion.matches)ctx!.clearRect(-2000,-2000,5000,5000);
      if(!awake())return;
      if(draw)frame=requestAnimationFrame(tick);
      else if(!waiting){
        waiting=true;
        const painting=kind==='silk'?import('./silk').then(m=>m.createScene()):
          import('./river').then(m=>kind==='river'||kind==='study'||kind==='fields'?m.neighborhood(kind):m.createScene());
        painting.then(render=>{if(!disposed){draw=render;sync();}}).catch(()=>{waiting=false;});
      }
    }
    const size=new ResizeObserver(()=>{
      const ratio=Math.min(2,devicePixelRatio||1,930/Math.max(1,el.clientWidth));
      el.width=Math.max(1,Math.round(el.clientWidth*ratio));
      el.height=Math.max(1,Math.round(el.clientHeight*ratio));
      sync();
    });
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
    size.observe(el);observer.observe(el);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);size.disconnect();observer.disconnect();
      document.removeEventListener('visibilitychange',sync);
      motion.removeEventListener('change',sync);
    };
  },[kind,enabled]);
  return enabled?<canvas ref={canvas} className={'we-motion we-motion-'+kind} aria-hidden="true"/>:null;
}
