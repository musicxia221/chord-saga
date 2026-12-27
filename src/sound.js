/* Chord SAGA · Suno scene recordings, live cards and physical effects.
 * The offline mix uses the same four buses as the running game. */
const createSagaScore = (ctx,onScore) => {
  'use strict'
  const tau = Math.PI * 2
  const ratio = x => 2 ** (x/12)
  const hz = n => 440 * ratio(n-69)
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v))
  const volume = (v,d) => Number.isFinite(v) ? clamp(v,0,1) : d
  const roots = [48,50,43,45]
  const scale = [0,2,4,5,7,9,11]
  const midi = (a,d) => roots[a]+12*Math.floor(d/7)+scale[(d%7+7)%7]
  const makeRandom = seed => () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*2-1
  const gain = (value,output) => {
    const g=ctx.createGain(); g.gain.value=value
    if(output)g.connect(output)
    return g
  }

  // Separate score, play, effects and environment. Background parts make room
  // for a played chord. An enemy response does not reset the conductor.
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-9;limiter.knee.value=7;limiter.ratio.value=12
  limiter.attack.value=.002;limiter.release.value=.16
  limiter.connect(ctx.destination)
  const master=gain(.89,limiter),bg=gain(.72,master),touch=gain(.78,master)
  const environment=gain(.54,master),hands=gain(.90,master),focus=gain(1,bg)
  const send=gain(1), returns=gain(.33,master)
  const ir=ctx.createBuffer(2,Math.round(1.9*ctx.sampleRate),ctx.sampleRate)
  for(let ch=0;ch<2;ch++){
    const wave=ir.getChannelData(ch),rng=makeRandom(75+ch)
    let v=0
    for(let i=0;i<wave.length;i++){
      const sec=i/ctx.sampleRate
      v=.65*v+.35*rng()
      wave[i]=sec<.018?0:v*Math.exp(-sec*3.7)
    }
    for(const [delay,level] of [[.021,.96],[.038,.68],[.065,.55],[.113,.39]])wave[Math.floor((delay+ch*.005)*ctx.sampleRate)]+=level
  }
  const space=ctx.createConvolver()
  space.buffer=ir
  send.connect(space).connect(returns)
  bg.connect(gain(.065,send));touch.connect(gain(.39,send));hands.connect(gain(.56,send))
  const clips=new Map()
  let ambience=null
  const ready=Promise.all(Object.entries(typeof SoundBank==='undefined'?{}:SoundBank).map(async([id,{audio,loop}])=>{
    try{
      const bytes=Uint8Array.from(atob(audio),c=>c.charCodeAt(0))
      const buffer=await ctx.decodeAudioData(bytes.buffer)
      clips.set(id,{buffer,loop})
      if(loop&&started&&ctx.state==='running')fieldSound(ctx.currentTime)
    }catch{ /* The live synthesized instruments still play on codec fallback. */ }
  })).then(()=>clips.size)
  function fieldSound(t){
    const ph=state.phase
    const id=state.preview||['won','lost','journal'].includes(ph)?'':ph==='rest'?'fire':['woods','stone','water','fire'][state.act]
    const scale=(ph==='map'?.32:ph==='rest'?.24:ph==='choose'?.11:ph==='tune'?.14:.10)*({stone:.75,water:.9,fire:.53}[id]||1)
    if(id&&ambience?.id===id){
      ambience.level.gain.setTargetAtTime(scale,t,.24)
      return
    }
    if(ambience){
      ambience.level.gain.cancelScheduledValues(t)
      ambience.level.gain.setTargetAtTime(.0001,t,.16)
      ambience.src.stop(t+.9)
      ambience=null
    }
    const clip=clips.get(id)
    if(!clip)return
    const src=ctx.createBufferSource(),level=gain(0,environment)
    src.buffer=clip.buffer;src.loop=true
    src.loopStart=.2;src.loopEnd=.2+clip.loop
    src.connect(level)
    level.gain.setTargetAtTime(scale,t,.34)
    src.start(t,.2)
    ambience={src,level,id}
  }
  function foley(id,t,v,pan=0,rate=1){
    const clip=clips.get(id)
    if(!clip)return
    const src=ctx.createBufferSource()
    src.buffer=clip.buffer
    src.playbackRate.value=rate
    src.connect(gain(v,bus(touch,pan)))
    src.start(t)
  }
  // A contact is scheduled by the planted foot, independently of the music
  // transport. Decode once on demand even when playing from the offline file.
  const bootSamples=new Map()
  let nextFoot=0
  function foot(surface,step=++nextFoot,t=ctx.currentTime){
    if(typeof Footsteps==='undefined')return
    const pack=Footsteps[surface]||Footsteps.earth
    const index=(step+2*(Math.floor(step/4)&1))&3,key=surface+index
    if(!bootSamples.has(key)){
      const pcm=atob(pack[index]),b=ctx.createBuffer(1,pcm.length>>1,24000)
      const data=b.getChannelData(0)
      for(let j=0;j<data.length;j++){
        const i=j*2
        data[j]=((pcm.charCodeAt(i)|pcm.charCodeAt(i+1)<<8)<<16>>16)/32768
      }
      bootSamples.set(key,b)
    }
    const source=ctx.createBufferSource(),side=step%2?1:-1
    source.buffer=bootSamples.get(key)
    source.playbackRate.value=1+Math.sin(step*2.17)*.038
    source.connect(gain((.226+side*.012)*(surface==='grass'?.82:1),bus(touch,side*.115)))
    source.start(t)
  }
  const insts=new Map()
  // The string's delay line is excited with a comb-filtered pick. A fractional
  // playback ratio compensates for the damping filter's pitch offset.
  const rate=24000
  function sample(id,seconds,fill){
    if(insts.has(id))return insts.get(id)
    const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate)
    const data=buffer.getChannelData(0)
    fill(data,makeRandom(234671+id.length*503+id.charCodeAt(0)*811))
    let peak=.001
    for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]))
    for(let i=0;i<data.length;i++)data[i]=data[i]/peak*Math.min(1,i/14,(data.length-1-i)/500)
    insts.set(id,buffer)
    return buffer
  }
  function stringBuffer(kind,m){
    return sample(kind+m,kind==='lute'?1.5:2.65,(data,rng)=>{
      const f=hz(m),warm=kind==='harp',bright=kind==='lute'
      const filter=warm?.49:bright?.27:.38
      const period=Math.max(4,Math.round(rate/f-filter))
      const freq=rate/(period+filter)
      const excitation=new Float32Array(period)
      let lp=0
      for(let i=0;i<period;i++){
        lp=.68*lp+.32*rng()
        excitation[i]=lp
      }
      const cut=Math.max(1,Math.round(period*(warm?.26:bright?.091:.138)))
      for(let i=0;i<period;i++)data[i]=(excitation[i]-excitation[(i+cut)%period])*(warm?.32:.68)
      const attenuation=Math.exp(-(bright?3.8:2.15)/freq)
      for(let i=period;i<data.length;i++){
        const j=i-period
        data[i]=((1-filter)*data[j]+filter*data[(j||period)-1])*attenuation
      }
      for(let i=0;i<data.length;i++){
        const t=i/rate, ph=tau*freq*t
        const body=.32*Math.sin(ph)+.126*Math.sin(2.001*ph)+.057*Math.sin(3.006*ph)
        const snap=(.125*Math.sin(5.016*ph)+.09*Math.sin(7.025*ph)+.025*rng())*Math.exp(-t*23)
        data[i]+=body*Math.exp(-t*(bright?5.6:2.8))+snap*(bright?1.5:warm?.35:.9)
        if(!bright&&!warm)data[i]+=.14*Math.sin(ph*1.005)*Math.exp(-2*t)
      }
    })
  }
  // Three slightly detuned strings, stretched partials and a felt hammer.
  // The sparse sampled grid avoids a fresh oscillator graph per arpeggio.
  function pianoBuffer(kind,key){
    const soft=kind==='felt'
    return sample(kind+key,2.65,(data,rng)=>{
      const f=hz(key),stretch=.00016+.00056*(f/950),lift=soft?.91:.99
      const modes=soft?[.94,.75,.35,.19,.14,.048,.019,.001,.024,.014]:[.8,.8,.49,.33,.18,.106,.052,.018,.02,.049,.042,.031,.012]
      let felt=0,body=0
      for(let j=1;j<=modes.length;j++){
        const a=tau*f*j*Math.sqrt((1+stretch*j*j)/(1+stretch))/rate
        if(a>Math.PI*.92)break
        const delta=.00172+.000039*j
        const fall=Math.exp(-(.91+.122*j+.00081*f+(soft?.24:0))/rate)
        const fast=Math.exp(-(4.25+.86*j+.001*f)/rate)
        let amp=modes[j-1]*lift**(j-1),first=amp*(.31+.114*j)
        const dur=Math.min(data.length,Math.ceil(Math.log(.00068/amp)/Math.log(fall)))
        // Three coupled strings with an unsynchronised soundboard phase.
        const start=rng()*Math.PI
        const da=Math.cos(a),db=Math.cos(a*(1-delta)),dc=Math.cos(a*(1+delta))
        let u=Math.sin(start),v=Math.sin(start+.05),w=Math.sin(start-.07)
        let u0=Math.sin(start-a),v0=Math.sin(start+.05-a*(1-delta)),w0=Math.sin(start-.07-a*(1+delta))
        for(let i=0;i<dur;i++){
          data[i]+=(amp+first)*(u+.44*v+.38*w)
          const uu=u*2*da-u0,vv=v*2*db-v0,ww=w*2*dc-w0
          u0=u;v0=v;w0=w;u=uu;v=vv;w=ww
          amp*=fall;first*=fast
        }
      }
      for(let i=0;i<data.length;i++){
        felt=felt*.77+.23*rng()
        body=body*.965+felt*.035
        const hammer=(soft?.39:.53)*(felt*.68+body*2)*Math.exp(-i/359)
        data[i]=data[i]*Math.min(1,i/(soft?159:68))+hammer
      }
    })
  }
  function tuned(kind){
    const low=kind==='skin'||kind==='boom',ring=kind==='plate'||kind==='bell'
    return sample(kind,ring?3.45:low?1.35:kind==='wood'?.23:1.5,(data,rng)=>{
      let a=0,v=0
      const modes=kind==='plate'?[[1,1,1.6],[1.49,.52,2.8],[2.20,.41,1.8],[3.12,.21,3.2],[4.73,.2,4.1],[6.8,.19,4.9],[8.11,.21,5.4]]:
        [[1,1,2.15],[2.001,.34,2.72],[3.015,.26,5],[4.19,.18,6.4],[5.25,.12,9.5]]
      for(let i=0;i<data.length;i++){
        const t=i/rate,x=rng()
        a=.83*a+.17*x;v=.94*v+.06*a
        if(ring){
          const ph=tau*(kind==='plate'?131:523.25)*t
          for(const [part,vel,decay] of modes)data[i]+=vel*Math.sin(ph*part)*Math.exp(-t*decay)
          data[i]+=.13*a*Math.exp(-25*t)
        }else if(low){
          const base=kind==='boom'?54:103
          const ph=tau*(base*t+2.6*(1-Math.exp(-32*t)))
          data[i]=(.7*Math.sin(ph)+.25*Math.sin(ph*1.51)+.2*Math.sin(ph*2.1))*Math.exp(-t*(kind==='boom'?5.1:8.7))
             +.6*a*Math.exp(-22*t)+.23*x*Math.exp(-97*t)
        }else if(kind==='wood'){
          data[i]=(.67*Math.sin(tau*481*t)+.38*Math.sin(tau*813*t)+a)*Math.exp(-t*37)
        }else data[i]=kind==='wind'?v:kind==='hiss'?x-a:x
      }
    })
  }
  function bus(dest,pan){
    if(Math.abs(pan)<.015||!ctx.createStereoPanner)return dest
    const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(dest)
    return p
  }
  function strike(dest,kind,n,t,level,pan=0,len=2.5){
    const src=ctx.createBufferSource()
    let speed=1
    if(kind==='piano'||kind==='felt'){
      const key=clamp(Math.round(n/5)*5,35,85)
      src.buffer=pianoBuffer(kind,key)
      speed=ratio(n-key)
    }else if(['harp','lute','keys'].includes(kind)){
      const key=clamp(Math.round(n/3)*3,36,84)
      const f=hz(key),filter=kind==='harp'?.49:kind==='lute'?.27:.38
      src.buffer=stringBuffer(kind,key)
      speed=hz(n)*(Math.round(rate/f-filter)+filter)/rate
    }else{
      src.buffer=tuned(kind)
      speed=kind==='plate'?ratio(n-48):kind==='bell'?ratio(n-72):n
    }
    speed=clamp(speed,.32,3)
    src.playbackRate.setValueAtTime(speed,t)
    const amp=gain(0,bus(dest,pan)), life=Math.min(len,src.buffer.duration/speed)
    amp.gain.setValueAtTime(level,t)
    amp.gain.setValueAtTime(level,t+life*.62)
    amp.gain.linearRampToValueAtTime(0,t+life)
    src.connect(amp);src.start(t);src.stop(t+life+.005)
  }
  const waves={}
  for(const [id,amps] of Object.entries({
    organ:[0,1,.48,.095,.19,.028,.047,.037,.082,.018,.012,.007,.004],
    bow:[0,1,.44,.28,.16,.115,.075,.053,.035,.026,.021,.016,.015,.011,.005],
    flute:[0,1,.21,.092,.03,.013,.01,.005],
    cello:[0,1,.59,.29,.24,.14,.053,.037,.015],
    reed:[0,1,.11,.341,.045,.085,.019,.028,.013],
    horn:[0,1,.56,.474,.268,.19,.12,.092,.056,.02,.01]
  })) waves[id]=ctx.createPeriodicWave(new Float32Array(amps.length),new Float32Array(amps))
  function sustain(dest,kind,n,t,len,level,pan=0,slide=0){
    const amp=gain(0,bus(dest,pan))
    const wind=kind==='flute'||kind==='reed'
    const attack=Math.min(len*.25,wind?.075:kind==='organ'?.026:kind==='bow'?.43:.115)
    const release=wind?.21:kind==='organ'?.12:kind==='bow'?.54:.29
    const end=t+len+release
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+attack)
    amp.gain.linearRampToValueAtTime(level*.76,t+len)
    amp.gain.exponentialRampToValueAtTime(.00005,end)
    const layers=kind==='bow'?[-5.5,5.5]:[0]
    const vibrato=ctx.createOscillator(),depth=gain(0)
    vibrato.frequency.value=wind?5.15:kind==='bow'?4.11:3.71
    depth.gain.setValueAtTime(0,t)
    depth.gain.linearRampToValueAtTime(kind==='organ'?0:wind?9:4,t+Math.min(.32,len*.58))
    vibrato.connect(depth);vibrato.start(t);vibrato.stop(end+.02)
    for(const cents of layers){
      const osc=ctx.createOscillator()
      osc.setPeriodicWave(waves[kind])
      osc.frequency.setValueAtTime(hz(n),t)
      osc.detune.setValueAtTime(cents+(wind?-24:-6),t)
      osc.detune.linearRampToValueAtTime(cents,t+attack)
      if(slide)osc.detune.linearRampToValueAtTime(cents+slide,t+len)
      depth.connect(osc.detune);osc.connect(amp);osc.start(t);osc.stop(end+.01)
    }
    if(wind)wash(dest,t,Math.min(len+.07,.7),level*.24,hz(n)*3.5,pan,.025)
  }
  function wash(dest,t,len,level,freq,pan=0,attack=.02,to=freq){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=gain(0,bus(dest,pan))
    src.buffer=tuned('air');src.loop=true
    filter.type='bandpass';filter.Q.value=1.25
    filter.frequency.setValueAtTime(freq,t)
    filter.frequency.exponentialRampToValueAtTime(to,t+len)
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+Math.min(attack,len*.86))
    amp.gain.exponentialRampToValueAtTime(.00001,t+len)
    src.connect(filter).connect(amp);src.start(t);src.stop(t+len+.005)
  }
  function sweep(dest,t,from,to,len,level,pan=0){
    const source=ctx.createOscillator(),amp=gain(0,bus(dest,pan))
    source.frequency.setValueAtTime(from,t)
    source.frequency.exponentialRampToValueAtTime(to,t+len*.82)
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+.009)
    amp.gain.exponentialRampToValueAtTime(.00001,t+len)
    source.connect(amp);source.start(t);source.stop(t+len+.01)
  }
  // Responses stay on the same recording. Reduce high frequencies and level
  // until the player has heard the impact and chosen how to answer.
  const shade=ctx.createBiquadFilter(),bed=gain(1,shade)
  shade.type='lowpass'
  shade.Q.value=-3
  shade.connect(focus)
  const recordings=Scorebook.mixer(ctx,bed,Scorebook.timings,onScore)
  let started=false, state={phase:'choose',act:0,type:'fight',turn:1,face:0,danger:false}
  function scene(next={},time=ctx.currentTime){
    state={...state,...next}
    state.act=clamp(state.act|0,0,3)
    const reply=!state.preview&&state.phase==='reaction'
    const danger=!state.preview&&state.phase==='battle'&&state.danger
    shade.frequency.setTargetAtTime(Math.min(ctx.sampleRate*.47,reply?3800:danger?9800:20500),time,.085)
    bed.gain.setTargetAtTime(reply?.76:1,time,.09)
    const set=(node,value,speed)=>{
      if(!started)node.gain.setValueAtTime(value,time)
      else node.gain.setTargetAtTime(value,time,speed)
    }
    set(bg,journal?0:volume(state.volume,.68),.045)
    set(touch,volume(state.sfx,.78),.04)
    set(hands,volume(state.keys,.9),.04)
    set(environment,journal?0:volume(state.ambient,.54),.08)
    started=true
    fieldSound(time)
    return recordings.scene(state,time)
  }
  function duck(t,len,factor=.4){
    focus.gain.cancelScheduledValues(t)
    focus.gain.setTargetAtTime(factor,t,.022)
    focus.gain.setTargetAtTime(1,t+len,.17)
  }
  const pace=(hero,fast)=>fast?.082:[.174,.194,.143,.196,.182][hero]
  function phrase(bar,hero,t,dt,dest=hands,level=1){
    for(const {kind,n,dur,v,pan,at} of Folio.part(bar,hero)){
      const now=t+at*dt,vel=level*v
      if(['piano','felt','harp'].includes(kind)){
        strike(dest,kind,n,now,vel*(kind==='felt'?.187:kind==='piano'?.219:.245),pan,dt*dur+(kind==='felt'?.62:.34))
      }else{
        const short=kind==='bow'?.2:.094
        sustain(dest,kind,n,now,dt*dur+short,vel*(kind==='bow'?.081:kind==='organ'?.148:.142),pan)
      }
    }
    if(hero===1&&dest===hands)foley('drum',t,.22,-.23,1.15)
  }
  let journal=null
  function listen(on,t=ctx.currentTime){
    if(journal){
      journal.gain.setTargetAtTime(0,t,.015)
      journal=null
    }
    if(on)journal=gain(1,hands)
    bg.gain.cancelScheduledValues(t)
    bg.gain.setTargetAtTime(on?0:volume(state.volume,.68),t,.046)
    environment.gain.cancelScheduledValues(t)
    environment.gain.setTargetAtTime(on?0:volume(state.ambient,.54),t,.046)
  }
  function bar(row,hero,t=ctx.currentTime){
    if(journal)phrase(row,hero,t,60/Folio.bpm[hero],journal,1.08)
  }
  function chord(rank,t=ctx.currentTime,loud=false){
    if(Number.isInteger(state.maestro)&&typeof Folio!=='undefined'){
      duck(t,.21,.55)
      phrase({notes:[[rank,0]],act:state.act},state.maestro,t,loud?.21:.159,hands,loud?.97:.73)
      if(!loud)wash(touch,t,.085,.058,4100,-.15,.004,720)
      return
    }
    const degree=(Math.max(1,rank)-1)%7
    const part=[0,2,4]
    if(degree===4)part.push(6)
    const pick=state.traveller?['lute','keys','harp'][state.face]:['keys','harp','lute'][state.face]||'keys'
    if(state.traveller){
      // Keep the harmony audible even for the unpitched drum.
      if(state.face===1){
        strike(hands,'skin',.86+.066*(degree%4),t,loud?.24:.136,-.22,.37)
        if(loud)strike(hands,'wood',1.21,t+.064,.091,.19,.15)
      }else if(state.face===2){
        sustain(hands,'flute',midi(state.act,degree+7),t+.016,loud?.167:.27,loud?.13:.086,.26)
      }else strike(hands,'lute',midi(state.act,degree+7),t+.063,loud?.17:.095,-.1,.42)
    }
    part.forEach((step,i)=>{
      const n=midi(state.act,degree+step)
      strike(hands,pick,n,t+.015*i,loud?.233:.162,(i-1)*.23,loud?1.09:.64)
      if(loud&&i===0)strike(hands,'bell',n+12,t+.048,.082,.14,1.05)
    })
    if(!loud)duck(t,.135,.69)
  }
  function play(cards,p,t=ctx.currentTime){
    if(Number.isInteger(state.maestro)&&typeof Folio!=='undefined'){
      const hero=state.maestro,dt=pace(hero,state.fast)
      duck(t,dt*cards.length+.2,.27)
      phrase({notes:cards.map(c=>[c.r,c.s]),act:state.act,finale:p?.finale},hero,t,dt,hands,p?.finale?1.15:1)
      return dt*1000
    }
    const ordered=arrangeSagaCards(cards,p)
    duck(t,ordered.length*.18+.15,.36)
    ordered.forEach((c,i)=>chord(c.r,t+.18*i,true))
    if(p?.cadence&&ordered.length){
      const degree=(ordered.at(-1).r-1)%7
      ;[0,2,4,7].forEach((n,i)=>strike(hands,'harp',midi(state.act,7+degree+n),t+ordered.length*.18+i*.053,.152,-.2+i*.16,1.03))
    }
  }
  function impact(p,t=ctx.currentTime){
    const id=state.maestro,a=state.act
    if(!Number.isInteger(id)){fx('hit',t);return}
    const heft=clamp(.77+p.hit/220,.8,1.24)+(p.finale?.09:0)
    const pitch=d=>midi(a,d)
    const pow=(name,d,v,delay=0,pan=.31,len=1)=>strike(touch,name,d,t+delay,v*heft,pan,len)
    duck(t,.28,.22)
    foley('drum',t,id===1?.47:.26,.31,id===1?.77:1.19)
    sweep(touch,t,182,45,.32,.17*heft,.29)
    if(id===0){
      foley('glass',t,.24,.21,1.16)
      for(let i=0;i<Math.min(3,1+(p.voices||0));i++){
        sustain(touch,'organ',pitch(4+i*2),t+i*.092,.155,.113,.37-i*.14)
        pow('skin',1.11+i*.1,.185,i*.092)
      }
    }else if(id===1){
      pow('boom',.84,.41)
      wash(touch,t,.39,.24,3150,.27,.005,407)
      sustain(touch,'horn',pitch(0),t+.036,.286,.135,.27,-27)
      foley('steel',t+.018,.36,.39,.66)
    }else if(id===2){
      const n=Math.max(2,p.voices||0)
      for(let i=0;i<n;i++){
        pow('piano',pitch(7+i*2),.194,.052*i,-.1+.18*i,.56)
        foley('glass',t+.052*i,.24,-.07+.18*i,1.14+.11*i)
      }
    }else if(id===3){
      foley('steel',t,.25,.23,.87)
      pow('felt',pitch(8),.21,0,.26,1.6)
      pow('felt',pitch(12),.205,.093,-.13,1.35)
      wash(touch,t,.4,.165,4200,.3,.016,690)
    }else{
      wash(touch,t,.57,.22,940,.4,.046,5200)
      foley('glass',t,.31,.39,.87)
      for(let i=0;i<5;i++)pow('harp',pitch(14-i*2),.178,.054*i,.48-.2*i)
    }
    if(p.finale||p.kill)pow('plate',pitch(0),.143,.026,.07,2)
    if(p.crack)foley('glass',t+.048,.42,.26,.93)
  }
  function fx(kind,t=ctx.currentTime){
    const out=touch,a=state.act
    const hit=(k,n,v,d=0,pan=0,len=2.2)=>strike(out,k,n,t+d,v,pan,len)
    const hiss=(duration,volume,from,to,d=0,attack=.03,pan=0)=>wash(out,t+d,duration,volume,from,pan,attack,to)
    const glide=(from,to,dur,v,d=0,pan=0)=>sweep(out,t+d,from,to,dur,v,pan)
    const arp=(notes,part,volume,step,start=0)=>notes.forEach((n,i)=>hit(part,midi(a,n),volume,start+step*i,-.28+.49*i/notes.length,1.12))
    if(['hit','hurt','break','counter','combo'].includes(kind))duck(t,.22,.34)
    switch(kind){
      case 'open':
        hit('wood',1.42,.091,0,.11,.18)
        hiss(.113,.069,600,3600,0,.014,.1)
        break
      case 'off':
        hiss(.12,.09,3700,730,0,.013,-.09)
        hit('wood',.92,.048,0,-.11,.12)
        break
      case 'perfect':
        foley('steel',t,.39,-.2,1.08)
        arp([11,14,18,21],'bell',.118,.057,.046)
        break
      case 'finale':
        duck(t,.36,.39)
        arp([4,7,9,11,14,16,18],'piano',.19,.041)
        foley('steel',t,.22,-.12,.93)
        hiss(.42,.122,480,4100,.031,.27)
        break
      case 'deal':
        for(let i=0;i<6;i++)hiss(.084,.063,4600,733,i*.035,.012,i*.13-.36)
        break
      case 'step':
        foot(['earth','stone','wood','ash'][a],++nextFoot,t)
        break
      case 'rustle':
        hiss(.18,.15,2400,990,0,.039,-.23)
        hiss(.24,.101,3200,1150,.095,.045,.29)
        break
      case 'cast':
        hiss(.4,.27,340,4800,0,.178,-.3)
        glide(190,640,.36,.086,0,-.28)
        hit('lute',midi(a,4),.2,0,-.42,.35)
        break
      case 'hit':
        hit('boom',1.05,.56,0,.28);hit('skin',.78,.34,.013,.39)
        hiss(.32,.4,6100,605,0,.004,.35)
        glide(220,43,.32,.35,.008,.27)
        hit('plate',midi(a,4),.149,.031,.4,1.15)
        break
      case 'incoming':
        hiss(.65,.39,170,2800,0,.32,.41)
        glide(83,194,.53,.157,0,.33)
        sustain(out,'cello',midi(a,-1),t,.54,.21,.45,-137)
        hit('skin',.78,.25,0,.3);hit('skin',.79,.21,.114,.26)
        break
      case 'hurt':
        foley('drum',t,.48,-.34,.87)
        hit('boom',.76,.37,0,-.28)
        hit('skin',.8,.29,.006,-.4)
        glide(159,32,.54,.40,0,-.35)
        hiss(.37,.41,3500,216,0,.006,-.37)
        sustain(out,'cello',midi(a,1),t+.018,.36,.17,-.43,-348)
        break
      case 'block':
        foley('steel',t,.32,-.37,1.07)
        hit('skin',1.23,.27,0,-.4)
        hit('plate',midi(a,7),.3,0,-.24,1.25)
        hiss(.22,.24,7200,1800,0,.005,-.36)
        arp([11,14,18],'bell',.14,.042,.027)
        break
      case 'surge':
        foley('steel',t,.31,-.35,.67)
        foley('glass',t+.08,.22,-.1,1.23)
        glide(185,470,.24,.13,.04,-.1)
        hiss(.48,.19,430,3500,.02,.11,-.24)
        break
      case 'heal':
        hiss(.96,.079,590,2620,0,.26,-.24)
        arp([7,11,14,16],'harp',.162,.084)
        hit('bell',midi(a,18),.112,.32,.35,1.88)
        break
      case 'counter':
        foley('glass',t+.155,.36,.23,1.08)
        hit('skin',1,.41,0,-.4)
        hit('plate',midi(a,4),.31,.028,-.23)
        arp([4,8,11,14,16,18],'lute',.211,.035)
        hiss(.38,.36,670,5600,0,.11)
        hit('boom',1.12,.48,.194,.4)
        break
      case 'break':
        foley('glass',t,.49,.37,.85)
        hit('plate',midi(a,1),.27,.01,.32)
        glide(623,94,.41,.182)
        for(let i=0;i<5;i++)hiss(.17,.23,6500,2200,i*.047,.003,i*.15)
        arp([19,16,12,9,5],'keys',.158,.056)
        break
      case 'combo':
        arp([7,9,11,14,16,18,21],'harp',.171,.062)
        hit('bell',midi(a,21),.17,.389,.3,1.6)
        break
      case 'swap':
        for(let i=0;i<4;i++)hiss(.124,.092,2610,710,.045*i,.014,.21*i-.3)
        hit('wood',1.56,.104,.185,.28)
        break
      case 'coin':
        arp([11,16,18],'bell',.155,.079)
        break
    }
  }
  function signal(won,t=ctx.currentTime){
    duck(t,.34,.58)
    foley(won?'glass':'drum',t,won?.34:.39,0,won?1.13:.71)
  }
  function tone(n,delay=0,length=.71,vol=.155){
    strike(touch,'harp',n,ctx.currentTime+delay,vol,0,length)
  }
  function mute(off,t=ctx.currentTime){
    master.gain.cancelScheduledValues(t)
    master.gain.setTargetAtTime(off?0:.89,t,.022)
  }
  return {scene,now:recordings.now,foot,fx,chord,play,signal,tone,mute,ready,impact,listen,bar}
}

