/* Music credits and playback. Track links are public listening pages.
 * The game never reads samples or streams from an external player. */
const Scorebook=(()=>{
 'use strict'
 const songs=[
   ["失落的第五聲部","鋼琴與撥奏弦樂","5c6fdb5a-1bc8-4e2c-847f-efedaccbd24c",228],
   ["失落的第五聲部","電子合成與低音","08de0945-1112-4eae-8714-de77e3604373",219],
   ["鹿鈴的答句","撥弦與木槌","e6a1899f-3fac-4c2a-b49d-923861e29b34",240],
   ["鹿鈴的答句","吉他與鋼琴","e2c11814-4800-40ae-9421-664527e54531",227],
   ["山心的十二下","暗色低音與金屬敲擊","3acf1a2e-42c0-48ec-8d4f-086e60d0713f",224],
   ["山心的十二下","合成器與木琴","b89d1640-8786-4b68-bcf5-27b34a8118d8",223],
   ["雙潮","鋼琴與長音","8ba91e66-2b8c-4eab-96f2-788c868dd2ef",255],
   ["雙潮","琴音與微光","d3de8807-cbe5-4ee1-9539-77b6b6e49596",271],
   ["三色熄火","弦樂、銅管與鼓","8455dee6-b2ce-47a8-8edb-cb00b4c2b2f8",257],
   ["三色熄火","長笛與豎琴","3d79f278-3c77-49f0-b532-a2952e85923d",256]
 ]
 const timings={
   choose:{"label":"音樂家入席","track":0,"file":"ost_choose","pad":0.1961224,"length":30.3952154,"volume":0.72,"once":false,"resume":true},
   event:{"label":"霧裡的旅人","track":1,"file":"ost_event","pad":0.1968934,"length":22.6562358,"volume":0.55,"once":false,"resume":true},
   shop:{"label":"銅錢跳舞","track":1,"file":"ost_shop","pad":0.1929025,"length":22.6931746,"volume":0.59,"once":false,"resume":true},
   rest:{"label":"餘燼與琴聲","track":3,"file":"ost_rest","pad":0.1941043,"length":31.0354875,"volume":0.52,"once":false,"resume":true},
   tune:{"label":"未解的樂句","track":7,"file":"ost_tune","pad":0.1934467,"length":28.8731746,"volume":0.27,"once":false,"resume":true},
   loot:{"label":"金葉散落","track":0,"file":"ost_loot","pad":0.1926077,"length":22.6466213,"volume":0.64,"once":false,"resume":true},
   won:{"label":"第五聲部","track":8,"file":"ost_won","pad":0,"length":16.2627211,"volume":0.82,"once":true,"resume":false},
   lost:{"label":"最後的月光","track":6,"file":"ost_lost","pad":0,"length":11.009161,"volume":0.6,"once":true,"resume":false},
   map0:{"label":"林口的溪水","track":3,"file":"ost_map0","pad":0.1926984,"length":34.9946259,"volume":0.66,"once":false,"resume":true},
   battle0:{"label":"撥弦追逐","track":2,"file":"ost_battle0","pad":0.1936508,"length":29.5595465,"volume":0.74,"once":false,"resume":true},
   elite0:{"label":"林間指揮家","track":3,"file":"ost_elite0","pad":0.1922449,"length":29.4498866,"volume":0.73,"once":false,"resume":true},
   guardian0:{"label":"銜鈴靈鹿","track":2,"file":"ost_guardian0","pad":0.193424,"length":24.6525397,"volume":0.78,"once":false,"resume":true},
   boss0:{"label":"夜梟的回音","track":2,"file":"ost_boss0","pad":0.1921995,"length":28.8011338,"volume":0.76,"once":false,"resume":true},
   rage0:{"label":"百鳥齊鳴","track":2,"file":"ost_rage0","pad":0.1928118,"length":33.5993197,"volume":0.86,"once":false,"resume":true},
   map1:{"label":"穿越石徑","track":5,"file":"ost_map1","pad":0.1926304,"length":37.2804762,"volume":0.6,"once":false,"resume":true},
   battle1:{"label":"鐵與石之間","track":4,"file":"ost_battle1","pad":0.1943537,"length":28.0919955,"volume":0.72,"once":false,"resume":true},
   elite1:{"label":"鏡像指揮家","track":5,"file":"ost_elite1","pad":0.1986395,"length":27.9609751,"volume":0.76,"once":false,"resume":true},
   guardian1:{"label":"鎮山石象","track":5,"file":"ost_guardian1","pad":0.1971202,"length":27.9648526,"volume":0.79,"once":false,"resume":true},
   boss1:{"label":"石鼓守衛","track":4,"file":"ost_boss1","pad":0.1978005,"length":37.4482086,"volume":0.77,"once":false,"resume":true},
   rage1:{"label":"十二響","track":4,"file":"ost_rage1","pad":0.1951474,"length":37.4545351,"volume":0.84,"once":false,"resume":true},
   map2:{"label":"月下小舟","track":7,"file":"ost_map2","pad":0.1960998,"length":38.6229932,"volume":0.57,"once":false,"resume":true},
   battle2:{"label":"潮聲初起","track":6,"file":"ost_battle2","pad":0.1922902,"length":40.7853061,"volume":0.71,"once":false,"resume":true},
   elite2:{"label":"水影指揮家","track":7,"file":"ost_elite2","pad":0.195034,"length":34.817619,"volume":0.73,"once":false,"resume":true},
   guardian2:{"label":"潮汐玄龜","track":7,"file":"ost_guardian2","pad":0.1982313,"length":37.2303401,"volume":0.78,"once":false,"resume":true},
   boss2:{"label":"青龍銜月","track":6,"file":"ost_boss2","pad":0.196576,"length":38.4026304,"volume":0.73,"once":false,"resume":true},
   rage2:{"label":"潮汐倒轉","track":6,"file":"ost_rage2","pad":0.1920635,"length":28.8021315,"volume":0.84,"once":false,"resume":true},
   map3:{"label":"踏火行列","track":9,"file":"ost_map3","pad":0.1949433,"length":34.7743084,"volume":0.61,"once":false,"resume":true},
   battle3:{"label":"餘火追身","track":8,"file":"ost_battle3","pad":0.1926984,"length":29.5296825,"volume":0.74,"once":false,"resume":true},
   elite3:{"label":"火中指揮家","track":9,"file":"ost_elite3","pad":0.1945351,"length":27.8487528,"volume":0.76,"once":false,"resume":true},
   guardian3:{"label":"焚弦金烏","track":9,"file":"ost_guardian3","pad":0.1943537,"length":27.6075964,"volume":0.8,"once":false,"resume":true},
   boss3:{"label":"噪音領主","track":8,"file":"ost_boss3","pad":0.1929025,"length":29.5353288,"volume":0.76,"once":false,"resume":true},
   rage3:{"label":"總譜燃盡","track":8,"file":"ost_rage3","pad":0.194127,"length":29.50678,"volume":0.85,"once":false,"resume":true}
 }
 const keys=['choose','rest','event','tune','shop','loot','won','lost',...Array.from({length:4},(_,act)=>['map','battle','elite','guardian','boss','rage'].map(prefix=>prefix+act)).flat()]
 const valid=meta=>typeof meta?.file==='string'&&/^[a-z0-9_]+$/.test(meta.file)
 const complete=(bank=timings)=>keys.every(key=>valid(bank[key]))
 const resolve=state=>{
   if(keys.includes(state.preview))return state.preview
   const {phase,act,type,guardian,raging}=state
   if(['battle','reaction'].includes(phase))return (type==='boss'?raging?'rage':'boss':guardian?'guardian':type==='elite'?'elite':'battle')+act
   if(phase==='map'||phase==='field')return 'map'+act
   return phase
 }
 function shelf(){
   return `<div class="sound-shelf">${songs.map(([title,name,id,time],i)=>
     `<a href="https://suno.com/song/${id}" target="_blank" rel="noopener noreferrer"><span>${String(i+1).padStart(2,'0')}</span><span><b>${title}</b><small>${name}</small></span><em>${Math.floor(time/60)}:${String(time%60).padStart(2,'0')}　↗</em></a>`).join('')}</div>`
 }
 // The mixer owns one track and at most one fading tail. No remote URLs or
 // credentials are stored in a run. Only shipped files can be loaded.
 let offline
 function localBank(){
   if(!offline)offline=new Promise((resolve,reject)=>{
     const tag=document.createElement('script')
     tag.src='dist/suno.js'
     tag.onload=()=>globalThis.SAGA_OST?resolve():reject(Error('Empty soundtrack'))
     tag.onerror=()=>{offline=null;reject(Error('Build the offline game first'))}
     document.head.append(tag)
   })
   return offline
 }
 function mixer(ctx,out,source=timings,notify=()=>{}){
   const cache=new Map(),pending=new Map(),positions=new Map()
   let active=null,tail=null,requested='',version=0,disposed=false,finished=''
   // A phone can change networks halfway through an MP3. Retry only transient
   // failures, and only for the score that is still wanted. Do not retry 404.
   const want=key=>requested===key||requested==='preview/'+key||
     (key.startsWith('rage')&&requested==='boss'+key.at(-1))
   // When WebKit reloads the page, fetch rejects before pagehide. A retry at
   // this point would belong to the old document. Only listen while loading.
   const leavingPage=new Error('Navigation cancelled the pending cue')
   async function download(key,meta){
     let leaving=false
     const leave=()=>{leaving=true}
     globalThis.addEventListener?.('beforeunload',leave)
     try{return await fetchCue(key,meta,()=>leaving)}
     finally{globalThis.removeEventListener?.('beforeunload',leave)}
   }
   async function fetchCue(key,meta,leaving){
     const url='assets/'+meta.file+'.mp3?v=5.1.0'
     for(let pass=0;pass<3;pass++){
       let response
       try{
         response=await fetch(url,{signal:globalThis.AbortSignal?.timeout?.(12000),cache:pass?'reload':'default'})
         if(!response.ok)throw Error('Missing cue')
         const raw=await response.arrayBuffer()
         if(raw.byteLength<512)throw Error('Truncated audio')
         const decoded=await ctx.decodeAudioData(raw)
         if(!Number.isFinite(decoded.duration)||decoded.duration+.001<(meta.pad||0)+(meta.length||0))throw Error('Truncated cue')
         return decoded
       }catch(error){
         if(leaving())throw leavingPage
         const permanent=response&&!response.ok&&!(response.status>=500||[408,425,429].includes(response.status))
         if(permanent||disposed||!want(key)||pass===2)throw error
         await new Promise(done=>setTimeout(done,pass?1250:360))
         if(leaving())throw leavingPage
         if(disposed||!want(key))throw error
       }
     }
   }
   const file=async key=>{
     const meta=source[key]
     if(disposed||!Object.hasOwn(source,key)||!valid(meta))throw Error('Unknown cue')
     if(cache.has(meta.file)){
       const clip=cache.get(meta.file)
       cache.delete(meta.file);cache.set(meta.file,clip)
       return clip
     }
     if(!pending.has(meta.file)){
       const task=(async()=>{
         if(!globalThis.SAGA_OST&&globalThis.location?.protocol==='file:')await localBank()
         const embedded=globalThis.SAGA_OST?.[meta.file]
         const clip=embedded
           ?await ctx.decodeAudioData((Uint8Array.fromBase64?Uint8Array.fromBase64(embedded):Uint8Array.from(atob(embedded),v=>v.charCodeAt(0))).buffer)
           :await download(key,meta)
         if(!Number.isFinite(clip.duration)||clip.duration<=0||disposed)throw Error('Invalid or expired clip')
         cache.set(meta.file,clip)
         while(cache.size>4)cache.delete(cache.keys().next().value)
         return clip
       })()
       pending.set(meta.file,task)
       task.then(()=>pending.delete(meta.file),()=>pending.delete(meta.file))
     }
     return pending.get(meta.file)
   }
   function fade(t){
     if(!active)return
     const {src,level,key,start,offset,duration}=active
     if(!active.preview)positions.set(key,(offset+Math.max(0,t-start))%duration)
     if(tail){
       tail.level.gain.cancelScheduledValues(t)
       tail.level.gain.setTargetAtTime(0,t,.01)
       tail.src.stop(t+.045)
     }
     tail=active
     level.gain.cancelScheduledValues(t)
     level.gain.setTargetAtTime(0,t,.105)
     src.stop(t+.65)
     active=null
   }
   async function scene(next,at=ctx.currentTime){
     const key=resolve(next),preview=!!next.preview&&next.preview===key
     const id=preview?'preview/'+key:key
     if(disposed||requested===id)return
     requested=id
     const token=++version
     if(!preview&&key!==finished)finished=''
     if(!Object.hasOwn(source,key)||(!preview&&finished===key)){fade(at);return}
     if(active?.id===id){notify({key,preview,status:'playing'});return}
     notify({key,preview,status:'loading'})
     try{
       const data=await file(key)
       if(token!==version)return
       const t=Math.max(ctx.currentTime+.01,at)
       const meta=source[key],pad=meta.pad??0,duration=meta.length??(data.duration-pad)
       if(!(pad>=0&&duration>0&&pad+duration<=data.duration+.001))throw Error('Invalid loop points')
       fade(t)
       const src=ctx.createBufferSource(),level=ctx.createGain()
       const offset=!preview&&meta.resume?(positions.get(key)||0):0
       src.buffer=data
       src.loop=!meta.once
       if(src.loop){src.loopStart=pad;src.loopEnd=pad+duration}
       src.connect(level).connect(out)
       level.gain.value=.0001
       level.gain.setTargetAtTime(meta.volume??.79,t,.15)
       src.onended=()=>{
         if(active?.src===src){
           active=null
           if(meta.once&&!preview)finished=key
           notify({key,preview,status:'ended'})
         }
         if(tail?.src===src)tail=null
         src.disconnect();level.disconnect()
       }
       if(src.loop)src.start(t,pad+offset)
       else src.start(t,pad,duration)
       active={src,level,key,id,preview,start:t,offset,duration}
       notify({key,preview,status:'playing'})
       if(!preview&&/^boss[0-3]$/.test(key)&&!globalThis.navigator?.connection?.saveData)
         file('rage'+next.act).catch(()=>{})
     }catch(error){
       if(token===version){
         requested=''
         if(error===leavingPage)return
         fade(Math.max(at,ctx.currentTime))
         notify({key,preview,status:'error'})
       }
     }
   }
   function dispose(){
     if(disposed)return
     disposed=true;version++;requested=''
     fade(ctx.currentTime);positions.clear();pending.clear();cache.clear()
   }
   return {scene,dispose,now:()=>active?.key||'',load:file}
 }
 return {songs,timings,resolve,mixer,shelf,complete,keys}
})()
if(typeof module!=='undefined')module.exports=Scorebook
