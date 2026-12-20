import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import '../everyday.css';
export const metadata:Metadata={title:'Khmer Document Scanner | Khmer One',alternates:{canonical:'/everyday/document-scanner'}};
export default function Page(){return <EverydayToolkit id="document-scanner"/>;}
