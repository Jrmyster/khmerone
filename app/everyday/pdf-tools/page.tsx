import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import '../everyday.css';
export const metadata:Metadata={title:'PDF Organizer | Khmer One',alternates:{canonical:'/everyday/pdf-tools'}};
export default function Page(){return <EverydayToolkit id="pdf-tools"/>;}
