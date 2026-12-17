(function(){
'use strict';
const canvas=document.querySelector('canvas#canvas')||document.querySelector('canvas');
if(!canvas)return;
const style=document.createElement('style');
style.textContent=`
html, body {background:#08081a!important;margin:0!important;width:100%!important;height:100%!important;overflow:hidden!important;overscroll-behavior:none}
.dm45-stage {position:fixed!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;transform:none!important;display:grid!important;place-items:center!important;background:#08081a!important}
canvas.dm45 {display:block!important;position:static!important;transform:none!important;outline:none!important;margin:0!important;border:0!important;padding:0!important;object-fit:contain;image-rendering:pixelated;touch-action:none;user-select:none}
`;
document.head.appendChild(style);
canvas.parentElement.classList.add('dm45-stage');
canvas.classList.add('dm45');
function fit(){
 const unit=Math.min(innerWidth/4,innerHeight/3);
 canvas.style.setProperty('width',unit*4+'px','important');
 canvas.style.setProperty('height',unit*3+'px','important');
}
fit();
for(const event of ['load','resize','orientationchange','pageshow'])window.addEventListener(event,fit);
document.addEventListener('fullscreenchange',fit);
const held=new Map();
window.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyX','KeyC','KeyM'].includes(e.code)){
  held.set(e.code,e);e.preventDefault();
 }
},true);
window.addEventListener('keyup',e=>held.delete(e.code),true);
function release(){
 for(const e of Array.from(held.values())){
  const up=new KeyboardEvent('keyup',{code:e.code,key:e.key,bubbles:true,keyCode:e.keyCode,which:e.which});
  (e.target||canvas).dispatchEvent(up);
 }
 held.clear();
}
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release();else fit();});
})();
