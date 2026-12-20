import type {Metadata} from 'next';
import {courses} from '@/data/phase4';
import {CourseIndex} from '@/components/phase4/CourseIndex';
import './courses.css';
export const metadata:Metadata={title:'Learning pathways | Khmer One',description:'Structured bilingual courses using the existing Khmer One learning tools.',alternates:{canonical:'/courses'}};
export default function Page(){return <CourseIndex courses={courses}/>;}
