import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { apps } from '@/data/apps';
import { coursesForApp } from '@/data/phase4';
import { getPractice,practiceLessons } from '@/data/phase3';
import { PracticeLesson } from '@/components/phase3/PracticeLesson';
import '../../phase2.css';
import '../practice.css';

export function generateStaticParams() { return practiceLessons.map(lesson=>({id:lesson.id})); }
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata> {
 const {id}=await params;const lesson=getPractice(id); return lesson ? {title:lesson.title[0]+' | Khmer One practice',description:lesson.concept[0],alternates:{canonical:'/practice/'+id}} : {title:'Practice | Khmer One'};
}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const lesson=getPractice(id),app=apps.find(entry=>entry.id===id);
 if(!lesson||!app?.url) notFound();
 return <PracticeLesson key={id} lesson={lesson} memberships={coursesForApp(id).map(c=>({id:c.id,title:c.title}))} tool={{id:app.id,title:app.title,url:app.url,external:app.url.startsWith('https://')}}/>;
}
