'use strict';
// Original local music/effects and device-selected character voices; separate controls.
(() => {
 const key='ashenhold-audio-v1', defaults={muted:false,music:true,effects:true,voices:true,musicVolume:55,effectsVolume:75,voicesVolume:85};
 let cast={};const castKey='bridge-four-voice-cast-v1';try{cast=JSON.parse(localStorage.getItem(castKey))||{}}catch{}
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
 function setPref(k,v){if(!(k in defaults))return;if(k==='voicesVolume'||k==='voices'||k==='muted')cancelVoice();prefs[k]=typeof defaults[k]==='boolean'?!!v:Math.max(0,Math.min(100,+v||0));try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}apply();sync()}
 const aliases={trade:'loot',discover:'magic',recruit:'heal',rest:'heal',encounter:'boss',escape:'dodge',fail:'hit',skill:'magic',sample:'loot'};
 function effect(name){if(!ready()||prefs.muted||!prefs.effects||!prefs.effectsVolume)return;let file='fx-'+(aliases[name]||name)+'.wav';buffer(file).then(b=>{if(!ready()||prefs.muted||!prefs.effects||!prefs.effectsVolume)return;let n=player(b,'effects');fxSources.add(n);n.onended=()=>fxSources.delete(n)}).catch(()=>{if(ready()&&!prefs.muted&&prefs.effects)media(file,'effects')})}
 // Choose distinct, natural English voices from the browser/device. Prefer premium/enhanced voices.
 const voiceProfiles={
  Narrator:{names:['Daniel','Arthur','Oliver','Evan','Andrew','Guy'],rate:.91,pitch:.94,sample:'Beyond the warcamp, the shattered plateau stretches toward the horizon.'},
  Kaladin:{names:['Oliver','Alex','Aaron','Tom','Daniel','Andrew'],rate:.96,pitch:.96,sample:'Hold the line. We have to get everyone home.'},
  Syl:{names:['Ava','Samantha','Serena','Kate','Karen','Jenny','Aria'],rate:1.03,pitch:1.04,sample:'Kaladin, look! There is something hidden in the stone.'},
  Gaz:{names:['Arthur','Daniel','Fred','Brian','Lee'],rate:.94,pitch:.90,sample:'Keep your spear ready, bridgeman. The road is not safe.'},
  Teft:{names:['Daniel','Arthur','Rishi','Fred','Brian'],rate:.89,pitch:.91,sample:'Steady your feet. Let the weapon do the work.'},
  Rock:{names:['Lee','Gordon','Fred','Alex','Brian'],rate:.96,pitch:.91,sample:'A good meal and a strong shield will see us through.'},
  Lopen:{names:['Aaron','Tom','Jamie','Oliver','Evan'],rate:1.04,pitch:1.01,sample:'Come on, gancho. I know a quicker way.'},
  Moash:{names:['Aaron','Oliver','Alex','Tom','Guy'],rate:.96,pitch:.95,sample:'We stand together, or we do not stand at all.'},
  'Other characters':{names:['Karen','Moira','Tessa','Daniel','Samantha','Alex'],rate:.98,pitch:1,sample:'Welcome, traveller. What brings you here?'}
 };
 function profileRole(role){let name=String(role||'Narrator').toLowerCase();return Object.keys(voiceProfiles).find(r=>name===r.toLowerCase()||name.startsWith(r.toLowerCase()+' '))||'Other characters'}
 function getVoices(){try{return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>quality(b)-quality(a)||a.name.localeCompare(b.name))}catch{return []}}
 function quality(v){let label=v.name+' '+v.voiceURI;return /premium|natural|neural/i.test(label)?30:/enhanced|high quality/i.test(label)?25:/compact|espeak|whisper/i.test(label)?-10:0}
 function pickVoice(role){
  const k=profileRole(role),list=getVoices(),p=voiceProfiles[k];
  const chosen=list.find(v=>v.voiceURI===cast[k]);if(chosen)return chosen;
  const score=v=>{const match=p.names.findIndex(n=>new RegExp('(?:^|[^a-z])'+n+'(?:$|[^a-z])','i').test(v.name));return quality(v)+(match>=0?50-match*3:0)+(v.localService?2:0)};
  return list.slice().sort((a,b)=>score(b)-score(a))[0]||null;
 }
 function setVoiceChoice(role,uri){const k=profileRole(role);if(uri&&getVoices().some(v=>v.voiceURI===uri))cast[k]=uri;else delete cast[k];try{localStorage.setItem(castKey,JSON.stringify(cast))}catch{}cancelVoice()}
 function voiceOptions(){return Object.keys(voiceProfiles).map(role=>({role,selected:cast[role]||'',automatic:pickVoice(role)?.name||'Device default'}))}
 function voiceKey(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return (h>>>0).toString(16)}
 function allowed(token){return token===voiceToken&&!prefs.muted&&prefs.voices&&prefs.voicesVolume&&!hidden}
 function speakDevice(text,role,element,token){
  if(!allowed(token))return false;const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance|| (typeof SpeechSynthesisUtterance!=='undefined'?SpeechSynthesisUtterance:null);
  if(!synth||!Utterance)return false;
  try{const u=new Utterance(text),k=profileRole(role),p=voiceProfiles[k],v=pickVoice(k);
   if(v){u.voice=v;u.lang=v.lang}else u.lang='en-AU';
   u.rate=p.rate;u.pitch=p.pitch;u.volume=prefs.voicesVolume/100;
   u.onstart=()=>{if(allowed(token))element?.classList.add('speaking')};
   u.onend=u.onerror=()=>{if(token===voiceToken)element?.classList.remove('speaking')};
   synth.speak(u);return true;
  }catch{return false}
 }
 function speak(text,role='Narrator',element=null){
  cancelVoice();if(!text||!allowed(voiceToken))return false;
  const token=voiceToken,spoken=text.trim().replace(/^“|”$/g,'');
  // Optional high-quality, original recording pack can be added in a future update; never fall back to the old robotic files.
  const file=window.BridgeVoicePack?.[voiceKey(spoken)];
  if(file){unlock().then(async()=>{try{if(!ready()||!allowed(token))return;let b=await buffer(file);if(!allowed(token))return;voice=player(b,'voices');element?.classList.add('speaking');voice.onended=()=>{if(token===voiceToken){voice=null;element?.classList.remove('speaking')}}}catch{if(allowed(token))speakDevice(spoken,role,element,token)}});return true}
  return speakDevice(spoken,role,element,token);
 }
 const oldCancel=cancelVoice;cancelVoice=function(){oldCancel();try{window.speechSynthesis?.cancel()}catch{}};
 function previewVoice(role,element){return speak(voiceProfiles[profileRole(role)].sample,role,element)}
 try{window.speechSynthesis?.getVoices();window.speechSynthesis?.addEventListener('voiceschanged',()=>window.dispatchEvent(new Event('bridge-voices-changed')))}catch{}
 function visibility(){hidden=document.hidden;apply();sync()}
 for(let name of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(name,()=>{if(!ready())unlock()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',()=>{hidden=true;apply();stopMusic()});window.addEventListener('pageshow',visibility);
 window.AshenAudio={unlock,setScene,setPref,effect,tone:()=>effect('click'),speak,cancelVoice,getVoices,voiceOptions,setVoiceChoice,previewVoice,get prefs(){return {...prefs}},get track(){return names[scene]},get available(){return available},get active(){return ready()},get scene(){return scene}};
})();
