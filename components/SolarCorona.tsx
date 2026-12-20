'use client';

import {useEffect, useRef} from 'react';

const tau = Math.PI * 2;
const radius = 160;

// Wrap four overlapping views of the existing solar texture around a longitude strip.
// Blend the last view back into the first so the rotation has no visible seam.
function solarMap(image: HTMLImageElement) {
  const strip=document.createElement('canvas');
  strip.width=1024;
  strip.height=400;
  const ctx=strip.getContext('2d');
  if(!ctx)return;
  for(let n=-1;n<4;n++){
    const tile=document.createElement('canvas');
    tile.width=288;
    tile.height=400;
    const brush=tile.getContext('2d');
    if(!brush)return;
    brush.save();
    brush.translate(144,200);
    brush.scale(1.38,1.96);
    brush.rotate(n*Math.PI/2);
    brush.drawImage(image,-232,-232,480,480);
    brush.restore();
    brush.globalCompositeOperation='destination-in';
    const blend=brush.createLinearGradient(0,0,32,0);
    blend.addColorStop(0,'transparent');
    blend.addColorStop(1,'black');
    brush.fillStyle=blend;
    brush.fillRect(0,0,288,400);
    ctx.drawImage(tile,n*256,0);
  }
  return ctx.getImageData(0,0,1024,400).data;
}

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
  const longitude=new Float32Array(count), row=new Uint32Array(count);
  const limb=new Float32Array(count);
  let map:ReturnType<typeof solarMap>;
  const image=new Image();
  image.onload=()=>{map=solarMap(image)};
  image.src='/gateway/sun.webp';
  for (let i=0; i<count; i++) {
    const x=i%size, y=Math.floor(i/size);
    const z=Math.sqrt(Math.max(0,1-((x-144)**2+(y-144)**2)/20736));
    // Orthographic projection onto a sphere tilted twelve degrees.
    const east=((x-144)*.97815+(y-144)*.20791)/144;
    const north=((144-y)*.97815+(x-144)*.20791)/144;
    longitude[i]=Math.atan2(east,z)*1024/tau;
    row[i]=Math.round(199.5-399*Math.asin(Math.max(-1,Math.min(1,north)))/Math.PI)*1024;
    limb[i]=Math.min(1,z*3.6);
    const u=x+6*Math.sin(y*.11)+2*Math.cos(x*.27+y*.21);
    const v=y+7*Math.cos(x*.13)+3*Math.sin(y*.28-x*.23);
    dx[i]=(1.3*Math.sin(v*.086)*Math.cos(u*.086)+.45*Math.sin(v*.32)+.3);
    dy[i]=(-1.3*Math.cos(v*.086)*Math.sin(u*.086)+.45*Math.cos(u*.33));
    source[i]=.35*Math.sin(u*.37+v*.27)+.25*Math.cos(v*.6)+Math.random()-.5;
    heat[i]=source[i];
    pixels.data[4*i+3]=Math.min(1,z*4)*185;
  }
  return (time:number)=>{
    const speed=.92+.21*Math.sin(time*.84);
    const rotation=1024*((time/120)%1);
    for(let i=0;i<count;i++){
      const x=Math.min(size-1.001,Math.max(0,i%size-speed*dx[i]));
      const y=Math.min(size-1.001,Math.max(0,Math.floor(i/size)-speed*dy[i]));
      const a=x|0,b=y|0,j=a+b*size, fx=x-a,fy=y-b;
      const top=heat[j]+fx*(heat[j+1]-heat[j]);
      const bottom=heat[j+size]+fx*(heat[j+size+1]-heat[j+size]);
      next[i]=.953*(top+fy*(bottom-top))+.108*source[i]+.075*(Math.random()-.5);
    }
    // Sample convection in solar coordinates so the vortices turn with the surface.
    // Interpolate across the wrap as well as within each cell.
    for(let i=0;i<count;i++){
      if(!limb[i])continue;
      const p=i*4;
      const longitudeAtTime=longitude[i]-rotation+2048;
      const x=(longitudeAtTime*3*size/1024)%size;
      const j=Math.floor(row[i]/1024*size/400)*size;
      const a=Math.floor(x),b=(a+1)%size;
      const t=next[j+a]+(x-a)*(next[j+b]-next[j+a]);
      const h=Math.max(0,t+.14);
      pixels.data[p]=125+390*h;
      pixels.data[p+1]=14+410*h*h;
      pixels.data[p+2]=3+410*h*h*h;
      pixels.data[p+3]=Math.min(205,40+Math.abs(t)*450);
      if(map){
        // Interpolate across longitude for smooth, subpixel motion. Local heat
        // displaces the texture to reveal eddies within the rotating surface.
        const u=longitudeAtTime+3*t;
        const left=(row[i]+(u&1023))*4, right=(row[i]+((u+1)&1023))*4;
        const f=u-Math.floor(u);
        const glow=Math.max(0,t)*Math.max(0,t)*420;
        pixels.data[p]=map[left]*(1-f)+map[right]*f+86*t+glow;
        pixels.data[p+1]=map[left+1]*(1-f)+map[right+1]*f+60*t+glow;
        pixels.data[p+2]=map[left+2]*(1-f)+map[right+2]*f+glow*.54;
        pixels.data[p+3]=255*limb[i];
      }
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
  const cycle=time/(7.5+index%5)+(index*.38197+.19);
  const age=cycle%1;
  const strength=Math.sin(Math.PI*age)**.56;
  const height=(index<2?125:78+30*Math.cos(phase))*strength;
  const width=30+10*Math.cos(phase);
  const lean=height*.28*Math.sin(phase+time*.47);
  ctx.save();
  ctx.rotate((index===0?1.43:index===1?-1.41:index===7?1.54:index===8?-1.65:phase)+.12*Math.sin(cycle*3.14));
  // Two foreground arches project across the visible hemisphere on narrow screens.
  const foreground=index===7||index===8||index===9||index===10;
  ctx.translate(0,foreground?-radius*(.37+.17*Math.cos(phase+time*.24)):-radius);
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=strength;
  for(let k=0;k<22;k++){
    const strand=k/21;
    const offset=Math.sin(k*83+index)*3;
    const lift=(foreground?.79:1)*height*(.78+strand*.44)+offset;
    const flow=(age*2.8+strand*.34+offset*.025)%1;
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
    ctx.lineWidth=k%4===0?9:1;
    ctx.strokeStyle=k%4===0?'rgba(255,60,3,.12)':'rgba(255,105,8,.44)';
    ctx.stroke();
    ctx.setLineDash([lift*.42+5,600]);
    ctx.lineDashOffset=-flow*(lift*2+spread);
    ctx.lineWidth=1.15;
    ctx.strokeStyle='rgba(255,200,75,.73)';
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function SolarCorona({still}:{still:boolean}){
  const sky=useRef<HTMLSpanElement>(null);
  // Align the fixed sky with the initial gap between the banner and the cards.
  // Only layout changes trigger measurement, so scrolling leaves the sky still.
  useEffect(()=>{
    const field=sky.current;
    const heading=document.querySelector('.category-browser-heading');
    if(!field||!heading)return;
    const place=()=>{
      const box=heading.getBoundingClientRect();
      const gap=parseFloat(getComputedStyle(heading).paddingBottom);
      const center=box.bottom+window.scrollY-(gap||box.height)/2;
      field.style.setProperty('--orbit',Math.round(center)+'px');
    };
    place();
    const observer=new ResizeObserver(place);
    observer.observe(heading);
    document.querySelectorAll('.directory-intro,.directory-search,.portal-bar').forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  },[]);
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const surface=canvas.current,ctx=surface?.getContext('2d');
    if(!surface||!ctx||still)return;
    ctx.setTransform(.5,0,0,.5,0,0);
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false,timer=0,elapsed=0,last=0;
    let plasma:ReturnType<typeof convection>;
    const paint=()=>{
      const now=performance.now();
      elapsed+=(now-last)/1000;
      last=now;
      ctx.clearRect(0,0,640,640);
      ctx.save();
      ctx.translate(320,320);
      plasma??=convection();
      if(plasma)ctx.drawImage(plasma(elapsed),-radius,-radius,320,320);
      for(let i=0;i<12;i++)prominence(ctx,elapsed,i);
      ctx.restore();
    };
    const sync=()=>{
      window.clearInterval(timer);
      ctx.clearRect(0,0,640,640);
      if(visible&&!motion.matches&&!document.hidden){
        last=performance.now();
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
  return <span ref={sky} className="gw-solar-field" aria-hidden="true">
    <span className="gw-galaxy"/>
    <span className="gw-sun"><canvas ref={canvas} width="320" height="320"/></span>
    <span className="gw-starlight">
      {Array.from({length:40},(_,i)=><i key={i} style={{
        left:((i*37+7)%100)+'%',top:((i*i*11+i*23+13)%97)+'%',
        animationDelay:-(i%13)*.37+'s',animationDuration:(3+i%5*.7)+'s'
      }}/>)}
    </span>
  </span>;
}
