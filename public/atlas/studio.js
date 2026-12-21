const $=q=>document.querySelector(q);
const {index,lesson,credits}=JSON.parse($('#content').textContent);
const id=lesson?.id,items=lesson?.items;
function pref(key){try{return localStorage.getItem('khmerone-'+key)}catch{return null}}
const lang=location.hash==="#km"?"km":location.hash==="#en"?"en":pref('locale')==='km'?'km':'en';
const tr=(en,km)=>lang==='en'?en:km;
const low=pref('low-data')==='true';
const root=document.documentElement;
root.lang=lang;
if(lesson)root.style.setProperty('--a',lesson.color);
if(pref('contrast')==='true')document.body.classList.add('contrast');
if(['large','xl'].includes(pref('size')))root.style.fontSize=pref('size')==='xl'?'21px':'18px';
const studio=tr('3D studio','ស្ទូឌីយោ 3D');
const page=slug=>'/atlas/'+slug+'/';
const poster=(slug,i)=>'/atlas/views/'+slug+i+'.webp';
const title=entry=>entry.title[lang];
document.title=(lesson?title(lesson):studio)+' · Khmer One';
$('header').innerHTML='<a href="/">Khmer One</a>'+(lesson?'<a href="/atlas/">'+studio+'</a><a href="/guide?tool=atlas-'+encodeURIComponent(id)+'">'+tr('How to use','របៀបប្រើ')+'</a>':'<a href="/guide">'+tr('How to use','របៀបប្រើ')+'</a>')+'<button id="language">'+tr('ខ្មែរ','English')+'</button>';
$('#language').onclick=()=>{
  try{localStorage.setItem('khmerone-locale',tr('km','en'));location.reload()}
  catch{location.hash=tr('km','en');location.reload()}
};
$('footer').innerHTML='<a href="/?view=tools">← '+tr('All apps','កម្មវិធីទាំងអស់')+'</a> · '+tr('Khmer translations are drafts.','ការបកប្រែខ្មែរជាសេចក្ដីព្រាង។');
const card=d=>'<a class="card" style="--a:'+d.color+'" href="'+page(d.id)+'">'+(low?'':'<img loading="lazy" alt="" src="'+poster(d.id,0)+'">')+'<div><h2>'+title(d)+' <span>↗</span></h2><p>'+d.summary[lang]+'</p></div></a>';
const intro=(heading,text)=>'<p class="eyebrow">Khmer One &nbsp; / &nbsp; '+studio+'</p><h1>'+heading+'</h1><p>'+text+'</p>';
if(!lesson){
  $('main').innerHTML=intro(tr('Explore in three dimensions','ស្វែងយល់តាមរូបភាពបីវិមាត្រ'),tr('Choose a lab. Read, experiment and take a short quiz. The 3D model loads only when you ask.','ជ្រើសមេរៀន អាន ពិសោធន៍ និងឆ្លើយសំណួរ។ រូប 3D ផ្ទុកតែពេលអ្នកស្នើ។'))+'<section class="grid">'+index.map(card).join('')+'</section>';
}else start();

