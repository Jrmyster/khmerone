import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import '../everyday.css';
export const metadata:Metadata={title:'Khmer Virtual Keyboard | Khmer One',alternates:{canonical:'/everyday/khmer-keyboard'}};
export default function Page(){return <EverydayToolkit id="khmer-keyboard"/>;}