function arrangeSagaCards(cards,p){
  const list=cards.slice()
  if(!p?.cadence||p.next)return list
  const take=degree=>{
    const j=list.findIndex(c=>(c.r-1)%7===degree)
    return j<0?[]:list.splice(j,1)
  }
  const dominant=take(4)
  const resolution=p.cadence==='完全終止'?take(0):p.cadence==='阻礙進行'?take(5):[]
  return [...list,...dominant,...resolution]
}
const Music = (()=>{
  let ctx=null, orchestra=null, timer=0, suspendTimer=0, on=false, failed=false
  let wanted={phase:'choose',act:0,face:0},recital=null
  function stop(){
    if(!recital)return
    orchestra.listen(false)
    recital=null
  }
  function listen(rows,hero,i,notify,onBeat){
    if(!on||!orchestra||!rows.length)return false
    stop()
    orchestra.listen(true)
    recital={rows,hero,notify,onBeat,beat:-1,start:ctx.currentTime+.07,from:i,index:i,shown:-1,seconds:240/Folio.bpm[hero]}
    sync()
    return true
  }
  function sync(){
    if(!ctx||!orchestra||!on||document.hidden)return
    if(!recital)return
    const r=recital,elapsed=ctx.currentTime-r.start
    const position=r.from+Math.max(0,Math.floor(elapsed/r.seconds))
    if(position>=r.rows.length){
      stop()
      r.notify(-1)
      return
    }
    if(position!==r.shown){r.shown=position;r.notify(position)}
    if(!recital)return
    const beat=Math.floor(4*elapsed/r.seconds)
    if(beat>=0&&beat!==r.beat){r.beat=beat;r.onBeat?.(beat%4)}
    while(r.index<r.rows.length&&(r.index-r.from)*r.seconds<elapsed+.245){
      const t=r.start+(r.index-r.from)*r.seconds
      if(t>=ctx.currentTime-.1)orchestra.bar(r.rows[r.index],r.hero,Math.max(ctx.currentTime,t))
      r.index++
    }
  }
  function refresh(){
    clearTimeout(suspendTimer)
    clearInterval(timer)
    if(!orchestra)return
    if(!on||document.hidden){
      orchestra.mute(true)
      suspendTimer=setTimeout(()=>{
        if(!on||document.hidden)ctx.suspend().catch(()=>{})
      },145)
      return
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    orchestra.mute(false)
    if(!recital)orchestra.scene(wanted)
    sync()
    timer=setInterval(sync,51)
  }
  function enable(active,act=0,face=0){
    const first=!!active&&!ctx
    const changed=!!active!==on
    on=!!active
    wanted={...wanted,act,face}
    if(first&&!failed){
      try{
        const C=window.AudioContext||window.webkitAudioContext
        if(!C)return
        ctx=new C()
        orchestra=createSagaScore(ctx,detail=>document.dispatchEvent(new CustomEvent('saga-score',{detail})))
      }catch(err){
        failed=true
        ctx?.close().catch(()=>{})
        ctx=null
        console.warn('音訊引擎未啟用',err)
        return
      }
    }
    if(first||changed||on&&ctx?.state==='suspended')refresh()
    else if(on&&orchestra&&!recital)orchestra.scene(wanted)
  }
  function scene(params){
    wanted={...wanted,...params}
    if(on&&orchestra&&!document.hidden&&!recital)orchestra.scene(wanted)
  }
  function perform(key,...args){
    if(on&&orchestra&&!document.hidden)return orchestra[key](...args)
  }
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('online',()=>{
    if(on&&orchestra&&!recital&&!document.hidden)orchestra.scene(wanted)
  })
  return {
    enable,scene,listen,stop,now:()=>orchestra?.now()||'',impact:p=>perform('impact',p),arrange:arrangeSagaCards,
    chord:(r,d=0,loud=false)=>perform('chord',r,(ctx?.currentTime||0)+d,loud),
    tone:(...args)=>perform('tone',...args),
    play:(cards,p)=>perform('play',cards,p),
    signal:win=>perform('signal',win),
    foot:(surface,step)=>perform('foot',surface,step),
    fx:kind=>perform('fx',kind)
  }
})()
