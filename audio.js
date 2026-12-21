'use strict';
// Local, original orchestral-style recordings and synthetic dialogue; separate buses.
(() => {
 const key='ashenhold-audio-v1', defaults={muted:false,music:true,effects:true,voices:true,musicVolume:55,effectsVolume:75,voicesVolume:85};
 let prefs={...defaults};try{const saved=JSON.parse(localStorage.getItem(key));for(let k in defaults)if(typeof saved?.[k]===typeof defaults[k])prefs[k]=typeof defaults[k]==='number'?Math.max(0,Math.min(100,saved[k])):saved[k]}catch{}
 const names={town:'Warcamp at Dawn',haven:'Shelter from the Storm',road:'Across the Plateaux',dungeon:'Echoes Below',battle:'Spears of the Plains',arena:'Trial of the Spear',boss:'Guardian of the Chasm',result:'After the Storm'};
 let ctx,master,buses={},scene='town',current=null,voice=null,voiceToken=0,musicToken=0,hidden=false,available=true,cache=new Map(),fxSources=new Set(),mediaSet=new Set(),fallbackMusic=null,voiceMedia=null;
 function ready(){return ctx?.state==='running'&&!hidden}
 function stop(n){try{n?.stop()}catch{}}
 function cancelVoice(){voiceToken++;stop(voice);voice=null;if(voiceMedia){voiceMedia.pause();voiceMedia=null}document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'))}
 function apply(){if(ctx&&master){master.gain.setValueAtTime(prefs.muted||hidden?0:1,ctx.currentTime);for(let k in buses)buses[k].gain.setValueAtTime(prefs[k]?prefs[k+'Volume']/100:0,ctx.currentTime)}for(let m of mediaSet){m.muted=prefs.muted||hidden||!prefs[m.bus];m.volume=prefs[m.bus+'Volume']/100}if(prefs.muted||hidden||!prefs.voices||!prefs.voicesVolume)cancelVoice();if(prefs.muted||hidden||!prefs.effects||!prefs.effectsVolume){for(let n of fxSources)stop(n);fxSources.clear();for(let m of mediaSet)if(m.bus==='effects'){m.pause();mediaSet.delete(m)}}}
 function create(){if(ctx)return true;try{if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch{}ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);for(let k of ['music','effects','voices']){buses[k]=ctx.createGain();buses[k].connect(master)}ctx.onstatechange=()=>{if(ready())sync();window.dispatchEvent(new Event('ashen-audio-state'))};apply();return true}catch{available=false;return false}}
 function unlock(){if(prefs.muted||!create())return Promise.resolve(false);let p=ctx.state==='running'?Promise.resolve():ctx.resume();return p.then(()=>{sync();return ready()}).catch(()=>false)}
 function path(file){return 'assets/audio/'+file}
 async function buffer(file){if(!cache.has(file))cache.set(file,fetch(path(file)).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).catch(e=>{cache.delete(file);throw e}));return cache.get(file)}
 function player(buf,bus,loop=false){let n=ctx.createBufferSource();n.buffer=buf;n.loop=loop;n.connect(buses[bus]);n.start();return n}
 function media(file,bus,loop=false){let m=new Audio(path(file));m.bus=bus;m.loop=loop;m.preload='auto';mediaSet.add(m);m.volume=prefs[bus+'Volume']/100;m.muted=prefs.muted||hidden||!prefs[bus];m.addEventListener('ended',()=>mediaSet.delete(m));m.play().catch(()=>{mediaSet.delete(m)});return m}
 function stopMusic(){musicToken++;stop(current);current=null;if(fallbackMusic){fallbackMusic.pause();mediaSet.delete(fallbackMusic);fallbackMusic=null}}
 let playing=null;
 async function sync(){apply();if(!ready()||prefs.muted||!prefs.music||!prefs.musicVolume){stopMusic();playing=null;return}if(playing===scene&&(current||fallbackMusic||pending===scene))return;stopMusic();let id=scene,token=musicToken;playing=id;pending=id;try{let b=await buffer(id+'.mp3');if(token===musicToken&&ready()&&!prefs.muted&&prefs.music)current=player(b,'music',true)}catch{if(token===musicToken&&ready()&&!prefs.muted&&prefs.music)fallbackMusic=media(id+'.mp3','music',true)}finally{if(token===musicToken)pending=null}}
 let pending=null;
 function setScene(id){if(names[id]&&scene!==id){scene=id;sync()}}
 function setPref(k,v){if(!(k in defaults))return;prefs[k]=typeof defaults[k]==='boolean'?!!v:Math.max(0,Math.min(100,+v||0));try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}apply();sync()}
 const aliases={trade:'loot',discover:'magic',recruit:'heal',rest:'heal',encounter:'boss',escape:'dodge',fail:'hit',skill:'magic',sample:'loot'};
 function effect(name){if(!ready()||prefs.muted||!prefs.effects||!prefs.effectsVolume)return;let file='fx-'+(aliases[name]||name)+'.wav';buffer(file).then(b=>{if(!ready()||prefs.muted||!prefs.effects||!prefs.effectsVolume)return;let n=player(b,'effects');fxSources.add(n);n.onended=()=>fxSources.delete(n)}).catch(()=>{if(ready()&&!prefs.muted&&prefs.effects)media(file,'effects')})}
 function voiceKey(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return (h>>>0).toString(16)}
 async function speak(text,role='narrator',element=null){cancelVoice();if(!prefs.voices||prefs.muted||!prefs.voicesVolume||hidden||!text)return;let token=voiceToken;await unlock();if(!ready()||token!==voiceToken)return;let file='voice-'+voiceKey(text.trim().replace(/^“|”$/g,''))+'.mp3';try{let b=await buffer(file);if(token!==voiceToken||prefs.muted||!prefs.voices||hidden)return;voice=player(b,'voices');element?.classList.add('speaking');voice.onended=()=>{if(token===voiceToken){voice=null;element?.classList.remove('speaking')}}}catch{if(token!==voiceToken||prefs.muted||!prefs.voices||hidden)return; // device voice for unrecorded dialogue
   if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.rate=role==='Syl'?1.04:.92;u.pitch=role==='Syl'?1.25:role==='Gaz'?.78:.95;u.volume=prefs.voicesVolume/100;u.lang='en-AU';element?.classList.add('speaking');u.onend=u.onerror=()=>element?.classList.remove('speaking');speechSynthesis.speak(u)}
 }}
 const oldCancel=cancelVoice;cancelVoice=function(){oldCancel();try{window.speechSynthesis?.cancel()}catch{}};
 function visibility(){hidden=document.hidden;apply();sync()}
 for(let name of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(name,()=>{if(!ready())unlock()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',()=>{hidden=true;apply();stopMusic()});window.addEventListener('pageshow',visibility);
 window.AshenAudio={unlock,setScene,setPref,effect,tone:()=>effect('click'),speak,cancelVoice,get prefs(){return {...prefs}},get track(){return names[scene]},get available(){return available},get active(){return ready()},get scene(){return scene}};
})();
