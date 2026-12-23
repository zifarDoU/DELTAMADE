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

// DELTAMADE · Solo en el mando táctil. Mantener el almacenamiento de GameMaker.
(()=>{
 try{if(!parent.dmControls)return}catch{return}
 const tracks=new Set(["mus/AUDIO_DARKNESS.ogg", "mus/AUDIO_DEFEAT.ogg", "mus/AUDIO_DRONE.ogg", "mus/AUDIO_STORY.ogg", "mus/acid_tunnel.ogg", "mus/battle.ogg", "mus/berdly_chase.ogg", "mus/blue_flower.ogg", "mus/castletown.ogg", "mus/castletown_empty.ogg", "mus/coolbeat.ogg", "mus/cyber.ogg", "mus/cyber_shop.ogg", "mus/cybercity.ogg", "mus/cybercity_old.ogg", "mus/cyberhouse.ogg", "mus/cybershop_christmas.ogg", "mus/dogcheck.ogg", "mus/field_of_hopes_insaneintherain_intro.ogg", "mus/field_of_hopes_insaneintherain_loop.ogg", "mus/hip_shop.ogg", "mus/kingboss.ogg", "mus/lancer.ogg", "mus/legend.ogg", "mus/mansion.ogg", "mus/menu.ogg", "mus/mus_birdnoise.ogg", "mus/noelle_normal.ogg", "mus/queen.ogg", "mus/queen_car_radio.ogg", "mus/rouxls_battle.ogg", "mus/rudebuster_boss.ogg", "mus/ruruskaado.ogg", "mus/shop1.ogg", "mus/town.ogg"]);
 const local=/^(?:deltamade_navidad26_[012]_[01]|dm10_(?:keys|mix)|dm9_keys|dm44_settings)\.ini$/;
 const exists=window.file_exists,readIni=window._cH;
 if(typeof exists==='function'&&typeof readIni==='function'&&typeof window._ny==='function'){
   window.file_exists=function(name){
     if(tracks.has(name))return true;
     if(typeof name==='string'&&local.test(name))return !!window._ny(name,true);
     return exists.apply(this,arguments);
   };
   window._cH=function(name,useLocal){
     if(useLocal===false&&local.test(name))return null;
     return readIni.apply(this,arguments);
   };
 }
 // Solo guardar las consultas del decorado durante Draw, nunca las de Step.
 const scenery=window.gml_Script_dm_scenery,blocked=window.gml_Script_dm_blocked;
 if(typeof scenery!=='function'||typeof blocked!=='function')return;
 const maps=new WeakMap();
 let drawing=null;
 window.gml_Script_dm_scenery=function(inst){
   const prev=drawing;
   drawing=inst;
   try{return scenery.apply(this,arguments)}finally{drawing=prev}
 };
 window.gml_Script_dm_blocked=function(inst,other,zone,x,y,lamps,open){
   if(drawing!==inst||lamps!==0||(zone!==0&&zone!==2&&zone!==5))
     return blocked.apply(this,arguments);
   const map=inst.gmldm_maps[zone];
   let entries=maps.get(map);
   if(!entries){entries=new Map();maps.set(map,entries)}
   const k=(x*1024+y)*2+(open?1:0);
   if(entries.has(k))return entries.get(k);
   const result=blocked.apply(this,arguments);
   if(entries.size<84)entries.set(k,result);
   return result;
 };
})();
