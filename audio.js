'use strict';
/* All melodies and effects are original, synthesized in the browser. */
(() => {
 const KEY='ashenhold-audio-v1', defaults={muted:false,music:true,effects:true,musicVolume:55,effectsVolume:75};
 const bounded=n=>Math.max(0,Math.min(100,Number.isFinite(+n)?+n:0));
 let prefs={...defaults};try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved){for(const k of ['muted','music','effects'])if(typeof saved[k]==='boolean')prefs[k]=saved[k];for(const k of ['musicVolume','effectsVolume'])if(Number.isFinite(saved[k]))prefs[k]=bounded(saved[k]);}}catch{}
 // Eight eighth-notes per measure. "-" is a rest; "~" sustains the preceding note.
 const tracks={
  town:{name:'Warcamp at Dawn',bpm:108,lead:'square',swing:.025,drums:.36,bars:[
   ['G2','B3 D4 G4','B4 D5 G5 ~ F#5 E5 D5 ~'],['D2','A3 D4 F#4','A4 ~ D5 E5 F#5 ~ E5 D5'],
   ['E2','G3 B3 E4','B4 E5 G5 ~ A5 G5 E5 ~'],['C2','G3 C4 E4','E5 D5 C5 ~ G4 B4 C5 ~'],
   ['G2','B3 D4 G4','D5 G5 B5 ~ A5 G5 F#5 E5'],['A2','A3 C4 E4','E5 ~ C5 B4 A4 ~ C5 E5'],
   ['D2','A3 D4 F#4','F#5 A5 F#5 E5 D5 ~ C5 A4'],['G2','G3 B3 D4','B4 D5 G5 ~ D5 B4 G4 ~']]},
  haven:{name:'Storm Shelter’s Rest',bpm:82,lead:'triangle',swing:.02,drums:.08,bars:[
   ['F2','A3 C4 F4','A4 ~ C5 ~ F5 E5 C5 ~'],['C2','G3 C4 E4','G4 ~ C5 ~ E5 D5 C5 ~'],
   ['D2','A3 D4 F4','A4 ~ D5 ~ F5 A5 F5 ~'],['Bb2','F3 Bb3 D4','D5 ~ C5 ~ Bb4 A4 F4 ~'],
   ['F2','A3 C4 F4','F4 A4 C5 ~ F5 ~ E5 C5'],['G2','G3 Bb3 D4','G4 ~ Bb4 ~ D5 C5 Bb4 ~'],
   ['C2','G3 C4 E4','E5 ~ D5 C5 G4 ~ C5 E5'],['F2','A3 C4 F4','F5 ~ C5 ~ A4 G4 F4 ~']]},
  road:{name:'Across the Plateaux',bpm:132,lead:'square',swing:0,drums:.72,bars:[
   ['A2','A3 C4 E4','A4 C5 E5 E5 G5 E5 C5 ~'],['F2','A3 C4 F4','A4 C5 F5 ~ E5 D5 C5 A4'],
   ['C2','G3 C4 E4','G4 C5 E5 G5 A5 ~ G5 E5'],['G2','G3 B3 D4','D5 B4 G4 B4 D5 ~ E5 G5'],
   ['A2','A3 C4 E4','A5 G5 E5 C5 E5 ~ A4 C5'],['D2','A3 D4 F4','D5 F5 A5 ~ G5 F5 E5 D5'],
   ['E2','G#3 B3 E4','B4 E5 G#5 B5 A5 G#5 F5 E5'],['A2','A3 C4 E4','C5 E5 A5 ~ E5 C5 A4 ~']]},
  dungeon:{name:'Echoes in the Chasms',bpm:78,lead:'triangle',swing:0,drums:.30,bars:[
   ['D2','D3 F3 A3','D5 ~ - A4 ~ F4 ~ -'],['Bb1','D3 F3 Bb3','Bb4 ~ A4 ~ F4 ~ - -'],
   ['G2','G3 Bb3 D4','G4 ~ D5 ~ Eb5 D5 ~ -'],['A1','A3 C#4 E4','C#5 ~ - E5 D5 C#5 ~ -'],
   ['D2','D3 F3 A3','A4 D5 ~ F5 ~ E5 D5 -'],['Eb2','Eb3 G3 Bb3','Bb4 Eb5 ~ G5 ~ F5 Eb5 -'],
   ['G2','G3 Bb3 D4','D5 ~ Bb4 ~ G4 ~ F4 -'],['A1','A3 C#4 E4','E4 ~ A4 C#5 ~ E5 D5 ~']]},
  battle:{name:'Spears of the Plains',bpm:158,lead:'square',swing:0,drums:1,bars:[
   ['E2','E3 G3 B3','E5 E5 G5 B5 A5 G5 E5 D5'],['C2','G3 C4 E4','C5 E5 G5 C6 B5 G5 E5 G5'],
   ['D2','A3 D4 F#4','D5 F#5 A5 F#5 E5 D5 C5 D5'],['B1','B3 D#4 F#4','B4 D#5 F#5 A5 G5 F#5 D#5 B4'],
   ['E2','E3 G3 B3','E5 G5 B5 E6 D6 B5 A5 G5'],['C2','G3 C4 E4','C6 B5 G5 E5 G5 A5 G5 E5'],
   ['A2','A3 C4 E4','A4 C5 E5 A5 G5 F#5 E5 C5'],['B1','B3 D#4 F#4','B4 D#5 F#5 B5 A5 G5 F#5 D#5']]},
  arena:{name:'Training Yard',bpm:144,lead:'square',swing:0,drums:.8,bars:[
   ['G2','G3 Bb3 D4','G4 Bb4 D5 G5 F5 D5 Bb4 D5'],['Eb2','G3 Bb3 Eb4','Eb5 G5 Bb5 ~ G5 F5 Eb5 D5'],
   ['F2','A3 C4 F4','C5 F5 A5 ~ G5 F5 C5 A4'],['D2','A3 D4 F#4','D5 F#5 A5 D6 C6 A5 F#5 D5'],
   ['G2','G3 Bb3 D4','G5 Bb5 D6 ~ C6 Bb5 G5 D5'],['C2','G3 C4 Eb4','Eb5 G5 C6 Bb5 G5 Eb5 D5 C5'],
   ['Eb2','G3 Bb3 Eb4','Bb4 Eb5 G5 Bb5 G5 F5 Eb5 G5'],['D2','A3 D4 F#4','F#5 A5 D6 ~ A5 F#5 E5 D5']]},
  boss:{name:'Greatshell Encounter',bpm:150,lead:'square',swing:0,drums:1.18,bars:[
   ['D2','D3 F3 A3','D5 D5 Eb5 D5 A4 D5 F5 Eb5'],['Eb2','Eb3 G3 Bb3','Eb5 Eb5 G5 Bb5 A5 G5 Eb5 D5'],
   ['Bb1','F3 Bb3 D4','Bb4 D5 F5 Bb5 A5 F5 D5 F5'],['A1','A3 C#4 E4','A4 C#5 E5 G5 F5 E5 D5 C#5'],
   ['D2','D3 F3 A3','D5 F5 A5 D6 C6 A5 F5 Eb5'],['Eb2','Eb3 G3 Bb3','Eb5 G5 Bb5 Eb6 D6 Bb5 G5 F5'],
   ['G2','G3 Bb3 D4','G4 Bb4 D5 G5 F5 D5 Bb4 G4'],['A1','A3 C#4 E4','A4 C#5 E5 A5 Bb5 A5 E5 C#5']]}
 };
 for(const track of Object.values(tracks))track.bars=track.bars.map(([root,chord,melody])=>({root,chord:chord.split(' '),melody:melody.split(' ')}));
 const NOTES={C:0,D:2,E:4,F:5,G:7,A:9,B:11};const hz=n=>{if(typeof n==='number')return n;const m=/^([A-G])([#b]?)(-?\d+)$/.exec(n);if(!m)return 0;const midi=(+m[3]+1)*12+NOTES[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*2**((midi-69)/12)};
 let ctx=null,master=null,musicGain=null,fxGain=null,noiseBuffer=null,timer=null,scene='town',playingScene=null,step=0,next=0,available=true,unlockPending=null,hidden=false;
 const scheduledMusic=new Set(),scheduledFx=new Set();
 function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}}
 function level(node,value){if(!node||!ctx)return;try{node.gain.cancelScheduledValues(ctx.currentTime);value===0?node.gain.setValueAtTime(0,ctx.currentTime):node.gain.setTargetAtTime(value,ctx.currentTime,.035)}catch{}}
 function gains(){level(master,prefs.muted||hidden?0:1);level(musicGain,prefs.music?prefs.musicVolume/100:0);level(fxGain,prefs.effects?prefs.effectsVolume/100:0)}
 function makeContext(){
  if(ctx)return true;
  try{if(typeof navigator!=='undefined'&&navigator.audioSession)try{navigator.audioSession.type='playback'}catch{}const C=window.AudioContext||window.webkitAudioContext;if(!C){available=false;return false}ctx=new C();master=ctx.createGain();master.gain.value=0;musicGain=ctx.createGain();fxGain=ctx.createGain();
   musicGain.connect(master);fxGain.connect(master);master.connect(ctx.destination);const count=Math.floor(ctx.sampleRate*.5);noiseBuffer=ctx.createBuffer(1,count,ctx.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<count;i++)data[i]=Math.random()*2-1;
   ctx.onstatechange=()=>{if(ctx.state==='running')sync();else pauseMusic();if(typeof Event!=='undefined')window.dispatchEvent?.(new Event('ashen-audio-state'))};gains();return true;
  }catch{available=false;return false}
 }
 const ready=()=>ctx&&ctx.state==='running'&&!hidden;
 function stopNodes(set){for(const node of set)try{node.stop()}catch{}set.clear()}
 function remember(node,gain,set){set.add(node);node.onended=()=>{set.delete(node);try{node.disconnect();gain.disconnect()}catch{}}}
 function voice(note,time,duration,amp,type='square',bus='music',endFreq=null){
  if(!ctx||!Number.isFinite(time)||!Number.isFinite(duration))return;const f=hz(note);if(!f)return;time=Math.max(ctx.currentTime,time);duration=Math.max(.018,duration);
  const oscillator=ctx.createOscillator(),g=ctx.createGain();oscillator.type=type;oscillator.frequency.setValueAtTime(f,time);if(endFreq)oscillator.frequency.exponentialRampToValueAtTime(Math.max(25,hz(endFreq)),time+duration*.85);const a=Math.max(.001,amp),attack=Math.min(.012,duration*.18);
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(a,time+attack);g.gain.setValueAtTime(a*.78,time+duration*.55);g.gain.exponentialRampToValueAtTime(.0001,time+duration);oscillator.connect(g);g.connect(bus==='music'?musicGain:fxGain);remember(oscillator,g,bus==='music'?scheduledMusic:scheduledFx);oscillator.start(time);oscillator.stop(time+duration+.01);
 }
 function noise(time,duration,amp,frequency=1300,bus='fx',kind='highpass'){
  if(!ctx||!noiseBuffer)return;time=Math.max(time,ctx.currentTime);const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noiseBuffer;filter.type=kind;filter.frequency.value=frequency;g.gain.setValueAtTime(Math.max(.001,amp),time);g.gain.exponentialRampToValueAtTime(.0001,time+duration);n.connect(filter);filter.connect(g);g.connect(bus==='music'?musicGain:fxGain);const set=bus==='music'?scheduledMusic:scheduledFx;set.add(n);n.onended=()=>{set.delete(n);try{n.disconnect();filter.disconnect();g.disconnect()}catch{}};n.start(time);n.stop(time+duration);
 }
 function pauseMusic(){if(timer!==null){clearInterval(timer);timer=null}stopNodes(scheduledMusic);playingScene=null;step=0;}
 function scheduleTick(t,i,tr){
  const beat=60/tr.bpm/2,bar=tr.bars[Math.floor(i/8)%tr.bars.length],part=i%8,n=bar.melody[part],shift=part%2?beat*(tr.swing||0):0;
  if(n&&n!=='-'&&n!=='~'){let sustain=1;while(bar.melody[part+sustain]==='~')sustain++;voice(n,t+shift,beat*sustain*.88,.075,tr.lead);}
  // Triangle bass and a quieter square arpeggio form a three-channel handheld-style mix.
  if(part%2===0){const root=hz(bar.root),bass=part===4?root*1.5:part===6?root*2:root;voice(bass,t,beat*(part===0?1.65:1.25),.11,'triangle');}
  const arp=bar.chord[(part+(part>4?1:0))%bar.chord.length];if(part%2===0||tr.drums>.6)voice(arp,t+shift,beat*.58,.035,'square');
  if(part===0||part===4){voice(103,t,.105,.05*tr.drums,'sine','music',46);}
  if(part===2||part===6)noise(t,.06,.031*tr.drums,950,'music','lowpass');
  if(part%2===1)noise(t+shift,.024,.018*tr.drums,5500,'music');
 }
 function tick(){if(!ready()||!prefs.music||prefs.muted||!tracks[scene]||prefs.musicVolume===0){pauseMusic();return}const tr=tracks[scene],beat=60/tr.bpm/2;if(next<ctx.currentTime-.25)next=ctx.currentTime+.06;while(next<ctx.currentTime+.16){scheduleTick(next,step,tr);step=(step+1)%(tr.bars.length*8);next+=beat;}}
 function sync(){
  if(!ctx)return;gains();
  if(!ready()||prefs.muted||!prefs.music||!prefs.musicVolume||!tracks[scene]){pauseMusic();return}
  if(playingScene===scene&&timer!==null)return;pauseMusic();playingScene=scene;next=ctx.currentTime+.07;step=0;tick();if(playingScene===scene)timer=setInterval(tick,48);
 }
 function unlock(){
  if(prefs.muted||(!prefs.music&&!prefs.effects))return Promise.resolve(false);
  if(!makeContext())return Promise.resolve(false);
  if(ctx.state==='running'){sync();return Promise.resolve(true)}
  // Resume is invoked synchronously within the first real user interaction (including iOS touch).
  if(!unlockPending){try{const wake=ctx.createOscillator(),gain=ctx.createGain();gain.gain.value=.0001;wake.connect(gain);gain.connect(master);wake.start();wake.stop(ctx.currentTime+.05);unlockPending=Promise.resolve(ctx.resume()).then(()=>{unlockPending=null;sync();return ctx.state==='running'}).catch(()=>{unlockPending=null;return false})}catch{return Promise.resolve(false)}}return unlockPending;
 }
 function setScene(id){if(scene!==id){scene=id;sync()}}
 function setPref(k,v){
  if(!(k in defaults))return;const old=prefs[k];prefs[k]=typeof defaults[k]==='boolean'?!!v:bounded(v);save();gains();
  if(prefs.muted){pauseMusic();stopNodes(scheduledFx)}else if(!prefs.effects||!prefs.effectsVolume)stopNodes(scheduledFx);
  if(old!==prefs[k])sync();
 }
 function tone(f,d=.08,type='square'){if(!ready()||prefs.muted||!prefs.effects||!prefs.effectsVolume)return;voice(f,ctx.currentTime+.012,d,.09,type,'fx');}
 function effect(name){
  if(!ready()||prefs.muted||!prefs.effects||!prefs.effectsVolume)return;
  const t=ctx.currentTime+.008,v=(n,at,d,a=.10,type='square',end=null)=>voice(n,t+at,d,a,type,'fx',end),n=(at,d,a,f,kind)=>noise(t+at,d,a,f,'fx',kind);
  const seq=(notes,spacing=.085,a=.095,type='square',length=.13)=>notes.forEach((note,i)=>v(note,i*spacing,length,a,type));
  switch(name){
   case 'step':n(0,.035,.075,470,'lowpass');v(105,0,.029,.035,'triangle',67);break;
   case 'click':v(520,0,.032,.065,'square',650);break;
   case 'door':v(170,0,.095,.09,'triangle',77);n(.03,.12,.075,700,'lowpass');break;
   case 'loot':seq(['C5','E5','G5','C6'],.078,.085,'square',.11);v('C4',0,.19,.06,'triangle');break;
   case 'trade':seq(['E5','G5','E6'],.055,.078,'square',.075);break;
   case 'discover':seq(['D5','F5','A5','D6'],.075,.085,'square',.14);break;
   case 'recruit':seq(['G4','B4','D5','G5'],.085,.085,'square',.18);break;
   case 'rest':case 'heal':seq(['C5','E5','G5','B5','C6'],.066,.085,'triangle',.18);v('C4',0,.26,.07,'triangle');break;
   case 'guard':v(260,0,.10,.1,'square',171);n(.02,.06,.065,1600);break;
   case 'attack':n(0,.12,.075,2400);v(390,0,.095,.08,'triangle',130);break;
   case 'power':v(155,0,.22,.15,'square',720);v(260,.085,.14,.08,'triangle',1100);n(.12,.14,.07,1800);break;
   case 'magic':v(280,0,.24,.10,'triangle',1600);v('A5',.10,.19,.095,'square');v('E6',.16,.18,.07,'triangle');break;
   case 'hit':n(0,.12,.16,850,'lowpass');v(165,0,.14,.15,'square',47);break;
   case 'block':v('A4',0,.13,.115,'square');v('E5',.019,.095,.075,'triangle');n(0,.06,.11,2400);break;
   case 'dodge':v(950,0,.12,.095,'triangle',235);n(.02,.075,.055,2300);break;
   case 'encounter':seq(['E4','G4','B4','E5'],.055,.12,'square',.13);v('E2',0,.25,.14,'triangle');break;
   case 'victory':seq(['G4','B4','D5','G5','B5','A5','G5'],.105,.13,'square',.18);v('G3',0,.4,.105,'triangle');v('D4',.42,.35,.09,'triangle');v('G4',.64,.3,.09,'triangle');break;
   case 'defeat':seq(['E5','C5','A4','E4'],.15,.11,'triangle',.22);v('A2',0,.6,.11,'triangle');break;
   case 'escape':seq(['G5','E5','C5'],.05,.07,'triangle',.08);break;
   case 'fail':v(180,0,.13,.10,'square',87);break;
   case 'skill':seq(['D5','F#5','A5'],.075,.10,'square',.12);break;
   case 'boss':v(95,0,.27,.16,'square',45);v(130,.1,.18,.13,'triangle',60);n(.04,.2,.125,680,'lowpass');break;
   case 'sample':seq(['C5','E5','G5'],.07,.10,'square',.11);break;
   default:tone(360);
  }
 }
 function visibility(){hidden=!!document.hidden;if(hidden){pauseMusic();stopNodes(scheduledFx)}else sync();gains()}
 // Pointerup and touchend cover the iPhone audio unlock; keydown covers a keyboard first action.
 for(const name of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(name,()=>{if(!ready()){if(ctx&&ctx.state!=='running')unlockPending=null;unlock()}}, {capture:true,passive:true});
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',()=>{hidden=true;pauseMusic();stopNodes(scheduledFx);gains()});
 window.addEventListener('pageshow',()=>visibility());
 window.AshenAudio={unlock,setScene,setPref,effect,tone,get prefs(){return {...prefs}},get track(){return tracks[scene]?.name||'Encounter complete'},get available(){return available},get active(){return ready()},get scene(){return scene}};
})();
