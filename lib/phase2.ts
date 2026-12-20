// Local learning logic; no network, eval, personal records or third-party service.
export type ReviewRecord = { due:number; interval:number; reviews:number };
export type ReviewState = Record<string,ReviewRecord>;
export function reviewCard(previous:ReviewRecord|undefined, remembered:boolean, now:number):ReviewRecord {
  const interval=remembered?Math.min(30,Math.max(1,(previous?.interval||0)*2)):0;
  return {due:now+(remembered?interval*86400000:60000),interval,reviews:Math.min(100000,(previous?.reviews||0)+1)};
}
export function readReviewState(raw:string|null,ids:readonly string[]):ReviewState {
  try { const v=JSON.parse(raw||'{}'); if(!v||typeof v!=='object'||Array.isArray(v))return {};
    return Object.fromEntries(ids.flatMap(id=>{const x=v[id];return x&&Number.isFinite(x.due)&&x.due>=0&&x.due<=8640000000000000&&Number.isInteger(x.interval)&&x.interval>=0&&x.interval<=30&&Number.isInteger(x.reviews)&&x.reviews>=0&&x.reviews<=100000?[[id,x]]:[];}));
  } catch{return {};}
}
export function dueCards(ids:readonly string[],state:ReviewState,now:number) {
  return ids.filter(id=>!state[id]||state[id].due<=now).sort((a,b)=>(state[a]?.due??0)-(state[b]?.due??0));
}
export const units={
  length:{mm:.001,cm:.01,m:1,km:1000}, mass:{mg:.001,g:1,kg:1000},
  volume:{mL:.001,L:1,'m³':1000}, time:{s:1,min:60,h:3600},
  temperature:{'°C':1,'°F':1,K:1}
} as const;
export type Dimension=keyof typeof units;
export function convertUnit(d:Dimension,n:number,from:string,to:string):number|null {
  const table:Record<string,number>=units[d]; if(!Number.isFinite(n)||!Object.hasOwn(table,from)||!Object.hasOwn(table,to))return null;
  if(d==='temperature'){const c=from==='K'?n-273.15:from==='°F'?(n-32)*5/9:n;if(c < -273.15-1e-9)return null;return to==='K'?c+273.15:to==='°F'?c*9/5+32:c;}
  const result=n*table[from]/table[to];return n>=0&&Number.isFinite(result)?result:null;
}
export function quantityRatio(n:number,d:number):number|null {const r=n/d;return Number.isFinite(n)&&n>=0&&d>0&&Number.isFinite(d)&&Number.isFinite(r)?r:null;}
export function roundSignificant(n:number,digits:number):string|null {return Number.isFinite(n)&&Number.isInteger(digits)&&digits>=1&&digits<=10?n.toPrecision(digits):null;}
export function nearlyEqual(a:number,b:number){return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(1e-9,Math.abs(b)*1e-6);}
export function balancedGroups(students:number,groups:number,random:()=>number=Math.random):number[][] {
  if(!Number.isInteger(students)||students<1||students>200||!Number.isInteger(groups)||groups<1||groups>students||groups>50)return [];
  const numbers=Array.from({length:students},(_,i)=>i+1);
  for(let i=numbers.length-1;i>0;i--){const j=Math.floor(Math.max(0,Math.min(0.999999999,random()))*(i+1));[numbers[i],numbers[j]]=[numbers[j],numbers[i]];}
  const result:number[][]=Array.from({length:groups},()=>[]);
  numbers.forEach((n,i)=>result[i%groups].push(n));return result;
}
export function secondsRemaining(deadline:number,now:number){return Math.max(0,Math.ceil((deadline-now)/1000));}
export const sheetColumns=['A','B','C','D'] as const;
export const sheetRows=6;
export type Grid=Record<string,string>;
export const initialSheet:Grid={A1:'Item',B1:'Quantity',C1:'Unit price (KHR)',D1:'Total (KHR)',A2:'Pens',B2:'4',C2:'1000',A3:'Notebooks',B3:'3',C3:'2500',A4:'Rulers',B4:'2',C4:'1500',A5:'Grand total',A6:'Mean total'};
const cellPattern=/^[A-D][1-6]$/;
export type CellValue=number|string;
const error=(v:CellValue)=>typeof v==='string'&&v.startsWith('#');
export function cellRange(a:string,b:string):string[]{
 if(!cellPattern.test(a)||!cellPattern.test(b))return [];
 const r1=Number(a[1]),r2=Number(b[1]),c1=sheetColumns.indexOf(a[0] as typeof sheetColumns[number]),c2=sheetColumns.indexOf(b[0] as typeof sheetColumns[number]);
 const cells:string[]=[];for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)cells.push(sheetColumns[c]+r);return cells;
}
export function evaluateCell(grid:Grid,cell:string,stack:string[]=[]):CellValue {
 if(!cellPattern.test(cell))return '#REF!';
 if(stack.includes(cell))return '#CYCLE!';
 const raw=(grid[cell]||'').trim();
 if(!raw)return '';
 if(!raw.startsWith('=')){const n=Number(raw);return Number.isFinite(n)?n:raw;}
 const input=raw.slice(1).toUpperCase().replace(/\s/g,'');if(input.length>100)return '#ERROR!';
 const next=[...stack,cell];
 const value=(token:string):CellValue=>cellPattern.test(token)?evaluateCell(grid,token,next):/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)?Number(token):'#ERROR!';
 const fn=/^(SUM|AVERAGE|MIN|MAX|COUNT)\(([A-D][1-6]):([A-D][1-6])\)$/.exec(input);
 if(fn){const vals=cellRange(fn[2],fn[3]).map(x=>evaluateCell(grid,x,next));const fault=vals.find(error);if(fault)return fault;const nums=vals.filter((x):x is number=>typeof x==='number');if(fn[1]==='COUNT')return nums.length;if(fn[1]==='SUM')return nums.reduce((a,b)=>a+b,0);if(!nums.length)return '#DIV/0!';return fn[1]==='AVERAGE'?nums.reduce((a,b)=>a+b,0)/nums.length:fn[1]==='MIN'?Math.min(...nums):Math.max(...nums);}
 const arithmetic=/^([A-D][1-6]|[+-]?(?:\d+(?:\.\d*)?|\.\d+))([+*/-])([A-D][1-6]|[+-]?(?:\d+(?:\.\d*)?|\.\d+))$/.exec(input);
 if(arithmetic){let a=value(arithmetic[1]),b=value(arithmetic[3]);if(error(a))return a;if(error(b))return b;if(a==='')a=0;if(b==='')b=0;if(typeof a!=='number'||typeof b!=='number')return '#VALUE!';if(arithmetic[2]==='/'&&b===0)return '#DIV/0!';const out=arithmetic[2]==='+'?a+b:arithmetic[2]==='-'?a-b:arithmetic[2]==='*'?a*b:a/b;return Number.isFinite(out)?out:'#VALUE!';}
 return value(input);
}
