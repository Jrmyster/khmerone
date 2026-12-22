import {validCoord,kmBetween,samePlace} from './data.mjs';

export const cleanQuery = q => q.normalize('NFKC').replace(/[\u200b\ufeff]/g,'').trim().replace(/\s+/g,' ');
export function placeURL(q) {
  return 'https://photon.komoot.io/api/?q='+encodeURIComponent(cleanQuery(q))+'&bbox=102.3,10.3,107.7,14.8&limit=8';
}
export function placeResults(json,query) {
  if(!Array.isArray(json?.features)) throw new Error('search');
  const found=[];
  for(const f of json.features){
    const p=f?.properties,coords=f?.geometry?.coordinates;
    if(f?.geometry?.type!=='Point'||!Array.isArray(coords)||p?.countrycode?.toUpperCase()!=='KH')continue;
    const [lng,lat]=coords;
    if(!validCoord(lng,lat)||lng<102.3||lng>107.7||lat<10.3||lat>14.8)continue;
    const addr=[p.housenumber,p.street].filter(Boolean).join(' ');
    const main=String(p.name||addr||p.city||p.district||'').slice(0,200);
    if(!main)continue;
    const detail=[...new Set([addr,p.district,p.city,p.county,p.state].filter(x=>x&&x!==main))].join(', ').slice(0,240);
    const result={kind:'address',lng,lat,en:String(p['name:en']||main).slice(0,200),km:String(p['name:km']||main).slice(0,200),detail};
    if(!found.some(x=>samePlace(x,result)))found.push(result);
  }
  const exact=p=>[p.en,p.km].some(n=>cleanQuery(n).toLowerCase()===cleanQuery(query).toLowerCase());
  return found.sort((a,b)=>Number(exact(b))-Number(exact(a))).slice(0,8);
}
export function routeURL(a,b,mode) {
  const profile={car:'driving',foot:'walking',bike:'cycling'}[mode];
  if(!['car','foot','bike'].includes(mode)||![a,b].every(p=>p&&validCoord(p.lng,p.lat)))throw new Error('points');
  const points=[a,b].map(p=>p.lng.toFixed(5)+','+p.lat.toFixed(5)).join(';');
  return 'https://routing.openstreetmap.de/routed-'+mode+'/route/v1/'+profile+'/'+points+'?steps=true&overview=full&geometries=geojson&radiuses=200;200';
}
const point=c=>({lng:c[0],lat:c[1]});
const pair=c=>Array.isArray(c)&&validCoord(c[0],c[1]);
const nonnegative=x=>Number.isFinite(x)&&x>=0;
export function readRoute(data,from,to){
  const r=data?.routes?.[0],steps=r?.legs?.[0]?.steps,line=r?.geometry?.coordinates;
  if(data?.code!=='Ok'||!r||!nonnegative(r.distance)||!nonnegative(r.duration)||!Array.isArray(steps)||!steps.length||
     r.geometry?.type!=='LineString'||!Array.isArray(line)||line.length<2||!line.every(pair))throw new Error('noRoute');
  const gaps=[kmBetween(from,point(line[0]))*1000,kmBetween(to,point(line.at(-1)))*1000];
  if(Math.max(...gaps)>205)throw new Error('noRoute');
  const segments=[],turns=[];
  let offset=0;
  for(const s of steps){
    const path=s?.geometry?.coordinates,m=s?.maneuver;
    if(!m||!pair(m.location)||!Array.isArray(path)||!path.every(pair)||!nonnegative(s.distance))throw new Error('noRoute');
    turns.push({offset,type:m.type,modifier:m.modifier,exit:m.exit,road:String(s.name||s.ref||'').slice(0,180),distance:s.distance,location:m.location});
    for(let i=1;i<path.length;i++){
      const a=point(path[i-1]),b=point(path[i]),length=1000*kmBetween(a,b);
      if(length<0.01)continue;
      segments.push({a,b,length,offset});
      offset+=length;
    }
  }
  if(!segments.length||r.distance<1)throw new Error('same');
  return {line,turns,segments,length:offset,distance:r.distance,duration:r.duration,gaps};
}
// Project fixes onto the actual step geometries. Do not advance on poor fixes.
export function progress(route,fix,previous=null){
  if(!validCoord(fix.lng,fix.lat)||!nonnegative(fix.accuracy)||fix.accuracy>65)return {state:'weak'};
  const k=Math.cos(fix.lat*Math.PI/180)*111195;
  let best=null;
  for(const s of route.segments){
    const dx=(s.b.lng-s.a.lng)*k,dy=(s.b.lat-s.a.lat)*111195;
    const x=(fix.lng-s.a.lng)*k,y=(fix.lat-s.a.lat)*111195;
    const f=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy)));
    const gap=Math.hypot(x-f*dx,y-f*dy),at=s.offset+f*s.length;
    const score=gap+(previous===null?0:Math.min(22,Math.abs(at-previous)*.04));
    if(!best||score<best.score)best={score,gap,at};
  }
  if(!best||best.gap>Math.max(40,fix.accuracy*1.4))return {state:'off'};
  const remaining=Math.max(0,route.length-best.at);
  const next=route.turns.findIndex((s,i)=>i>0&&s.offset>best.at+2);
  const index=next<0?route.turns.length-1:next;
  return {state:remaining<20&&fix.accuracy<=30&&best.gap<25?'end':'on',index,at:best.at,
    remaining,until:Math.max(0,route.turns[index].offset-best.at)};
}
const moves={
  depart:['Start','ចាប់ផ្តើមដំណើរ'],arrive:['End of route','ចុងផ្លូវ'],round:['Enter roundabout','ចូលរង្វង់មូល'],
  exit:['Exit roundabout','ចេញពីរង្វង់មូល'],merge:['Merge','ចូលគន្លង'],fork:['Keep','បន្តតាមផ្លូវ'],
  'on ramp':['Take ramp','ចូលផ្លូវតភ្ជាប់'],'off ramp':['Take exit','ចេញតាមផ្លូវបំបែក'],
  right:['Turn right','បត់ស្តាំ'],left:['Turn left','បត់ឆ្វេង'],uturn:['Make a U-turn','បត់ត្រឡប់ក្រោយ'],
  'slight right':['Bear right','បត់ស្តាំបន្តិច'],'slight left':['Bear left','បត់ឆ្វេងបន្តិច'],
  'sharp left':['Sharp left','បត់ឆ្វេងខ្លាំង'],'sharp right':['Sharp right','បត់ស្តាំខ្លាំង'],
  straight:['Continue straight','បន្តទៅត្រង់'],continue:['Continue','បន្តដំណើរ']
};
export function instruction(turn,lang){
  const i=lang==='km'?1:0,{type,modifier,exit,road}=turn;
  const circle=['roundabout','rotary','roundabout turn'].includes(type);
  let key=circle?'round':['exit rotary','exit roundabout'].includes(type)?'exit':
    ['depart','arrive','on ramp','off ramp','merge','fork'].includes(type)?type:modifier;
  if(!Object.hasOwn(moves,key))key='continue';
  let msg=moves[key][i];
  if(circle&&Number.isInteger(exit))msg+=(i?' ចេញតាមច្រកទី ':' · exit ')+exit;
  if(['merge','fork','on ramp','off ramp'].includes(key)&&modifier) {
    if(modifier.includes('left'))msg+=i?' ខាងឆ្វេង':' left';
    if(modifier.includes('right'))msg+=i?' ខាងស្តាំ':' right';
  }
  return msg+(road&&key!=='arrive'?' · '+road:'');
}
