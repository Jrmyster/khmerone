'use client';

import {useEffect, useRef} from 'react';

export function RasmeySky(){
  const sky=useRef<HTMLSpanElement>(null);
  // Align the fixed sky with the initial gap between the banner and the cards.
  // Only layout changes trigger measurement, so scrolling leaves the sky still.
  useEffect(()=>{
    const field=sky.current;
    const heading=document.querySelector('.category-browser-heading');
    if(!field||!heading)return;
    const place=()=>{
      const box=heading.getBoundingClientRect();
      const gap=parseFloat(getComputedStyle(heading).paddingBottom);
      const center=box.bottom+window.scrollY-(gap||box.height)/2;
      field.style.setProperty('--sky-center',Math.round(center)+'px');
    };
    place();
    const observer=new ResizeObserver(place);
    observer.observe(heading);
    document.querySelectorAll('.directory-intro,.directory-search,.portal-bar').forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  },[]);
  return <span ref={sky} className="gw-mascot-sky" aria-hidden="true">
    <span className="gw-starlight">
      {Array.from({length:40},(_,i)=><i key={i} style={{
        left:((i*37+7)%100)+'%',top:((i*i*11+i*23+13)%97)+'%',
        animationDelay:-(i%13)*.37+'s',animationDuration:(3+i%5*.7)+'s'
      }}/>)}
    </span>
    <span className="gw-rasmey"/>
  </span>;
}
