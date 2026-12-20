// Pure validation and transforms used by the everyday utilities.
export function pageSelection(spec:string,count:number):number[]{
 if(!Number.isInteger(count)||count<1)throw Error('pages');
 if(!spec.trim())return Array.from({length:count},(_,i)=>i);
 const result:number[]=[];const seen=new Set<number>();
 for(const piece of spec.split(',')){
  const match=piece.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if(!match)throw Error('range');
  const first=Number(match[1]),last=Number(match[2]??match[1]);
  if(first<1||last<first||last>count)throw Error('range');
  for(let i=first;i<=last;i++)if(!seen.has(i)){seen.add(i);result.push(i-1);}
 }
 return result;
}
export function fitImage(width:number,height:number,max:number){
 if(![width,height,max].every(n=>Number.isFinite(n)&&n>0))throw Error('size');
 const scale=Math.min(1,max/Math.max(width,height));
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
export function webLink(value:string):string|null{
 try{const u=new URL(value.trim());return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
export function replaceSelection(text:string,start:number,end:number,insert:string,backspace=false){
 const a=Math.max(0,Math.min(text.length,start)),b=Math.max(a,Math.min(text.length,end));
 const from=backspace&&a===b?Array.from(text.slice(0,a)).slice(0,-1).join('').length:a;
 return {text:text.slice(0,from)+insert+text.slice(b),caret:from+insert.length};
}
export function isoDate(year:number,month:number,day:number){return [String(year).padStart(4,'0'),String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');}
export function monthCells(year:number,month:number){
 const first=new Date(Date.UTC(year,month-1,1)).getUTCDay(),days=new Date(Date.UTC(year,month,0)).getUTCDate();
 return [...Array.from({length:first},()=>null),...Array.from({length:days},(_,i)=>i+1)];
}
