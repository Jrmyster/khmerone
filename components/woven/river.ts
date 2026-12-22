type Pen=CanvasRenderingContext2D;
const {sin,cos,PI}=Math;
const limit=(v:number)=>Math.max(0,Math.min(1,v));
const fract=(v:number)=>v-Math.floor(v);
const seed=(i:number)=>fract(sin(i*17.23+3.1)*84239.514);

function oval(c:Pen,x:number,y:number,w:number,h:number,color:string){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill();
}
function line(c:Pen,x:number,y:number,xx:number,yy:number,width:number,color:string){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
}
function lamp(c:Pen,x:number,y:number,r:number,color:string,alpha:number){
 const aura=c.createRadialGradient(x,y,0,x,y,r);
 aura.addColorStop(0,'#ffffcd');aura.addColorStop(.21,color+'ba');aura.addColorStop(1,color+'00');
 const before=c.globalAlpha;
 c.globalAlpha*=alpha;c.fillStyle=aura;c.fillRect(x-r,y-r,r*2,r*2);
 c.globalAlpha=before;
}
function vertical(c:Pen,y:number,end:number,...colors:string[]){
 const g=c.createLinearGradient(0,y,0,end);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
// Waterlines in source coordinates. Keep the two banks, tree crowns and bridge piers dry.
const channel='M319 697 L509 716 L524 769 L597 798 L628 798 L640 814 L705 837 L810 848 L810 877 L765 903 L734 916 L699 891 L654 909 L623 945 L637 957 L625 946 L565 944 L549 959 L535 969 L510 974 L499 953 L480 953 L471 985 L458 989 L429 994 L433 955 L458 928 L504 921 L503 891 L483 886 L482 864 L452 858 L422 870 L385 843 L416 821 L446 796 L399 778 L370 745 L332 737Z';
const near='M466 1155 Q495 1114 585 1081 L653 1069 L678 1085 L678 1110 L765 1126 L781 1111 L810 1118 L810 1415 L762 1401 L698 1374 L662 1391 L621 1359 L574 1367 L546 1339 L511 1355 L436 1329 L386 1329 L345 1341 L385 1218 L464 1197Z';
function paintWater(){
 const layer=document.createElement('canvas');layer.width=810;layer.height=740;
 const c=layer.getContext('2d')!;
 c.translate(0,-690);
 c.fillStyle=vertical(c,690,990,'#184570','#0a9dbc','#007f9f','#004878');
 c.fillRect(0,690,810,330);
 c.fillStyle=vertical(c,1068,1420,'#006188','#012246','#015077','#057995','#035174');
 c.fillRect(0,1068,810,380);
 for(const [x,y,w,h,color] of [[440,762,126,92,'#77fff5'],[560,855,158,92,'#09d7c7'],[716,835,139,79,'#010e32'],[641,1087,124,42,'#12ffe6'],[774,1268,130,144,'#154087']] as const){
  c.save();c.translate(x,y);c.scale(w,h);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color+'b0');grad.addColorStop(1,color+'00');c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
 }
 // A deterministic underpainting keeps most of the brush texture stable from frame to frame.
 for(let i=0;i<10000;i++){
   const x=320+490*seed(i+1),y=690+737*seed(i+19000);
   c.fillStyle=i%3===0?'#0013382e':'#97fefc14';
   c.fillRect(x,y,(1+seed(i+30000)*18)*y/1110,seed(i+40000)*1.7+.4);
 }
 // Feather the new water into the riparian foliage and retain the painted edges.
 // Only the three old hulls, reflections and wakes need fully opaque water.
 const feather=document.createElement('canvas');feather.width=810;feather.height=740;
 const f=feather.getContext('2d')!;
 for(const [x,y,w,h,tilt] of [[468,756,76,40,.25],[516,778,55,28,.38],[548,824,85,47,.2],
   [607,852,66,28,.57],[661,1193,121,79,.28],[765,1256,99,44,.41],[675,1249,72,62,.31]]){
   f.save();f.translate(x,y-690);f.rotate(tilt);f.scale(w,h);
   const g=f.createRadialGradient(0,0,.72,0,0,1.15);
   g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');f.fillStyle=g;f.fillRect(-1.2,-1.2,2.4,2.4);f.restore();
 }
 c.globalCompositeOperation='destination-in';c.drawImage(feather,0,690);
 return layer;
}
const lights=[
 [491,969,37],[732,938,36],[771,981,41],[438,1050,42],[305,1012,41],
 [564,991,26],[580,989,22],[735,772,26],[676,748,19],[652,746,20],[595,738,18],[553,725,17],
 [388,870,18],[362,871,17],[129,951,24],[23,925,19],[84,894,21],[169,910,22],[243,879,23],
 [114,848,23],[274,852,21],[149,776,18],[92,776,19],[638,619,32],[598,621,26],[696,601,29],
 [215,525,29],[301,526,20],[167,536,22],[647,277,28],[291,306,18],[529,277,45],
 [572,501,19],[528,453,15],[661,426,14],[473,456,13],[782,507,18],
];
const reflection:[number,number,number,string,number][]=[
 [535,346,384,'#ffaca8',26],[383,698,751,'#ff938c',17],[489,712,772,'#ffd16a',10],
 [550,776,895,'#fff383',10],[597,790,882,'#ffd577',8],[667,809,906,'#ffa255',13],[741,843,895,'#ffd591',13],
 [636,1078,1152,'#5bffdb',18],[460,1197,1294,'#ffd667',21],[516,1135,1284,'#ffca6e',25],
 [552,1165,1340,'#fa68bd',22],[779,1122,1398,'#ffae86',23],[748,1138,1384,'#fa59bc',26],
];
function sparkle(c:Pen,t:number,x:number,start:number,end:number,color:string,w:number){
 for(let j=0;j<30;j++){
   const u=fract((j+.4*sin(j*4.5))/30+t*.044);
   const a=sin(j*23+x+t*2.3);
   const xx=x+w*(.21*sin(u*8+t*1.3)+.5*cos(j*282+x+t*1.3));
   const y=start+(end-start)*u;
   c.globalAlpha=(.47+.32*a)*(1-u*u);
   line(c,xx-w*.24,y,xx+w*(.34+.25*sin(24*j+t*1.9)),y-.45,1+(y/870)*(1+a),j%4?color:'#fffac3');
 }
 c.globalAlpha=1;
}

