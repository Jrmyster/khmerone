import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import './everyday.css';
export const metadata:Metadata={title:'Everyday life tools | Khmer One',description:'Bilingual tools for work, money, farming, school and family, plus independent Cambodian service guides.',alternates:{canonical:'/everyday'}};
export default function Page(){return <EverydayToolkit/>;}
