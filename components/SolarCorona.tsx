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
   ctx.lineCap='round';
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<36;i++){
    const phase=i*2.399;
    const orbit=115*Math.sqrt((i+.5)/36);
    const turn=phase+time*.15+Math.sin(phase+time*.73)*.16;
    ctx.save();
    ctx.translate(orbit*Math.cos(turn),orbit*Math.sin(turn));
    ctx.rotate(turn+time*(i%2?.42:-.37));
    const heat=.5+.5*Math.sin(time*1.6+phase);
    for(let k=0;k<3;k++){
     ctx.beginPath();
     ctx.moveTo(-42,8+k*4);
     ctx.bezierCurveTo(-15,-38+heat*23+k*6,38,-27+k*5,20,9+k*3);
     ctx.bezierCurveTo(11,26,-12,12,-2,4+k*2);
     ctx.strokeStyle='rgba(255,84,6,.105)';ctx.lineWidth=13;ctx.stroke();
     ctx.setLineDash([33,116]);ctx.lineDashOffset=-((time*51+i*23+k*13)%149);
     ctx.strokeStyle='rgba(255,201,78,'+(.21+heat*.56)+')';
     ctx.lineWidth=1.4+k*.7;ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
   }
   ctx.restore();
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<17;i++){
    const phase=i*2.399,angle=phase+0.065*Math.sin(time*.44+phase);
    const arch=34+11*Math.sin(time*1.1+i)+7*Math.sin(phase*5);
    ctx.save();ctx.translate(193,193);ctx.rotate(angle);ctx.translate(0,-134);
    for(let strand=0;strand<5;strand++){
     const sweep=8*Math.sin(time*1.6+phase+strand*.27);
     ctx.beginPath();ctx.moveTo(-21+strand,7);
     ctx.bezierCurveTo(-40+sweep,-arch-strand*2,31+sweep,-arch*1.36,17+strand,4);
     ctx.lineWidth=8;ctx.strokeStyle='rgba(255,52,4,.09)';ctx.stroke();
     ctx.lineWidth=1.9;ctx.strokeStyle='rgba(255,105,10,.56)';ctx.stroke();
     ctx.setLineDash([17,147]);ctx.lineDashOffset=-((time*56+strand*4+i*17)%164);
     ctx.lineWidth=2.5;ctx.strokeStyle='rgba(255,227,100,.95)';ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
   }
  };
  const sync=()=>{window.clearInterval(timer);ctx.clearRect(0,0,400,400);
   if(visible&&!motion.matches&&!document.hidden){paint();timer=window.setInterval(paint,50)}
  };
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  observer.observe(surface);motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  return()=>{observer.disconnect();window.clearInterval(timer);motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)};
 },[still]);
 return <span className="gw-solar-field" aria-hidden="true"><span className="gw-sun"><canvas ref={canvas} width="400" height="400"/></span></span>
}
