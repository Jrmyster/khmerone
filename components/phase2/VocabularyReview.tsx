'use client';
import {sharedPhone} from '@/lib/class-session';
import {useEffect,useState} from 'react';
import {usePortalSettings} from '@/hooks/usePortalSettings';
import {vocabulary} from '@/data/phase2/lessons';
import {dueCards,readReviewState,reviewCard,type ReviewState} from '@/lib/phase2';
import {ToolFrame,translate} from './ToolFrame';
const key='khmerone-vocabulary-review-v1';
export function VocabularyReview(){
 const settings=usePortalSettings(),{locale}=settings,t=translate(locale);
 const [progress,setProgress]=useState<ReviewState>({}),[ready,setReady]=useState(false),[now,setNow]=useState(0),[topic,setTopic]=useState('all'),[direction,setDirection]=useState<'en'|'km'>('en'),[revealed,setRevealed]=useState(false),[practice,setPractice]=useState(false),[position,setPosition]=useState(0),[storageError,setStorageError]=useState(false);
 useEffect(()=>{
   const frame=requestAnimationFrame(()=>{
    if(!sharedPhone())try{setProgress(readReviewState(localStorage.getItem(key),vocabulary.map(c=>c.id)))}catch{setStorageError(true)}
    setNow(Date.now());setReady(true)
   });
   return ()=>cancelAnimationFrame(frame)
 },[]);
 const deck=vocabulary.filter(c=>topic==='all'||c.topic===topic);
 const due=dueCards(deck.map(c=>c.id),progress,now);
 const card=ready?(practice?deck[position%deck.length]:deck.find(c=>c.id===due[0])):undefined;
 const [week,chooseWeek]=useState(0)
 const offset=(week%Math.ceil(deck.length/5))*5
 const words=deck.slice(offset,offset+5)
 const reverse=direction==='en'?'km':'en';
 function grade(remembered:boolean){if(!card||!revealed)return;const time=Date.now(),next={...progress,[card.id]:reviewCard(progress[card.id],remembered,time)};setProgress(next);setNow(time);setRevealed(false);if(practice)setPosition(p=>p+1);if(!sharedPhone())try{localStorage.setItem(key,JSON.stringify(next))}catch{setStorageError(true)}}
 function resetDeck(){setRevealed(false);setPosition(0);setNow(Date.now())}
 return <ToolFrame id="vocabulary-review" settings={settings}><div className="phase2-layout"><section className="phase2-panel">
 <h2>{t('Recall a word','រំលឹកពាក្យមួយ')}</h2><div className="phase2-fields">
 <label>{t('Topic','ប្រធានបទ')}<select value={topic} onChange={e=>{setTopic(e.target.value);chooseWeek(0);resetDeck()}}><option value="all">{t(`All ${vocabulary.length} words`,`ពាក្យទាំង ${vocabulary.length}`)}</option><option value="school">{t('School','សាលារៀន')}</option><option value="science">{t('Science','វិទ្យាសាស្ត្រ')}</option><option value="daily">{t('Daily life','ជីវិតប្រចាំថ្ងៃ')}</option></select></label>
 <label>{t('Card direction','ទិសដៅបណ្ណពាក្យ')}<select value={direction} onChange={e=>{setDirection(e.target.value as 'en'|'km');setRevealed(false)}}><option value="en">English → ខ្មែរ</option><option value="km">ខ្មែរ → English</option></select></label></div>
 <p className="phase2-muted">{due.length} {t('due now','ត្រូវរំលឹកឥឡូវ')} · {deck.length} {t('words in topic','ពាក្យក្នុងប្រធានបទ')}</p>
 {card?<><div className="phase2-flash" aria-live="polite"><strong lang={direction}>{card.word[direction]}</strong>{revealed?<><strong lang={reverse}>{card.word[reverse]}</strong><p lang="en">{card.example.en}</p><p lang="km">{card.example.km}</p></>:<p>{t('Think of the meaning before revealing.','គិតពីអត្ថន័យមុនបង្ហាញចម្លើយ។')}</p>}</div><div className="phase2-controls">{!revealed?<button className="primary" onClick={()=>setRevealed(true)}>{t('Reveal answer','បង្ហាញចម្លើយ')}</button>:<><button onClick={()=>grade(false)}>{t('Again (1 minute)','រំលឹកម្ដងទៀត (១ នាទី)')}</button><button className="primary" onClick={()=>grade(true)}>{t('Remembered','ចងចាំបាន')}</button></>}</div></>:<p className="phase2-result" role="status">{ready?t('No cards due. Refresh the queue later or practise all words.','គ្មានបណ្ណត្រូវរំលឹក។ ធ្វើបច្ចុប្បន្នភាពពេលក្រោយ ឬហាត់ពាក្យទាំងអស់។'):t('Loading cards…','កំពុងបើកបណ្ណពាក្យ…')}</p>}
 <div className="phase2-controls"><button aria-pressed={practice} onClick={()=>{setPractice(!practice);resetDeck()}}>{practice?t('Return to due cards','ត្រឡប់ទៅបណ្ណដល់ពេលរំលឹក'):t('Practise all words','ហាត់ពាក្យទាំងអស់')}</button><button onClick={resetDeck}>{t('Refresh due cards','ធ្វើបច្ចុប្បន្នភាពបណ្ណរំលឹក')}</button></div></section>
 <aside className="phase2-panel">
 <div className="ko-match">
 <h2>{t('Partner match','ផ្គូផ្គងជាមួយដៃគូ')} · {1+offset/5}</h2>
 <p>{t('Pair each number with a letter. Take turns using one word in a sentence.','ផ្គូផ្គងលេខនីមួយៗនឹងអក្សរ។ ប្ដូរវេនគ្នាប្រើពាក្យមួយក្នុងប្រយោគ។')}</p>
 <div className="ko-word-grid">{words.map((word,i)=><div key={word.id}><span lang={direction}>{i+1} · {word.word[direction]}</span><span lang={reverse}>{String.fromCharCode(65+i)} · {words[(i+1)%words.length].word[reverse]}</span></div>)}</div>
 <details key={direction+topic+week}><summary>{t('Check pairs','ផ្ទៀងផ្ទាត់គូ')}</summary>
 {words.map((word,i)=><p key={word.id}>{i+1} · {String.fromCharCode(65+(i+words.length-1)%words.length)}　{word.example[direction]}</p>)}</details>
 <div className="phase2-controls"><button onClick={()=>chooseWeek(week+1)}>{t('Next set','ក្រុមបន្ទាប់')}</button>
 <button onClick={()=>window.print()}>{t('Print matching sheet','បោះពុម្ពសន្លឹកផ្គូផ្គង')}</button></div>
 </div>
 {ready&&sharedPhone()&&<p>{t('Temporary practice. Your personal schedule stays unchanged.','ហាត់បណ្ដោះអាសន្ន។ កាលវិភាគផ្ទាល់ខ្លួននៅដដែល។')}</p>}<h2>{t('Your practice','ការហាត់របស់អ្នក')}</h2><div className="phase2-result"><strong>{Object.keys(progress).length} / {vocabulary.length}</strong>{t('words reviewed','ពាក្យបានរំលឹក')}</div><p>{t('Remembered cards return after 1, 2, 4 days and longer (up to 30). Missed cards return after one minute. Practising all words also updates your schedule.','បណ្ណដែលចងចាំបានត្រឡប់ក្រោយ ១ ២ ៤ ថ្ងៃ ហើយយូរជាងនេះ (ដល់ ៣០ ថ្ងៃ)។ បណ្ណដែលភ្លេចត្រឡប់ក្រោយមួយនាទី។ ការហាត់ពាក្យទាំងអស់ក៏ធ្វើបច្ចុប្បន្នភាពកាលវិភាគដែរ។')}</p><p>{t('Progress belongs to this browser only. No account, sync or grade.','វឌ្ឍនភាពមានតែក្នុងកម្មវិធីរុករកនេះ។ គ្មានគណនី ការធ្វើសមកាលកម្ម ឬពិន្ទុ។')}</p>{storageError&&<p role="status">{t('Storage unavailable; progress lasts only while this page is open.','មិនអាចរក្សាទុកបាន។ វឌ្ឍនភាពមានតែពេលទំព័រនេះបើក។')}</p>}</aside></div></ToolFrame>;
}