function boat(c:Pen,x:number,y:number,s:number,t:number,hue:string){
 c.save();c.translate(x,y);c.scale(s,s);
 const alpha=c.globalAlpha;
 // Wake drifts behind the stern. The perspective axis is aligned with the current.
 for(let j=0;j<56;j++){
   const u=fract(t*.52+j/56),side=j%2?1:-1;
   const a=41+u*124,b=9+u*42+side*(4+u*18)+sin(j*9+t)*3;
   c.globalAlpha=alpha*(1-u*u);
   line(c,a,b,a+10+cos(j*10)*5,b+2,2.3,j%3?'#ceffff':'#32d9ff');
 }
 c.globalAlpha=alpha;
 oval(c,0,-3,56,9,'#00143699');
 for(let j=0;j<16;j++){
   const a=13*sin(j*27+t*2),b=16+j*2+sin(t+j);
   line(c,a,b,a+11,b,2.3,j%3?'#ffc858a6':'#fff4b7ce');
 }
 c.translate(0,1.5*sin(t*2.2));c.rotate(.23+.022*sin(t*1.8));
 const shape=(d:string,fill:string|CanvasGradient,stroke='#140c35',w=1.5)=>{
   const p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);
 };
 shape('M-67 -20 Q-41 -6 66 -17 Q55 7 4 4 Q-57 4 -67 -20Z',vertical(c,-18,5,'#de7838','#761833','#100c28'));
 shape('M-64 -19 Q0 -39 66 -17 Q32 -5 -64 -19Z','#331632','#f7ad57');
 for(const a of [-49,-28,5,39]){
   line(c,a,-14,a-5,-49,3,'#26142c');line(c,a+1,-16,a-4,-48,.85,'#ffc464');
 }
 for(const [j,shirt] of ['#b28fee','#f6cc72','#ff6072'].entries()){
   const a=-35+j*18;
   oval(c,a,-24,6,9,shirt);oval(c,a-2,-33,4,5,'#f09956');oval(c,a,-35,4.7,4,'#1d1136');
 }
 shape('M-59 -46 Q-48 -65 -22 -63 L21 -62 Q40 -62 46 -47 Q-1 -43 -59 -46Z',vertical(c,-63,-45,'#ffa8ae',hue,'#533887'));
 for(let a=-31;a<43;a+=16)line(c,a,-60,a-11,-46,1.4,'#ffe1cb8f');
 line(c,-55,-45,43,-46,1.6,'#ffe19c');
 lamp(c,20,-31,24,'#ff9b16',.98);oval(c,20,-31,4,6,'#fff5a8');
 line(c,-59,-18,-62,-50,2,'#30112a');oval(c,-62,-51,2,2,'#fff78b');
 c.restore();
}

