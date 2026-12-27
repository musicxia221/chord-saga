/* Character sheet, costume design and rotating walk preview. */
const Lobby=(()=>{
 'use strict'
 const J=Journey
 const trims=['短禮服','旅行斗篷','燕尾服']
 const inks=['#91e0b8','#ff966c','#80bffc','#d4a3ff']
 let ticker=0
 function model(m,look,dir='right',cls=''){
   return `<canvas class="paperdoll walking-model ${cls}" role="img" aria-label="${m.name} · ${Troupe.names[Troupe.model(m)]}造型" width="112" height="112" data-dir="${dir}" data-master="${m.id}" data-model="${look.join(',')}"></canvas>`
 }
 function edit(face,look,dir,icon,m,asset,pose=0){
   const opts=(m?trims:J.outfits).map((name,i)=>`<button data-do="outfit" data-index="${i}" aria-pressed="${i===look[0]}">${name}</button>`).join('')
   const swatches=J.dyes.map((name,i)=>`<button data-do="dye" data-index="${i}" aria-pressed="${i===look[1]}" aria-label="${name}" title="${name}" style="--dye:${m?inks[i]:Actors.dyes[i][3]}"><i></i></button>`).join('')
   if(m){
     const stance=['行走','出招','格擋'].map((word,i)=>`<button data-do="preview-move" data-index="${i}" aria-pressed="${pose===i}">${word}</button>`).join('')
     const act=[0,3,1,2,2][Troupe.model(m)]
     return `<div class="look-edit full-figure" data-action="${['walk','strike','block'][pose]}" style="--spark:${m.color}">
       <button class="mannequin" data-do="turn-model" title="點擊人物轉向" aria-label="轉動像素人物">
         <img aria-hidden="true" alt="" src="${asset('act'+act)}">
         <img class="sitter" src="${asset('solo_'+m.id)}" alt="${m.name}立繪" draggable="false">
         ${model(m,look,pose?'right':dir,'fitting-model')}<span>${icon('turn')}</span>
       </button>
       <div class="dressings">
         <div class="pose-caption">動作預覽</div><div class="wardrobe stances" aria-label="動作預覽">${stance}</div>
         <div class="pose-caption">服裝款式</div><div class="wardrobe" aria-label="服裝">${opts}</div>
         <div class="swatches"><span>衣色</span>${swatches}<small>${J.dyes[look[1]]}</small></div>
       </div>
     </div>`
   }
   return `<div class="look-edit">
     <button class="mannequin" data-do="turn-model" title="轉動人物" aria-label="轉動像素人物"><canvas class="paperdoll" width="40" height="48" data-dir="${dir}" data-role="${face}" data-model="${look.join(',')}"></canvas><span>${icon('turn')}</span></button>
     <div class="dressings"><div class="wardrobe" aria-label="服裝">${opts}</div><div class="swatches"><span>衣色</span>${swatches}<small>${J.dyes[look[1]]}</small></div></div>
   </div>`
 }
 function dial(){
   const marks=Array.from({length:96},(_,i)=>`<path transform="rotate(${i*3.75})" d="M0 -294v${i%8===0?18:i%4===0?10:4}"/>`).join('')
   const petals=Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5})" d="M0 -270Q3 -239 49 -213Q4 -230 0 -171Q-4 -230 -49 -213Q-3 -239 0 -270Z"/>`).join('')
   return `<svg viewBox="-307 -307 614 614" class="dial" aria-hidden="true" fill="none" stroke="currentColor"><circle r="298"/><circle r="293" stroke-width="3"/>${marks}${petals}<circle r="271"/><circle r="265"/><circle r="212"/><circle r="209"/></svg>`
 }
 function mount({maestro,look,sound,hard,canResume,xp,icon,button,asset,root,library,records,restoring}){
   const m=Concerto.masters[maestro],P=Prints
   const faces=Concerto.masters.map((p,i)=>`<button class="composer" data-do="maestro" data-index="${i}" aria-label="${p.name}，${p.style}" aria-pressed="${i===maestro}" style="--tint:${p.color}">
     <img src="${asset('pixel_'+p.id)}" draggable="false" alt="${p.name}像素肖像">
     <span><strong>${p.name}</strong><small>${p.style}</small></span><i>${icon('star')}</i></button>`).join('')
   const heroCard=P.find(library.equipped[maestro])
   const sigil=icon(['duet','bolt','wind','moon','lyre'][maestro])
   const chapterArt=[0,3,1,2,2][maestro]
   const movements=Dynamics.chapters.map((c,i)=>{
     const has=(records[maestro]?.wins||0)>i*4
     const n=library.owned.filter(id=>{let p=P.find(id);return p.owner===maestro&&p.act===i}).length
     return `<button data-do="chapter" data-index="${i}" class="destination" style="--tint:${c.color}"><img src="${asset('act'+i)}" alt=""><b>${c.roman}</b><span>${Saga.movements[i]}<small>${c.title}　·　藏譜 ${n}/4</small></span>${icon(has?'check':'next')}</button>`
   }).join('')
   root.innerHTML=`<section class="theatre art-${maestro}" aria-label="選擇音樂家" style="--gem:${m.color}">
    <div class="panorama"><img src="${asset('act'+chapterArt)}" alt=""></div>
    <div class="recital"><div class="halo">${dial()}</div><img src="${asset('solo_'+m.id)}" fetchpriority="high" draggable="false" alt="${m.name} · ${m.instrument}"></div>
    <div class="masthead">
      <span class="logo">${icon('lyre')}<span>和弦戰紀<small>CHORD SAGA</small></span></span>
      <span class="edition">✦　失落的第五聲部　✦</span>
      <div class="menu-tools"><button data-do="library" class="archive-link">${icon('cards')}<b>藏譜冊</b> ${library.owned.length}<small>/80</small></button>${Language.toggle()}${button('help','book','遊戲指南')}${button('audio',sound?'volume':'mute',sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</div>
    </div>
    <div class="portraits"><h2>選擇音樂家</h2><div class="panel5">${faces}</div></div>
    <div class="casting4">
     <div class="portrait-title"><small>${m.latin}</small>
       <div><h1>${m.name}</h1><b>${m.role}</b></div>
       <p>${m.intro}</p>
     </div>
     <div class="master-stats">
       <span>${icon('heart')} <strong>${m.max+(xp>=80?8:0)}</strong> 生命</span>
       <span>${icon('note')} ${m.instrument}</span>
       <button data-do="starter" aria-label="查看${m.name}的起始牌組與打法">${icon('cards')} 16 張牌 ${icon('next')}</button>
     </div>
     <button data-do="starter" class="power-card" aria-live="polite">
       <span class="power-disc">${sigil}</span>
       <span><b>${m.style}</b><small>${m.skill}</small></span>${icon('next')}
     </button>
     <div class="prepared"><button data-do="library" aria-label="查看或裝備收藏譜卡">${icon('cards')}<span>${heroCard?heroCard.name:'藏譜 '+library.owned.filter(id=>P.find(id).owner===maestro).length+'/16'}</span>${icon('next')}</button>
       <button data-do="wardrobe" class="costume" aria-label="${m.name}換裝，${Troupe.names[maestro]}，${J.dyes[look[1]]}${trims[look[0]]}" title="${m.name} · ${Troupe.names[maestro]}，點擊換裝">
         <span class="costume-figure" aria-hidden="true">${model(m,look,'down')}</span>
         <span class="costume-label"><b>${Troupe.names[maestro]}</b><small><span>${trims[look[0]]} · </span>換裝</small></span>${icon('next')}
       </button>
     </div>
     <div class="level4" aria-label="選擇難度"><span>演奏難度</span>
       <button data-do="normal" aria-pressed="${!hard}" title="每場換牌兩次">原奏</button>
       <button data-do="hard" aria-pressed="${hard}" title="敵人更強，每戰換牌一次，擊敗領主回復 5">狂想</button>
     </div>
     <button data-do="start" class="depart">${icon('star')}<span>${canResume?'展開新旅程':'踏入回聲森林'}</span>${icon('arrow')}</button>
     <div class="minorlinks">${canResume?`<button data-do="resume" title="繼續${restoring}的旅程">${icon('play')} 繼續${restoring}</button><i></i>`:''}<button data-do="daily">${icon('calendar')} 每日挑戰</button><i></i><button data-do="hall">${icon('note')} 演奏廳</button></div>
    </div>
    <div class="program">${movements}</div>
   </section>`
 }
 // Single preview clock for the home screen and fitting room. Never tick in battle.
 function animate(motion){
   clearInterval(ticker)
   const targets=Array.from(document.querySelectorAll('canvas.paperdoll'))
   const start=performance.now()
   const paint=()=>{
     if(motion&&document.hidden)return
     const ms=motion?performance.now()-start:0
     let live=false
     for(const cv of targets){
       if(!cv.isConnected)continue
       live=true
       const g=cv.getContext('2d'),m=cv.dataset.master,look=cv.dataset.model.split(',').map(Number)
       const demo=cv.closest('.full-figure')?.dataset.action||'walk'
       const beat=ms%1510
       const walk=demo==='walk'
       const action=walk?(motion?'walk':'idle'):(!motion||beat<820?demo:'idle')
       const n=walk?Math.floor(ms/40)%16:!motion?(demo==='block'?5:12):Math.min(23,Math.floor(beat/820*24))
       const sprite=m?Troupe.cel(m,look,cv.dataset.dir,action,n)
          :Actors.body(+cv.dataset.role,look,cv.dataset.dir,Math.floor(ms/198)%4,ms%4000>3850)
       if(m&&cv.dataset.pose!==action+'-'+n)cv.dataset.pose=action+'-'+n
       g.clearRect(0,0,cv.width,cv.height)
       g.drawImage(sprite,0,0)
     }
     if(!live)clearInterval(ticker)
   }
   if(targets.length){paint();if(motion)ticker=setInterval(paint,40)}
 }
 return {mount,animate,edit}
})()
