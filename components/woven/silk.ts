// Centre lines follow individual over-and-under crossings of the silk illustration.
const strands:[string,string,number,number][]=[
 ['#ff4177','M470 -20 C440 72 473 78 460 151',21,103],
 ['#29f5ff','M579 -24 C553 92 501 66 425 242',25,95],
 ['#df73ff','M588 -20 Q640 112 519 220',19,79],
 ['#ffae1c','M699 -22 Q717 157 562 203',26,119],
 ['#ff439f','M754 38 Q661 149 601 222 Q526 307 452 306',20,111],
 ['#ff9338','M776 126 C683 290 625 339 476 321 Q432 315 398 341',28,126],
 ['#ff5bc2','M530 360 Q454 415 319 378',19,96],
 ['#40faff','M599 201 C517 235 403 245 329 295 S221 319 123 369',26,136],
 ['#fc7ad8','M260 383 Q80 412 39 481',12,90],
 ['#ff9825','M170 335 C79 360 -2 426 14 532',18,114],
 ['#cf8aff','M-10 455 C-10 557 66 581 20 724',15,118],
 ['#ffb425','M10 615 C37 711 -21 721 25 888',11,103],
 ['#fa6ccb','M-6 777 C-6 886 61 869 12 1038',12,89],
 ['#ffb926','M21 927 C-11 1089 4 1118 71 1207',10,123],
 ['#c977ff','M-8 1100 C23 1212 87 1181 98 1341',26,101],
 ['#25faff','M-15 1172 C24 1302 78 1354 146 1406 S298 1432 454 1551',14,114],
 ['#ff486f','M-6 1274 C24 1421 153 1380 291 1540',33,107],
 ['#ffad23','M-11 1293 Q4 1519 214 1541',22,129],
];
export function createScene(){
 const threads=strands.map(([color,d,width,speed],i)=>{
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',d);
   const length=path.getTotalLength(),steps=Math.ceil(length/4);
   const coords=Array.from({length:steps+1},(_,j)=>path.getPointAtLength(length*j/steps));
   const knots=coords.map(({x,y},j)=>{
     const a=coords[Math.max(j-1,0)],b=coords[Math.min(j+1,steps)];
     const norm=Math.hypot(b.x-a.x,b.y-a.y)||1;
     return {x,y,nx:(a.y-b.y)/norm,ny:(b.x-a.x)/norm};
   });
   return {color,width,speed,knots,steps,phase:i*.618};
 });
 return (c:CanvasRenderingContext2D,t:number)=>{
   c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';
   for(const {color,width,speed,knots,steps,phase} of threads){
     // Several fine filaments ride a slower wave. The wide, diffuse passes are the halo.
     for(let n=-2;n<5;n++){
       const halo=n<0;
       const center=((t*speed/4+phase*90+Math.max(0,n)*12)%(steps+44))-22;
       const span=halo?19:12;
       const start=Math.max(0,Math.floor(center-span)),end=Math.min(steps,Math.ceil(center+span));
       if(end<=start)continue;
       const offset=halo?0:(n-2)*width*.35;
       const a=knots[start],b=knots[end];
       const g=c.createLinearGradient(a.x,a.y,b.x,b.y);
       const light=n===0||n===3?'#fffee8':color;
       g.addColorStop(0,light+'00');g.addColorStop(.65,light);g.addColorStop(1,light+'00');
       c.strokeStyle=g;c.lineWidth=n===-2?width*2.9:n===-1?width*1.3:n===0?3.1:1.7;
       c.globalAlpha=Math.min(1,(end-start)/span)*(n===-2?.13:n===-1?.25:.86);
       c.beginPath();
       for(let j=start;j<=end;j++){
         const {x,y,nx,ny}=knots[j];
         const shift=offset+width*.25*Math.sin(j*.12-t*2.6+phase+n*.25);
         c.lineTo(x+nx*shift,y+ny*shift);
       }
       c.stroke();
     }
     const j=Math.floor((t*speed/4+phase*90)%(steps+44)-22);
     if(j>0&&j<steps){
       const {x,y}=knots[j];
       const r=width*1.85;
       const glow=c.createRadialGradient(x,y,0,x,y,r);
       glow.addColorStop(0,'#ffffea');glow.addColorStop(.16,color+'aa');glow.addColorStop(1,color+'00');
       c.fillStyle=glow;c.globalAlpha=.92*Math.min(1,j/7,(steps-j)/7);
       c.fillRect(x-r,y-r,2*r,2*r);
     }
   }
 };
}
