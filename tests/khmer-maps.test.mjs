import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {cities,categories,searchCities,validCoord,kmBetween,parseShared,readSaved,links,samePlace,mapLabelExpression} from '../public/khmer-maps/data.mjs';
test('Khmer Maps has 25 unique Cambodian area references and eight distinct service filters',()=>{
 assert.equal(cities.length,25);assert.equal(new Set(cities.map(c=>c.id)).size,25);assert.equal(categories.length,8);
 for(const p of cities){assert.ok(p.en);assert.match(p.km,/[\u1780-\u17ff]/);assert.ok(validCoord(p.lng,p.lat));assert.ok(p.lng>=102&&p.lng<=108&&p.lat>=10&&p.lat<=15)}
 for(const c of categories){assert.ok(c.tags.length);assert.match(c.km,/[\u1780-\u17ff]/)}
 assert.equal(searchCities('Kampong Chhnang')[0].id,'kampong-chhnang');assert.equal(searchCities('កំពង់ឆ្នាំង')[0].id,'kampong-chhnang');assert.equal(searchCities('SISOPHON')[0].id,'banteay-meanchey');assert.equal(searchCities('').length,0);assert.equal(searchCities('not a real city').length,0)
});
test('coordinates and shared map links validate; distance is straight-line only',()=>{
 assert.equal(parseShared('?lat=NaN&lng=104'),null);assert.equal(parseShared('?lat=95&lng=104'),null);assert.equal(parseShared('?lat=&lng=104'),null);assert.equal(parseShared('?lng=104'),null);
 const a=parseShared('?lat=11.556&lng=104.928'),b=cities.find(c=>c.id==='kampong-chhnang');
 assert.equal(kmBetween(a,a),0);assert.ok(kmBetween(a,b)>70&&kmBetween(a,b)<100);assert.ok(samePlace(a,cities[0]));assert.equal(kmBetween(a,null),null);
 const result=links(b,a);const u=new URL(result.directions);assert.equal(u.hostname,'www.google.com');assert.equal(u.searchParams.get('origin'),'11.55600,104.92800');assert.equal(u.searchParams.get('destination'),'12.25000,104.66800');assert.equal(new URL(result.osm).hostname,'www.openstreetmap.org');assert.equal(links({lng:0,lat:999}),null);
});
test('saved places recover from malformed data and are bounded',()=>{
 assert.deepEqual(readSaved('{oops'),[]);assert.deepEqual(readSaved('{}'),[]);assert.deepEqual(readSaved(JSON.stringify([{lng:0,lat:999,en:'bad',km:'bad'}])),[]);assert.equal(readSaved(JSON.stringify(Array(50).fill(cities[0]))).length,40);
});
test('map uses pinned MapLibre, on-demand OSM vector tiles and explicit attribution',async()=>{
 const html=await readFile('public/khmer-maps/index.html','utf8'),js=await readFile('public/khmer-maps/map.mjs','utf8');
 assert.match(html,/maplibre-gl@5\.6\.1\/dist\/maplibre-gl\.js/);assert.match(html,/openstreetmap\.org\/copyright/);assert.match(html,/\/guide\?tool=khmer-maps/);
 assert.match(js,/tiles\.openfreemap\.org\/styles\//);assert.match(js,/queryRenderedFeatures/);assert.match(js,/navigator\.geolocation\.getCurrentPosition/);assert.doesNotMatch(js,/nominatim\.openstreetmap|overpass-api|serviceWorker|caches\.open/);
});

test('Map language controls explicitly offer both languages and map labels use available translations',async()=>{
 const html=await readFile('public/khmer-maps/index.html','utf8'),js=await readFile('public/khmer-maps/map.mjs','utf8');
 assert.match(html,/class="map-wrap"[\s\S]*?class="map-locale-bar"[\s\S]*?class="map-chip"/);
 assert.match(html,/class="language map-language-switch"[^>]*>[\s\S]*?data-lang="km"[^>]*>ខ្មែរ<\/button>[\s\S]*?data-lang="en"[^>]*>English<\/button>/);
 assert.deepEqual(mapLabelExpression('km').slice(0,4),['coalesce',['get','name:km'],['get','name:nonlatin'],['get','name']]);
 assert.deepEqual(mapLabelExpression('en').slice(0,4),['coalesce',['get','name:en'],['get','name_en'],['get','name:latin']]);
 assert.ok(mapLabelExpression('en').some(x=>Array.isArray(x)&&x[1]==='name'));
 assert.match(js,/mapLabelExpression\(lang\)/);assert.match(js,/localStorage.setItem\('khmerone-locale',lang\)/);
});
import {placeURL,placeResults,routeURL,readRoute,progress,instruction} from '../public/khmer-maps/navigation.mjs';
import {tripText} from '../public/khmer-maps/trip-text.mjs';
test('Khmer addresses are encoded, scoped to Cambodia and selectable with district context',()=>{
 const text='មហាវិថី ព្រះមុនីវង្ស ភ្នំពេញ';
 assert.equal(new URL(placeURL(text)).searchParams.get('q'),text);
 const f={geometry:{type:'Point',coordinates:[104.92,11.55]},properties:{countrycode:'KH',district:'ភ្នំពេញ',name:'មហាវិថី ព្រះមុនីវង្ស'}};
 const result=placeResults({features:[f,f,{...f,properties:{countrycode:'TH',name:'no'}},{}]},text);
 assert.equal(result.length,1);assert.equal(result[0].km,f.properties.name);assert.equal(result[0].detail,'ភ្នំពេញ');
 assert.deepEqual(Object.keys(tripText.en).sort(),Object.keys(tripText.km).sort());
});
test('road geometry, turn guidance and GPS accuracy safeguards',()=>{
 const a={lng:104,lat:12},b={lng:104.01,lat:12.01},p=[104,12],q=[104.01,12],r=[104.01,12.01];
 const step=(type,path)=>({maneuver:{type,modifier:'left',location:path[0]},distance:1000,geometry:{coordinates:path}});
 const body={code:'Ok',routes:[{distance:2200,duration:200,geometry:{type:'LineString',coordinates:[p,q,r]},legs:[{steps:[step('depart',[p,q]),step('turn',[q,r]),step('arrive',[r,r])]}]}]};
 const trip=readRoute(body,a,b);
 assert.equal(progress(trip,{...a,accuracy:6}).index,1);assert.equal(progress(trip,{...b,accuracy:5}).state,'end');
 assert.equal(progress(trip,{...a,accuracy:90}).state,'weak');assert.equal(progress(trip,{...a,lat:12.07,accuracy:6}).state,'off');
 assert.match(instruction(trip.turns[1],'km'),/ឆ្វេង/);assert.match(instruction(trip.turns[1],'en'),/left/);
 for(const mode of ['car','foot','bike'])assert.ok(routeURL(a,b,mode).includes('/routed-'+mode+'/'));
 assert.throws(()=>readRoute({code:'NoRoute'},a,b));assert.throws(()=>readRoute(body,a,{...b,lat:12.8}));
});
test('GPS watch is started intentionally and released on stop and page exit',async()=>{
 const code=await readFile('public/khmer-maps/map.mjs','utf8');
 assert.match(code,/\$\('follow'\).onclick=startWatch/);assert.match(code,/geolocation.clearWatch/);
 assert.match(code,/pagehide.*stopWatch/);assert.match(code,/\$\('stop-gps'\).onclick=.*stopWatch/);
 assert.equal(code.match(/\.watchPosition\(/g).length,1);
});

import {mobileText} from '../public/khmer-maps/mobile.mjs';
test('mobile toolbar, travel mode and accessible controls have both translations',()=>{
 const keys=Object.keys(mobileText.en).sort();
 assert.deepEqual(Object.keys(mobileText.km).sort(),keys);
 for(const k of ['nearby','areas','savedTab','routeTab','mode','closeSearch','closePanel','tips','searchHint','mapView'])assert.ok(keys.includes(k));
 for(const k of keys){
  assert.ok(mobileText.en[k].trim());
  assert.match(mobileText.km[k],/[\u1780-\u17ff]/);
 }
});
