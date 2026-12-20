'use client';
import {useEffect,useState} from 'react';
import {secondsRemaining} from '@/lib/phase2';
import type {T} from './ToolFrame';
export function Countdown({initial=300,fixed=false,t}:{initial?:number;fixed?:boolean;t:T}){
 const [minutes,setMinutes]=useState(String(Math.floor(initial/60))),[seconds,setSeconds]=useState(String(initial%60)),[remaining,setRemaining]=useState(initial),[deadline,setDeadline]=useState<number|null>(null);
 const valid=Number.isInteger(Number(minutes))&&Number(minutes)>=0&&Number(minutes)<=120&&Number.isInteger(Number(seconds))&&Number(seconds)>=0&&Number(seconds)<60&&minutes!==''&&seconds!==''&&Number(minutes)*60+Number(seconds)>0;
 const preset=()=>fixed?initial:valid?Number(minutes)*60+Number(seconds):remaining;
 useEffect(()=>{if(deadline===null)return;const tick=()=>{const value=secondsRemaining(deadline,Date.now());setRemaining(value);if(value===0)setDeadline(null)};tick();const id=window.setInterval(tick,200);return()=>window.clearInterval(id)},[deadline]);
 const start=()=>{const value=remaining>0?remaining:preset();if(value>0){setRemaining(value);setDeadline(Date.now()+value*1000)}};
 const pause=()=>{if(deadline!==null)setRemaining(secondsRemaining(deadline,Date.now()));setDeadline(null)};
 const reset=()=>{setDeadline(null);setRemaining(preset())};
 return <div>{!fixed&&<><div className="phase2-fields"><label>{t('Minutes','នាទី')}<input type="number" min="0" max="120" value={minutes} disabled={deadline!==null} onChange={e=>setMinutes(e.target.value)}/></label><label>{t('Seconds','វិនាទី')}<input type="number" min="0" max="59" value={seconds} disabled={deadline!==null} onChange={e=>setSeconds(e.target.value)}/></label></div><div className="phase2-controls"><button disabled={!valid||deadline!==null} onClick={reset}>{t('Set timer','កំណត់ម៉ោង')}</button></div></>}
 <div className="phase2-countdown" role="timer" aria-label={t('Time remaining','ពេលនៅសល់')}>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</div>
 <div className="phase2-controls"><button className="primary" disabled={deadline!==null||(!valid&&!fixed&&remaining<=0)} onClick={start}>{t('Start / resume','ចាប់ផ្ដើម / បន្ត')}</button><button disabled={deadline===null} onClick={pause}>{t('Pause','ផ្អាក')}</button><button disabled={!fixed&&!valid} onClick={reset}>{t('Reset','កំណត់ឡើងវិញ')}</button></div>
 <p className="phase2-muted" role="status">{remaining===0?t('Time is up!','អស់ពេលហើយ!'):deadline!==null?t('Timer running','ម៉ោងកំពុងដំណើរការ'):t('Timer paused or ready','ម៉ោងផ្អាក ឬត្រៀមរួច')}</p></div>;
}
