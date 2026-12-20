'use client';
/* eslint-disable @next/next/no-html-link-for-pages */
import {useEffect,useRef,useState} from 'react';
import {BookOpen,ArrowUpRight,CheckCircle2,RotateCcw} from 'lucide-react';
import {PortalHeader} from '@/components/PortalHeader';
import {usePortalSettings} from '@/hooks/usePortalSettings';
import {translate} from '@/components/phase2/ToolFrame';
import type {Lesson,Pair} from '@/data/phase3/types';
import type {LocalizedText} from '@/types/app';
import {safeCourseReturn} from '@/lib/course-progress';
import {progressKey,questionOptions,readProgress} from '@/lib/practice';

type Tool={id:string;title:LocalizedText;url:string;external:boolean};
export function PracticeLesson({lesson,tool,memberships}:{lesson:Lesson;tool:Tool;memberships:readonly {id:string;title:Pair}[]}){
 const settings=usePortalSettings(),{locale}=settings,t=translate(locale),p=(pair:Pair)=>pair[locale==='km'?1:0];
 const [courseReturn,setCourseReturn]=useState<string|null>(null);
 useEffect(()=>{const frame=requestAnimationFrame(()=>setCourseReturn(safeCourseReturn(new URLSearchParams(window.location.search).get("course"),memberships,lesson.id)));return()=>cancelAnimationFrame(frame);},[lesson.id,memberships]);
 const [model,setModel]=useState(false);
 const [answers,setAnswers]=useState<Record<number,number>>({});
 const [best,setBest]=useState<number|null>(null);
 const [storageFailed,setStorageFailed]=useState(false);
 const [ready,setReady]=useState(false);
 const quizRef=useRef<HTMLHeadingElement>(null);
 const options=lesson.questions.map((question,index)=>questionOptions(question,lesson.id,index));
 const answered=Object.keys(answers).length, total=lesson.questions.length;
 const score=Object.entries(answers).filter(([i,a])=>options[Number(i)]?.[a]?.correct).length;
 const complete=answered===total;
 useEffect(()=>{const frame=requestAnimationFrame(()=>{try{setBest(readProgress(localStorage.getItem(progressKey(lesson.id)),total));}catch{setStorageFailed(true);}setReady(true);});return()=>cancelAnimationFrame(frame);},[lesson.id,total]);
 const choose=(index:number,option:number)=>{
  if(!ready || answers[index]!==undefined) return;
  const next={...answers,[index]:option};
  setAnswers(next);
  if(Object.keys(next).length===total){const result=Object.entries(next).filter(([i,a])=>options[Number(i)]?.[a]?.correct).length;
   const nextBest=Math.max(best??0,result);setBest(nextBest);
   try{localStorage.setItem(progressKey(lesson.id),JSON.stringify({version:1,best:nextBest}));}catch{setStorageFailed(true);}
  }
 };
 const reset=()=>{setAnswers({});requestAnimationFrame(()=>quizRef.current?.focus());};
 return <div className="site-shell phase2-shell practice-shell">
 <PortalHeader settings={settings} tool/>
 <main className="wrap phase2-main practice-main" id="main" lang={locale}>
 <header className="phase2-intro practice-intro">
   {courseReturn&&<p><a className="practice-tool-link" href={courseReturn}>← {t("Return to course step","ត្រឡប់ទៅជំហានវគ្គសិក្សា")}</a></p>}
   <a className="practice-tool-link" href={tool.url} {...(tool.external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{tool.title[locale]} <ArrowUpRight size={17} aria-hidden="true"/></a>
   <h1>{p(lesson.title)}</h1>
   <p>{t('Guided practice · Learn, try, check your understanding','សកម្មភាពណែនាំ · រៀន សាកល្បង ពិនិត្យការយល់ដឹង')}</p>
   {tool.external&&<p className="phase2-note">{t('This bilingual companion lesson is hosted by Khmer One. The original app is a separate website; its features and availability may differ.','មេរៀនជំនួយពីរភាសានេះនៅលើខ្មែរវ័ន។ កម្មវិធីដើមជាគេហទំព័រដាច់ដោយឡែក មុខងារ និងភាពអាចប្រើបានអាចខុសគ្នា។')}</p>}
 </header>
 <div className="practice-layout">
 <div>
 <section className="phase2-panel practice-learn" aria-labelledby="practice-concept">
  <h2 id="practice-concept"><BookOpen size={20} aria-hidden="true"/> {t('Learn the idea','រៀនគំនិត')}</h2><p>{p(lesson.concept)}</p>
  <h2>{t('Try an activity','សាកល្បងសកម្មភាព')}</h2><p>{p(lesson.task)}</p>
  <div className="practice-actions"><a className="directory-button" href={tool.url} {...(tool.external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{tool.external?t('Open original app (new tab)','បើកកម្មវិធីដើម (ផ្ទាំងថ្មី)'):t('Open learning tool','បើកឧបករណ៍សិក្សា')} <ArrowUpRight size={16} aria-hidden="true"/></a>
  <button type="button" aria-expanded={model} aria-controls="practice-model" onClick={()=>setModel(!model)}>{model?t('Hide example response','លាក់ចម្លើយគំរូ'):t('Reveal example response','បង្ហាញចម្លើយគំរូ')}</button></div>
  {model&&<div id="practice-model" className="practice-example"><strong>{t('Compare your work','ប្រៀបធៀបការងាររបស់អ្នក')}</strong><p>{p(lesson.model)}</p></div>}
 </section>
 <section className="phase2-panel practice-quiz" aria-labelledby="practice-quiz-title">
  <div className="practice-quiz-heading"><h2 id="practice-quiz-title" ref={quizRef} tabIndex={-1}>{t('Check your understanding','ពិនិត្យការយល់ដឹង')}</h2><span aria-live="polite">{answered}/{total} {t('answered','បានឆ្លើយ')}</span></div>
  <progress max={total} value={answered} aria-label={t('Quiz progress','វឌ្ឍនភាពសំណួរ')}/>
  {lesson.questions.map((question,index)=><fieldset key={index} className="practice-question"><legend>{index+1}. {p(question.prompt)}</legend>
   <div className="practice-options">{options[index].map((option,i)=><button key={i} type="button" disabled={!ready||answers[index]!==undefined} aria-pressed={answers[index]===i} data-result={answers[index]===undefined?'':option.correct?'correct':answers[index]===i?'incorrect':''} onClick={()=>choose(index,i)}><span aria-hidden="true">{String.fromCharCode(65+i)}.</span><span>{p(option.label)}</span>{answers[index]!==undefined&&option.correct&&<CheckCircle2 size={18} aria-label={t('Correct option','ជម្រើសត្រឹមត្រូវ')}/>}</button>)}</div>
   {answers[index]!==undefined&&<div className="practice-feedback" role="status" data-correct={options[index][answers[index]].correct}><strong>{options[index][answers[index]].correct?t('Correct!','ត្រឹមត្រូវ!'):t('Not quite — review the explanation.','មិនទាន់ត្រឹមត្រូវ — សូមពិនិត្យការពន្យល់។')}</strong><p>{p(question.explanation)}</p></div>}
  </fieldset>)}
  {complete&&<div className="phase2-result" role="status"><strong>{t('Score','ពិន្ទុ')}: {score}/{total}</strong><span>{score===total?t('Well done! Try explaining the idea to a classmate.','ល្អណាស់! សាកល្បងពន្យល់គំនិតទៅមិត្តរួមថ្នាក់។'):t('Review the feedback and try again.','ពិនិត្យមតិយោបល់ ហើយសាកល្បងម្តងទៀត។')}</span></div>}
  <button type="button" disabled={!answered} onClick={reset}><RotateCcw size={16} aria-hidden="true"/> {t('Try quiz again','ហាត់សំណួរម្តងទៀត')}</button>
 </section>
 </div>
 <aside className="phase2-panel practice-progress">
  <h2>{t('Your practice','ការហាត់របស់អ្នក')}</h2>
  <p>{t('Best completed score','ពិន្ទុល្អបំផុតដែលបានបញ្ចប់')}</p>
  <strong className="practice-score" aria-live="polite">{best===null?'—':best+'/'+total}</strong>
  <p className="phase2-note">{storageFailed?t('Browser storage is unavailable. Progress may be lost when you leave.','មិនអាចរក្សាទុកក្នុងកម្មវិធីរុករក។ វឌ្ឍនភាពអាចបាត់ពេលអ្នកចាកចេញ។'):t('Saved in this browser only after a finished quiz. No account, grades or personal information.','រក្សាទុកក្នុងកម្មវិធីរុករកនេះតែបន្ទាប់ពីបញ្ចប់សំណួរ។ គ្មានគណនី ពិន្ទុផ្លូវការ ឬព័ត៌មានផ្ទាល់ខ្លួន។')}</p>
  <button disabled={best===null} onClick={()=>{try{localStorage.removeItem(progressKey(lesson.id));setBest(null);}catch{setStorageFailed(true);}}}>{t('Clear saved score','លុបពិន្ទុដែលបានរក្សា')}</button>
  {lesson.source&&<p className="phase2-source">{t('Reference checked December 2026','ប្រភពបានពិនិត្យខែធ្នូ ឆ្នាំ២០២៦')}: <a href={lesson.source.url} target="_blank" rel="noopener noreferrer">{lesson.source.name}</a></p>}
  <p className="phase2-note">{t('For education only. Khmer wording and lesson content await qualified review. Reopening this page offline has not been verified.','សម្រាប់ការអប់រំប៉ុណ្ណោះ។ ពាក្យខ្មែរ និងមាតិកាមេរៀនរង់ចាំការពិនិត្យពីអ្នកជំនាញ។ ការបើកទំព័រនេះឡើងវិញក្រៅបណ្ដាញមិនទាន់បានបញ្ជាក់។')}</p>
 </aside>
 </div>
 </main></div>;
}
