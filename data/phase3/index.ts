import {languageLessons} from './language';
import {stemLessons} from './stem';
import {lifeLessons} from './life';
import {communityLessons} from './community';
export const practiceLessons=[...languageLessons,...stemLessons,...lifeLessons,...communityLessons];
export const getPractice=(id:string)=>practiceLessons.find(lesson=>lesson.id===id);
