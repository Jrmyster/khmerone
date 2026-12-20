import type {Metadata} from 'next';
import {EverydayToolkit} from '@/components/phase6/EverydayToolkit';
import '../everyday.css';
export const metadata:Metadata={title:'QR Code Reader | Khmer One',alternates:{canonical:'/everyday/qr-reader'}};
export default function Page(){return <EverydayToolkit id="qr-reader"/>;}
