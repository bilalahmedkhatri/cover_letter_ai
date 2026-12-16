"use client";
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import './workspace-design.css';
export default function WorkspaceDesign({ children }: { children: ReactNode }) {
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{
  const host=ref.current;if(!host)return;
  const layer=document.createElement('div');layer.className='nl-ambient-layer';layer.setAttribute('aria-hidden','true');host.prepend(layer);
  const slots=[[14,25],[86,75],[14,75],[86,25]];
  const kinds=['curves','dots','email','letter'];
  const marks=kinds.map((kind,i)=>{const mark=document.createElement('i');mark.className='nl-ambient-mark nl-ambient-'+kind+(i>1?' nl-ambient-template':'');mark.style.left=slots[i][0]+'%';mark.style.top=slots[i][1]+'%';
   if(i>1){mark.innerHTML='<b class="nl-skeleton-heading"></b><b class="nl-skeleton-contact"></b><b class="nl-skeleton-rule"></b><b class="nl-skeleton-lines"><span></span><span></span><span></span></b><b class="nl-skeleton-lines"><span></span><span></span></b>'+(i===2?'<b class="nl-skeleton-send"></b>':'<b class="nl-skeleton-signature"></b>');}
   layer.append(mark);return mark;});
  const place=()=>marks.forEach((mark,i)=>{const ratio=i===3?1/.72:i===2?1/1.23:1;const d=Math.hypot(1,ratio),lw=host.clientWidth*.28,lh=host.clientHeight*.5;const travel=Math.max(0,Math.min(140,(lw-32-38*d)/.8,(lh-32-38*d)/.8));const width=Math.max(1,Math.min(i<2?230:i===3?118:148,(lw-32-.8*travel)/d,(lh-32-.8*travel)/d));mark.style.width=width+'px';mark.style.height=width*ratio+'px';mark.style.visibility=width<38?'hidden':'';mark.style.setProperty('--ambient-travel',travel+'px');});place();
  const observer=new ResizeObserver(place);observer.observe(host);
  const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const paths=[[[-8,6],[7,-6],[-4,-8]],[[7,-7],[-8,5],[5,8]],[[8,7],[-6,-8],[-8,3]],[[-7,-8],[8,6],[3,-7]]];
   marks.forEach((mark,i)=>{const p=paths[i],r=[-12,11,8,-9][i],s=i>1?.85:1;
    gsap.set(mark,{xPercent:-50,yPercent:-50,'--ambient-x':p[0][0]/20,'--ambient-y':p[0][1]/20,rotation:r});
    gsap.timeline({repeat:-1,delay:i*2.1}).fromTo(mark,{opacity:.24*s},{opacity:(i%2===0?.54:.44)*s,duration:3.1+i*.4}).to(mark,{'--ambient-x':p[1][0]/20,'--ambient-y':p[1][1]/20,rotation:-r*.7,duration:12.7+i*2.3,ease:'sine.inOut'},0).to(mark,{'--ambient-x':p[2][0]/20,'--ambient-y':p[2][1]/20,rotation:r*.6,duration:(12.7+i*2.3)*.71,ease:'sine.inOut'}).to(mark,{opacity:0,duration:3.7+i*.3}).set(mark,{'--ambient-x':p[0][0]/20,'--ambient-y':p[0][1]/20,rotation:r}).to({},{duration:.9+i*.61});
   });
  });
  return ()=>{mm.revert();observer.disconnect();layer.remove();};
 },[]);
 return <div className="nl ws-native"><section className="nl-ambient-host ws-native-stage" ref={ref}><div className="ws-native-content">{children}</div></section></div>;
}
