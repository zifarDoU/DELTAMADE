(()=>{
'use strict';
const el=id=>document.getElementById(id);
const game=el('game'),body=document.body,stick=el('stick'),knob=el('knob'),full=el('full');
const touch=matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints>0 && /Android|iPhone|iPad|Mobile|Macintosh/i.test(navigator.userAgent));
const root=document.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;
const available=!!request && (document.fullscreenEnabled??document.webkitFullscreenEnabled??true);
const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
let portrait=false,loaded=false,firstTouch=true,manualExit=false,wasFull=false;
let bounds=null,owner=null,held=0,pulse=0;
const fingers=new Map();
const stopped=()=>portrait||document.hidden;
const focusGame=()=>{if(loaded&&!stopped())game.contentWindow.focus()};
function set(mask,bits){
 if(mask===15&&(bits&~held&5))game.contentWindow.dmSlotMove?.(bits&1?0:2);
 pulse|=bits&~held;
 held=(held&~mask)|bits;
}
function poll(keys){
 const input=stopped()?0:held|pulse;
 for(let i=0;i<7;i++) keys[i]=!!(input&(1<<i));
 pulse=0;
}
if(touch) window.dmControls={poll,stopped,activate(){if(firstTouch&&!stopped()){firstTouch=false;expand()}}};
function center(){
 bounds=null;owner=null;stick.classList.remove('live');knob.style.transform='';held&=~15;pulse&=~15;
}
function reset(){
 game.contentWindow.dmSlotReset?.();
 center();held=pulse=0;fingers.clear();
 for(const b of document.querySelectorAll('[data-key]'))b.classList.remove('live');
}
function move(e){
 const r=bounds||(bounds=stick.getBoundingClientRect()),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const dist=Math.hypot(x,y),k=Math.min(1,r.width*.218/(dist||1));
 knob.style.transform='translate('+x*k+'px,'+y*k+'px)';
 const bits=dist<r.width*.085?0:[2,3,1,9,8,12,4,6][(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8];
 // Mantener un toque breve hasta que GameMaker lea el mando.
 if(bits){
   const pending=pulse&15;
   pulse&=~15;set(15,bits);
   if(pending)pulse|=bits;
 }else held&=~15;
}
function begin(e){
 if(stopped()||e.button!==0)return;
 e.preventDefault();
 const b=e.currentTarget;
 if(b===stick && owner!==null)return;
 focusGame();b.setPointerCapture(e.pointerId);
 if(b===stick){owner=e.pointerId;b.classList.add('live');move(e)}
 else{fingers.set(e.pointerId,b);b.classList.add('live');const bit=1<<Number(b.dataset.key);set(bit,bit)}
}
function end(e){
 if(e.pointerId===owner&&e.type==="pointercancel") game.contentWindow.dmSlotReset?.();
 if(e.pointerId===owner){const tap=e.type==="pointerup"?pulse&15:0;center();pulse|=tap}
 const b=fingers.get(e.pointerId);
 if(!b)return;
 fingers.delete(e.pointerId);
 if(![...fingers.values()].includes(b)){
   const bit=1<<Number(b.dataset.key);held&=~bit;
   if(e.type==='pointercancel')pulse&=~bit;
   b.classList.remove('live');
 }
}
function expand(){
 if(!touch||portrait||!available||active()||manualExit)return;
 try{Promise.resolve(request.call(root)).catch(()=>{})}catch{}
}
function layout(){
 bounds=null;
 const w=body.clientWidth,h=body.clientHeight,was=portrait;
 if(!w||!h)return;
 portrait=touch&&h>=w;
 body.classList.toggle('touch',touch);
 body.classList.toggle('vertical',portrait);
 if(portrait){reset();firstTouch=true;manualExit=false;return}
 const side=touch?Math.min(w*.218,Math.max(116,Math.min(h*.34,184))):0;
 const scale=Math.min(h/480,(w-2*side)/640);
 const rail=(w-640*scale)/2;
 const d=Math.min(78,(rail-10)/2.42,h*.198);
 body.style.setProperty('--rail',rail+'px');
 body.style.setProperty('--d',d+'px');
 game.style.transform='translate(-50%,-50%) scale('+scale+')';
 if(!loaded||was){expand();if(!loaded){loaded=true;game.src='juego.html?v=pad26f'}else focusGame()}
}
function fullscreenChanged(){
 if(wasFull&&!active()&&!portrait)manualExit=true;
 wasFull=active();full.setAttribute('aria-label',wasFull?'Salir de pantalla completa':'Pantalla completa');
 layout();focusGame();
}
game.addEventListener('load',focusGame);
if(touch){
 full.hidden=!available;
 for(const b of [stick,...document.querySelectorAll('[data-key]')]){
   b.addEventListener('pointerdown',begin);
   for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,end);
 }
 stick.addEventListener('pointermove',e=>{if(e.pointerId===owner)move(e)});
 for(const b of [full,el('pause')])b.addEventListener('pointerdown',e=>e.preventDefault());
 full.onclick=()=>{
   firstTouch=false;
   if(active()){manualExit=true;(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
   else{manualExit=false;expand()}
   focusGame();
 };
 el('pause').onclick=()=>{focusGame();game.contentWindow.dmPause?.()};
 addEventListener('pointerup',e=>{
   if(stopped())return;
   game.contentWindow.dmAudio?.();
   if(firstTouch&&!full.contains(e.target)){firstTouch=false;expand()}
 },true);
 document.addEventListener('contextmenu',e=>e.preventDefault());
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,fullscreenChanged);
 document.addEventListener('visibilitychange',()=>{reset();if(!document.hidden)focusGame()});
 addEventListener('pagehide',reset);
 addEventListener('blur',reset);
 addEventListener('orientationchange',reset);
}
addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(body);
layout();
})();
