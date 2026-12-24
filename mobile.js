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
 let mobile=false;try{mobile=!!parent.dmControls}catch{}
 const tracks=new Set(["mus/AUDIO_DARKNESS.ogg", "mus/AUDIO_DEFEAT.ogg", "mus/AUDIO_DRONE.ogg", "mus/AUDIO_STORY.ogg", "mus/acid_tunnel.ogg", "mus/battle.ogg", "mus/berdly_chase.ogg", "mus/blue_flower.ogg", "mus/castletown.ogg", "mus/castletown_empty.ogg", "mus/coolbeat.ogg", "mus/cyber.ogg", "mus/cyber_shop.ogg", "mus/cybercity.ogg", "mus/cybercity_old.ogg", "mus/cyberhouse.ogg", "mus/cybershop_christmas.ogg", "mus/dogcheck.ogg", "mus/field_of_hopes_insaneintherain_intro.ogg", "mus/field_of_hopes_insaneintherain_loop.ogg", "mus/hip_shop.ogg", "mus/kingboss.ogg", "mus/lancer.ogg", "mus/legend.ogg", "mus/mansion.ogg", "mus/menu.ogg", "mus/mus_birdnoise.ogg", "mus/noelle_normal.ogg", "mus/queen.ogg", "mus/queen_car_radio.ogg", "mus/rouxls_battle.ogg", "mus/rudebuster_boss.ogg", "mus/ruruskaado.ogg", "mus/shop1.ogg", "mus/town.ogg"]);
 const local=/^(?:deltamade_navidad26_[012]_[01]|dm10_(?:keys|mix)|dm9_keys|dm44_settings)\.ini$/;
 const exists=window.file_exists,readIni=window._cH;
 if(typeof exists==='function'&&typeof window._ny==='function'){
   window.file_exists=function(name){
     if(mobile && tracks.has(name))return true;
     if(typeof name==="string"&&local.test(name)&&(mobile||name.startsWith("deltamade_navidad26_")))return !!window._ny(name,true);
     return exists.apply(this,arguments);
   };
   if(typeof readIni==='function')window._cH=function(name,useLocal){
     if(useLocal===false&&local.test(name)&&(mobile||name.startsWith("deltamade_navidad26_")))return null;
     return readIni.apply(this,arguments);
   };
 }
 if(!mobile)return;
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

