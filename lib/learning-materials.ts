import type {Course} from '../data/phase4/types';
import type {Lesson,Pair} from '../data/phase3/types';
import type {Locale,LocalizedText} from '../types/app';
import {khmerFont,khmerFontLicense} from '../data/phase5/offline-font';
import {questionOptions} from './practice';
export type MaterialKind='student'|'teacher'|'offline';
export type MaterialLanguage=Locale|'both';
export type MaterialTool={id:string;title:LocalizedText;url:string};
export type MaterialSection={heading:Pair;body?:Pair;questions?:{prompt:Pair;choices:Pair[];answer:Pair;explanation:Pair}[];source?:{name:string;url:string};model?:Pair;write?:boolean};
export type MaterialCourse={title:Pair;objective:Pair;sections:MaterialSection[];project:Pair;criteria:readonly Pair[]};
export function makeMaterial(course:Course,tools:readonly MaterialTool[],lessons:readonly Lesson[],kind:MaterialKind):MaterialCourse{
 const sections:MaterialSection[]=course.steps.map(step=>{
  const tool=tools.find(a=>a.id===step.appId),lesson=lessons.find(l=>l.id===step.appId);if(!tool||!lesson)throw new Error('Missing learning material: '+step.appId);
  const heading:Pair=[tool.title.en,tool.title.km];
  const combine=(a:Pair,b:Pair):Pair=>[a[0]+'\n\n'+b[0],a[1]+'\n\n'+b[1]];
  const body=kind==='offline'?combine(combine(lesson.concept,step.task),combine(lesson.task,step.outcome)):combine(step.task,step.outcome);
  return {heading,body,questions:lesson.questions.map((q,i)=>({prompt:q.prompt,choices:questionOptions(q,lesson.id,i).map(o=>o.label),answer:q.correct,explanation:q.explanation})),source:lesson.source,model:kind==='student'?undefined:lesson.model,write:kind!=='teacher'};
 });
 return {title:course.title,objective:course.objective,sections,project:course.project,criteria:course.criteria};
}
const escape=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const copy={
 student:['Student workbook','សៀវភៅកិច្ចការសិស្ស'],teacher:['Teacher assessment guide','មគ្គុទ្ទេសក៍វាយតម្លៃសម្រាប់គ្រូ'],offline:['Offline reading and practice pack','កញ្ចប់អាន និងហាត់ក្រៅបណ្ដាញ'],
 objective:['Learning objective','គោលបំណងសិក្សា'],task:['Activity and evidence','សកម្មភាព និងភស្តុតាង'],quiz:['Check your understanding','ពិនិត្យការយល់ដឹង'],answers:['Answers and explanations','ចម្លើយ និងសេចក្តីពន្យល់'],model:['Example response','ចម្លើយគំរូ'],project:['Final project','គម្រោងចុងក្រោយ'],criteria:['Review checklist','បញ្ជីពិនិត្យ'],reference:['Reference (internet required)','ប្រភព (ត្រូវការអ៊ីនធឺណិត)'],
 teacherNote:['Ask learners to explain their reasoning. Allocate one point per correct question, then use the three project criteria for descriptive feedback; these are not formal grades.','សូមឱ្យសិស្សពន្យល់ហេតុផល។ ផ្ដល់មួយពិន្ទុក្នុងចម្លើយត្រឹមត្រូវនីមួយៗ រួចប្រើលក្ខណៈគម្រោងបីសម្រាប់មតិពិពណ៌នា។ នេះមិនមែនពិន្ទុផ្លូវការទេ។'],
 offlineNote:['This file contains text activities and self-checks only. It opens offline after saving. It does not contain interactive apps, speech, images, external websites or synchronized progress. Print or write your work on paper. Sources may require internet.','ឯកសារនេះមានតែអត្ថបទសកម្មភាព និងការពិនិត្យខ្លួនឯង។ អាចបើកក្រៅបណ្ដាញបន្ទាប់ពីរក្សាទុក។ វាមិនមានកម្មវិធីអន្តរកម្ម សំឡេង រូបភាព គេហទំព័រផ្សេង ឬវឌ្ឍនភាពសមកាលកម្មទេ។ បោះពុម្ព ឬសរសេរលើក្រដាស។ ប្រភពអាចត្រូវការអ៊ីនធឺណិត។'],
 draft:['Khmer One educational draft · English and Khmer content await qualified review. Do not include private information. Health and public service topics are educational, not professional advice or official applications.','សេចក្តីព្រាងអប់រំខ្មែរវ័ន · មាតិកាអង់គ្លេស និងខ្មែររង់ចាំការពិនិត្យអ្នកជំនាញ។ កុំបញ្ចូលព័ត៌មានឯកជន។ ប្រធានបទសុខភាព និងសេវាសាធារណៈសម្រាប់អប់រំ មិនមែនដំបូន្មានអ្នកជំនាញ ឬការដាក់ពាក្យផ្លូវការទេ។'],
 studentNote:['Complete the activities and record your answers in the writing spaces. The teacher guide is separate.','បញ្ចប់សកម្មភាព និងកត់ចម្លើយក្នុងកន្លែងសរសេរ។ មគ្គុទ្ទេសក៍គ្រូដាច់ដោយឡែក។'],
} satisfies Record<string,Pair>;
export function materialHtml(materials:readonly MaterialCourse[],kind:MaterialKind,language:MaterialLanguage){
 const languages:Locale[]=language==='both'?['en','km']:[language];
 const font=languages.includes('km')?'@font-face{font-family:KhmerPack;src:url(data:font/woff2;base64,'+khmerFont+') format(\'woff2\');font-display:swap;unicode-range:U+1780-17FF,U+19E0-19FF}span[lang=km]{font-family:KhmerPack,Arial,sans-serif}':'';
 const fontNotice=languages.includes('km')?'<details><summary>Khmer font license / អាជ្ញាបណ្ណពុម្ពអក្សរខ្មែរ</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+escape(khmerFontLicense)+'</pre></details>':'';
 const txt=(pair:Pair)=>languages.map(l=>'<span lang="'+l+'">'+escape(pair[l==='en'?0:1]).replace(/\n/g,'<br>')+'</span>').join('');
 const label=(key:keyof typeof copy)=>txt(copy[key]);
 const source=(s:MaterialSection['source'])=>{if(!s)return '';let url:URL;try{url=new URL(s.url);if(url.protocol!=='https:')return '';}catch{return '';}return '<p>'+label('reference')+': '+escape(s.name)+' — <a href="'+escape(url.href)+'">'+escape(url.href)+'</a></p>';};
 const answer=(q:NonNullable<MaterialSection['questions']>[number])=>'<p><strong>'+txt(q.answer)+'</strong>'+txt(q.explanation)+'</p>';
 const lines='<div class="lines" aria-hidden="true"><div></div><div></div><div></div></div>';
 const article=(m:MaterialCourse)=>'<article><h2>'+txt(m.title)+'</h2><h3>'+label('objective')+'</h3><p>'+txt(m.objective)+'</p>'+m.sections.map((s,i)=>'<section><h3>'+(i+1)+'. '+txt(s.heading)+'</h3><h4>'+label('task')+'</h4><p>'+txt(s.body!)+'</p>'+(s.write?lines:'')+'<h4>'+label('quiz')+'</h4><ol>'+s.questions!.map(q=>'<li><p>'+txt(q.prompt)+'</p><ol type="A">'+q.choices.map(o=>'<li>'+txt(o)+'</li>').join('')+'</ol>'+(kind==='teacher'?answer(q):kind==='offline'?'<details><summary>'+label('answers')+'</summary>'+answer(q)+'</details>':lines)+'</li>').join('')+'</ol>'+(s.model?(kind==='offline'?'<details><summary>'+label('model')+'</summary><p>'+txt(s.model)+'</p></details>':'<h4>'+label('model')+'</h4><p>'+txt(s.model)+'</p>'):'')+source(s.source)+'</section>').join('')+'<section><h3>'+label('project')+'</h3><p>'+txt(m.project)+'</p>'+lines+'<h4>'+label('criteria')+'</h4><ul>'+m.criteria.map(c=>'<li>□ '+txt(c)+'</li>').join('')+'</ul></section></article>';
 return '<!doctype html><html lang="'+languages[0]+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Khmer One — '+escape(copy[kind][languages[0]==='en'?0:1])+'</title><style>'+font+'body{max-width:54rem;margin:auto;padding:1.5rem;font-family:Arial,"Noto Sans Khmer","Khmer OS",sans-serif;line-height:1.65;color:#17212a;background:#fff;overflow-wrap:anywhere}h1,h2,h3{line-height:1.5}span[lang]{display:block}span[lang=km]{line-height:1.9}h2{border-bottom:2px solid #147b84}section{border-bottom:1px solid #cbd5e1;padding:12px 0}details{padding:8px;border:1px solid #cbd5e1;margin:6px 0}summary{cursor:pointer}a{color:#0b6571}li{margin:8px 0}.lines div{height:1.8em;border-bottom:1px solid #9ca3af}@media print{body{padding:0;font-size:11pt}article+article{break-before:page}h2,h3,h4{break-after:avoid}li{break-inside:avoid}a{color:#17212a}details{break-inside:avoid}}</style></head><body><header><h1>Khmer One · '+label(kind)+'</h1><p>'+label(kind==='teacher'?'teacherNote':kind==='student'?'studentNote':'offlineNote')+'</p><p>'+label('draft')+'</p></header>'+materials.map(article).join('')+fontNotice+'</body></html>';
}
