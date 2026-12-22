// Keep one instance of each control, including the map and the location watcher.
export const mobileText={
 en:{nearby:'Nearby',areas:'Areas',savedTab:'Saved',routeTab:'Route',closePanel:'Close panel',backHome:'Khmer One',tips:'Help',tabs:'Map tools',onMap:'Tap the map or search for a destination.',closeSearch:'Close search',mode:'Travel mode',mapView:'Map of Cambodia',searchHint:'Online searches go to Photon. Avoid private details.'},
 km:{nearby:'នៅជិត',areas:'តំបន់',savedTab:'រក្សាទុក',routeTab:'ផ្លូវ',closePanel:'បិទផ្ទាំង',backHome:'ខ្មែរ វ័ន',tips:'ជំនួយ',tabs:'ឧបករណ៍ផែនទី',onMap:'ចុចលើផែនទី ឬស្វែងរកគោលដៅ។',closeSearch:'បិទការស្វែងរក',mode:'របៀបធ្វើដំណើរ',mapView:'ផែនទីកម្ពុជា',searchHint:'ការស្វែងរកផ្ញើទៅ Photon។ កុំបញ្ចូលព័ត៌មានឯកជន។'}
};
const icons={
 back:'M15 5l-7 7 7 7', help:'M9 9a3 3 0 1 1 5 2.2c-1.2 1-2 1.1-2 2.8M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 nearby:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 areas:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',
 savedTab:'M6 3h12v18l-6-4-6 4z',
 routeTab:'M6 6h10a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h10M15 15l3 3-3 3M6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 close:'M6 6l12 12M18 6L6 18', locate:'M12 2v3m0 14v3M2 12h3m14 0h3M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 reset:'M3 10l9-7 9 7M5 9v12h14V9M10 21v-7h4v7',theme:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'
};
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const $=id=>document.getElementById(id);
const get=q=>document.querySelector(q);
export function mobileMap({strings,read,resize,resetSearch,cancelPick}){
 for(const lang of Object.keys(mobileText))Object.assign(strings[lang],mobileText[lang]);
 const query=matchMedia('(max-width:850px), (max-height:540px) and (max-width:1024px) and (pointer:coarse)');
 const workspace=get('.workspace'),wrap=get('.map-wrap'),search=get('.search-area');
 const panes={nearby:$('categories').closest('.sidebar-section'),areas:$('city-select').closest('.sidebar-section'),savedTab:get('.saved-section'),routeTab:$('selection'),tips:$('help')};
 const dock=['nearby','areas','savedTab','routeTab'];
 const root=document.createElement('div');
 root.className='phone-ui';root.innerHTML=`
  <div class="phone-head">
    <a href="/" class="home-map">${icon('back')}<span data-t="backHome"></span></a>
    <h1 data-t="title"></h1>
    <div class="head-actions"><button id="phone-help" data-panel="tips" aria-controls="phone-sheet">${icon('help')}</button></div>
  </div>
  <div class="search-flyout" id="search-flyout" hidden><div class="flyout-head"><span data-t="searchHint"></span><button id="close-search">${icon('close')}</button></div></div>
  <div class="land-hint"><span data-t="onMap"></span></div>
  <div id="phone-note" role="status" hidden></div>
  <div id="phone-sheet" hidden><button id="close-sheet">${icon('close')}</button><div id="sheet-body"></div></div>
  <nav class="phone-dock">${dock.map(k=>'<button data-panel="'+k+'" aria-controls="phone-sheet">'+icon(k)+'<span data-t="'+k+'"></span></button>').join('')}</nav>
  <div class="phone-map-tools"></div>
  <button id="cancel-pick" data-t="cancel" hidden></button>
  <div class="phone-live"></div>`;
 const parked=[],sheet=root.querySelector('#phone-sheet'),scroll=root.querySelector('#sheet-body');
 const flyout=root.querySelector('#search-flyout'),tools=root.querySelector('.phone-map-tools');
 const live=root.querySelector('.phone-live'),head=root.querySelector('.head-actions');
 const note=root.querySelector('#phone-note');
 let panel='',mounted=false,noteTimer,frame;
 const labels=()=>strings[document.documentElement.lang]||strings.en;
 const refit=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>resize())};
 function move(el,to,before=null){
  const marker=document.createComment('desktop');
  el.before(marker);parked.push([el,marker]);to.insertBefore(el,before);
 }
 function hideSearch(){
  if(!mounted)return;
  flyout.hidden=true;
  if(document.activeElement===$('search'))$('search').blur();
 }
 function showSearch(){
  if(!mounted)return;
  if(read().picking)cancelPick();
  open('');flyout.hidden=false;
 }
 function open(key){
  if(!mounted)return;
  if(key)hideSearch();
  note.hidden=true;
  panel=key;sheet.hidden=!panel;workspace.dataset.panel=key;
  for(const [k,pane] of Object.entries(panes))pane.hidden=k!==key;
  get('.map-caption').hidden=key!=='tips';get('footer').hidden=key!=='tips';
  root.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.panel===key)));
  scroll.scrollTop=0;refit();
 }
 function close(){
  const btn=root.querySelector('[data-panel="'+panel+'"]');
  open('');btn?.focus({preventScroll:true});
 }
 function sync(){
  if(!mounted)return;
  const state=read(),t=labels();
  for(const [id,key] of [['phone-help','tips'],['close-sheet','closePanel'],['close-search','closeSearch'],['locate','locate'],['reset','reset'],['theme',state.dark?'light':'night']]){
    $(id).setAttribute('aria-label',t[key]);$(id).title=t[key];
  }
  root.querySelector('.phone-dock').setAttribute('aria-label',t.tabs);
  $('map').setAttribute('aria-label',t.mapView);
  get('.maplibregl-canvas')?.setAttribute('aria-label',t.mapView);
  get('.modes').setAttribute('aria-label',t.mode);
  root.querySelectorAll('.phone-head > [data-t],.home-map [data-t],.land-hint [data-t],.phone-dock [data-t]').forEach(el=>{el.textContent=t[el.dataset.t]});
  flyout.querySelector('[data-t]').textContent=t.searchHint;
  $('cancel-pick').textContent=t.cancel;
  $('search').setAttribute('aria-label',t.searchLabel);
  workspace.classList.toggle('navigating',state.gps);
  workspace.classList.toggle('has-route',!!state.trip);
  workspace.classList.toggle('has-place',!!state.target);
  workspace.classList.toggle('picking',state.picking);
  $('cancel-pick').hidden=!state.picking;
  if(state.gps||state.picking){hideSearch();note.hidden=true}
  if(state.picking&&panel)open('');

  root.querySelector('[data-panel=nearby]').classList.toggle('filtered',!!state.active);
  refit();
 }
 function message(s){
  if(!mounted||!s)return;
  clearTimeout(noteTimer);note.textContent=s;note.hidden=false;
  noteTimer=setTimeout(()=>{note.hidden=true},4200);
 }
 function layout(){
  if(mounted===query.matches)return;
  mounted=query.matches;
  if(mounted){
   workspace.prepend(root);
   move($('theme'),head,head.firstChild);
   move($('locate'),tools);move($('reset'),tools);
   move($('recenter'),live);move($('reroute'),live);
   for(const k of ['locate','reset','theme'])$(k).insertAdjacentHTML('afterbegin',icon(k));
   for(const k of ['search-status','search-results','world-search'])move($(k),flyout);
   for(const p of Object.values(panes))move(p,scroll);
   move(get('.map-caption'),scroll);move(get('footer'),scroll);
   move(get('.topbar nav'),panes.tips);
   wrap.append(tools,$('cancel-pick'));search.append(flyout);
   const glass=document.createElement('span');glass.className='phone-glass';glass.innerHTML=icon('search');
   get('#search-form button').before(glass);
   document.body.classList.add('compact-map');
   window.scrollTo(0,0);sync();open(read().target&&!read().gps&&!read().picking?'routeTab':'');
  }else{
   for(const el of [...Object.values(panes),get('.map-caption'),get('footer')])el.hidden=false;
   for(const id of ['locate','reset','theme']){$(id).querySelector('svg')?.remove();$(id).removeAttribute('aria-label');$(id).removeAttribute('title')}
   get('.phone-glass')?.remove();root.append(tools,$('cancel-pick'),flyout);
   $('search').removeAttribute('aria-label');
   workspace.classList.remove('has-route','navigating','has-place','picking');
   for(const [el,marker] of parked.splice(0))marker.replaceWith(el);
   document.body.classList.remove('compact-map');delete workspace.dataset.panel;
   root.remove();flyout.hidden=true;panel='';refit();
  }
 }
 root.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{
  if(read().picking)cancelPick();
  if(panel===b.dataset.panel)close();
  else {open(b.dataset.panel);$('close-sheet').focus({preventScroll:true})}
 });
 root.querySelector('#close-sheet').onclick=close;
 root.querySelector('#close-search').onclick=()=>{resetSearch();hideSearch()};
 root.querySelector('#cancel-pick').onclick=()=>{cancelPick();open('routeTab')};
 $('search').addEventListener('focus',showSearch);
 $('search').addEventListener('input',showSearch);
 $('search-form').addEventListener('submit',()=>{if(mounted){showSearch();$('search').blur()}},true);
 document.addEventListener('keydown',e=>{
  if(!mounted||e.key!=='Escape')return;
  if(!flyout.hidden){hideSearch();resetSearch()}
  else if(read().picking){cancelPick();open('routeTab')}
  else if(panel)close();
 });
 document.addEventListener('pointerdown',e=>{if(mounted&&!flyout.hidden&&!search.contains(e.target)&&!e.target.closest('.maplibregl-canvas'))hideSearch()});
 function height(){
  if(!mounted)return;
  const v=window.visualViewport;
  if(v&&v.scale===1)workspace.style.setProperty('--phone-height',Math.round(v.height)+'px');
  refit();
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(refit):null;
 observer?.observe(wrap);
 window.visualViewport?.addEventListener('resize',height);
 window.addEventListener('resize',height);
 query.addEventListener('change',()=>{layout();height()});
 layout();height();
 return {sync,hideSearch,message,get active(){return mounted},
  result(){open('routeTab')},
  focusMap(){if(!mounted)return;hideSearch();open('')},
  routeError(){if(mounted){open('routeTab');$('route-status').scrollIntoView({block:'nearest'})}}
 };
}
