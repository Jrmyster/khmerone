import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import '../everyday.css';
export const metadata:Metadata={title:'Khmer Lunar Calendar | Khmer One',alternates:{canonical:'/everyday/khmer-calendar'}};
export default function Page(){return <EverydayToolkit id="khmer-calendar"/>;}
