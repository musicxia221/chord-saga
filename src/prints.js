/* Chord SAGA V. A musician's permanent catalogue is separate from run RNG
 * and from the four-bar combat state. Only one facsimile enters a starter. */
const Prints=(()=>{
 'use strict'
 // The last three cells of each suit are reserved for role-specific art.
 const art={
   suitsArt:['heart','spade','diamond','club'],
   themes:['薔薇王庭','蒼雷城堡','琥珀日輪','翡翠聖林'],
   signatures:[[0,14],[1,13],[2,13],[3,13],[3,14]],
   backs:[[3,15],[1,15],[2,15],[0,15],[2,14]]
 }
 const titles=[
  '林間答句 枝頭鐘聲 逆行賦格 翠羽卡農 石柱對題 深谷低音 石鼓變奏 銅管疊影 舟中回文 星河複音 月下聖詠 碧波鏡像 紅蓮風琴 燼中低音 金烏賦格 不滅對位',
  '林間弱起 鹿角齊鳴 夜梟震音 破曉定音 雷鳴石徑 巨象踏歌 鍛鐵強奏 峽谷回旋 風暴前夕 月下戰鼓 青龍怒濤 逆浪進行 赤焰序曲 灰燼怒號 焚天一擊 晨星凱歌',
  '林梢掠影 銀鈴連珠 逐翼飛鍵 雨後琶音 石級疾行 斷崖八度 裂岩滑奏 群峰競逐 舟尾星雨 月光跳音 瀑布華彩 潮頭雙手 飛焰練習 熾熱踏板 金翎狂想 隕星連奏',
  '葉隙小調 林中低語 靜夜羽音 霧光前奏 石窟詠嘆 山嵐搖籃 遠峰夜歌 離谷圓舞 月下折舟 湖心慢板 青龍夜曲 露珠柔板 餘燼柔光 薪火離歌 燈下獨白 破曉終章',
  '翡翠霧色 苔間微光 靈梟之夢 翠影疊彩 礦石藍調 斜陽石壁 琥珀鼓聲 峰巒折光 月湖倒影 浮帆晚照 龍鱗虹彩 深水銀光 朱雀羽色 煙火碎影 金陽之海 極光萬象'
 ]
 // Four different rank/suit combinations per movement, ordered by source.
 const ranks=[
  [3,2,4,1, 2,5,6,3, 5,6,1,2, 4,7,5,3],
  [2,1,5,4, 3,6,5,2, 1,3,5,7, 6,5,7,1],
  [4,3,5,6, 6,2,7,3, 3,5,4,8, 5,7,6,2],
  [1,5,2,6, 4,2,3,1, 6,3,5,4, 3,7,1,5],
  [3,4,1,5, 5,6,3,2, 4,1,2,7, 2,3,5,6]
 ]
 const suits=[
  [1,0,3,2, 3,1,0,2, 3,2,0,1, 2,1,0,3],
  [0,3,1,2, 1,0,2,3, 1,2,3,0, 1,0,3,2],
  [3,0,2,1, 3,2,1,3, 2,0,1,3, 1,2,0,3],
  [2,3,1,0, 1,2,3,0, 2,0,1,3, 1,0,3,2],
  [1,3,2,0, 2,3,0,1, 2,1,3,0, 2,3,1,0]
 ]
 const awards=['首勝','踏查','領主','再演']
 const tasks=['在本章贏得一場戰鬥','集齊本章 3 枚音符並解開試音臺','擊敗本章領主','用同一音樂家在另一局再次贏得本章首戰']
 const conditions=['本句發動模仿','本句帶有黑桃','依序連奏至少兩鍵','短奏蓄月或本句釋放月光','本句包含至少三種花色']
 const skills=['攻擊 +5','護盾 +5','共鳴 +6','回復 2 生命']
 // Keep the rank histogram stable and never overwrite the gold card.
 // If suits differ, replace the most plentiful matching-rank suit.
 function slot(deck,p){
   const choices=deck.slice(0,-1).map((c,i)=>({r:c.r??c[0],s:c.s??c[1],i}))
   const freq=[0,0,0,0]
   for(const c of choices)freq[c.s]++
   const matches=choices.filter(c=>c.r===p.r)
   return (matches.find(c=>c.s===p.s)||matches.sort((a,b)=>freq[b.s]-freq[a.s])[0])?.i??8
 }
 const plates=titles.flatMap((text,owner)=>text.split(' ').map((name,i)=>{
   const act=i>>2,source=i%4,kind=(source+act+owner)%4
   const id=owner*16+i+1
   return {id,name,act,owner,source,kind,r:ranks[owner][i],s:suits[owner][i],
     rule:conditions[owner]+'，'+skills[kind],task:tasks[source],origin:awards[source]}
 }))
 const find=id=>Number.isInteger(id)&&id>0&&id<=plates.length?plates[id-1]:null
 function normalize(data){
   const owned=[...new Set((Array.isArray(data?.owned)?data.owned:[]).filter(find))].sort((a,b)=>a-b)
   const equipped=titles.map((_,i)=>{
     const id=data?.equipped?.[i]
     return owned.includes(id)&&find(id).owner===i?id:0
   })
   return {owned,equipped}
 }
 function merge(a,b){
   const A=normalize(a),B=normalize(b)
   return normalize({owned:[...A.owned,...B.owned],equipped:A.equipped.map((id,i)=>id||B.equipped[i])})
 }
 function equip(data,id){
   const plate=find(id)
   if(!plate||!data.owned.includes(id))return false
   data.equipped[plate.owner]=data.equipped[plate.owner]===id?0:id
   return true
 }
 function fit(s,data){
   if(s.daily||s.started||s.wins||s.field?.steps||s.phase!=='field'||s.deck.length!==16||s.deck.some(c=>c.print))return false
   const plate=find(data?.equipped?.[s.maestro])
   if(!plate||plate.owner!==s.maestro||!data.owned.includes(plate.id))return false
   Object.assign(s.deck[slot(s.deck,plate)],{r:plate.r,s:plate.s,print:plate.id})
   return true
 }
 function check(s,c){
   const p=find(c?.print)
   return p&&s.maestro===p.owner&&c.r===p.r&&c.s===p.s?p:null
 }
 // A first victory is counted once per run, even after reload or import.
 // A completion on the map is immediate, regardless of the order of the stops.
 function collect(data,s){
   if(!Number.isInteger(s?.maestro)||!s.field)return []
   const ids=[],base=s.maestro*16+s.act*4+1,run=s.prints??=[]
   const grant=id=>{
     if(!run.includes(id)){run.push(id);run.sort((a,b)=>a-b)}
     if(!data.owned.includes(id)){data.owned.push(id);ids.push(id)}
   }
   if(s.wins>s.act*4&&!run.includes(base)){
     if(data.owned.includes(base))grant(base+3)
     grant(base)
   }
   if(s.field.done.includes('tune')&&[0,1,2].every(n=>s.field.done.includes('note'+n)))grant(base+1)
   if(s.fragments>s.act)grant(base+2)
   if(ids.length)data.owned.sort((a,b)=>a-b)
   return ids
 }
 function effect(s,cards,e,ncolors){
   const c=cards.find(card=>card.print)
   const p=check(s,c)
   if(!p)return null
   const active=[e.voices>0,cards.some(k=>k.s===1),e.voices>=2,e.voices>0,ncolors>=3][p.owner]
   if(!active)return null
   return {id:p.id,hit:p.kind===0?5:0,block:p.kind===1?5:0,res:p.kind===2?6:0,heal:p.kind===3?2:0}
 }
 return {art,plates,find,slot,normalize,merge,equip,fit,check,collect,effect}
})()
if(typeof module!=='undefined')module.exports=Prints
