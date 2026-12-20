import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const loaders=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const sky=0x5de7f4,rose=0xff617b,amber=0xffb344,mint=0x39dbad,ink=0x182d50,ice=0xe2f5ff;
function construct(id,idx,state,lite){
  const root=new T.Group(),segments=lite?12:32;
  function part(geo,c,x,y,z){
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.58,metalness:.12}));
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  function box(c,x,y,z,w,h,d){return part(new T.BoxGeometry(w,h,d),c,x,y,z)}
  function ball(c,x,y,z,w,h=w,d=w){
    const m=part(new T.SphereGeometry(1,segments,segments),c,x,y,z);m.scale.set(w,h,d);return m
  }
  function tube(c,r,...points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return part(new T.TubeGeometry(curve,segments,r,lite?6:10,false),c,0,0,0)
  }
  function house(x,z,school=false){
    box(school?ice:0xffdc97,x,.55,z,1.4,1,1.1);
    for(const s of [-1,1]){
      box(school?0x28accd:0xf76546,x+s*.4,1.22,z,1,.12,1.42).rotation.z=-s*.51;
      box(ink,x+s*.45,.66,z+.56,.24,.3,.03);
    }
    box(0x345093,x,.37,z+.56,.36,.7,.04);
  }
  if(id==='body'){
    const on=i=>idx===i;
    for(const s of [-1,1]){
      ball(on(0)?0xff9085:0x944964,s*.62,-.45,0,.52,1.06,.57).rotation.z=s*.16;
      tube(0x79bce0,.09,[0,.82,0],[0,.21,0],[s*.52,-.28,.18]);
      tube(0x349add,.052,[0,-.52,.59],[s*.27,-.23,.65],[s*.6,-.3,.51]);
      tube(rose,.045,[s*.64,-.6,.56],[s*.27,-.64,.69],[.12,-.78,.77]);
      for(let n=0;n<8;n++){
        const a=n*Math.PI/4;
        ball(on(2)?0xffb37b:0xb67ea9,s*(.33+.14*Math.cos(a)),1.68+.35*Math.sin(a),.32*Math.cos(a),.36,.26,.29)
      }
      ball(on(2)?0xffbb8a:0xc58ab3,s*.32,1.7,0,.4,.48,.58);
    }
    const heart=on(1)?0xff244d:0xbf2046;
    ball(heart,.09,-.82,.67,.32,.49,.32).rotation.z=.48;
    ball(heart,.26,-.74,.66,.23,.32,.28);
    tube(rose,.065,[.12,-.56,.78],[.28,-.05,.69],[.21,.52,.29],[.18,1.38,.28]);
    tube(0x47b4ff,.06,[-.16,1.37,.27],[-.23,.27,.31],[-.18,-.46,.72]);
    root.traverse(m=>{if(m.isMesh&&((on(0)&&m.position.y>1)||(on(2)&&m.position.y<0)||(on(1)&&Math.abs(m.position.x)>.4))){m.material.transparent=true;m.material.opacity=.32}})
  }
  if(id==='computer'){
    const d=state[0]/100;
    box(0x145867,0,0,0,4,.15,3);
    for(let n=0;n<16;n++)box(0x3bbeb2,n*.22-1.6,.083,0,.016,.01,2.8);
    for(let n=0;n<6;n++)box(ink,-1.7+n*.33,.17,-1.17,.23,.22,.35);
    for(let n=0;n<3;n++)box(ice,-1.93,.2,n*.6-.4,.25,.27,.42);
    box(ink,-.55,.13,-.14,1.38,.17,1.25);
    box(idx===0?amber:ice,-.55,.3+d*1.8,-.14,1.15,.17,1.03);
    box(ink,-.55,.401+d*1.8,-.14,.73,.04,.59);
    for(let s=0;s<2;s++){
      const x=1.1+s*.4,y=.59+d*1.3;
      box(ink,x,.16,0,.19,.16,2.34);
      box(idx===1?amber:mint,x,y,0,.085,.71,2.2);
      for(let j=-3;j<=3;j++)box(ink,x+.06,y,j*.29,.055,.34,.18);
    }
    box(idx===2?amber:sky,-.32,.2+d*.82,1.05,1.95,.12,.55);
    for(let i=0;i<4;i++)box(ink,-.98+i*.43,.28+d*.82,1.05,.32,.07,.38);
  }
  if(id==='geometry'){
    const a=state[0]/3;
    const solid=part([()=>new T.BoxGeometry(a,a,a),()=>new T.SphereGeometry(a,segments,segments),()=>new T.CylinderGeometry(a,a,4/3,segments)][idx](),[0xb098ff,sky,mint][idx],0,0,0);
    solid.material.transparent=true;solid.material.opacity=.8;
    root.add(new T.LineSegments(new T.EdgesGeometry(solid.geometry,idx===1?2:18),new T.LineBasicMaterial({color:ice,transparent:true,opacity:.38})));
    const len=idx? a:a/2;
    const ends=idx?[[0,0,0],[len,0,0]]:[[-len,-len,len],[len,-len,len]];
    const measure=tube(amber,.026,...ends);
    measure.material.depthTest=false;measure.material.transparent=true;measure.renderOrder=2;
    for(const point of ends){
      const marker=ball(amber,...point,.061);
      marker.material.depthTest=false;marker.material.transparent=true;marker.renderOrder=3;
    }
  }
  if(id==='flight'&&idx===1){
    const shape=new T.Shape();shape.moveTo(-1,0);shape.bezierCurveTo(-1,.45,.35,.22,1,0);shape.bezierCurveTo(.26,.03,-1,-.21,-1,0);
    part(new T.ExtrudeGeometry(shape,{depth:3.4,bevelEnabled:false}),sky,0,0,-1.7);
    for(let n=0;n<5;n++){
      const y=.55+n*.11;
      tube(ice,.012,[-2,y,0],[-.5,y+.23,0],[.6,y+.1,0],[2,y,0]);
    }
    const h=state[0]**2/500;
    box(amber,0,.37+h/2,.95,.065,h,.065);
    part(new T.ConeGeometry(.14,.26,12),amber,0,.47+h,.95);
  }
  if(id==='flight'&&idx===2){
    for(const s of [-1,1])ball(0xcc8051,s*.85,0,0,1,.21,.088).rotation.x=s*.55;
    ball(ice,0,0,0,.23,.23,.38);ball(amber,0,0,.32,.105);
  }
  if(id==='village'){
    for(let i=0;i<12;i++){
      const x=(i%4-1.5)*1.65,z=(Math.floor(i/4)-1)*1.62;
      const home=i<state[0],field=i>=state[0]&&i<state[0]+state[1];
      box(home?0x659575:field?0xd0b455:0x308564,x,-.12,z,1.59,.27,1.56);
      if(home)house(x,z);
      else if(field)for(let k=-2;k<=2;k++)box(0x97d643,x+k*.29,.08,z,.14,.16,1.34);
      else for(const s of [-1,1]){
        box(0x85452b,x+.28*s,.41,z+.25*s,.12,.82,.12);
        ball(s===1?mint:0x85ba44,x+.28*s,.92,z+.25*s,.42,.61,.42)
      }
    }
    box(0x209dcc,0,-.1,2.77,6.54,.15,.62);
  }
  if(id==='solar'&&idx===0){
    for(let n=0;n<state[0];n++){
      const x=(n%3-1)*1.65,z=Math.floor(n/3)*1.55;
      box(ice,x,.5,z,1.55,.11,1.26);
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box(0x275cc8,x+i*.296,.578,z+j*.38,.27,.05,.34);
      box(ink,x,.21,z,.13,.54,.16);
    }
  }
  if(id==='solar'&&idx===1){
    box(ink,0,0,0,2.3,1.42,1.1);
    for(const s of [-1,1])box(s===1?rose:sky,s*.76,.81,0,.32,.23,.3);
    for(let n=0;n<5;n++)box(n<Math.min(5,Math.floor(state[0]*state[1]*.24))?mint:0x395475,n*.39-.78,0,.56,.32,.7,.05)
  }
  if(id==='tomorrow'&&idx!==2){
    box(0x2084af,0,-.19,0,4.2,.17,2.7);
    box(0x9baec5,0,-.04,0,3.7,.16,2.1);
    if(idx===0){house(-.81,0,true);house(.81,0,true)}
    else{
      part(new T.CylinderGeometry(.55,.55,1.58,segments),sky,.83,.86,0);
      box(mint,-.83,.43,0,.9,.74,.8);
      tube(ice,.1,[-1.95,-.23,0],[-1.84,.48,0],[-.85,.49,0]);
      tube(amber,.09,[-.81,.55,0],[-.66,1.5,0],[.2,1.88,0],[.83,1.6,0]);
    }
    for(let j=0;j<state[idx];j++)ball(amber,-1.2+j*.8,.18,.93,.09)
  }
  return root
}

