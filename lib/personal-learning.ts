import type {Course} from '../data/phase4/types';
import type {Lesson,Pair,Question} from '../data/phase3/types';
import type {DirectoryCategory} from './directory-categories';
import {courseStatus,emptyCourseProgress,type CourseProgress} from './course-progress';
export type DiagnosticItem={id:string;category:DirectoryCategory;appId:string;question:Question};
export type ReviewCard={id:string;kind:'vocabulary'|'knowledge';categories:readonly DirectoryCategory[];prompt:Pair;answer:Pair;explanation:Pair;appId:string};
export type ScheduleEntry={level:number;due:number;reviews:number};
export type ReviewSchedule=Record<string,ScheduleEntry>;
export type Assessment=Record<string,number>;
export const learningKeys={assessment:'khmerone-personal-assessment-v1',review:'khmerone-personal-review-v1'} as const;
const DAY=86400000,INTERVALS=[1,3,7,14,30];
export function readAssessment(raw:string|null,items:readonly DiagnosticItem[]):Assessment {
 try{const value=JSON.parse(raw??'null');if(value?.version!==1||!value.answers||typeof value.answers!=='object')return {};
 return Object.fromEntries(items.flatMap(i=>Number.isInteger(value.answers[i.id])&&value.answers[i.id]>=0&&value.answers[i.id]<=2?[[i.id,value.answers[i.id]]]:[]));}catch{return {};}
}
export function diagnosticOptions(item:DiagnosticItem){
 const options=[item.question.correct,...item.question.distractors].map((label,i)=>({label,correct:i===0}));
 const shift=Array.from(item.id).reduce((n,c)=>n+c.charCodeAt(0),0)%3;
 return [...options.slice(shift),...options.slice(0,shift)];
}
export function recommendations(items:readonly DiagnosticItem[],answers:Assessment,courses:readonly Course[],progress:Record<string,CourseProgress>={}){
 const categories=[...new Set(items.map(i=>i.category))];
 return categories.map(category=>{
  const questions=items.filter(i=>i.category===category),answered=questions.filter(i=>Number.isInteger(answers[i.id]));
  const missed=answered.filter(i=>!diagnosticOptions(i)[answers[i.id]]?.correct);
  const score=answered.length-missed.length;
  const candidates=courses.filter(c=>c.category===category).map((c,index)=>{
   const status=courseStatus(progress[c.id]??emptyCourseProgress(),c);
   const related=missed.filter(i=>c.steps.some(s=>s.appId===i.appId)).length;
   return {c,rank:related*10+(status.finished?0:3)+(status.completed>0&&!status.finished?2:0)+(missed.length&&c.level==='beginner'?1:0),index};
  }).sort((a,b)=>b.rank-a.rank||a.index-b.index);
  return {category,score,answered:answered.length,total:questions.length,course:candidates[0]?.c,missed:missed.map(i=>i.appId)};
 });
}
export function readReview(raw:string|null,cards:readonly ReviewCard[]):ReviewSchedule{
 try{const value=JSON.parse(raw??'null');if(value?.version!==1||!value.entries||typeof value.entries!=='object')return {};
  return Object.fromEntries(cards.flatMap(c=>{const v=value.entries[c.id];return v&&Number.isInteger(v.level)&&v.level>=0&&v.level<=5&&Number.isFinite(v.due)&&v.due>=0&&v.due<=8640000000000000&&Number.isInteger(v.reviews)&&v.reviews>=1&&v.reviews<=1000000?[[c.id,{level:v.level,due:v.due,reviews:v.reviews}]]:[];}));
 }catch{return {};}
}
export function scheduleReview(previous:ScheduleEntry|undefined,remembered:boolean,now:number):ScheduleEntry {
 const level=remembered?Math.min(5,(previous?.level??0)+1):0;
 const delay=remembered?INTERVALS[level-1]*DAY:10*60000;
 return {level,due:now+delay,reviews:Math.min(1000000,(previous?.reviews??0)+1)};
}
export function dueReviews(cards:readonly ReviewCard[],schedule:ReviewSchedule,now:number){
 return cards.filter(c=>!schedule[c.id]||schedule[c.id].due<=now).sort((a,b)=>(schedule[a.id]?0:1)-(schedule[b.id]?0:1)||(schedule[a.id]?.due??0)-(schedule[b.id]?.due??0)||a.id.localeCompare(b.id));
}
export function reviewDecks(card:ReviewCard){return card.kind==='knowledge'?card.categories: ['english-reading'] as const;}
export function resumeHref(course:Course,progress:CourseProgress|undefined){
 const status=courseStatus(progress??emptyCourseProgress(),course);
 return '/courses/'+encodeURIComponent(course.id)+(status.finished?'': status.next?'#step-'+encodeURIComponent(status.next):'#project');
}
export function buildReviewCards(lessons:readonly Lesson[],courses:readonly Course[],words:readonly {id:string;word:{en:string;km:string};example:{en:string;km:string}}[]):ReviewCard[]{
 const knowledge=lessons.flatMap(l=>l.questions.map((q,i):ReviewCard=>({id:'knowledge:'+l.id+':'+i,kind:'knowledge',categories:[...new Set(courses.filter(c=>c.steps.some(s=>s.appId===l.id)).map(c=>c.category))],prompt:q.prompt,answer:q.correct,explanation:q.explanation,appId:l.id})));
 return [...knowledge,...words.flatMap(w=>[(['en','km'] as const),(['km','en'] as const)].map(([from,to]):ReviewCard=>({id:'word:'+w.id+':'+from,kind:'vocabulary',categories:['english-reading'],prompt:[w.word[from],w.word[from]],answer:[w.word[to],w.word[to]],explanation:[w.example.en,w.example.km],appId:'vocabulary-review'})))];
}