// DELTAMADE · Aceleración del dibujo en móviles. No interviene en Step.
(()=>{
 try {if(!parent.dmControls)return} catch{return}
 if(typeof window.gml_Script_duo_stage!=='function'||typeof window.gml_Script_dm_wave_telegraph!=='function')return;
 function box(x,y,w,h,c){
   draw_set_color(c);
   draw_rectangle(x,y,x+w-1,y+h-1,false);
 }
 const originalBox=window.gml_Script_dm_box;
 window.gml_Script_dm_box=function(p,o,x,y,w,h,c){
   if(p && p.gmldm_note_data && typeof x==='number' && typeof y==='number' &&
      typeof w==='number' && typeof h==='number')return box(x,y,w,h,c);
   return originalBox.apply(this,arguments);
 };
 const sky=window.gml_Script_dm_sky;
 let stars,moon,towers,bands;
 function init(){
   bands=[];stars=[];moon=[];towers=[];
   for(let j=0;j<12;j++)bands.push(merge_color(2230537,8535652,j/12));
   for(let j=0;j<85;j++)stars.push([(67*j+j*j*3)%640,37*j%159]);
   for(let r=-23;r<=23;r+=2)moon.push([r,round(Math.sqrt(576-r*r))]);
   for(let n=0;n<=21;n++)towers.push(93+Math.floor(29*Math.sin(n*7.7)));
 }
 window.gml_Script_dm_sky=function(p,o,shift){
   if(shift!==0||p.gmlmode!=='native')return sky.apply(this,arguments);
   if(!bands)init();
   box(0,0,640,480,2230537);
   for(let j=0;j<12;j++)box(0,16*j,640,16,bands[j]);
   for(let j=0;j<85;j++){
     const pt=stars[j];
     if(j%13===0)gml_Script_dm_spark(p,o,pt[0],pt[1],16760794,3+round(Math.sin(p.gmlsky_t*.04+j)));
     else box(pt[0],pt[1],2,2,13406623);
   }
   for(let i=0;i<moon.length;i++){
     const r=moon[i][0],w=moon[i][1];
     box(551-w,40+r,2*w,2,11656959);box(562-w,34+r,2*w,2,4528421);
   }
   for(let i=0;i<towers.length;i++){
     const x=i*30,y=towers[i];
     box(x,y,25,181-y,4725537);box(x+3,y-6,18,6,4725537);
     box(x+7,y-14,10,9,4725537);box(x+11,y-25,2,13,4725537);
     if(i%3===0)box(x+10,y+7,4,10,11376606);
   }
   draw_set_color(4725537);
 };
 const tiles=[];
 for(let r=0;r<6;r++){
   const y=218+r*9+2*r*r,w=42+12*r;
   for(let j=-1;j<17;j++){
     const x=320+(j-7)*w+(r%2)*Math.floor(w/2);
     if(x+w<0||x>=640)continue;
     tiles.push(x,y,w-3,7+4*r,(j+r)%3===0?4136999:3743009);
   }
 }
 window.gml_Script_duo_stage=function(p,o){
   const f=p.gmldm_foe,tint=f===0?6243112:f===1?4796240:5777721,rim=f===0?10917986:f===1?8418747:12548510;
   const scroll=Math.floor(p.gmlsky_t/3);
   for(let k=0;k<5;k++)for(let j=0;j<6;j++)box((j*119+k*37+scroll)%640,190+k*6,17+k*3,2,8278374);
   box(0,215,640,112,3086105);box(0,215,640,3,tint);
   for(let i=0;i<tiles.length;i+=5){
     const x=tiles[i],y=tiles[i+1],w=tiles[i+2];
     box(x,y,w,tiles[i+3],tiles[i+4]);box(x+3,y,w-6,2,tint);
   }
   for(let i=0;i<3;i++){
     const x=i===0?36:i===1?22:462,w=i===0?150:i===1?166:144;
     const y=i===2?229:global.gmlheromakey[i]+(i===0?74:92);
     const mid=i===2?536:global.gmlheromakex[i]+(i===0?30:28);
     const drop=i===0?61:18,brick=Math.floor((w-16)/4),half=i===2?43:27;
     box(x+7,y+7,w-14,drop,2626579);
     for(let j=0;j<4;j++){
       const b=x+10+j*brick;
       box(b,y+10,brick-4,drop-6,3940388);box(b,y+11,3,drop-9,tint);
     }
     for(let j=-3;j<=3;j++){
       const cut=Math.abs(j)*6;
       box(x+cut,y+j*4-2,w-2*cut,4,j===3?rim:tint);
     }
     box(x+20,y-14,w-40,2,rim);box(x+3,y+3,27,2,rim);box(x+w-31,y-6,17,2,rim);
     box(mid-half,y-2,half*2,5,3216921);box(mid-half+7,y-4,half*2-14,8,2954519);
     if(i<2)box(mid-14,y-2,28,4,2100237);
   }
   if(p.gmldm_warn||p.gmldm_hit>0)for(let h=-1;h<=1;h+=2)
     gml_Script_dm_spark(p,o,536+h*73,116+round(7*Math.sin(p.gmlsky_t*.38)),p.gmldm_hit>0?16777215:8430847,7);
 };
 // Solo avisos. Muestreo con la función del juego y coordenadas sin escalar.
 const previews=new WeakMap();
 function build(p,o,g){
   const data={kind:g.gmlkind,a:g.gmla,b:g.gmlb,side:g.gmlside,ttl:g.gmlttl,wait:g.gmlwait,rate:g.gmlrate,dots:[]};
   const dots=data.dots;
   let alpha=-1,first=true;
   if(g.gmlkind===7||g.gmlkind===17||g.gmlkind===18){
     gml_Script_dm_path_sample(p,o,g,1.68);
     if(Math.abs(g.gmlpx-320)<124&&Math.abs(g.gmlpy-182)<72)dots.push(g.gmlpx-2,g.gmlpy-2,5,5,g.gmltint,-1);
   }
   if(g.gmlkind===20){
     gml_Script_dm_path_sample(p,o,g,.92);
     dots.push(g.gmlpx-4,g.gmlpy,9,2,16774274,-1,g.gmlpx,g.gmlpy-4,2,9,16774274,-1);
   }
   for(let i=0;i<12;i++){
     const t=i*.16;
     if(t>(g.gmlttl-g.gmlwait)*g.gmlrate)break;
     gml_Script_dm_path_sample(p,o,g,t);
     const x=round(g.gmlpx),y=round(g.gmlpy);
     if(x<196||x>444||y<112||y>252)continue;
     if(first){
       alpha=g.gmlwait>0?.58:.94;
       dots.push(x-3,y,7,1,g.gmltint,alpha,x,y-3,1,7,g.gmltint,-1);
       first=false;
     }else dots.push(x-1,y-1,2,2,g.gmltint,(g.gmlwait>0?.45:.68)*(1-i/14));
   }
   data.tint=g.gmltint;data.x=g.gmlpx;data.y=g.gmlpy;
   previews.set(g,data);return data;
 }
 window.gml_Script_dm_wave_telegraph=function(p,o){
   const guides=p.gmldm_forecast;
   if(!guides||!guides.length)return;
   const prior=draw_get_alpha();
   for(let j=0;j<guides.length;j++){
     const g=guides[j];let d=previews.get(g);
     if(!d||d.kind!==g.gmlkind||d.side!==g.gmlside||d.a!==g.gmla||d.b!==g.gmlb||
        d.ttl!==g.gmlttl||d.rate!==g.gmlrate||d.wait!==g.gmlwait||d.tint!==g.gmltint||
        d.x!==g.gmlpx||d.y!==g.gmlpy)d=build(p,o,g);
     const v=d.dots;
     for(let n=0;n<v.length;n+=6){
       if(v[n+5]>=0)draw_set_alpha(v[n+5]);
       box(round(320+(v[n]-320)*p.gmldm_sx),round(182+(v[n+1]-182)*p.gmldm_sy),v[n+2],v[n+3],v[n+4]);
     }
   }
   draw_set_alpha(prior);
 };
})();

