/* World presentation. The simulation receives an input only at a tile boundary.
 * Pointer paths, keyboard steps and the floating thumbstick share this driver. */
const FieldView=(()=>{
 'use strict'
 const J=Journey,G=Saga
 const types={tune:'lyre',shop:'shop',rest:'fire',event:'talk',boss:'crown',elite:'hit',wild:'grass',note:'note'}
 const steps={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',w:'up',s:'down',a:'left',d:'right'}
 const keys=e=>steps[e.key]||steps[e.key.toLowerCase()]
 const markerName=(s,p)=>p.type==='boss'?G.bosses[s.act][1]:p.type==='event'?['琴匠','月琴老人','船夫','火塘樂師'][s.act]:p.type==='elite'?'精英 · 指揮家':J.names[p.type]
 const mapName=s=>G.movements[s.act]
 function atlas(s,asset,icon,active){
   const f=s.field,progress=J.progress(s)
   const label=(p)=>p.type==='wild'?'尋找遭遇':p.type==='boss'?'領主之門':markerName(s,p)
   // Map symbols remain separately tappable when two sites share a doorstep.
   const pins=J.spots(s).map(p=>({p,x:p.x+.5,y:p.y+.5}))
   for(let t=0;t<20;t++){
     for(let i=0;i<pins.length;i++){
       const a=pins[i]
       for(const b of pins.slice(i+1)){
         const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001
         if(d>4.9)continue
         const weight=.5*(4.9-d)/d
         a.x-=dx*weight;a.y-=dy*weight;b.x+=dx*weight;b.y+=dy*weight
       }
       a.x=Math.min(J.W-2.5,Math.max(2.5,a.x));a.y=Math.min(J.H-2.5,Math.max(2.5,a.y))
     }
   }
   const badge=({p,x,y})=>`<button data-do="walk" data-spot="${p.id}" style="left:${100*x/J.W}%;top:${100*y/J.H}%" class="pin ${p.type}" aria-label="前往${label(p)}" title="${label(p)}" ${active?'':'disabled'}>${icon(types[p.type])}</button>`
   const benefit=p=>({tune:'開戰 +12 共鳴',wild:G.modern(s)&&J.progress(s)===2?G.C.guardians[s.act][1]:'草叢遇敵',boss:'奪回樂譜',shop:'買牌補血',rest:'休養調音',event:'劇情選擇',elite:'強化獎勵',note:'金幣 +8'})[p.type]
   const targets=[J.goal(s),...J.spots(s).filter(p=>!['boss','wild','note'].includes(p.type))]
   const notes=J.spots(s).filter(p=>p.type==='note').sort((a,b)=>J.distance(a,f)-J.distance(b,f))
   if(notes.length)targets.push(notes[0])
   return `<div class="atlas"><div class="atlasimg"><img src="${mapSource(s.act,asset)}" alt="${mapName(s)}俯視地圖">
     ${pins.map(badge).join('')}<i class="here-i" style="left:${100*(f.x+.5)/J.W}%;top:${100*(f.y+.5)/J.H}%"></i>
     </div>
     <div class="atlasguide"><b>${progress>=J.required(s)?'山門已開':'擊敗噪音獸　'+progress+' / '+J.required(s)}</b>
     <p>${active?'點地點帶路，按方向可隨時接手。':'白點是你所在的位置，回到野外後可選擇目的地。'}</p>
     ${targets.map(p=>`<button data-do="walk" data-spot="${p.id}" ${active?'':'disabled'}>${icon(types[p.type])}<span>${label(p)}</span><em>${benefit(p)}</em>${icon('next')}</button>`).join('')}
     <small>音符　${J.noteCount(s)} / 3　·　每枚可得 8 金幣<br>集滿後，本章每戰首回合護盾 +${G.modern(s)?4:8}</small></div></div>`
 }
 const hotkey={up:'↑',left:'←',right:'→',down:'↓'}
 // The board must remain readable and playable if an image is late or
 // unavailable. Draw the actual walking mask, independently of run RNG.
 const drafts=new Map()
 function chart(act){
   if(drafts.has(act))return drafts.get(act)
   const canvas=document.createElement('canvas'),S=12
   canvas.width=S*J.W;canvas.height=S*J.H
   const g=canvas.getContext('2d',{alpha:false})
   const palettes=[
     ['#092331','#0d3941','#155151','#276a59','#58a263','#a6c874','#91774d','#b6985a','#d2b771','#f7d99a','#605039'],
     ['#251f31','#393344','#564655','#7a5e52','#b78455','#ebb873','#886852','#b0835a','#bf9364','#dcb779','#684938'],
     ['#081933','#112f52','#174669','#1a5481','#467faf','#89caec','#3e5560','#587b81','#679090','#92b0a0','#273d56'],
     ['#230f21','#391624','#60222b','#92332b','#ea5728','#ffae49','#5c3843','#79514c','#865e51','#a9795a','#412839']
   ]
   const palette=palettes[act]
   const dot=(color,x,y,w=1,h=1)=>{g.fillStyle=typeof color==='string'?color:palette[color];g.fillRect(x,y,w,h)}
   const step=(x,y)=>J.open(act,x,y)
   let seed=3277+1731*act
   const r=bound=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>10)%bound
   dot(0,0,0,canvas.width,canvas.height)
   for(let j=0;j<J.H;j++)for(let i=0;i<J.W;i++){
     const x=i*S,y=j*S,d=step(i,j)
     if(d){
       dot(7+r(2),x,y,S,S)
       dot(6,x,y,S,1);dot(6,x,y,1,S)
       dot(9,x+1,y+1,r(6)+2,1)
       for(let k=0;k<3;k++)dot(6+r(4),x+r(8)+1,y+r(10)+1,1+r(3))
       if(!step(i-1,j)){dot(10,x,y,2,S);dot(6,x+2,y,1,S)}
       if(!step(i,j-1)){dot(10,x,y,S,2);dot(6,x,y+2,S)}
       if(!step(i+1,j))dot(9,x+11,y,1,S)
       if(!step(i,j+1))dot(9,x,y+11,S,1)
     }else{
       const band=Math.sin(i*.51)+Math.cos(j*.93)+Math.sin((i-j)*.57)
       dot(band>.6?2:1,x,y,S,S)
       if(act===0){
         if(i>=25&&i<=29&&j>5){
           dot('#103c54',x,y,S,S)
           dot('#27607d',x+r(6),y+3+r(6),r(5)+1)
           dot('#2c6379',x+4,y+4,r(6))
         }else for(let k=0;k<2;k++){
           const u=x+3+k*5+r(2),v=y+r(3)+k*2
           dot(0,u-1,v+5,2,6)
           const sun=Number(!r(4))
           for(let h=0;h<9;h++){
             const a=[0,1,1,2,1,2,3,2,3][h]
             dot(0,u-a,v+h+1,a*2+1)
             dot(3+sun,u-a,v+h,a+1)
             dot(2+sun,u+1,v+h,a)
             if(h%3!==0)dot(4+sun,u-a,v+h)
           }
         }
       }else if(act===1){
         const v=y+1+r(4),u=x+2+r(3)
         dot(0,u-1,v+3,7,10)
         dot(2,u,v+1,5,10);dot(3,u,v,3,8)
         dot(4,u-1,v+2,2,5);dot(4,u+1,v-1,3,3)
         dot(5,u,v,3);dot(3,u+5,v+5,2,3)
         dot(1,u+1,v+6,1,4)
       }else if(act===2){
         for(let k=0;k<3;k++)dot(2+r(2),x+r(5),y+r(11),3+r(8))
         if(!r(5))dot(4,x+2,y+4,3+r(6))
         if(!r(22)){dot(5,x+6,y+4,1,5);dot(5,x+5,y+6,3)}
       }else{
         const flow=band>.7
         if(flow){
           const z=x+r(6)
           dot(3,z,y,3,S);dot(4,z+1,y,2,6+r(6));dot(5,z+2,y+r(7),1,3)
           dot(3,z+2,y+8,r(5)+2,2)
         }
         for(let k=0;k<3;k++){
           const u=x+r(10),v=y+r(9)
           dot(0,u-1,v,5,4);dot(1,u,v-1,4,3);dot(flow?4:2,u,v-1,3)
         }
       }
     }
   }
   for(const p of J.areas[act].spots){
     const x=p.x*S+6,y=p.y*S+6
     if(p.type==='rest'){
       dot('#452733',x-6,y-1,12,4);dot('#edd08a',x-5,y-1,10,1)
       dot('#ca5226',x-4,y-6,8,5);dot('#ff9039',x-3,y-8,4,7)
       dot('#fff1b2',x-1,y-5,3,4);dot('#ffbf56',x+1,y-10,2,3)
     }else if(p.type==='boss'||p.type==='shop'){
       const boss=p.type==='boss',w=boss?13:10
       dot('#1b1827',x-w,y-17,2*w,17)
       dot('#513538',x-w+1,y-16,w*2-2,15)
       for(const sign of [-1,1]){
         dot('#a66a44',x+(w-3)*sign-1,y-14,3,14)
         dot('#ffe3a3',x+(w-3)*sign-1,y-11,2,5)
       }
       dot('#211827',x-4,y-10,8,10)
       dot('#edb072',x-4,y-10,8)
       for(let q=0;q<(boss?2:1);q++){
         const row=y-14-8*q
         for(let k=0;k<7;k++){
           const a=w+3-k*2
           dot(boss?'#893938':'#20635c',x-a,row-k,a*2,1)
           dot('#181927',x-a,row-k,2);dot('#181927',x+a-2,row-k,2)
         }
         dot('#efb764',x-w-3,row,2*w+6)
       }
     }
   }
   drafts.set(act,canvas)
   return canvas
 }
 const assetCache=new Map()
 function mapSource(act,asset){
   const pic=photo('field'+act,asset)
   return pic.complete&&pic.naturalWidth?pic.src:chart(act).toDataURL()
 }
 function photo(id,asset,priority='auto'){
   const before=assetCache.get(id)
   if(!before||before.complete&&!before.naturalWidth&&performance.now()-before.retryAt>5000){
     const img=new Image()
     img.fetchPriority=priority
     img.retryAt=performance.now()
     img.src=asset(id)
     assetCache.set(id,img)
   }
   return assetCache.get(id)
 }
 function mount({s,root,profile,asset,icon,button,save,onArrival,onEncounter,unlockAudio,toast}){
   const f=s.field,act=s.act,role=J.roles[s.face],level=J.areas[act]
   const scene=photo('field'+act,asset),chapter=Dynamics.chapters[act]
   const terrain=()=>scene.complete&&scene.naturalWidth?scene:chart(act)
   const points=J.spots(s)
   const eligible=p=>J.active(s,p)
   const meter=J.progress(s),ready=meter>=J.required(s),master=G.C.who(s)
   const motion=profile.motion
   const fromMap=p=>'data-spot="'+p.id+'" data-do="walk"'
   const marker=p=>{
     const title=markerName(s,p)
     const info=p.type==='boss'?(ready?'山門已開':master?'需勝三場':'需勝兩場'):(p.type==='elite'?'精英戰':title)
     const cls=p.type==='boss'&&!ready?' locked':''
     const name=p.type==='note'?'領取音符':title
     return `<button class="spot ${p.type}${cls}" ${fromMap(p)} aria-label="前往${name}" title="${name}"><i>${icon(cls?'lock':types[p.type])}</i>${p.type==='note'?'':`<span>${info}</span>`}</button>`
   }
   const dpad=Object.keys(hotkey).map(k=>`<button class="go-${k}" data-dir="${k}" aria-label="向${{up:'上',left:'左',right:'右',down:'下'}[k]}移動">${icon('next')}</button>`).join('')
   root.innerHTML=`<section id="world" class="world field-${act}" aria-label="${mapName(s)}，可在左半邊按住滑動、點地面或用方向鍵與 WASD 移動">
   <canvas id="terrain" aria-label="可行走的像素地圖"></canvas>
   <div class="field-glass"></div><div class="marks">${points.filter(p=>p.type!=='note').map(marker).join('')}</div>
   <div class="field-top">
    <button class="traveller" data-do="info" aria-label="查看角色、牌組與換裝">
     <span class="traveller-head ${master?'composer-head':'role'+s.face}"><img src="${asset(master?'pixel_'+master.id:role.art)}" alt="${master?master.name:role.name}"></span>
     <span class="traveller-info"><span><b>${master?master.name:role.name}</b><small>${icon('heart')} ${s.hp} / ${s.max}</small></span><i><i style="width:${s.hp/s.max*100}%"></i></i></span>
    </button>
    <div class="stock"><button data-do="info">${icon('coin')} <b id="field-money">${s.coins}</b></button><button data-do="map" aria-label="本章散落音符">${icon('note')} <b id="field-notes">${J.noteCount(s)} / 3</b></button></div>
    <button data-do="${master?'chapter':'map'}" class="field-title" title="${master?'查看章節規則與踏查進度':'完整地圖'}"><small>${s.daily?'每日挑戰 · ':s.hard?'狂想 · ':''}第${G.numerals[act]}樂章</small><span>${mapName(s)}</span></button>
    <div class="field-nav">${Language.toggle(true)}${master?button('library','book','藏譜冊'):''}${button('deck','cards','查看牌組')}${button('map','map','完整地圖')}${button('help','compass','行旅指南')}${button('audio',profile.sound?'volume':'mute',profile.sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</div></div>
   <button id="taskpin" class="taskpin" data-do="guide-to" aria-label="${ready?'帶路至領主':'帶路至鳴音草'}">
     <span>${icon(ready?'crown':'grass')}</span><span><b>${ready?'前往山門，挑戰'+G.bosses[act][1]:master&&meter===2?'尋找'+G.C.guardians[s.act][1]:'擊敗噪音獸　'+meter+' / '+J.required(s)}</b>
     <small>${ready?(J.active(s,J.point(s,'rest'))?'營火可休養 · 行前可整備':'已找回 '+s.fragments+' 張樂譜碎片'):master&&meter===2?'鳴音草中 · 弱點 '+G.C.weakLabels[s.act]:'走進鳴音草 · 點地圖找補給'}</small></span><em>帶路${icon('next')}</em>
   </button>
   ${master?`<button data-do="chapter" class="terrain-tag">${icon(chapter.icon)}<span><strong>${chapter.title}</strong><small>${chapter.tag}</small></span>${icon('next')}</button>`:''}
   <div class="pad" role="group" aria-label="移動搖桿，按住滑動，鬆手停下">
     ${!act&&!f.steps?'<small class="pad-tip" aria-hidden="true">按住左側滑動</small>':''}
     ${dpad}<i class="grip" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 1 24 15 39 20 24 24 20 39 16 24 1 20 16 15Z"/><path d="M20 1V20L16 15ZM39 20H20L24 15ZM20 39V20L24 24ZM1 20H20L16 24Z"/><circle cx="20" cy="20" r="3"/></svg></i>
   </div>
   <div class="inst"><span><kbd>WASD</kbd> 移動</span><span>點擊地面行走</span><span><kbd>E</kbd> 互動</span></div>
   <button id="field-action" data-do="interact"></button>
   <button class="minimap" data-do="map" aria-label="開啟地圖"><canvas width="240" height="160"></canvas><span>${icon('map')} 地圖 <kbd>M</kbd></span></button>
   <div class="arrival" aria-live="polite"></div><div class="encounter" role="status"></div>
   </section>`
   const $=q=>root.querySelector(q)
   const wrap=$('#world'),cv=$('#terrain'),ctx=cv.getContext('2d',{alpha:false}),mini=$('.minimap canvas')
   const markers=Array.from(root.querySelectorAll('.spot')).map(el=>({el,p:J.point(s,el.dataset.spot)}))
   const controller=new AbortController()
   let tile,W,H,dpr,camX=0,camY=0,raf=0,lastDraw=-Infinity
   let occluders=[]
   let paused=s.phase!=='field',killed=false,travel=null,frame=0,queue=[],dest=null,held=[],tapped='',lastMove=0,close=null
   let stick=null,dust=[],arrivalTimer=0,alarm=false,lockedIn=false,nearID='',updated=true
   let heroX=f.x,heroY=f.y,minikey='',focusX=f.x,focusRow=f.y,settle=-Infinity
   if(master){
     cv.dataset.hero=master.id
     cv.setAttribute('aria-label',master.name+' · '+Troupe.names[s.maestro]+'造型，可在左半邊按住滑動、點地面或用方向鍵移動')
   }
   let targetPath=[]
   const on=(el,ev,cb,opts={})=>el.addEventListener(ev,cb,{...opts,signal:controller.signal})
   function resize(){
     W=Math.max(1,wrap.clientWidth);H=Math.max(1,wrap.clientHeight)
     tile=Math.round(Math.max(W/34,H/20,Math.min(42,Math.max(29,W/12))))
     dpr=Math.min(2,devicePixelRatio||1)
     cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)
     ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false
     occluders=Array.from(root.querySelectorAll('.field-top>* , .taskpin, .inst, .minimap, .pad, .terrain-tag, #field-action'),el=>el.getBoundingClientRect()).filter(r=>r.width)
     for(const m of markers){
       m.el.hidden=false
       m.w=m.el.offsetWidth;m.h=m.el.offsetHeight
     }
     updated=true
     draw(performance.now())
   }
   const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
   const px=x=>Math.round((x+.5)*tile+camX),py=y=>Math.round((y+.5)*tile+camY)
   const rippleSeed=j=>Math.sin(j*187.17+2.718)*4235%1
   function sprite(img,x,y,height,shadow=true){
     const w=Math.round(height*img.width/img.height)
     if(shadow){
       ctx.fillStyle='#10132665';ctx.beginPath();ctx.ellipse(x,y,w*.35,height*.081,0,0,Math.PI*2);ctx.fill()
     }
     ctx.drawImage(img,Math.round(x-w/2),Math.round(y-height*.924),w,height)
   }
   const palettes=[
     ['#204c31','#327437','#519431','#9dc13c','#cbef68','#ffe17a'],
     ['#643626','#954429','#c96a2c','#f39b34','#ffe180','#fff3a1'],
     ['#21245c','#304587','#4164a0','#688ec4','#96ddeb','#fbe5ff'],
     ['#451830','#8d2837','#b7382c','#e86738','#ffa13b','#ffe67a']
   ]
   // Cached two-pose clumps of tall grass. The front blades are drawn again over the boots.
   const grassTiles=new Map()
   function tuft(x,y,frame){
     const i=(x*7+y*11)%19,k=i*2+frame
     if(grassTiles.has(k))return grassTiles.get(k)
     const a=document.createElement('canvas');a.width=38;a.height=37
     const g=a.getContext('2d'),col=palettes[act]
     const dot=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
     const rand=j=>Math.abs(rippleSeed(j+i*37))
     // Loose fans in staggered clumps leave the terrain visible between stalks.
     for(let j=0;j<8;j++){
       const u=j*39,cx=4+(j%3)*12+Math.floor(rand(u+1)*6)+(j>=6?4:0)
       const cy=13+Math.floor(j/3)*9+Math.floor(rand(u+2)*5)
       dot('#18321c66',cx-8,cy-3,16,4)
       dot(col[0],cx-5,cy-4,11,5)
       dot(col[1],cx-6,cy-4,13,3)
       const flower=rand(u+6)>.66
       for(let n=0;n<6;n++){
         const x=cx-5+2*n,y=cy-Math.floor(rand(u+7+n)*3)
         const height=5+Math.floor(rand(u+15+n)*7)+Math.floor(3-Math.abs(n-3))
         const tilt=Math.round((n-2.7)*1.86+1.35*rand(u+22+n))+frame
         const light=rand(u+28+n)>.45
         for(let m=0;m<height;m++){
           const ax=x+Math.round(tilt*m*m/height/height),w=m<height*.65?4:m<height-2?3:2
           dot(col[m<height*.25?0:m<height*.6?1:2],ax-1,y-m,w)
           if(m>2)dot(col[m>=height-1?4:light&&m>height*.52?3:2],ax-1,y-m,m>height-2?1:2)
         }
         if(flower&&n===2){
           dot(col[3],x+tilt-2,y-height-1,3,4)
           dot(col[5],x+tilt-2,y-height-2,2,4);dot('#ffefb1',x+tilt-1,y-height-3)
         }
       }
     }
     grassTiles.set(k,a);return a
   }
   const green=p=>p.type==='wild'&&eligible(p)
   function miniDraw(){
     const a=[f.x,f.y,scene.complete,J.noteCount(s)].join()
     if(a===minikey)return
     minikey=a
     const g=mini.getContext('2d')
     g.drawImage(terrain(),0,0,240,160)
     g.fillStyle='#0015175a';g.fillRect(0,0,240,160)
     for(const p of points.filter(eligible)){
       const x=p.x*5+2,y=p.y*5+2
       g.fillStyle='#101727';g.fillRect(x-5,y-5,10,10)
       g.fillStyle=({tune:'#7dfff4',note:'#ffd16a',boss:'#ffb743',wild:'#afffb0',event:'#e9b8ff',shop:'#62e7ed',rest:'#ff8a54',elite:'#f84f42'})[p.type]
       g.fillRect(x-3,y-3,6,6)
     }
     g.beginPath();g.arc(f.x*5+2.5,f.y*5+2.5,6,0,Math.PI*2);g.fillStyle='white';g.fill();g.lineWidth=2;g.strokeStyle='#112326';g.stroke()
   }
   function note(p,t){
     const x=px(p.x),y=py(p.y)-tile*.32+Math.sin(t*.004+p.x)*tile*.09
     if(x<-tile||x>W+tile||y<0||y>H+tile)return
     const scale=Math.max(1,Math.round(tile/22))
     ctx.save();ctx.translate(x,y)
     const ray=ctx.createRadialGradient(0,0,1,0,0,tile*.7)
     ray.addColorStop(0,'#ffda5ce6');ray.addColorStop(1,'#ffbf1700')
     ctx.fillStyle=ray;ctx.fillRect(-tile,-tile,tile*2,tile*2)
     ctx.scale(scale,scale)
     for(const [c,n] of [['#4a2e23',2],['#ffb431',1],['#fff3a0',0]]){
       ctx.fillStyle=c;ctx.fillRect(-1-n,-8-n,2+2*n,13+2*n)
       ctx.fillRect(-4-n,3-n,5+2*n,4+2*n);ctx.fillRect(-5-n,4-n,5+2*n,2+2*n)
       ctx.fillRect(1-n,-8-n,3+2*n,3+2*n);ctx.fillRect(3-n,-7-n,2+2*n,4+2*n)
     }
     ctx.fillStyle='#fff7c4';ctx.fillRect(-7,-6,5,1);ctx.fillRect(-5,-8,1,5);ctx.fillRect(6,4,2,2)
     ctx.restore()
   }
   function particles(t){
     if(!motion)return
     const color=['#ffef96','#fff5b2','#a8f4ff','#ffc35a'][act]
     for(let i=0;i<40;i++){
       const x=((i*573.8+t*.008+Math.sin(i+t*.0007)*12)%W),y=H-((i*325.1+t*(act===3?.04:.014))%H)
       ctx.globalAlpha=.35+.33*Math.sin(i*1.5+t*.002)
       ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),i%3?2:4,i%4?3:5)
     }
     ctx.globalAlpha=1
     for(let j=0;j<level.ripples.length;j++){
       const [a,b]=level.ripples[j],x=px(a),y=py(b)
       if(x<-tile||x>W+tile||y<-tile||y>H+tile)continue
       for(let i=0;i<4;i++){
         const phase=((t/1650+i*.27+j*.5)%1)
         ctx.fillStyle=act===3?'#fff4a2':'#e5fbff';ctx.globalAlpha=Math.sin(phase*Math.PI)*.65
         ctx.fillRect(Math.round(x+tile*.75*Math.cos(i+j*8)+tile*.22*phase),Math.round(y+.5*tile*Math.sin(j+i*14)+tile*.2*phase),3+Math.round(phase*tile*.23),2)
       }
     }
     ctx.globalAlpha=1
     for(const pt of dust){
       const d=(t-pt.t)/480
       if(d<0||d>=1)continue
       if(pt.shore){
         ctx.strokeStyle=pt.color;ctx.globalAlpha=(1-d)*.75;ctx.lineWidth=1.5
         ctx.beginPath();ctx.ellipse(px(pt.x),py(pt.y),tile*(.15+.41*d),tile*(.07+.16*d),0,0,2*Math.PI);ctx.stroke()
       }
       for(let k=0;k<4;k++){
         ctx.fillStyle=pt.color;ctx.globalAlpha=(1-d)*.8
         ctx.fillRect(px(pt.x)+Math.round(Math.cos(k*4)*tile*d*.56),py(pt.y)-Math.round((.1+Math.sin(d*Math.PI)*(pt.leaf?.6:.24))*tile),3+k%3,3+k%3)
       }
     }
     dust=dust.filter(d=>t-d.t<480);ctx.globalAlpha=1
   }
   function resetMinimap(){
     minikey='';miniDraw()
   }
   // Frame the hero away from the controls at map edges. The out-of-bounds
   // strip reflects and darkens the scenery without adding walkable squares.
   function scenery(){
     const w=J.W*tile,h=J.H*tile
     const xs=[[camX,1]],ys=[[camY,1]]
     if(camX>0)xs.push([camX,-1])
     if(camX+w<W)xs.push([camX+2*w,-1])
     if(camY>0)ys.push([camY,-1])
     if(camY+h<H)ys.push([camY+2*h,-1])
     for(const [x,sx] of xs)for(const [y,sy] of ys){
       ctx.save()
       ctx.translate(x,y);ctx.scale(sx,sy)
       ctx.drawImage(terrain(),0,0,w,h)
       ctx.restore()
     }
     if(xs.length+ys.length===2)return
     const edge=(x,y,x1,y1)=>{
       const grad=ctx.createLinearGradient(x,y,x1,y1)
       grad.addColorStop(0,'#05181100');grad.addColorStop(.42,'#05181191');grad.addColorStop(1,'#051511ed')
       ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
     }
     if(camX>0)edge(camX+tile,0,0,0)
     if(camX+w<W)edge(camX+w-tile,0,W,0)
     if(camY>0)edge(0,camY+tile,0,0)
     if(camY+h<H)edge(0,camY+h-tile,0,H)
   }
   // Small in-world harp with two cel states. Position is the same tile
   // used by movement, map navigation and interaction.
   const harpCels=[0,1].map(frame=>{
     const shape=document.createElement('canvas')
     shape.width=36;shape.height=36
     const g=shape.getContext('2d')
     const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
     const black='#252035',wood='#a35a2b',gold='#e9b957',shine='#fff3a2'
     rect(4,31,28,4,'#263b415f');rect(7,29,22,5,black)
     rect(9,29,18,3,'#6c4560');rect(11,29,14,2,'#d39b50')
     rect(10,26,16,4,black);rect(12,27,12,2,gold)
     for(let i=0;i<6;i++){
       const x=9+i*3
       rect(x,8+i%3,1,18-i%3,i%2===frame?'#92ffe6':shine)
     }
     for(let side=0;side<2;side++){
       const k=side?-1:1,base=side?26:5
       for(let j=6;j>=0;j--){
         const x=base+k*Math.floor((j-1)**2*.29),y=4+3*j
         rect(x-1,y,6,6,black);rect(x,y+1,4,4,wood)
         rect(x+1,y+1,2,4,side?gold:shine)
       }
       rect(base-2,3,8,7,black);rect(base,4,4,5,gold)
       rect(base+1,3,2,3,shine)
       rect(base+1,1,2,3,frame?shine:'#83fdf2')
     }
     rect(9,8,18,4,black);rect(10,9,16,2,gold)
     rect(14,6,8,7,black);rect(15,7,6,5,'#17747a')
     rect(16,7,3,3,'#9affe1');rect(17,7,1,1,'#fff')
     return shape
   })
   function draw(time){
     if(killed)return
     const t=motion?time:0
     const portrait=H>W,focusY=portrait?.52:.55
     const sx=(heroX+.5)*tile,sy=(heroY+.5)*tile
     const side=portrait?Math.min(W*.39,tile*4):Math.min(W*.28,tile*4.5)
     const above=Math.min(H*focusY,portrait?155+tile*2.1:115+tile*2.1)
     const below=Math.min(H*.30,portrait?209:tile*3.4)
     camX=Math.round(clamp(clamp(W*.5-sx,W-J.W*tile,0),side-sx,W-side-sx))
     camY=Math.round(clamp(clamp(H*focusY-sy,H-J.H*tile,0),above-sy,H-below-sy))
     if(master){
       // The actor walks across a central area before the camera follows.
       // Projection and click picking always share the same origin.
       const reachX=Math.min(3.1,W*.145/tile),reachY=Math.min(1.96,H*.095/tile)
       focusX=clamp(focusX,heroX-reachX,heroX+reachX)
       focusRow=clamp(focusRow,heroY-reachY,heroY+reachY)
       camX=Math.round(W*.5-(focusX+.5)*tile)
       camY=Math.round(H*(portrait?.535:.555)-(focusRow+.5)*tile)
     }
     const layer=terrain()===scene?'painted':'chart'
     if(wrap.dataset.terrain!==layer)wrap.dataset.terrain=layer
     scenery()
     for(const z of points.filter(green)){
       for(const cell of z.tiles){
         const seed=cell.x*31+cell.y*47
         const x=px(cell.x)+Math.round(tile*.137*rippleSeed(seed)),y=py(cell.y)+Math.round(tile*.14*rippleSeed(seed+1))
         if(x<-tile||x>W+tile||y<-tile||y>H+tile)continue
         ctx.drawImage(tuft(cell.x,cell.y,(Math.floor(t/460+cell.x*.22+cell.y*.3)&1)),Math.round(x-.62*tile),Math.round(y-.67*tile),Math.ceil(1.26*tile),Math.ceil(1.23*tile))
       }
     }
     if(queue.length){
       for(let j=0;j<targetPath.length;j++){
         const [u,v]=targetPath[j]
         if(j%2&&j<targetPath.length-1)continue
         const x=px(u),y=py(v),r=j===targetPath.length-1?.17*tile:.075*tile
         ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle='#7042249c';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fffac6';ctx.fill()
       }
     }
     for(const spot of points)if(spot.type==='note'&&eligible(spot))note(spot,t)
     const heroHeight=Math.round(master?Math.min(tile*2.36,H*.259):1.97*tile)
     const footY=py(heroY)+Math.round(tile*.22),footX=px(heroX)
     // Fade only the part of a floating pad that passes in front of the
     // traveller. Use the projected feet, including motion between tiles.
     if(stick?.active&&stick.owner===cv){
       const dx=footX-stick.x,dy=footY-heroHeight*.53-stick.y,r=stick.radius
       const x=Math.round(r+dx),y=Math.round(r+dy)
       const mask=Math.hypot(dx,dy)<r+heroHeight
         ? 'radial-gradient(ellipse '+Math.round(tile*1.35)+'px '+Math.round(heroHeight*.93)+'px at '+x+'px '+y+'px, #0001 52%, #000 100%)'
         : ''
       if(mask!==stick.mask){
         stick.mask=mask
         pad.style.maskImage=mask
         pad.style.webkitMaskImage=mask
       }
     }
     const people=points.filter(p=>['event','elite','tune'].includes(p.type)&&eligible(p))
     people.push({x:heroX,y:heroY,type:'self'})
     people.sort((p,q)=>p.y-q.y)
     for(const actor of people){
       const x=px(actor.x),y=py(actor.y)+Math.round(tile*.22)
       if(x<-2*tile||x>W+2*tile||y<0||y>H+2*tile)continue
       if(actor.type==='tune'){
         sprite(harpCels[Math.floor(t/730)%2],x,y,Math.round(tile*1.56))
       }else if(actor.type==='elite'){
         sprite(Actors.enemy(Math.floor(t/430)%2),x,y+Math.sin(t*.004)*3,Math.round(tile*1.74))
       }else if(actor.type==='event'){
         sprite(Actors.body(3,[1,3],'down',0,t%4300>4100),x,y,Math.round(tile*1.73))
       }else{
         const h=heroHeight
         ctx.save()
         ctx.fillStyle='#11102660';ctx.beginPath();ctx.ellipse(x,y,tile*.51,tile*.162,0,0,Math.PI*2);ctx.fill()
         ctx.fillStyle='#100d2350';ctx.beginPath();ctx.ellipse(x,y,tile*.34,tile*.11,0,0,Math.PI*2);ctx.fill()
         ctx.restore()
         if(master){
           const walking=travel&&motion,landing=motion&&!walking&&t>=settle&&t-settle<65
           const action=walking?'walk':landing?'settle':'idle'
           const pose=walking?frame:landing?(f.steps%2)*4+Math.min(3,Math.floor((t-settle)/16)):Math.floor(t/132)%24
           const puppet=Troupe.cel(master,s.look,f.dir,action,pose)
           Troupe.draw(ctx,puppet,x,y,h)
           const key=[action,f.dir,pose].join('-')
           if(cv.dataset.pose!==key)cv.dataset.pose=key
           cv.dataset.foot=x+','+y
         }else sprite(Actors.body(s.face,s.look,f.dir,frame,t%3700>3520),x,y,h,false)
         if(J.grass(s,Math.round(heroX),Math.round(heroY))>=0){
           ctx.drawImage(tuft(f.x,f.y,1),2,18,32,15,Math.round(x-tile*.5),Math.round(y-tile*.30),tile,Math.round(tile*.47))
         }
         const lift=y-h-(master?Math.round(tile*.24):0)+Math.round(3*Math.sin(t/247))
         ctx.fillStyle='#503523';ctx.beginPath();ctx.moveTo(x-9,lift-7);ctx.lineTo(x,lift+4);ctx.lineTo(x+9,lift-7);ctx.fill()
         ctx.fillStyle='#ffdf84';ctx.beginPath();ctx.moveTo(x-6,lift-6);ctx.lineTo(x,lift+1);ctx.lineTo(x+6,lift-6);ctx.fill()
       }
     }
     particles(t)
     for(const {el,p,w,h} of markers){
       const at=px(p.x),offset=['event','elite','tune'].includes(p.type)?1.62:p.type==='wild'?1.12:p.type==='boss'?1.45:1.2
       const shift=(p.type==='wild'&&J.grass(s,f.x,f.y)===p.area)||J.distance(f,p)<2||
         (master&&Math.abs(heroX-p.x)<1.6&&p.y-heroY<1.7&&p.y-heroY>-.96)
       const left=Math.round(clamp(at,8+w/2,W-8-w/2))
       let y=py(p.y)-Math.round(tile*(offset+(shift?1.04:0)))
       // Measure the person, including the little direction arrow. A wide
       // patch of grass can be several cells away from its badge's anchor.
       if(Math.abs(left-footX)<w*.5+tile*.77&&y-h<footY+tile*.18){
         y=Math.min(y,footY-heroHeight-Math.ceil(tile*.24)-16)
       }
       const obscured=occluders.some(r=>left+w*.5>r.left-6&&left-w*.5<r.right+6&&y>r.top-6&&y-h<r.bottom+6)
       const hidden=at < (p.type==='wild'?-tile*.65:0)||at>W+(p.type==='wild'?tile*.65:0)||y<h+6||y>H-6||obscured||!eligible(p)
       if(el.hidden!==hidden)el.hidden=hidden
       if(hidden)continue
       el.style.transform='translate('+left+'px,'+y+'px) translate(-50%,-100%)'
       el.classList.toggle('closeby',shift)
     }
     miniDraw()
   }
   function updateHUD(force=false){
     close=dest?null:J.near(s)
     const g=J.grass(s,f.x,f.y)
     const id=dest?'walking':close?.id||((g>=0&&f.noise>0)?'inside':'guide')
     if(nearID===id&&!force)return
     nearID=id
     const label=close?(close.type==='boss'&&!ready?'查看山門':markerName(s,close)):id==='inside'?'繼續搜索':dest?'停止帶路':ready?'前往山門':'尋找鳴音草'
     const short=close?'互動':id==='inside'?'搜索':dest?'停下':'帶路'
     const el=$('#field-action')
     el.dataset.kind=close?.type||id
     el.setAttribute('aria-label',label)
     el.innerHTML=`<kbd>${close?'E':dest?'Esc':'E'}</kbd><i>${icon(close?types[close.type]:dest?'close':'compass')}</i><span>${label}</span><small>${short}</small>`
     wrap.classList.toggle('has-near',!!close||id==='inside'||!!dest)
     wrap.classList.toggle('navigating',!!dest)
   }
   function alert(msg,time=2400){
     if(killed)return
     const el=$('.arrival')
     el.textContent=msg;el.classList.add('visible')
     clearTimeout(arrivalTimer)
     arrivalTimer=setTimeout(()=>el.classList.remove('visible'),time)
   }
   function clearCourse(){
     held=[];tapped='';queue=[];targetPath=[];dest=null
     for(const el of Object.values(arrows))el.classList.remove('pressed')
   }
   function stop(cancelMotion=false){
     releaseStick()
     clearCourse()
     if(cancelMotion&&!alarm){heroX=f.x;heroY=f.y;frame=0;travel=null}
     if(!killed)updateHUD(true)
   }
   function footfall(d,t){
     if(killed||paused||alarm||s.phase!=='field')return
     if(tip&&!tip.hidden)tip.hidden=true
     const fromX=f.x,fromY=f.y,fromDir=f.dir
     const result=G.step(s,d)
     lastMove=t
     if(!result){
       if(fromDir!==f.dir)save()
       if(queue.length||dest)stop()
       updated=true;return
     }
     travel={t,fromX,fromY,result,landed:false,ms:motion?(dest?146:180):90}
     if(master)frame=(f.steps-1)%2*8
     updated=true
     if(result.encounter){
       alarm=true;releaseStick();clearCourse()
       wrap.classList.add('busy')
     }
     if(result.collected){
       const n=J.noteCount(s)
       $('#field-money').textContent=s.coins;$('#field-notes').textContent=n+' / 3'
       Music.chord([1,4,5][n-1]);Music.fx(n===3?'combo':'coin')
       alert(n===3?'三音合鳴 · 本章每戰首回合護盾 +'+(master?4:8):'拾得音符 · 金幣 +8　'+n+' / 3')
       resetMinimap()
     }else if(result.area>=0&&f.noise===1){Music.fx('rustle');alert('草叢有動靜，繼續走動⋯',1150)}
     save()
   }
   function encounter(){
     lockedIn=true
     $('.arrival').classList.remove('visible')
     if(!motion){onEncounter();return}
     wrap.classList.add('spotted')
     const veil=$('.encounter')
     veil.style.setProperty('--focus-x',px(f.x)+'px')
     veil.style.setProperty('--focus-y',py(f.y)-tile*.8+'px')
     veil.style.setProperty('--banner-y',py(f.y)>H*.63?'26%':'66%')
     veil.innerHTML=`<span class="alertbang" style="left:${px(f.x)}px;top:${py(f.y)-tile*1.86}px">!</span><div><small>遭 遇 戰</small><b>${s.b.name}</b></div>`
     Music.fx('incoming')
     arrivalTimer=setTimeout(()=>{if(!killed)onEncounter()},860)
   }
   function land(t){
     if(travel.landed)return
     travel.landed=true
     const grass=travel.result.area>=0,x=f.x,y=f.y
     const bridge=act===0&&x>=25&&x<=29&&(y===11||y===23||y===24)||act===2&&y===7&&x>=9&&x<=44
     const shore=act===2&&((y>=12&&y<=18&&x>=20)||(y===8&&(x<10||x>41)))
     const surface=grass?'grass':bridge?'wood':shore?'water':['earth','stone','earth','ash'][act]
     cv.dataset.surface=surface
     Music.foot(surface,f.steps)
     if(!motion)return
     const color=grass?palettes[act][4]:bridge?'#ffc684':shore?'#c3edff':['#ffe4a9','#fff4cd','#c8dbed','#ff9977'][act]
     const [dx,dy]=J.directions[f.dir],k=(f.steps%2?1:-1)*.13
     dust.push({x:x+k*dy-.09*dx,y:y+.25-k*dx-.09*dy,t,color,leaf:grass,shore})
   }
   function complete(){
     const r=travel.result
     heroX=f.x;heroY=f.y;travel=null;frame=0
     if(r.encounter){encounter();return}
     if(dest&&!queue.length){
       const a=dest
       dest=null;targetPath=[]
       if(!['walk','note','wild'].includes(a.type)){
         if(J.active(s,a)&&J.distance(f,a)<2){updateHUD(true);onArrival(a.id);return}
       }
     }
     updateHUD()
   }
   function loop(t){
     if(killed)return
     raf=requestAnimationFrame(loop)
     if(paused||document.hidden||lockedIn)return
     if(travel){
       const u=Math.min(1,Math.max(0,(t-travel.t)/travel.ms))
       heroX=travel.fromX+(f.x-travel.fromX)*u;heroY=travel.fromY+(f.y-travel.fromY)*u
       frame=master?(f.steps-1)%2*8+Math.min(7,Math.floor(u*8)):(motion&&u>.12&&u<.86?(f.steps%2?1:3):0)
       if(u>=.86)land(t)
       if(u>=1){settle=t;complete()}
       updated=true
       if(killed||paused)return
     }
     if(!travel&&!alarm){
       const d=stick?.dir||tapped||held.at(-1)||queue[0]
       if(d&&t-lastMove>72){
         if(!stick?.dir&&!tapped&&!held.length){queue.shift();targetPath.shift()}
         tapped=''
         footfall(d,t)
       }
     }
     if(updated||motion&&(t-settle<84||t-lastDraw>=48)){
       draw(t);lastDraw=t;updated=false
     }
   }
   function begin(d){
     if(alarm||paused||killed||!J.directions[d])return
     releaseStick()
     unlockAudio()
     queue=[];targetPath=[];dest=null
     if(!held.includes(d))held.push(d)
     tapped=d
     arrows[d].classList.add('pressed')
     updateHUD()
   }
   function end(d){
     held=held.filter(k=>k!==d)
     if(stick?.dir!==d)arrows[d].classList.remove('pressed')
   }
   function routeTo(point){
     if(killed||paused||alarm||!point||s.phase!=='field')return false
     unlockAudio();stop(true)
     const path=J.hunt(s,point)
     if(path===null){alert('這裡無法通行，請點選草地或小路',1500);return false}
     if(point.type!=='walk'&&point.type!=='note'&&point.type!=='wild'&&path.length)path.pop()
     if(!path.length){
       if(!['walk','wild','note'].includes(point.type))onArrival(point.id)
       return true
     }
     dest=point;queue=path
     let x=f.x,y=f.y
     targetPath=path.map(d=>{const [dx,dy]=J.directions[d];x+=dx;y+=dy;return [x,y]})
     updateHUD(true);updated=true
     return true
   }
   function walk(id){
     const p=J.point(s,id)
     if(p&&eligible(p))routeTo(p)
   }
   function interact(){
     if(alarm||paused||killed)return
     if(dest){stop(true);updated=true;return}
     close=J.near(s)
     if(close){stop(true);onArrival(close.id);return}
     const g=J.grass(s,f.x,f.y)
     routeTo(g>=0?J.point(s,'wild'+g):J.goal(s))
   }
   // A single pointer owns the stick. Ground taps still reach the map until
   // the finger travels far enough, or stays down to summon the floating pad.
   const pad=$('.pad'),knob=pad.querySelector('.grip'),tip=pad.querySelector('.pad-tip')
   const arrows=Object.fromEntries(Array.from(pad.querySelectorAll('[data-dir]'),el=>[el.dataset.dir,el]))
   let consumed=false
   function releaseStick(){
     if(!stick)return
     const {id,owner,timer,dir}=stick
     stick=null
     clearTimeout(timer)
     if(dir)arrows[dir].classList.remove('pressed')
     pad.classList.remove('engaged','floating')
     pad.style.removeProperty('transform')
     pad.style.maskImage=pad.style.webkitMaskImage=''
     knob.style.removeProperty('transform')
     if(owner.hasPointerCapture(id))owner.releasePointerCapture(id)
   }
   function armStick(){
     if(!stick||stick.active||paused||killed||alarm)return
     clearTimeout(stick.timer)
     stick.active=true
     if(tip)tip.hidden=true
     consumed=true
     // Clear the route, but allow the current step to land normally.
     clearCourse()
     unlockAudio()
     pad.classList.add('engaged')
     if(stick.owner===cv){
       pad.classList.add('floating')
       pad.style.transform='translate('+(stick.x-stick.cx)+'px,'+(stick.y-stick.cy)+'px)'
     }
     updateHUD()
     updated=true
   }
   function aimStick(x,y){
     const a=stick,dx=x-a.x,dy=y-a.y,r=Math.hypot(dx,dy)
     if(!a.active){
       if(r<10)return
       armStick()
     }
     const scale=a.range/Math.max(a.range,r)
     knob.style.transform='translate('+Math.round(dx*scale)+'px,'+Math.round(dy*scale)+'px)'
     let dir=''
     // Different enter/exit thresholds suppress drift. Near a diagonal,
     // keep the previous axis until the thumb has clearly crossed over.
     if(r>=(a.dir?6:a.dead)){
       a.dead=10
       const bias=!a.dir ? 1 : (a.dir==='left'||a.dir==='right') ? .8 : 1.25
       dir=Math.abs(dx)>Math.abs(dy)*bias?(dx>0?'right':'left'):(dy>0?'down':'up')
     }
     if(a.dir===dir)return
     if(a.dir)arrows[a.dir].classList.remove('pressed')
     a.dir=dir
     if(!dir)return
     arrows[dir].classList.add('pressed')
     // Commit the first tile immediately, even for a very short flick.
     // A change of direction while walking is sampled at the next tile.
     if(!travel)footfall(dir,performance.now())
   }
   function pressStick(e){
     if(stick||paused||killed||alarm||e.button!==0||!e.isPrimary)return
     consumed=false
     const owner=e.currentTarget,ground=owner===cv
     if(ground&&e.clientX>=W/2)return
     const box=pad.getBoundingClientRect()
     if(!box.width)return
     const cx=box.left+box.width/2,cy=box.top+box.height/2
     // The fixed grip can be picked up off-centre. Keep its visible centre
     // neutral even then, and let a direct press on an arrow step immediately.
     const radius=Math.hypot(e.clientX-cx,e.clientY-cy)
     const dead=!ground&&radius<box.width*.17?Math.max(10,radius+4):10
     stick={id:e.pointerId,owner,cx,cy,x:ground?e.clientX:cx,y:ground?e.clientY:cy,
       radius:box.width/2,range:box.width*.214,dead,dir:'',active:false,timer:0}
     owner.setPointerCapture(e.pointerId)
     if(ground)stick.timer=setTimeout(armStick,190)
     else{
       e.preventDefault()
       armStick()
       if(radius>=dead)aimStick(e.clientX,e.clientY)
     }
   }
   for(const owner of [pad,cv]){
     on(owner,'pointerdown',pressStick)
     on(owner,'contextmenu',e=>{if(stick||owner===pad)e.preventDefault()})
     on(owner,'lostpointercapture',e=>{
       if(e.target===owner&&stick?.id===e.pointerId&&stick.owner===owner)releaseStick()
     })
   }
   on(window,'pointermove',e=>{
     if(stick?.id!==e.pointerId)return
     if(e.pointerType==='mouse'&&!(e.buttons&1)){releaseStick();return}
     aimStick(e.clientX,e.clientY)
   })
   for(const ev of ['pointerup','pointercancel'])on(window,ev,e=>{
     if(stick?.id===e.pointerId)releaseStick()
   })
   on(pad,'click',e=>{
     const d=e.target.closest('[data-dir]')?.dataset.dir
     if(d&&e.detail===0){begin(d);end(d)}
   })
   on(cv,'click',e=>{
     if(alarm||paused||consumed||stick)return
     const box=cv.getBoundingClientRect()
     const x=Math.floor((e.clientX-box.left-camX)/tile),y=Math.floor((e.clientY-box.top-camY)/tile)
     const spot=points.find(p=>eligible(p)&&p.type!=='wild'&&p.x===x&&(p.y===y||p.y===y+1))
     if(spot){routeTo(spot);return}
     const grass=J.grass(s,x,y)
     if(grass>=0){walk('wild'+grass);return}
     // Buildings and trees intercept movement. Clicking the facade targets its doorstep.
     if(!J.open(act,x,y)){
       const p=points.find(p=>eligible(p)&&['shop','boss','rest'].includes(p.type)&&Math.abs(p.x-x)<=3&&p.y-y>=0&&p.y-y<=5)
       if(p){routeTo(p);return}
     }
     routeTo({x,y,type:'walk'})
   })
   on(window,'keyup',e=>{const d=keys(e);if(d)end(d)})
   on(window,'blur',()=>stop(true))
   on(document,'visibilitychange',()=>{if(document.hidden)stop(true);else updated=true})
   on(window,'pagehide',()=>stop(true))
   on(window,'resize',()=>{releaseStick();resize()})
   if(!scene.complete){
     on(scene,'load',()=>{updated=true;resetMinimap();draw(performance.now())})
     on(scene,'error',()=>{updated=true;toast('目前顯示路線圖，仍可照常探索')})
   }
   resize();updateHUD(true)
   raf=requestAnimationFrame(loop)
   return {walk,routeTo,interact,alert,
     pause(active){
       if(active&& !paused)stop(true)
       paused=active
       if(!active){updated=true;lastDraw=-Infinity;updateHUD(true)}
     },
     key(e){
       if(alarm||paused||killed)return
       const d=keys(e)
       if(d){e.preventDefault();if(!e.repeat)begin(d);return true}
       if(e.key==='Escape'&&dest){stop(true);updated=true;return true}
       return false
     },
     get busy(){return alarm},
     destroy(){
       killed=true;releaseStick();cancelAnimationFrame(raf);clearTimeout(arrivalTimer);controller.abort()
     }
   }
 }
 return {mount,atlas,markerName,photo,types}
})()
