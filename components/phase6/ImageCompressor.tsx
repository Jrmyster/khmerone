'use client';
import {useState} from 'react';
import {fitImage} from '@/lib/everyday';
import {canvasBlob,download,loadImage,makeSample,Notice,Panel,sizeLabel,usePreview,validImage,fileLabel,type T} from './shared';
export function ImageCompressor({t}:{t:T}){
 const [file,setFile]=useState<File|null>(null),[max,setMax]=useState(1200),[quality,setQuality]=useState(75),[format,setFormat]=useState('image/jpeg'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[out,setOut]=useState<{blob:Blob;width:number;height:number;originalWidth:number;originalHeight:number}|null>(null);
 const original=usePreview(file),result=usePreview(out?.blob??null);
 const choose=(f:File|null)=>{setError('');setOut(null);if(!f)return;if(!validImage(f)){setError('file');return;}setFile(f);};
 const sample=async()=>{try{choose(await makeSample('photo'));}catch{setError('decode');}};
 const compress=async()=>{if(!file||busy)return;setBusy(true);setError('');setOut(null);
  try{const img=await loadImage(file);const dims=fitImage(img.naturalWidth,img.naturalHeight,max);const canvas=document.createElement('canvas');canvas.width=dims.width;canvas.height=dims.height;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const blob=await canvasBlob(canvas,format,quality/100);setOut({blob,...dims,originalWidth:img.naturalWidth,originalHeight:img.naturalHeight});
  }catch{setError('decode');}finally{setBusy(false);}
 };
 return <div className="everyday-workspace"><Panel><h2>{t('1. Choose a photo','១. ជ្រើសរូបថត')}</h2>
 <label>{t('Image (up to 20 MB)','រូបភាព (រហូតដល់ ២០ MB)')}<input type="file" accept="image/*" disabled={busy} onChange={e=>{choose(e.target.files?.[0]??null);e.target.value=''}}/></label>
 <div className="everyday-actions"><button disabled={busy} onClick={()=>void sample()}>{t('Try sample image','សាករូបភាពគំរូ')}</button><button disabled={busy||!file} onClick={()=>{setFile(null);setOut(null);setError('')}}>{t('Clear','លុប')}</button></div>
 {file&&<><p className="everyday-filename">{fileLabel(file.name,file.size)}</p>{original&&<img src={original} alt={t('Original image','រូបភាពដើម')} className="everyday-image"/>}</>}
 <div className="everyday-actions">{[[800,70],[1600,92]].map(([pixels,q],i)=><button key={pixels} disabled={busy} onClick={()=>{setMax(pixels);setQuality(q);setOut(null)}}>{i?t('Print · clearer text','បោះពុម្ព · អក្សរច្បាស់'):t('Send homework · smaller','ផ្ញើកិច្ចការ · តូច')}</button>)}</div>
 <label>{t('Longest side (pixels)','ជ្រុងវែងបំផុត (ភីកសែល)')}<select value={max} disabled={busy} onChange={e=>{setMax(Number(e.target.value));setOut(null)}}>{[480,800,1200,1600,2000].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>
 <label>{t('Quality','គុណភាព')} · {quality}%<input type="range" min={20} max={95} value={quality} disabled={busy} onChange={e=>{setQuality(Number(e.target.value));setOut(null)}}/></label>
 <label>{t('Output type','ប្រភេទលទ្ធផល')}<select value={format} disabled={busy} onChange={e=>{setFormat(e.target.value);setOut(null)}}><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select></label>
 <button className="primary" disabled={!file||busy} onClick={()=>void compress()}>{t('Compress image','បង្រួមរូបភាព')}</button>
 {busy&&<Notice>{t('Processing locally…','កំពុងដំណើរការក្នុងឧបករណ៍…')}</Notice>}
 {error&&<Notice error>{error==='file'?t('Choose a valid image under 20 MB.','ជ្រើសរូបភាពត្រឹមត្រូវក្រោម ២០ MB។'):t('Image could not be decoded. Try JPEG or PNG.','មិនអាចអានរូបភាព។ សាក JPEG ឬ PNG។')}</Notice>}
 </Panel><Panel><h2>{t('2. Compare and download','២. ប្រៀបធៀប និងទាញយក')}</h2>
 {out&&file?<><Notice>{t('Compressed copy ready','ច្បាប់ចម្លងបង្រួមរួចរាល់')}</Notice>{result&&<img className="everyday-image" src={result} alt={t('Compressed image preview','មើលរូបភាពបង្រួម')}/>}
 <dl className="everyday-summary"><dt>{t('Original','ដើម')}</dt><dd>{sizeLabel(file.size)} · {out.originalWidth} × {out.originalHeight}</dd><dt>{t('New image','រូបភាពថ្មី')}</dt><dd>{sizeLabel(out.blob.size)} · {out.width} × {out.height}</dd><dt>{t('Size change','ការប្រែប្រួលទំហំ')}</dt><dd>{out.blob.size<=file.size?Math.min(99.9,(1-out.blob.size/file.size)*100).toFixed(1).replace(/\.0$/,'')+'% '+t('smaller','តូចជាង'):t('Larger than original; reduce quality or dimensions.','ធំជាងដើម; បន្ថយគុណភាព ឬទំហំ។')}</dd></dl>
 <button className="primary" onClick={()=>download(out.blob,'khmer-one-photo.'+(out.blob.type==='image/webp'?'webp':out.blob.type==='image/jpeg'?'jpg':'png'))}>{t('Download image','ទាញយករូបភាព')}</button>
 </>:<p>{t('Your new image will appear here.','រូបភាពថ្មីរបស់អ្នកនឹងបង្ហាញទីនេះ។')}</p>}
 <p>{t('The copy may lose metadata, transparent backgrounds, animation and fine detail. Keep important original documents and use a quality level acceptable to the receiving office. This tool never uploads your image.','ច្បាប់ចម្លងអាចបាត់ព័ត៌មានមេតា ផ្ទៃថ្លា ចលនា និងលម្អិត។ រក្សាឯកសារដើមសំខាន់ ហើយប្រើគុណភាពដែលការិយាល័យទទួលយក។ ឧបករណ៍នេះមិនផ្ទុករូបភាពឡើងម៉ាស៊ីនមេទេ។')}</p></Panel></div>;
}
