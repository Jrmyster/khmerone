import {languageCourses} from './language';
import {scienceCourses} from './science';
import {teachingCourses} from './teaching';
import {workCourses} from './work';
import {healthCourses} from './health';
import {communityCourses} from './community';
export const courses=[...languageCourses,...scienceCourses,...teachingCourses,...workCourses,...healthCourses,...communityCourses];
export function getCourse(id:string){return courses.find(c=>c.id===id);}
export function coursesForApp(id:string){return courses.filter(c=>c.steps.some(s=>s.appId===id));}
