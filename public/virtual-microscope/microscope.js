import { specimens, selectSpecimen, readNotes, gradeAnswer } from './specimens.js';
const $ = id => document.getElementById(id);
const messages = {
 tools:['Tools','ឧបករណ៍'],search:['Search','ស្វែងរក'],labs:['Learning Labs','សកម្មភាពសិក្សា'],eyebrow:['MEDICAL & LIFE SCIENCES','វិទ្យាសាស្ត្រវេជ្ជសាស្ត្រ និងជីវិត'],title:['Virtual Microscope','មីក្រូទស្សន៍និម្មិត'],intro:['Look closer. Compare real tissue photographs, make observations, and test what you notice.','មើលឱ្យជិត។ ប្រៀបធៀបរូបថតជាលិកាពិត សង្កេត និងសាកល្បងអ្វីដែលអ្នកកត់សម្គាល់។'],review:['Khmer text: draft for teacher review. Educational use only—not a diagnostic tool.','អត្ថបទខ្មែរជាសេចក្ដីព្រាងសម្រាប់គ្រូពិនិត្យ។ សម្រាប់ការអប់រំ មិនមែនឧបករណ៍រោគវិនិច្ឆ័យទេ។'],slides:['Choose a specimen','ជ្រើសរើសសំណាក'],real:['REAL MICROSCOPE PHOTOGRAPH','រូបថតមីក្រូទស្សន៍ពិត'],expand:['Expand view','ពង្រីកផ្ទាំងមើល'],collapse:['Close expanded view','បិទផ្ទាំងពង្រីក'],zoomIn:['+ Zoom in','+ ពង្រីក'],zoomOut:['− Zoom out','− បង្រួម'],reset:['Reset view','កំណត់ទិដ្ឋភាពឡើងវិញ'],rotate:['Rotate 90°','បង្វិល 90°'],labels:['Study markers','សញ្ញាសិក្សា'],loadError:['The image could not load. Check your connection or download the complete offline pack first.','មិនអាចបើករូបភាពបាន។ សូមពិនិត្យអ៊ីនធឺណិត ឬទាញយកកញ្ចប់ក្រៅបណ្ដាញពេញលេញជាមុន។'],retry:['Retry','ព្យាយាមម្ដងទៀត'],plainImage:['Open the image directly','បើករូបភាពដោយផ្ទាល់'],help:['Drag to move; pinch or use the zoom buttons. When the image has keyboard focus, use arrows, +, − and 0.','អូសដើម្បីផ្លាស់ទី។ ពង្រីកដោយម្រាមដៃ ឬប៊ូតុង។ ពេលផ្ដោតលើរូបភាព ប្រើក្ដារចុចព្រួញ + − និង 0។'],scale:['View zoom is relative to fitting the photograph on screen—not optical magnification. No calibrated micrometer scale is available. Enlarging pixels cannot reveal new detail.','ការពង្រីកនេះធៀបនឹងរូបថតសមនឹងអេក្រង់ មិនមែនការពង្រីកអុបទិកទេ។ មិនមានមាត្រដ្ឋានមីក្រូម៉ែត្រដែលបានក្រិតត្រឹមត្រូវ។ ការពង្រីកភីកសែលមិនបង្ហាញព័ត៌មានលម្អិតថ្មីទេ។'],observe:['OBSERVE → EXPLAIN → CHECK','សង្កេត → ពន្យល់ → ពិនិត្យ'],lookFor:['Look for','រកមើល'],source:['Image source & license','ប្រភពរូបភាព និងអាជ្ញាបណ្ណ'],check:['Check your observation','ពិនិត្យការសង្កេតរបស់អ្នក'],checkAnswer:['Check answer','ពិនិត្យចម្លើយ'],notebook:['YOUR OBSERVATION NOTEBOOK','សៀវភៅកំណត់ត្រាការសង្កេត'],noteTitle:['What can you actually see?','តើអ្នកអាចមើលឃើញអ្វីខ្លះ?'],noteHint:['Describe shapes, colors and patterns. Keep observations separate from explanations. Notes stay on this browser; do not enter personal medical information.','ពិពណ៌នារាង ពណ៌ និងលំនាំ។ បែងចែកការសង្កេតពីការពន្យល់។ កំណត់ត្រារក្សាទុកលើកម្មវិធីរុករកនេះ។ កុំបញ្ចូលព័ត៌មានវេជ្ជសាស្ត្រផ្ទាល់ខ្លួន។'],noteLabel:['My note for this specimen','កំណត់ត្រាសម្រាប់សំណាកនេះ'],export:['Download note','ទាញយកកំណត់ត្រា'],offlineTitle:['Bring the microscope offline','ប្រើមីក្រូទស្សន៍ក្រៅបណ្ដាញ'],offlineInfo:['Save this microscope and its three images while connected. This is a separate pack from Learning Labs. Other Khmer One pages and external source websites are not included.','រក្សាទុកមីក្រូទស្សន៍ និងរូបភាព៣ពេលមានអ៊ីនធឺណិត។ កញ្ចប់នេះដាច់ពី Learning Labs។ ទំព័រផ្សេងរបស់ខ្មែរវ័ន និងគេហទំព័រប្រភពខាងក្រៅមិនរួមបញ្ចូលទេ។'],save:['Save microscope pack','រក្សាទុកកញ្ចប់មីក្រូទស្សន៍'],footer:['Three teaching photographs—not complete whole-slide scans. No patient uploads, diagnosis, accounts or cloud storage.','រូបថតសិក្សា៣ មិនមែនសំណាកស្កេនទាំងមូលទេ។ គ្មានការផ្ទុកទិន្នន័យអ្នកជំងឺ រោគវិនិច្ឆ័យ គណនី ឬការរក្សាទុកលើម៉ាស៊ីនមេទេ។']
};
const query = new URLSearchParams(location.search);
let language = query.get('lang');
try { language ||= localStorage.getItem('khmerone-locale'); } catch { /* Device preferences are optional. */ }
language = language === 'km' ? 'km' : 'en';
let current = selectSpecimen(query.get('slide'));
const storageKey = 'khmerone-microscope-notes-v1';
let notes = readNotes(null), storageAvailable = true;
try { notes = readNotes(localStorage.getItem(storageKey)); } catch { storageAvailable = false; }
let viewer, showMarkers = false, loaded = false, packBusy = false, expanded = false, packManifest;
const t = (en,km) => language === 'km' ? km : en;
const text = value => value[language];
function rememberURL(){const url=new URL(location.href);url.searchParams.set('lang',language);url.searchParams.set('slide',current.id);history.replaceState(null,'',url);}
function sourceLink(label,href){const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;}
function showZoom(){if(!loaded||!viewer)return;const value=viewer.viewport.getZoom(true)/viewer.viewport.getHomeZoom();$('zoom-readout').textContent=t(`View zoom: ${value.toFixed(1)}× relative to fit`,`ការពង្រីក៖ ${value.toFixed(1)}× ធៀបនឹងរូបសមអេក្រង់`);$('zoom-readout').dataset.zoom=String(value);}
function markers(){if(!viewer||!loaded)return;viewer.clearOverlays();if(!showMarkers)return;const image=viewer.world.getItemAt(0);for(const [i,m] of current.markers.entries()){const pin=document.createElement('span');pin.className='marker';pin.textContent=String(i+1);pin.title=text(m.label);pin.setAttribute('aria-label',text(m.label));viewer.addOverlay({element:pin,location:image.imageToViewportCoordinates(m.x*current.width,m.y*current.height),placement:globalThis.OpenSeadragon.Placement.CENTER,checkResize:false});}}
function renderLesson(){
  $('specimen-title').textContent=text(current.name);$('lesson-title').textContent=text(current.subtitle);$('description').textContent=text(current.description);
  $('observations').replaceChildren(...current.observations.map(o=>{const li=document.createElement('li');li.textContent=text(o);return li;}));
  const source=$('source-details');source.replaceChildren();const author=document.createElement('p');author.textContent=current.author;source.append(author,sourceLink(t('Original photograph','រូបថតដើម'),current.source),document.createTextNode(' · '),sourceLink('CC0 1.0',current.licenseUrl));
  const acquisition=document.createElement('p');acquisition.textContent=t(`Source-reported acquisition magnification: ${current.reportedMagnification}×. This is not the magnification on your screen. Image pixels are unmodified; optional study markers are separate overlays.`,`ប្រភពរាយការណ៍ការពង្រីកពេលថត៖ ${current.reportedMagnification}×។ នេះមិនមែនការពង្រីកលើអេក្រង់អ្នកទេ។ ភីកសែលដើមមិនបានកែប្រែ។ សញ្ញាសិក្សាជាស្រទាប់ដាច់ដោយឡែក។`);source.append(acquisition);
  const options=$('quiz-options');options.replaceChildren();const legend=document.createElement('legend');legend.textContent=text(current.question);options.append(legend);
  current.choices.forEach((choice,i)=>{const label=document.createElement('label');label.className='answer';const input=document.createElement('input');input.type='radio';input.name='observation-answer';input.value=String(i);const span=document.createElement('span');span.textContent=text(choice);label.append(input,span);options.append(label);});
  $('feedback').textContent='';delete $('feedback').dataset.correct;$('note').value=notes[current.id];$('note-status').textContent=storageAvailable?t('Private to this browser.','ឯកជនលើកម្មវិធីរុករកនេះ។'):t('Browser storage is unavailable. Download your note to keep it.','មិនអាចរក្សាទុកលើកម្មវិធីរុករកបាន។ សូមទាញយកកំណត់ត្រា។');
  $('plain-image').href='./'+current.image;$('labels').disabled=!current.markers.length;$('labels').setAttribute('aria-pressed',String(showMarkers));
  for(const b of $('slide-picker').children)b.setAttribute('aria-pressed',String(b.dataset.slide===current.id));
}
function translate(){
  document.documentElement.lang=language;document.title=t('Virtual Microscope · Khmer One','មីក្រូទស្សន៍និម្មិត · Khmer One');
  for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=messages[el.dataset.i18n][language==='km'?1:0];
  $('language').textContent=language==='km'?'English':'ភាសាខ្មែរ';$('language').setAttribute('aria-label',t('Switch to Khmer','ប្ដូរទៅភាសាអង់គ្លេស'));
  $('microscope-viewer').setAttribute('aria-label',t('Zoomable specimen image','រូបភាពសំណាកដែលអាចពង្រីកបាន'));
  $('slide-picker').replaceChildren(...specimens.map((s,i)=>{const button=document.createElement('button');button.type='button';button.className='slide-button';button.dataset.slide=s.id;const number=document.createElement('span');number.className='slide-number';number.textContent=String(i+1).padStart(2,'0');number.setAttribute('aria-hidden','true');const content=document.createElement('span');const strong=document.createElement('strong');strong.textContent=text(s.name);const small=document.createElement('small');small.textContent=text(s.subtitle);content.append(strong,small);button.append(number,content);button.addEventListener('click',()=>{if(current.id===s.id)return;current=s;showMarkers=false;renderLesson();rememberURL();openSlide();});return button;}));
  $('expand').textContent=messages[expanded?'collapse':'expand'][language==='km'?1:0];renderLesson();markers();showZoom();if(loaded)$('image-status').textContent=t('Image ready.','រូបភាពរួចរាល់។');rememberURL();
}
function failed(){loaded=false;$('microscope-viewer').dataset.ready='false';$('image-status').textContent='';$('load-error').hidden=false;}
function openSlide(){
  loaded=false;$('microscope-viewer').dataset.ready='false';$('load-error').hidden=true;$('image-status').textContent=t('Loading image · ','កំពុងបើករូបភាព · ')+text(current.name);$('zoom-readout').textContent='';
  if(!viewer){failed();return;}delete $('microscope-viewer').dataset.specimen;viewer.close();viewer.removeAllHandlers('open');viewer.viewport?.setRotation(0);
  const requested=current.id;viewer.addOnceHandler('open',()=>{if(current.id!==requested)return;
    const slide=viewer.world.getItemAt(0);
    const ready=()=>{
      if(current.id!==requested||viewer.world.getItemAt(0)!==slide||!slide.getFullyLoaded())return;
      slide.removeHandler('fully-loaded-change',ready);
      loaded=true;$('microscope-viewer').dataset.ready='true';$('microscope-viewer').dataset.specimen=current.id;$('image-status').textContent=t('Image ready.','រូបភាពរួចរាល់។');viewer.viewport.goHome(true);markers();showZoom();};
    slide.addHandler('fully-loaded-change',ready);ready();
  });
  viewer.open({type:'image',url:new URL(current.image,import.meta.url).href,buildPyramid:true});
}
function zoom(factor){if(loaded){viewer.viewport.zoomBy(factor);viewer.viewport.applyConstraints();}}
function reset(){if(loaded){viewer.viewport.setRotation(0);viewer.viewport.goHome();}}
function expand(value){expanded=value;$('viewer-panel').classList.toggle('expanded',value);document.body.classList.toggle('viewer-expanded',value);$('expand').setAttribute('aria-expanded',String(value));$('expand').textContent=messages[value?'collapse':'expand'][language==='km'?1:0];requestAnimationFrame(()=>{viewer?.forceRedraw();showZoom();});}
$('language').addEventListener('click',()=>{language=language==='km'?'en':'km';try{localStorage.setItem('khmerone-locale',language);}catch{/* Keep the session language. */}translate();});
$('zoom-in').addEventListener('click',()=>zoom(1.5));$('zoom-out').addEventListener('click',()=>zoom(1/1.5));$('reset').addEventListener('click',reset);$('rotate').addEventListener('click',()=>{if(loaded)viewer.viewport.setRotation((viewer.viewport.getRotation()+90)%360);});
$('expand').addEventListener('click',()=>expand(!expanded));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){expand(false);$('expand').focus();}});
$('labels').addEventListener('click',()=>{showMarkers=!showMarkers;$('labels').setAttribute('aria-pressed',String(showMarkers));markers();});
$('retry').addEventListener('click',()=>{if(!viewer)location.reload();else openSlide();});
$('microscope-viewer').addEventListener('keydown',e=>{if(!loaded)return;const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','=','-','0'];if(!keys.includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.key==='0'){reset();return;}if(['+','=','-'].includes(e.key)){zoom(e.key==='-'?1/1.5:1.5);return;}const step=viewer.viewport.getBounds().width*.12;const directions={ArrowUp:[0,-step],ArrowDown:[0,step],ArrowLeft:[-step,0],ArrowRight:[step,0]};viewer.viewport.panBy(new globalThis.OpenSeadragon.Point(...directions[e.key]));viewer.viewport.applyConstraints();},true);
$('check-answer').addEventListener('click',()=>{const input=$('quiz-options').querySelector('input:checked');if(!input){$('feedback').textContent=t('Choose an observation first.','សូមជ្រើសរើសចម្លើយជាមុន។');return;}const correct=gradeAnswer(current,Number(input.value));$('feedback').dataset.correct=String(correct);$('feedback').textContent=(correct?t('Correct. ','ត្រឹមត្រូវ។ '):t('Try again. ','សាកល្បងម្ដងទៀត។ '))+text(current.explanation);});
$('note').addEventListener('input',()=>{notes[current.id]=$('note').value.slice(0,1000);try{localStorage.setItem(storageKey,JSON.stringify(notes));storageAvailable=true;$('note-status').textContent=t('Saved on this browser.','បានរក្សាទុកលើកម្មវិធីរុករកនេះ។');}catch{storageAvailable=false;$('note-status').textContent=t('Not saved to browser storage. Download your note to keep it.','មិនបានរក្សាទុកលើកម្មវិធីរុករក។ សូមទាញយកកំណត់ត្រាដើម្បីរក្សាវា។');}});
$('export-note').addEventListener('click',()=>{const body=['Khmer One · '+text(current.name),notes[current.id],current.author,current.source,current.licenseUrl,t('Educational observation only.','ការសង្កេតសម្រាប់អប់រំតែប៉ុណ្ណោះ។')].join('\n\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+body],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`khmerone-microscope-${current.id}-${language}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
async function activeWorker(){
 if(!isSecureContext||!('serviceWorker' in navigator))throw new Error('unsupported');
 const registration=await navigator.serviceWorker.register(new URL('sw.js',import.meta.url),{scope:'./'});if(registration.active)return registration.active;
 const worker=registration.installing||registration.waiting;if(!worker)throw new Error('unavailable');
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{worker.removeEventListener('statechange',changed);reject(new Error('timeout'));},20000);function changed(){if(worker.state==='activated'||worker.state==='redundant'){clearTimeout(timeout);worker.removeEventListener('statechange',changed);if(worker.state==='activated')resolve();else reject(new Error('redundant'));}}worker.addEventListener('statechange',changed);changed();});return worker;
}
async function savePack(){
 if(packBusy)return;packBusy=true;$('save-pack').disabled=true;$('pack-status').textContent=t('Saving microscope…','កំពុងរក្សាទុកមីក្រូទស្សន៍…');
 try{const worker=await activeWorker();await new Promise((resolve,reject)=>{const channel=new MessageChannel();let timeout;const tick=()=>{clearTimeout(timeout);timeout=setTimeout(()=>{channel.port1.close();reject(new Error('timeout'));},90000);};tick();channel.port1.onmessage=({data})=>{if(data.progress){tick();$('pack-status').textContent=t(`Saving ${data.progress} / ${data.total} files…`,`កំពុងរក្សាទុក ${data.progress} / ${data.total} ឯកសារ…`);}if(typeof data.ok==='boolean'){clearTimeout(timeout);channel.port1.close();if(data.ok)resolve();else reject(new Error(data.error||'download'));}};worker.postMessage({type:'DOWNLOAD_MICROSCOPE'},[channel.port2]);});$('pack-status').textContent=t('Saved. You can now reopen this microscope and all three specimens offline. Browser storage may be cleared or evicted.','បានរក្សាទុក។ អ្នកអាចបើកមីក្រូទស្សន៍ និងសំណាកទាំង៣ក្រៅបណ្ដាញ។ កម្មវិធីរុករកអាចសម្អាត ឬលុបឃ្លាំងផ្ទុកបាន។');$('pack-status').dataset.saved='true';}
 catch{$('pack-status').textContent=t('The pack was not saved completely. Check your connection, browser storage and HTTPS access, then retry.','កញ្ចប់មិនបានរក្សាទុកពេញលេញ។ សូមពិនិត្យអ៊ីនធឺណិត ឃ្លាំងផ្ទុក និង HTTPS រួចព្យាយាមម្ដងទៀត។');delete $('pack-status').dataset.saved;}
 finally{packBusy=false;$('save-pack').disabled=false;}
}
$('save-pack').addEventListener('click',savePack);
translate();
function startViewer(){
 if(!globalThis.OpenSeadragon){failed();return;}
 viewer=globalThis.OpenSeadragon({id:'microscope-viewer',showNavigationControl:false,showNavigator:true,navigatorPosition:'BOTTOM_RIGHT',navigatorWidth:100,navigatorHeight:70,drawer:'canvas',animationTime:matchMedia('(prefers-reduced-motion: reduce)').matches?0:.25,blendTime:0,maxZoomPixelRatio:2,visibilityRatio:.8,constrainDuringPan:true,gestureSettingsMouse:{clickToZoom:false,dblClickToZoom:true,scrollToZoom:false},gestureSettingsTouch:{pinchToZoom:true,flickEnabled:false}});
 viewer.addHandler('open-failed',failed);viewer.addHandler('tile-load-failed',failed);viewer.addHandler('animation',showZoom);viewer.addHandler('resize',showZoom);viewer.addHandler('rotate',showZoom);openSlide();
}
if(document.readyState==='complete')startViewer();else window.addEventListener('load',startViewer,{once:true});
activeWorker().catch(()=>{});
(async()=>{try{const response=await fetch(new URL('offline-assets.json',import.meta.url),{cache:'no-cache'});if(!response.ok)return;packManifest=await response.json();$('pack-size').textContent=`${(packManifest.totalBytes/1000000).toFixed(1)} MB · 3 ${t('specimens','សំណាក')}`;}catch{/* Size is advisory; download reports its own errors. */}})();
