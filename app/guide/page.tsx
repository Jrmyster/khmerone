'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Bot, CheckCircle, Eye, Lightbulb, Play, Printer, RotateCcw, School, Search } from 'lucide-react';
import { apps } from '@/data/apps';
import { PortalHeader } from '@/components/PortalHeader';
import { Artwork } from '@/components/Gateway';
import { Speak } from '@/components/life/Speech';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { connectionLabels, directoryMeta } from '@/lib/directory';
import { directoryCategories } from '@/lib/directory-categories';
import { guideHref, providerGuide, toolGuides } from '@/lib/tool-guides';
import { getPractice } from '@/data/phase3';
import starters from '@/data/classroom.json';
import prompts from '@/data/class-prompts.json';
import './guide.css';

type Level = 'simple'|'student'|'advanced';
export default function Guide() {
  const settings=usePortalSettings(), l=settings.locale, km=l==='km', i=km?1:0;
  const t=(e:string,k:string)=>km?k:e;
  const [id,setId]=useState(''),[query,setQuery]=useState(''),[category,setCategory]=useState('all');
  const [level,setLevel]=useState<Level>('simple'),[step,setStep]=useState(0),[revealed,reveal]=useState(false),[hint,setHint]=useState(false),[pilot,setPilot]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const read=()=>{const p=new URLSearchParams(location.search);const value=p.get('tool')||'';setId(toolGuides[value]?value:'');setPilot(p.get('pilot')==='1');setStep(0);reveal(false);setHint(false)};
    read();window.addEventListener('popstate',read);return()=>window.removeEventListener('popstate',read);
  },[]);
  function select(value:string) {
    setId(value);setStep(0);reveal(false);setHint(false);setPilot(false);
    history.pushState(null,'',value?guideHref(value):'/guide');
    requestAnimationFrame(()=>heading.current?.focus());
  }
  const a=apps.find(a=>a.id===id);
  const guide=a&&toolGuides[a.id];
  const lesson=a&&getPractice(a.id);
  const custom=a?(starters as Record<string,string[][]>)[a.id]:undefined;
  const task=a&&(custom?.[0]?.[i]||lesson?.task[i]||(prompts as Record<string,string[]>)[a.id]?.[i]||guide?.action[l]);
  const answer=custom?.[1]?.[i]||lesson?.model[i]||t('Compare your response with the tool explanation or a trusted source. Explain it to another person.', 'ប្រៀបធៀបចម្លើយរបស់អ្នកនឹងការពន្យល់របស់ឧបករណ៍ ឬប្រភពគួរឱ្យទុកចិត្ត។ ពន្យល់ដល់មនុស្សម្នាក់ទៀត។');
  const meta=a&&directoryMeta(a);
  const provider=a&&providerGuide(a);
  const terms=query.trim().toLocaleLowerCase();
  const choices=apps.filter(x=>(category==='all'||directoryMeta(x).categories.some(c=>c===category))&&(!terms||[x.id,x.title.en,x.title.km,toolGuides[x.id].purpose.en,toolGuides[x.id].purpose.km].some(v=>v.toLocaleLowerCase().includes(terms))));
  const steps=[
    {name:t('Understand','យល់'),icon:Eye,text:guide?.purpose[l]||''},
    {name:t('Try it','សាកល្បង'),icon:Play,text:guide?.action[l]||''},
    {name:t('Check your work','ផ្ទៀងផ្ទាត់'),icon:CheckCircle,text:task||''},
  ];
  return <div className={'site-shell directory-release guide25 '+(km?'khmer':'english')}><PortalHeader settings={settings}/>
    <main className="wrap g25-main" id="main" lang={l}>
      <a className="g25-link" href="/?view=tools#directory"><ArrowLeft size={18}/>{t('Browse tools','រកមើលឧបករណ៍')}</a>
      {!a||!guide||!meta?<><header className="g25-intro"><h1 ref={heading} tabIndex={-1}>{t('How to use Khmer One','របៀបប្រើខ្មែរវ័ន')}</h1><p>{t('Find a tool. Learn what it does. Try one small example.','រកឧបករណ៍។ យល់ពីមុខងារ។ សាកល្បងឧទាហរណ៍តូចមួយ។')}</p></header>
        <div className="g25-picker"><label><Search size={20}/>{t('Find a tool','រកឧបករណ៍')}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Name or purpose','ឈ្មោះ ឬគោលបំណង')}/></label>
          <label>{t('Category','ប្រភេទ')}<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t('All categories','ប្រភេទទាំងអស់')}</option>{directoryCategories.map(c=><option key={c.id} value={c.id}>{c.label[l]}</option>)}</select></label></div>
        <p aria-live="polite">{choices.length} {t('guides','មគ្គុទ្ទេសក៍')}</p>
        <div className="g25-grid">{choices.map(x=><a className="g25-card" href={guideHref(x.id)} key={x.id} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();select(x.id)}}}><strong>{x.title[l]}</strong><span>{toolGuides[x.id].purpose[l]}</span><span className="g25-link">{t('Learn how','រៀនរបៀបប្រើ')} <ArrowRight size={17}/></span></a>)}</div>
        {!choices.length&&<p>{t('Try a different word or category.','សាកពាក្យ ឬប្រភេទផ្សេង។')}</p>}
        <button className="g25-secondary" onClick={()=>setPilot(!pilot)}>{t('Teacher & family usability checklist','បញ្ជីពិនិត្យភាពងាយប្រើសម្រាប់គ្រូ និងគ្រួសារ')}</button>
      </>:<>
        <button className="g25-secondary" onClick={()=>select('')}><ArrowLeft size={17}/>{t('All '+apps.length+' guides','មគ្គុទ្ទេសក៍ទាំង '+apps.length)}</button>
        <header className="g25-hero">{!settings.lowData&&<Artwork app={a}/>}<div><h1 ref={heading} tabIndex={-1}>{a.title[l]}</h1><p className="g25-purpose">{guide.purpose[l]}</p>
          <p className="g25-muted">{connectionLabels[meta.connection][l]} · {provider?t('Provider resource','ធនធានអ្នកផ្តល់សេវាផ្សេង'):t('Khmer One tool','ឧបករណ៍ខ្មែរវ័ន')}</p>
          <a className="g25-primary" href={a.url || undefined} {...(meta.external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{t('Open tool','បើកឧបករណ៍')} <ArrowRight size={20}/></a>
        </div></header>
        {provider&&<p className="g25-note">{t('This guide introduces a separate provider. Its menus, language, access and availability may differ. No submission is made here.','មគ្គុទ្ទេសក៍នេះណែនាំអ្នកផ្តល់សេវាផ្សេង។ ម៉ឺនុយ ភាសា សិទ្ធិចូល និងភាពអាចប្រើបានអាចខុសគ្នា។ មិនមានការបញ្ជូនពាក្យនៅទីនេះទេ។')}</p>}
        <section className="g25-panel"><h2>{t('Choose your explanation','ជ្រើសរបៀបពន្យល់')}</h2><div className="g25-tabs" role="group" aria-label={t('Explanation level','កម្រិតពន្យល់')}>{(['simple','student','advanced'] as const).map((v,j)=><button key={v} aria-pressed={level===v} onClick={()=>setLevel(v)}>{[t('First time','លើកដំបូង'),t('Student','សិស្ស'),t('Go deeper','សិក្សាបន្ថែម')][j]}</button>)}</div>
          <p>{level==='simple'?guide.purpose[l]:level==='student'?(lesson?.concept[i]||guide.action[l]):answer}</p>
          {level==='advanced'&&<p>{t('Compare two examples. Explain what changes, what stays the same and how you checked your conclusion.','ប្រៀបធៀបឧទាហរណ៍ពីរ។ ពន្យល់អ្វីផ្លាស់ប្តូរ អ្វីនៅដដែល និងរបៀបផ្ទៀងផ្ទាត់សេចក្តីសន្និដ្ឋាន។')}</p>}
          <Speak locale={l} text={level==='simple'?guide.purpose[l]:level==='student'?(lesson?.concept[i]||guide.action[l]):answer}/>
          <p className="g25-muted">{t('Read aloud uses your device voice if available. Khmer text is always shown.','ការអានឮៗប្រើសំឡេងឧបករណ៍របស់អ្នកបើមាន។ អត្ថបទខ្មែរតែងបង្ហាញ។')}</p>
        </section>
        <section className="g25-panel"><h2>{t('Show me how','បង្ហាញរបៀបប្រើ')}</h2><div className="g25-progress" role="group" aria-label={t('Tutorial steps','ជំហានណែនាំ')}>{steps.map((s,j)=><button key={j} aria-pressed={step===j} onClick={()=>{setStep(j);reveal(false)}}><s.icon size={22}/><span>{j+1}. {s.name}</span></button>)}</div>
          <div className="g25-demo" aria-live="polite"><span className="g25-symbol">{step===0?<Eye/>:step===1?<Play/>:<CheckCircle/>}</span><div><h3>{steps[step].name}</h3><p>{steps[step].text}</p>{step===1&&<a className="g25-primary" href={a.url || undefined} {...(meta.external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{t('Try in the tool','សាកក្នុងឧបករណ៍')} <ArrowRight size={18}/></a>}{step===2&&<><button className="g25-secondary" onClick={()=>reveal(!revealed)} aria-expanded={revealed}>{revealed?t('Hide example answer','លាក់ចម្លើយគំរូ'):t('Show example answer','បង្ហាញចម្លើយគំរូ')}</button>{revealed&&<p className="g25-answer">{answer}</p>}</>}</div></div>
          <div className="g25-actions"><button className="g25-secondary" disabled={step===0} onClick={()=>setStep(step-1)}><ArrowLeft size={17}/>{t('Back','ថយក្រោយ')}</button><span aria-live="polite">{step+1} / 3</span><button className="g25-primary" onClick={()=>{setStep(step===2?0:step+1);reveal(false)}}>{step===2?t('Start again','ចាប់ផ្តើមម្តងទៀត'):t('Next','បន្ទាប់')}{step===2?<RotateCcw size={17}/>:<ArrowRight size={17}/>}</button></div>
          <Speak locale={l} text={steps[step].text}/>
        </section>
        <section className="g25-panel"><h2><Lightbulb size={24}/> {t('Try a real-life example','សាកឧទាហរណ៍ជីវិតប្រចាំថ្ងៃ')}</h2><p>{task}</p><p className="g25-muted">{t('Use imaginary people, prices and records when practising.','ប្រើមនុស្ស តម្លៃ និងកំណត់ត្រាស្រមៃពេលហាត់។')}</p><button className="g25-secondary" aria-expanded={hint} onClick={()=>setHint(!hint)}>{hint?t('Hide hint','លាក់តម្រុយ'):t('Rasmey, help me','រស្មី ជួយខ្ញុំ')}</button>{hint&&<div className="g25-hint"><Bot size={30}/><div><strong>{t('Rasmey says:','រស្មីនិយាយថា៖')}</strong><p>{guide.action[l]}</p><p>{t('Try just one small example first. You can return to the guide without completing the tool.','សាកគំរូតូចមួយជាមុន។ អ្នកអាចត្រឡប់មកមគ្គុទ្ទេសក៍ដោយមិនចាំបាច់បញ្ចប់កម្មវិធី។')}</p></div></div>}</section>
        <section className="g25-panel"><h2>{t('Use it together','ប្រើជាមួយគ្នា')}</h2><div className="g25-role"><a className="g25-card" href={'/classroom?role=student&tool='+id}><BookOpen/><strong>{t('Student practice','លំហាត់សិស្ស')}</strong><span>{t('Try a short task and explain your answer.','សាកលំហាត់ខ្លី ហើយពន្យល់ចម្លើយ។')}</span></a><a className="g25-card" href={'/classroom?tool='+id}><School/><strong>{t('Teacher lesson','មេរៀនសម្រាប់គ្រូ')}</strong><span>{t('Prepare a class activity, print it or display it.','រៀបចំសកម្មភាពថ្នាក់ បោះពុម្ព ឬបង្ហាញ។')}</span></a></div><p><strong>{t('At home:','នៅផ្ទះ៖')}</strong> {t('Read the example together, let the learner try first and ask them to explain what happened.','អានគំរូជាមួយគ្នា អនុញ្ញាតឱ្យអ្នករៀនសាកមុន ហើយសួរថាមានអ្វីកើតឡើង។')}</p><a className="g25-link" href="/offline-guide">{t('Learning with slow internet','សិក្សាជាមួយអ៊ីនធឺណិតយឺត')} <ArrowRight size={18}/></a></section>
      </>}
      {pilot&&<PilotGuide km={km}/>}
      <footer className="g25-footer">{t('Khmer explanations are working translations for review by Cambodian educators. Health, finance and public-service information is educational; verify important decisions with qualified or official sources.','ការពន្យល់ខ្មែរជាសេចក្តីបកប្រែសម្រាប់ឱ្យអ្នកអប់រំកម្ពុជាពិនិត្យ។ ព័ត៌មានសុខភាព ហិរញ្ញវត្ថុ និងសេវាសាធារណៈសម្រាប់ការសិក្សា។ បញ្ជាក់ការសម្រេចចិត្តសំខាន់ជាមួយប្រភពជំនាញ ឬផ្លូវការ។')}</footer>
    </main></div>;
}
function PilotGuide({km}:{km:boolean}) {
  const t=(en:string,k:string)=>km?k:en;
  const items=[t('Find a useful tool in 30 seconds without assistance.','រកឧបករណ៍មានប្រយោជន៍ក្នុង ៣០ វិនាទីដោយគ្មានជំនួយ។'),t('Explain what the tool does in your own words.','ពន្យល់មុខងារឧបករណ៍ដោយពាក្យផ្ទាល់ខ្លួន។'),t('Complete one practice task and check your result.','បញ្ចប់លំហាត់មួយ និងផ្ទៀងផ្ទាត់លទ្ធផល។'),t('Return to the directory and find the same tool again.','ត្រឡប់ទៅបញ្ជី ហើយរកឧបករណ៍ដដែលម្តងទៀត។'),t('Repeat in Khmer and on a small phone with a slow connection.','ហាត់ម្តងទៀតជាភាសាខ្មែរ និងលើទូរស័ព្ទតូចដែលអ៊ីនធឺណិតយឺត។')];
  return <section className="g25-panel g25-pilot"><h2>{t('Pilot checklist','បញ្ជីពិនិត្យសាកល្បង')}</h2><p>{t('Use with teachers, students and adults who are new to the internet. Observe silently, record the time and ask what was confusing. Do not collect names.','ប្រើជាមួយគ្រូ សិស្ស និងមនុស្សពេញវ័យដែលទើបប្រើអ៊ីនធឺណិត។ សង្កេតដោយស្ងៀម កត់ពេលវេលា និងសួរចំណុចពិបាកយល់។ កុំប្រមូលឈ្មោះ។')}</p>{items.map(s=><label key={s}><input type="checkbox"/>{s}</label>)}<button className="g25-secondary" onClick={()=>window.print()}><Printer size={18}/>{t('Print checklist','បោះពុម្ពបញ្ជី')}</button></section>
}
