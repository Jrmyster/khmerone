import type {Pair} from '../phase3/types';
import type {DirectoryCategory} from '../../lib/directory-categories';
export type CourseLevel='beginner'|'intermediate'|'teacher'|'community';
export type CourseStep={appId:string;minutes:number;task:Pair;outcome:Pair};
export type Course={
 id:string; category:DirectoryCategory; level:CourseLevel; title:Pair; summary:Pair; objective:Pair;
 steps:readonly CourseStep[]; project:Pair; criteria:readonly [Pair,Pair,Pair];
};
export const step=(appId:string,minutes:number,task:Pair,outcome:Pair):CourseStep=>({appId,minutes,task,outcome});
export const course=(id:string,category:DirectoryCategory,level:CourseLevel,title:Pair,summary:Pair,objective:Pair,steps:readonly CourseStep[],project:Pair,criteria:Course['criteria']):Course=>({id,category,level,title,summary,objective,steps,project,criteria});
