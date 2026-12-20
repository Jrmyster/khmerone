'use client';
import {useRef,useState,useEffect} from 'react';
import type Tesseract from 'tesseract.js';
import {Copy,downloadText,loadImage,makeSample,Notice,Panel,usePreview,validImage,fileLabel,type T} from './shared';
import {fitImage} from '@/lib/everyday';
const base='/everyday-ocr-v7';
export function DocumentScanner({t}:{t:T}){
 const [file,setFile]=useState<File|null>(null),[lang,setLang]=useState('khm'),[result,setResult]=useState(''),[error,setError]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[percent,setPercent]=useState(0);
 const worker=useRef<Tesseract.Worker|null>(null),token=useRef(0),preview=usePreview(file);
 useEffect(()=>()=>{token.current++;void worker.current?.terminate();},[]);
 const choose=(f:File|null)=>{setError('');setResult('');setStatus('');if(!f)return;if(!validImage(f)){setError('file');return;}setFile(f);};
 const sample=async()=>{try{choose(await makeSample(lang==='eng'?'en':'km'));}catch{setError('sample');}};
 const cancel=()=>{token.current++;void worker.current?.terminate();worker.current=null;setBusy(false);setStatus('cancel');};
 const scan=async()=>{
  if(!file||busy)return;const run=++token.current;let w:Tesseract.Worker|null=null;
  setBusy(true);setError('');setResult('');setStatus('load');setPercent(0);
  try{
   const image=await loadImage(file);const dims=fitImage(image.naturalWidth,image.naturalHeight,2200),canvas=document.createElement('canvas');canvas.width=dims.width;canvas.height=dims.height;
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const url=location.origin+base+'/tesseract.esm.min.js';const ocrModule=await import(/* @vite-ignore */ url) as {default:typeof Tesseract};
   if(token.current!==run)return;
   w=await ocrModule.default.createWorker(lang==='both'?['khm','eng']:[lang],1,{workerPath:location.origin+base+'/worker.min.js',corePath:location.origin+base,langPath:location.origin+base,workerBlobURL:false,legacyCore:false,legacyLang:false,logger:m=>{if(token.current===run){setStatus(m.status==='recognizing text'?'recognize':'load');setPercent(Math.round(m.progress*100));}}});
   if(token.current!==run){await w.terminate();return;}worker.current=w;
   const output=await w.recognize(canvas);
   if(token.current===run){const text=output.data.text.trim();setResult(text);setStatus(text?'done':'empty');}
  }catch{if(token.current===run){setError('scan');setStatus('');}}finally{if(w)await w.terminate().catch(()=>{});if(token.current===run){worker.current=null;setBusy(false);}}
 };
 return <div className="everyday-workspace"><Panel><h2>{t('1. Choose a printed document photo','១. ជ្រើសរូបថតឯកសារបោះពុម្ព')}</h2>
 <label>{t('Text language','ភាសាអត្ថបទ')}<select disabled={busy} value={lang} onChange={e=>{setLang(e.target.value);setResult('');setStatus('')}}><option value="khm">ខ្មែរ</option><option value="eng">English</option><option value="both">{t('Khmer + English','ខ្មែរ + អង់គ្លេស')}</option></select></label>
 <label>{t('Choose image (up to 20 MB)','ជ្រើសរូបភាព (រហូតដល់ ២០ MB)')}<input type="file" accept="image/*" disabled={busy} onChange={e=>{choose(e.target.files?.[0]??null);e.target.value=''}}/></label>
 <div className="everyday-actions"><button disabled={busy} onClick={()=>void sample()}>{t('Try a sample','សាកល្បងគំរូ')}</button><button disabled={busy||!file} onClick={()=>{setFile(null);setResult('');setStatus('');setError('')}}>{t('Clear photo','លុបរូបថត')}</button></div>
 {file&&<><p className="everyday-filename">{fileLabel(file.name,file.size)}</p>{preview&&<img className="everyday-image" src={preview} alt={t('Selected document','ឯកសារដែលបានជ្រើស')}/>}</>}
 <div className="everyday-actions"><button className="primary" disabled={!file||busy} onClick={()=>void scan()}>{t('Extract text','ស្រង់អត្ថបទ')}</button>{busy&&<button onClick={cancel}>{t('Cancel','បោះបង់')}</button>}</div>
 {busy&&<><Notice>{status==='recognize'?t('Recognizing text…','កំពុងស្គាល់អក្សរ…'):t('Loading recognition model…','កំពុងទាញយកម៉ូដែលស្គាល់អក្សរ…')} {percent}%</Notice><progress max={100} value={percent}/></>}
 {error&&<Notice error>{error==='file'?t('Choose a supported image smaller than 20 MB.','ជ្រើសរូបភាពដែលគាំទ្រ ក្រោម ២០ MB។'):error==='sample'?t('Sample could not load. Choose a photo instead.','មិនអាចបើកគំរូ។ សូមជ្រើសរូបថត។'):t('Recognition failed. Try a smaller clear image or reconnect to download the model.','ស្គាល់អក្សរមិនបាន។ សាករូបភាពច្បាស់តូចជាង ឬភ្ជាប់បណ្ដាញដើម្បីទាញម៉ូដែល។')}</Notice>}
 </Panel><Panel><h2>{t('2. Review and correct the text','២. ពិនិត្យ និងកែអត្ថបទ')}</h2>
 {status==='empty'&&<Notice>{t('No readable text found. Try better lighting or a sharper photo.','រកមិនឃើញអត្ថបទអានបាន។ សាកពន្លឺល្អ ឬរូបថតច្បាស់ជាងនេះ។')}</Notice>}
 {status==='done'&&<Notice>{t('Text extracted. Check every word against the photo.','បានស្រង់អត្ថបទ។ ផ្ទៀងផ្ទាត់គ្រប់ពាក្យនឹងរូបថត។')}</Notice>}
 {status==='cancel'&&<Notice>{t('Scan cancelled.','បានបោះបង់ការស្កេន។')}</Notice>}
 <label>{t('Recognized text (editable)','អត្ថបទដែលបានស្គាល់ (កែបាន)')}<textarea rows={10} value={result} onChange={e=>setResult(e.target.value)} disabled={busy}/></label>
 <div className="everyday-actions"><Copy value={result} t={t}/><button disabled={!result||busy} onClick={()=>downloadText(result,'khmer-one-scan.txt')}>{t('Download text','ទាញយកអត្ថបទ')}</button><a className="everyday-link" href="/learning/translation">{t('Open translation workbench','បើកឧបករណ៍បកប្រែ')}</a></div>
 <p>{t('Use clear printed text, not handwriting or medical/legal verification. First use downloads roughly 5–8 MB of recognition assets; reconnect if interrupted. Text and photos are not sent to a server. Do not use the result as a certified copy.','ប្រើអក្សរបោះពុម្ពច្បាស់ មិនមែនអក្សរសរសេរដៃ ឬការផ្ទៀងផ្ទាត់វេជ្ជសាស្ត្រ/ច្បាប់។ ពេលប្រើដំបូងទាញយកប្រហែល ៥–៨ MB នៃម៉ូដែល។ ភ្ជាប់បណ្ដាញឡើងវិញបើដាច់។ អត្ថបទ និងរូបថតមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។ កុំប្រើលទ្ធផលជាច្បាប់ចម្លងបញ្ជាក់ផ្លូវការ។')}</p>
 <p><a href={base+'/NOTICE.txt'}>{t('OCR engine and model credits','ប្រភពម៉ាស៊ីន OCR និងម៉ូដែល')}</a></p></Panel></div>;
}
