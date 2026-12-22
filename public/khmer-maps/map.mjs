import {mobileMap} from './mobile.mjs';
import {placeURL,placeResults,cleanQuery,routeURL,readRoute,progress,instruction} from './navigation.mjs';
import {tripText} from './trip-text.mjs';
import {cities,categories,validCoord,searchCities,kmBetween,parseShared,readSaved,samePlace,links,safePlace,mapLabelExpression} from './data.mjs';
const strings={
 en:{mapLanguage:'Map language',tools:'All tools',guide:'How to use',country:'CAMBODIA',title:'Khmer Maps',subtitle:'Find places, explore your community and plan your next journey.',startHelp:'First time using a map?',searchLabel:'Where would you like to go?',searchButton:'Search',placesTitle:'Find a service',clear:'Clear',placesHint:'Choose a type, then zoom near your destination.',citiesTitle:'Explore Cambodia',citiesBadge:'25 areas',savedTitle:'Saved places',savedHint:'Stored only on this device; not synced.',locate:'My location',reset:'Cambodia',night:'Dark map',light:'Light map',loading:'Loading map…',ready:'Map ready',unavailable:'Map not available',fallbackText:'Try again when connected. City search, saved places and external links still work.',retry:'Try again',osmOpen:'Open OpenStreetMap ↗',mapHint:'Tap the map to drop a destination pin. Pinch or scroll to zoom.',destination:'DESTINATION',choosePlace:'Choose a place',save:'☆ Save',saved:'★ Saved',selectionHelp:'Search a city, select a mapped service or tap the map.',origin:'Set as start',clearOrigin:'Clear start',share:'Copy map link',osm:'View on OSM ↗',helpTitle:'Rasmey helps you explore',helpSubtitle:'Three easy steps for your first journey.',help1title:'Find a place',help2title:'Explore nearby',help2:'Choose a service category and zoom into a town. Only mapped places in the current view are shown.',help3title:'Plan your journey',privacy:'Map provider privacy',schoolsLink:'School Connect Cambodia ↗',chooseCity:'Choose a province or city',area:'Approximate area centre',noneSaved:'No saved places yet.',found:'Results',zoom:'Zoom in to street level to see mapped services.',nonePoi:'No matching mapped services in this view. Pan or zoom closer; this does not mean there are none nearby.',poiCount:'Mapped places in this view',partial:'Map tiles are incomplete or unavailable. Try again or use city search.',pin:'Dropped pin',unnamed:'Unnamed mapped service',locating:'Finding your location…',locFail:'Location not available. Check permission or select a start on the map.',locUnsupported:'Your device does not support location. Select a start on the map.',locOk:'Location set as your starting point.',myLocation:'My location',from:'Straight-line distance',copyOk:'Map link copied.',copyFail:'Copy this link:',stored:'Saved on this device.',removed:'Removed from saved places.',storeFail:'Device storage unavailable. Place kept for this session only.',full:'Saved places limit reached (40). Remove one first.',startSet:'Starting point set. Select your destination next.',startCleared:'Starting point cleared.',remove:'Remove',zoomIn:'Zoom in',zoomOut:'Zoom out',compass:'Reset bearing'},
 km:{mapLanguage:'ភាសាផែនទី',tools:'ឧបករណ៍ទាំងអស់',guide:'របៀបប្រើ',country:'កម្ពុជា',title:'ផែនទីខ្មែរ',subtitle:'ស្វែងរកទីកន្លែង ស្គាល់សហគមន៍ និងរៀបចំដំណើររបស់អ្នក។',startHelp:'ប្រើផែនទីលើកដំបូង?',searchLabel:'តើអ្នកចង់ទៅទីណា?',searchButton:'ស្វែងរក',placesTitle:'ស្វែងរកសេវា',clear:'សម្អាត',placesHint:'ជ្រើសប្រភេទ រួចពង្រីកផែនទីជិតគោលដៅ។',citiesTitle:'ស្វែងយល់កម្ពុជា',citiesBadge:'២៥ តំបន់',savedTitle:'ទីកន្លែងដែលបានរក្សាទុក',savedHint:'រក្សាទុកតែលើឧបករណ៍នេះ។',locate:'ទីតាំងខ្ញុំ',reset:'កម្ពុជា',night:'ផែនទីងងឹត',light:'ផែនទីភ្លឺ',loading:'កំពុងផ្ទុកផែនទី…',ready:'ផែនទីរួចរាល់',unavailable:'មិនអាចបង្ហាញផែនទី',fallbackText:'សាកល្បងវិញពេលមានអ៊ីនធឺណិត។ ការរកក្រុង និងតំណខាងក្រៅនៅតែមាន។',retry:'សាកម្តងទៀត',osmOpen:'បើក OpenStreetMap ↗',mapHint:'ចុចលើផែនទីដើម្បីកំណត់គោលដៅ។ ប្រើម្រាមដៃពីរ ឬរំកិលដើម្បីពង្រីក។',destination:'គោលដៅ',choosePlace:'ជ្រើសទីកន្លែង',save:'☆ រក្សាទុក',saved:'★ បានរក្សាទុក',selectionHelp:'រកក្រុង ជ្រើសសេវាលើផែនទី ឬចុចលើផែនទី។',origin:'កំណត់ជាចំណុចចេញដំណើរ',clearOrigin:'លុបចំណុចចេញដំណើរ',share:'ចម្លងតំណផែនទី',osm:'មើលលើ OSM ↗',helpTitle:'រស្មីជួយអ្នកប្រើផែនទី',helpSubtitle:'បីជំហានងាយៗសម្រាប់ដំណើរដំបូង។',help1title:'រកទីកន្លែង',help2title:'រកសេវានៅជិត',help2:'ជ្រើសប្រភេទសេវា និងពង្រីកក្រុង។ បង្ហាញតែទីតាំងដែលមានក្នុងផែនទីដែលកំពុងមើល។',help3title:'រៀបចំដំណើរ',privacy:'ឯកជនភាពអ្នកផ្តល់ផែនទី',schoolsLink:'សាលាភ្ជាប់កម្ពុជា ↗',chooseCity:'ជ្រើសខេត្ត ឬក្រុង',area:'ចំណុចកណ្ដាលតំបន់ប្រហែល',noneSaved:'មិនទាន់មានទីកន្លែងរក្សាទុក។',found:'លទ្ធផល',zoom:'ពង្រីកដល់កម្រិតផ្លូវ ដើម្បីឃើញសេវាលើផែនទី។',nonePoi:'មិនឃើញសេវាប្រភេទនេះក្នុងតំបន់កំពុងមើល។ រំកិល ឬពង្រីក។ នេះមិនមានន័យថាគ្មានសេវានៅជិតទេ។',poiCount:'ទីកន្លែងដែលមានលើផែនទីនេះ',partial:'ផែនទីផ្ទុកមិនពេញលេញ។ សាកម្តងទៀត ឬរកក្រុង។',pin:'ទីតាំងដែលបានចុច',unnamed:'សេវាគ្មានឈ្មោះលើផែនទី',locating:'កំពុងរកទីតាំងអ្នក…',locFail:'មិនអាចរកទីតាំង។ ពិនិត្យសិទ្ធិ ឬជ្រើសចំណុចចេញដំណើរលើផែនទី។',locUnsupported:'ឧបករណ៍មិនគាំទ្រទីតាំង។ ជ្រើសចំណុចចេញដំណើរលើផែនទី។',locOk:'កំណត់ទីតាំងអ្នកជាចំណុចចេញដំណើរ។',myLocation:'ទីតាំងខ្ញុំ',from:'ចម្ងាយបន្ទាត់ត្រង់',copyOk:'បានចម្លងតំណផែនទី។',copyFail:'ចម្លងតំណនេះ៖',stored:'បានរក្សាទុកលើឧបករណ៍នេះ។',removed:'បានដកចេញពីទីកន្លែងរក្សាទុក។',storeFail:'មិនអាចរក្សាទុកលើឧបករណ៍។ រក្សាតែក្នុងវគ្គនេះ។',full:'បញ្ជីពេញ (៤០)។ សូមដកទីកន្លែងមួយចេញ។',startSet:'បានកំណត់ចំណុចចេញដំណើរ។ ជ្រើសគោលដៅបន្ទាប់។',startCleared:'បានលុបចំណុចចេញដំណើរ។',remove:'ដកចេញ',zoomIn:'ពង្រីក',zoomOut:'បង្រួម',compass:'កំណត់ទិសឡើងវិញ'}
};
for(const language of ['en','km'])Object.assign(strings[language],tripText[language]);
const $=id=>document.getElementById(id);
function get(key){try{return localStorage.getItem(key)}catch{return null}}
let lang=get('khmerone-locale')==='km'?'km':'en',dark=false,map=null,loaded=false,styleReady=false,active=null,target=parseShared(location.search),start=null,selectedMarker=null,startMarker=null,saved=readSaved(get('ko-khmermaps-saved-v1')),mapTimer=null,refreshTimer=null,stateKey='loading',mapGeneration=0,choiceResults=[],lastSearch=false;
const t=key=>strings[lang][key]||strings.en[key]||key;
const name=p=>p?.[lang]||p?.en||t('unnamed');
function status(key){stateKey=key;$('map-state').textContent=t(key);$('retry-map').hidden=!['partial','unavailable'].includes(key)}
function say(key){$('action-status').textContent=t(key);phone?.message(t(key))}
function number(n){return new Intl.NumberFormat(lang==='km'?'km-KH':'en-US',{maximumFractionDigits:1}).format(n)}
function buttonRow(p,container,{remove=false,sub=''}={}){const row=document.createElement('div');row.className='result-row';const b=document.createElement('button');b.type='button';b.textContent=name(p);if(sub){const small=document.createElement('small');small.textContent=sub;b.append(small)}b.onclick=()=>{selectPlace(p,true);if(container.id==='search-results'){searchReset();$('search').value=name(p)}tripFocus()};row.append(b);if(remove){const rm=document.createElement('button');rm.type='button';rm.className='remove';rm.textContent='×';rm.setAttribute('aria-label',t('remove')+' '+name(p));rm.onclick=()=>{saved=saved.filter(x=>!samePlace(x,p));persist();renderSaved();renderSelected()};row.append(rm)}container.append(row)}
function renderSaved(){$('saved-list').replaceChildren();$('saved-count').textContent=number(saved.length);if(!saved.length){const p=document.createElement('p');p.className='hint';p.textContent=t('noneSaved');$('saved-list').append(p)}else saved.forEach(p=>buttonRow(p,$('saved-list'),{remove:true}))}
function persist(){try{localStorage.setItem('ko-khmermaps-saved-v1',JSON.stringify(saved));return true}catch{say('storeFail');return false}}
function renderCities(){const select=$('city-select'),value=select.value;select.replaceChildren();const first=document.createElement('option');first.value='';first.textContent=t('chooseCity');select.append(first);for(const p of cities){const o=document.createElement('option');o.value=p.id;o.textContent=name(p);select.append(o)}select.value=value}
function renderCategories(){const box=$('categories');box.replaceChildren();for(const c of categories){const b=document.createElement('button');b.type='button';b.dataset.category=c.id;b.setAttribute('aria-pressed',String(active===c.id));const ico=document.createElement('span');ico.className='cat-icon';ico.setAttribute('aria-hidden','true');ico.textContent=c.symbol;const label=document.createElement('span');label.textContent=c[lang];b.append(ico,label);b.onclick=()=>{active=active===c.id?null:c.id;renderCategories();phone?.sync();applyCategory();if(active&&map&&styleReady&&map.getZoom()>=10&&map.getZoom()<15.5)map.easeTo({zoom:15.5,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:500});refreshPOIs()};box.append(b)}}
function renderSelected(){renderTrip();const p=target;$('selected-name').textContent=p?name(p):t('choosePlace');$('selected-coord').textContent=p?(p.kind==='city'?t('area')+' · ':p.detail?p.detail+' · ':'')+p.lat.toFixed(5)+', '+p.lng.toFixed(5):t('selectionHelp');$('selection-label').hidden=!p;$('selection-label').textContent=p?name(p):'';$('save-place').disabled=!p;$('save-place').textContent=p&&saved.some(x=>samePlace(x,p))?t('saved'):t('save');$('set-origin').disabled=!p;$('share').disabled=!p;$('clear-origin').hidden=!start;const destinations=links(p,start);for(const [id,key] of [['osm-place','osm'],['directions','directions']]){const a=$(id);a.setAttribute('aria-disabled',String(!destinations));if(destinations){const url=new URL(destinations[key]);if(id==='directions')url.searchParams.set('travelmode',({car:'driving',foot:'walking',bike:'bicycling'})[mode]);a.href=url.href}else a.removeAttribute('href')}const d=kmBetween(start,p);$('distance').hidden=d===null;$('distance').textContent=d===null?'':t('from')+' · '+number(d)+' km';}
function drawMarkers(){if(!map||!styleReady)return;selectedMarker?.remove();startMarker?.remove();selectedMarker=null;startMarker=null;const marker=(p,cls)=>{const el=document.createElement('div');el.className='map-marker '+cls;el.setAttribute('aria-hidden','true');return new window.maplibregl.Marker({element:el,anchor:'center'}).setLngLat([p.lng,p.lat]).addTo(map)};if(target)selectedMarker=marker(target,'target');if(start)startMarker=marker(start,start.kind==='location'?'location':'start')}
function selectPlace(p,zoom=false){if(!safePlace(p))return;clearTrip();target={...p};$('action-status').textContent='';renderSelected();drawMarkers();if(map&&styleReady&&zoom)map.easeTo({center:[p.lng,p.lat],zoom:p.kind==='city'?(active?15.5:12.8):Math.max(map.getZoom(),15),duration:phone?.active||matchMedia('(prefers-reduced-motion: reduce)').matches?0:650});}
const filterFor=c=>['all',['match',['geometry-type'],['Point','MultiPoint'],true,false],['any',['match',['downcase',['to-string',['get','class']]],c.tags,true,false],['match',['downcase',['to-string',['get','subclass']]],c.tags,true,false]]];
function applyCategory(){if(!map||!styleReady)return;const c=categories.find(x=>x.id===active);if(map.getLayer('ko-service'))map.removeLayer('ko-service');if(!c||!map.getSource('openmaptiles'))return;try{map.addLayer({id:'ko-service',type:'circle',source:'openmaptiles','source-layer':'poi',minzoom:12,filter:filterFor(c),paint:{'circle-radius':['interpolate',['linear'],['zoom'],12,4,17,8],'circle-color':c.color,'circle-stroke-color':'#fff','circle-stroke-width':2,'circle-opacity':0.95}})}catch{status('partial')}}
function pointFromFeature(f){const coords=f?.geometry?.type==='Point'?f.geometry.coordinates:null;if(!coords||!validCoord(coords[0],coords[1]))return null;const pr=f.properties||{};const plain=String(pr.name||pr['name:en']||pr.name_en||pr['name:latin']||'').slice(0,200);const en=String(pr['name:en']||pr.name_en||pr['name:latin']||plain||strings.en.unnamed).slice(0,200),km=String(pr['name:km']||pr['name:nonlatin']||plain||strings.km.unnamed).slice(0,200);return {lng:coords[0],lat:coords[1],en,km,kind:'poi'}}
function visiblePOIs(layerIds){if(!map||!styleReady)return [];try{const live=layerIds.filter(id=>map.getLayer(id));if(!live.length)return [];const out=[];for(const f of map.queryRenderedFeatures([[0,0],[map.getContainer().clientWidth,map.getContainer().clientHeight]],{layers:live})){const p=pointFromFeature(f);if(p&&!out.some(x=>samePlace(x,p)))out.push(p);if(out.length>=100)break}return out}catch{return []}}
function refreshPOIs(){const list=$('poi-results');list.replaceChildren();if(!active){$('poi-status').textContent='';return}if(!map||!styleReady){$('poi-status').textContent=t('unavailable');return}if(map.getZoom()<15){$('poi-status').textContent=t('zoom');return}const results=visiblePOIs(['ko-service']).slice(0,25);$('poi-status').textContent=results.length?t('poiCount')+' · '+number(results.length):t('nonePoi');results.forEach(p=>buttonRow(p,list))}
function debouncePOI(){clearTimeout(refreshTimer);refreshTimer=setTimeout(refreshPOIs,170)}
let remote=[],searchState='',searchJob=null,searchTime=0;
const recentSearch=new Map();
let mode='car',trip=null,notice='',picking=false,job=null,routeTime=0;
let watch=null,sequence=0,gpsMarker=null,fix=null,match=null,follow=false,stale=null,locationToken=0;
const coord=p=>[p.lng,p.lat];
const meters=n=>n<1000?Math.round(n)+' '+t('meters'):number(n/1000)+' '+t('km');
const mapFocus=()=>phone?.active?phone.focusMap():document.querySelector('.map-wrap').scrollIntoView({block:'nearest'});
const tripFocus=()=>phone?.active?phone.result():$('journey').scrollIntoView({block:'nearest'});
function searchReset(){
  searchJob?.abort();searchJob=null;remote=[];searchState='';lastSearch=false;renderSearch();
}
async function searchPlaces(){
  searchReset();lastSearch=true;renderSearch();
  const q=cleanQuery($('search').value);
  if(!q)return;
  const exact=choiceResults.find(p=>p.kind==='city'&&[p.en,p.km].some(n=>cleanQuery(n).toLowerCase()===q.toLowerCase()));
  if(exact){selectPlace(exact,true);tripFocus();return}
  if(recentSearch.has(q)){remote=recentSearch.get(q);renderSearch();return}
  if(Date.now()-searchTime<1500){searchState='wait';renderSearch();return}
  searchTime=Date.now();searchState='searching';renderSearch();
  const controller=new AbortController();searchJob=controller;
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
    const res=await fetch(placeURL(q),{signal:controller.signal,credentials:'omit',referrerPolicy:'origin',cache:'no-store'});
    if(!res.ok)throw Error('searchFail');
    const rows=placeResults(await res.json(),q);
    if(searchJob!==controller)return;
    if(recentSearch.size>=12)recentSearch.delete(recentSearch.keys().next().value);
    remote=rows;recentSearch.set(q,rows);searchState='';
  }catch{if(searchJob===controller)searchState='searchFail'}
  finally{clearTimeout(timer);if(searchJob===controller){searchJob=null;renderSearch()}}
}
function renderSearch(){
  const q=cleanQuery($('search').value),list=$('search-results');
  list.replaceChildren();choiceResults=[];list.hidden=true;
  $('world-search').href=q?'https://www.openstreetmap.org/search?query='+encodeURIComponent(q+' Cambodia'):'https://www.openstreetmap.org/';
  $('search-status').textContent=lastSearch&&!q?t('searchPrompt'):'';
  if(!lastSearch||!q)return;
  const norm=q.toLowerCase(),found=searchCities(q);
  const mapped=visiblePOIs(['poi_r1','poi_r7','poi_r20','poi_transit','ko-service']).filter(p=>[p.en,p.km].some(s=>cleanQuery(s).toLowerCase().includes(norm))).slice(0,10);
  for(const p of [...found,...remote,...mapped])if(!choiceResults.some(x=>samePlace(x,p)))choiceResults.push(p);
  list.hidden=!choiceResults.length;
  $('search-status').textContent=[choiceResults.length?t('found')+' · '+number(choiceResults.length):'',searchState?t(searchState):choiceResults.length?'':t('noMatch')].filter(Boolean).join(' · ');
  choiceResults.forEach(p=>buttonRow(p,list,{sub:p.kind==='city'?t('area'):p.detail||''}));
}
function routeStatus(key){notice=key;$('route-status').textContent=key?t(key):''}
function renderTrip(){
  phone?.sync();
  $('journey').hidden=!target;
  $('route-origin').textContent=t('fromPlace')+' · '+(start?name(start):t('gpsOrigin'));
  $('plan').textContent=start?t('plan'):t('routeGPS');
  $('plan').disabled=!!job||picking;
  $('change-start').disabled=!!job||!styleReady;
  $('cancel').hidden=!job&&!picking;
  $('clear-route').hidden=!trip;
  $('start-tip').hidden=!picking;
  $('route-report').hidden=!trip;
  $('guidance').hidden=watch===null;
  $('follow').hidden=watch!==null;
  $('recenter').hidden=watch===null;
  $('reroute').hidden=watch===null||!fix||fix.accuracy>65;
  $('overview').disabled=!styleReady;
  $('route-status').textContent=notice?t(notice):'';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));
  if(!trip)return;
  $('route-summary').textContent=meters(trip.distance)+' · ≈ '+Math.max(1,Math.round(trip.duration/60))+' '+t('minute');
  $('snap').textContent=Math.max(...trip.gaps)>25?t('gap')+' · '+t('startPoint')+' '+meters(trip.gaps[0])+' · '+t('endPoint')+' '+meters(trip.gaps[1]):'';
  $('turns').replaceChildren();
  for(const step of trip.turns){
    const li=document.createElement('li');li.textContent=instruction(step,lang);
    if(step.distance){const sub=document.createElement('small');sub.textContent=t('then')+' '+meters(step.distance);li.append(sub)}
    $('turns').append(li);
  }
  renderCue();
}
function renderCue(){
  if(!trip||watch===null)return;
  $('reroute').hidden=!fix||fix.accuracy>65;
  const on=match?.state==='on';
  $('cue').textContent=on?t('after')+' '+meters(match.until)+' · '+instruction(trip.turns[match.index],lang):t(match?.state||'weak');
  $('remaining').textContent=on?meters(match.remaining)+' '+t('leftOver'):'';
  $('turns').querySelector('[aria-current]')?.removeAttribute('aria-current');
  if(on)$('turns').children[match.index]?.setAttribute('aria-current','step');
}
function drawRoute(){
  if(!map||!styleReady)return;
  if(!trip){for(const k of ['ko-path','ko-halo'])if(map.getLayer(k))map.removeLayer(k);if(map.getSource('ko-road'))map.removeSource('ko-road');return}
  const feature={type:'Feature',properties:{},geometry:{type:'LineString',coordinates:trip.line}};
  if(map.getSource('ko-road'))map.getSource('ko-road').setData(feature);
  else {
    map.addSource('ko-road',{type:'geojson',data:feature});
    const before=map.getStyle().layers.find(l=>l.type==='symbol')?.id;
    for(const [id,color,width] of [['ko-halo','#ffffff',9],['ko-path','#1766db',5]])
      map.addLayer({id,type:'line',source:'ko-road',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':color,'line-width':width}},before);
  }
}
function overview(){
  if(!map||!styleReady||!trip)return;
  follow=false;
  const bounds=new window.maplibregl.LngLatBounds(coord(start),coord(start));
  bounds.extend(coord(target));for(const c of trip.line)bounds.extend(c);
  const {clientWidth:w,clientHeight:h}=map.getContainer();
  if(w<100||h<100)return;
  const padding=phone?.active?
    {left:Math.min(36,w*.11),right:Math.min(65,w*.21),top:Math.min(78,h*.43),bottom:Math.min(65,h*.30)}:
    {left:38,right:45,top:118,bottom:w<520?82:52};
  map.fitBounds(bounds,{padding,duration:0,maxZoom:17});
}
function stopWatch(){
  sequence++;clearTimeout(stale);
  if(watch!==null)navigator.geolocation.clearWatch(watch);
  watch=null;fix=null;match=null;follow=false;gpsMarker?.remove();gpsMarker=null;
  $('guidance').hidden=true;
}
function clearTrip(){
  locationToken++;$('locate').disabled=false;
  stopWatch();job?.abort();job=null;picking=false;trip=null;
  $('steps').open=false;$('turns').replaceChildren();
  if(map&&styleReady){
    for(const id of ['ko-path','ko-halo'])if(map.getLayer(id))map.removeLayer(id);
    if(map.getSource('ko-road'))map.removeSource('ko-road');
  }
  routeStatus('');renderTrip();
}
function locationPoint(c){
  if(!validCoord(c.longitude,c.latitude))throw Error('gpsFailed');
  return {lat:c.latitude,lng:c.longitude,accuracy:c.accuracy,en:strings.en.myLocation,km:strings.km.myLocation,kind:'location'};
}
function position(){
  return new Promise((resolve,reject)=>{
    if(!navigator.geolocation)return reject(Error('gpsFailed'));
    navigator.geolocation.getCurrentPosition(p=>{
      try{const v=locationPoint(p.coords);if(Date.now()-p.timestamp>30000||!Number.isFinite(v.accuracy)||v.accuracy>150)throw Error('rough');resolve(v)}catch(e){reject(e)}
    },()=>reject(Error('gpsFailed')),{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
}
async function planRoute(current=null){
  if(!target||job)return;
  if(Date.now()-routeTime<2000){routeStatus('wait');return}
  const needsGPS=!current&&(!start||start.kind==='location');
  clearTrip();
  const controller=new AbortController();job=controller;renderTrip();routeStatus(needsGPS?'locating':'working');
  let timer;
  try{
    const origin=current||(needsGPS?await position():start);
    if(job!==controller)return;
    if(samePlace(origin,target))throw Error('same');
    start=origin;renderSelected();drawMarkers();routeStatus('working');
    routeTime=Date.now();timer=setTimeout(()=>controller.abort(),17000);
    const response=await fetch(routeURL(start,target,mode),{signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'origin'});
    if(!response.ok&&response.status!==400)throw Error('routeFail');
    const body=await response.json();
    if(job!==controller)return;
    trip=readRoute(body,start,target);
    routeStatus(styleReady?'':'routeMapFail');
    if(styleReady){try{drawRoute();overview();if(!phone?.active)mapFocus()}catch{routeStatus('routeMapFail')}}
  }catch(e){
    if(job===controller)routeStatus(['gpsFailed','rough','noRoute','same'].includes(e.message)?e.message:'routeFail');
  }finally{
    clearTimeout(timer);if(job===controller){job=null;renderTrip();if(trip)phone?.result();else phone?.routeError()}
  }
}
function moveGPS(){
  if(!fix||fix.accuracy>65||!map||!styleReady)return;
  if(!gpsMarker){
    const el=document.createElement('div');el.className='map-marker gps';el.setAttribute('aria-hidden','true');
    gpsMarker=new window.maplibregl.Marker({element:el}).setLngLat(coord(fix)).addTo(map);
  }
  gpsMarker.setLngLat(coord(fix));
  if(follow)map.jumpTo({center:coord(fix),zoom:Math.max(16,map.getZoom())});
}
function startWatch(){
  if(!trip||watch!==null||document.hidden)return;
  if(!navigator.geolocation?.watchPosition){routeStatus('gpsFailed');phone?.routeError();return}
  follow=true;const id=++sequence;
  function lost(){
    if(id!==sequence)return;
    fix=null;gpsMarker?.remove();gpsMarker=null;match={state:'weak'};renderCue();
  }
  function failed(error){
    if(id!==sequence)return;
    if(error?.code===2||error?.code===3){lost();return}
    stopWatch();routeStatus('gpsFailed');renderTrip();phone?.routeError();
  }
  try{
    watch=navigator.geolocation.watchPosition(p=>{
      if(id!==sequence||!trip)return;
      try{fix=locationPoint(p.coords)}catch{failed();return}
      if(Date.now()-p.timestamp>20000||!Number.isFinite(fix.accuracy)||fix.accuracy>65){lost();return}
      match=fix?progress(trip,fix,match?.at):{state:'weak'};
      clearTimeout(stale);stale=setTimeout(lost,20000);
      moveGPS();renderCue();
    },failed,{enableHighAccuracy:true,timeout:18000,maximumAge:0});
    routeStatus('');renderTrip();if(phone?.active)phone.focusMap();else $('guidance').scrollIntoView({block:'start'});
  }catch{failed()}
}
$('plan').onclick=()=>planRoute();
$('cancel').onclick=clearTrip;
$('clear-route').onclick=clearTrip;
$('change-start').onclick=()=>{clearTrip();picking=true;renderTrip();routeStatus('tapStart');mapFocus()};
$('overview').onclick=()=>{overview();mapFocus()};
$('follow').onclick=startWatch;
$('recenter').onclick=()=>{follow=true;moveGPS();mapFocus()};
$('reroute').onclick=()=>{if(fix&&fix.accuracy<=65)planRoute({...fix})};
$('stop-gps').onclick=()=>{stopWatch();routeStatus('gpsStopped');renderTrip();phone?.result()};
document.querySelectorAll('[data-mode]').forEach(b=>{b.onclick=()=>{if(mode!==b.dataset.mode){mode=b.dataset.mode;clearTrip();renderSelected()}}});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&watch!==null){stopWatch();routeStatus('gpsStopped');renderTrip();phone?.result()}
});
window.addEventListener('pageshow',()=>{$('locate').disabled=false;renderTrip()});
window.addEventListener('pagehide',()=>{stopWatch();job?.abort();job=null;locationToken++;searchJob?.abort();renderTrip()});
function mapLabels(){if(!map||!styleReady)return;const style=map.getStyle();for(const l of style.layers||[]){if(l.type!=='symbol'||!['place','poi','transportation_name','waterway','water_name','aerodrome_label'].includes(l['source-layer'])||!JSON.stringify(l.layout?.['text-field']||'').includes('name'))continue;try{map.setLayoutProperty(l.id,'text-field',mapLabelExpression(lang))}catch{/* Keep source language if style differs. */}}}
function renderLocale(){document.documentElement.lang=lang;document.title=t('title')+' · Khmer One';document.querySelectorAll('[data-t]').forEach(el=>{el.textContent=t(el.dataset.t)});document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));$('search').placeholder=t('searchPlaceholder');$('theme').querySelector('[data-t]').textContent=t(dark?'light':'night');status(stateKey);renderCities();renderCategories();renderSaved();renderSelected();renderSearch();refreshPOIs();mapLabels();phone?.sync();document.querySelectorAll('.maplibregl-ctrl-zoom-in').forEach(e=>{e.title=t('zoomIn');e.setAttribute('aria-label',t('zoomIn'))});document.querySelectorAll('.maplibregl-ctrl-zoom-out').forEach(e=>{e.title=t('zoomOut');e.setAttribute('aria-label',t('zoomOut'))});document.querySelectorAll('.maplibregl-ctrl-compass').forEach(e=>{e.title=t('compass');e.setAttribute('aria-label',t('compass'))});}
function showFallback(gen){if(gen!==mapGeneration)return;clearTimeout(mapTimer);styleReady=false;renderTrip();status('unavailable');$('fallback').hidden=false;refreshPOIs()}
function initMap(){const gen=++mapGeneration;clearTimeout(mapTimer);gpsMarker?.remove();gpsMarker=null;map?.remove();map=null;loaded=false;styleReady=false;selectedMarker=null;startMarker=null;$('fallback').hidden=true;status('loading');if(!window.maplibregl){showFallback(gen);return}try{map=new window.maplibregl.Map({container:'map',pixelRatio:phone?.active?Math.min(2,window.devicePixelRatio||1):window.devicePixelRatio||1,style:'https://tiles.openfreemap.org/styles/'+(dark?'dark':'liberty'),center:target?[target.lng,target.lat]:[104.96,12.55],zoom:target?12.8:6.35,minZoom:3,maxZoom:19,renderWorldCopies:false,attributionControl:true,cooperativeGestures:false,dragRotate:false,pitchWithRotate:false});map.addControl(new window.maplibregl.NavigationControl({showCompass:false}),'top-right');map.addControl(new window.maplibregl.ScaleControl({maxWidth:100,unit:'metric'}),'bottom-left');map.touchZoomRotate.disableRotation();map.on('style.load',()=>{if(gen!==mapGeneration)return;styleReady=true;mapLabels();applyCategory();drawMarkers();drawRoute();moveGPS();renderLocale();if(trip&&!follow)overview();if(trip&&notice==='routeMapFail')routeStatus('')});map.on('load',()=>{if(gen!==mapGeneration)return;loaded=true;clearTimeout(mapTimer);$('fallback').hidden=true;status('ready');refreshPOIs()});map.on('error',()=>{if(gen!==mapGeneration)return;if(loaded)status('partial')});map.on('idle',()=>{if(gen!==mapGeneration)return;debouncePOI()});map.on('moveend',debouncePOI);map.on('dragstart',()=>{follow=false});map.on('click',e=>{
if(picking){clearTrip();start={lat:e.lngLat.lat,lng:e.lngLat.lng,en:strings.en.manual,km:strings.km.manual,kind:'pin'};drawMarkers();renderSelected();tripFocus();$('plan').focus({preventScroll:true});return}
if(watch!==null)return;
if(phone?.active&&!$('search-flyout').hidden){phone.hideSearch();return}
const f=active&&map.getLayer('ko-service')?map.queryRenderedFeatures(e.point,{layers:['ko-service']})[0]:null;const p=pointFromFeature(f);selectPlace(p||{en:strings.en.pin,km:strings.km.pin,lng:e.lngLat.lng,lat:e.lngLat.lat,kind:'pin'},false);if(phone?.active){phone.result();map.panTo(coord(target),{duration:0})}});mapTimer=setTimeout(()=>{if(!loaded){if(styleReady)status('partial');else showFallback(gen)}},25000)}catch{showFallback(gen)}}
$('search-form').addEventListener('submit',e=>{e.preventDefault();searchPlaces()});
$('search').addEventListener('input',searchReset);
$('city-select').addEventListener('change',()=>{const p=cities.find(c=>c.id===$('city-select').value);if(p){selectPlace(p,true);phone?.result()}});
$('clear-category').onclick=()=>{active=null;renderCategories();phone?.sync();applyCategory();refreshPOIs()};
$('reset').onclick=()=>{if(map&&styleReady)map.easeTo({center:[104.96,12.55],zoom:6.35,duration:phone?.active?0:500})};
$('locate').onclick=()=>{clearTrip();const ticket=++locationToken;if(!navigator.geolocation){say('locUnsupported');return}phone?.focusMap();$('locate').disabled=true;say('locating');navigator.geolocation.getCurrentPosition(({coords})=>{if(ticket!==locationToken)return;$('locate').disabled=false;if(!validCoord(coords.longitude,coords.latitude)){say('locFail');return}start={en:strings.en.myLocation,km:strings.km.myLocation,lng:coords.longitude,lat:coords.latitude,kind:'location'};if(map&&styleReady)map.easeTo({center:[start.lng,start.lat],zoom:Math.max(map.getZoom(),active?15.5:14),duration:phone?.active?0:500});drawMarkers();renderSelected();say('locOk')},()=>{if(ticket!==locationToken)return;$('locate').disabled=false;say('locFail')},{enableHighAccuracy:false,timeout:12000,maximumAge:0})};
$('theme').onclick=()=>{dark=!dark;$('theme').setAttribute('aria-pressed',String(dark));renderLocale();if(map&&styleReady){styleReady=false;status('loading');map.setStyle('https://tiles.openfreemap.org/styles/'+(dark?'dark':'liberty'));clearTimeout(mapTimer);mapTimer=setTimeout(()=>{if(!styleReady)showFallback(mapGeneration)},25000);map.once('style.load',()=>{clearTimeout(mapTimer);status('ready')})}else initMap()};
$('retry').onclick=$('retry-map').onclick=()=>{if(!window.maplibregl)window.location.reload();else initMap()};
$('save-place').onclick=()=>{if(!target)return;if(saved.some(x=>samePlace(x,target))){saved=saved.filter(x=>!samePlace(x,target));if(persist())say('removed')}else if(saved.length>=40){say('full');return}else{saved.unshift({...target});if(persist())say('stored')}renderSaved();renderSelected()};
$('set-origin').onclick=()=>{if(target){clearTrip();start={...target};drawMarkers();renderSelected();say('startSet')}};
$('clear-origin').onclick=()=>{clearTrip();start=null;drawMarkers();renderSelected();say('startCleared')};
$('share').onclick=async()=>{if(!target)return;const url=new URL(location.pathname,location.origin);url.searchParams.set('lat',target.lat.toFixed(5));url.searchParams.set('lng',target.lng.toFixed(5));try{await navigator.clipboard.writeText(url.href);say('copyOk')}catch{$('action-status').textContent=t('copyFail')+' '+url.href}};
document.querySelectorAll('[data-lang]').forEach(b=>{b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('khmerone-locale',lang)}catch{/* Private browser. */}renderLocale()}});
let phone;
phone=mobileMap({
 strings,read:()=>({target,active,dark,trip,picking,gps:watch!==null}),resetSearch:searchReset,cancelPick:clearTrip,
 resize:()=>{
  if(!map)return;
  const box=map.getContainer();
  if(box.clientWidth<1||box.clientHeight<1)return;
  const size=box.clientWidth+'x'+box.clientHeight;
  if(box.dataset.size===size)return;
  box.dataset.size=size;
  map.resize();
  if(trip&&watch===null&&styleReady)overview();
 }
});
renderLocale();if(document.readyState==='complete')initMap();else window.addEventListener('load',initMap,{once:true});
