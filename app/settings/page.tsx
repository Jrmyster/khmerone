'use client';
import Link from 'next/link';
import {useMode} from '@/components/life/Simple';
import {PortalHeader} from '@/components/PortalHeader';
import {Artwork} from '@/components/Gateway';
import {usePortalSettings} from '@/hooks/usePortalSettings';
import {themePresets,rainbowAccents} from '@/data/themes';
export default function Preferences(){
 const mode=useMode();const s=usePortalSettings(),t=(a:string,b:string)=>s.locale==='en'?a:b;
 const toggle=(label:string,on:boolean,set:(value:boolean)=>void)=><button className="gw-switch" role="switch" aria-checked={on} onClick={()=>set(!on)}>{label}<span aria-hidden="true">{on?t('On','បើក'):t('Off','បិទ')}</span></button>;
 const themes=(more:boolean)=>themePresets.filter(x=>['gateway','khmer-sunrise','light'].includes(x.id)!==more).map(x=><button key={x.id} aria-pressed={s.theme===x.id} onClick={()=>s.setTheme(x.id)}>{!more&&<Artwork name={x.id==='gateway'?'sky-sm':x.id==='light'?'cambodia-community-services':'khmer-history-guide'}/>}{x[s.locale]}</button>);
 return <div className="site-shell gw-settings"><PortalHeader settings={s}/><main id="main" className="wrap">
 <h1>{t('Appearance & accessibility','រូបរាង និងមធ្យោបាយងាយស្រួល')}</h1>
 <div className="gw-options"><div>
 <section><h2>{t('Homepage','ទំព័រដើម')}</h2>{toggle(t('Simple mode','របៀបងាយស្រួល'),mode.simple,mode.choose)}<Link className="directory-button" href="/">{t('View home','មើលទំព័រដើម')} →</Link></section>
 <section><h2>{t('Language','ភាសា')}</h2><div className="gw-group">{(['km','en'] as const).map(l=><button lang={l} key={l} aria-pressed={s.locale===l} onClick={()=>s.setLocale(l)}>{l==='km'?'ខ្មែរ':'English'}</button>)}</div></section>
 <section><h2>{t('Appearance','រូបរាង')}</h2><div className="gw-themes">{themes(false)}</div>
 <details><summary>{t('More themes','រូបរាងបន្ថែម')}</summary><div className="gw-group">{themes(true)}</div></details>
 <h3>{t('Accent color','ពណ៌សំខាន់')}</h3><div className="gw-group"><button aria-pressed={s.accent==='default'} onClick={()=>s.setAccent('default')}>{t('Default','លំនាំដើម')}</button>{rainbowAccents.map(a=><button className="gw-swatch" key={a.id} title={a[s.locale]} aria-label={a[s.locale]} aria-pressed={a.id===s.accent} onClick={()=>s.setAccent(a.id)}><i style={{background:a.color}}/></button>)}</div></section>
 <section><h2>{t('Accessibility and data','មធ្យោបាយងាយស្រួល និងទិន្នន័យ')}</h2><h3>{t('Text size','ទំហំអក្សរ')}</h3><div className="gw-group">{['standard','large','xl'].map((v,i)=><button key={v} aria-pressed={s.size===v} onClick={()=>s.setSize(v)}>{[t('Standard','ធម្មតា'),t('Large','ធំ'),t('Extra large','ធំខ្លាំង')][i]}</button>)}</div>
 {toggle(t('Reduce motion','កាត់បន្ថយចលនា'),s.reduce,s.setReduce)}
 {toggle(t('Low-data mode','សន្សំទិន្នន័យ'),s.lowData,s.setLowData)}
 {toggle(t('High contrast','កម្រិតពណ៌ផ្ទុយខ្ពស់'),s.contrast,s.setContrast)}</section></div>
 <section><h2>{t('Preview','មើលជាមុន')}</h2><Artwork name="english-reading"/><h3>{t('English & Reading','ភាសាអង់គ្លេស និងការអាន')}</h3><p>{t('These preferences apply to this browser. External apps have their own settings.','ការកំណត់នេះសម្រាប់កម្មវិធីរុករកនេះ។ កម្មវិធីខាងក្រៅមានការកំណត់ផ្ទាល់ខ្លួន។')}</p>
 <button onClick={()=>{s.setTheme('gateway');s.setAccent('default');s.setSize('standard');s.setContrast(false);s.setReduce(false)}}>{t('Reset appearance','កំណត់រូបរាងឡើងវិញ')}</button></section></div></main></div>;
}
