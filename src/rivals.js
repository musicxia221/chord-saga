/* Eleven antagonists, side-on. Bodies, wing joints, paws, jaws, tails,
 * antlers and spell focus are drawn at integer coordinates each pose. */
const Rivals=(()=>{
 'use strict'
 const memo=new Map(),ink='#130e1f',coal='#2a1926'
 const bone=['#37202d','#6a4547','#967273','#bca49a','#e1ccb7','#fff1d4','#fffce8']
 const gilt=['#331924','#703622','#b35925','#e58b27','#ffbd41','#ffeb8d','#fffcdb']
 const ruby=['#2c0a22','#620d28','#9c1723','#df2824','#ff592b','#ffac3a','#fff995']
 const fern=['#081b21','#0c3c39','#136555','#209253','#6fde67','#bbf297','#f4ffd3']
 const blue=['#101335','#18285a','#22529a','#2c87c6','#5ed2e1','#adfaff','#f8fff2']
 const mist=['#11122f','#242341','#48436b','#74779a','#afbdd5','#dee6ec','#fffef3']
 const violet=['#190c2a','#351440','#542363','#93348a','#c369d7','#ffc3da','#fff0d9']
 const round=Math.round,pi=Math.PI
 const ids=['metronome','ghost','conductor','owl','golem','dragon','flame','stag','mammoth','turtle','sunbird']
 function cel(id,action='idle',phase=0){
   const n=Math.max(0,Math.min(23,phase|0)),key=id+'/'+action+'/'+n
   if(memo.has(key))return memo.get(key)
   const [cv,g]=Actors.sheet(184,156),{r,l,o,p}=Actors.brush(g)
   const idle=action==='idle'||action==='ready',ready=action==='ready'
   const t=n/23,a=idle?(n/24)*pi*2:t*pi
   const peak=(t,mid)=>Math.sin(pi*.5*Math.min(1,t/mid))*Math.cos(pi*.5*Math.max(0,t-mid)/(1-mid))**2
   const act=action==='attack',power=act?peak(t,.51):0
   const swing=act?peak(Math.max(0,(t-.28)/.72),.32):0
   const wind=act&&t<.46?Math.sin(t/.46*pi):ready?.5+.2*Math.sin(a):0
   const hit=action==='hurt'?peak(t,.17):0,bloom=action==='heal'?peak(t,.38):0
   const dy=round(-2*Math.sin(a)+wind*5+hit*6-swing*3-4*bloom)
   const dx=round(wind*6+hit*7-swing*11)
   const blink=idle&&n===22
   const floating=['ghost','owl','sunbird','dragon'].includes(id)
   const lift=floating?round(Math.cos(a)*4-6-bloom*3):0
   const swish=(i=0,v=1)=>round(v*(Math.sin(a+i)*3+power*5-hit*4))
   function place(x,y,fun,flip=false){g.save();g.translate(round(x),round(y));if(flip)g.scale(-1,1);fun();g.restore()}
   // Quadratic bones with an independently tapered width.
   function limb(c,x,y,cx,cy,ex,ey,w,z,flat=1){
     const count=round(Math.abs(x-cx)+Math.abs(y-cy)+Math.abs(ex-cx)+Math.abs(ey-cy))+1
     for(let i=0;i<=count;i++){
       const t=i/count,s=1-t,b=round(w*s+z*t)
       o(c,round(s*s*x+2*s*t*cx+t*t*ex),round(s*s*y+2*s*t*cy+t*t*ey),b,round(b*flat))
     }
   }
   function stripe(D,x,y,cx,cy,ex,ey,b,z){
     limb(ink,x,y,cx,cy,ex,ey,b+1,z+1)
     limb(D[1],x,y,cx,cy,ex,ey,b,z)
     limb(D[3],x,y-2,cx,cy-2,ex,ey,Math.max(0,b-2),Math.max(0,z-1))
     limb(D[5],x,y-3,cx,cy-3,ex,ey,Math.max(0,b-5),0)
   }
   function orb(D,x,y,w,h=w){
     o(ink,x,y,w+1,h+1);o(D[1],x,y,w,h)
     o(D[2],x-1,y-1,w-2,h-2);o(D[3],x-2,y-2,w-4,Math.max(1,h-4))
     o(D[4],x-2,y-round(h*.5),Math.max(2,w-5),Math.max(1,round(h*.26)))
     r(D[5],x-round(w*.44),y-round(h*.68),Math.max(2,round(w*.52)),2)
   }
   function jewel(D,x,y,b){
     o(ink,x,y,b+1,b+1);o(gilt[3],x,y,b,b)
     o(D[1],x,y,b-1,b-1);o(D[4],x,y,b-2,b-2);r(D[6],x-2,y-2,3,2)
   }
   function eye(x,y,color='#ffcb39',size=0){
     place(x,y,()=>{
       p(ink,-9,-4,-4,-2,8,-6,5,2,-3,5,-6,4)
       if(!blink){
         o(color,0,0,4+size,3+size);r(ink,-2,-3,3,6+size);r(bone[6],-1,-2,2,2)
       }
       l(ink,-7,-2,7,-5,2);l(bone[5],-9,-3,4,-6)
     })
   }
   function quadruped(){
     const stag=id==='stag',ele=id==='mammoth',tortoise=id==='turtle',fox=id==='metronome'
     const D=stag?fern:ele?bone:tortoise?blue:mist,Z=ele?gilt:stag?fern:tortoise?blue:bone
     const y0=76+dy+(tortoise?5:0)-(stag?8:0),x0=dx+5
     const hoof=(x,front,far)=>{
       const step=round((front?swing*15:0)+(far?0:hit*5))
       const toe=x-(front?step:-round(7*swing))+(far?6:0),knee=x+(front?-3:5)
       const base=111-round((front&&!far?swing*16+wind*3:far?2:0)+hit*4)
       const w=ele?10:tortoise?9:stag?4:6
       const c=far?D[1]:D[3]
       const ky=round((y0+base)/2)+3
       limb(ink,x+dx,y0,knee,ky,toe,base-1,w+4,w+1)
       limb(c,x+dx,y0,knee,ky,toe,base-2,w+2,w-1)
       l(far?D[2]:Z[5],knee-w+2,ky,toe-w+2,base-3,2)
       o(ink,toe-2,base,w+3,5);o(c,toe-2,base,w+1,3)
       r(far?gilt[2]:gilt[4],toe-w,base-8,2*w+1,2)
       if(ele||tortoise)for(let j=0;j<3;j++)r(bone[4],toe-w+j*5,base-1,3,4)
       else r(Z[4],toe-w,base-2,w,2)
     }
     if(fox)for(let j=0;j<5;j++){
       const h=9+18*j+swish(j,1.6),x=26+[0,21,36,43,36][j]-swish(j,.85)
       stripe(j%2?mist:bone,18+dx,y0,44+swish(j,2),h+19,x,h,12,2)
       limb(ruby[3],x-11,h+9,x-4,h+2,x+2,h-6,4,0)
       limb(bone[5],x-12,h+6,x-7,h-1,x+1,h-7,2,0)
     }
     if(stag)stripe(fern,24+dx,y0,34,y0-17,43,y0-15+swish(),8,0)
     if(ele)stripe(gilt,32,y0,42,y0,48,100+swish(),3,1)
     hoof(29,false,true);hoof(-12,true,true)
     orb(D,x0,y0,ele||tortoise?39:29,ele?27:stag?17:21)
     if(tortoise){
       orb(blue,x0+4,y0-13,36,33)
       for(let j=0;j<3;j++)for(let i=0;i<3;i++){
         const u=x0-12+i*18+(j%2)*5,v=y0-31+j*14
         p(gilt[3],u-8,v-4,u,v-9,u+8,v-4,u+7,v+4,u,v+8,u-7,v+4)
         p(blue[1],u-7,v-3,u,v-7,u+7,v-3,u+6,v+3,u,v+6,u-6,v+3)
         l(blue[3],u-5,v-3,u,v-5,2)
       }
       stripe(gilt,x0-29,y0-2,x0+2,y0+4,x0+38,y0-7,3,3)
       jewel(blue,x0+9,y0-15,7)
     }
     if(ele){
       p(ink,-11,y0-28,34,y0-26,36,y0-2,10,y0+14,-8,y0+3)
       p(ruby[2],-10,y0-26,32,y0-24,34,y0-3,10,y0+12,-7,y0+2)
       l(gilt[4],-5,y0-1,10,y0+8,2);l(gilt[4],10,y0+8,33,y0-5,2)
       jewel(gilt,12,y0-11,10);jewel(ruby,12,y0-11,5)
     }
     hoof(27,false,false);hoof(-11,true,false)
     const x=dx-18-(tortoise?3:0)-round(swing*5),y=y0-(tortoise?5:stag?29:ele?11:21)+round(wind*4-swing*2)
     stripe(D,x0-11,y0+1,x+6,y0-21,x,y,stag?11:16,12)
     place(x,y,()=>{
       if(stag){
         for(let side of [-1,1]){
           const z=side*7
           stripe(gilt,z,-10,z+20,-26,z+19,-37+swish(1,.25),4,0)
           l(gilt[3],z+14,-26,z+7,-32,3);l(gilt[4],z+7,-32,z+5,-39,2)
           l(gilt[4],z+16,-29,z+27,-33,2);l(gilt[5],z+25,-33,z+28,-37)
           r(fern[4],z+1,-41,5,3);r(fern[5],z+24,-39,4,3)
         }
       }
       if(fox||stag){
         for(const j of [-1,1]){
           const u=j*16+round(5*hit)
           p(ink,j*3,-11,u,-31,u+j*4,-8,j*13,-4)
           p(Z[4],j*6,-11,u,-26,u+j*2,-9,j*13,-6)
           p(fox?ruby[2]:fern[1],j*9,-13,u,-22,u,-10,j*12,-8)
         }
       }
       if(ele)orb(gilt,10,-1,18,24)
       orb(Z,-2,0,ele?21:18,ele?23:16)
       if(ele){
         stripe(bone,-16,6,-29,52,-40,16-swish(1,1.45),9,4)
         stripe(gilt,-12,6,-27,5,-22,-17,4,3)
         stripe(bone,-8,13,-22,30,-43,5-swish(1,1.15),6,0)
         jewel(ruby,0,-15,6);eye(-9,0)
       }else{
         const v=round(4+5*swing)
         p(ink,-15,0,-31,6,-24,15+v,1,14+v,13,3,9,-6)
         p(Z[4],-14,0,-28,7,-23,13+v,-1,12+v,11,4,6,-4)
         p(ink,-30,7,-11,9,1,6,-14,10+v,-24,10+v)
         p(ruby[2],-21,10,-8,10,-17,9+v)
         p(bone[6],-23,8,-19,8,-21,13)
         p(bone[6],-11,8,-7,7,-11,12)
         o(ink,-28,6,4,3);r(Z[6],-29,4,3)
         eye(-10,-2,stag?'#a3fc69':'#ff9538')
         if(fox){
           p(ruby[3],-17,-9,-8,-8,8,-17,0,-7,-11,-6)
           l(ruby[3],-11,4,5,-1,2);l(ruby[3],-5,6,9,0)
         }
         for(let v=0;v<3;v++){
           const u=5+v*5,k=v*6
           p(ink,u,-9+k,u+16,-17+k+swish(v),u+8,4+k,u-4,11+k)
           p(Z[3+v%2],u,-7+k,u+13,-12+k+swish(v),u+6,4+k,u-2,9+k)
           l(Z[5],u+1,k,u+10,-7+k+swish(v))
         }
         l(gilt[2],-6,19,13,11,4);l(gilt[4],-6,19,13,11)
         jewel(fox?ruby:Z,-3,21,5)
       }
     })
   }
   function wings(){
     const phoenix=id==='sunbird',D=phoenix?ruby:blue,X=phoenix?gilt:violet
     const wing=round((idle?Math.sin(a):Math.sin(t*pi*1.5))*21+11*swing)
     function feather(x,y,w,h,k,D,lit=false){
       p(ink,x-5,y,x+w-6,y-h+12,x+w,y-h,x+w+1,y-h+20,x+10,y+12)
       p(D[1],x-3,y,x+w-5,y-h+13,x+w-1,y-h+5,x+w-1,y-h+19,x+9,y+10)
       p(D[3],x,y,x+w-4,y-h+14,x+w-2,y-h+7,x+w-3,y-h+21,x+7,y+6)
       l(lit?gilt[4]:D[4],x+1,y,x+w-4,y-h+16,2)
       l(lit?gilt[5]:D[5],x+5,y-4,x+w-6,y-h+16)
     }
     place(dx,65+dy,()=>{
       for(let i=0;i<5;i++){
         const x=28+i*7+swish(i,.7),y=33-i*6+swish(i)
         stripe(i%2?X:D,6,5,45,25,x,y,6,0)
       }
       place(-5,0,()=>{
         for(let j=4;j>=0;j--)feather(-5,j*2,38-j*3,26-j*6+wing,1,X,j%2===1)
       },true)
       for(const x of [-9,3]){
         l(gilt[3],x,11,x-3,24,4)
         for(let k=0;k<3;k++)l(gilt[4],x-3,23,x-10+k*4,27,2)
       }
       orb(D,0,2,20,22)
       for(let i=0;i<4;i++){
         const y=15-i*8
         p(ink,-19,y,5,y-5,-9,y+13)
         p(D[3+i%2],-17,y,2,y-3,-9,y+10)
         l(gilt[4],-17,y,-9,y+9)
       }
       place(4,0,()=>{
         for(let j=5;j>=0;j--)feather(2,j*2-6,45-j*4,30-j*8+wing,1,j%2?D:X,j%3===0)
         orb(D,6,-4,12,13);jewel(gilt,6,-5,6)
       })
       place(-14-round(swing*7),-14+round(4*wind),()=>{
         orb(D,0,0,18,17)
         for(let i=0;i<3;i++)feather(2,-6+i*4,20+i*4,23-i*5+swish(i,.45),1,i%2?D:X,true)
         p(ink,-19,-3,-36,8,-34,15,-24,9,-12,14,-4,6)
         p(gilt[3],-16,-2,-33,7,-32,11,-26,7,-11,11,-9,4)
         p(ink,-27,6,-9,6,-16,8+round(6*swing))
         l(gilt[5],-15,-1,-31,7,2)
         p(ink,-18,-3,-22,-14,-16,-8,1,-19,-4,-6)
         p(gilt[4],-17,-4,-19,-10,-15,-6,0,-15,-4,-7)
         eye(-10,-2,phoenix?'#fff580':'#ff8b26',1)
         if(!phoenix){
           p(gilt[4],-14,10,-10,16,7,21,-6,17)
           jewel(blue,-3,17,4)
         }else{
           for(let j=0;j<3;j++)stripe(gilt,3,6+j*3,10,8+j*4,22+swish(j),-3+j*5,3,0)
         }
       })
     })
   }
   function dragon(){
     const t=swish(.3,1.5)
     stripe(blue,17,93,73,76,43,41+t,12,1)
     stripe(mist,41,43+t,56,30,59,30+swish(1),6,0)
     stripe(blue,11,89,28,72,4+dx,44+dy,17,12)
     stripe(bone,3,89,19,71,1+dx,48+dy,7,7)
     for(let i=0;i<7;i++){
       const x=17+round(11*Math.sin(i*.47))+round(dx*(1-i/6)),y=45+i*8+round(dy*(1-i/6))
       p(ink,x-3,y-1,x+3,y-4,x+17,y-12+t,x+9,y+3,x,y+6)
       p(blue[3],x-1,y-1,x+4,y-3,x+13,y-8+t,x+7,y+2,x,y+4)
       l(blue[5],x+2,y,x+9,y-5,2);l(gilt[2],x-18,y+3,x-8,y+4)
     }
     stripe(blue,-5,100,-12,92,29,84,14,11)
     stripe(bone,-16,104,-33,86,-47,99+swish(1),7,1)
     stripe(blue,-3,108,-11,100,27,95,7,1)
     stripe(blue,4+dx,44+dy,5,30,-11+dx,37+dy,14,12)
     place(dx-13,40+dy,()=>{
       for(let j=0;j<5;j++)stripe(j%2?blue:mist,7,-10+5*j,17,-25+9*j,43+j*3,swish(j)-18+j*5,7,0)
       stripe(gilt,-1,-9,9,-10,24,-31+swish(),4,0)
       l(gilt[4],12,-19,12,-26,2);l(gilt[5],13,-20,20,-21)
       orb(blue,-2,-1,18,16)
       p(ink,-13,-5,-36,-1,-35,8,-9,14,5,8)
       p(mist[4],-10,-4,-34,0,-34,6,-10,11,1,6)
       p(ink,-32,6,-3,7,-8,19+round(5*swing),-29,15)
       p(ruby[2],-30,7,-6,8,-9,17+round(5*swing),-28,14)
       for(let j=0;j<5;j++)p(bone[6],-31+j*5,7,-27+j*5,7,-28+j*5,11+j%2*3)
       l(bone[4],-28,15,-8,17+round(6*swing),3)
       eye(-12,-5,'#aafaff')
       l(gilt[4],-19,-9,0,-15,2);r(ink,-33,0,4,2)
       stripe(bone,-26,5,-5,29,16,12+t,2,0)
       stripe(bone,-25,8,-34,21,-22,34+t,1,0)
     })
   }
   function giant(){
     const fire=id==='flame',D=fire?ruby:fern,F=fire?gilt:mist
     const x=dx,y=59+dy
     function rock(x,y,w,h,k){
       place(x,y,()=>{
         p(ink,-w+2,-h,w-5,-h,w,-h+5,w,h-4,w-5,h,-w+4,h,-w,h-6,-w,-h+4)
         p(D[1],-w+3,-h+2,w-6,-h+2,w-2,-h+6,w-2,h-5,w-6,h-2,-w+5,h-2,2-w,h-7,2-w,-h+5)
         p(D[2],-w+3,-h+2,w-6,-h+2,w-9,0,w-5,h-4,-w+5,h-4,2-w,h-7,2-w,-h+5)
         p((k?gilt:D)[3],-w+3,-h+2,w-7,-h+2,w-11,6-h,-w+6,9-h)
         l(D[4],4-w,4-h,w-8,4-h)
         l(F[2],-w+5,-h+8,-w+5,h-6,2);r(F[4],-w+5,-h+7,2,3)
         if(k)jewel(F,0,0,5)
       })
     }
     if(fire)for(let j=0;j<7;j++){
       stripe(j%2?ruby:gilt,x+9,33+j*9,x+34,18+j*9,x+38+swish(j,1.23),24+j*12,9,0)
     }
     for(const s of [-1,1]){
       rock(s*16+x,84+round(dy*.5),12,18,0)
       rock(s*18,103,15,12,0)
       r(gilt[3],s*18-13,108,23,2)
     }
     function arm(near){
       const j=near?1:-1
       const hx=round((near?17:-28)+x-34*swing+(near?6:0)*wind),hy=round(y+24-17*swing-31*wind+(near?0:-8))
       const ex=round((hx+x+j*22)/2)+j*8,ey=hy-15
       stripe(D,j*22+x,y,ex,ey,hx,hy,12,13)
       rock(j*23+x,y-6,15,14,1);rock(hx,hy,14,14,0)
       for(let j=0;j<3;j++)r((fire?gilt:fern)[4],hx-10+j*6,hy+2,3,7)
       r(gilt[3],hx-11,hy-8,22,3);r(gilt[5],hx-7,hy-8,6)
     }
     arm(false);rock(x,y+4,25,26,0);orb(gilt,x-5,y+8,17);jewel(F,x-5,y+8,11)
     jewel(gilt,x-5,y+8,6)
     for(let j=0;j<3;j++)l(F[4],x-22+j*14,y-11,x-20+j*14,y-3,2)
     arm(true)
     place(x-6,y-25,()=>{
       for(const j of [-1,1]){
         if(fire)stripe(gilt,10*j,-5,26*j,-12,21*j,-24+swish(1,.5),5,0)
         else{
           r(fern[2],12*j,-20,4,14);o(fern[3],12*j,-18,9,4)
           r(fern[5],12*j-4,-20,7)
         }
       }
       rock(0,0,18,16,0)
       p(ink,-17,-2,-7,-1,13,-6,11,6,-6,9,-16,6)
       eye(-7,1,fire?'#ffcd57':'#7affce');l(gilt[3],-14,-6,11,-10,2)
       jewel(gilt,-3,-10,5);r(gilt[2],-12,9,13,3)
       for(let j=0;j<4;j++)r(bone[5],-12+j*4,10,2,4)
     })
   }
   function wraith(){
     const shade=id==='ghost',D=shade?fern:violet,Z=shade?mist:ruby
     const y=44+dy
     place(dx,y,()=>{
       for(let j=0;j<5;j++){
         const z=swish(j,1.6)
         stripe(j%2?D:Z,5,2+j*4,22,-25+j*14,38+swish(j,1.5),j*10+z,8,0)
         if(shade)stripe(fern,1,29+j*3,19,76,38-j*11,60+z,6,0)
       }
       if(!shade){
         for(let k of [-1,1]){
           r(ink,k*8-6,36,11,31);r(D[2],k*8-1,30,4,35);r(coal,k*8-10,62,14,5)
         }
       }
       p(ink,-16,2,-9,-8,11,-5,22,38,39,54,4,66,-13,43,-33,58,-17,16)
       p(D[1],-14,3,-7,-6,9,-3,20,39,34,54,6,62,-12,38,-29,53,-15,14)
       p(D[3],-12,9,-4,3,10,22,27,53,6,55,-9,28,-23,50)
       l(gilt[3],-12,3,1,29,2);l(gilt[3],1,29,19,54,2)
       l(D[5],7,16,19,39,2);jewel(gilt,-4,22,5)
       const tipY=round(-9-9*wind+25*swing-5*Math.sin(a)),tipX=round(-53+9*wind)
       stripe(D,5,10,-8,24,-28,tipY+12,10,5)
       for(let j=0;j<3;j++)l(gilt[3],-25+j*2,tipY+13,-18+j*2,tipY+22,2)
       l(ink,-18,tipY+17,tipX,tipY-11,4);l(gilt[4],-17,tipY+18,tipX,tipY-10,2)
       jewel(Z,tipX,tipY-11,5);o(bone[4],-27,tipY+12,5,4)
       orb(D,-4,-8,18,20)
       p(ink,-19,-13,-10,-20,10,-11,0,9,-14,9,-21,-4)
       p(shade?bone[5]:ruby[2],-18,-11,-11,-18,5,-10,-2,6,-13,7,-19,-3)
       eye(-12,-7,shade?'#129ab0':'#ffb530')
       if(!shade)p(gilt[3],-18,-3,-24,3,-15,1,-7,-5)
       l(coal,-15,3,-9,3);l(gilt[3],-17,-16,10,-23,3)
       for(let j=0;j<4;j++)jewel(Z,-14+7*j,-19-j%2*4,5)
     })
   }
   g.translate(92,21+lift)
   if(['metronome','turtle','stag','mammoth'].includes(id))quadruped()
   else if(id==='owl'||id==='sunbird')wings()
   else if(id==='dragon')dragon()
   else if(id==='golem'||id==='flame')giant()
   else wraith()
   if(memo.size>=168)memo.delete(memo.keys().next().value)
   memo.set(key,cv);return cv
 }
 return {cel,ids,width:184,height:156,ground:137}
})()
