(()=>{
 function audio(){
   const a=window.g_WebAudioContext;
   if(a && ['suspended','interrupted'].includes(a.state))a.resume().catch(()=>{});
 }
 for(const event of ['pointerup','touchend','keydown'])addEventListener(event,audio,true);
 let pad;
 try{pad=parent.dmControls}catch{}
 if(!pad)return;
 addEventListener("pointerup",()=>pad.activate(),true);
 window.dmAudio=audio;
 window.dmPause=()=>{
   const key=window.global?.gmldm_keys?.[7];
   if(key){keyboard_key_press(key);setTimeout(()=>keyboard_key_release(key),100)}
 };
 window.gml_Script_dm_pad_render=()=>{};
 window.gml_Script_dm_pad_poll=player=>{
   player.gmldm_pad_on=false;
   pad.poll(player.gmldm_pad_keys);
 };
 const frame=window._LE3;
 if(typeof frame==='function')window._LE3=function loop(){
   if(pad.stopped()){requestAnimationFrame(loop);return}
   return frame.apply(this,arguments);
 };
 document.addEventListener('contextmenu',e=>e.preventDefault());
})();
