'use client';
import { useState } from 'react';
import type { Locale } from '@/types/app';
import type { CultureDraft } from '@/lib/ministry-tools/culture';
import { download } from '@/lib/learning/browser';
const blank: CultureDraft = {title:'',kind:'oral-history',region:'',credit:'',story:'',url:'',reuse:'view'};
export function CultureArchive({lang}:{lang:Locale}) {
  const t=(en:string,km:string)=>lang==='km'?km:en;
  const [draft,setDraft]=useState({...blank}), [consent,setConsent]=useState(false);
  const kinds = {'oral-history':t('Oral history','ប្រវត្តិផ្ទាល់មាត់'),music:t('Music','តន្ត្រី'),dance:t('Dance','របាំ'),craft:t('Craft','សិប្បកម្ម'),story:t('Regional story','រឿងក្នុងតំបន់')};
  const scope=(v:string)=>v==='classroom' ? t('Classroom reuse with credit','អនុញ្ញាតឱ្យប្រើក្នុងថ្នាក់ដោយផ្តល់កិត្តិយស') : t('Display in this archive only','អនុញ្ញាតតែការបង្ហាញក្នុងបណ្ណសារនេះ');

  return <section className="mg-box mg-fields" id="community-archive">
    <h2>{t('Community contributions — private drafts','ស្នាដៃពីសហគមន៍ — សេចក្តីព្រាងឯកជន')}</h2>
    <p>{t('Prepare and download your own contribution. Public submissions and moderation are not enabled. Nothing is sent to Khmer One. Do not include private personal information.', 'រៀបចំ និងទាញយកស្នាដៃរបស់អ្នក។ មិនទាន់បើកការផ្ញើស្នាដៃសាធារណៈ និងការពិនិត្យទេ។ មិនមានព័ត៌មានផ្ញើទៅខ្មែរ វ័នទេ។ កុំបញ្ចូលព័ត៌មានផ្ទាល់ខ្លួន។')}</p>
    <details><summary>{t('Prepare a story or demonstration','រៀបចំរឿង ឬការបង្ហាញជំនាញ')}</summary>
<fieldset >
        {([['title',t('Title','ចំណងជើង'),120],['region',t('Province or region','ខេត្ត ឬតំបន់'),100],['credit',t('Public attribution agreed by the contributor','ឈ្មោះផ្តល់កិត្តិយសសម្រាប់បង្ហាញជាសាធារណៈ'),150]] as const).map(([key,label,max])=><label key={key}>{label}<input required maxLength={max} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}
        <label>{t('Tradition','ប្រភេទស្នាដៃ')}<select value={draft.kind} onChange={e=>setDraft({...draft,kind:e.target.value})}>{Object.entries(kinds).map(([key,v])=><option key={key} value={key}>{v}</option>)}</select></label>
        <label>{t('Words approved for public display','អត្ថបទដែលបានអនុញ្ញាតឱ្យបង្ហាញជាសាធារណៈ')}<textarea required maxLength={2500} value={draft.story} onChange={e=>setDraft({...draft,story:e.target.value})}/></label>
        <label>{t('Optional public recording or demonstration link (HTTPS)','តំណសំឡេង ឬវីដេអូសាធារណៈ (HTTPS) អាចទុកទទេ')}<input type="url" pattern="https://.+" maxLength={800} value={draft.url} onChange={e=>setDraft({...draft,url:e.target.value})}/></label>
        <label>{t('Allowed use','របៀបប្រើដែលបានអនុញ្ញាត')}<select value={draft.reuse} onChange={e=>{setConsent(false);setDraft({...draft,reuse:e.target.value});}}><option value="view">{scope('view')}</option><option value="classroom">{scope('classroom')}</option></select></label>
        <label><input required type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> {t('I created this contribution or have the creators’ permission for this wording, attribution and use.', 'ខ្ញុំបានបង្កើតស្នាដៃនេះ ឬបានទទួលការអនុញ្ញាតពីម្ចាស់ស្នាដៃចំពោះអត្ថបទ ឈ្មោះ និងការប្រើប្រាស់នេះ។')}</label>
        </fieldset>
      <button type="button" onClick={()=>download('culture-draft.json',JSON.stringify({entry:draft,permissionConfirmed:consent},null,2),'application/json')}>{t('Save a private draft','ទាញយកសេចក្តីព្រាងឯកជន')}</button>
    </details>
  </section>;
}
