'use client';
import {LifeHub} from '@/components/life/Hub';
import {Artwork} from '@/components/Gateway';
import {PortalHeader} from '@/components/PortalHeader';
import {usePortalSettings} from '@/hooks/usePortalSettings';
import {phaseSixApps} from '@/data/phase6/catalog';
import {DocumentScanner} from './DocumentScanner';
import {PdfOrganizer} from './PdfOrganizer';
import {ImageCompressor} from './ImageCompressor';
import {KhmerKeyboard} from './KhmerKeyboard';
import {QrReader} from './QrReader';
import {KhmerCalendar} from './KhmerCalendar';
import {tr} from './shared';
const tools:Record<string,React.ComponentType<{t:ReturnType<typeof tr>;locale:'en'|'km'}>>={'document-scanner':DocumentScanner,'pdf-tools':PdfOrganizer,'image-compressor':ImageCompressor,'khmer-keyboard':KhmerKeyboard,'qr-reader':QrReader,'khmer-calendar':KhmerCalendar};
export function EverydayToolkit({id}:{id?:string}){
 const settings=usePortalSettings(),{locale}=settings,t=tr(locale),entry=phaseSixApps.find(a=>a.id===id),Tool=id?tools[id]:null;
 return <div className="site-shell everyday-shell"><PortalHeader settings={settings} tool/><main className="wrap everyday-main" id="main" lang={locale}>
 <nav className="everyday-breadcrumb" aria-label={t('Everyday tools navigation','ម៉ឺនុយឧបករណ៍ប្រចាំថ្ងៃ')}><a href="/everyday">{t('Everyday life tools','ឧបករណ៍ប្រចាំថ្ងៃ')}</a>{entry&&<span> / {entry.title[locale]}</span>}</nav>
 <header className="everyday-intro"><h1>{entry?entry.title[locale]:t('Everyday life tools','ឧបករណ៍ប្រចាំថ្ងៃ')}</h1><p>{entry?entry.tagline[locale]:t('Choose a daily task, browse Cambodian services or work on documents and photos.','ជ្រើសការងារ រកសេវាកម្ពុជា ឬរៀបចំឯកសារ និងរូបថត។')}</p></header>
 {!entry&&<><LifeHub locale={locale}/><h2 id="devices">{t('Documents & devices','ឯកសារ និងឧបករណ៍')}</h2></>}
 <p className="everyday-privacy">{t('No account needed. Files and text are processed on this device; the tools need an internet connection to load. Nothing is added to your saved learning progress.','មិនត្រូវការគណនី។ ឯកសារ និងអត្ថបទដំណើរការលើឧបករណ៍នេះ។ ត្រូវការអ៊ីនធឺណិតដើម្បីបើកឧបករណ៍។ មិនបន្ថែមអ្វីទៅវឌ្ឍនភាពសិក្សាដែលបានរក្សាទុកទេ។')}</p>
  {entry&&<a className="room-link" href={'/classroom?role=student&tool='+entry.id}>{t('Class activity','សកម្មភាពថ្នាក់')} →</a>}
 {Tool?<Tool t={t} locale={locale}/>:<div className="everyday-hub-grid">{phaseSixApps.map(a=><article key={a.id} className="everyday-panel"><Artwork app={a}/><h2>{a.title[locale]}</h2><p>{a.tagline[locale]}</p><a className="everyday-button primary" href={a.url??'/everyday'}>{t('Open tool','បើកឧបករណ៍')} →</a></article>)}</div>}
 {entry&&<div className="everyday-related"><h2>{t('Other everyday tools','ឧបករណ៍ប្រចាំថ្ងៃផ្សេងទៀត')}</h2><nav>{phaseSixApps.filter(a=>a.id!==id).map(a=><a key={a.id} href={a.url??'/everyday'}>{a.title[locale]}</a>)}</nav></div>}
 <footer className="everyday-footer"><p>{t('Khmer wording awaits qualified review. For personal documents, keep originals and verify results.','អត្ថបទខ្មែររង់ចាំការពិនិត្យពីអ្នកជំនាញ។ សម្រាប់ឯកសារផ្ទាល់ខ្លួន រក្សាឯកសារដើម និងផ្ទៀងផ្ទាត់លទ្ធផល។')}</p><a href="/everyday/licenses.txt">{t('Open-source credits and licenses','ប្រភពបើកចំហ និងអាជ្ញាបណ្ណ')}</a></footer>
 </main></div>;
}
