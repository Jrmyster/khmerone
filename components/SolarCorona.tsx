'use client';

import {useEffect, useRef} from 'react';

const tau = Math.PI * 2;
const radius = 160;

// Advect a temperature field through overlapping, counter-rotating convection cells.
// Only the small disk evolves. The photographic texture underneath retains fine detail.
function convection() {
  const size = 288, count = size * size;
  const disk = document.createElement('canvas');
  disk.width = disk.height = size;
  const ctx = disk.getContext('2d');
  if (!ctx) return;
  const pixels = ctx.createImageData(size,size);
  const dx = new Float32Array(count), dy = new Float32Array(count);
  let heat = new Float32Array(count), next = new Float32Array(count);
  const source = new Float32Array(count);
  for (let i=0; i<count; i++) {
    const x=i%size, y=Math.floor(i/size);
    const z=Math.sqrt(Math.max(0,1-((x-144)**2+(y-144)**2)/20736));
    const u=x+6*Math.sin(y*.11)+2*Math.cos(x*.27+y*.21);
    const v=y+7*Math.cos(x*.13)+3*Math.sin(y*.28-x*.23);
    dx[i]=z*(1.3*Math.sin(v*.086)*Math.cos(u*.086)+.45*Math.sin(v*.32)+.3);
    dy[i]=z*(-1.3*Math.cos(v*.086)*Math.sin(u*.086)+.45*Math.cos(u*.33));
    source[i]=.35*Math.sin(u*.37+v*.27)+.25*Math.cos(v*.6)+Math.random()-.5;
    heat[i]=source[i];
    pixels.data[4*i+3]=Math.min(1,z*4)*185;
  }
  return (time:number)=>{
    const speed=1.03+.16*Math.sin(time*.84);
    for(let i=0;i<count;i++){
      const p=i*4;
      if(!pixels.data[p+3]) continue;
      const x=Math.min(size-1.001,Math.max(0,i%size-speed*dx[i]));
      const y=Math.min(size-1.001,Math.max(0,Math.floor(i/size)-speed*dy[i]));
      const a=x|0,b=y|0,j=a+b*size, fx=x-a,fy=y-b;
      const top=heat[j]+fx*(heat[j+1]-heat[j]);
      const bottom=heat[j+size]+fx*(heat[j+size+1]-heat[j+size]);
      const t=next[i]=.944*(top+fy*(bottom-top))+.085*source[i]+.12*(Math.random()-.5);
      const h=Math.max(0,t+.14);
      pixels.data[p]=125+390*h;
      pixels.data[p+1]=14+410*h*h;
      pixels.data[p+2]=3+410*h*h*h;
      pixels.data[p+3]=Math.min(185,35+Math.abs(t)*430);
    }
    [heat,next]=[next,heat];
    ctx.putImageData(pixels,0,0);
    return disk;
  };
}

// Each prominence rises from a pair of anchored footpoints. Hot material travels
// up the first leg and drains down the second as the magnetic arch subsides.
function prominence(ctx:CanvasRenderingContext2D,time:number,index:number) {
  const phase=index*2.39996;
  const cycle=time/(9+index%5)+(index*.38197+.19);
  const age=cycle%1;
  const strength=Math.sin(Math.PI*age)**.72;
  const height=(index<2?126:60+36*Math.cos(phase))*strength;
  const width=30+10*Math.cos(phase);
  const lean=height*.28*Math.sin(phase+time*.47);
  ctx.save();
  ctx.rotate((index===0?1.43:index===1?-1.41:index===7?1.54:index===8?-1.65:phase)+.12*Math.sin(cycle*3.14));
  // Two foreground arches project across the visible hemisphere on narrow screens.
  const foreground=index===7||index===8;
  ctx.translate(0,foreground?-radius*.51:-radius);
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=strength;
  for(let k=0;k<22;k++){
    const strand=k/21;
    const offset=Math.sin(k*83+index)*3;
    const lift=height*(.78+strand*.44)+offset;
    const flow=(age*2.25+strand*.34+offset*.025)%1;
    const spread=width*(.87+strand*.26);
    ctx.beginPath();
    for(let j=0;j<=52;j++){
      const t=j/52, arc=Math.sin(t*Math.PI);
      const twist=arc*(4*Math.sin(12*t+strand*6-time*1.2)+1.4*Math.sin(39*t+phase-time*2+k));
      const x=-spread*Math.cos(t*Math.PI)+lean*arc+twist+offset-lift*.15*Math.sin(t*tau);
      const y=8-lift*arc+twist*.74+offset+arc*4*Math.sin(phase+t*9+time);
      ctx.lineTo(x,y);
      if(Math.abs(t-flow)<.014){
        ctx.fillStyle='rgba(255,163,42,.34)';
        ctx.fillRect(x-1,y-1,2,2);
      }
    }
    ctx.lineWidth=k%4===0?7:.75;
    ctx.strokeStyle=k%4===0?'rgba(255,48,3,.09)':'rgba(255,92,6,.36)';
    ctx.stroke();
    ctx.setLineDash([lift*.42+5,600]);
    ctx.lineDashOffset=-flow*(lift*2+spread);
    ctx.lineWidth=1.15;
    ctx.strokeStyle='rgba(255,170,45,.62)';
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function SolarCorona({still}:{still:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const surface=canvas.current,ctx=surface?.getContext('2d');
    if(!surface||!ctx||still)return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false,timer=0,elapsed=0;
    let plasma:ReturnType<typeof convection>;
    const paint=()=>{
      elapsed+=.066;
      ctx.clearRect(0,0,640,640);
      ctx.save();
      ctx.translate(320,320);
      plasma??=convection();
      if(plasma)ctx.drawImage(plasma(elapsed),-radius,-radius,320,320);
      for(let i=0;i<9;i++)prominence(ctx,elapsed,i);
      ctx.restore();
    };
    const sync=()=>{
      window.clearInterval(timer);
      ctx.clearRect(0,0,640,640);
      if(visible&&!motion.matches&&!document.hidden){
        paint();
        timer=window.setInterval(paint,66);
      }
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(surface);
    motion.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return()=>{
      observer.disconnect();
      window.clearInterval(timer);
      motion.removeEventListener('change',sync);
      document.removeEventListener('visibilitychange',sync);
    };
  },[still]);
  return <span className="gw-solar-field" aria-hidden="true"><span className="gw-sun"><canvas ref={canvas} width="640" height="640"/></span></span>;
}