// Selector de partidas · PC y móvil
(()=>{
 const draw=window.gml_Script_book_files_draw;
 const check=window.gml_Script_book_unreadable;
 const step=window.gml_Script_book_files_step;
 const latest=window.gml_Script_dm_latest;
 if(![draw,check,step,latest].every(f=>typeof f==='function'))return;
 let rendering=null;
 let labels=new WeakMap();
 // Reutilizar exclusivamente la etiqueta visual. Confirmar siempre vuelve a leer.
 window.gml_Script_book_files_draw=function(p,o){
   watch(p);
   const prev=rendering;
   rendering=p;
   try{return draw(p,o)}finally{rendering=prev}
 };
 window.gml_Script_book_unreadable=function(p,o,i){
   if(rendering!==p)return check(p,o,i);
   let list=labels.get(p);
   if(!list){list=[];labels.set(p,list)}
   if(list[i]===undefined){
     // Las partidas web son locales. El pintado nunca necesita una petición HEAD.
     const prefix='deltamade_navidad26_'+i+'_';
     list[i]=typeof window._ny==='function'
       ? !!(window._ny(prefix+'0.ini',true)||window._ny(prefix+'1.ini',true))
       : check(p,o,i);
   }
   return list[i];
 };
 window.gml_Script_dm_latest=function(p,o,i){
   labels.delete(p);
   return latest(p,o,i);
 };
 addEventListener("storage",()=>{labels=new WeakMap()});
 // Conservar flancos entre Steps, solo en la lista visible.
 let owner=null,kind=-1;
 const pending=[];
 const reset=()=>{pending.length=0};
 function watch(p){
   if(owner!==p||kind!==p.gmlrecord_kind)reset();
   owner=p;kind=p.gmlrecord_kind;
 }
 function ready(){
   return owner?.gmlmode==='records'&&kind===owner.gmlrecord_kind&&
     (kind===0||kind===1)&&!document.hidden&&!global.gmldm_wait_release&&
     !global.gmlkbdBlocked&&window_has_focus();
 }
 function enqueue(i){
   if(!ready())return;
   if(i===5)reset();
   if(pending.length<8)pending.push(i);
 }
 window.dmSlotMove=enqueue;
 window.dmSlotReset=reset;
 addEventListener('blur',reset);
 document.addEventListener('visibilitychange',reset);
 addEventListener('keydown',e=>{
   if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||!ready())return;
   const a=global.gmldm_keys,k=e.keyCode||e.which;
   if(a&&k)for(const i of [5,4,0,2])
     if(k===a[i]||k===a[i+8]){enqueue(i);break}
 },true);
 window.gml_Script_book_files_step=function(p,o,ok,back,axis){
   watch(p);
   if(!ready())reset();
   if(pending.length){
     // La entrada nativa y el evento del navegador representan el mismo toque.
     if(back)reset();
     else{
       if(ok&&!pending.includes(4)&&!pending.includes(5))enqueue(4);
       const i=pending.shift();
       back=i===5;ok=i===4;axis=i===0?1:i===2?-1:0;
     }
   }else if(!ok&&!back&&!axis&&!global.gmldm_wait_release&&!global.gmlkbdBlocked&&window_has_focus()){
     const a=global.gmldm_keys;
     const tap=k=>k>0&&keyboard_check_pressed(k)&&!keyboard_check(k);
     const hit=i=>a&&(tap(a[i])||tap(a[i+8]));
     if(hit(5))back=true;
     else if(hit(4))ok=true;
     else axis=Number(hit(0))-Number(hit(2));
   }
   if(ok||back){reset();labels.delete(p)}
   try{return step(p,o,ok,back,axis)}
   finally{
     if(p.gmlmode!=='records'||kind!==p.gmlrecord_kind){reset();owner=null}
   }
 };
})();
