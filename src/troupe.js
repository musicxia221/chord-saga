/* Hand-drawn travelling players. Local feet y=90, centre x=0.
 * The first player adapts the supplied Bach piece. Four original performers
 * share its scale and tailoring. Titles refer to costumes, never identities. */
const Troupe=(()=>{
 'use strict'
 const W=112,H=112,origin=52,ground=104
 const names=Object.freeze(['晨鐘賦格','風暴交響','流光狂想','燭影夜曲','海上印象'])
 const standard=id=>[[0,0],[1,1],[2,3],[0,2],[1,0]][id]||[0,0]
 const ids=['bach','beethoven','liszt','chopin','debussy']
 const ink='#130f1c',line='#402432',brass='#6e371d',copper='#ae5c28',ochre='#de8c32',gold='#ffcd63',ivory='#ffedaa',shine='#fffad8'
 const silk=['#473036','#825644','#b38669','#dbb897','#f6deba','#fff2d1','#fff8e8']
 const skin=['#753126','#a64a31','#d37348','#f29d62','#ffc184','#ffda9f']
 const metal=['#17172a','#352d48','#575469','#9694b1','#cfcfe1','#fff7ee']
 const wood=['#210f1a','#4f2323','#7e3926','#be6037','#fcac54']
 const colors=[
  ['#061823','#073333','#095044','#147362','#20ab81','#78e0a6','#daffce'],
  ['#280e20','#54152a','#8d1f32','#c13933','#ee5836','#ff9455','#ffe399'],
  ['#131835','#172e58','#244a88','#336dae','#4c9cd5','#86d8ee','#ebfffe'],
  ['#211333','#401b4f','#5b2b77','#914599','#c564bf','#f79cd8','#ffe7f5']
 ]
 // The four dye slots are stable in old saves. The original dye uses the
 // colours of the concert costume. The cravat keeps its own silk and folds.
 const velvet=[
  ['#071219','#0a221e','#10392d','#155843','#338060','#5ba786','#abd4a0'],
  ['#130f18','#241d24','#362930','#524040','#856451','#bd9366','#edc490'],
  ['#1b0b19','#331023','#54152d','#781e40','#ad4763','#d26c89','#f4a284'],
  ['#09101e','#101a34','#17294d','#233e72','#395f9b','#628bc5','#adc6f0'],
  ['#041419','#09272b','#0c403d','#125751','#238375','#639e8f','#92d8bb']]
 const jewel=['#7bffa3','#ff5828','#ac37d7','#9eeeff','#2bffd2']
 const trims=[silk,
  [ink,'#490d13','#8c1816','#cf2314','#ff4d20','#ff8a47','#ffe6a3'],
  [ink,'#380e30','#701948','#a22369','#d758a1','#ffa3d3','#fff2fc'],
  [ink,'#171421','#292331','#473849','#857187','#baadac','#f2e0ce'],
  [ink,'#5e311a','#a96720','#de9937','#f9c459','#ffe6a0','#fffcdc']]
 const hair=[silk,
  ['#160f1b','#2b2023','#483738','#614b48','#84675a','#b48b70','#e5c89d'],
  ['#200e17','#3d171b','#60281b','#8b3922','#b95c2a','#de8c4a','#ffd59a'],
  ['#1d101b','#32161c','#502820','#703d2d','#925837','#b97b47','#edb376'],
  ['#100e17','#1d151e','#302127','#4e3334','#6b4841','#97684a','#cc905f']]
 const faces=[skin,
  ['#58221f','#893a24','#b65a30','#e08748','#fdb16c','#ffda9c'],
  ['#673026','#963f32','#c46941','#e89762','#ffc58b','#ffe5b3'],
  ['#742b2c','#9a4133','#c66d51','#eea079','#ffd0a1','#ffeed0'],
  ['#5e2523','#813722','#af5428','#d98346','#f5ab64','#ffd393']]
 const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
 const round=Math.round,pi=Math.PI
 const cache=new Map()
 function model(m){return typeof m==='number'?m:Math.max(0,ids.indexOf(m?.id||m))}
 // L/R alternate every tile. On the support side the heel remains at ground
 // height. The free leg bends at the knee, clears the path, then rolls onto the toe.
 function pose(id,action,n){
   const settle=action==='settle',walk=action==='walk'||settle,idle=action==='idle'
   const angle=(n+.5)*pi/8
   const weight=settle?(n<4?1:-1)*(1-(n%4+1)/4):walk?Math.cos(angle):0
   const air=walk&&!settle?Math.abs(Math.sin(angle)):0
   const breathe=idle?Math.sin(n*pi/12):0
   const bob=settle?round(Math.abs(weight)):walk?round(1.8-3.6*air):round(-1.3*breathe)
   const u=n/23,attack=action==='strike'||action==='finale',mighty=action==='finale'
   const hit=action==='hurt',block=action==='block',ready=action==='ready'
   const blend=(a,b)=>clamp((u-a)/(b-a))
   const pulse=(a,b,c)=>Math.sin(pi*.5*blend(a,b))*(1-blend(b,c)**2*(3-2*blend(b,c)))
   const wind=attack?pulse(0,.24,.43):0
   const swing=attack?pulse(.28,.49,.97):0
   const kick=attack?pulse(.33,.55,.92):0
   const flinch=hit?pulse(.015,.18,1):0,guard=block?pulse(0,.18,1):0
   const accent=ready?Math.sin(pi*u):0
   const brace=ready ? .19+.48*accent : guard
   const active=attack||hit||block||ready
   const lean=round(3*accent-5*wind+(id===1?10:7)*swing-8*flinch+3*brace)
   const drop=bob+round(-5*accent+4*wind+(id===2?-6:2)*swing+4*flinch+5*brace+(mighty?-4*wind:0))
   return {walk,idle,angle,weight,air,accent,settle,breathe,active,attack,mighty,hit,guard,brace,drop,lean,wind,swing,kick,flinch,
     flutter:round(walk?Math.sin(angle*2-.5)*2:idle?Math.sin((n-3)*pi/12):wind*4+kick*8-flinch*5),
     blink:idle&&n===21,lag:round(air*2+kick*4+flinch*3)}
 }
 function brush(g,id){
   const {r,l,o,p}=Actors.brush(g),J=jewel[id]
   const transform=(x,y,fn,mirror=false)=>{g.save();g.translate(round(x),round(y));if(mirror)g.scale(-1,1);fn();g.restore()}
   const pair=fn=>{fn();transform(0,0,fn,true)}
   const gem=(x,y,color=J)=>{
     p(ink,x,y-5,x+4,y,x,y+6,x-4,y)
     p(gold,x,y-4,x+3,y,x,y+5,x-3,y)
     p(color,x,y-3,x+2,y,x,y+3,x-2,y)
     r(shine,x-1,y-2,2,2)
   }
   return {r,l,o,p,transform,pair,gem}
 }
 // Separate the pixel work that can be shared by every cut and dye. An
 // integer draw offset leaves individual strands sharp on a direction change.
 const heads=new Map()
 // The four players share the scale of the powdered-wig costume. Local
 // coordinates here use x=0 as the centre line and y=42 at the collar.
 function playerHead(id,side,back,B){
   const {flinch,flutter}=B
   const storm=id===1,flight=id===2,night=id===3,sea=id===4
   const open=!B.blink&&flinch<.4,drift=B.lag+round(flutter*.36)
   const sway=storm?round(drift*.47):flight?drift+','+flutter:0
   const key=[id,side?'side':back?'back':'front',back||open,sway].join('/')
   if(heads.has(key))return heads.get(key)
   const [layer,g]=Actors.sheet(80,68),{r,l,o,p,pair,gem}=brush(g,id)
   const F=faces[id],D=hair[id],M=trims[id]
   g.translate(48,10)
   const narrow=night||flight
   const jaw=storm?9:sea?8:night?5:6
   function points(color,...xy){
     for(let i=0;i<xy.length-2;i+=2)l(color,xy[i],xy[i+1],xy[i+2],xy[i+3])
   }
   // Swept locks. Each is a tapered quadratic strand with its own crown
   // highlight, secondary strand and shadow, drawn on the pixel grid.
   function lock(x,y,u,v,a,b,size=4,pale=0,palette=D){
     const curve=[]
     const tone=k=>palette[clamp(k+pale,0,6)]
     const sign=(a-x)-(b-y)>0?-1:1
     for(let i=0;i<=12;i++){
       const t=i/12,s=1-t,dx=(u-x)*s+(a-u)*t,dy=(v-y)*s+(b-v)*t,len=Math.hypot(dx,dy)||1
       const X=x*s*s+2*u*t*s+a*t*t,Y=y*s*s+2*v*t*s+b*t*t
       const w=size*(.72*s+.55*Math.sin(pi*t))
       curve.push({X,Y,rx:-dy*sign/len,ry:dx*sign/len,w})
     }
     const strip=(c,top,bot,start=0,end=12,pad=0)=>{
       const path=[]
       for(let i=start;i<=end;i++){
         const {X,Y,rx,ry,w}=curve[i]
         path.push(round(X+(top*w+pad)*rx),round(Y+(top*w+pad)*ry))
       }
       for(let i=end;i>=start;i--){
         const {X,Y,rx,ry,w}=curve[i]
         path.push(round(X+(bot*w-pad)*rx),round(Y+(bot*w-pad)*ry))
       }
       p(c,...path)
     }
     o(ink,x,y,round(size*.81),round(size*.81))
     strip(ink,1,-1,0,12,1)
     o(tone(1),x,y,round(size*.65),round(size*.65))
     strip(tone(1),1,-1)
     strip(tone(2),.9,-.65)
     strip(tone(3),.77,.07)
     strip(tone(4),.8,.43,2,10)
     strip(tone(5),.64,.29,3,6)
     strip(tone(3),-.19,-.5,5,10)
     if(size>=5)strip(tone(6),.47,.31,4,5)
   }
   function spiral(x,y,w=5,level=0){
     o(ink,x,y,w+1,w+1);o(D[1],x,y,w,w)
     o(D[2+level],x,y-1,w-1,w-1)
     o(D[1],x+1,y+1,w-2,w-2)
     l(D[3+level],x-w+1,y-1,x-1,y-w+1,2)
     r(D[4+level],x-2,y-w,4);r(D[2],x+1,y-2,3,2)
     r(D[2],x+3,y,2,2);r(D[3],x-1,y+1,2)
     if(level)r(D[6],x-2,y-w,2)
   }
   function ear(x,y){
     o(ink,x,y,4,6);o(F[2],x,y,3,5);o(F[4],x-1,y-1,2,3)
     r(F[1],x,y-2,2,4);r(F[3],x-1,y+2,2)
   }
   function mouth(x,y){
     const w=side?(night?3:4):(narrow?4:5)
     const c=storm?ink:F[0]
     // Lower corners on the fortissimo player. A small highlight separates
     // the lips from the shadow beneath the chin.
     const right=x+w-(side?0:1)
     l(c,x-w,y,right,y)
     if(storm){
       r(c,x-w-1,y+1,3);r(c,right-1,y+1,2)
       r(F[1],x-3,y+1,7);r(F[4],x-3,y+2,6);r(F[2],x-3,y+4,6)
     }else if(!sea){
       r(F[1],x-w+1,y+1,w+2);r(F[5],x-1,y+2,4)
       r(F[2],x-2,y+4,4)
     }
   }
   function eye(){
     const slope=storm?2:night?0:1
     p(F[2],2,20,7,17,12,19,12,24,7,26,3,24)
     l(ink,2,17+slope,8,17,2);r(ink,9,18,2,2)
     if(storm){r(ink,2,20,2);l(F[1],1,15,2,18);l(F[1],10,22,12,21)}
     if(night){r(F[4],2,17,2);l(F[5],6,16,10,17)}
     if(flight){r(F[3],5,17,2);r(ink,5,16,4)}
     if(sea)r(D[1],3,19,6)
     if(open){
       // Six pixels across. Keep one light column on each side of the iris.
       r(F[0],2,21,8);r(ink,8,21,2)
       r(silk[5],3,22,6,2);r(F[5],3,23);r(F[5],8,23)
       r(ink,4,21,4,4);r(D[3],5,24,2)
       r(F[1],4,24);r(F[1],7,24)
       r(F[1],9,22)
     }else l(ink,3,23,9,22)
     l(storm?F[1]:F[2],5,25,9,25)
     r(F[3],7,26,4,3)
     if(storm)l(F[1],5,28,9,32)
     else l(F[2],8,28,11,27)
   }
   function front(){
     pair(()=>ear(14,25))
     const w=storm?16:narrow?14:15
     p(ink,-w,14,-8,6,8,6,w,13,w-1,28,w-4,36,jaw,41,-jaw,41,4-w,36,1-w,28)
     p(F[1],1-w,15,-8,7,8,7,w-1,14,w-2,29,w-6,36,jaw-1,40,1-jaw,40,6-w,36,2-w,29)
     p(F[3],2-w,16,-7,8,8,9,w-2,14,w-3,27,w-7,36,jaw-2,38,2-jaw,38,7-w,36,3-w,26)
     o(F[4],0,18,w-4,10);r(F[4],-10,22,20,6);r(F[5],-7,12,10,2)
     if(storm){r(F[2],-6,14,12);r(F[4],-3,15,8)}
     // Both eyes share the same centre line and a single light source.
     pair(eye)
     if(open){r(shine,-7,22);r(shine,5,22)}
     p(F[2],-1,20,1,20,4,28,1,30,-4,28)
     r(F[5],-1,22,2,6);r(F[1],-3,28,2);r(F[1],1,28,2);r(F[0],-1,29,2)
     l(F[4],-8,29,-5,27,2);l(F[4],6,26,9,27)
     if(night)r(F[5],-6,15,10)
     if(flight)l(F[2],-7,30,-4,28)
     if(sea){
       pair(()=>{
         p(ink,14,21,16,26,13,36,7,41,0,43,0,37,6,36,11,30,12,24)
         p(D[2],14,24,14,29,11,36,6,40,0,42,0,37,5,36,11,31)
         l(D[3],12,30,8,37,2);l(D[5],12,31,9,35)
         p(D[1],1,29,5,29,10,33,11,38,6,37,3,32,0,31)
       })
       p(ink,-10,34,-3,35,0,36,5,35,11,34,9,40,4,44,0,45,-5,44,-9,40)
       p(D[2],-9,34,-3,36,4,36,10,34,5,41,1,43,-4,42,-7,39)
       r(D[3],-4,37,3,3);r(D[4],-5,37,2);r(D[3],1,38,4);r(D[1],1,40,3,2)
       l(D[1],-4,30,-10,34,2);l(D[1],2,30,9,34,2)
     }
     mouth(0,32)
   }
   function profile(){
     const edge=storm?18:night?15:16
     p(ink,-12,18,-5,7,9,6,15,10,edge,16,edge,21,edge+3,26,edge+3,29,edge,30,edge,36,edge-4,41,5,41,-9,34)
     p(F[1],-10,19,-4,8,9,8,14,12,edge-1,16,edge-1,22,edge+2,26,edge+2,28,edge-1,29,edge-1,36,edge-5,40,5,40,-7,32)
     p(F[3],-5,19,2,10,10,10,edge-2,16,edge-2,22,edge+1,27,edge-3,27,edge-2,35,edge-6,38,7,38,-3,30)
     p(F[4],1,17,6,11,11,11,edge-2,16,edge-3,26,5,28)
     r(F[5],8,13,5,2);r(F[2],5,16,7);r(F[2],8,25,6);r(F[5],edge,25,2,3)
     r(F[0],edge-4,28,4);r(F[1],edge-6,27,2)
     l(ink,4,storm?16:17,12,storm?19:night?17:18,2);r(ink,13,18,2)
     if(storm){r(ink,10,20,4);l(F[1],3,21,6,22);l(F[2],13,15,14,17)}
     if(open){
       l(ink,6,21,13,21,2);r(silk[5],8,22,5,2)
       r(ink,11,21,3,4);r(shine,12,22)
     }else l(ink,7,23,13,22)
     r(storm?F[1]:F[2],9,25,5)
     if(storm)l(F[1],10,28,13,33)
     l(F[2],7,28,9,31);r(F[2],2,28,4,2)
     if(sea){
       p(ink,-5,20,2,20,4,28,8,33,12,35,18,35,19,39,16,45,10,44,4,42,-4,36,-9,29)
       p(D[2],-4,24,1,23,3,30,11,36,16,36,16,40,12,42,6,41,-4,34)
       l(D[3],2,32,8,40,3);l(D[4],1,31,6,37)
       r(D[4],11,40,4);p(D[1],13,29,18,31,19,34,12,32,5,36,6,32)
       l(D[3],10,37,15,41,2);r(D[4],13,38,2);r(D[3],11,41,5);r(D[2],13,43,3)
     }
     mouth(edge-4,32)
     ear(-2,24)
   }
   // The hair falls from a separate parting for each of the four players.
   // A small displacement at the ends follows the body's motion.
   function gale(){
     // Dark roots, two silver ribbons and a low, windswept crest.
     const silver=['#211b23','#3f3334','#645454','#82716c','#ab9a89','#e0c8ab','#fff1cb']
     const w=round(sway*.63)
     const flare=()=>{
       lock(-12,14,-18,18,-24-w,19,6,-1)
       lock(-14,20,-15,25,-24-w,27,5,-1)
       lock(-13,25,-14,32,-18-w,35,4,-1)
       lock(-11,14,-13,25,-23-w,24,5,0,silver)
       lock(-13,10,-19,10,-22-w,17,5,-1)
       lock(-12,10,-17,17,-24-w,16,4,0)
       lock(-11,9,-13,13,-15,20,3,-1)
     }
     if(side){
       lock(-8,24,-25,24,-18-w,37,6,-1)
       lock(-7,23,-9,31,-16,35,5)
       lock(-3,16,-4,25,-21-w,29,6,0,silver)
       lock(-10,12,-18,22,-26-w,18,6,-1)
       lock(-4,13,-5,18,-2,26,3,-1)
       lock(7,8,1,21,-16,17,6)
       lock(0,11,-19,1,-24,16,6)
       lock(7,8,0,23,-18-w,22,5,0,silver)
       lock(4,8,-6,11,-15,12,4,-1)
       lock(-4,16,-14,14,-24-w,24,3,0,silver)
       points(D[4],-16,27,-12,26,-10,24)
     }else{
       pair(()=>{g.save();g.translate(-3,0);flare();g.restore()})
       if(back){
         pair(()=>{
           lock(0,16,-10,28,-5,37,6,-1)
           lock(-3,12,-4,26,-15,32,5,0)
           lock(0,11,-10,27,-17,21,7,-1,silver)
         })
         lock(4,10,5,25,-4,29,6,0)
         lock(2,12,-8,10,-16,17,5,0,silver)
       }else{
         lock(8,6,14,9,15,19,5,-1)
         lock(-4,7,-15,8,-14,18,5,-1)
         lock(-1,8,-12,9,-17,14,4,0,silver)
       }
     }
     const x=side?5:1
     lock(x+6,5,x+12,4,x+14,14,5,-1)
     lock(x-1,7,x-9,8,x-19,14,6,0)
     lock(x-1,8,x-10,1,x-19,9,5,0,silver)
     lock(x+1,5,x-7,4,x-11,-1,5,0)
     lock(x+1,8,x+1,-3,x+12,3,5,0)
     lock(x+3,7,x+4,0,x+11,2,3,0,silver)
     lock(x+1,7,x-7,6,x-6,-2,4,0,silver)
     lock(x+2,8,x-1,4,x+2,-3,3,0)
     if(!back)lock(x+4,8,x+8,8,x+10,12,2,0,silver)
   }
   function cascade(){
     // Loose waves fall to each shoulder. The parting is visible even at
     // map scale. Only the lower waves follow the step.
     const t=round(drift*.58),u=round(flutter*.45)
     function fall(){
       lock(-13,12,-24,22,-17-t,34,6,-1)
       lock(-16,24,-15,37,-23-t,41+u,6,-1)
       lock(-17,32,-22-t,44+u,-11-t,46+u,5,0)
       lock(-14,15,-11,24,-20-t,29,5,0)
       lock(-16,26,-19-t,31,-12,35,4,0)
       lock(-15,30,-10+t,35,-15-t,41+u,4,-1)
     }
     if(side){
       const a=-20-t
       lock(-15,11,-26,22,a-4,31,6,-1)
       lock(-13,20,-13,35,a-5,35+u,8,-1)
       lock(a,27,a-2,42,a+5,46+u,7)
       lock(a+3,34,a-3,43,a-8,38+u,4,0)
       lock(-8,15,-8,35,-13-t,39+u,7,-1)
       lock(-6,25,-5,39,-10-t,46+u,5)
       lock(-12,28,-16-t,34,-11-t,38+u,4,0)
       lock(-5,13,-10,21,-18,19,6)
       lock(2,13,-1,24,-17,26,5)
       lock(-14,23,a-3,28,a-3,36,4)
       lock(7,8,1,16,-13,14,6)
       lock(-9,14,-18,14,-22,23,4)
       lock(5,6,-6,0,-17,13,6,0)
       lock(8,6,7,13,-1,16,3)
       lock(9,6,17,4,17,16,4)
       lock(7,6,12,8,13,12,2)
     }else if(back){
       pair(fall)
       pair(()=>{
         lock(-10,11,-2,19,-14,27,7)
         lock(-8,23,-15,31,-6,37+u,6)
         lock(-8,31,-2,38+u,-9,45+u,6)
         lock(-3,8,-7,4,-17,13,6)
       })
       lock(2,10,8,21,-5,27,7)
       lock(1,25,-5,33,4,38,6)
       lock(4,32,-1,37,0,46+u,5)
     }else{
       pair(()=>{g.save();g.translate(-3,0);fall();g.restore()})
       lock(-3,5,-12,14,-21,18,5,-1)
       lock(-1,6,-13,-1,-19,14,6)
       lock(1,5,-9,5,-14,11,3,0)
       lock(4,6,17,5,20,21,5)
       lock(5,6,15,3,20,15,4)
       lock(4,5,8,9,12,11,3)
     }
   }
   function salon(){
     if(side){
       lock(-8,17,-22,30,-13,34,6,-1)
       spiral(-10,31,5);spiral(-16,27,5)
       lock(-5,14,0,22,-12,24,5)
       lock(-9,11,-19,15,-18,23,5,-1)
       lock(0,13,-8,22,-18,19,4)
       lock(3,9,-4,11,-3,21,4)
       lock(12,6,7,16,-7,14,6)
       lock(7,5,-1,-1,-15,10,6)
       lock(9,6,20,5,15,14,5)
       lock(6,7,12,10,8,15,3,1)
       spiral(-3,19,3);spiral(-10,22,4)
       lock(2,12,-1,14,-6,16,3,-1)
     }else{
       pair(()=>{
         spiral(-14,17,4);lock(-15,12,-18,18,-12,23,4,-1)
       })
       if(back){
         pair(()=>{
           spiral(-12,26,5);spiral(-6,31,5)
           lock(-1,9,-6,23,-13,23,6)
         })
         spiral(0,32,4)
         lock(5,13,-4,14,-6,24,6)
         lock(7,14,12,22,2,26,5,1)
         lock(10,6,-1,2,-16,11,6)
         lock(1,6,9,6,16,13,6,-1)
       }else{
         lock(8,7,14,6,14,18,5,-1)
         lock(6,5,1,10,-16,12,5,-1)
         lock(5,5,-8,-1,-18,12,5)
         lock(8,6,16,4,17,15,5,-1)
         lock(6,6,-4,14,-15,17,3)
         spiral(-16,21,4);spiral(15,20,3)
       }
     }
     spiral(side?1:-5,5,4,0)
     lock(side?7:3,5,side?6:-2,-2,side?0:-9,4,4,0)
   }
   function breakers(){
     // A neat swept part above the ear, low waves back to the nape.
     if(side){
       lock(-3,22,-9,26,-17,28,6,-1)
       lock(-7,19,-14,18,-18,25,6,0)
       lock(-15,18,-9,19,-3,16,5)
       lock(-15,16,-17,9,-7,7,5)
       lock(9,6,3,13,-15,15,5)
       lock(5,7,0,18,-3,22,3,-1)
       lock(7,7,1,2,-11,9,5)
       lock(8,6,13,8,14,14,3)
     }else{
       pair(()=>{
         lock(-14,13,-21,20,-14,26,4,-1)
         if(back){
           spiral(-11,25,5)
           lock(-8,26,-4,34,-2,33,6)
           lock(-8,17,-8,24,-16,26,5)
         }
       })
       if(back){
         lock(-13,8,-1,19,13,12,7)
         lock(-12,13,-6,25,9,21,6)
         lock(-4,19,1,29,10,24,6)
       }else{
         lock(4,7,-3,13,-17,15,5)
         lock(3,6,-5,11,-8,16,3,0)
         lock(6,5,14,6,15,20,4,-1)
       }
       lock(4,7,-4,2,-15,11,6)
       lock(0,7,-8,6,-12,13,4)
     }
     const x=side?5:0
     lock(x+4,5,x-6,0,x-12,10,5,0)
     lock(x+4,6,x+6,4,x+10,10,3,0)
   }
   const w=narrow?17:sea?16:18
   o(ink,side?-2:0,18,w,18);o(D[1],side?-2:0,18,w-1,17)
   o(D[2],side?-2:0,15,w-3,13)
   if(!back){if(side)profile();else front()}
   if(storm)gale();else if(flight)cascade();else if(night)salon();else breakers()
   if(heads.size>=72)heads.delete(heads.keys().next().value)
   heads.set(key,layer)
   return layer
 }
 function cel(master,look,dir='down',action='idle',n=0){
   const id=model(master),outfit=look?.[0]||0,tint=look?.[1]||0
   n=clamp(Math.floor(n),0,action==='walk'?15:23)
   const key=[id,outfit,tint,dir,action,n].join('/')
   if(cache.has(key))return cache.get(key)
   const [cv,g]=Actors.sheet(W,H),{r,l,o,p,transform,pair,gem}=brush(g,id)
   const C=tint===standard(id)[1]?velvet[id]:colors[tint]||velvet[id],M=trims[id],J=jewel[id],F=faces[id]
   const side=dir==='left'||dir==='right',back=dir==='up'
   const B=pose(id,action,n),{walk,active,lean,drop,wind,swing,kick,flinch,brace,flutter}=B
   const hipX=round(lean*.42+(side?0:B.weight*1.65)),shoulderX=lean+(side?0:round(B.weight))
   const hy=63+drop,sy=44+drop
   // Tapered segments terminate in a joint rather than rotating a flat image.
   function rod(c,x1,y1,x2,y2,w1,w2=w1){
     const d=Math.max(1,Math.abs(x2-x1),Math.abs(y2-y1))
     for(let i=0;i<=d;i++){
       const a=i/d,w=round(w1+(w2-w1)*a)
       o(c,round(x1+(x2-x1)*a),round(y1+(y2-y1)*a),w,w)
     }
   }
   g.translate(origin,ground-90)
   if(dir==='left')g.scale(-1,1)
   function leg(s){
     const swingSide=s*B.weight,flight=walk&&!B.settle?Math.max(0,-s*Math.sin(B.angle))**1.6:0
     const lift=round(flight*9+Math.max(0,s)*(id===2?kick*6:wind*3)+Math.max(0,-s)*flinch*4)
     const planted=walk&&!B.settle&&!flight
     const reach=round(walk?(planted?16*(1-(n%8+.5)/4):15*swingSide)+(B.settle?s*4*(1-Math.abs(B.weight)):0):s*(active?8+kick*5+brace*2:4))
     const x=hipX+(side?s*3:s*6),y=hy-2
     const fx=side?reach:round(s*(7+flight*2)),fy=86-lift+(side?0:round(3*swingSide))
     const kx=side?round((x+fx)/2+flight*7+2+brace*4+(id===1?1:0)):fx+round(s*flight*1.5)
     const ky=round((y+fy)/2-flight*2-(side?0:swingSide))
     const dark=side&&s<0
     rod(ink,x,y,kx,ky,6,5);rod(ink,kx,ky,fx,fy,5,4)
     rod(dark?metal[1]:C[1],x,y,kx,ky,4,4)
     rod(dark?metal[1]:C[2],x+1,y,kx+1,ky,2,3)
     l(dark?C[2]:C[3],x+2,y+3,kx+2,ky,1)
     if(id){
       rod(dark?metal[0]:C[1],kx,ky,fx,fy,4,3)
       l(dark?C[2]:C[3],kx+1,ky,fx+1,fy,2)
       l(dark?C[1]:C[2],kx-2,ky+1,fx-2,fy,1)
     }else{
       rod(dark?silk[1]:silk[3],kx,ky,fx,fy,3,2)
       l(dark?silk[2]:silk[5],kx+1,ky,fx+1,fy,2)
     }
     transform(fx,fy,()=>{
       p(ink,-5,-8,4,-8,5,-3,8,0,8,4,-5,4)
       r(ink,-4,3,11,2)
       r(wood[1],-4,-7,8,9);r(wood[2],-2,-6,5,7)
       r(metal[1],-3,-2,8,5);r(metal[1],4,0,3,3)
       r(dark?brass:ochre,-4,-7,8);r(dark?ochre:gold,0,-7,3)
       r(metal[2],2,0,4,2);r(dark?metal[2]:silk[3],4,0,2)
       r(brass,-4,3,11);r(ink,-4,4,3)
       r(dark?copper:gold,0,-3,3,2);r(wood[1],1,-3)
     },!side&&s<0)
   }
   function tails(){
     const hem=outfit===0?69:outfit===1?78:81
     const trail=side?-(walk?7:3)-round(kick*7+wind*2)+round(flinch*3):0
     transform(hipX,drop,()=>{
       const a=side?-10:-13,b=side?6:13
       const fabric=(x,y,v,w,off)=>{
         p(ink,x,46,y,50,v-1,hem-1,w,hem+off,v-2,hem+off+3,w-6,hem+off+1)
         p(C[0],x,49,y-1,51,v-2,hem-2,w-1,hem+off-1,v-3,hem+off+1,w-4,hem+off)
         p(C[2],x,49,y,53,v-4,hem-3,w-2,hem+off-2,w-4,hem+off)
         l(copper,w-4,hem+off-1,v-3,hem+off,2);l(gold,w-3,hem+off-1,v-3,hem+off)
       }
       fabric(a,1,trail-3,trail+a-1,flutter)
       if(!side)transform(0,0,()=>fabric(-13,1,-3,-14,-flutter),true)
       if(outfit===1){
         const k=trail+flutter
         p(ink,a,44,b,44,b+5+k,hem-5,k,hem+1,a-6+k,hem-2)
         p(C[1],a+1,46,b-1,47,b+3+k,hem-6,k,hem-1,a-4+k,hem-4)
         p(C[3],a+1,46,a+5,46,a-2+k,hem-5,a-3+k,hem-5)
         l(gold,a-3+k,hem-5,k,hem-2);l(ochre,k,hem-2,b+3+k,hem-7)
       }
       if(back){
         for(let s of [-1,1]){
           l(C[3],s*10,48,s*7,hem-7,2)
           l(C[0],s*3,50,s*5,hem-6)
           l(gold,s*9,48,s*6,53);l(ochre,s*6,53,0,56)
           r(ivory,s*8,48,2)
           if(outfit===2){l(gold,s*7,62,s*11,72);l(ochre,s*11,72,s*12,77)}
         }
         if(!id){
           gem(0,54);l(ochre,0,59,0,64);r(shine,-1,61,3)
         }else if(id===1){
           // Red silk knot and a broken zigzag of metallic thread.
           p(ink,-9,44,10,44,4,51,0,52,-6,50)
           p(M[2],-8,44,9,44,4,49,0,51,-6,49)
           l(M[4],-6,46,3,49,2);l(M[5],-3,46,4,47)
           p(brass,1,51,6,51,1,56,5,56,-4,66,-1,59,-5,59)
           p(gold,1,51,5,51,0,56,4,56,-3,64,0,58,-4,58)
           l(ivory,2,52,-1,56);r(shine,0,56,3)
         }else if(id===2){
           // An arpeggio of ivory keys sewn into the tails.
           for(let k=-3;k<=3;k++){
             const off=3-Math.abs(k),q=k*2
             r(brass,q-1,51+off,2,7);r(ivory,q,51+off,1,5)
             r(shine,q,51+off);if(k!==0&&k!==3)r(ink,q+1,51+off,1,3)
           }
           gem(0,48);l(gold,0,60,0,64);r(ivory,-1,63,3)
         }else if(id===3){
           o(ink,0,56,6,6);o(metal[3],0,56,5,5);o(silk[5],0,55,5,5)
           o(C[1],2,54,5,5)
           r(gold,3,51,1,5);r(gold,1,53,5);r(shine,3,53)
           r(ochre,-1,63,3);r(silk[5],0,64)
         }else{
           for(const u of [51,56,61]){
             l(ochre,-6,u,0,u+3,2);l(ochre,0,u+3,6,u,2)
             l(ivory,-6,u,0,u+2);l(J,0,u+2,6,u)
           }
           o(ink,0,52,3,3);o(M[4],0,52,2,2);r(shine,-1,51,2,2)
         }
       }
     })
   }
   function torso(){
     const w=side?11:(id===1?16:14)
     transform(shoulderX,sy,()=>{
       p(ink,-8,-6,8,-6,w,-1,w,8,w-3,16,w+2,24,4,28,0,23,-7,28,-w-3,25,2-w,15,-w,4)
       p(C[1],-8,-4,8,-4,w-2,0,w-2,7,w-5,16,w,23,5,25,0,19,-7,26,-w-1,24,4-w,16,2-w,4)
       p(C[2],3-w,2,0,-3,w-3,1,w-4,10,w-7,14,4-w,14)
       p(C[3],-6,-3,7,-3,w-4,0,w-5,4,-4,3,1-w,6)
       p(C[0],-w+2,8,-5,4,-4,18,2-w,24)
       if(back){
         pair(()=>{
           l(brass,1,11,10,3,2);l(gold,1,10,10,2)
           l(ochre,7,21,10,24)
         })
         gem(0,10);return
       }
       const j=side?6:0
       transform(j,0,()=>{
         p(ink,-7,-4,6,-4,4,12,0,21,-4,11)
         p(C[0],-5,-2,5,-2,2,10,0,17,-4,11)
         if(id===0){
           for(let i=0;i<4;i++){
             const v=10-i*4,q=3+i
             p(silk[1],-q,v,q,v,q-1,v+4,1,v+7,-q-1,v+5)
             p(silk[4],-q,v,q,v,q-1,v+3,1,v+5,-q,v+4)
             l(silk[6],0,v,-q+1,v+4,2);r(silk[5],1,v+2,2,2)
           }
         }else{
           // Folded ivory collar, waistcoat and four different neckcloths.
           p(silk[2],-6,-3,6,-3,4,11,0,19,-5,11)
           p(silk[5],-5,-3,5,-3,2,11,0,16,-3,10)
           pair(()=>{
             p(silk[4],0,1,8,-6,7,2,4,7)
             l(shine,1,1,7,-4,2)
           })
           if(id===1){
             // White stand collar and a single long scarlet knot.
             p(ink,-8,-4,7,-4,9,5,-2,20,-9,14,-6,9,-12,7)
             p(M[2],-8,-2,6,-3,7,3,1,7,-2,16,-9,18,-6,10,-10,8)
             p(M[3],-9,-2,-1,1,7,-3,6,3,-2,7,-4,13,-9,17,-5,7,-9,6)
             l(M[4],-7,0,-1,2,2);l(M[5],-7,0,-3,1);l(M[5],2,1,6,-1,2)
             l(M[4],0,5,-5,11,2);l(M[5],-2,7,-6,12)
             o(M[1],0,3,3,3);o(M[3],0,2,3,2);r(M[5],-1,1,4)
           }else if(id===2){
             p(ink,-8,0,0,-1,8,0,6,4,4,6,7,14,3,14,1,17,-9,17,-6,4)
             for(let i=2;i>=0;i--){
               const y=2+i*4,w=7-i
               p(M[1],-w,y-2,w,y-2,w-1,y+2,0,y+6,-w-2,y+4)
               p(M[3],-w+1,y-1,w-1,y-1,w-2,y+2,0,y+4,-w,y+3)
               l(M[5],-w,y+2,-1,y);l(M[4],1,y+1,3,y+3)
             }
             gem(0,3)
           }else if(id===3){
             p(ink,-7,-1,0,1,7,-1,7,6,2,5,6,15,0,16,-6,14,-3,5,-7,6)
             p(M[2],-6,0,0,2,6,0,6,5,0,3,-6,5)
             p(M[3],-2,3,0,4,-1,12,-5,14)
             p(M[2],1,4,3,5,4,11,2,13)
             l(M[4],-6,1,-1,3);l(M[4],2,2,5,1)
             r(ink,-2,1,4,4);r(M[3],-1,1,2,3)
             l(M[4],-2,5,-4,11);l(M[3],2,6,4,12)
           }else{
             p(M[1],-5,-2,0,1,6,-2,5,4,3,5,5,11,0,16,-5,11,-3,5,-6,4)
             p(M[3],-5,0,1,2,5,0,3,4,1,5,3,11,0,14,-3,10,-2,5)
             l(M[4],-4,1,2,4,2);l(M[5],0,5,0,11)
             r(M[2],-2,6,5);r(M[5],-1,4,4,2);r(M[6],0,7,2,2)
           }
         }
       })
       for(const s of side?[-1]:[-1,1])transform(j,0,()=>{
         l(brass,-5,11,-11,2,2);l(gold,-5,10,-10,2)
         l(copper,-11,3,-7,4);l(gold,-11,3,-8,3)
         for(let i=0;i<3;i++){
           const x=-6-i,y=12+i*5
           o(ink,x,y,2,2);r(ochre,x-1,y-1,3,3);r(ivory,x-1,y-1,2)
         }
         l(ochre,-5,24,-11,23);r(ivory,-9,22,3)
       },s===1)
       if(id>0){
         // Gold piping and a pocket chain replace the oversized buckle.
         l(C[0],j,17,j,23,2)
         for(const y of [17,21]){r(gold,j,y,2,2);r(shine,j,y)}
         l(ochre,j-1,17,j-6,19);l(gold,j-6,19,j-10,16);r(ivory,j-7,19,2)
         if(id===3){
           const a=side?j-7:j+9
           p('#204934',a-2,9,a+4,6,a+4,12)
           o(ink,a,8,4,4);o(silk[3],a,8,3,3)
           for(const [u,v]of [[-1,-3],[2,-1],[0,1],[-3,0]])o(shine,a+u,8+v,1,1)
           r(silk[5],a-1,6,3,3);r(ochre,a-1,7,2,2);r(ivory,a-1,7)
         }
       }else if(outfit!==0){
         r(ink,3-w,14,w*2-5,5);r(wood[2],3-w,15,w*2-5,2);r(copper,4-w,15,w-3)
         r(gold,j-3,14,6,5);r(wood[1],j-2,15,4,3);r(ivory,j,15,2)
       }
       if(side){l(C[4],-7,2,-7,9);r(C[1],-3,8,6,3)}
     })
   }
   function instrument(x,y,angle){
     const dirX=Math.sin(angle),dirY=-Math.cos(angle)
     function point(z,v=0){return [round(x+dirX*z-dirY*v),round(y+dirY*z+dirX*v)]}
     function shaft(c,z,Z,v=0,w=1){rod(c,...point(z,v),...point(Z,v),w)}
     function fan(c,...pts){p(c,...pts.flatMap(([z,v])=>point(z,v)))}
     const tip=point([21,21,21,21,18][id],id===3?-2:0)
     cv.tip={x:origin+tip[0],y:ground-90+tip[1]}
     if(id===0){
       // Ivory conductor's baton with turned handle and an emerald ferrule.
       const len=active?21:18
       shaft(ink,-6,6,0,2);shaft(ink,4,len,0,1)
       shaft(wood[3],-5,6);shaft(gold,3,6);l(shine,...point(6),...point(len))
       l(ochre,...point(6,1),...point(len-5,1))
       o(brass,...point(-6),2,2);r(gold,...point(-6),2,2);o(J,...point(5),1,1)
       if(active){o(J,...point(len),2,2);r(shine,...point(len),2,2)}
     }else if(id===1){
       // Rosewood baton with an ivory point and brass counterweight.
       shaft(ink,-7,21,0,1);shaft(ink,-6,5,0,2)
       shaft(wood[3],-5,6,0,1)
       shaft(silk[3],5,14,0,1)
       l(shine,...point(4),...point(21))
       l(ivory,...point(7,1),...point(12,1))
       for(const z of [-6,5]){
         rod(brass,...point(z,-2),...point(z,2),1)
         l(gold,...point(z,-2),...point(z,2));r(shine,...point(z,-1),2)
       }
       o(M[3],...point(-7),2,2);r(gold,...point(-8),2,2)
       if(active){o(M[4],...point(21),2,2);r(shine,...point(21,-1),2,2)}
     }else if(id===2){
       // A folding keyboard. The black keys stay legible in a single tile.
       shaft(ink,-5,13,0,2);shaft(gold,-4,11)
       fan(ink,[2,-4],[21,-5],[22,3],[4,4])
       fan(brass,[3,-3],[21,-4],[21,3],[3,4])
       fan(silk[4],[5,-3],[20,-3],[20,2],[5,3])
       for(let z=5;z<=20;z+=2)l(shine,...point(z,-3),...point(z,2))
       for(const z of [6,8,12,14,16,20])l(ink,...point(z,-3),...point(z,0))
       l(M[3],...point(4,-5),...point(4,4),2)
       r(J,...point(4,1),2,2);r(M[4],...point(-5),3,3)
     }else if(id===3){
       // A white quill with an indigo vane and a gold nib.
       shaft(ink,-7,15,0,1);shaft(gold,-6,14,0,0)
       fan(ink,[4,0],[8,-5],[13,-6],[20,-5],[23,-2],[18,2],[10,4])
       fan(M[4],[5,0],[10,-4],[15,-5],[21,-3],[17,2],[9,3])
       fan(silk[6],[5,0],[10,-4],[19,-4],[13,0],[7,1])
       for(let k=7;k<17;k+=3){
         l(M[5],...point(k,0),...point(k+3,2))
         l(M[4],...point(k,0),...point(k+3,-3))
       }
       l(M[2],...point(5,0),...point(20,-3));l(shine,...point(9,1),...point(17,-1))
       r(gold,...point(-6),2,2);r(shine,...point(-7))
     }else{
       // Gilt lyre. The strings span the soundbox and the crossbar.
       shaft(ink,-3,6,0,2);shaft(ochre,-2,6)
       for(let k=-2;k<=2;k++)l(k%2?ivory:J,...point(5,k*2),...point(16,k*2))
       for(const s of [-1,1]){
         rod(ink,...point(3),...point(8,s*8),3,2)
         rod(ink,...point(8,s*8),...point(17,s*6),2)
         rod(ochre,...point(3),...point(8,s*8),2,1)
         rod(gold,...point(8,s*8),...point(18,s*7),1)
         o(brass,...point(18,s*7),3,3);o(gold,...point(18,s*7),2,2)
         o(J,...point(18,s*7),1,1);r(shine,...point(19,s*7))
       }
       l(ochre,...point(16,-7),...point(16,7),2)
       l(ivory,...point(17,-6),...point(17,6))
       l(gold,...point(5,-4),...point(5,4),2);o(M[3],...point(3),2,2);r(J,...point(4))
     }
   }
   function arm(s,front){
     const holds=front&&!back||back&&s===1
     const swingBack=walk?s*B.weight:0
     const x=shoulderX+(side?s*5:s*12),y=sy+2
     let handX,handY,angle
     if(side){
       handX=round(hipX+(holds?(id?10:7):2)-(holds&&id?9:13)*swingBack)
       handY=round(sy+18-Math.abs(swingBack)*5-(holds?4:0)+B.breathe)
       angle=id?1.07-.15*swingBack+.09*B.breathe:1.05-.48*swingBack+.14*B.breathe
       if(active){
         if(holds){
           const high=id===1?2:id===3?11:7
           handX=round(14+17*swing+(id?13:2)*wind-11*flinch+brace*(id?12:8)+B.accent*6)
           handY=round(sy+9-5*B.accent-(id===1?28:21)*wind+(high-11)*swing+flinch*3-11*brace)
           // Keep the gesture in front of the face through the wind-up.
           if(id===0)angle=.58+.88*B.accent-.98*wind+1.05*swing-.8*flinch-.54*brace
           else{
             const span=id===1?1.02:id===3 ? .58 : .85
             angle=.8+.62*B.accent-.6*wind+span*swing-.32*flinch-.4*brace
           }
         }else{
           handX=round(5+12*wind-19*kick+15*brace+9*flinch)
           handY=round(sy+12-9*wind+5*kick-8*brace-16*flinch)
         }
       }
     }else{
       handX=round(hipX+s*(15+swingBack*3+Math.abs(B.breathe)))
       handY=sy+17-round(swingBack*4+(holds?3:0))
       angle=s*(id ? .52+.14*swingBack : .43+.22*swingBack)
     }
     const ex=round((x+handX)/2+(side?-4:s*3)),ey=round((y+handY)/2+Math.max(0,4-Math.abs(handX-x)/6))
     const base=front?2:1
     rod(ink,x,y,ex,ey,7,5);rod(ink,ex,ey,handX,handY,5,4)
     rod(C[base],x,y,ex,ey,5,4);rod(C[base],ex,ey,handX,handY,4,3)
     rod(C[base+1],x-1,y-2,ex-1,ey-1,3,1)
     o(C[base+2],x-1,y-3,3,1)
     if(id===0&&outfit===2){
       o(ink,x,y-1,7,5);o(copper,x,y-1,6,4);o(C[3],x,y,5,3)
       l(gold,x-5,y-2,x+4,y-2,2);r(shine,x-2,y-3,4)
     }
     if(id>0){
       l(C[4],x-2,y-4,x+2,y-4)
       if(id!==3){r(ochre,x-4,y-3,7);r(ivory,x-4,y-3,3)}
     }
     const cx=round(handX+(ex-handX)*.34),cy=round(handY+(ey-handY)*.34)
     o(ink,cx,cy,5,4);o(ochre,cx,cy,4,3);r(ivory,cx-2,cy-2,4)
     o(silk[4],handX,handY-1,4,3);r(silk[6],handX-3,handY-3,4)
     if(holds)instrument(handX,handY,angle)
     o(ink,handX,handY+1,4,4);o(F[2],handX,handY+1,3,3)
     o(F[4],handX+1,handY,2,2);r(F[5],handX,handY-1,3)
     r(F[1],handX,handY+2,3)
   }

   // Powdered wig. The rolls overlap the collar, with a tied ribbon at the nape.
   function curl(x,y,a=5,b=4,d=0){
     o(ink,x,y,a+1,b+1);o(silk[1],x,y,a,b);o(silk[3-d],x,y-1,a-1,b-1)
     o(silk[5-d],x+1,y-1,a-2,b-2);r(silk[6-d],x-1,y-b+1,4)
     r(silk[1],x-2,y+1,3);r(silk[2],x-3,y,2)
     if(a>4)r(silk[4-d],x,y,3)
   }
   function cantor(){
     o(ink,side?-2:0,22,19,21);o(silk[1],-1,21,18,19);o(silk[3],0,18,16,16)
     for(let i=0;i<6;i++){
       const a=(i-2.5)*.49
       curl(round(13*Math.sin(a)),round(18-13*Math.cos(a)),5,4)
     }
     if(back){
       for(let j=0;j<5;j++){
         const w=16+(j%2?1:0)
         for(let x=-w;x<=w;x+=8)curl(x,12+j*6,5,5,j>2?1:0)
       }
       o(ink,0,31,5,4);o(C[3],0,31,4,3)
       p(ink,-3,32,-9,31,-8,37,-3,35,0,43,3,36,9,37,9,31)
       r(gold,-1,32,3,2);return
     }
     if(side){
       // Three-quarter profile for clear eye and brow detail when travelling.
       p(ink,-11,20,-4,8,10,7,15,10,17,15,17,22,20,26,20,29,18,29,18,36,14,41,5,42,-9,36)
       p(skin[1],-9,19,-3,9,10,8,14,11,16,15,16,23,19,27,19,28,16,28,16,36,13,40,4,40,-8,35)
       p(skin[3],-5,18,1,11,10,10,14,13,15,22,18,27,14,27,15,35,12,38,6,38,-3,32)
       p(skin[4],1,18,5,11,10,11,13,13,14,21,13,27,4,28)
       r(skin[5],6,12,5,2);r(skin[2],6,15,6);r(skin[5],8,16,6)
       l(skin[1],3,19,7,17);l(ink,6,17,12,19,2);r(ink,12,18,2,2)
       if(!B.blink&&!B.flinch){
         r(ink,7,21,7,2);r(silk[5],8,22,5,2);r(ink,11,21,3,4);r(shine,12,21)
       }else l(ink,7,23,13,22)
       r(skin[2],8,25,6);r(skin[5],15,24,2,3);r(skin[0],13,28,4);r(skin[1],11,27,2)
       l(skin[2],9,28,12,32);r(line,10,32,7);r(skin[4],12,33,4)
       r(skin[1],13,34,4);r(skin[5],12,36,3);r(skin[2],3,30,4,3)
       o(skin[1],-3,25,4,6);o(skin[3],-2,24,3,4)
       for(let j=0;j<5;j++){
         const u=round((B.lag+flutter*.3)*j/5)
         curl(-14-u,15+j*6,6,5,1)
         curl(-6-u,11+j*6,6,5,j>2?1:0)
       }
       curl(0,9,5);curl(4,6,4,4);curl(-7-B.lag,39,5,4,1)
       o(silk[2],4,5,8,4);o(silk[4],5,4,7,3)
       l(silk[6],-1,4,7,2,2);l(silk[5],8,3,12,6,2)
       curl(-4,6,5);curl(-10,43,5,4,1)
       r(silk[6],-5,12,4);r(silk[2],-8,27,3)
       return
     }
     p(ink,-14,17,-9,8,-3,6,8,7,14,13,15,29,12,36,6,41,-6,41,-12,36,-15,26)
     o(skin[1],0,24,13,15);o(skin[3],0,23,12,15);o(skin[4],0,18,10,10)
     r(skin[4],-9,23,18,7);r(skin[5],-5,10,9,2)
     r(skin[2],-6,14,13);r(skin[5],-5,15,10)
     pair(()=>{
       p(skin[2],2,19,8,17,12,21,11,26,5,26,3,24)
       l(ink,2,20,8,17,2);r(ink,9,18,2,2)
       r(skin[0],2,21,8)
       if(!B.blink&&!B.flinch){
         r(silk[5],3,22,6,2);r(ink,4,22,3,3);r(shine,4,22)
       }else l(ink,2,23,8,22)
       r(skin[1],3,25,5);r(skin[3],7,26,4,4)
       l(skin[2],5,28,8,33);r(skin[1],8,33)
       r(skin[3],4,35,4,2);r(skin[2],6,37,2)
       for(let i=0;i<5;i++)curl(14+(i%2)*2+round(B.lag*i/7),12+i*6,5,5,i>2?1:0)
       curl(10,9,4,4);curl(15,40,4,4,1)
     })
     // One continuous powdered bridge above the rolled side curls.
     pair(()=>{
       o(silk[1],5,6,7,4);o(silk[3],5,5,7,4)
       o(silk[5],5,4,6,3);r(silk[6],1,2,6,2)
       l(silk[4],1,5,9,6,2);l(silk[2],8,7,11,10)
       curl(13,10,5,4);curl(17+round(B.lag*.5),43,5,4,1)
     })
     r(silk[4],-1,2,3,6);r(silk[6],-1,2,2,2)
     p(skin[2],-1,21,1,21,4,28,1,30,-4,28)
     r(skin[5],-1,22,2,6);r(skin[1],-4,28,3);r(skin[1],2,28,2)
     r(skin[0],-1,29,3);r(line,-5,32,11);r(line,-6,33,2);r(line,5,33,2)
     r(skin[1],-3,34,7);r(skin[4],-4,36,8,2);r(skin[3],-3,38,6,2)
   }

   function head(){
     const dx=shoulderX+round((side?2:0)+swing-flinch)
     transform(dx,1+drop+round(-.7*B.breathe)+(id===3?1:0),id===0?cantor:()=>g.drawImage(playerHead(id,side,back,B),-48,-10))
   }
   function scarf(){
     if(!side||(!id&&outfit===0)||id===3||id===4)return
     const x=shoulderX-5,y=sy-4,d=round((walk?8:0)+kick*6+flutter*.5)
     const z=x-20-d,v=y+10+flutter*2
     if(id===1){
       const u=v+5
       p(ink,x,y-2,x-11,y+2,z,v+2,z-4,u+9,z+8,u+4,x-6,y+8,x,y+6)
       p(M[2],x,y-1,x-11,y+3,z+1,v+2,z-2,u+7,z+6,u+3,x-5,y+7,x,y+5)
       l(M[4],x-7,y+4,z,v+4,2);l(M[3],x-3,y+6,z+2,v+8,2)
     }
     p(ink,x,y-2,x-11,y+2,z,v-3,z-5,v+8,z+8,v+4,x-6,y+8,x,y+6)
     p(M[3],x,y,x-11,y+3,z+1,v-1,z-2,v+6,z+7,v+3,x-6,y+6,x,y+4)
     l(M[5],x-3,y+2,z,v+1,2);r(gold,z+2,v+1,2,4)
   }
   // These details sit above the shoulders and below the moving hand.
   // They need only a few pixels to read in the map's smallest zoom.
   function collar(){
     if(!id||back)return
     transform(shoulderX,sy,()=>{
       if(id===3&&!side){
         o(ink,10,7,5,5);o(silk[2],10,7,4,4)
         for(const [a,b]of [[10,4],[13,6],[11,9],[8,9],[7,6]])o(silk[5],a,b,2,1)
         r(shine,9,6,3,3);r(ochre,9,6,2,2)
         l('#4a9254',13,10,14,8,2)
       }
       if(id===1){
         if(side){
           p(ink,-4,-7,6,-4,10,-1,11,6,2,5,-8,1)
           p(silk[3],-4,-6,8,-2,9,4,-7,1)
           p(silk[6],-5,-5,6,-2,7,3,-7,0)
           p(M[1],1,2,10,0,12,4,7,9,4,14,1,9)
           p(M[3],2,2,10,1,11,4,6,9,3,12)
           l(M[5],4,3,9,2);l(M[4],4,5,6,6,2)
         }else{
           pair(()=>{
             p(ink,6,-4,12,-7,16,1,10,0,5,5)
             p(silk[3],6,-3,12,-6,15,0,9,-1,5,4)
             p(shine,7,-3,12,-5,14,-1,10,-2,6,2)
           })
         }
       }else if(side){
         p(silk[3],0,-5,10,-3,9,2,2,1)
         l(shine,1,-4,8,-1,2)
         l(M[2],5,1,10,0,3);l(M[4],5,2,10,1)
         if(id===2)gem(8,4)
       }
     })
   }
   if(!back)tails()
   leg(-1)
   if(side||!back)arm(-1,false)
   leg(1);scarf()
   torso()
   if(back){arm(1,false);arm(-1,false);tails()}
   if(!back&&!side)arm(1,true)
   head()
   collar()
   if(side)arm(1,true)
   if(cache.size>=190)cache.delete(cache.keys().next().value)
   cache.set(key,cv)
   return cv
 }
 function draw(g,sprite,x,y,height){
   const size=round(height*H/92)
   g.imageSmoothingEnabled=false
   g.drawImage(sprite,round(x-size*origin/W),round(y-size*ground/H),size,size)
 }
 return {W,H,origin,ground,names,standard,model,cel,draw}
})()
