'use client';
import type {ReactNode} from 'react';
import { PortalHeader } from '@/components/PortalHeader';
import { usePortalSettings } from '@/hooks/usePortalSettings';
import { phaseTwoApps } from '@/data/phase2/catalog';
import type {Locale} from '@/types/app';

export type T=(en:string,km:string)=>string;
export const translate=(locale:Locale):T=>(en,km)=>locale==='km'?km:en;
export function ToolFrame({id,settings,children}:{id:string;settings:ReturnType<typeof usePortalSettings>;children:ReactNode}){
 const app=phaseTwoApps.find(a=>a.id===id)!; const {locale}=settings;
 return <div className="site-shell phase2-shell"><PortalHeader settings={settings} tool/><main className="phase2-main wrap" id="main" lang={locale}>
  <header className="phase2-intro"><p className="phase2-category">{app.categoryLabel[locale]}</p><h1>{app.title[locale]}</h1><p>{app.tagline[locale]}</p></header>
  {children}
  <footer className="phase2-note">{locale==='km'?'អត្ថបទខ្មែរត្រូវការការពិនិត្យពីអ្នកជំនាញ។ ឧបករណ៍នេះសម្រាប់ការអប់រំ។':'Khmer wording awaits qualified review. This tool is for education.'}</footer>
 </main></div>;
}