export function viewer(host,lite){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.01,100);
  const renderer=new T.WebGLRenderer({antialias:!lite,alpha:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(lite?1:Math.min(devicePixelRatio,1.75));
  host.append(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;controls.minDistance=1.7;controls.maxDistance=13;
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
  scene.add(new T.HemisphereLight(0xfff8fb,0x8aaeff,1.85));
  for(const [x,y,z,c] of [[4,5,4,0xfff5df],[-4,2,-2,0x75dfff]]){
    const light=new T.DirectionalLight(c,2.05);light.position.set(x,y,z);scene.add(light)
  }
  let model,token=0,angle,original;
  const fit=()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();draw()
  };
  new ResizeObserver(fit).observe(host);fit();
  function reset(){
    camera.position.copy(angle).normalize().multiplyScalar(5.45/Math.min(1,camera.aspect));controls.update();draw()
  }
  function dispose(group){
    group?.traverse(n=>{
      if(!n.isMesh&&!n.isLine)return;
      n.geometry.dispose();
      for(const m of [n.material].flat()){m.map?.dispose();m.dispose()}
    })
  }
  return {
    quality(light){renderer.setPixelRatio(light?1:Math.min(devicePixelRatio,1.75));fit()},
    async show(id,idx,state,file,keep=false){
      const turn=++token;
      const next=file?(await loaders.loadAsync('/atlas/models/'+file+'.glb')).scene:construct(id,idx,state,lite);
      if(turn!==token){dispose(next);return}
      if(model){scene.remove(model);dispose(model)}
      const bounds=new T.Box3().setFromObject(next),size=bounds.getSize(new T.Vector3());
      const center=bounds.getCenter(new T.Vector3());
      model=new T.Group();model.add(next);
      next.position.sub(center);
      const key=id+idx;
      if(!keep||!original||key!==original.key||id==="solar")original={key,scale:id==="geometry" ? .90 : (id==="museum"||id==="flight"?3.7:3.21)/size.length()};
      model.scale.setScalar(original.scale);
      if(id==='museum'&&idx===0)model.rotation.set(Math.PI/2,0,Math.PI/2+.22,'ZXY');
      scene.add(model);
      angle=new T.Vector3(...(id==='body'?[.1,.04,1]:id==='museum'&&idx===0?[.41,.16,1]:id==='computer'||id==='village'||id==='solar'?[.65,.95,1]:[.65,.42,1]));
      if(!keep)reset();
      draw()
    },
    control(action){
      if(!model)return;
      if(action==='reset')return reset();
      if(action==='left'||action==='right')camera.position.applyAxisAngle(new T.Vector3(0,1,0),action==='left'?-.32:.32);
      else camera.position.setLength(T.MathUtils.clamp(camera.position.length()*(action==='in'?.82:1.22),1.7,13));
      controls.update();draw()
    }
  }
}
