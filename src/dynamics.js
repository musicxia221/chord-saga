/* All decisions for a phrase are pure. In particular, nothing here
 * spends resonance until the player has actually chosen a response. */
const Dynamics=(()=>{
 'use strict'
 const guard=6,cost=20,power=12,reserve=6,cap=80
 const chapters=[
  {title:'林間回聲',tag:'同點成對 +4 盾',text:'同一句中出現兩張相同點數，回聲會替你再擋 4 點。',goal:'找回鐘樓遺落的第一頁。',color:'#99e7c6',dark:'#0d3028',roman:'I',icon:'grass'},
  {title:'石甲',tag:'集 12 盾擊碎石甲',text:'每回合石甲抵消 8 攻。累積 12 盾就能擊碎它，改為追加 4 攻。',goal:'聽見山腹裡第二次鼓聲。',color:'#ffd18e',dark:'#452716',roman:'II',icon:'shield'},
  {title:'月潮',tag:'漲潮短奏，退潮滿奏',text:'奇數回合是漲潮，打 1 至 3 張加 8 盾。偶數回合是退潮，打滿 4 張加 9 攻。',goal:'送月亮回到水面。',color:'#a4d9ff',dark:'#102449',roman:'III',icon:'moon'},
  {title:'薪火',tag:'三種花色熄火 +8 攻',text:'每回合結束多一層火，每層使敵方下次攻擊多 4 點，最多三層。用至少三種花色熄火並追加 8 攻。',goal:'在燃盡前補上最後一行。',color:'#ffae8c',dark:'#49191b',roman:'IV',icon:'fire'}
 ]
 function badge(s){
   const b=s.b
   if(s.act===2)return b.turn%2?'漲潮 · 1–3 張 +8 盾':'退潮 · 4 張 +9 攻'
   if(s.act===3)return (s.phase==='reaction'?'下輪火勢 ':'火勢 ')+(b.heat||0)+'/3 · 三色熄火'
   return chapters[s.act].tag
 }
 function terrain(s,cards,block,colors){
   const b=s.b,out={hit:0,block:0,heat:0,label:''}
   if(s.act===0&&new Set(cards.map(c=>c.r)).size<cards.length){
     out.block=4;out.label='回聲 +4 盾'
   }else if(s.act===1){
     out.hit=block>=12?4:-8;out.label=out.hit>0?'破甲 +4 攻':'石甲 −8 攻'
   }else if(s.act===2){
     if(b.turn%2&&cards.length<=3){out.block=8;out.label='漲潮 +8 盾'}
     if(!(b.turn%2)&&cards.length===4){out.hit=9;out.label='退潮 +9 攻'}
   }else if(s.act===3){
     if(colors>=3){out.hit=8;out.label='熄火 +8 攻'}
     else{out.heat=Math.min(3,(b.heat||0)+1);out.label='下回合火勢 '+out.heat+'/3'}
   }
   return out
 }
 function defence(b,p,hp,available){
   const guardLoss=Math.max(0,p.damage-guard)
   const bank=Math.min(reserve,Math.max(0,p.block+guard-p.foe.power))
   const surge=!b.ward&&guardLoss>0&&available>=cost
   return {guardLoss,bank,surge,surgeLoss:Math.max(0,guardLoss-power),fatal:guardLoss>=hp}
 }
 function replies(s,p,base){
   const b=s.b,f=p.foe
   const {guardLoss,bank,surge,surgeLoss}=defence(b,p,s.hp,b.res)
   const charge=d=>s.maestro===1?Math.min(3-b.charge,d?1:2):0
   const defended=(id,title,damage,stored,res,spend=0)=>{
     const gain=charge(damage)
     const info=[damage>=s.hp?'受傷 '+damage+' · 戰敗':damage?'受傷 '+damage:'完全格擋',
       res?'共鳴 +'+res:spend?'共鳴 −'+spend:'',stored?'留盾 '+stored:'',gain?'蓄勢 +'+gain:'']
     return {...base,id,title,damage,blocked:f.power-damage,perfect:!damage,res,spend,
       bank:stored,charge:gain,desc:info.filter(Boolean).join(' · ')}
   }
   const dmg=p.damage
   const reflected=dmg>=s.hp?0:Math.min(b.hp,7+2*s.act+(dmg?0:5))
   const list=[
     defended('guard','防守',guardLoss,bank,Math.min(cap-b.res,guardLoss?2:8)),
     {...base,id:'counter',title:'反擊',damage:dmg,blocked:f.power-dmg,reflected,perfect:!dmg,
      desc:dmg>=s.hp?'受傷 '+dmg+' · 戰敗':(dmg?'受傷 '+dmg:'無傷')+' · 反擊 '+reflected}
   ]
   if(surge)list.push(defended('surge','共鳴盾',surgeLoss,0,0,cost))
   return list
 }
 return {chapters,badge,terrain,defence,replies,guard,reserve,cost,power,cap}
})()
if(typeof module!=='undefined')module.exports=Dynamics
