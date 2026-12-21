'use client';
import {useRef,useState} from 'react';
import {replaceSelection} from '@/lib/everyday';
import {Copy,downloadText,Panel,type T} from './shared';
const groups=[
 {en:'Consonants',km:'ព្យញ្ជនៈ',chars:Array.from('កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ')},
 {en:'Independent vowels',km:'ស្រៈពេញតួ',chars:Array.from('ឥឦឧឩឪឫឬឭឮឯឰឱឳ')},
 {en:'Dependent vowels',km:'ស្រៈនិស្ស័យ',chars:Array.from('ាិីឹឺុូួើឿៀេែៃោៅ')},
 {en:'Signs and punctuation',km:'សញ្ញា និងវណ្ណយុត្តិ',chars:Array.from('ំះៈ៉៊់៌៍៎៏័៑។៕៖ៗ៘៙៚')},
 {en:'Numbers',km:'លេខ',chars:Array.from('០១២៣៤៥៦៧៨៩')},
];
const mark=/^[\u17b6-\u17d3]$/;
export function KhmerKeyboard({t}:{t:T}){
 const [value,setValue]=useState(''),[subscript,setSubscript]=useState(false);
 const field=useRef<HTMLTextAreaElement>(null);const cursor=useRef({start:0,end:0});
 const remember=()=>{if(field.current)cursor.current={start:field.current.selectionStart,end:field.current.selectionEnd};};
 const edit=(insert:string,backspace=false)=>{const {text,caret}=replaceSelection(value,cursor.current.start,cursor.current.end,insert,backspace);setValue(text);cursor.current={start:caret,end:caret};requestAnimationFrame(()=>field.current?.setSelectionRange(caret,caret));};
 const letter=(s:string,index:number)=>{edit(subscript&&index===0?'្'+s:s);if(subscript)setSubscript(false);};
 const step=['','ខ','ខ្ម','ខ្មែ','ខ្មែរ'].indexOf(value);
 const next=step===0?'ខ':step===1?subscript?'ម':'្':step===2?'ែ':step===3?'រ':''
 return <Panel><h2>{t('Compose Khmer Unicode text','តែងអត្ថបទខ្មែរយូនីកូដ')}</h2>
 <p role="status">{t('Practice word','ពាក្យហាត់')} · ខ្មែរ　{step===4?'✓':next?t('Next','បន្ទាប់')+' · '+(next==='្'?t('Subscript','ជើង'):next):''}</p>
 <label>{t('Your text','អត្ថបទរបស់អ្នក')}<textarea className="everyday-khmer-text" ref={field} rows={5} lang="km" value={value} onChange={e=>{setValue(e.target.value);remember()}} onSelect={remember}/></label>
 <div className="everyday-actions"><button style={next==='្'?{outline:'3px solid #e89630'}:undefined} aria-pressed={subscript} onClick={()=>setSubscript(v=>!v)}>{t('Next consonant as subscript','ព្យញ្ជនៈបន្ទាប់ជាជើងអក្សរ')} (្)</button><button onClick={()=>edit(' ')}>{t('Space','ចន្លោះ')}</button><button onClick={()=>edit('\n')}>{t('New line','បន្ទាត់ថ្មី')}</button><button disabled={!value} onClick={()=>edit('',true)}>{t('Backspace','លុបមួយតួ')}</button><button onClick={()=>{setValue('');setSubscript(false);cursor.current={start:0,end:0}}}>{t('Clear text','លុបអត្ថបទ')}</button></div>
 <p>{t('Choose a consonant, then a vowel or sign. To add a subscript, select the subscript button and then the next consonant. Tap in the text to move the insertion point.','ជ្រើសព្យញ្ជនៈ បន្ទាប់មកស្រៈ ឬសញ្ញា។ ដើម្បីបន្ថែមជើងអក្សរ ជ្រើសប៊ូតុងជើងអក្សរ រួចព្យញ្ជនៈបន្ទាប់។ ចុចក្នុងអត្ថបទដើម្បីផ្លាស់ទីកន្លែងបញ្ចូល។')}</p>
 {groups.map((g,i)=><section key={g.en} className="everyday-key-group"><h3>{t(g.en,g.km)}</h3><div className="everyday-keys">{g.chars.map(c=><button key={c} style={next===c?{outline:'3px solid #e89630'}:undefined} lang="km"  type="button" onClick={()=>letter(c,i)} aria-label={t('Insert','បញ្ចូល')+' '+(mark.test(c)?'◌':'')+c}>{mark.test(c)?'◌'+c:c}</button>)}</div></section>)}
 <div className="everyday-actions"><Copy value={value} t={t}/><button disabled={!value} className="primary" onClick={()=>downloadText(value,'khmer-one-khmer-text.txt')}>{t('Download text','ទាញយកអត្ថបទ')}</button></div>
 <p>{t('This character palette is not a system-wide keyboard or spell checker. You can also type directly into the text box.','ក្ដារតួអក្សរនេះមិនមែនជាក្ដារចុចប្រព័ន្ធទាំងមូល ឬឧបករណ៍ពិនិត្យអក្ខរាវិរុទ្ធទេ។ អ្នកក៏អាចវាយដោយផ្ទាល់ក្នុងប្រអប់អត្ថបទបាន។')}</p>
 <a href="https://keyman.com/keyboards/khmer_angkor" target="_blank" rel="noreferrer">{t('Install a system Khmer keyboard (Keyman)','ដំឡើងក្ដារចុចខ្មែរសម្រាប់ប្រព័ន្ធ (Keyman)')}</a>
 </Panel>;
}
