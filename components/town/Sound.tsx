'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';

// A small synthesized soundscape. No microphone, external recording or autoplay.
export function Sound({district,km,onIcon,offIcon}:{district:number;km:boolean;onIcon:ReactNode;offIcon:ReactNode}){
 const [on,toggle]=useState(false),[error,fail]=useState(false);
 const engine=useRef<AudioContext|null>(null);
 async function press(){
   if(on){toggle(false);return;}
   try{
     const ctx=engine.current??new AudioContext();
     engine.current=ctx;
     await ctx.resume();
     if(ctx===engine.current){fail(false);toggle(true);}
   }catch{fail(true);}
 }
 useEffect(()=>()=>{void engine.current?.close();engine.current=null;},[]);
 useEffect(()=>{
   const ctx=engine.current;if(!ctx)return;
   if(!on){void ctx.suspend();return;}
   const output=ctx.createGain();output.gain.value=.14;output.connect(ctx.destination);
   const stream=ctx.createBufferSource(),buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
   const data=buf.getChannelData(0);
   for(let j=0;j<data.length;j++)data[j]=(Math.random()-.5)*.42;
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=[620,320,430][district];
   stream.buffer=buf;stream.loop=true;stream.connect(filter).connect(output);stream.start();
   const chirp=()=>{
     if(document.hidden)return;
     const start=ctx.currentTime+.1;
     for(let j=0;j<3;j++){
       const t=start+j*.22,osc=ctx.createOscillator(),env=ctx.createGain();
       const freq=district===1?[523,659,784][j]:district===2?1700+200*j:390+Math.random()*470;
       osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(freq*(district===2?1.45:1.04),t+.13);
       env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.075,t+.02);env.gain.exponentialRampToValueAtTime(.0001,t+(district===1?1.2:.25));
       osc.connect(env).connect(output);osc.start(t);osc.stop(t+1.3);
     }
   };
   const visibility=()=>{if(document.hidden)void ctx.suspend();else void ctx.resume();};
   document.addEventListener('visibilitychange',visibility);visibility();chirp();const timer=setInterval(chirp,6500);
   return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility);stream.stop();output.disconnect();};
 },[on,district]);
 return <button onClick={press} aria-pressed={on}>{on?onIcon:offIcon}{error?(km?'គ្មានសំឡេង':'Audio unavailable'):on?(km?'បិទសំឡេង':'Mute'):(km?'សំឡេង':'Sound')}</button>;
}