function start(){
  let item=0,scene,turn=0,active=false,spoken=0,challenge=-1;
  const defaults={computer:[34],geometry:[3],solar:[3,4],flight:[12],village:[4,3],tomorrow:[4,3,10]};
  let values=[...(defaults[id]||[])];
  const name=i=>items[i][tr(0,1)],fact=i=>items[i][tr(2,3)];
  const btn=(action,label,symbol)=>'<button data-action="'+action+'" aria-label="'+label+'" title="'+label+'">'+symbol+'</button>';
  const next=index[(index.findIndex(d=>d.id===id)+1)%index.length];
  const bytes=credits.reduce((sum,row)=>sum+row[6],0);
  const files=credits.map(c=>'/atlas/models/'+c[0]+'.glb');
  const size=Math.ceil(bytes/1000+800);
  const notice=id==='body'?tr('Simplified anatomy for learning only. Not a diagnostic model.','គំរូកាយវិភាគសាមញ្ញសម្រាប់រៀនប៉ុណ្ណោះ មិនប្រើធ្វើរោគវិនិច្ឆ័យទេ។'):tr('Models are shown at different scales.','គំរូត្រូវបានបង្ហាញតាមមាត្រដ្ឋានផ្សេងៗ។');
  $('main').innerHTML=intro(title(lesson),lesson.summary[lang])+`
  <div class="work"><div>
    <div class="viewer">
      <div class="scene">
        <img id="poster" alt=""><div id="host" hidden tabindex="0"></div>
        <span id="label"></span><button class="primary" id="launch"></button>
      </div>
      <div class="bar" id="tools" hidden>
        ${btn('left',tr('Rotate left','បង្វិលឆ្វេង'),'↶')}${btn('right',tr('Rotate right','បង្វិលស្ដាំ'),'↷')}
        ${btn('out',tr('Zoom out','បង្រួម'),'−')}${btn('in',tr('Zoom in','ពង្រីក'),'+')}
        ${btn('reset',tr('Reset view','កំណត់ទិដ្ឋភាពឡើងវិញ'),'⌂')}${btn('full',tr('Toggle full screen','ប្ដូរពេញអេក្រង់'),'⛶')}
      </div>
    </div>
    <div role="status" id="notice"></div>
    <nav class="row tabs" aria-label="${tr('Explore','ស្វែងយល់')}">${items.map((_,i)=>'<button data-item="'+i+'">'+name(i)+'</button>').join('')}</nav>
    <small>${notice} ${tr('Drag to rotate. Pinch or use + and − to zoom.','អូសដើម្បីបង្វិល។ ប្រើម្រាមដៃពីរ ឬ + និង − ដើម្បីពង្រីកនិងបង្រួម។')}</small>
    <label><input type="checkbox" id="lite" ${low?'checked':''}> ${tr('Light mode for slower phones · lower resolution','របៀបស្រាលសម្រាប់ទូរសព្ទយឺត · បន្ថយកម្រិតភាពច្បាស់')}</label>
    <small>${tr('Text and quizzes work without 3D. Light mode reduces drawing cost, not the file size.','អាន និងឆ្លើយសំណួរដោយមិនចាំបាច់ប្រើ 3D។ របៀបស្រាលបន្ថយការងារគូរ មិនបន្ថយទំហំឯកសារទេ។')}</small>
  </div><div>
    <aside><p class="eyebrow" id="count"></p><h2 id="part"></h2><p id="fact"></p>
      <div class="row"><button id="listen"></button><button id="next">${tr('Next','បន្ទាប់')} →</button></div>
      <small id="voice" role="status"></small>
    </aside>
    <aside><h2>${tr('Try it','សាកល្បង')}</h2><div id="activity"></div><div class="result" aria-live="polite"></div>
    <button id="restart">${tr('Start over','ចាប់ផ្ដើមឡើងវិញ')}</button></aside>
  </div></div>
  <article id="quiz" tabindex="-1"></article>
  <details><summary>${tr('Save this lab offline','រក្សាទុកមេរៀននេះក្រៅបណ្ដាញ')} · ≈ ${size} KB</summary>
  <p>${tr('Includes all models and questions for this page. Reopen this same link on this browser. Other pages and installed voices are separate. Clearing site data removes the copy.','រួមមានគំរូ និងសំណួរនៃទំព័រនេះ។ បើកតំណដដែលក្នុងកម្មវិធីរុករកនេះ។ ទំព័រផ្សេង និងសំឡេងដាច់ដោយឡែក។ ការសម្អាតទិន្នន័យនឹងលុបច្បាប់ចម្លង។')}</p>
  <div class="row"><button id="save">${tr('Save offline','រក្សាទុកក្រៅបណ្ដាញ')}</button><button id="remove">${tr('Remove copy','លុបច្បាប់ចម្លង')}</button></div>
  <p role="status" id="status"></p></details>
  <details><summary>${tr('Model sources and credits','ប្រភពគំរូ និងការផ្ដល់កិត្តិយស')}</summary>
  <p>${tr('Teaching diagrams and simulations by Khmer One. External models repacked by CodePawl. No endorsement implied.','គំនូសបង្ហាញ និងការក្លែងធ្វើដោយ Khmer One។ គំរូខាងក្រៅរៀបចំដោយ CodePawl។ គ្មានការបញ្ជាក់គាំទ្រពីស្ថាប័នទាំងនេះទេ។')}</p>
  ${credits.map(c=>'<p><a href="'+c[4].replace('/resolve/','/blob/')+'">'+c[1]+'</a> · '+c[2]+' · '+c[3]+' '+(c[5]?'<a href="'+c[5]+'">↗</a>':'')+'</p>').join('')}
  ${id==='space'?'<a href="https://www.nasa.gov/nasa-brand-center/images-and-media/">NASA 3D Resources · NASA media guidelines</a>':''}
  <p><a href="/atlas/three.txt">Three.js</a> · <a href="/atlas/meshopt.txt">meshoptimizer</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p></details>
  <a class="btn" href="${page(next.id)}">${title(next)} →</a>`;
  const message=text=>$('#notice').textContent=text;
  const listenLabel=()=>$('#listen').textContent='▷ '+tr('Listen','ស្ដាប់');
  function stop(){
    spoken=0;window.speechSynthesis?.cancel();listenLabel();$('#voice').textContent='';
  }
  $('#listen').onclick=()=>{
    if(spoken)return stop();
    const synth=window.speechSynthesis;
    const available=synth?.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(lang));
    const fail=()=>{spoken=0;listenLabel();$('#voice').textContent=tr('No compatible device voice available. Read the text above or install a local voice.','គ្មានសំឡេងសមស្របលើឧបករណ៍។ អានអត្ថបទខាងលើ ឬដំឡើងសំឡេង។')};
    if(!available?.length)return fail();
    const say=new SpeechSynthesisUtterance(name(item)+'. '+fact(item));
    say.voice=available[0];say.lang=say.voice.lang;say.rate=.87;
    spoken=say;say.onend=()=>{if(spoken===say){spoken=0;listenLabel()}};
    say.onerror=()=>{if(spoken===say)fail()};
    $('#listen').textContent=tr('Stop','បញ្ឈប់');synth.speak(say)
  };
  window.speechSynthesis?.getVoices();window.addEventListener('pagehide',stop);
  async function load(keep=false){
    if(!active)return;
    const token=++turn;
    try{
      if(!keep)message(tr('Loading 3D…','កំពុងផ្ទុក 3D…'));
      const renderer=await import('./renderer.js');
      if(token!==turn)return;
      $('#host').hidden=false;
      scene??=renderer.viewer($('#host'),$('#lite').checked);
      await scene.show(id,item,values,items[item][6],keep);
      if(token!==turn)return;
      $('#tools').hidden=false;$('#poster').hidden=true;$('#launch').hidden=true;
      message('');
    }catch{
      if(token!==turn)return;
      active=false;$('#host').hidden=true;$('#tools').hidden=true;$('#launch').hidden=false;$('#poster').hidden=low;
      message(tr('3D unavailable. You can retry, or use the text and quiz.','មិនអាចបើក 3D។ សាកម្ដងទៀត ឬប្រើអត្ថបទ និងសំណួរ។'));
    }
  }
  $('#launch').onclick=()=>{active=true;load()};
  $('#lite').onchange=()=>scene?.quality($('#lite').checked);
  async function full(){
    const view=$('.viewer');
    if(document.fullscreenElement)return document.exitFullscreen();
    if(view.classList.contains('expand'))return view.classList.remove('expand');
    try{await view.requestFullscreen()}catch{view.classList.add('expand')}
  }
  $('#tools').onclick=e=>{
    const action=e.target.dataset.action;
    if(action==='full')full();else if(action)scene?.control(action);
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')$('.viewer').classList.remove('expand');
    if(e.target!==$('#host'))return;
    const action={ArrowLeft:'left',ArrowRight:'right','+':'in','-':'out',Home:'reset'}[e.key];
    if(action){e.preventDefault();scene?.control(action)}
  });
  function choose(n){
    stop();item=n;
    const previous=challenge;
    challenge=-1;
    document.querySelectorAll('[data-item]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
    $('#count').textContent=tr('Explore','ស្វែងយល់')+' · '+(item+1)+' / '+items.length;
    $('#part').textContent=name(n)+(id==='words'?' · '+items[n][tr(1,0)]:'');
    $('#label').textContent=name(n);
    $('#fact').textContent=fact(n);
    $('#host').setAttribute('aria-label',name(n));
    $('#poster').hidden=low||active;
    $('#poster').alt=low?'':name(n);
    if(!low)$('#poster').src=poster(id,n);
    const kb=Math.ceil((credits.find(c=>c[0]===items[n][6])?.[6]||0)/1000);
    $('#launch').textContent=tr('Open 3D','បើក 3D')+' · ≈ '+(650+kb)+' KB';
    activity();load();
    if(previous!==-1){
      $('.result').textContent=n===previous?tr('You found it! ','ត្រឹមត្រូវ! ')+name(n):tr('Try again. ','សាកម្ដងទៀត។ ')+items[previous][tr(4,5)];
      if(n!==previous)challenge=previous;
    }
  }
  $('.tabs').onclick=e=>{if(e.target.dataset.item!==undefined)choose(+e.target.dataset.item)};
  $('#next').onclick=()=>choose((item+1)%items.length);
  $('#restart').onclick=()=>{challenge=-1;values=[...(defaults[id]||[])];choose(0)};
  function activity(){
    const controls={
      computer:[[tr('Separate parts','បំបែកផ្នែក'),0,100]],
      geometry:[[item?tr('Radius (cm)','កាំ (cm)'):tr('Edge (cm)','ជ្រុង (cm)'),1,5]],
      flight:[[tr('Airspeed (m/s)','ល្បឿនខ្យល់ (m/s)'),4,24]],
      village:[[name(0),1,9],[name(1),0,12-values[0]]],
      solar:[[name(0),1,6],[tr('Peak sun hours','ម៉ោងពន្លឺពេញកម្លាំង'),1,7]],
      tomorrow:[[name(0),0,4],[name(1),0,3],[tr('Available units','ឯកតាមានស្រាប់'),7,10]]
    }[id];
    const tasks={
      body:tr('Trace a path from the lungs to the heart and then the brain. Select each organ to highlight it.','តាមដានពីសួតទៅបេះដូង រួចទៅខួរក្បាល។ ជ្រើសសរីរាង្គនីមួយៗ។'),
      museum:tr('Compare two specimens. Which details can you observe and which would you need to infer?','ប្រៀបធៀបសំណាកពីរ។ តើអ្វីអាចមើលឃើញ និងអ្វីត្រូវសន្និដ្ឋាន?'),
      space:tr('Find a power source, a place for people or a landing structure. Which mission does it fit?','រកប្រភពថាមពល កន្លែងសម្រាប់មនុស្ស ឬជើងចុះចត។ តើវាសមនឹងបេសកកម្មណា?'),
      words:tr('Say the English word, then make a new sentence about the object.','និយាយពាក្យអង់គ្លេស រួចបង្កើតប្រយោគថ្មីអំពីវត្ថុនេះ។')
    };
    $('#activity').innerHTML=controls?controls.map(([text,min,max],i)=>'<label>'+text+' · <output>'+values[i]+'</output><input type="range" min="'+min+'" max="'+max+'" value="'+values[i]+'"></label>').join(''):'<p>'+tasks[id]+'</p><button id="reveal">'+tr('Find an object','ស្វែងរកវត្ថុ')+'</button>';
    if(!controls){
      $('.result').textContent=tr('Get a clue, then select the matching label.','អានតម្រុយ រួចជ្រើសឈ្មោះត្រូវគ្នា។');
      $('#reveal').onclick=()=>{
        challenge=(item+1+Math.floor(Math.random()*(items.length-1)))%items.length;
        $('.result').textContent=items[challenge][tr(4,5)];
      };
      return
    }
    const sliders=$('#activity').querySelectorAll('input');
    function update(){
      if(id==='village'){
        sliders[1].max=12-values[0];values[1]=Math.min(values[1],12-values[0]);
      }
      sliders.forEach((s,i)=>{s.value=values[i];s.previousElementSibling.value=values[i]});
      const [a,b,c]=values,r=a,pi=Math.PI;
      let result='';
      if(id==='geometry'){
        const area=[6*a*a,4*pi*r*r,2*pi*r*(r+4)][item],volume=[a**3,4*pi*r**3/3,4*pi*r*r][item];
        result=tr('Surface area','ផ្ទៃក្រឡាសរុប')+' '+area.toFixed(2)+' cm² · '+tr('Volume','មាឌ')+' '+volume.toFixed(2)+' cm³';
      }
      if(id==='computer')result=tr('Separation','កម្រិតបំបែក')+' '+a+'% · '+tr('Choose a part to mark it in gold.','ជ្រើសផ្នែកដើម្បីបង្ហាញពណ៌មាស។');
      if(id==='flight')result=tr('Lift relative to 10 m/s','កម្លាំងលើកធៀបនឹង 10 m/s')+' · '+(a*a/100).toFixed(2)+'× · '+tr('Same wing and angle. Try 20 m/s.','ស្លាប និងមុំដដែល។ សាក 20 m/s។');
      if(id==='village')result=name(2)+' '+(12-a-b)+' · '+tr('Food for','អាហារសម្រាប់')+' '+2*b+' '+name(0)+' · '+(12-a-b>=3&&2*b>=a&&a>=4?tr('Goal met','សម្រេចគោលដៅ'):tr('Provide food for all homes, at least 4 homes and 3 tree plots.','ផ្ដល់អាហារគ្រប់ផ្ទះ មានផ្ទះយ៉ាងតិច 4 និងដីដើមឈើ 3 ឡូត៍។'));
      if(id==='solar')result=(a*b*.24).toFixed(2)+' kWh '+tr('per day. Classroom target 3 kWh.','ក្នុងមួយថ្ងៃ។ គោលដៅថ្នាក់រៀន 3 kWh។')+' '+(a*b*.24>=3?'✓':tr('Below target','ក្រោមគោលដៅ'));
      if(id==='solar'&&item===1) result+=' '+tr('Bars show whole kWh produced, capped at five. They do not predict battery charge.','របារបង្ហាញថាមពលផលិតជាចំនួនគត់ kWh រហូតដល់ប្រាំ។ មិនមែនកម្រិតថ្មទេ។');
      if(id==='tomorrow'){
        const units=Math.min(3,c-a-b);
        result=name(2)+' · '+units+'/3 · '+(a===4&&b===3&&units===3?tr('All services powered','សេវាទាំងអស់ទទួលបានថាមពល'):tr('Needs: school 4, pump 3, robot 3. Which service should wait?','តម្រូវការ សាលា 4 ម៉ាស៊ីនបូម 3 រ៉ូបូត 3។ តើសេវាណាគួររង់ចាំ?'))
      }
      $('.result').textContent=result;
    }
    sliders.forEach((s,i)=>s.oninput=()=>{values[i]=+s.value;update();if(!items[item][6])load(true)});
    update()
  }
  choose(0);
  let question=0,score=0;
  function quiz(){
    const el=$('#quiz');
    el.innerHTML='<h2>'+tr('Quick quiz','សំណួរខ្លី')+' · '+(question+1)+' / '+items.length+'</h2><p>'+items[question][tr(4,5)]+'</p><div class="row"></div><div id="answer" role="status"></div>';
    const choices=[question,(question+1)%items.length,(question+2)%items.length];
    for(let i=2;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];
    }
    for(const i of choices){
      const button=document.createElement('button');button.textContent=id==='words'?items[i][0]:name(i);
      button.onclick=()=>{
        const correct=i===question;
        if(correct)score++;
        el.querySelectorAll('button').forEach(b=>b.disabled=true);
        $('#answer').textContent=(correct?tr('Correct! ','ត្រឹមត្រូវ! '):tr('Answer: ','ចម្លើយ៖ '))+name(question)+' · '+fact(question);
        const more=document.createElement('button');
        more.textContent=question+1===items.length?score+' / '+items.length+' · '+tr('Try again','សាកម្ដងទៀត'):tr('Next question','សំណួរបន្ទាប់');
        more.onclick=()=>{question=(question+1)%items.length;if(!question)score=0;quiz();el.focus()};
        $('#answer').append(document.createElement('br'),more);more.focus({preventScroll:true})
      };
      $('#quiz .row').append(button)
    }
  }
  quiz();
  if(location.hash==='#quiz')requestAnimationFrame(()=>$('#quiz').focus());
  const key='ko-atlas-v1-'+id;
  const status=text=>$('#status').textContent=text;
  const saved=()=>status(tr('Saved on this device. Test this link in airplane mode.','បានរក្សាទុកលើឧបករណ៍នេះ។ សាកតំណនេះក្នុងរបៀបយន្តហោះ។'));
  if('caches' in window)caches.has(key).then(async exists=>{if(exists&&await (await caches.open(key)).match(page(id)))saved()}).catch(()=>{});
  $('#save').onclick=async()=>{
    $('#save').disabled=$('#remove').disabled=true;
    status(tr('Downloading…','កំពុងទាញយក…'));
    try{
      const worker=await navigator.serviceWorker.register('/atlas/sw.js',{scope:'/atlas/'});
      if(!worker.active||worker.active.state!=='activated'){
        const pending=worker.installing||worker.waiting||worker.active;
        await new Promise((resolve,reject)=>{
          const check=()=>{if(pending.state==='activated')resolve();if(pending.state==='redundant')reject()};
          pending.addEventListener('statechange',check);check();setTimeout(reject,16000)
        })
      }
      const paths=[page(id),'/atlas/studio.js','/atlas/studio.css','/atlas/renderer.js','/atlas/three.txt','/atlas/meshopt.txt',...files,...items.map((_,i)=>poster(id,i))];
      // Cache.addAll commits the whole set atomically, preserving an older pack on failure.
      const cache=await caches.open(key);
      await cache.addAll(paths.map(path=>new Request(path,{cache:'reload',credentials:'omit'})));
      saved()
    }catch{
      status(tr('Could not save. Check storage and connection, then retry.','មិនអាចរក្សាទុក។ ពិនិត្យទំហំផ្ទុក និងអ៊ីនធឺណិត រួចសាកម្ដងទៀត។'))
    }finally{$('#save').disabled=$('#remove').disabled=false}
  };
  $('#remove').onclick=async()=>{
    try{await caches.delete(key);status(tr('Offline copy removed.','បានលុបច្បាប់ចម្លងក្រៅបណ្ដាញ។'))}
    catch{status(tr('Storage unavailable.','មិនអាចប្រើទំហំផ្ទុក។'))}
  };
}
