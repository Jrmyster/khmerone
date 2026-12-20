import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import '../everyday.css';
export const metadata:Metadata={title:'Image Compressor | Khmer One',alternates:{canonical:'/everyday/image-compressor'}};
export default function Page(){return <EverydayToolkit id="image-compressor"/>;}
