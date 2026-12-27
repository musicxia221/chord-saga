/* Shared choreography. The same beat that changes the health bar holds the
 * contact frame. Only the original puppets move. Portraits stay on the wings. */
const Duel=(()=>{
 'use strict'
 const pi=Math.PI,tau=pi*2
 const clamp=x=>Math.min(1,Math.max(0,x))
 const span=(v,a,b)=>clamp((v-a)/(b-a)),frame=q=>Math.round(clamp(q)*23)
 const ease=u=>u*u*(3-2*u)
 function pulse(t,a,b,c){return ease(span(t,a,b))*(1-ease(span(t,b,c)))}
 function geometry(w,h){
   const compact=w/h<1.75
   const u=Math.min(h,w*.57)
   const x=w*(compact?.328:.372),z=w*(compact?.682:.64)
   const base=h*(compact?(h<256?.731:.775):h<218?.714:.751),height=Math.min(h*.387,w*.218)
   return {w,h,u,x,z,base,height,compact}
 }
 let stage=null
 function clear(){
   const a=stage
   if(!a)return
   cancelAnimationFrame(a.req);a.observer?.disconnect();stage=null
 }
 function mount(s,motion){
   clear()
   const canvas=document.querySelector('canvas.duel')
   if(!canvas)return
   const ctx=canvas.getContext('2d')
   if(!ctx)return
   const a=stage={canvas,ctx,motion,look:s.look.slice(),id:s.maestro,foe:s.b.sprite,act:s.act,guard:s.phase==='reaction',
    tipHistory:[],boss:s.b.type==='boss'||!!s.b.guardian,tint:Concerto.masters[s.maestro].color,req:0,last:-Infinity}
   const measure=()=>{
     if(a!==stage)return
     const w=canvas.clientWidth||1,h=canvas.clientHeight||1
     a.ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2180000/(w*h)))
     canvas.width=Math.round(w*a.ratio);canvas.height=Math.round(h*a.ratio)
     ctx.setTransform(a.ratio,0,0,a.ratio,0,0)
     a.layout=geometry(w,h)
     a.floor=platform(a)
     a.tipHistory=[]
     render(a,motion?performance.now():0)
   }
   measure()
   if(window.ResizeObserver){a.observer=new ResizeObserver(measure);a.observer.observe(canvas)}
   function tick(now){
     if(a!==stage||!canvas.isConnected)return
     if(!document.hidden&&!a.performing&&now-a.last>=(a.beat?24:70)){
       if(a.beat&&now-a.beat.time>a.beat.ms)a.beat=null
       a.last=now
       render(a,now)
     }
     a.req=requestAnimationFrame(tick)
   }
   if(motion)a.req=requestAnimationFrame(tick)
 }
 function platform(a){
   const {w,h,u,x,z,base,height}=a.layout,ratio=a.ratio
   const [floor,c]=Actors.sheet(a.canvas.width,a.canvas.height)
   c.setTransform(ratio,0,0,ratio,0,0)
   const rx=(z-x)*.5+height*.61,ry=height*.147
   const tone=['#114437','#503728','#203455','#632628'][a.act]
   c.translate((x+z)/2,base)
   const surface=c.createLinearGradient(0,-ry,0,ry)
   surface.addColorStop(0,tone);surface.addColorStop(.76,'#111a20');surface.addColorStop(1,tone)
   const edge=c.createLinearGradient(-rx,0,rx,0)
   edge.addColorStop(0,'#79522f');edge.addColorStop(.25,'#d8a05a');edge.addColorStop(.5,'#ffefb6');edge.addColorStop(.75,'#d8a05a');edge.addColorStop(1,'#79522f')
   function oval(y,r,q,fill,stroke,line){
     c.beginPath();c.ellipse(0,y,r,q,0,0,tau)
     if(fill){c.fillStyle=fill;c.fill()}
     if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
   }
   oval(ry*.38,rx,ry,'#07141cec','#080c12b0',3)
   oval(ry*.32,rx,ry,null,'#bd8f52',1)
   oval(0,rx,ry,surface,edge,Math.max(1,u*.004))
   oval(0,rx*.975,ry*.87,null,'#735f4090',1)
   oval(0,rx*.915,ry*.69,null,'#dfbd7c80',1)
   for(let j=0;j<60;j++){
     const a=j*tau/60,p=j%5?1:1.06
     c.strokeStyle=j%5?'#c2986266':'#ffda8f';c.lineWidth=1;c.beginPath()
     c.moveTo(rx*.925*Math.cos(a),ry*.76*Math.sin(a))
     c.lineTo(rx*.94*p*Math.cos(a),ry*.89*p*Math.sin(a));c.stroke()
   }
   c.scale(1,.36)
   for(const d of [0,.25,.5,.75]){
     c.save();c.rotate(d*tau);c.fillStyle='#d2b67388'
     c.beginPath();c.moveTo(0,-height*.25);c.lineTo(height*.054,0);c.lineTo(0,height*.25);c.lineTo(-height*.054,0);c.fill();c.restore()
   }
   return floor
 }
 function shadow(c,x,y,w,d,color,active){
   c.save()
   c.fillStyle='#0009'
   c.beginPath();c.ellipse(x,y,w*.38,w*.058,0,0,tau);c.fill()
   if(active>.04){
     c.strokeStyle=color;c.globalAlpha=clamp(active)
     c.lineWidth=Math.max(1,w*.014)
     c.beginPath();c.ellipse(x,y,w*(.34+d*.04),w*.075,0,0,tau);c.stroke()
     for(let j=0;j<7;j++){
       const a=d*2+j*tau/7
       c.fillStyle=color
       c.fillRect(x+w*.33*Math.cos(a),y-w*(.025+d*.35)*(.6+.4*Math.sin(a)),2,j%2?2:4)
     }
   }
   c.restore()
 }
 function layoutAt(w,h){
   const {x,z,base,height,u}=geometry(w,h)
   return {lx:x,rx:z,y:base-height*.56,u:Math.min(u,height*2.2)}
 }
 function render(a,now,args){
   const {w,h,x,z,base,height,compact}=a.layout,{ctx:c,tint}=a
   const cycle=a.motion?Math.floor(now/106)%24:0
   let actor='idle',foe=a.guard?'ready':'idle',n=cycle,j=(cycle+9)%24
   let step=0,lunge=0,high=0,jump=0,light=0,red=0,ouch=0,flash=0
   if(args){
     const {p,t,at,en}=args
     const after=span(t,at,1)
     const thrust=(when,from,end)=>{
       const q=span(t,from,end),k=span(when,from,end)
       actor=p.finale?'finale':'strike'
       n=frame(q<k?q/k*.5:.5+.5*(q-k)/(1-k))
       const prepare=pulse(q,0,k*.42,k*.78),reach=pulse(q,k*.45,k,k+(1-k)*.84)
       const advance=[.275,.366,.45,.21,.19][a.id]
       step=(p.finale?.07:0)*reach+advance*reach-.043*prepare
       high=(a.id===2?.205:a.id===1?.075:.039)*reach+(p.finale?.09:0)*Math.sin(pi*q)
       light=pulse(q,.01,k*.74,.97)
     }
     if(!en){
       if(p.hit>0)thrust(at,0,1)
       else{actor='block';n=frame(t);light=Math.sin(pi*t)}
       if(t>=at&&p.hit>0){
         foe='hurt';j=frame(after)
         red=1-span(after,0,.35)
         lunge=-pulse(after,0,.18,.86)*(p.kill?.215:.122)
         jump=pulse(after,0,.21,.61)*(p.kill?.19:.078)
         flash=p.kill?span(after,.56,.98):0
       }
     }else{
       const intercept=p.kind==='interrupt'||p.id==='pursue'
       if(p.id==='recover'){
         // Recover is an answering gesture. The broken spell still staggers
         // an interrupted foe, but the player never attacks on this choice.
         actor='ready';n=frame(t);light=Math.sin(pi*t);high=light*.054
         if(p.kind==='heal'){foe='heal';j=frame(t);jump=Math.sin(pi*t)*.097}
         else if(t>=at){foe='hurt';j=frame(after);lunge=-pulse(after,0,.22,.87)*.064}
       }else if(intercept){
         thrust(at,0,.82)
         if(t>at){foe='hurt';j=frame(after);lunge=-pulse(after,.02,.23,.86)*.12;red=1-span(after,0,.37)}
       }else if(p.kind==='heal'){
         foe='heal';j=frame(t);jump=Math.sin(pi*t)*.097
       }else{
         foe='attack';j=frame(t<at?.51*t/at:.51+.49*after)
         lunge=(p.kind==='heavy'?.44:.327)*pulse(t,.15,at,.83)-.068*pulse(t,0,at*.37,at)
         jump=(p.kind==='heavy'?.16:.068)*pulse(t,.14,at*.77,at+.03)
         if(!p.damage||p.blocked){
           actor='block';n=frame(span(t,.15,1));light=pulse(t,.09,at,.92)
         }
         if(p.damage&&t>=at){
           actor='hurt';n=frame(after);ouch=1-span(after,0,.33)
           step=-pulse(after,0,.2,.89)*(p.kind==='heavy'?.13:.071);high=pulse(after,.03,.19,.59)*.072
         }
       }
       if(p.reflected&&t>.465){
         thrust(.673,.465,1)
         if(t>=.673){
           const counter=span(t,.673,1)
           foe='hurt';j=frame(counter);lunge=-pulse(counter,0,.22,1)*.145;red=1-span(counter,0,.38)
         }
       }
     }
   }else if(a.beat){
     const t=span(now,a.beat.time,a.beat.time+a.beat.ms)
     actor='ready';n=frame(t);light=.47+.49*Math.sin(pi*t)
     step=.025*Math.sin(pi*t)
     high=.032*Math.sin(pi*t)
   }
   const gain=z-x,ax=x+gain*step,ex=z-gain*lunge
   const foeHeight=height*(a.boss?1.29:1.12)
   const ay=base-high*height,ey=base-jump*height
   c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false
   c.drawImage(a.floor,0,0,w,h)
   shadow(c,ax,base,height,n/23,tint,light)
   shadow(c,ex,base,foeHeight,j/23,'#ff8952',foe==='attack'?.85:a.guard?.39:0)
   const hero=Troupe.cel(a.id,a.look,'right',actor,n),beast=Rivals.cel(a.foe,foe,j)
   // The light follows the baton, keys, quill or lyre as the wrist turns.
   if(hero.tip&&['ready','strike','finale'].includes(actor)){
     const px=ax+(hero.tip.x-Troupe.origin)*height/92,py=ay+(hero.tip.y-Troupe.ground)*height/92
     const trail=a.tipHistory
     if(!trail.length||trail[0].action!==actor||trail[0].pose>n)trail.length=0
     if(!trail.length||trail[0].pose!==n)trail.unshift({x:px,y:py,action:actor,pose:n})
     if(trail.length>5)trail.pop()
     c.save();c.lineCap='round'
     for(let i=1;i<trail.length;i++){
       const x=trail[i],y=trail[i-1]
       c.globalAlpha=.72*light*(1-i/6);c.lineWidth=height*(.057-i*.007);c.strokeStyle=tint
       c.beginPath();c.moveTo(x.x,x.y);c.lineTo(y.x,y.y);c.stroke()
       c.lineWidth*=.28;c.strokeStyle='#fff9d1';c.stroke()
     }
     c.globalAlpha=light*.8;c.fillStyle='#ffe698'
     const v=height*(actor==='finale'?.08:.046)
     c.beginPath();c.moveTo(px-v,py);c.lineTo(px-1,py-1);c.lineTo(px,py-v);c.lineTo(px+1,py-1)
     c.lineTo(px+v,py);c.lineTo(px+1,py+1);c.lineTo(px,py+v);c.lineTo(px-1,py+1);c.closePath();c.fill()
     c.restore()
   }else a.tipHistory.length=0
   function drawHero(){
     c.save()
     if(ouch>.36)c.filter='brightness(1.8) sepia(.46)'
     if(step>.18&&n<12){
       c.globalAlpha=.17;Troupe.draw(c,hero,ax-height*.17,ay+height*.03,height);c.globalAlpha=1
     }
     Troupe.draw(c,hero,ax,ay,height)
     c.restore()
   }
   function drawRival(){
     c.save()
     const w=foeHeight*Rivals.width/112,h=foeHeight*Rivals.height/112
     if(red>.34)c.filter='brightness(2) sepia(.35)'
     c.globalAlpha=1-flash
     c.drawImage(beast,Math.round(ex-w*.5),Math.round(ey-h*Rivals.ground/Rivals.height),Math.round(w),Math.round(h));c.restore()
   }
   if(lunge>.11){drawHero();drawRival()}else{drawRival();drawHero()}
   const state=actor+' '+foe
   if(a.canvas.dataset.action!==state)a.canvas.dataset.action=state
 }
 function sync(p,t,at,en){
   if(!stage?.motion)return
   stage.performing=true;stage.beat=null
   render(stage,performance.now(),{p,t,at,en})
 }
 function rest(){
   if(stage){stage.performing=false;stage.beat=null;stage.last=-Infinity}
 }
 function beat(ms){if(stage?.motion)stage.beat={time:performance.now(),ms}}
 return {mount,clear,layoutAt,sync,rest,beat}
})()
