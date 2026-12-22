// Approximate town/area centres for map orientation, not facility coordinates.
// Names and coordinates are not a claim about administrative seat boundaries.
export const cities = [
 ['phnom-penh','Phnom Penh','ភ្នំពេញ',104.928,11.556,'Phnom Penh'],
 ['banteay-meanchey','Banteay Meanchey · Serei Saophoan','បន្ទាយមានជ័យ · សិរីសោភ័ណ',102.973,13.585,'Sisophon Serei Sophon'],
 ['battambang','Battambang','បាត់ដំបង',103.197,13.095,'Batdambang'],
 ['kampong-cham','Kampong Cham','កំពង់ចាម',105.462,12.0,'Kompong Cham'],
 ['kampong-chhnang','Kampong Chhnang','កំពង់ឆ្នាំង',104.668,12.25,'Kompong Chhnang'],
 ['kampong-speu','Kampong Speu · Chbar Mon','កំពង់ស្ពឺ · ច្បារមន',104.524,11.456,'Kompong Speu'],
 ['kampong-thom','Kampong Thom · Stueng Saen','កំពង់ធំ · ស្ទឹងសែន',104.888,12.71,'Kompong Thom'],
 ['kampot','Kampot','កំពត',104.181,10.61,'Kampot'],
 ['kandal','Kandal · Ta Khmau','កណ្ដាល · តាខ្មៅ',104.951,11.482,'Takhmao'],
 ['kep','Kep','កែប',104.304,10.482,'Keb'],
 ['koh-kong','Koh Kong · Khemarak Phoumin','កោះកុង · ខេមរភូមិន្ទ',102.981,11.616,'Koh Kong'],
 ['kratie','Kratie','ក្រចេះ',106.018,12.489,'Kracheh'],
 ['mondulkiri','Mondulkiri · Sen Monorom','មណ្ឌលគិរី · សែនមនោរម្យ',107.199,12.455,'Mondol Kiri'],
 ['oddar-meanchey','Oddar Meanchey · Samraong','ឧត្តរមានជ័យ · សំរោង',103.502,14.18,'Otdar Meanchey'],
 ['pailin','Pailin','ប៉ៃលិន',102.611,12.85,'Pailin'],
 ['preah-sihanouk','Preah Sihanouk · Sihanoukville','ព្រះសីហនុ · កំពង់សោម',103.522,10.629,'Kampong Som'],
 ['preah-vihear','Preah Vihear · Tbaeng Meanchey','ព្រះវិហារ · ត្បែងមានជ័យ',104.977,13.808,'Tbeng Meanchey'],
 ['prey-veng','Prey Veng','ព្រៃវែង',105.326,11.486,'Prey Veng'],
 ['pursat','Pursat','ពោធិ៍សាត់',103.92,12.538,'Pouthisat'],
 ['ratanakiri','Ratanakiri · Banlung','រតនគិរី · បានលុង',106.988,13.74,'Rotanah Kiri'],
 ['siem-reap','Siem Reap','សៀមរាប',103.856,13.363,'Siemreap Angkor'],
 ['stung-treng','Stung Treng','ស្ទឹងត្រែង',105.967,13.526,'Stoeng Treng'],
 ['svay-rieng','Svay Rieng','ស្វាយរៀង',105.799,11.087,'Svay Rieng'],
 ['takeo','Takeo · Doun Kaev','តាកែវ · ដូនកែវ',104.784,10.99,'Takéo'],
 ['tboung-khmum','Tboung Khmum · Suong','ត្បូងឃ្មុំ · សួង',105.653,11.912,'Tbong Khmum'],
].map(([id,en,km,lng,lat,aliases])=>({id,en,km,lng,lat,aliases,kind:'city'}));
export const categories=[
 {id:'school',en:'Schools',km:'សាលារៀន',symbol:'🏫',color:'#4979db',tags:['school','college','university','kindergarten']},
 {id:'health',en:'Hospitals & clinics',km:'មន្ទីរពេទ្យ និងគ្លីនិក',symbol:'✚',color:'#db5167',tags:['hospital','clinic','doctors','pharmacy','dentist']},
 {id:'market',en:'Markets & shops',km:'ផ្សារ និងហាង',symbol:'🛒',color:'#289d63',tags:['marketplace','supermarket','convenience','shop']},
 {id:'government',en:'Public offices',km:'ការិយាល័យសាធារណៈ',symbol:'🏛',color:'#8258c7',tags:['townhall','government','public_building','police','post','post_office']},
 {id:'fuel',en:'Fuel stations',km:'ស្ថានីយប្រេង',symbol:'⛽',color:'#e6a02a',tags:['fuel','charging_station']},
 {id:'transport',en:'Transport',km:'មធ្យោបាយធ្វើដំណើរ',symbol:'🚌',color:'#168f9e',tags:['bus','bus_station','bus_stop','rail','station','ferry_terminal','airport','aerodrome']},
 {id:'pagoda',en:'Places of worship',km:'វត្ត និងទីសក្ការៈ',symbol:'🛕',color:'#c87937',tags:['place_of_worship','religious','buddhist','temple','monastery']},
 {id:'money',en:'Banks & ATMs',km:'ធនាគារ និងអេធីអឹម',symbol:'៛',color:'#49778b',tags:['bank','atm']},
];
export const validCoord=(lng,lat)=>typeof lng==='number'&&typeof lat==='number'&&Number.isFinite(lng)&&Number.isFinite(lat)&&lng>=-180&&lng<=180&&lat>=-85&&lat<=85;
export function searchCities(query){const q=query.trim().normalize('NFKC').toLocaleLowerCase();if(!q)return [];return cities.filter(c=>[c.en,c.km,c.aliases].some(s=>s.normalize('NFKC').toLocaleLowerCase().includes(q))).slice(0,25);}
export function kmBetween(a,b){if(!a||!b||!validCoord(a.lng,a.lat)||!validCoord(b.lng,b.lat))return null;const rad=x=>x*Math.PI/180;const dlat=rad(b.lat-a.lat),dlng=rad(b.lng-a.lng);const x=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlng/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(x)));}
export function parseShared(search){const q=new URLSearchParams(search);if(!q.has('lat')||!q.has('lng')||!q.get('lat')?.trim()||!q.get('lng')?.trim())return null;const lat=Number(q.get('lat')),lng=Number(q.get('lng'));return validCoord(lng,lat)?{lng,lat,en:'Shared destination',km:'គោលដៅដែលបានចែករំលែក',kind:'pin'}:null;}
export const safePlace=(p)=>p&&validCoord(p.lng,p.lat)&&typeof p.en==='string'&&typeof p.km==='string'&&p.en.length<=220&&p.km.length<=220;
export function readSaved(raw){try{const items=JSON.parse(raw||'[]');return Array.isArray(items)?items.filter(safePlace).slice(0,40):[]}catch{return []}}
export function samePlace(a,b){return a&&b&&Math.abs(a.lng-b.lng)<0.00001&&Math.abs(a.lat-b.lat)<0.00001}
export function links(p,start){if(!safePlace(p))return null;const url=new URL('https://www.google.com/maps/dir/');url.searchParams.set('api','1');url.searchParams.set('destination',p.lat.toFixed(5)+','+p.lng.toFixed(5));if(start&&validCoord(start.lng,start.lat))url.searchParams.set('origin',start.lat.toFixed(5)+','+start.lng.toFixed(5));return {directions:url.href,osm:'https://www.openstreetmap.org/?mlat='+p.lat.toFixed(5)+'&mlon='+p.lng.toFixed(5)+'#map=16/'+p.lat.toFixed(5)+'/'+p.lng.toFixed(5)};}

// Prefer real translated labels; keep the mapped name when no translation exists.
export function mapLabelExpression(locale){
 const fields=locale==='km'?['name:km','name:nonlatin','name','name_en','name:en','name:latin']:['name:en','name_en','name:latin','name','name:nonlatin'];
 return ['coalesce',...fields.map(field=>['get',field]),''];
}
