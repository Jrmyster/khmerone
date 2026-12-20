'use client';
import {useEffect,useRef} from 'react';
/** Only the filaments need repainting. The photosphere remains a compressed WebP. */
export function SolarCorona({still}:{still:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const surface=canvas.current,ctx=surface?.getContext('2d');
  if(!surface||!ctx||still)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,timer=0;
  const paint=()=>{
   const time=performance.now()/1000;
   ctx.clearRect(0,0,400,400);
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<13;i++){
    const phase=i*2.399,angle=phase+0.065*Math.sin(time*.44+phase);
    const arch=24+14*Math.sin(time*.83+i)+10*Math.sin(phase*5);
    ctx.save();ctx.translate(193,193);ctx.rotate(angle);ctx.translate(0,-134);
    for(let strand=0;strand<5;strand++){
     const sweep=5*Math.sin(time*1.6+phase+strand*.27);
     ctx.beginPath();ctx.moveTo(-21+strand,7);
     ctx.bezierCurveTo(-40+sweep,-arch-strand*2,31+sweep,-arch*1.36,17+strand,4);
     ctx.lineWidth=1.35;ctx.strokeStyle='rgba(255,85,8,.42)';ctx.stroke();
     ctx.setLineDash([4,160]);ctx.lineDashOffset=-((time*33+strand*4+i*17)%164);
     ctx.lineWidth=2;ctx.strokeStyle='rgba(255,210,68,.85)';ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
   }
  };
  const sync=()=>{window.clearInterval(timer);ctx.clearRect(0,0,400,400);
   if(visible&&!motion.matches&&!document.hidden){paint();timer=window.setInterval(paint,65)}
  };
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  observer.observe(surface);motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  return()=>{observer.disconnect();window.clearInterval(timer);motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)};
 },[still]);
 return <span className="gw-sun" aria-hidden="true"><canvas ref={canvas} width="400" height="400"/></span>
}
