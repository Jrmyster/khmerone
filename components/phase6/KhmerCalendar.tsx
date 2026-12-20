'use client';
import {useEffect,useState} from 'react';
import {formatKhmerDate,toKhmerLunarDate,toKhmerNumber,GREGORIAN_MONTHS_KM} from 'khmer-chhankitek-calendar';
import {isoDate,monthCells} from '@/lib/everyday';
import {Panel,type T} from './shared';
import type {Locale} from '@/types/app';
function today(){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Phnom_Penh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-');}
const weekdays=[['Sun','អា'],['Mon','ច'],['Tue','អ'],['Wed','ពុ'],['Thu','ព្រ'],['Fri','សុ'],['Sat','សៅ']];
export function KhmerCalendar({t,locale}:{t:T;locale:Locale}){
 const [selected,setSelected]=useState('2026-12-20'),[now,setNow]=useState('2026-12-20'),[invalid,setInvalid]=useState(false);
 // Reconcile the rendered date with Cambodia time after hydration.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{const d=today();setSelected(d);setNow(d)},[]);
 const y=Number(selected.slice(0,4)),m=Number(selected.slice(5,7)),d=Number(selected.slice(8,10));
 const local=locale==='km',number=(n:number)=>local?toKhmerNumber(n):String(n);
 const name=local?GREGORIAN_MONTHS_KM[m-1]:new Intl.DateTimeFormat('en',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,1)));
 const result=toKhmerLunarDate(selected);
 const change=(value:string)=>{if(/^\d{4}-\d{2}-\d{2}$/.test(value)&&value>='1900-01-01'&&value<='2100-12-31'&&!Number.isNaN(Date.parse(value))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value){setSelected(value);setInvalid(false);}else setInvalid(true);};
 const month=(delta:number)=>{const dt=new Date(Date.UTC(y,m-1+delta,1));change(isoDate(dt.getUTCFullYear(),dt.getUTCMonth()+1,1));};
 return <div className="everyday-workspace"><Panel><h2>{t('Choose a date','ជ្រើសកាលបរិច្ឆេទ')}</h2><label>{t('Gregorian date','កាលបរិច្ឆេទសុរិយគតិ')}<input type="date" min="1900-01-01" max="2100-12-31" value={selected} onChange={e=>change(e.target.value)}/></label>
 {invalid&&<p role="alert">{t('Choose a valid date from 1900 to 2100.','ជ្រើសថ្ងៃត្រឹមត្រូវពីឆ្នាំ ១៩០០ ដល់ ២១០០។')}</p>}
 <div className="everyday-calendar-bar"><button disabled={y===1900&&m===1} onClick={()=>month(-1)} aria-label={t('Previous month','ខែមុន')}>‹</button><strong>{name} {number(y)}</strong><button disabled={y===2100&&m===12} onClick={()=>month(1)} aria-label={t('Next month','ខែក្រោយ')}>›</button></div>
 <div className="everyday-calendar-grid">{weekdays.map(pair=><span key={pair[0]}>{pair[local?1:0]}</span>)}{monthCells(y,m).map((day,i)=>day===null?<span key={'empty'+i}/>:<button key={day} className={isoDate(y,m,day)===now?'is-today':''} aria-pressed={day===d} aria-label={t('Day','ថ្ងៃ')+' '+number(day)} onClick={()=>change(isoDate(y,m,day))}>{number(day)}</button>)}</div>
 <button onClick={()=>change(now)}>{t('Today in Cambodia','ថ្ងៃនេះនៅកម្ពុជា')}</button>
 </Panel><Panel><h2>{t('Traditional Khmer date','កាលបរិច្ឆេទប្រពៃណីខ្មែរ')}</h2>
 <p className="everyday-lunar-result" role="status">{formatKhmerDate(selected,{locale,format:'full',useKhmerNumbers:local,includeHoliday:false,includeGregorianDate:true})}</p>
 <dl className="everyday-summary"><dt>{t('Buddhist era','ពុទ្ធសករាជ')}</dt><dd>{number(result.buddhistEraYear)}</dd><dt>{t('Moon day','ថ្ងៃចន្ទគតិ')}</dt><dd>{number(result.moonDay)} {local?result.moonStatus:result.moonStatus==='កើត'?'Waxing':'Waning'}</dd><dt>{t('Observance day','ថ្ងៃសីល')}</dt><dd>{result.isSilDay?t('Yes','បាទ/ចាស'):t('No','ទេ')}</dd></dl>
 {!!result.holidays.length&&<><h3>{t('Calendar reference observances','ថ្ងៃប្រពៃណីយោងប្រតិទិន')}</h3><ul>{result.holidays.map(h=><li key={h.nameKm}>{local?h.nameKm:h.nameEn||h.nameKm}</li>)}</ul></>}
 <p>{t('Calculated calendar reference, not an official holiday or office-closure schedule. Traditional dates and legal holidays can change or differ; verify with a qualified Khmer calendar reviewer and official announcements.','ឯកសារយោងប្រតិទិនគណនា មិនមែនកាលវិភាគឈប់សម្រាក ឬបិទការិយាល័យផ្លូវការទេ។ ថ្ងៃប្រពៃណី និងថ្ងៃឈប់សម្រាកអាចខុសគ្នា ឬផ្លាស់ប្ដូរ។ ផ្ទៀងផ្ទាត់ជាមួយអ្នកជំនាញប្រតិទិនខ្មែរ និងសេចក្ដីប្រកាសផ្លូវការ។')}</p>
 <a href="https://github.com/chochkimhour/khmer-chhankitek-calendar" target="_blank" rel="noreferrer">{t('Calendar calculation source','ប្រភពគណនាប្រតិទិន')}</a></Panel></div>;
}
