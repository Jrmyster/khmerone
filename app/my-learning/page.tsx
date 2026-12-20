import type {Metadata} from 'next';
import {courses} from '@/data/phase4';
import {apps} from '@/data/apps';
import {practiceLessons} from '@/data/phase3';
import {diagnosticItems,reviewCards,schoolConnections} from '@/data/phase5';
import {MyLearning} from '@/components/phase5/MyLearning';
import '../courses/courses.css';
import './personal.css';
export const metadata:Metadata={title:'My learning · Personalized study | Khmer One',description:'Personal dashboard, diagnostic quiz, spaced repetition, workbooks, offline materials and School Connect Cambodia links in English and Khmer.',alternates:{canonical:'/my-learning'}};
export default function Page(){return <MyLearning courses={courses} tools={apps.map(a=>({id:a.id,title:a.title,url:a.url??''}))} lessons={practiceLessons} diagnostic={diagnosticItems} cards={reviewCards} connections={schoolConnections}/>;}
