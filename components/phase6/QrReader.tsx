'use client';
import {useState} from 'react';
import {webLink} from '@/lib/everyday';
import {Copy,loadImage,Notice,Panel,usePreview,validImage,fileLabel,type T} from './shared';
export function QrReader({t}:{t:T}){
 const [file,setFile]=useState<File|null>(null),[result,setResult]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[confirm,setConfirm]=useState(false);
 const preview=usePreview(file),link=webLink(result);
 const choose=(f:File|null)=>{setError('');setResult('');setConfirm(false);if(!f)return;if(!validImage(f)){setError('file');return;}setFile(f);};
 const sample=async()=>{try{const {BrowserQRCodeSvgWriter}=await import('@zxing/browser');const svg=new BrowserQRCodeSvgWriter().write('Khmer One — sample QR',300,300);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.style.background='white';choose(new File([new XMLSerializer().serializeToString(svg)],'sample-qr.svg',{type:'image/svg+xml'}));}catch{setError('decode');}};
 const read=async()=>{if(!file||busy)return;setBusy(true);setError('');setResult('');setConfirm(false);
  try{const {BrowserQRCodeReader}=await import('@zxing/browser');const image=await loadImage(file);const canvas=document.createElement('canvas');const scale=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const decoded=new BrowserQRCodeReader().decodeFromCanvas(canvas);setResult(decoded.getText());
  }catch{setError('decode');}finally{setBusy(false);}
 };
 return <div className="everyday-workspace"><Panel><h2>{t('1. Choose a QR code image','១. ជ្រើសរូបភាពកូដ QR')}</h2>
 <label>{t('Choose a photo (up to 20 MB)','ជ្រើសរូបថត (រហូតដល់ ២០ MB)')}<input type="file" accept="image/*" disabled={busy} onChange={e=>{choose(e.target.files?.[0]??null);e.target.value=''}}/></label>
 <label>{t('Take a photo with your camera','ថតរូបដោយកាមេរ៉ារបស់អ្នក')}<input type="file" accept="image/*" capture="environment" disabled={busy} onChange={e=>{choose(e.target.files?.[0]??null);e.target.value=''}}/></label>
 <div className="everyday-actions"><button disabled={busy} onClick={()=>void sample()}>{t('Try sample QR','សាក QR គំរូ')}</button><button disabled={busy||!file} onClick={()=>{setFile(null);setResult('');setError('');setConfirm(false)}}>{t('Clear','លុប')}</button></div>
 {file&&<><p className="everyday-filename">{fileLabel(file.name,file.size)}</p>{preview&&<img className="everyday-image qr-preview" alt={t('QR code image','រូបភាពកូដ QR')} src={preview}/>}</>}
 <button className="primary" disabled={busy||!file} onClick={()=>void read()}>{t('Read QR code','អានកូដ QR')}</button>
 {busy&&<Notice>{t('Reading image…','កំពុងអានរូបភាព…')}</Notice>}
 {error&&<Notice error>{error==='file'?t('Choose an image under 20 MB.','ជ្រើសរូបភាពក្រោម ២០ MB។'):t('No readable QR code found. Try a sharper picture with the complete code and border.','រកមិនឃើញ QR អានបាន។ សាករូបថតច្បាស់ ដែលមានកូដ និងស៊ុមពេញ។')}</Notice>}
 </Panel><Panel><h2>{t('2. Inspect the contents','២. ពិនិត្យមាតិកា')}</h2>
 {link&&<p>{t('Destination','គោលដៅ')} · <strong>{new URL(link).hostname}</strong></p>}
 <label>{t('Decoded text','អត្ថបទដែលបានបកកូដ')}<textarea rows={6} readOnly value={result}/></label>
 <div className="everyday-actions"><Copy value={result} t={t}/>{link&&<button aria-expanded={confirm} onClick={()=>setConfirm(v=>!v)}>{t('Review web link','ពិនិត្យតំណគេហទំព័រ')}</button>}</div>
 {link&&confirm&&<div className="everyday-notice"><p>{t('This is an unverified destination. Check the hostname before opening:','នេះជាគោលដៅមិនទាន់ផ្ទៀងផ្ទាត់។ ពិនិត្យឈ្មោះដែនមុនបើក៖')} <strong>{new URL(link).hostname}</strong></p><a href={link} target="_blank" rel="noopener noreferrer">{t('Open unverified link in new tab','បើកតំណមិនទាន់ផ្ទៀងផ្ទាត់ក្នុងផ្ទាំងថ្មី')}</a></div>}
 <p>{t('A QR code does not prove that a website or payment is safe. This tool never opens links automatically, pays anyone, or verifies a payment recipient. Do not share passwords, OTPs or bank details.','កូដ QR មិនបញ្ជាក់ថាគេហទំព័រ ឬការបង់ប្រាក់មានសុវត្ថិភាពទេ។ ឧបករណ៍នេះមិនបើកតំណដោយស្វ័យប្រវត្តិ មិនបង់ប្រាក់ ឬផ្ទៀងផ្ទាត់អ្នកទទួលប្រាក់ទេ។ កុំចែកពាក្យសម្ងាត់ OTP ឬព័ត៌មានធនាគារ។')}</p><a href="/community-safety">{t('Community safety guide','មគ្គុទ្ទេសក៍សុវត្ថិភាពសហគមន៍')}</a>
 </Panel></div>;
}
