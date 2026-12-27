/* Readable in the field, at a reward, or before a run. Collection clicks
 * cannot change the contents or order of the current hand. */
const Museum=({G,C,asset,icon,box,action,row})=>{
 const P=Prints,D=Dynamics
 const num=id=>String(id).padStart(2,'0')
 function tile(p,cls=''){
   const src=asset('plates_'+C.masters[p.owner].id)
   return `<span class="miniature ${cls}" aria-hidden="true" style="--col:${p.source};--line-no:${p.act}"><img src="${src}" alt=""></span>`
 }
 const label=p=>G.ranks[p.r]+G.suits[p.s]+'︎'
 const engrave=p=>`<span class="engrave-card type-${p.source}" style="--chapter:${D.chapters[p.act].color}"><img src="${asset('act'+p.act)}" alt="">${tile(p)}<b class="suit-${p.s}">${label(p)}</b><strong>${p.name}</strong></span>`
 function found(ids){
   const p=P.find(ids?.at(-1))
   if(!p)return ''
   return `<button class="discovery" data-do="open-print" data-id="${p.id}">${engrave(p)}
   <span><b>新藏譜　·　${p.name}</b><small>已永久收錄　·　可裝入下一局</small></span>${icon('next')}</button>`
 }
 function library(data,id,home){
   const p=P.find(id),m=C.masters[p.owner],equipped=data.equipped[p.owner],active=equipped===p.id,unlocked=data.owned.includes(p.id)
   const subset=P.plates.filter(x=>x.owner===p.owner)
   const count=who=>data.owned.filter(k=>P.find(k).owner===who).length
   const tabs=C.masters.map((h,i)=>`<button data-do="artist-tab" data-index="${i}" aria-pressed="${p.owner===i}" style="--gem:${h.color}"><img src="${asset('pixel_'+h.id)}" alt=""><span>${h.name}<small>${count(i)} / 16</small></span></button>`).join('')
   const casework=D.chapters.map((ch,a)=>`<div style="--chapter:${ch.color}"><em>${ch.roman}<small>${G.movements[a]}</small></em>${subset.slice(a*4,a*4+4).map(k=>{
     const found=data.owned.includes(k.id),on=k.id===equipped
     return `<button data-do="study" data-id="${k.id}" aria-pressed="${k.id===id}" class="print-slot ${found?'owned':''} ${on?'equipped':''}" aria-label="${k.name} · ${on?'已裝備':found?'已收錄':k.task}">
     ${found?`${tile(k)}<b>${label(k)}</b>`:icon('lock')}<small>${on?'已裝備':k.origin}</small></button>`
   }).join('')}</div>`).join('')
   const [r,s]=m.deck[P.slot(m.deck,p)]
   const study=`<div class="print-focus" style="--gem:${m.color}">${engrave(p)}
      <div><b>№ ${num(p.id)}　·　${G.movements[p.act]}　·　${p.origin}</b>
      <h3>${p.name} <small>${label(p)}</small></h3>
      <p>${G.catalog[p.r][0]}　·　${p.rule}。</p>
      <p class="print-req">${unlocked?'已收錄。下局替換 '+G.ranks[r]+G.suits[s]+'︎，維持 16 張。':p.task+'。'}</p></div>
   </div>`
   return box('音樂家藏譜　·　'+data.owned.length+' / 80','藏譜冊',
     `<div class="folio-tabs">${tabs}</div><div class="album-stage"><div class="cabinet">${casework}</div>${study}</div>
     <p class="album-hint">${home?'每人可裝備一張。每日挑戰使用原始牌組。':'裝備會在下一局生效，本局手牌保持原樣。'}</p>`,
     action('close','返回')+action('preview-print',icon('note')+' 試聽')+
     action('bind',unlocked?(active?'卸下藏譜':'裝備給'+m.name):'待解鎖','gold',unlocked?'':'disabled'),'museum')
 }
 // Once the gate opens all wild tiles are quiet. A detour before the boss
 // cannot trap the player in another encounter or skip a remaining note.
 function route(s,library){
   if(s.phase!=='field'||!G.modern(s))return ''
   const item=P.find(16*s.maestro+4*s.act+2)
   if(library.owned.includes(item.id))return ''
   const spots=Journey.spots(s),hasPuzzle=s.field.done.includes('tune')
   const notes=spots.filter(x=>x.type==='note').sort((a,b)=>Journey.distance(a,s.field)-Journey.distance(b,s.field))
   const go=notes[0]||spots.find(x=>x.type==='tune')
   if(!go)return ''
   const desc=`音符 ${3-notes.length}/3　·　試音臺${hasPuzzle?'已解開':'未解開'}`
   return `<button class="visit-print" data-do="walk" data-spot="${go.id}">${tile(item)}
     <span><b>踏查　·　${item.name}</b><small>${desc}</small></span>
     <em>${go.type==='note'?'找音符':'去解題'}${icon('next')}</em></button>`
 }
 function chapter(i,library,who,s,home){
   const c=D.chapters[i],p=who*16+i*4+1
   const statuses=Array.from({length:4},(_,j)=>`<button data-do="open-print" data-id="${p+j}">${icon(library.owned.includes(p+j)?'check':'lock')}${P.find(p+j).origin}</button>`).join('')
   const gate=G.bosses[i],guardian=C.guardians[i]
   const challenge=[['同點數的牌留一張，下一句才能接著模仿。','先出紅心，蓄勢後再用黑桃回敬。','保留一張能串起三連號的中間牌。','先用兩張牌蓄月，把四張留給滿月。','缺一色時，先收手等下一輪。'][who],
     '留一拍可以補 3 盾，也能幫你敲開石甲。','漲潮留牌，退潮再用滿奏收尾。','湊不出三色時，換掉手中的重複花色。'][i]
   return box('MOVEMENT '+c.roman+'　·　'+G.keys[i]+' 大調',G.movements[i],`<div class="chapter-plate" style="--chapter:${c.color}">
     <img src="${asset('act'+i)}" alt=""><img src="${asset(gate[0])}" alt="${gate[1]}">
     <span>${icon(c.icon)}<b>${c.title}</b><small>${c.goal}</small></span></div>
     <div class="rules">${row(c.title,c.text)}${row('樂句提示',challenge)}${row('弱點 · '+C.weakLabels[i],guardian[1]+' 與 '+gate[1]+' 有相同的弱點，命中會追加攻擊與護盾。')}</div>
     <div class="seals">${statuses}</div>${!home&&s.act===i?route(s,library):''}`,(!home&&s.phase==='field'?action('map',icon('map')+' 地圖'):'')+action('close','返回','gold'),'programme')
 }
 return {found,library,chapter,tile,route}
}
