// Mantener el mando de GameMaker. Detectar también tabletas en modo escritorio.
(()=>{
 const poll=window.gml_Script_dm_pad_poll;
 if(typeof poll==='function'){
   const seen=new WeakSet();
   let touched=matchMedia('(pointer: coarse)').matches;
   window.addEventListener('touchstart',()=>{touched=true},{capture:true,passive:true,once:true});
   window.gml_Script_dm_pad_poll=function(player,other){
     if(touched && !seen.has(player)){
       player.gmldm_pad_on=true;
       seen.add(player);
     }
     return poll.call(this,player,other);
   };
 }
 function activate(){
   const audio=window.g_WebAudioContext;
   if(audio && (audio.state==='suspended'||audio.state==='interrupted')){
     audio.resume().catch(()=>{});
   }
 }
 for(const name of ['pointerup','touchend','keydown'])window.addEventListener(name,activate,true);
 document.addEventListener('contextmenu',event=>event.preventDefault());
})();
