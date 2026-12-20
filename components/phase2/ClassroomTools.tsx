'use client';
import {useState} from 'react';
import {usePortalSettings} from '@/hooks/usePortalSettings';
import {balancedGroups} from '@/lib/phase2';
import {ToolFrame,translate} from './ToolFrame';
import {Countdown} from './Countdown';
export function ClassroomTools(){
 const settings=usePortalSettings(),t=translate(settings.locale);
 const [count,setCount]=useState('30'),[groups,setGroups]=useState('5'),[result,setResult]=useState<number[][]>([]),[generated,setGenerated]=useState(false);
 const valid=Number.isInteger(Number(count))&&Number(count)>=1&&Number(count)<=200&&Number.isInteger(Number(groups))&&Number(groups)>=1&&Number(groups)<=Math.min(50,Number(count));
 return <ToolFrame id="classroom-tools" settings={settings}><div className="phase2-layout"><section className="phase2-panel"><h2>{t('Classroom countdown','ម៉ោងរាប់ថយក្រោយក្នុងថ្នាក់')}</h2><Countdown t={t}/><p className="phase2-muted">{t('Set a time before starting. The countdown uses elapsed time even if the browser slows in the background. Keep this page open.','កំណត់ពេលមុនចាប់ផ្ដើម។ ម៉ោងរាប់ថយក្រោយគិតតាមពេលកន្លងផុត ទោះកម្មវិធីរុករកដំណើរការយឺតក៏ដោយ។ ទុកទំព័រនេះឱ្យបើក។')}</p></section>
 <section className="phase2-panel"><h2>{t('Balanced group generator','បែងចែកក្រុមស្មើៗគ្នា')}</h2><p>{t('Assign each learner a number from 1 to the class size. No student names are needed.','ផ្ដល់លេខដល់សិស្សម្នាក់ៗពី ១ ដល់ចំនួនសិស្សក្នុងថ្នាក់។ មិនត្រូវការឈ្មោះសិស្សទេ។')}</p><div className="phase2-fields"><label>{t('Number of students (1–200)','ចំនួនសិស្ស (1–200)')}<input type="number" min="1" max="200" value={count} onChange={e=>{setCount(e.target.value);setResult([]);setGenerated(false)}}/></label><label>{t('Number of groups (1–50)','ចំនួនក្រុម (1–50)')}<input type="number" min="1" max="50" value={groups} onChange={e=>{setGroups(e.target.value);setResult([]);setGenerated(false)}}/></label></div>
 <div className="phase2-controls"><button className="primary" disabled={!valid} onClick={()=>{setResult(balancedGroups(Number(count),Number(groups)));setGenerated(true)}}>{generated?t('Shuffle again','ចៃដន្យម្ដងទៀត'):t('Generate groups','បង្កើតក្រុម')}</button>{generated&&<button onClick={()=>{setResult([]);setGenerated(false)}}>{t('Clear groups','លុបក្រុម')}</button>}</div>
 {!valid&&<p role="status">{t('Use whole numbers; no more groups than students.','ប្រើចំនួនគត់។ ក្រុមមិនអាចច្រើនជាងសិស្សទេ។')}</p>}{generated&&<><p role="status">{result.length} {t('groups','ក្រុម')} · {result.flat().length} {t('students assigned','សិស្សបានបែងចែក')}</p><div className="phase2-groups">{result.map((g,i)=><section key={i} className="phase2-group"><h3>{t('Group','ក្រុម')} {i+1}</h3><p>{g.join(', ')}</p></section>)}</div></>}</section></div></ToolFrame>;
}
