import type {Course} from '../data/phase4/types';
export type CourseShape=Pick<Course,'id'|'steps'|'criteria'>;
export type CourseProgress={version:1;completed:string[];reviewed:number[]};
export const emptyCourseProgress=():CourseProgress=>({version:1,completed:[],reviewed:[]});
export const courseProgressKey=(id:string)=>'khmerone-course-progress-v1:'+id;
export function normalizeCourseProgress(value:unknown,course:CourseShape):CourseProgress{
 if(!value||typeof value!=='object')return emptyCourseProgress();
 const v=value as Partial<CourseProgress>;
 if(v.version!==1||!Array.isArray(v.completed)||!Array.isArray(v.reviewed))return emptyCourseProgress();
 const allowed=new Set(course.steps.map(s=>s.appId));
 return {version:1,completed:[...new Set(v.completed.filter(id=>typeof id==='string'&&allowed.has(id)))],
 reviewed:[...new Set(v.reviewed.filter(i=>Number.isInteger(i)&&i>=0&&i<course.criteria.length))]};
}
export function parseCourseProgress(raw:string|null,course:CourseShape):CourseProgress{
 if(!raw)return emptyCourseProgress();
 try{return normalizeCourseProgress(JSON.parse(raw),course);}catch{return emptyCourseProgress();}
}
export function toggleCourseStep(progress:CourseProgress,course:CourseShape,appId:string,complete:boolean){
 if(!course.steps.some(s=>s.appId===appId))return progress;
 return normalizeCourseProgress({...progress,completed:complete?[...progress.completed,appId]:progress.completed.filter(id=>id!==appId)},course);
}
export function toggleCriterion(progress:CourseProgress,course:CourseShape,index:number,reviewed:boolean){
 if(!Number.isInteger(index)||index<0||index>=course.criteria.length)return progress;
 return normalizeCourseProgress({...progress,reviewed:reviewed?[...progress.reviewed,index]:progress.reviewed.filter(i=>i!==index)},course);
}
export function courseStatus(progress:CourseProgress,course:CourseShape){
 const normalized=normalizeCourseProgress(progress,course);
 const completed=normalized.completed.length,reviewed=normalized.reviewed.length;
 const allSteps=completed===course.steps.length;
 return {completed,reviewed,percent:Math.round(completed/Math.max(1,course.steps.length)*100),allSteps,
 finished:allSteps&&reviewed===course.criteria.length,
 next:course.steps.find(s=>!normalized.completed.includes(s.appId))?.appId??null};
}
export const courseHref=(id:string)=>'/courses/'+encodeURIComponent(id);
export const courseStepHref=(id:string,appId:string)=>courseHref(id)+'#step-'+encodeURIComponent(appId);
export const coursePracticeHref=(id:string,appId:string)=>'/practice/'+encodeURIComponent(appId)+'?course='+encodeURIComponent(id);
export function safeCourseReturn(requested:string|null,memberships:readonly {id:string}[],appId:string){
 const course=memberships.find(c=>c.id===requested);
 return course?courseStepHref(course.id,appId):null;
}
