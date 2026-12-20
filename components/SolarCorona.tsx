'use client';
import {useEffect,useRef} from 'react';
/** Flowing convection bands and filaments over a static, low-cost solar texture. */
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
   // Advect hot ribbons around drifting vortices, fading at the solar limb.
   ctx.save();
   ctx.translate(193,193);
   ctx.beginPath();ctx.arc(0,0,133,0,2*Math.PI);ctx.clip();
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<36;i++){
    const phase=i*2.399;
    const orbit=115*Math.sqrt((i+.5)/36);
    const turn=phase+time*.095+Math.sin(phase+time*.57)*.13;
    ctx.save();
    ctx.translate(orbit*Math.cos(turn),orbit*Math.sin(turn));
    ctx.rotate(turn+time*(i%2?.42:-.37));
    const heat=.5+.5*Math.sin(time*1.6+phase);
    for(let k=0;k<3;k++){
     ctx.beginPath();
     ctx.moveTo(-42,8+k*4);
     ctx.bezierCurveTo(-15,-38+heat*23+k*6,38,-27+k*5,20,9+k*3);
     ctx.bezierCurveTo(11,26,-12,12,-2,4+k*2);
     ctx.strokeStyle='rgba(255,75,6,.06)';ctx.lineWidth=13;ctx.stroke();
     ctx.setLineDash([24,125]);ctx.lineDashOffset=-((time*39+i*23+k*4)%149);
     ctx.strokeStyle='rgba(255,192,57,'+(.12+heat*.38)+')';
     ctx.lineWidth=2.7;ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
   }
   ctx.restore();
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
 return <span className="gw-solar-field" aria-hidden="true"><span className="gw-sun"><canvas ref={canvas} width="400" height="400"/></span></span>
}