// A footprint follows the ground through the planted half of a stride, then lifts and swings forward.
function walker(c:Pen,t:number,x:number,y:number,size:number,direction:number,shirt:string,bag:boolean){
 c.save();c.translate(x,y);c.scale(size*direction,size);
 const swing=sin(t),rise=1.25*Math.abs(swing);
 oval(c,1,0,10,2.1,'#21134380');
 for(const sign of [-1,1]){
   const step=sign*swing,ankle=step*6,up=4*Math.max(0,sign*cos(t));
   const knee=ankle*.5+up*.85;
   const pants=sign===1?'#28235a':'#140f38';
   line(c,0,-17-rise,knee,-9-up*.65,4.5,pants);
   line(c,knee,-9-up*.65,ankle,-2-up,3.3,pants);
   line(c,ankle-1,-1-up,ankle+3,-1-up,2.4,'#170d26');
 }
 c.translate(0,-rise);
 line(c,0,-28,0,-18,11,'#351632');line(c,0,-28,0,-18,9,shirt);
 line(c,3,-29,4,-19,1.2,'#ffe4bb');
 oval(c,1,-35,4.7,5.8,'#da7944');oval(c,0,-37,5.3,4.9,'#170e30');
 oval(c,-3,-34,2.7,4,'#180d31');
 if(bag)oval(c,-5,-23,4,7,'#552368');
 line(c,0,-28,-3*swing,-22,3.3,shirt);
 line(c,-3*swing,-22,1-6*swing,-16,2.7,'#fcac74');
 c.restore();
}
function people(c:Pen,t:number){
 // Bridge promenade, children in the school yard, and visitors along the market stalls.
 for(const [i,shirt] of ['#ff6260','#68eeea','#ffbc40','#c69aff'].entries()){
   const u=fract(t/32+[.18,.234,.55,.92][i]);
   const x=233+u*624,y=1116-231*u+116*u*u;
   const alpha=limit(Math.min(u-.07,1-u)*17);
   c.globalAlpha=alpha;
   c.save();
   const promenade=new Path2D('M0 900H810V1150H0Z M427 1047H449V1108H427Z M761 977H781V1031H761Z');
   c.clip(promenade,'evenodd');
   walker(c,t*5.6+i*3,x,y,.99-.25*u,1,shirt,i===1);c.restore();
 }
 for(let i=0;i<3;i++){
   const u=fract(t/19+[.05,.51,.61][i]);
   c.globalAlpha=limit(Math.min(u,1-u)*14);
   walker(c,t*5.8+i*2,321-210*u,666-26*u+.7*i,.63,-1,i===0?'#68cef9':'#fff2f8',true);
 }
 for(let i=0;i<2;i++){
   const u=fract(t/15+[.2,.73][i]);
   c.globalAlpha=limit(Math.min(u,1-u)*8);
   walker(c,t*5.2+i,310-84*u-21*sin(PI*u),889+137*u,.78+.27*u,-1,i?'#f69bb7':'#ffe49a',false);
 }
 c.globalAlpha=1;
}
export function createScene(){
 const water=paintWater(),mask=new Path2D(channel+near);
 const waves=Array.from({length:690},(_,j)=>({
   x:315+seed(j)*495,y:seed(j+770)*(j%2?310:340)+(j%2?690:1070),
   length:4+seed(j+1500)*16,phase:seed(j+3500)*PI*2,
 }));
 return (c:Pen,t:number)=>{
   c.lineCap='round';c.lineJoin='round';
   c.save();c.clip(mask);c.drawImage(water,0,690);
   for(const {x,y,length,phase} of waves){
     const a=sin(y*.14+t*1.68+phase);
     const xx=x+25*sin(t*.72+phase),yy=y+3*sin(t*1.2+phase);
     c.globalAlpha=.11+.10*a;
     line(c,xx,yy,xx+length*(1.05+.39*a),yy+sin(phase+t)*1.2,1.25+phase*.14,phase<1.7?'#001536':'#83efff');
   }
   c.globalAlpha=1;
   for(const [x,start,end,color,w] of reflection.slice(1))sparkle(c,t,x,start,end,color,w);
   // Two distant ferries approach the bend at different depths.
   for(let i=0;i<2;i++){
     const u=fract((i?.38:.88)-t/23);
     const x=343+408*u-153*u*u,y=716+244*u;
     c.globalAlpha=limit(Math.min(u,1-u)*8);
     boat(c,x,y,.21+.62*u,t+i*5,i?'#b562f9':'#fa8871');
   }
   // Separate foreground channel runs out of view under the bridge arch.
   const u=fract(.45+t/21);
   c.globalAlpha=limit((1-u)*6);
   boat(c,934-529*u,1340-226*u,1.34-.63*u,t,'#bb6ad2');
   c.restore();
   sparkle(c,t,...reflection[0]);
   people(c,t);
   c.globalCompositeOperation='lighter';
   for(const [i,[x,y,r]] of lights.entries()){
     const power=.51+.34*sin(t*1.62+i*2.6)+.10*sin(t*2.9+i);
     lamp(c,x,y,r*1.2,'#ff9223',power);
     if(i<5)lamp(c,x,y,r*.55,'#ffcf44',power*.85);
   }
   for(let j=0;j<16;j++){
     const x=86+j*41+10*cos(t*.43+j),y=407+(j*159)%320+15*sin(t*.74+j);
     lamp(c,x,y,6,'#ffc134',.47+.45*cos(t*1.57+j*4.2));
   }
 };
}

