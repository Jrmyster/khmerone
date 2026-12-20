import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {courses,getCourse} from '@/data/phase4';
import {apps} from '@/data/apps';
import {getPractice} from '@/data/phase3';
import {connectionLabels,directoryMeta} from '@/lib/directory';
import {CourseDetail} from '@/components/phase4/CourseDetail';
import '../courses.css';
export function generateStaticParams(){return courses.map(c=>({id:c.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
 const {id}=await params;const course=getCourse(id);return course?{title:course.title[0]+' | Khmer One learning pathway',description:course.summary[0],alternates:{canonical:'/courses/'+id}}:{title:'Learning pathways | Khmer One'};
}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const course=getCourse(id);if(!course)notFound();
 const tools=course.steps.map(step=>{const app=apps.find(a=>a.id===step.appId),practice=getPractice(step.appId);if(!app?.url||!practice)notFound();const meta=directoryMeta(app);return {id:app.id,title:app.title,url:app.url,external:meta.external,connection:connectionLabels[meta.connection],practiceTitle:practice.title};});
 return <CourseDetail key={id} course={course} tools={tools}/>;
}
