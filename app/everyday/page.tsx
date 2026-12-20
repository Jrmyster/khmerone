import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import './everyday.css';
export const metadata:Metadata={title:'Everyday life tools | Khmer One',description:'Six private bilingual digital utilities for daily life.',alternates:{canonical:'/everyday'}};
export default function Page(){return <EverydayToolkit/>;}