function tuk(c:Pen,x:number,y:number,t:number){
 c.save();c.translate(x,y+Math.sin(t*15)*.9);
 oval(c,0,0,62,5,'#10092960');
 for(const a of [-34,38]){
   oval(c,a,-8,11,11,'#18162b');oval(c,a,-8,6,6,'#ced6dc');
   line(c,a-4*cos(t*9),-8-4*sin(t*9),a+4*cos(t*9),-8+4*sin(t*9),2,'#415267');
 }
 const body=new Path2D('M-55 -10L-54 -52Q-54 -68 -40 -68L24 -68Q34 -68 47 -30L55 -26L55 -11H49Q39 -32 25 -11H-21Q-35 -33 -48 -11Z');
 c.fillStyle=vertical(c,-68,-9,'#ffdd7f','#ff9025','#c82b18');c.fill(body);
 c.strokeStyle='#401332';c.lineWidth=2;c.stroke(body);
 c.fillStyle='#0b2645';c.fill(new Path2D('M-48 -58H6V-24H-48ZM14 -58H26L40 -31H14Z'));
 oval(c,23,-47,5,6,'#ffb46f');oval(c,22,-51,6,4,'#292138');
 line(c,22,-41,22,-32,9,'#4feaed');line(c,22,-40,35,-34,3,'#ffb46f');
 line(c,-20,-58,-20,-24,3,'#ffdc86');
 lamp(c,51,-22,22,'#ffd47a',.93);oval(c,51,-22,5,3,'#fffabe');
 c.restore();
}
function flag(c:Pen,x:number,y:number,w:number,h:number,t:number){
 for(let j=0;j<36;j++){
   const u=j/36,xx=x+u*w,yy=y+u*(6+5*sin(t*3-6*u)),dx=w/36+1;
   c.fillStyle='#173b94';c.fillRect(xx,yy,dx,h);
   c.fillStyle='#db123c';c.fillRect(xx,yy+h*.25,dx,h*.5);
   if(j>11&&j<25){const size=(j===18?.36:j===14||j===22?.29:.17)*h;
     c.fillStyle='#fffbef';c.fillRect(xx,yy+h*.68-size,dx,size);}
 }
}
export function neighborhood(part:'river'|'study'|'fields'){
 const town=part==='river',campus=part==='study';
 const road=town?492:campus?500:403;
 const lamps=town?[[36,407],[230,405],[524,401],[690,391],[1013,392],[1442,401],[369,625],[586,636],[1098,591],[1221,593],[1406,600],[803,305],[1350,342]]:campus?[[274,375],[637,428],[716,397],[756,368],[853,376],[780,324],[1244,347],[430,751],[1000,664],[1133,649],[1242,657]]:[[1179,269],[1083,282],[1392,307],[1110,606],[1309,565],[351,565],[455,583]];
 return (c:Pen,t:number)=>{
   c.lineCap='round';c.lineJoin='round';
   for(let j=0;j<3;j++){
     const x=fract(t*.013+j*.33)*2050-250;
     oval(c,x,27+j*16,106,16,'#fff9ed2b');oval(c,x+34,21+j*16,50,21,'#fffcf228');
   }
   for(let j=0;j<6;j++){
     const x=fract(t*.042)*1900-50-j*39,y=84-9*j+8*sin(t+j),tip=6*sin(t*6+j);
     line(c,x-12,y+tip,x,y,2.6,'#132037');line(c,x,y,x+11,y+tip,2.6,'#132037');
   }
   if(town)flag(c,891,49,65,59,t);
   else if(campus)flag(c,369,88,71,67,t);
   else{flag(c,997,144,43,38,t);flag(c,1364,139,53,41,t+.8);}
   // Fronds and leaves at the margins bend gently in a common breeze.
   for(const [x,y] of (town?[[77,361],[1492,392]]:campus?[[39,105],[1520,407]]:[[76,93],[1483,96]])){
     for(let j=0;j<10;j++){
       const angle=PI*.2+j*.27,len=67+j%4*10,bend=sin(t*1.9+j*.31)*8;
       const xx=x+len*cos(angle)+bend,yy=y+len*sin(angle)*.71;
       c.fillStyle=['#385817','#547322','#83a737','#365511'][j%4];
       c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)/2-12,y-31,xx,yy);c.quadraticCurveTo((x+xx)/2+3,y-15,x,y);c.fill();
     }
   }
   for(let j=0;j<6;j++){
     const dir=j<4?1:-1;
     const a=fract(t/51+[.08,.105,.72,.751,.31,.83][j]);
     walker(c,t*5.3+j,(dir===1?a:1-a)*1660-62,road-53+(j%2)*4,1.05+j%3*.18,dir,['#fff5c8','#57e6f7','#ffc34b','#eb5774','#ffae8d','#a4b4fc'][j],j%2===0);
   }
   tuk(c,fract(t/18+.06)*1700-84,road,t);
   for(let j=0;j<135;j++){
     const x=seed(j)*1536+9*sin(t*1.3+j),y=town?929+91*seed(j+300):campus?951+71*seed(j+300):915+100*seed(j+300);
     if(campus&&(x<724||x>1170))continue;
     c.globalAlpha=.25+.21*cos(t*2+j);
     line(c,x,y,x+12+sin(j+t)*8,y+.6,2+seed(j+240),j%3?'#b9fffd':'#ffdd89');
   }
   c.globalAlpha=1;
   if(!campus){
     boat(c,1680-1850*fract(t/38+.26),975+6*sin(t*.6),1.17,t,'#ff608b');
     if(town)boat(c,1650-1800*fract(t/45+.68),937,.79,t+1,'#946de1');
   }
   c.globalCompositeOperation='lighter';
   for(const [j,[x,y]] of lamps.entries())lamp(c,x,y,44+12*sin(t+j),'#ffac39',.67+.23*cos(t*1.7+j));
 };
}
