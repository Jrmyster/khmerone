'use client';
import {useState} from 'react';
import {pageSelection} from '@/lib/everyday';
import {download,Notice,Panel,limitPdf,fileLabel,sizeLabel,type T} from './shared';
type Item={id:string;file:File;pages:number;range:string;rotation:number};
function preview(item:Item,t:T){
 try{const picked=pageSelection(item.range,item.pages);return t('Pages in copy','ទំព័រក្នុងច្បាប់ចម្លង')+' · '+picked.slice(0,30).map(n=>n+1).join(', ')+(picked.length>30?' …':'')}
 catch{return t('Check page range','ពិនិត្យលេខទំព័រ')}
}
export function PdfOrganizer({t}:{t:T}){
 const [items,setItems]=useState<Item[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[output,setOutput]=useState<{blob:Blob;pages:number}|null>(null);
 const update=(id:string,patch:Partial<Item>)=>{setItems(old=>old.map(x=>x.id===id?{...x,...patch}:x));setOutput(null);setError('');};
 const add=async(files:File[])=>{
  if(!files.length||busy)return;setBusy(true);setError('');setOutput(null);
  try{const {PDFDocument}=await import('pdf-lib');const newItems:Item[]=[];let invalid=false;let total=items.reduce((s,i)=>s+i.file.size,0);
   for(const file of files){if(items.length+newItems.length>=10||file.size<=0||file.size>limitPdf||total+file.size>limitPdf){invalid=true;continue;}try{const doc=await PDFDocument.load(await file.arrayBuffer());const pages=doc.getPageCount();if(!pages||pages>300){invalid=true;continue;}newItems.push({id:crypto.randomUUID(),file,pages,range:'',rotation:0});total+=file.size;}catch{invalid=true;}}
   setItems(old=>[...old,...newItems]);if(invalid)setError('files');
  }catch{setError('failed');}finally{setBusy(false);}
 };
 const sample=async()=>{if(busy)return;try{const {PDFDocument,StandardFonts}=await import('pdf-lib');const files=[];for(const label of ['A','B']){const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);for(let i=1;i<=2;i++){const p=doc.addPage();p.drawText('Khmer One sample '+label+' / '+i,{x:45,y:750,size:24,font});}files.push(new File([new Uint8Array(await doc.save())],'sample-'+label+'.pdf',{type:'application/pdf'}));}await add(files);}catch{setError('failed');}};
 const move=(i:number,d:number)=>{const next=[...items];[next[i],next[i+d]]=[next[i+d],next[i]];setItems(next);setOutput(null);};
 const build=async()=>{if(!items.length||busy)return;setBusy(true);setError('');setOutput(null);
  try{const picks=items.map(i=>pageSelection(i.range,i.pages));const count=picks.reduce((s,p)=>s+p.length,0);if(count>300){setError('pages');return;}const {PDFDocument,degrees}=await import('pdf-lib');const doc=await PDFDocument.create();
   for(let i=0;i<items.length;i++){const item=items[i],source=await PDFDocument.load(await item.file.arrayBuffer());for(const page of await doc.copyPages(source,picks[i])){if(item.rotation)page.setRotation(degrees((page.getRotation().angle+item.rotation)%360));doc.addPage(page);}}
   setOutput({blob:new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'}),pages:count});
  }catch(e){setError(e instanceof Error&&e.message==='range'?'range':'failed');}finally{setBusy(false);}
 };
 return <div className="everyday-workspace"><Panel><h2>{t('1. Add and arrange PDF files','១. បន្ថែម និងរៀបឯកសារ PDF')}</h2>
 <label>{t('Choose PDF files (25 MB total, 10 files)','ជ្រើស PDF (សរុប ២៥ MB, ១០ ឯកសារ)')}<input type="file" accept=".pdf,application/pdf" multiple disabled={busy} onChange={e=>{void add(Array.from(e.target.files??[]));e.target.value=''}}/></label>
 <div className="everyday-actions"><button disabled={busy} onClick={()=>void sample()}>{t('Try sample PDFs','សាក PDF គំរូ')}</button><button disabled={busy||!items.length} onClick={()=>{setItems([]);setOutput(null);setError('')}}>{t('Clear files','លុបឯកសារ')}</button></div>
 {!items.length&&<p>{t('No files selected.','មិនទាន់ជ្រើសឯកសារ។')}</p>}
 <ol className="everyday-pdf-list">{items.map((item,i)=><li key={item.id}><strong className="everyday-filename">{fileLabel(item.file.name,item.file.size)}</strong><p>{item.pages} {t('pages','ទំព័រ')}</p>
 <label>{t('Pages (blank = all; e.g. 1,3-5)','ទំព័រ (ទទេ = ទាំងអស់; ឧ. 1,3-5)')}<input value={item.range} disabled={busy} onChange={e=>update(item.id,{range:e.target.value})} placeholder="1,3-5"/></label>
 <p role="status">{preview(item,t)}</p>{item.pages>1&&<button disabled={busy} onClick={()=>update(item.id,{range:item.range==='1-'+(item.pages-1)?'':'1-'+(item.pages-1)})}>{item.range==='1-'+(item.pages-1)?t('Restore all pages','ស្តារគ្រប់ទំព័រ'):t('Worksheet · exclude final page','សន្លឹកកិច្ចការ · ដកទំព័រចុងក្រោយ')}</button>}
 <label>{t('Rotate selected pages','បង្វិលទំព័រដែលបានជ្រើស')}<select value={item.rotation} disabled={busy} onChange={e=>update(item.id,{rotation:Number(e.target.value)})}>{[0,90,180,270].map(x=><option key={x} value={x}>{x}°</option>)}</select></label>
 <div className="everyday-actions"><button disabled={busy||i===0} onClick={()=>move(i,-1)}>{t('Move up','ឡើងលើ')}</button><button disabled={busy||i===items.length-1} onClick={()=>move(i,1)}>{t('Move down','ចុះក្រោម')}</button><button disabled={busy} onClick={()=>{setItems(old=>old.filter(x=>x.id!==item.id));setOutput(null)}}>{t('Remove','ដកចេញ')}</button></div></li>)}</ol></Panel>
 <Panel><h2>{t('2. Create a new PDF','២. បង្កើត PDF ថ្មី')}</h2><p>{t('Files are combined in the displayed order. Set a page range to extract pages; leave it blank to keep every page. Originals remain unchanged.','ផ្សំឯកសារតាមលំដាប់បង្ហាញ។ កំណត់ចន្លោះទំព័រដើម្បីដកទំព័រ ហើយទុកទទេទុកគ្រប់ទំព័រ។ ឯកសារដើមនៅដដែល។')}</p>
 <button className="primary" disabled={busy||!items.length} onClick={()=>void build()}>{t('Create PDF','បង្កើត PDF')}</button>
 {busy&&<Notice>{t('Processing locally…','កំពុងដំណើរការក្នុងឧបករណ៍…')}</Notice>}
 {error&&<Notice error>{error==='range'?t('Invalid page range. Use existing page numbers, such as 1,3-5.','ចន្លោះទំព័រមិនត្រឹមត្រូវ។ ប្រើលេខទំព័រដែលមាន ដូចជា 1,3-5។'):error==='files'?t('Some PDFs were skipped: encrypted, unreadable or over the file/page limit.','បានរំលង PDF ខ្លះ៖ មានការអ៊ិនគ្រីប អានមិនបាន ឬលើសចំនួនឯកសារ/ទំព័រ។'):error==='pages'?t('Choose no more than 300 output pages.','ជ្រើសទំព័រលទ្ធផលមិនលើស ៣០០។'):t('Could not process these files. Try a smaller unencrypted PDF.','មិនអាចដំណើរការឯកសារ។ សាក PDF តូចជាង ដែលមិនអ៊ិនគ្រីប។')}</Notice>}
 {output&&<><Notice>{t('PDF ready','PDF រួចរាល់')} · {output.pages} {t('pages','ទំព័រ')} · {sizeLabel(output.blob.size)}</Notice><button className="primary" onClick={()=>download(output.blob,'khmer-one-organized.pdf')}>{t('Download PDF','ទាញយក PDF')}</button></>}
 <p>{t('Password-protected PDFs are not supported. New PDFs may not preserve signatures, interactive forms, attachments or bookmarks. Keep the original and verify your output.','មិនគាំទ្រ PDF ការពារដោយពាក្យសម្ងាត់។ PDF ថ្មីអាចមិនរក្សាហត្ថលេខា បែបបទអន្តរកម្ម ឯកសារភ្ជាប់ ឬចំណាំ។ រក្សាឯកសារដើម ហើយពិនិត្យលទ្ធផល។')}</p><a href="https://github.com/Hopding/pdf-lib" target="_blank" rel="noreferrer">PDF-Lib</a>
 </Panel></div>;
}
