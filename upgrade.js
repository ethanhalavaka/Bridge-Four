'use strict';
/* V10.5: tag teams, staged bosses, Radiant surge and individual combat rhythms. */
(() => {
const $id=id=>document.getElementById(id), active=()=>battle?.realtime&&!battle.done&&!battle.formationCombat, paused=()=>!$('#modal').hidden||document.hidden;
const weaponData={
 spear:{label:'Spear',range:76,wind:.17,rec:.37,cost:13,move:12,hit:1,arc:.65},
 dagger:{label:'Dagger',range:39,wind:.08,rec:.20,cost:8,move:18,hit:.83,arc:.7},
 sword:{label:'Sword',range:56,wind:.17,rec:.32,cost:12,move:10,hit:1,arc:1.4},
 greatsword:{label:'Greatsword',range:83,wind:.38,rec:.66,cost:25,move:5,hit:1.32,arc:2.1,crush:1.5},
 rapier:{label:'Rapier',range:66,wind:.11,rec:.27,cost:10,move:18,hit:.95,arc:.45},
 axe:{label:'Axe',range:54,wind:.29,rec:.5,cost:21,move:8,hit:1.23,arc:1.8,crush:1.8},
 bow:{label:'Bow',range:240,wind:.28,rec:.50,cost:17,move:0,hit:.90,arc:.3,projectile:true},
 flail:{label:'Flail',range:70,wind:.28,rec:.45,cost:19,move:5,hit:1.08,arc:2.4,crush:1.7},
 staff:{label:'Staff',range:71,wind:.24,rec:.39,cost:14,move:7,hit:.92,arc:1.6}
};
Object.assign(ITEMS,{
 rapier:{name:'Dueling rapier',type:'weapon',shape:'rapier',grade:'uncommon',price:55,atk:7,dex:4,description:'Fast, precise thrusts and short recovery.'},
 axe:{name:'War axe',type:'weapon',shape:'axe',grade:'uncommon',price:52,atk:10,str:2,description:'Slow, powerful armour-breaking swings.'},
 bow:{name:'Scout bow',type:'weapon',shape:'bow',grade:'uncommon',price:58,atk:8,dex:2,description:'Ranged arrows; no damage at point-blank range bonus.'},
 greatsword:{name:'Two-handed greatsword',type:'weapon',shape:'greatsword',grade:'rare',price:90,atk:14,str:2,description:'Wide, heavy strikes with extended recovery.'},
 shardblade:{name:'Recovered Shardblade',type:'weapon',shape:'greatsword',grade:'legendary',price:300,atk:18,str:2,shard:true,description:'Unlocks Shard strike; bypasses ordinary armour.'}
});ITEMS.sylspear.shard=true;ITEMS.ember.shape='greatsword';
Object.assign(ITEMS,{
 stormglass:{name:'Stormglass Pike',type:'weapon',shape:'spear',grade:'epic',price:180,atk:16,dex:3,description:'A named spear with enhanced aerial follow-ups.'},
 wardbreaker:{name:'Wardbreaker',type:'weapon',shape:'greatsword',grade:'epic',price:180,atk:17,str:3,description:'Charged attacks break additional armour.'},
 ashfang:{name:'Ashfang',type:'weapon',shape:'dagger',grade:'rare',price:105,atk:12,dex:4,description:'Low sweeps strike with extra force.'},
 iron_scrap:{name:'Iron scrap',type:'material',grade:'common',price:6,description:'Salvaged iron for forging and repairs.'},
 fang:{name:'Predator fang',type:'material',grade:'common',price:8,description:'A sharp fang suitable for lightweight blades.'},
 shell:{name:'Basalt shell',type:'material',grade:'uncommon',price:12,description:'Hard shell used to reinforce weapon edges.'},
 wing:{name:'Drake membrane',type:'material',grade:'uncommon',price:14,description:'Flexible membrane for bows and grips.'},
 storm_dust:{name:'Storm dust',type:'material',grade:'rare',price:21,description:'A residue from a storm wisp.'},
 gem:{name:'Rough stormgem',type:'material',grade:'rare',price:24,description:'A raw gemstone from a shell or greatshell.'}
});
const CREW_LOADOUT={
 teft:{weapon:'warspear',tint:'hue-rotate(36deg)',assist:'Spear cover',kind:'strike'},
 rock:{weapon:'staff',tint:'hue-rotate(115deg) saturate(.75)',assist:'Shielding stand',kind:'shield'},
 lopen:{weapon:'dagger',tint:'hue-rotate(195deg)',assist:'Quick flank',kind:'strike'},
 moash:{weapon:'axe',tint:'hue-rotate(150deg)',assist:'Armour breaker',kind:'break'},
 skar:{weapon:'bow',tint:'hue-rotate(64deg)',assist:'Covering shot',kind:'ranged'},
 drehy:{weapon:'spear',tint:'hue-rotate(260deg)',assist:'Guarded withdrawal',kind:'shield'},
 dabbid:{weapon:'staff',tint:'hue-rotate(290deg) saturate(.65)',assist:'Field support',kind:'heal'},
 kaladin:{assist:'Spear cover',kind:'strike'}
};
const fighterId=(b=battle)=>b?.lead||'kaladin';
const fighterName=(id=fighterId())=>id==='kaladin'?'Kaladin':PARTY[id]?.name||'Bridgeman';
const combatWeaponId=(b=battle)=>fighterId(b)==='kaladin'?s.equip.weapon:CREW_LOADOUT[fighterId(b)]?.weapon||'spear';
function wp(special=null){const w=weaponData[ITEMS[combatWeaponId()]?.shape]||weaponData.sword;
 if(special?.id==='gust'||special?.id==='flare')return {...w,label:special.id==='gust'?'Wind gust':'Shard flare',range:special.id==='gust'?255:280,wind:.30,rec:.62,cost:21,move:0,projectile:true,arc:.3,hit:1};
 return w
}
function fighterStats(b=battle,id=fighterId(b)){
 if(id==='kaladin')return stats();
 const p=PARTY[id],l=s.level,trust=s.chapter2.trust[id]||0,w=ITEMS[CREW_LOADOUT[id]?.weapon]||ITEMS.spear;
 const a={hp:58+8*(l-1)+(p.hp||0)+trust*3,mp:0,atk:8+2*(l-1)+(w.atk||0)+(p.atk||0),def:2+Math.floor(l/3)+(p.def||0),str:10+l+(p.str||0),dex:10+l+(p.dex||0)+(w.dex||0)};
 a.speed=(a.str+a.dex)/2;return a
}
const fighterHP=(b=battle,id=fighterId(b))=>id==='kaladin'?s.hp:(b?.fighters?.[id]?.hp||0);
function setFighterHP(b,value,id=fighterId(b)){value=clamp(Math.round(value),0,fighterStats(b,id).hp);if(id==='kaladin')s.hp=value;else if(b.fighters[id])b.fighters[id].hp=value}
const radiant=b=>fighterId(b)==='kaladin'&&b?.radiantUntil>b.t;
function tagReserves(b){return Object.keys(b.fighters||{}).filter(id=>id!==fighterId(b)&&fighterHP(b,id)>0)}
function refreshSupport(b){
 if(!b.fighters)return;let prior=b.members||[];
 b.members=Object.keys(b.fighters).filter(id=>id!=='kaladin'&&id!==fighterId(b)&&fighterHP(b,id)>0).map((id,i)=>prior.find(m=>m.id===id)||{id,x:Math.max(42,b.h.x-42-i*12),y:clamp(b.h.y+35+i*14,90,260),at:b.t+2.2});
}
function initTag(b){
 let ids=b.guild||b.practice||b.entity?.recruitTrial?[]:effectiveParty();
 if(b.dummy==='tag'||b.dummy==='boss'){if(!ids.length)ids=['teft','rock'];b.trainingCrew=true}
 if(b.dummy==='target')ids=[];
 b.lead='kaladin';b.fighters={kaladin:{stamina:100}};b.assistPool=ids.slice();b.members=[];b.tagNext=0;b.assistNext=0;b.tags=0;b.remnants=[];b.guardAssistUntil=0;
}
function assistMenu(){
 let b=battle;if(!active()||!b.assistPool?.length)return;
 openModal('<div class="eyebrow">BRIDGE FOUR · FIELD ASSISTS</div><h2>Call a companion</h2><p>Kaladin remains in control. Each companion enters briefly to perform their own move, then leaves. A six-second cooldown prevents repeated calls.</p><div class="tag-list">'+b.assistPool.map(id=>'<button class="tag-choice" data-assist="'+id+'" '+(b.t<b.assistNext?'disabled':'')+'><strong>'+fighterName(id)+'</strong><small>'+CREW_LOADOUT[id].assist+'</small></button>').join('')+'</div><button id="assistClose" class="quiet wide">Resume</button>');
 $$('[data-assist]').forEach(el=>el.onclick=()=>{let id=el.dataset.assist;closeModal();callAssist(b,id)});$('#assistClose').onclick=closeModal
}
function callAssist(b,id){
 if(!b.assistPool.includes(id)||b.t<b.assistNext)return;
 b.assistNext=b.t+Math.max(3.5,6-(s.attributes?.charisma||0)*.25);b.tags++;tagAssist(b,id);hud(b)
}
function tagAssist(b,outgoing){
 const profile=CREW_LOADOUT[outgoing]||CREW_LOADOUT.kaladin,tint=profile.tint||'none',position={...b.h};
 b.remnants.push({id:outgoing,kind:profile.kind,label:profile.assist,p:position,start:b.t,until:b.t+.9,tint});
 if(profile.kind==='shield'){b.guardAssistUntil=b.t+2;report(b,profile.assist+' · reduced incoming damage',2)}
 else if(profile.kind==='heal'){setFighterHP(b,fighterHP(b)+12);report(b,profile.assist+' · +12 HP',2)}
 else if(profile.kind==='break'){b.armor=Math.max(0,b.armor-2);damageEnemy(b,5);report(b,profile.assist+' · armour cracked',2)}
 else if(nearD(b.h,b.e)<(profile.kind==='ranged'?255:100)){let d=damageEnemy(b,Math.max(3,Math.round(fighterStats(b,outgoing).atk*.32)));floatText('-'+d+' ASSIST','enemy','#a7eade');report(b,profile.assist+' · '+d+' damage',2)}
 else{b.guardAssistUntil=b.t+1;report(b,profile.assist+' · cover while swapping',2)}
 fx('guard');
}
function swapFighter(b,id,forced=false){
 if(!b.fighters?.[id]||id===fighterId(b)||fighterHP(b,id)<=0)return false;
 if(!forced&&(b.t<b.tagNext||b.attack&&b.t<b.attack.impact||b.dash)){report(b,'Wait for tag cooldown or attack recovery');return false}
 const outgoing=fighterId(b);b.fighters[outgoing].stamina=b.stamina;
 b.lead=id;b.stamina=b.fighters[id].stamina;b.attack=null;b.queuedAttack=null;b.approach=null;b.walkTarget=null;b.dash=null;b.charging=false;b.parryUntil=0;b.guardUntil=0;b.next=b.t+.20;b.tagNext=b.t+5;b.tags++;clean();refreshSupport(b);
 if(!forced)tagAssist(b,outgoing);else{b.invul=b.t+.6;report(b,fighterName(outgoing)+' exhausted · '+fighterName(id)+' takes over',2)}
 hud(b);return true
}
function tagMenu(){
 let b=battle;if(!active()||!b.fighters||Object.keys(b.fighters).length<2)return;
 openModal('<div class="eyebrow">TAG TEAM · 5 SECOND COOLDOWN</div><h2>Choose your fighter</h2><p>Each fighter keeps their own health and stamina during this encounter. The outgoing fighter leaves a brief assist. Exhausted members cannot return. Reserves recover stamina.</p><div class="tag-list">'+Object.keys(b.fighters).map(id=>{let st=fighterStats(b,id),hp=fighterHP(b,id),lead=id===fighterId(b),wid=id==='kaladin'?s.equip.weapon:CREW_LOADOUT[id].weapon;return '<button class="tag-choice '+(lead?'selected':'')+'" data-tag="'+id+'" '+(lead||hp<=0||b.t<b.tagNext?'disabled':'')+'><strong>'+fighterName(id)+(lead?' · Active':hp<=0?' · Exhausted':'')+'</strong><small>'+ITEMS[wid]?.name+' · '+hp+'/'+st.hp+' HP · '+Math.floor(lead?b.stamina:b.fighters[id].stamina)+' stamina</small><small>Assist: '+CREW_LOADOUT[id].assist+'</small></button>'}).join('')+'</div><p class="audio-note">'+(b.t<b.tagNext?'Tag recovers in '+Math.ceil(b.tagNext-b.t)+' s of combat.':'Choose a ready fighter to swap immediately.')+'</p><button id="tagClose" class="quiet wide">Resume</button>');
 $$('[data-tag]').forEach(el=>el.onclick=()=>{let id=el.dataset.tag;closeModal();swapFighter(b,id)});$('#tagClose').onclick=closeModal
}
for(const i of Object.values(ITEMS))if(i.type==='weapon'){let w=weaponData[i.shape]||weaponData.sword;i.description+=' Reach '+w.range+' · '+(w.wind+w.rec<.48?'Quick':w.wind+w.rec>.8?'Heavy':'Balanced')+'.'}
const baseIcons=drawItemIcons;drawItemIcons=function(){baseIcons();for(const el of $$('[data-item-icon]')){let i=ITEMS[el.dataset.itemIcon],sh=i?.shape;if(!['rapier','axe','bow','greatsword'].includes(sh))continue;let c=el.getContext('2d');c.clearRect(0,0,32,32);c.lineCap='round';c.strokeStyle='#ad8050';c.lineWidth=3;c.beginPath();c.moveTo(5,27);c.lineTo(24,6);c.stroke();c.strokeStyle=i.shard?'#9fe8ff':'#d3dcdf';if(sh==='bow'){c.lineWidth=3;c.beginPath();c.moveTo(4,6);c.quadraticCurveTo(30,5,27,29);c.stroke();c.lineWidth=1;c.strokeStyle='#f0e6d1';c.beginPath();c.moveTo(4,6);c.lineTo(27,29);c.stroke()}else if(sh==='axe'){c.fillStyle='#d3dcdf';c.beginPath();c.moveTo(18,4);c.lineTo(29,8);c.lineTo(28,19);c.lineTo(18,14);c.fill()}else{c.lineWidth=sh==='rapier'?2:6;c.beginPath();c.moveTo(13,20);c.lineTo(27,3);c.stroke();c.lineWidth=3;c.strokeStyle='#cba263';c.beginPath();c.moveTo(8,15);c.lineTo(17,24);c.stroke()}}};
const portraitArt=new Image();portraitArt.src='assets/front-hero.webp';const oldDoll=drawPaperdoll;drawPaperdoll=function(){if(!portraitArt.complete||!portraitArt.naturalWidth){oldDoll();return}let el=$('#paperdoll'),c=el.getContext('2d');el.width=288;el.height=440;let g=c.createRadialGradient(144,220,12,144,220,200);g.addColorStop(0,'#6b8fa34d');g.addColorStop(1,'#12213300');c.fillStyle=g;c.fillRect(0,0,288,440);let scale=Math.min(270/portraitArt.naturalWidth,408/portraitArt.naturalHeight),w=portraitArt.naturalWidth*scale,h=portraitArt.naturalHeight*scale;c.drawImage(portraitArt,(288-w)/2,20+(408-h)/2,w,h)};portraitArt.onload=()=>{if(currentTab==='inventory')drawPaperdoll()};
const oldTab=setTab;setTab=function(t){if(t==='party'&&!s.roster.length&&!s.syl){toast('Recruit a companion to unlock Party.');return}oldTab(t);if(t==='party')renderRoster();if(t!=='world')audio.cancelVoice()};
$$('.tab').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));const oldRoster=renderRoster;renderRoster=function(){oldRoster();$$('[data-party]').forEach(b=>{let old=b.onclick;b.onclick=()=>{old();if(currentTab==='party')renderRoster()}})};
const baseRender=renderAll;renderAll=function(){baseRender();let p=$('[data-tab=party]');if(p)p.disabled=!s.roster.length&&!s.syl;if(currentTab==='party')renderRoster()};
const oldMenu=$('#startPad').onclick;
const nearD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),unit=(a,b)=>{let d=nearD(a,b)||1;return {x:(b.x-a.x)/d,y:(b.y-a.y)/d}},add=(a,b,d)=>({x:a.x+b.x*d,y:a.y+b.y*d});
const field={l:25,r:455,t:77,b:278};const bounds=p=>({x:clamp(p.x,field.l,field.r),y:clamp(p.y,field.t,field.b)});
const DUEL_Y=244,DUEL_LEFT=35,DUEL_RIGHT=445,DUEL_GAP=26;
function fighterBounds(p,b,side='hero'){
 if(!b.duel)return bounds(p);
 // A horizontal lane: fighters cannot walk through each other or off the stage.
 return {x:side==='hero'?clamp(p.x,DUEL_LEFT,b.e.x-DUEL_GAP):clamp(p.x,b.h.x+DUEL_GAP,DUEL_RIGHT),y:DUEL_Y};
}
const reachHint=b=>b.duel?'gold reach line':'gold reach ring';

let input={x:0,y:0,a:null,b:null,aMove:null},keys=new Set(),padDirs=new Map(),last=0,liveUI=0;
function clean(){input={x:0,y:0,a:null,b:null,aMove:null};keys.clear();padDirs.clear();if(battle){battle.crouching=false;battle.guard=false}}
window.addEventListener('blur',clean);document.addEventListener('visibilitychange',clean);
const stances={balanced:{name:'Balanced',atk:1,def:1,speed:1},assault:{name:'Assault',atk:1.19,def:1.2,speed:1},sentinel:{name:'Sentinel',atk:.86,def:.72,speed:.83},skirmisher:{name:'Skirmisher',atk:.90,def:1,speed:1.22},precision:{name:'Precision',atk:1.05,def:1,speed:1,pen:3}};
function initArena(b){
 b.realtime=true;b.t=0;b.h={x:105,y:177};b.e={x:290,y:165};b.approach=null;b.queuedAttack=null;b.statusText='Ready — tap Attack or move into range';b.statusUntil=0;b.face={x:1,y:0};b.stamina=100;b.momentum=0;b.stance='balanced';b.order='focus';b.armor=b.enemy.kind==='brute'?4:b.enemy.plate?8:0;b.attack=null;b.enemyAct=null;b.eNext=1.2;b.next=0;b.phase=1;b.hurt=0;b.eHurt=0;b.invul=0;b.dash=null;b.parryUntil=0;b.guard=false;b.bolts=[];b.floats=[];b.crewNext=2.1;b.elapsed=0;b.scout={x:92,y:247};b.members=b.guild?[]:effectiveParty().map((id,i)=>({id,x:65,y:120+i*35,at:1.8+i*.4}));b.obstacles=b.guild?[]:[{x:240,y:103,r:17},{x:295,y:246,r:19}];b.practice=!!b.entity?.practice;b.dummy=b.entity?.dummy||null;b.boss=!!(b.entity?.boss||b.entity?.storyBoss||b.entity?.escortBoss||b.enemy.kind==='brute'||b.dummy==='boss');b.totalDamage=0;b.hits=0;b.phase=1;if(b.entity?.storyBoss&&!s.syl){b.guardianEscort=true;b.escort=true;b.escortHP=s.chapter1.aid==='aid'?60:s.chapter1.aid==='carry'?50:44;b.escortMax=60;}if(b.practice)b.members=[];initTag(b);if(b.boss)b.armor=Math.max(3,b.armor);
 b.duel=true;
 if(b.duel){b.h={x:72,y:DUEL_Y};b.e={x:b.enemy.kind==='brute'?398:408,y:DUEL_Y};b.obstacles=[];b.face={x:1,y:0};b.jump=null;b.crouching=false;b.crouchAt=-99;b.risingUntil=-99;b.airUsed=false;b.hVelocity=0;b.eVelocity=0;b.scout={x:DUEL_LEFT+4,y:DUEL_Y};}initWaves(b);
 if(b.practice&&(!s.chapter1.trained||b.entity?.replayGuide)){b.guide={index:0,stageStart:b.t,anchor:b.h.x};guideSetup(b)}b.tutorialLevel=(s.combatLessons||0);b.tutorialShown=false;clean();last=0;
}
function initWaves(b){
 b.waveQueue=[];b.waveDefeated=[];b.waveCurrent=b.entity?.enemy||null;b.waveIndex=1;b.waveTotal=1;
 if(b.guild||b.practice||b.dummy||b.boss||b.escort||b.entity?.recruitTrial)return;
 const id=b.waveCurrent;
 if(Array.isArray(b.entity?.wave))b.waveQueue=b.entity.wave.filter(x=>ENEMIES[x]).slice(0,3);
 else if(b.random&&s.level>=2&&Math.random()<.32){let pack=['wolf','hunter','burrower','drake','stoneclaw','wisp'].includes(id);b.waveQueue=[pack?id:Math.random()<.5?'scout':'bandit'];if(s.level>=5&&Math.random()<.28)b.waveQueue.push(pack?id:'archer')}
 b.waveTotal=b.waveQueue.length+1;
}
function nextWave(b){
 if(!b.waveQueue.length||fighterHP(b)<=0)return false;
 b.waveDefeated.push({enemy:{...b.enemy},id:b.waveCurrent});
 let id=b.waveQueue.shift();b.waveCurrent=id;b.enemy=enemyForEntity({type:'enemy',enemy:id,random:true});b.hp=b.enemy.hp;b.waveIndex++;
 // One encounter: health, Stormlight, stamina, momentum, cooldowns and ongoing status persist.
 b.enemyAct=null;b.enemyCount=0;b.eGuardUntil=0;b.armor=b.enemy.plate?8:0;b.phase=1;b.e={x:DUEL_RIGHT-12,y:DUEL_Y};b.h={x:clamp(b.h.x,DUEL_LEFT+10,DUEL_RIGHT-85),y:DUEL_Y};b.eNext=b.t+1.1;b.attack=null;b.queuedAttack=null;b.approach=null;b.walkTarget=null;b.bolts=[];b.velocity={x:0,y:0};b.next=b.t+.16;
 report(b,'Opponent '+b.waveIndex+' / '+b.waveTotal+' enters!',2);floatText('NEXT OPPONENT','enemy','#f6d9aa');fx('encounter');renderBattleControls();return true
}
function getLesson(b){if(b.guide)return ['Interactive combat tutorial','Your instructor will demonstrate each move. Follow the instruction below the arena and successfully perform it to progress. The tutorial does not advance on a timer. You can retry as often as needed.'];if(b.dummy)return ['Practice yard',b.dummy==='target'?'Strike the stationary dummy and try every weapon range. No health, Stormlight, supplies or progress are lost or gained.':b.dummy==='tag'?'Call Crew assist to have a companion jump in, execute their move, and leave. Kaladin remains in control. Practice partners disappear after the drill.':'The dummy simulates three boss phases: armoured defence, fast pursuit, and a dangerous ultimate followed by a recovery window. Call a crew assist, jump, dodge or block, and use Crew shield when it lights up. No resources or progress are lost.'];if(b.duel&&(b.practice||!s.duelTutorialSeen))return [b.practice?'Spear training · One-on-one':'One-on-one duel','LEFT / RIGHT move · UP jumps · DOWN crouches. A strikes; hold A then release for a charged strike. Hold B to block; tap just before impact to parry. Try Forward + A to advance, Down + A to sweep, Jump + A to strike in the air, or Down + A in the air to dive. From crouch, Up + A performs a rising strike. Jump low attacks; crouch-block with B. The gold line shows weapon reach. Start or Select opens tactics.'];if(b.duel)return null;if(b.practice)return ['Training drill','Tap Attack to close the gap and strike, or move manually using the D-pad or tapping the arena. The gold circle shows your weapon reach. Tap B to dodge or press B just before a red attack lands to parry. Hold B to guard. Start or Select pauses for tactics.'];if(b.tutorialLevel===0)return ['First field encounter','Move freely. The gold ring shows attack range. Hold A to charge; release to strike. Watch your stamina and time your recovery.'];if(b.tutorialLevel===1)return ['Defence & timing','When the enemy winds up, move outside its red area. Tap B to evade; press B in the last quarter-second before impact for a perfect parry. Hold B to guard and lose less HP.'];if(b.enemy.storyBoss)return ['Guardian trial','Break carapace using charged attacks or well-timed parries. The guardian changes attack patterns at two-thirds and one-third health. Keep moving; it may target the survivor.'];return null}
function maybeTutorial(b){if(b.tutorialShown)return;b.tutorialShown=true;let l=getLesson(b);if(!l)return;openModal('<div class="eyebrow">COMBAT TRAINING</div><h2>'+l[0]+'</h2><p>'+l[1]+'</p><p><b>A</b> attack / charge · <b>B</b> dodge / guard · <b>SELECT</b> tactics</p><button id="lessonGo" class="primary wide">Ready</button>');$('#lessonGo').onclick=()=>{if(b.duel){s.duelTutorialSeen=true;safeSave()}closeModal()}}
const baseBattleControls=renderBattleControls;
renderBattleControls=function(){
 let b=battle;if(!b)return;if(!b.realtime)initArena(b);
 if(b.done){baseBattleControls();return}
 $('#turnStatus').textContent=(b.duel?'DUEL':'ARENA')+' · '+(b.boss?'BOSS':enemyProfile(b).name.toUpperCase())+(b.waveTotal>1?' · '+b.waveIndex+'/'+b.waveTotal:'');$('#turnQueue').innerHTML='<small id="arenaWeapon"></small>';$('#continueBattle').hidden=true;$('#battleRewards').hidden=true;$('#battleActions').hidden=false;
 if(!b.uiMounted||!$('#arenaHud')){$('#battleActions').innerHTML='<div class="arena-hud" id="arenaHud"><div class="arena-meters"><div><label>STAMINA <span id="staText"></span></label><progress id="staMeter" max="100"></progress></div><div><label>MOMENTUM <span id="momText"></span></label><progress id="momMeter" max="100"></progress></div></div><div id="guideCard" class="guide-card" hidden></div><div id="arenaMessage" class="arena-message"></div><div class="arena-buttons"><button id="arenaAttack" class="primary">⚔ Attack</button><button id="arenaCharge">Charge</button><button id="arenaGuard">Dodge / parry</button><button id="arenaBlock">Guard</button><button id="arenaMenu">Tactics ⏸</button><button id="arenaHeal">Salve</button></div><p class="arena-hint">'+(b.duel?'← → Move · ↑ Jump · ↓ Crouch · A Attack · B Block':'Tap the arena to move. Attack will approach if out of range; D-pad overrides movement.')+'</p></div>';b.uiMounted=true;}
 $('#arenaAttack').onclick=()=>requestAttack(false);$('#arenaCharge').onclick=()=>requestAttack(true);$('#arenaGuard').textContent=b.duel?'Backstep':'Dodge / parry';$('#arenaGuard').onclick=()=>{b.approach=null;b.walkTarget=null;if(b.duel){if(!b.dash&&cost(b,17)){b.dash={dir:{x:-1,y:0},end:b.t+.25};b.invul=b.t+.29;fx('dodge')}}else defend(false)};$('#arenaBlock').onclick=()=>{if(b.duel)raiseDuelGuard(b,1.2);else{b.approach=null;b.walkTarget=null;b.guard=true;b.guardUntil=b.t+1.2;report(b,'Guard raised',1.1);fx('guard')}};$('#arenaMenu').onclick=()=>crewAvailable(b)?beginCombo('crew'):tactics();$('#arenaHeal').onclick=()=>{if(b.assistPool?.length)assistMenu();else if(s.bag.potion||b.dummy||b.practice||b.entity?.recruitTrial){ability('heal');report(b,'Used healing salve',1)}else report(b,'No healing salves',1)};renderEscortStatus();hud(b);updatePad();
 if(!b.tutorialShown)requestAnimationFrame(()=>{if(battle===b&&!b.done)maybeTutorial(b)});
};
function hud(b){if(!b||b.done)return;let w=wp();$('#arenaWeapon').textContent=fighterName()+' · '+w.label+' · '+w.range+' reach';if(b.assistPool?.length){$('#arenaHeal').textContent=b.t<b.assistNext?'Assist · '+Math.ceil(b.assistNext-b.t)+'s':'Crew assist';$('#arenaHeal').classList.toggle('special-ready',b.t>=b.assistNext)}$('#staMeter').value=b.stamina;$('#momMeter').value=b.momentum;$('#staText').textContent=Math.floor(b.stamina);$('#momText').textContent=Math.floor(b.momentum)+'%';let en=b.enemyAct;$('#arenaMessage').textContent=crewAvailable(b)?'BOSS ULTIMATE — CREW SHIELD READY':en?.type==='wind'?en.label+(b.duel?(en.height==='low'?' — JUMP / CROUCH BLOCK':en.height==='high'?' — DUCK / BLOCK':' — BLOCK / RETREAT'):' — DODGE / PARRY'):b.windFollowUntil>b.t?'Wind follow-up! Jump + A or dive before the opening closes.':b.statusUntil>b.t?b.statusText:b.approach?'Approaching — your strike is queued':b.attack?'Weapon recovering':b.stamina<15?'Low stamina — create distance':b.dummy==='target'?'Strike the practice dummy from different ranges.':b.practice?'Practice: land strikes and avoid the training spear.':b.boss?bossHint(b):b.armor?'Armour '+b.armor+' · charged strikes break it':(b.stance==='balanced'?(enemyProfile(b).name+' · '+enemyProfile(b).hint):stances[b.stance].name+' stance');$('#arenaMessage').classList.toggle('danger',en?.type==='wind');$('#arenaMenu').textContent=crewAvailable(b)?'Crew shield!':'Tactics ⏸';$('#arenaMenu').classList.toggle('special-ready',crewAvailable(b));renderGuide(b);renderHud();if(fighterId(b)!=='kaladin')$('#battleVitals').insertAdjacentHTML('afterbegin','<div class="eyebrow" style="color:#9fe4de">ACTIVE · '+fighterName()+'</div>'+bar('HP',fighterHP(b),fighterStats(b).hp));renderEscortStatus()}
function report(b,text,seconds=1.3){b.statusText=text;b.statusUntil=b.t+seconds;let el=$('#arenaMessage');if(el)el.textContent=text}
function airHeight(b){if(!b.duel||!b.jump)return 0;let z=clamp((b.t-b.jump.start)/(b.jump.end-b.jump.start),0,1);return Math.sin(Math.PI*z)*b.jump.height}
function posture(b,previousY=input.y){if(!b.duel)return;if(b.jump&&b.t>=b.jump.end){b.jump=null;b.airUsed=false;if(b.jumpBuffer>b.t){previousY=0;b.jumpBuffer=0}}if(input.y<0&&previousY>=0&&b.jump)b.jumpBuffer=b.t+.20;if(input.y<0&&previousY>=0&&!b.jump&&!b.dash){
 let rise=b.crouching||b.t-b.crouchAt<.24;b.jump={start:b.t,end:b.t+.82,height:74};b.airUsed=false;b.risingUntil=rise?b.t+.38:-99;b.crouching=false;b.approach=null;b.walkTarget=null;fx('dodge');
 }else if(!b.jump){b.crouching=input.y>0;if(b.crouching)b.crouchAt=b.t}
}
function currentMove(b){if(!b.duel)return 'normal';if(b.jump){if(input.y>0)return 'dive';if(b.risingUntil>b.t)return 'rising';return 'air'}if(b.crouching||input.y>0)return 'low';if(input.x>0)return 'advance';return 'normal'}
const duelMoves={normal:{name:'Attack',factor:1},advance:{name:'Advancing strike',factor:1.12,step:18,cost:4},low:{name:'Low sweep',factor:.87,reach:.83,wind:.82,cost:-2},air:{name:'Aerial strike',factor:1.12,reach:.93,cost:3},dive:{name:'Diving strike',factor:1.30,step:12,cost:7,wind:.8},rising:{name:'Rising strike',factor:1.23,step:6,cost:5}};
function requestAttack(charged=false,special=null,move=null){
 let b=battle;if(!active()||paused())return;move=special?'normal':move||currentMove(b);
 if(b.duel&&['air','dive','rising'].includes(move)&&(!b.jump||b.airUsed)){report(b,'One aerial strike per jump');return}
 if(b.attack||b.t<b.next||b.dash){b.queuedAttack={charged,special,move,until:Math.max(b.next,b.t)+.48};report(b,'Strike queued',.55);return}
 let w=wp(special),reach=w.range+(special?.id==='shard'?22:0);
 // Only a neutral attack (or Syl's special) automatically closes distance; directional strikes are intentional.
 if(move==='normal'&&!b.jump&&!b.crouching&&nearD(b.h,b.e)>reach+w.move*.6){b.approach={charged,special,move,until:b.t+5};b.walkTarget=null;report(b,'Closing distance — '+w.label+' reach',1);return}
 b.approach=null;b.walkTarget=null;attack(charged,special,move)
}
function cost(b,n){if(b.stamina<n){floatText('TIRED','hero','#e8c693');report(b,'Low stamina — recover first');return false}b.stamina-=n;return true}
function attack(charged=false,special=null,move='normal'){
 let b=battle;if(!active()||paused()||b.t<b.next||b.attack||b.dash)return;
 let type=b.duel?duelMoves[move]||duelMoves.normal:duelMoves.normal;if(wp().projectile&&b.duel)type={...type,name:({advance:'Advancing shot',low:'Crouched shot',air:'Aerial shot',dive:'Diving shot',rising:'Rising shot'})[move]||'Shot'};
 if(b.duel&&['air','dive','rising'].includes(move)&&(!b.jump||b.airUsed))return;
 let w={...wp(special)};w.range*=type.reach||1;w.move+=type.step||0;w.wind*=type.wind||1;w.cost=Math.max(5,w.cost+(type.cost||0));if(combatWeaponId()==='wardbreaker')w.crush=(w.crush||1)+2;
 if((s.attributes?.dexterity||0)>=3)w.rec*=.9;let c=w.cost*(charged?1.65:1);if(!cost(b,c))return;
 if(b.duel&&['air','dive','rising'].includes(move))b.airUsed=true;
 let aim=unit(b.h,b.e);b.face=aim;let mastery=Math.min(5,Math.floor((s.weaponMastery?.[ITEMS[s.equip.weapon]?.shape]||0)/40));let factor=(1+mastery*.025)*(combatWeaponId()==='ashfang'&&move==='low'?1.18:combatWeaponId()==='stormglass'&&['air','dive','rising'].includes(move)?1.18:1)*(charged?(s.attributes?.strength||0)>=3?1.72:1.55:1)*type.factor*(radiant(b)?1.32:1),buff=(special?.factor||1)*(special?1+(s.attributes?.intellect||0)*.025:1);let wind=w.wind*(charged?1.28:1);if(special?.id==='shard')wind=.33;
 b.attack={start:b.t,impact:b.t+wind,end:b.t+wind+w.rec*(charged?1.15:1),w,aim,charged,factor:factor*buff,special,move,source:fighterId(b),statSnapshot:fighterStats(b),hit:false};b.next=b.attack.end;b.guard=false;
 report(b,special?.id==='gust'?'Wind gust!':special?.id==='flare'?'Shard flare!':special?.syl?'Syl · Lashing strike!':(charged?'Charged ':'')+type.name+'!',.8);fx(charged?'power':special?'magic':'attack');
}
function guardFits(b,a){return !b.duel||a.height!=='low'&&a.height!=='overhead'||a.height==='low'&&b.crouching||a.height==='overhead'&&!b.crouching}
function raiseDuelGuard(b,duration=.2){
 b.approach=null;b.walkTarget=null;if(b.attack&&b.t<b.attack.impact){report(b,'Finish the strike before blocking');return}b.guard=true;b.guardUntil=b.t+duration;
 const a=b.enemyAct;if(a?.type==='wind'&&a.end-b.t<=.30&&a.end>=b.t&&nearD(b.h,a.targetPos)<a.radius+18&&guardFits(b,a)&&b.stamina>=8){
 b.stamina-=8;b.parryUntil=b.t+.42;floatText('PARRY READY','hero','#c0eaff');fx('block')
 }else report(b,b.crouching?'Low guard raised':'Guard raised',.7);
}
function defend(hold=false){let b=battle;if(!active()||paused()||b.attack&&b.t<b.attack.impact||b.dash)return;
 if(hold){b.guard=true;return}
 if(!cost(b,17))return;
 let threat=b.enemyAct,precise=threat?.type==='wind'&&threat.end-b.t<=.30&&threat.end>=b.t&&nearD(b.h,threat.targetPos)<threat.radius+18;
 if(precise){b.parryUntil=b.t+.42;b.invul=b.t+.42;floatText('PARRY READY','hero','#c0eaff');fx('block')}
 else{let dir=b.duel?{x:input.x?Math.sign(input.x):-1,y:0}:input.x||input.y?{x:input.x,y:input.y}:unit(b.e,b.h);b.dash={dir,end:b.t+.25};b.invul=b.t+.29;fx('dodge')}
 b.guard=false;
}
function moveArena(dx,dy,dt,b){
 if(b.duel)dy=0;const len=Math.hypot(dx,dy)||1,st=fighterStats(b);
 const speed=(108+st.dex*2.05)*(radiant(b)?1.18:1)*stances[b.stance].speed*(b.guard?.48:1)*(b.attack?.58:1)*(b.duel&&b.crouching?.46:1);
 let v=b.velocity??={x:0,y:0},acc=1-Math.exp(-dt*(dx||dy?29:38)),vx=dx/len*speed,vy=dy/len*speed;
 if(v.x*vx<0)v.x*=.18;if(v.y*vy<0)v.y*=.18;
 v.x+=(vx-v.x)*acc;v.y+=(vy-v.y)*acc;if(Math.abs(v.x)<.7)v.x=0;if(Math.abs(v.y)<.7)v.y=0;
 const safe=p=>!b.obstacles.some(o=>nearD(p,o)<o.r+8);let p=fighterBounds({x:b.h.x+v.x*dt,y:b.h.y+v.y*dt},b);
 if(safe(p))b.h=p;else{let px=fighterBounds({x:p.x,y:b.h.y},b),py=fighterBounds({x:b.h.x,y:p.y},b);if(safe(px))b.h=px;else if(safe(py))b.h=py;else b.velocity={x:0,y:0}}
 if(dx||dy)b.face=b.duel?{x:1,y:0}:{x:dx/len,y:dy/len}
}
const bossPhases=[
 {name:'GUARDED',hint:'Break armour with charges or precise parries.',speed:.78,wind:1.06,recovery:.86,gap:1.25},
 {name:'PURSUIT',hint:'Fast follow-up strikes — dodge, retreat, then counter.',speed:1.35,wind:.64,recovery:.42,gap:.67},
 {name:'ULTIMATE',hint:'Brace, escape the red zone, punish the long recovery.',speed:1.04,wind:1.40,recovery:1.85,gap:1.18}
];
function bossHint(b){return 'Phase '+b.phase+' · '+bossPhases[b.phase-1].hint}
function phaseFloor(b){return b.boss&&b.phase<3?Math.ceil(b.enemy.hp*(b.phase===1?2/3:1/3)):0}
function damageEnemy(b,n){const before=b.hp;b.hp=Math.max(Math.min(before,phaseFloor(b)),b.hp-Math.max(0,Math.round(n)));let d=before-b.hp;b.totalDamage=(b.totalDamage||0)+d;if(d)b.hits=(b.hits||0)+1;return d}
function advanceBossPhase(b){
 if(!b.boss||b.phase>=3||b.hp>phaseFloor(b))return;
 b.phase++;b.enemyCount=0;b.enemyAct=null;b.eGuardUntil=0;b.armor=Math.max(0,b.armor-3);b.eNext=b.t+.85;
 floatText('PHASE '+b.phase+' · '+bossPhases[b.phase-1].name,'enemy','#ffe1a2');report(b,bossHint(b),2.4);fx('boss');
}
function enemyAir(b){let a=b.enemyAct;if(!b.duel||a?.type!=='wind'||a.height!=='overhead')return 0;return Math.sin(Math.PI*clamp((b.t-a.start)/(a.end-a.start),0,1))*38}
const GUIDE=[
 ['Move forward','Hold RIGHT until you move toward your opponent.','forward'],
 ['Retreat','Hold LEFT and create some space.','retreat'],
 ['Jump','Press UP and leave the ground.','jump'],
 ['Crouch','Hold DOWN until you crouch.','crouch'],
 ['Basic attack','Tap A to land a standing strike.','normal'],
 ['Advancing strike','Hold RIGHT and tap A. Land your moving strike.','advance'],
 ['Low sweep','Hold DOWN and tap A. Land a low hit.','low'],
 ['Aerial strike','Press UP, then tap A while airborne.','air'],
 ['Diving strike','Jump, hold DOWN while airborne and tap A.','dive'],
 ['Rising strike','Crouch, then press UP and tap A immediately.','rising'],
 ['Charged strike','Hold A for half a second, then release to hit.','charge'],
 ['Standing block','Hold B when your instructor attacks.','block'],
 ['Low block','Hold DOWN + B to block the sweep.','lowblock'],
 ['Jump over a sweep','Wait for LOW SWEEP, then jump near impact.','jumpavoid'],
 ['Duck a high strike','Wait for HIGH SLASH, then hold DOWN.','duckavoid'],
 ['Perfect parry','Tap B in the final fraction of the red warning.','parry'],
 ['Putting it together','Defeat your instructor. Use everything you learned.','finish']
];
function guideKind(b){return b.guide&&GUIDE[b.guide.index]?.[2]}
function guideSetup(b){
 const g=b.guide,k=guideKind(b);if(!g||!k)return;
 b.attack=null;b.queuedAttack=null;b.approach=null;b.walkTarget=null;b.velocity={x:0,y:0};b.dash=null;b.enemyAct=null;b.jump=null;b.airUsed=false;b.crouching=false;b.parryUntil=0;b.guard=false;b.guardUntil=0;b.next=b.t+.08;b.eGuardUntil=0;b.stamina=100;b.momentum=0;b.hp=b.enemy.hp;g.stageStart=b.t;g.advanceAt=null;g.crouchFor=0;
 b.h={x:k==='retreat'?200:142,y:DUEL_Y};b.e={x:['forward','retreat','jump','crouch','finish'].includes(k)?310:193,y:DUEL_Y};g.anchor=b.h.x;b.eNext=b.t+(k==='finish'?1.2:1.0);renderGuide(b)
}
function renderGuide(b){
 const el=$('#guideCard');if(!el)return;const g=b.guide,k=guideKind(b);el.hidden=!g||b.done;if(!g||!k||b.done)return;
 const step=GUIDE[g.index],text=(g.advanceAt?'✓ '+step[0]+' complete':step[0])+' · '+(g.index+1)+' / '+GUIDE.length;
 const signature=text+'|'+step[1];if(el.dataset.guide===signature)return;el.dataset.guide=signature;
 el.innerHTML='<div class="guide-top"><strong>'+text+'</strong><span>'+Math.round((g.index+(g.advanceAt?1:0))*100/GUIDE.length)+'%</span></div><progress max="'+GUIDE.length+'" value="'+(g.index+(g.advanceAt?1:0))+'"></progress><p>'+step[1]+'</p>';
}
function guidePass(b){
 const g=b.guide;if(!g||g.advanceAt||guideKind(b)==='finish')return;g.advanceAt=b.t+.66;report(b,'Technique complete!',.65);fx('skill');renderGuide(b)
}
function guideTick(b,dt){
 let g=b.guide,k=guideKind(b);if(!g||!k)return;if(g.advanceAt){if(b.t>=g.advanceAt){g.index++;guideSetup(b)}return}
 if(k==='forward'&&b.h.x>=g.anchor+48||k==='retreat'&&b.h.x<=g.anchor-38||k==='jump'&&airHeight(b)>22)guidePass(b);
 if(k==='crouch'){g.crouchFor=b.crouching?g.crouchFor+dt:0;if(g.crouchFor>.22)guidePass(b)}
}
function guideHit(b,a){let k=guideKind(b);if(!k||k==='finish')return false;if(k==='charge'?a.charged:!a.charged&&a.move===k)guidePass(b);return true}
function guideDefence(b,a,outcome){
 let k=guideKind(b);if(!k||k==='finish')return false;
 if(k==='block'&&['guard','parry'].includes(outcome)&&!b.crouching||k==='lowblock'&&['guard','parry'].includes(outcome)&&b.crouching||k==='jumpavoid'&&outcome==='jump'||k==='duckavoid'&&outcome==='duck'||k==='parry'&&outcome==='parry')guidePass(b);
 else if(outcome==='hit')report(b,'Try again — follow the warning',1.3);return true
}
function guideEnemy(b,dt){let k=guideKind(b);if(!k||k==='finish')return false;if(b.guide.advanceAt)return true;
 if(!['block','lowblock','jumpavoid','duckavoid','parry'].includes(k))return true;
 if(b.enemyAct){let a=b.enemyAct;if(b.t>=a.end){if(a.type==='wind'){enemyHit(b,a);b.enemyAct={type:'recover',end:b.t+.72};b.eNext=b.t+1.62}else b.enemyAct=null}return true}
 if(b.t<b.eNext)return true;
 if(nearD(b.h,b.e)>65){shiftEnemy(b,unit(b.e,b.h),dt*66);return true}
 const height=['lowblock','jumpavoid'].includes(k)?'low':k==='duckavoid'?'high':'mid',wind=k==='parry'?1.28:1.14;
 b.enemyAct={type:'wind',move:'practice',height,target:'hero',targetPos:{...b.h},radius:55,power:.65,start:b.t,end:b.t+wind,label:height==='low'?'LOW SWEEP':height==='high'?'HIGH SLASH':k==='parry'?'PARRY AT IMPACT':'TRAINING THRUST'};fx('guard');return true
}
function impactFX(b,side,kind='hit'){
 const p=side==='hero'?b.h:b.e;b.impacts??=[];b.impacts.push({x:p.x,y:p.y,start:b.t,kind});b.freeze=Math.max(b.freeze||0,kind==='heavy'?.065:kind==='parry'?.058:.028)
}
function drawImpacts(c,b){
 for(let a of b.impacts||[]){let q=(b.t-a.start)/.30;if(q<0||q>1)continue;let y=a.y-(b.duel?51:15),col=a.kind==='parry'?'#a7f4ff':a.kind==='guard'?'#c9d9e2':'#ffd8a0';c.save();c.globalAlpha=1-q;c.strokeStyle=col;c.lineWidth=a.kind==='heavy'?2.5:1.5;for(let j=0;j<9;j++){let r=6+q*(a.kind==='heavy'?35:24),ang=j*Math.PI*2/9; c.beginPath();c.moveTo(a.x+Math.cos(ang)*r,y+Math.sin(ang)*r);c.lineTo(a.x+Math.cos(ang)*(r+8*(1-q)),y+Math.sin(ang)*(r+8*(1-q)));c.stroke()}c.restore()}
 b.impacts=(b.impacts||[]).filter(x=>b.t-x.start<.35)
}
function heroDamage(b,a){if(b.duel&&a.move==='low'&&enemyAir(b)>18){report(b,'Enemy leapt over the sweep');floatText('EVADED','enemy','#a9e8dd');return}
 let st=a.statSnapshot||fighterStats(b),pen=(stances[b.stance].pen||0)+(a.special?.id==='shard'?b.enemy.plate?2:99:0);let def=Math.max(0,b.enemy.def+(b.armor||0)*1.1-pen),d=Math.max(2,Math.round((st.atk*a.w.hit*a.factor*stances[b.stance].atk*(1+b.momentum/230)-def*.67)*(b.guild?matchup(s.className,b.enemy.className):1)));
 if(a.charged||a.special?.id==='shard'){b.armor=Math.max(0,b.armor-Math.ceil(a.w.crush||1));if(b.armor===0)floatText('ARMOUR OPEN','enemy','#efd99b')}
 if(b.eGuardUntil>b.t&&!a.charged&&a.special?.id!=='shard'){d=Math.max(1,Math.round(d*.35));floatText('BLOCK','enemy','#f1daad');fx('block')}
 if(a.special?.id==='gust'&&s.syl){b.windFollowUntil=b.t+2.7;floatText('WIND FOLLOW-UP','enemy','#a8e9ff')}
 if(b.windFollowUntil>b.t&&['air','dive','rising'].includes(a.move)){b.windFollowUntil=0;d=Math.round(d*1.65);floatText('WIND-BORNE COMBO','enemy','#b4f0ff');impactFX(b,'enemy','heavy')}
 if(!b.guide||guideKind(b)==='finish'){b.techniques??=new Set();b.techniques.add(a.charged?'charged':a.special?.id||a.move); }let weak=b.enemy.weakness;if(weak&&(weak==='charge'&&a.charged||weak==='air'&&['air','dive','rising'].includes(a.move)||weak==='advance'&&a.move==='advance'||weak==='low'&&a.move==='low'||weak==='ranged'&&(a.w.projectile||a.special))){d=Math.round(d*(1.45+(s.attributes?.perception||0)*.025));floatText('WEAKNESS!','enemy','#fcdf9e')}if(b.boss&&b.phase===3&&b.enemyAct?.type==='recover')d=Math.round(d*1.35);let guided=guideHit(b,a);d=guided?Math.min(Math.max(0,b.hp-1),d):damageEnemy(b,d);impactFX(b,'enemy',a.charged?'heavy':'hit');b.momentum=Math.min(100,b.momentum+(a.charged?16:10));b.eHurt=b.t+.19;report(b,'Hit! −'+d+' HP',1);floatText('-'+d,'enemy','#ffdfab');fx('hit');
}
function resolveAttack(b,a){if(a.hit||b.t<a.impact)return;a.hit=true;
 if(a.w.projectile){let dir=unit(b.h,b.e);b.bolts.push({p:{...b.h},dir,distance:0,attack:a});return}
 let aim=a.aim,travel=Math.max(0,a.w.move*(a.charged?1.2:1)-(a.lungeDone||0));let p=fighterBounds(add(b.h,aim,travel),b);if(!b.obstacles.some(o=>nearD(p,o)<o.r+8))b.h=p;
 if(b.duel&&a.move==='dive'&&b.jump)b.jump.end=Math.min(b.jump.end,b.t+.12);let d=nearD(b.h,b.e);if(d<=a.w.range+(a.special?.id==='shard'?22:0))heroDamage(b,a);else{report(b,'Out of reach — move closer');floatText('OUT OF REACH','hero','#d4c2a1');b.momentum=Math.max(0,b.momentum-5)}
}
function enemyHit(b,a){if(b.duel)b.enemyImpact={...a,until:b.t+.24};
 let target=(a.target==='scout'&&b.escort&&!b.intercept)?b.scout:b.h,within=nearD(target,a.targetPos)<=a.radius;
 if(a.target==='scout'&&b.escort&&!b.intercept){let dmg=Math.max(6,Math.round(b.enemy.atk*.9));dmg=crewMitigate(b,a,dmg);if(b.protectiveCharges>0){dmg=Math.ceil(dmg*.35);b.protectiveCharges--;b.crewGuarded=true}if(b.order==='protect'&&b.assistPool?.length){dmg=Math.ceil(dmg*.55);b.crewGuarded=true}b.escortHP=Math.max(0,b.escortHP-dmg);floatText('-'+dmg,'scout','#ffaaaa');return}
 if(a.target==='scout'&&b.intercept){b.intercept=false;b.crewGuarded=true;within=true}
 let jumped=b.duel&&a.height==='low'&&airHeight(b)>18,ducked=b.duel&&a.height==='high'&&b.crouching;if(jumped||ducked)within=false;
 if(!within){guideDefence(b,a,jumped?'jump':ducked?'duck':'evade');floatText('EVADED','hero','#a9e8dd');b.momentum=Math.min(100,b.momentum+9);return}
 if(b.t<=b.parryUntil&&guardFits(b,a)){guideDefence(b,a,'parry');b.perfectParries=(b.perfectParries||0)+1;impactFX(b,'hero','parry');b.armor=Math.max(0,b.armor-2);b.momentum=Math.min(100,b.momentum+22);b.eNext=b.t+1.35;floatText('PERFECT PARRY','hero','#a4edff');fx('block');b.parryUntil=0;return}
 if(b.t<=b.invul){floatText('DODGE','hero','#9fe3c6');return}
 let st=fighterStats(b),d=Math.max(2,Math.round((b.enemy.atk*a.power-st.def*.68)*stances[b.stance].def*(b.guild?matchup(b.enemy.className,s.className):1)));
 if(b.guard&&b.stamina>=8&&guardFits(b,a)){guideDefence(b,a,'guard');impactFX(b,'hero','guard');b.stamina-=(s.attributes?.endurance||0)>=3?6:8;d=Math.max(1,Math.ceil(d*.33));floatText('GUARD −'+d,'hero','#ebd39f');fx('block')}else{guideDefence(b,a,'hit');impactFX(b,'hero',a.heavy?'heavy':'hit');floatText('-'+d,'hero','#ff9f9e');fx('hit');b.momentum=Math.max(0,b.momentum-18)}
 d=crewMitigate(b,a,d);if(b.guardAssistUntil>b.t){d=Math.max(1,Math.ceil(d*.55));b.guardAssistUntil=0;floatText('TAG COVER','hero','#a8efe5')}if(b.protectiveCharges>0){b.protectiveCharges--;d=Math.ceil(d*.35)}if(!b.guide||guideKind(b)==='finish'){b.damageTaken=(b.damageTaken||0)+d;}if(!b.guide||guideKind(b)==='finish')setFighterHP(b,fighterHP(b)-d);b.hurt=b.t+.23;
}
/* Each enemy owns a repeating attack script. Distance determines positioning, not random move selection. */
const enemyMoves={
 jab:{label:'QUICK JAB',height:'mid',reach:46,wind:.44,recovery:.31,radius:35,power:.78},
 thrust:{label:'SPEAR THRUST',height:'mid',reach:88,wind:.72,recovery:.48,radius:39,power:1},
 sweep:{label:'LOW SWEEP',height:'low',reach:58,wind:.74,recovery:.51,radius:57,power:.92},
 high:{label:'HIGH SLASH',height:'high',reach:59,wind:.62,recovery:.39,radius:48,power:1},
 cleave:{label:'HEAVY CLEAVE',height:'overhead',reach:78,wind:1.10,recovery:1.12,radius:70,power:1.44,heavy:true},
 pounce:{label:'POUNCE',height:'overhead',reach:64,wind:.62,recovery:.65,radius:50,power:1.17},
 slash:{label:'SLASH',height:'mid',reach:54,wind:.69,recovery:.50,radius:47,power:1},
 bite:{label:'SNAP',height:'mid',reach:39,wind:.40,recovery:.30,radius:32,power:.8},
 shield:{label:'SHIELD BASH',height:'mid',reach:46,wind:.83,recovery:.83,radius:49,power:1.16,guard:true},
 riposte:{label:'GUARDED RIPOSTE',height:'mid',reach:70,wind:.91,recovery:.88,radius:50,power:1.22,guard:true},
 arrow:{label:'AIMED ARROW',height:'mid',reach:192,wind:.95,recovery:.57,radius:30,power:1},
 volley:{label:'LOW ARROW VOLLEY',height:'low',reach:190,wind:.76,recovery:.91,radius:56,power:1.17},
 bolt:{label:'STORMLIGHT BOLT',height:'high',reach:176,wind:.93,recovery:.66,radius:37,power:1.20},
 shard:{label:'SHARD ARC',height:'mid',reach:120,wind:1.12,recovery:1.05,radius:82,power:1.40,heavy:true},
 practice:{label:'TRAINING THRUST',height:'mid',reach:76,wind:1.12,recovery:.95,radius:45,power:.8},
 stomp:{label:'CRUSHING STOMP',height:'low',reach:75,wind:1.18,recovery:1.15,radius:76,power:1.40,heavy:true},
 ultimate:{label:'BOSS ULTIMATE',height:'overhead',reach:112,wind:1.45,recovery:1.85,radius:90,power:1.85,heavy:true,ultimate:true}
};
const enemyStyles={
 training:{name:'Training',pattern:['practice','practice','sweep'],speed:51,gap:.67,hint:'Slow thrusts, then a low sweep.'},
 bandit:{name:'Cutthroat',pattern:['slash','sweep','high','cleave'],speed:76,gap:.37,hint:'Three quick slashes, then a heavy cleave.'},
 wolf:{name:'Pack predator',pattern:['bite','bite','pounce'],speed:116,gap:.22,retreat:20,hint:'Two snaps, then a pounce with a longer opening.'},
 skeleton:{name:'Spearman',pattern:['thrust','thrust','sweep','riposte'],speed:68,gap:.40,hint:'Long-reaching thrusts, sweep, guarded counter.'},
 wraith:{name:'Warform',pattern:['high','slash','sweep','jab','cleave'],speed:94,gap:.22,hint:'Rapid varied strikes, then an overhead cleave.'},
 scout:{name:'Skirmisher',pattern:['jab','sweep','jab','high'],speed:105,gap:.23,retreat:34,hint:'Fast hit-and-run strikes; chase the retreat.'},
 hunter:{name:'Ambush hunter',pattern:['pounce','bite','sweep','pounce'],speed:113,gap:.28,retreat:25,hint:'Leaping ambush, snap, sweep, then another pounce.'},
 archer:{name:'Marksman',pattern:['arrow','arrow','volley'],speed:79,gap:.32,keep:88,retreat:26,hint:'Two aimed shots, then a low volley. Close the gap.'},
 carapace:{name:'Armoured sentinel',pattern:['shield','thrust','riposte','cleave'],speed:59,gap:.42,hint:'Blocks while winding up. Break its guard with charged attacks.'},
 warden:{name:'Defensive duelist',pattern:['riposte','sweep','shield','cleave'],speed:62,gap:.43,hint:'Guard, low sweep, bash, then a slow cleave.'},
 plate:{name:'Shardplate defender',pattern:['shield','riposte','stomp','cleave'],speed:51,gap:.47,hint:'Armour, guarded attacks and long recovery; charge or parry.'},
 shardfoe:{name:'Shardweapon striker',pattern:['thrust','high','shard','cleave'],speed:83,gap:.31,hint:'Dangerous long reach and huge arcs; wait for its heavy recovery.'},
 brute:{name:'Greatshell',pattern:['stomp','pounce','cleave'],speed:54,gap:.45,hint:'Crushing stomps, leaps and heavy blows.'},
 commander:{name:'Commander',pattern:['thrust','riposte','cleave'],speed:76,gap:.35,hint:'Spears and guarded counters; occasionally targets the crew.'},
 burrower:{name:'Shell burrower',pattern:['shield','bite','stomp'],speed:56,gap:.43,hint:'Guarded shell and low snaps; charge through its protection.'},
 drake:{name:'Sky drake',pattern:['pounce','high','pounce','sweep'],speed:111,gap:.25,retreat:28,hint:'Airborne dives and high attacks; use aerial or rising strikes.'},
 stoneclaw:{name:'Stoneclaw',pattern:['shield','stomp','riposte','cleave'],speed:48,gap:.51,hint:'Heavy claws and long guarded windups; parry or charge.'},
 wisp:{name:'Storm wisp',pattern:['bolt','volley','jab','bolt'],speed:103,gap:.29,keep:88,retreat:32,hint:'Mobile ranged creature; counter with ranged or Stormlight powers.'},
 guildwarden:{name:'Guild sentinel',pattern:['thrust','shield','riposte','sweep'],speed:66,gap:.38,hint:'Defence and long reach; break the guard.'},
 guildranger:{name:'Guild skirmisher',pattern:['jab','high','sweep','jab'],speed:112,gap:.20,retreat:31,hint:'Quick combinations and frequent backsteps.'},
 guildarcanist:{name:'Guild channeler',pattern:['bolt','sweep','bolt','cleave'],speed:74,gap:.38,keep:78,retreat:22,hint:'Long-range bolts mixed with close defensive strikes.'},
};
function styleFor(b){return b.dummy?'brute':b.practice?'training':b.entity?.escortBoss?'commander':b.guild?'guild'+b.enemy.className:b.waveCurrent in enemyStyles?b.waveCurrent:b.entity?.enemy in enemyStyles?b.entity.enemy:b.enemy.kind in enemyStyles?b.enemy.kind:'bandit'}
function enemyProfile(b){return enemyStyles[styleFor(b)]||enemyStyles.bandit}
function enemyPattern(b,p){if(!b.boss){
 // Named guild opponents share their class fundamentals, but each rank opens with its own move.
 if(b.guild){const rank=Math.max(0,Number(b.challenge?.id?.split('-')[0])||0),offset=rank%p.pattern.length;return p.pattern.slice(offset).concat(p.pattern.slice(0,offset))}
 return p.pattern
 }
 let id=styleFor(b),phase=b.phase;
 if(id==='brute')return phase===1?['stomp','pounce','cleave']:phase===2?['pounce','bite','sweep','pounce']:['ultimate','pounce','stomp'];
 if(id==='commander'||id==='shardfoe')return phase===1?['riposte','thrust','cleave']:phase===2?['thrust','high','sweep','jab']:['ultimate','shard','thrust'];
 if(id==='plate'||id==='carapace'||id==='warden')return phase===1?['shield','riposte','cleave']:phase===2?['shield','sweep','thrust','jab']:['ultimate','stomp','riposte'];
 return phase===1?[...p.pattern.slice(0,2),'cleave']:phase===2?[...p.pattern.filter(x=>!enemyMoves[x].heavy),'jab']:['ultimate',p.pattern[0],'cleave'];
}
function shiftEnemy(b,dir,step){const old=b.e,p=fighterBounds(add(old,dir,step),b,'enemy');if(!b.obstacles.some(o=>nearD(p,o)<o.r+10)&&nearD(p,old)>.01){b.e=p;return true}if(!b.duel){const q=fighterBounds(add(old,{x:-dir.y,y:dir.x},step),b,'enemy');if(!b.obstacles.some(o=>nearD(q,o)<o.r+10)&&nearD(q,old)>.01){b.e=q;return true}}return false}
function enemyAI(b,dt){
 if(b.dummy==='target'||b.dummy==='tag'||guideEnemy(b,dt))return;
 advanceBossPhase(b);const p=enemyProfile(b),phase=b.boss?b.phase:1,phaseData=b.boss?bossPhases[phase-1]:null;
 if(b.enemyAct){let a=b.enemyAct;
  if(b.t>=a.end){if(a.type==='wind'){enemyHit(b,a);const recovery=a.recovery??(phaseData?.recovery||.60);b.enemyAct={type:'recover',end:b.t+recovery,backstep:a.backstep||0};b.eNext=Math.max(b.eNext,b.t+recovery+(a.gap??p.gap))}
  else b.enemyAct=null}
  else if(a.type==='recover'&&a.backstep>0){const step=Math.min(a.backstep,dt*86);shiftEnemy(b,unit(b.h,b.e),step);a.backstep-=step}
  return
 }
 if(b.t<b.eNext)return;
 const pattern=enemyPattern(b,p),index=(b.enemyCount||0)%pattern.length,move=pattern[index],m=enemyMoves[move];
 const d=nearD(b.h,b.e),reach=m.reach,pace=p.speed*(phaseData?.speed||1);
 // Ranged fighters try to preserve room, but will still fight in a corner.
 const rangedMove=['arrow','volley','bolt'].includes(move);
 if(rangedMove&&p.keep&&d<p.keep&&shiftEnemy(b,unit(b.h,b.e),dt*pace*.82))return;
 if(d>reach){shiftEnemy(b,unit(b.e,b.h),dt*pace);return}
 b.enemyCount=(b.enemyCount||0)+1;
 const scoutTarget=!!b.escort&&b.enemyCount%3===0&&(!b.guardianEscort||phase>=2),target=scoutTarget?b.scout:b.h;
 const ultimate=!!m.ultimate,heavy=!!m.heavy,wind=scoutTarget?1.45:ultimate?1.45:m.wind*(phase===1&&b.boss?1.12:phase===2?.78:1);
 const recovery=ultimate?1.85:m.recovery*(b.boss&&phase===2?.73:1),gap=p.gap*(b.boss&&phase===2?.62:1);
 if(m.guard||b.boss&&phase===1&&index===0)b.eGuardUntil=b.t+wind;
 b.enemyAct={type:'wind',move,heavy,ultimate,height:b.duel?m.height:'mid',target:scoutTarget?'scout':'hero',targetPos:{...target},radius:scoutTarget?43:m.radius,power:m.power*(b.boss&&phase===2?1.06:1),start:b.t,end:b.t+wind,recovery,gap,backstep:!b.boss&&p.retreat&&index===pattern.length-1?p.retreat:0,label:ultimate?'BOSS ULTIMATE':scoutTarget?'CREW TARGETED':m.label};
 b.escortThreat=scoutTarget;fx(heavy?'boss':'guard');
}
function simulate(t){
 let b=battle;if(!active()){last=t;return}let dt=Math.min(.085,Math.max(0,(t-(last||t))/1000));last=t;if(b.combo){tickCombo(b);return}if(paused())return;if(b.freeze>0){b.freeze=Math.max(0,b.freeze-dt);return}let hx=b.h.x,ex=b.e.x;b.t+=dt;b.elapsed+=dt;posture(b);
 if(input.b!==null&&performance.now()-input.b>=180&&(!b.duel||!b.attack||b.t>=b.attack.impact))b.guard=true;else if(b.guardUntil&&b.t>b.guardUntil){b.guard=false;b.guardUntil=0}
 if(input.a!==null&&performance.now()-input.a>480&&!b.attack)b.charging=true;
 if(b.dash){b.velocity={x:0,y:0};b.h=fighterBounds(add(b.h,b.dash.dir,dt*265),b);if(b.t>=b.dash.end)b.dash=null}
 else if(input.x||!b.duel&&input.y){b.approach=null;b.walkTarget=null;moveArena(input.x,input.y,dt,b)}
 else if(b.approach){let action=b.approach,w=wp(action.special),reach=w.range+(action.special?.id==='shard'?22:0);if(b.t>action.until){b.approach=null;report(b,'Could not reach — move with D-pad')}else if(nearD(b.h,b.e)<=reach+w.move*.6){b.approach=null;attack(action.charged,action.special,action.move)}else{let dir=unit(b.h,b.e),old={...b.h};moveArena(dir.x,dir.y,dt,b);if(nearD(old,b.h)<.01)moveArena(-dir.y,dir.x,dt,b)}}
 else if(b.walkTarget){b.walkTarget=fighterBounds(b.walkTarget,b);let d=nearD(b.h,b.walkTarget);if(d<5){b.walkTarget=null;b.velocity={x:0,y:0}}else{let dir=unit(b.h,b.walkTarget);moveArena(dir.x,dir.y,dt,b)}}else moveArena(0,0,dt,b)
 if(b.queuedAttack&&b.t>=b.next&&!b.attack&&!b.dash){let a=b.queuedAttack;b.queuedAttack=null;if(b.t<=a.until)requestAttack(a.charged,a.special,a.move)}
 if(b.guard)b.stamina=Math.max(0,b.stamina-dt*9);else if(!b.attack&&input.a===null)b.stamina=Math.min(100,b.stamina+dt*(22+(s.attributes?.endurance||0)*1.5));
 if(b.attack){let a=b.attack;if(!a.hit&&!a.w.projectile){let total=a.w.move*(a.charged?1.2:1),p=clamp((b.t-a.start)/(a.impact-a.start),0,1),dist=total*p*p-(a.lungeDone||0);if(dist>0){let next=fighterBounds(add(b.h,a.aim,dist),b);if(!b.obstacles.some(o=>nearD(next,o)<o.r+8))b.h=next;a.lungeDone=(a.lungeDone||0)+dist}}resolveAttack(b,b.attack);if(b.t>=b.attack.end)b.attack=null}
 for(let p of b.bolts){let step=dt*(p.attack.special?.id==='gust'?310:p.attack.special?.id==='flare'?250:350);p.p=add(p.p,p.dir,step);p.distance+=step;if(nearD(p.p,b.e)<23){heroDamage(b,p.attack);p.distance=999}}
 b.bolts=b.bolts.filter(p=>p.distance<p.attack.w.range&&p.p.x>0&&p.p.x<480&&p.p.y>45&&p.p.y<300);
 enemyAI(b,dt);guideTick(b,dt);b.hVelocity=dt?(b.h.x-hx)/dt:0;b.eVelocity=dt?(b.e.x-ex)/dt:0;b.escortThreat=b.enemyAct?.target==='scout'&&b.enemyAct.type==='wind';
 if(b.members.length){for(let [i,m] of b.members.entries()){let target=b.order==='protect'?(b.escort?b.scout:b.h):b.e,dir=unit(m,target),d=nearD(m,target);if(d>44)m.x+=dir.x*dt*65,m.y+=dir.y*dt*65;if(b.t>=m.at){m.at=b.t+2.3-i*.12;if(b.order!=='protect'&&nearD(m,b.e)<70){let damage=3+(PARTY[m.id].atk||0)+(s.chapter2.trust[m.id]||0);damage=damageEnemy(b,damage);floatText('-'+damage,'enemy','#9ec9c9');m.swing=b.t+.24}else if(b.order==='protect'&&m.id==='rock'&&fighterHP(b)<fighterStats(b).hp){setFighterHP(b,fighterHP(b)+2)}}}}
 b.remnants=(b.remnants||[]).filter(m=>m.until>b.t);for(let id of tagReserves(b))b.fighters[id].stamina=Math.min(100,b.fighters[id].stamina+dt*12);if(fighterHP(b)<=0&&b.hp>0&&(!b.escort||b.escortHP>0)){const next=tagReserves(b)[0];if(next)swapFighter(b,next,true)}
 if(b.t-liveUI>.13||b.t<liveUI){liveUI=b.t;hud(b)}
 if(b.hp<=0&&fighterHP(b)>0&&b.waveQueue?.length&&nextWave(b))return;
 if(b.hp<=0||fighterHP(b)<=0||b.escort&&b.escortHP<=0){clean();if(b.dummy){finishDummy(b.hp<=0?'win':'loss');return}if(b.practice){finishPractice(b.hp<=0);return}if(b.hp<=0&&(fighterHP(b)>0||tagReserves(b).length)&&(!b.escort||b.escortHP>0)){if(s.hp<=0)s.hp=1;finishBattle('win');}else finishBattle('loss')}
}
function finishDummy(result){
 const b=battle;if(!b||b.done)return;b.done=true;b.result=result;b.rewards={items:{},xp:0,gold:0,skillXP:0,points:0};const saved=s.arenaSnapshot;if(saved){s.hp=saved.hp;s.mp=saved.mp;delete s.arenaSnapshot}clean();renderAll();safeSave();
}
function dummyMenu(){
 if(battle)return;openModal('<div class="eyebrow">BRIDGE FOUR · PRACTICE YARD</div><h2>Training dummy</h2><p>Practice turn-based combat safely. No XP, currency, quest progress, health or supplies are gained or lost. A trial crew member is available for formation practice.</p><div class="choice-stack"><button data-drill="target"><b>Weapon practice</b> · stationary target</button><button data-drill="tag"><b>Two-fighter formation practice</b> · companion commands</button><button data-drill="boss"><b>Boss simulation</b> · three phases and guarding</button></div><button id="dummyCancel" class="quiet wide">Leave</button>');$$('[data-drill]').forEach(el=>el.onclick=()=>{let mode=el.dataset.drill;closeModal();startDummy(mode)});$('#dummyCancel').onclick=closeModal;
}
function startDummy(mode){
 if(battle||!['target','tag','boss'].includes(mode))return;const hp=s.hp,mp=s.mp;s.arenaSnapshot={hp,mp};s.hp=stats().hp;s.mp=stats().mp;
 startBattle({id:'practice-dummy-'+mode,type:'enemy',enemy:'bandit',random:true,dummy:mode,boss:mode==='boss'});if(!battle){s.hp=hp;s.mp=mp;delete s.arenaSnapshot}
}
const baseRewards=renderBattleRewards;renderBattleRewards=function(){
 let b=battle;if(!b?.dummy)return baseRewards();let el=$('#battleRewards');el.hidden=!b.done;if(!b.done)return;
 el.innerHTML='<div class="eyebrow">PRACTICE COMPLETE</div><div class="reward-totals"><div><strong>'+b.hits+'</strong><small>Hits</small></div><div><strong>'+b.totalDamage+'</strong><small>Damage</small></div><div><strong>'+b.tags+'</strong><small>Assists</small></div>'+(b.boss?'<div><strong>'+b.phase+'/3</strong><small>Phases reached</small></div>':'')+'</div><p>All campaign resources and progress restored. The dummy is ready for another drill.</p>';
};
function finishPractice(won){let b=battle,wasTrained=s.chapter1.trained;b.done=true;b.result=won?'win':'loss';s.hp=b.practiceHP??s.arenaSnapshot?.hp??s.hp;s.mp=b.practiceMP??s.arenaSnapshot?.mp??s.mp;delete s.arenaSnapshot;s.chapter1.trained=s.chapter1.trained||won;s.combatLessons=Math.max(1,s.combatLessons||0);b.rewards={items:{},xp:0,gold:0,skillXP:0};if(won&&!wasTrained&&!b.entity?.replayGuide){s.gold+=12;b.rewards.gold=12;addItem('potion',1);b.rewards.items.potion=1;log('Training complete. Gaz’s crew trusts your spear.');}renderAll();safeSave()}
const baseFinish=finishBattle;finishBattle=function(result){let b=battle;if(b.dummy){finishDummy(result);return}clean();let shardDrop=false;if(result==='win'&&!b.guild){s.combatLessons=(s.combatLessons||0)+1;if(b.entity?.chapterTrial){s.chapter1[b.entity.chapterTrial]=true;log('Trial cleared: '+b.enemy.name);}shardDrop=!!b.enemy.shard&&Math.random()<.65}if(!b.guild)advanceClock(Math.max(8,Math.floor((b.elapsed||5)/4)),false);let escort=b.escort;if(b.guardianEscort){b.escort=false;if(result==='win'&&b.escortHP>0){s.chapter1.alignment++;log('Protected the surviving bridgeman against the guardian.')}}baseFinish(result);if(b.guardianEscort)b.escort=escort;if(shardDrop){rewardItem(b.rewards,'shardblade');log('Recovered a Shardblade from the deserter.');renderBattleRewards();safeSave()}};
const originalBattle=startBattle;startBattle=function(e){if(e.storyBoss&&!s.syl&&!(s.chapter1.trialA&&s.chapter1.trialB&&s.chapter1.rescued)){toast('Clear both trial chambers and help the wounded crew.');return}audio.cancelVoice();resetWorldInput();originalBattle(e)};
const comboSymbols={right:'→',left:'←',up:'↑',down:'↓',a:'A',b:'B'};
function crewAvailable(b){return !!(b?.assistPool?.length&&b.enemyAct?.type==='wind'&&b.enemyAct.ultimate&&b.t>=(b.crewSpecialNext||0))}
function crewMitigate(b,a,damage){if(a.ultimate&&b.crewShieldUntil>b.t){b.crewShieldUntil=0;b.crewGuarded=true;floatText('CREW SHIELD','hero','#a8efe5');return Math.max(1,Math.ceil(damage*.25))}return damage}
function beginCombo(kind){
 const b=battle;if(!active()||b.combo)return;
 if(kind==='syl'&&(fighterId(b)!=='kaladin'||!s.syl||s.equip.weapon!=='sylspear'||s.mp<8||b.t<(b.sylNext||0)||b.stamina<wp().cost||b.attack||b.t<b.next||b.dash)){report(b,'Syl needs 8 SL, stamina and recovery');return}
 if(kind==='crew'&&!crewAvailable(b)){report(b,'Crew shield is available during a boss ultimate');return}
 const seq=kind==='syl'?['right','a','up']:['down','b','left'];
 b.combo={kind,seq,index:0,deadline:performance.now()+3500};
 openModal('<div class="eyebrow">TIMED SPECIAL</div><h2>'+(kind==='syl'?'Syl · Radiant surge':'Bridge Four · Shield wall')+'</h2><p>Tap the three inputs in order before time runs out. Combat is briefly paused.</p><div id="comboSequence" class="combo-sequence">'+seq.map((v,i)=>'<span data-combo-step="'+i+'">'+comboSymbols[v]+'</span>').join('')+'</div><progress id="comboTimer" max="3500" value="3500"></progress><p id="comboTime">3.5 s remaining</p><div class="combo-keys">'+Object.keys(comboSymbols).map(k=>'<button data-combo-key="'+k+'" aria-label="'+k+'">'+comboSymbols[k]+'</button>').join('')+'</div><button id="comboCancel" class="quiet wide">Cancel</button>');
 $$('[data-combo-key]').forEach(el=>el.onclick=()=>comboInput(el.dataset.comboKey));$('#comboCancel').onclick=()=>endCombo(false,'Cancelled');
}
function endCombo(success,reason='Sequence missed'){
 let b=battle,q=b?.combo;if(!q)return;b.combo=null;closeModal();
 if(!success){if(q.kind==='syl')b.sylNext=b.t+2;else b.crewSpecialNext=b.t+2;report(b,reason,1.5);return}
 if(q.kind==='syl'){s.mp-=8;b.sylNext=b.t+12;b.radiantUntil=b.t+7;b.radiantStart=b.t;requestAttack(false,{id:'shard',factor:2.15,syl:true});floatText('RADIANT SURGE','hero','#c6faff');fx('magic')}
 else{b.crewShieldUntil=b.t+3;b.crewSpecialNext=b.t+8;report(b,'Shield wall ready · ultimate damage reduced by 75%',1.8);fx('guard')}
}
function tickCombo(b){let q=b.combo;if(!q)return;if($('#modal').hidden){endCombo(false,'Sequence cancelled');return}let remaining=Math.max(0,q.deadline-performance.now());if(!remaining){endCombo(false,'Time ran out');return}let meter=$('#comboTimer'),label=$('#comboTime');if(meter)meter.value=remaining;if(label)label.textContent=(remaining/1000).toFixed(1)+' s remaining'}
function comboInput(key){let b=battle,q=b?.combo;if(!q)return false;if(performance.now()>=q.deadline){endCombo(false,'Time ran out');return true}if(key!==q.seq[q.index]){endCombo(false,'Wrong input — sequence missed');return true}q.index++;let el=$('[data-combo-step="'+(q.index-1)+'"]');if(el)el.classList.add('complete');fx('click');if(q.index===q.seq.length)endCombo(true);return true}
function tactics(){let b=battle;if(!active())return;clean();let list=skillActions.filter(a=>(fighterId(b)==='kaladin'||['heal','aidcrew','intercept'].includes(a.id))&&!['attack','guard','run'].includes(a.id)&&(!a.escort||b.escort)&&(!a.ideal||s.chapter2.ideal)&&(!a.bond||syltier()>=a.bond)&&(!a.skill||rankOf(a.skill)>0&&(!a.kind||a.kind!=='flame'||s.syl)));
 if(fighterId(b)==='kaladin'&&ITEMS[s.equip.weapon]?.shard){list.unshift({id:s.equip.weapon==='sylspear'?'gust':'flare',name:s.equip.weapon==='sylspear'?'Wind gust':'Shard flare',mp:7,note:'7 SL · ranged energy projectile'});list.unshift(s.equip.weapon==='sylspear'?{id:'sylcombo',name:'Syl · Radiant surge',mp:8,note:'8 SL · timed strike + 7s power-up'}:{id:'shard',name:'Shard strike',note:wp().cost+' stamina · armour-piercing surge'});}if(b.assistPool?.length)list.unshift({id:'assist',name:'Crew assist',note:'Call a companion briefly'});if(crewAvailable(b))list.unshift({id:'crewcombo',name:'Crew shield wall',note:'Timed defence against the boss ultimate'});
 openModal('<div class="eyebrow">PAUSED · TACTICS</div><h2>Battle orders</h2><p>Choose an ability, stance or crew order. Combat is paused while this menu is open.</p>'+(b.duel?'<details class="duel-help"><summary>Directional attacks</summary><p>→ + A: advancing strike · ↓ + A: low sweep · ↑ then A: aerial strike · in air ↓ + A: dive · crouch then ↑ + A: rising strike. Hold B to guard; use ↓ + B against low attacks.</p></details>':'')+'<div class="choice-stack">'+list.map(a=>'<button data-tech="'+a.id+'" '+((a.mp&&s.mp<a.mp)||['heal','aidcrew'].includes(a.id)&&!s.bag.potion&&!b.dummy&&!b.practice&&!b.entity?.recruitTrial?'disabled':'')+'><b>'+a.name+'</b> · '+a.note+'</button>').join('')+'</div><h3>Stance</h3><div class="shop-tabs">'+Object.entries(stances).filter(([k])=>k==='balanced'||s.level>=2||s.chapter1.trained).map(([k,v])=>'<button data-stance="'+k+'" '+(b.stance===k?'class="selected"':'')+'>'+v.name+'</button>').join('')+'</div>'+(b.assistPool?.length?'<h3>Crew orders</h3><div class="shop-tabs"><button data-order="focus">Focus fire</button><button data-order="protect">Protect</button></div>':'')+'<button id="arenaEscape" class="quiet wide">Retreat</button><button id="arenaResume" class="primary wide">Resume</button>');
 $$('[data-tech]').forEach(el=>el.onclick=()=>{let id=el.dataset.tech;closeModal();ability(id)});$$('[data-stance]').forEach(el=>el.onclick=()=>{b.stance=el.dataset.stance;closeModal()});$$('[data-order]').forEach(el=>el.onclick=()=>{b.order=el.dataset.order;closeModal()});$('#arenaResume').onclick=closeModal;$('#arenaEscape').onclick=()=>{closeModal();if(b.dummy){finishDummy('escape');return}if(b.practice){finishPractice(false);return}finishBattle('escape')};
}
function ability(id){let b=battle;if(!active())return;let a=fighterStats(b);if(id==='assist'){assistMenu();return}else if(id==='gust'||id==='flare'){if(fighterId(b)==='kaladin'&&ITEMS[s.equip.weapon]?.shard&&s.mp>=7&&b.stamina>=wp({id}).cost&&b.t>=b.next&&!b.attack&&!b.dash){s.mp-=7;requestAttack(false,{id,factor:1.36});}else report(b,'Need 7 SL, stamina and weapon recovery');return}else if(id==='sylcombo'){beginCombo('syl');return}else if(id==='crewcombo'){beginCombo('crew');return}else if(id==='heal'){if(b.dummy||b.practice||!!b.entity?.recruitTrial||takeItem('potion')){setFighterHP(b,fighterHP(b)+30);fx('heal')}}else if(id==='aidcrew'){if(b.escort&&(b.dummy||b.practice||!!b.entity?.recruitTrial||takeItem('potion'))){b.escortHP=Math.min(60,b.escortHP+25);b.crewAided=true;fx('heal')}}else if(id==='intercept'){b.intercept=true;b.crewGuarded=true;floatText('INTERPOSE','hero','#eee2a5')}else if(id==='protectlash'&&s.mp>=6){s.mp-=6;b.protectiveCharges=2;fx('magic')}else if(id==='sylmend'&&fighterId(b)==='kaladin'&&s.mp>=8){s.mp-=8;s.hp=Math.min(a.hp,s.hp+25);fx('heal')}else if(id==='shard'&&fighterId(b)==='kaladin'&&ITEMS[s.equip.weapon]?.shard&&b.stamina>=wp().cost){requestAttack(false,{id:'shard',factor:1.9})}else{let k=SKILL_ATTACKS[id]||id==='sylwind'&&{mp:10,base:2.1,per:0,skill:'power'};if(k&&s.mp>=k.mp&&b.t>=b.next&&!b.attack&&!b.dash&&b.stamina>=wp().cost){s.mp-=k.mp;requestAttack(false,{id,factor:k.base+k.per*rankOf(k.skill)})}}hud(b)}
const oldUpdate=updatePad;updatePad=function(){oldUpdate();if(active()&&$('#modal').hidden){$('#aLabel').textContent='Attack';$('#bLabel').textContent=battle.duel?'Block':'Dodge / guard';$('#controllerMode').textContent=battle.duel?'DUEL · ↑ JUMP · ↓ CROUCH':'PRECISION COMBAT'}};
const aPad=$('#aPad'),bPad=$('#bPad'),aClick=aPad.onclick,bClick=bPad.onclick,selectClick=$('#selectPad').onclick;
let lastA=0,lastB=0;
aPad.onclick=()=>{if(battle?.combo){if(performance.now()-lastA>260)comboInput('a');return}if(active()&&$('#modal').hidden){if(performance.now()-lastA>260||!lastA)requestAttack(false);return}return aClick()};
bPad.onclick=()=>{if(battle?.combo){if(performance.now()-lastB>260)comboInput('b');return}if(active()&&$('#modal').hidden){if(performance.now()-lastB>260||!lastB){if(battle.duel)raiseDuelGuard(battle,.3);else defend(false)}return}return bClick()};
$('#startPad').onclick=()=>{if(active()&&$('#modal').hidden)tactics();else oldMenu()};
$('#selectPad').onclick=()=>{if(active()&&$('#modal').hidden)tactics();else if(active()&&!$('#modal').hidden){padMove(0,1)}else selectClick()};
function pressA(){if(!active()||paused())return;input.a=performance.now();input.aMove=currentMove(battle);battle.charging=false}
function releaseA(){if(input.a===null)return;let duration=performance.now()-input.a;let move=currentMove(battle);if(move==='normal'&&input.aMove)move=input.aMove;input.a=null;input.aMove=null;if(active()){battle.charging=false;requestAttack(duration>=480,null,move)}}
function pressB(){if(!active()||paused())return;input.b=performance.now();if(battle.duel){raiseDuelGuard(battle,.3);return}battle.approach=null;battle.walkTarget=null;let a=battle.enemyAct;if(a?.type==='wind'&&a.end-battle.t<=.30)defend(false)}
function releaseB(){if(input.b===null)return;let held=performance.now()-input.b;input.b=null;if(active()){if(battle.duel){battle.guard=held<200;battle.guardUntil=battle.t+(held<200?.18:0);return}let was=battle.guard;battle.guard=false;if(!was&&held<230&&battle.parryUntil<=battle.t)defend(false)}}
function capture(el,e){try{if(e.pointerId!=null&&el.setPointerCapture)el.setPointerCapture(e.pointerId)}catch{}}
function bindPad(el,key,down,up){let engaged=false,stamp=()=>{if(key==='a')lastA=performance.now();else lastB=performance.now()};let begin=e=>{if(battle?.combo){stamp();if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();comboInput(key);return}if(!active()||paused())return;engaged=true;stamp();if(e.cancelable)e.preventDefault();capture(el,e);down()};let end=e=>{if(!engaged)return;engaged=false;stamp();if(active())up()};let cancel=()=>{if(!engaged)return;engaged=false;input[key]=null;if(battle){if(key==='a')battle.charging=false;else battle.guard=false}};
 if(window.PointerEvent){el.addEventListener('pointerdown',begin,{capture:true});el.addEventListener('pointerup',end);el.addEventListener('pointercancel',cancel);el.addEventListener('lostpointercapture',cancel)}
 else{el.addEventListener('touchstart',begin,{passive:false});el.addEventListener('touchend',end);el.addEventListener('touchcancel',cancel);el.addEventListener('mousedown',begin);el.addEventListener('mouseup',end)}
}
bindPad(aPad,'a',pressA,releaseA);bindPad(bPad,'b',pressB,releaseB);
$$('[data-pad]').forEach(el=>{
 let d=el.dataset.pad.split(',').map(Number),token=el.dataset.pad;
 let begin=e=>{if(battle?.combo){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();comboInput(d[0]>0?'right':d[0]<0?'left':d[1]<0?'up':'down');return}if(!active()||paused())return;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();capture(el,e);padDirs.set(token,d);keyboardDir();battle.approach=null;battle.walkTarget=null;/* movement integrates on the next animation frame */};
 let end=()=>{padDirs.delete(token);keyboardDir()};
 el.addEventListener('pointerdown',begin,{capture:true});for(let ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,end);
 if(!window.PointerEvent){el.addEventListener('touchstart',begin,{passive:false,capture:true});el.addEventListener('touchend',end);el.addEventListener('touchcancel',end)}
});
cv.addEventListener('click',e=>{if(!active()||paused())return;let r=cv.getBoundingClientRect();if(r.width&&r.height){let b=battle;b.walkTarget=fighterBounds({x:(e.clientX-r.left)*480/r.width,y:(e.clientY-r.top)*312/r.height},b);b.approach=null;report(b,'Moving',.5)}});
const dirs={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
function keyboardDir(){let x=0,y=0,previousY=input.y;for(let k of keys)if(dirs[k]){x+=dirs[k][0];y+=dirs[k][1]}for(let d of padDirs.values()){x+=d[0];y+=d[1]}input.x=clamp(x,-1,1);input.y=clamp(y,-1,1);if(active()&&!paused())posture(battle,previousY)}
window.addEventListener('keydown',e=>{if(battle?.combo){let k=e.key.toLowerCase(),v=({arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'a',' ':'a',enter:'a',b:'b',shift:'b'})[k];if(v){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)comboInput(v);return}if(k==='escape'){e.preventDefault();e.stopImmediatePropagation();endCombo(false,'Cancelled');return}}if(!active()||paused())return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(dirs[k]||[' ','Enter','e','b','Shift','Escape','Tab'].includes(k)){e.preventDefault();e.stopImmediatePropagation();if(dirs[k]){keys.add(k);keyboardDir()}else if(!e.repeat){if([' ','Enter','e'].includes(k))pressA();else if(k==='b'||k==='Shift')pressB();else tactics()}}},true);
window.addEventListener('keyup',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(!active())return;if(dirs[k]){keys.delete(k);keyboardDir()}else if([' ','Enter','e'].includes(k))releaseA();else if(k==='b'||k==='Shift')releaseB()},true);
const oldDraw=drawBattle;
let arenaTilesReady=false,arenaHeroReady=false,arenaEnemyReady=false;const terrainArt=new Image();terrainArt.onload=()=>{arenaTilesReady=true};terrainArt.src='assets/terrain-atlas.webp';
const orthoHero=new Image();orthoHero.onload=()=>{arenaHeroReady=true};orthoHero.src='assets/walking.webp';
function ring(c,x,y,rx,ry,col,fill=false){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=1;c.stroke()}}
function person(c,p,kind,face,tint=null,size=1){
 c.save();if(tint)c.filter=tint;
 if(kind==='hero'&&wp().label==='Spear'&&arenaHeroReady&&orthoHero.naturalWidth){let col=0,row=face.y>.4?0:face.y<-.4?3:face.x<0?1:2;let sw=orthoHero.naturalWidth/4,sh=orthoHero.naturalHeight/4;col=Math.floor(performance.now()/180)%4;c.drawImage(orthoHero,col*sw,row*sh,sw,sh,p.x-24*size,p.y-53*size,48*size,59*size)}
 else{c.translate(p.x,p.y);c.scale(1.65*size,1.65*size);miniPerson(c,0,0,kind,[Math.sign(face.x),Math.sign(face.y)],0);c.restore();return}
 c.restore();
}
const atlas=new Image();atlas.onload=()=>{arenaEnemyReady=true};atlas.src='assets/combat-sprites.webp';const cut={brute:[858,512,678,512],wolf:[985,0,551,500],bandit:[505,0,480,500],skeleton:[0,512,428,512],wraith:[428,512,430,512]};
function drawPracticeDummy(c,x,y,size=1,flash=false){
 c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha=flash?.65:1;
 c.fillStyle='#412c21';c.fillRect(-2,-28,4,30);c.fillRect(-15,-3,30,4);c.fillStyle='#a9844a';c.fillRect(-12,-24,24,5);c.fillStyle='#b99a5c';c.fillRect(-9,-28,18,18);c.fillStyle='#e1c286';c.fillRect(-7,-26,14,4);c.fillStyle='#805e39';c.fillRect(-8,-19,16,3);c.fillRect(-5,-34,10,7);c.fillStyle='#d7b76c';c.fillRect(-4,-35,8,6);c.strokeStyle='#614628';c.lineWidth=1.2;c.strokeRect(-9,-28,18,18);c.strokeRect(-5,-35,10,8);c.fillStyle='#c05045';c.beginPath();c.arc(0,-19,3.8,0,Math.PI*2);c.fill();c.restore()
}
window.BridgeDummyArt=drawPracticeDummy;
function activePerson(c,b,p,face,t,size=1.16){
 let id=fighterId(b);
 if(id==='kaladin')person(c,p,'hero',face,b.hurt>b.t?'brightness(1.6)':radiant(b)?'brightness(1.22) saturate(1.2)':null,size);
 else person(c,p,'party',face,b.hurt>b.t?'brightness(1.6)':CREW_LOADOUT[id].tint,size);
}
function radiantFX(c,b,x,y,t,scale=1){
 if(!radiant(b))return;const left=b.radiantUntil-b.t,z=Math.max(0,Math.min(1,left)),pulse=.84+Math.sin(t/115)*.13;
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=z;
 // A tall blue-white Stormlight mantle, not a recoloured enemy sprite.
 const g=c.createRadialGradient(x,y-48*scale,5,x,y-54*scale,81*scale);g.addColorStop(0,'#d5fbffbf');g.addColorStop(.26,'#79e6ff8c');g.addColorStop(.62,'#55c8ff45');g.addColorStop(1,'#49bbff00');c.fillStyle=g;c.fillRect(x-83*scale,y-142*scale,166*scale,166*scale);
 c.shadowColor='#7fe8ff';c.shadowBlur=13*scale;
 for(let side of [-1,1])for(let i=0;i<5;i++){let shift=Math.sin(t/140+i*1.4)*4*scale,base=side*(17+i*5)*scale;c.strokeStyle=i%2?'#b3edff9a':'#48cfffbe';c.lineWidth=(i%2?1.6:2.8)*scale;c.beginPath();c.moveTo(x+base,y-3*scale);c.quadraticCurveTo(x+base+side*17*scale+shift,y-37*scale,x+base+side*9*scale,y-56*scale);c.quadraticCurveTo(x+base+side*18*scale,y-71*scale,x+base+shift,y-(83+i*5)*scale);c.stroke()}
 for(let j=0;j<21;j++){let ang=t/370+j*2.39,rad=(23+(j%5)*8)*scale,xx=x+Math.cos(ang)*rad,yy=y-42*scale+Math.sin(ang)*rad*.9;c.strokeStyle=j%3?'#7ddfff':'#f5ffff';c.lineWidth=j%3?1:2;c.beginPath();c.moveTo(xx,yy+8*scale);c.lineTo(xx+Math.sin(ang)*5*scale,yy-9*scale);c.stroke()}
 c.restore();ring(c,x,y+3,38*scale,10*scale,'#89eaff');ring(c,x,y+3,28*scale,7*scale,'#e1ffff');
 if(b.t-b.radiantStart<.4){c.save();c.globalAlpha=.30*(1-(b.t-b.radiantStart)/.4);c.fillStyle='#cbf8ff';c.fillRect(0,0,480,312);c.restore()}
}
function radiantSpear(c,b,x,y,t,duel=false){if(!radiant(b))return;c.save();c.globalCompositeOperation='screen';c.globalAlpha=Math.min(1,b.radiantUntil-b.t);c.shadowColor='#48defe';c.shadowBlur=18;c.strokeStyle='#a4f3ff';c.lineWidth=3.5;c.lineCap='round';
 let face=duel?{x:1,y:0}:b.face;let from=duel?{x:x-54,y:y-41}:{x:x-face.x*17,y:y-18-face.y*12},to=duel?{x:x+50,y:y-92}:{x:x+face.x*37,y:y-18+face.y*12};
 c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke();c.shadowBlur=7;c.strokeStyle='#e8ffff';c.lineWidth=1.35;c.stroke();
 c.fillStyle='#d4ffff';c.beginPath();c.arc(to.x,to.y,3+Math.sin(t/80)*.9,0,Math.PI*2);c.fill();c.restore()
}
function drawMagicBolt(c,bolt,sideView=false,y=DUEL_Y){
 let special=bolt.attack.special?.id;if(special!=='gust'&&special!=='flare')return false;
 let x=bolt.p.x,yy=sideView?y-58:bolt.p.y-10,wind=special==='gust';c.save();c.shadowBlur=12;c.shadowColor=wind?'#a5f0ff':'#ffbe6f';c.fillStyle=wind?'#c3faff':'#ffad4d';c.strokeStyle=wind?'#c5f6ff':'#fff0ad';c.lineWidth=2.3;
 for(let i=0;i<3;i++){c.globalAlpha=.85-i*.22;c.beginPath();c.ellipse(x-bolt.dir.x*i*8,yy-bolt.dir.y*i*8,wind?12-i*2:8-i*2,wind?6-i:8-i*2,Math.atan2(bolt.dir.y,bolt.dir.x),0,Math.PI*2);wind?c.stroke():c.fill()}c.restore();return true
}
function enemyArt(b){if(b.dummy){drawPracticeDummy(ctx,b.e.x,b.e.y+6,1.75,b.eHurt>b.t);return}let k=b.enemy.kind,p=b.e,brute=k==='brute',tint=b.enemy.plate?'hue-rotate(95deg) saturate(.65)':b.enemy.shard?'hue-rotate(200deg)':b.enemy.tint||null;ctx.save();if(tint)ctx.filter=tint;if(b.eHurt>b.t)ctx.globalAlpha=.65;let image=cut[k];if(window.BridgeArt?.enemy(ctx,k,p.x,p.y+8,brute?105:k==='wolf'?62:73,{tint:tint||'',flash:b.eHurt>b.t,flip:p.x<b.h.x})){ctx.restore();return}if(image&&arenaEnemyReady&&atlas.naturalWidth){let scaleX=atlas.naturalWidth/1536,scaleY=atlas.naturalHeight/1024;let size=brute?96:k==='wolf'?56:66;ctx.drawImage(atlas,image[0]*scaleX,image[1]*scaleY,image[2]*scaleX,image[3]*scaleY,p.x-size/2,p.y-size*.80,size,size)}else person(ctx,p,'bandit',unit(p,b.h),null,1.25);ctx.restore()}
function drawArena(b,t){ctx.setTransform(cv.width/480,0,0,cv.height/312,0,0);let c=ctx;c.globalAlpha=1;c.filter='none';c.fillStyle='#39464d';c.fillRect(0,0,480,312);
 // textured walkable arena, clear of perspective ambiguity.
 if(!window.BridgeArt?.floor(c,isDungeon(s.zone))&&arenaTilesReady&&terrainArt.naturalWidth){let iw=terrainArt.naturalWidth/3,ih=terrainArt.naturalHeight/3;for(let y=45;y<312;y+=52)for(let x=0;x<480;x+=52){let col=isDungeon(s.zone)?0:0,row=isDungeon(s.zone)?1:0;c.drawImage(terrainArt,col*iw+4,row*ih+4,iw-8,ih-8,x,y,52,52)}}
 let g=c.createLinearGradient(0,0,0,312);g.addColorStop(0,'#0d1727');g.addColorStop(.2,'#10263c36');g.addColorStop(.8,'#0a152222');g.addColorStop(1,'#07131f');c.fillStyle=g;c.fillRect(0,0,480,312);
 c.strokeStyle='#9caaae77';c.lineWidth=1;c.strokeRect(field.l-5,field.t-5,field.r-field.l+10,field.b-field.t+10);
 for(let o of b.obstacles){ring(c,o.x,o.y+8,o.r+4,9,'#131b2299',true);c.fillStyle='#4a5459';c.beginPath();c.moveTo(o.x-o.r,o.y+8);c.lineTo(o.x-o.r*.7,o.y-12);c.lineTo(o.x+5,o.y-19);c.lineTo(o.x+o.r,o.y-7);c.lineTo(o.x+o.r,o.y+8);c.fill();c.strokeStyle='#8b9695';c.stroke()}
 if(b.enemyAct?.type==='wind'){let a=b.enemyAct,p=a.targetPos,progress=clamp((b.t-a.start)/(a.end-a.start),0,1);ring(c,p.x,p.y,a.radius,a.radius,'#d64c3e36',true);ring(c,p.x,p.y,a.radius,a.radius,'#ff765c');ring(c,p.x,p.y,a.radius*progress,a.radius*progress,'#ffad78');textPixel(c,a.label,p.x,p.y+a.radius+10,'#ffd0ad',9)}
 let w=wp();ring(c,b.h.x,b.h.y,w.range,w.range,'#e7cb86a0');if(b.charging)ring(c,b.h.x,b.h.y,16+Math.sin(t/85)*3,16,'#f4d998',true);
 let list=[{p:b.h,draw:()=>{ring(c,b.h.x,b.h.y+6,17,6,'#15222baa',true);radiantFX(c,b,b.h.x,b.h.y,t,.75);activePerson(c,b,b.h,b.face,t,1.16);radiantSpear(c,b,b.h.x,b.h.y,t);if(fighterId(b)!=='kaladin')textPixel(c,fighterName(),b.h.x,b.h.y+15,'#a7eee9',9)}},{p:b.e,draw:()=>{ring(c,b.e.x,b.e.y+6,b.enemy.kind==='brute'?36:22,8,'#121920bb',true);enemyArt(b)}}];for(let m of b.members)list.push({p:m,draw:()=>{person(c,m,'party',unit(m,b.e),null,.85);textPixel(c,PARTY[m.id].name,m.x,m.y+12,'#e2e6c9',8);if(m.swing>b.t)ring(c,m.x,m.y,24,18,'#b7e0e3')}});if(b.escort)list.push({p:b.scout,draw:()=>{person(c,b.scout,'party',{x:0,y:1},null,.8);textPixel(c,'SCOUT',b.scout.x,b.scout.y+12,'#a4ded6',8)}});list.sort((a,b)=>a.p.y-b.p.y).forEach(a=>a.draw());
 for(let m of b.remnants||[]){c.save();c.globalAlpha=clamp((m.until-b.t)/.9,0,1)*.65;person(c,m.p,m.id==='kaladin'?'hero':'party',b.face,m.tint==='none'?null:m.tint,1.1);c.restore();ring(c,m.p.x,m.p.y,25,20,'#9ce8dc');textPixel(c,m.label,m.p.x,m.p.y-38,'#a5eee4',8)}
 if(b.crewShieldUntil>b.t){for(let m of b.members)ring(c,m.x,m.y-12,27,32,'#a8efe5');ring(c,b.h.x,b.h.y-13,40,37,'#a8efe5')}
 if(b.guard||b.parryUntil>b.t||b.protectiveCharges>0)ring(c,b.h.x,b.h.y-13,26,34,b.parryUntil>b.t?'#b8ecff':'#f0d69c');
 if(b.attack){let a=b.attack,z=clamp((b.t-a.start)/(a.end-a.start),0,1),ang=Math.atan2(a.aim.y,a.aim.x);c.save();c.translate(b.h.x,b.h.y-10);c.rotate(ang);c.strokeStyle=a.special?.id==='shard'?'#b2efff':a.charged?'#ffdc94':'#ecf2e4';c.lineWidth=a.special?5:3;c.shadowBlur=8;c.shadowColor=c.strokeStyle;if(a.w.projectile){c.beginPath();c.arc(4,0,16,-1.4,1.4);c.stroke()}else if(a.w.arc<.9){c.beginPath();c.moveTo(7,0);c.lineTo(a.w.range*Math.sin(Math.PI*z)+12,0);c.stroke()}else{c.beginPath();c.arc(0,0,a.w.range*.82,-a.w.arc/2+z*.8,a.w.arc/2+z*.8);c.stroke()}c.restore()}
 for(let bolt of b.bolts){if(drawMagicBolt(c,bolt))continue;c.strokeStyle='#efcca0';c.lineWidth=2;c.beginPath();c.moveTo(bolt.p.x,bolt.p.y);c.lineTo(bolt.p.x-bolt.dir.x*15,bolt.p.y-bolt.dir.y*15);c.stroke()}
 if(fighterId(b)==='kaladin'&&s.syl&&!s.sylForm)drawSyl(c,b.h.x-22,b.h.y-32,t,.9);
 battleOverlay(b,t,c);
}
function battleOverlay(b,t,c){
 drawImpacts(c,b);c.fillStyle='#101e2de8';c.fillRect(8,8,205,48);c.fillRect(267,8,205,48);textPixel(c,fighterName().toUpperCase(),110,20,'#e4e1d1',10);textPixel(c,(b.waveTotal>1?b.waveIndex+'/'+b.waveTotal+' ':'')+b.enemy.name.toUpperCase().slice(0,22),369,20,'#f0dfc3',10);canvasBar(15,26,190,7,fighterHP(b),fighterStats(b).hp,'#70b698','HP '+fighterHP(b)+'/'+fighterStats(b).hp);canvasBar(275,26,189,7,b.hp,b.enemy.hp,'#d46966','HP '+b.hp+'/'+b.enemy.hp);textPixel(c,(radiant(b)?'RADIANT '+Math.ceil(b.radiantUntil-b.t)+'s':fighterId(b)==='kaladin'?'SL '+s.mp:ITEMS[combatWeaponId()]?.name)+'  ·  '+stances[b.stance].name.toUpperCase(),110,52,'#bde6fa',8);textPixel(c,b.boss?'P'+b.phase+' · '+bossPhases[b.phase-1].name+(b.armor?' · ARM '+b.armor:''):b.armor?'ARMOUR '+b.armor:enemyProfile(b).name.toUpperCase(),369,52,'#e6cfaa',8);
 b.floats=b.floats.filter(f=>t-f.start<1000);for(let f of b.floats){let p=f.side==='hero'?b.h:f.side==='scout'?b.scout:b.e,age=(t-f.start)/1000;textPixel(c,f.text,p.x,p.y-(b.duel?125:43)-age*24,f.color,12)}
 if(b.done){c.fillStyle='#091522a8';c.fillRect(0,0,480,312);textPixel(c,b.result==='win'?'VICTORY':b.result==='loss'?'PASSED OUT':'RETREATED',240,158,'#f1d597',24)}
}
function drawDuel(b,t){
 const c=ctx,y=DUEL_Y,w=b.attack?.w||wp();
 c.setTransform(cv.width/480,0,0,cv.height/312,0,0);c.globalAlpha=1;c.filter='none';
 c.fillStyle='#303e47';c.fillRect(0,0,480,312);
 if(!window.BridgeArt?.duelBackdrop(c)){
  const g=c.createLinearGradient(0,0,0,312);g.addColorStop(0,'#263e52');g.addColorStop(.63,'#5c747f');g.addColorStop(.64,'#414c4d');g.addColorStop(1,'#1a272e');c.fillStyle=g;c.fillRect(0,0,480,312);
 }
 if(!daylight()&&!isDungeon(s.zone)&&!b.guild){c.fillStyle='#0d20485c';c.fillRect(0,0,480,312)}
 const fade=c.createLinearGradient(0,0,0,312);fade.addColorStop(0,'#07111d71');fade.addColorStop(.4,'#09172800');fade.addColorStop(.75,'#0000');fade.addColorStop(1,'#07111ba8');c.fillStyle=fade;c.fillRect(0,0,480,312);
 // Telegraphs and weapon reach occupy the horizontal lane, rather than showing a misleading circle.
 const laneY=y+16,l=DUEL_LEFT,r=DUEL_RIGHT;
 c.fillStyle='#121a2784';c.fillRect(l,laneY-6,r-l,22);
 c.strokeStyle='#d6c29b58';c.lineWidth=1;c.beginPath();c.moveTo(l,laneY);c.lineTo(r,laneY);c.stroke();
 const end=Math.min(r,b.h.x+w.range+(b.attack?.special?.id==='shard'?22:0));c.strokeStyle='#e7cb86';c.lineWidth=2;c.beginPath();c.moveTo(b.h.x,laneY+7);c.lineTo(end,laneY+7);c.moveTo(end,laneY+3);c.lineTo(end,laneY+11);c.stroke();
 if(b.enemyAct?.type==='wind'){
  const a=b.enemyAct,progress=clamp((b.t-a.start)/(a.end-a.start),0,1),left=Math.max(l,a.targetPos.x-a.radius),right=Math.min(r,a.targetPos.x+a.radius);
  c.fillStyle='#ff4f4b54';c.fillRect(left,laneY-7,right-left,15);c.strokeStyle='#ff8a75';c.strokeRect(left,laneY-7,right-left,15);
  c.fillStyle='#ff977e99';c.fillRect(left,laneY+9,(right-left)*progress,3);
  textPixel(c,a.label+(a.height==='low'?' · JUMP / LOW BLOCK':a.height==='high'?' · DUCK / BLOCK':a.height==='overhead'?' · STAND BLOCK':''),240,y+44,'#ffd0ad',9);
 }else textPixel(c,'← → MOVE    ↑ JUMP    ↓ CROUCH',240,y+44,'#eee1c5',9);
 const hMotion=b.attack?Math.sin(Math.PI*clamp((b.t-b.attack.start)/(b.attack.end-b.attack.start),0,1)):0;
 const eMotion=b.enemyAct?.type==='wind'?-.055:b.enemyImpact?.until>b.t?.095:0;
 const air=airHeight(b),crouch=b.crouching&&!b.jump,hBob=Math.abs(b.hVelocity)>5?Math.sin(t/67)*3:Math.sin(t/350)*.6,eBob=Math.abs(b.eVelocity)>5?Math.sin(t/74)*2.7:Math.sin(t/370)*.8;
 const hX=b.h.x+(b.hurt>b.t?-5:0),eX=b.e.x+(b.eHurt>b.t?5:0),hY=y-air+hBob,eY=y-enemyAir(b)+eBob;
 ring(c,hX,y+2,31,7,'#0e151cb0',true);ring(c,eX,y+2,b.enemy.kind==='brute'?47:32,8,'#0e151cb0',true);
 radiantFX(c,b,hX,hY,t,1.6);const heroSpear=ITEMS[s.equip.weapon]?.shape==='spear',heroOptions={flash:b.hurt>b.t,tilt:.20*hMotion+clamp(b.hVelocity/620,-.14,.14)+(b.attack?.move==='dive'?.11:0),squash:crouch?.66:b.guard?.94:1,tint:radiant(b)?'brightness(1.35) saturate(1.2)':s.sylForm?'brightness(1.13) saturate(.9)':''};
 if(!window.BridgeArt?.fighter(c,'hero',hX,hY,138,135,heroOptions)){c.save();c.translate(hX,hY);if(crouch)c.scale(1,.66);sprite(c,0,0,'hero',1,1.95,b.guard?'guard':b.attack?'attack':Math.abs(b.hVelocity)>5||b.jump?'run':'idle',b.attack?hMotion:t/600,b.hurt>b.t);c.restore()}
 radiantSpear(c,b,hX,hY,t,true);
 for(let m of b.remnants||[]){let q=clamp((b.t-m.start)/.9,0,1),px=clamp(b.h.x-42+Math.sin(Math.PI*q)*23,DUEL_LEFT-9,DUEL_RIGHT-60);const opts={opacity:Math.min(1,Math.sin(Math.PI*q)*1.3),tint:m.tint||'hue-rotate(35deg)',tilt:.14};window.BridgeArt?.fighter(c,'hero',px,hY-4,102,107,opts);textPixel(c,m.label,px,hY-110,'#b4ffe7',9);if(m.kind==='shield')ring(c,b.h.x,hY-52,42,58,'#a5eee4')}
 if(b.escort){window.BridgeArt?.fighter(c,'hero',DUEL_LEFT+4,y-2,52,57,{tint:'saturate(.55) hue-rotate(35deg)',opacity:.92});textPixel(c,'SCOUT '+b.escortHP,DUEL_LEFT+25,y-64,'#bfe8de',8)}

 const kind=b.guild?(b.enemy.className==='warden'?'hero':b.enemy.className==='arcanist'?'wraith':'bandit'):b.enemy.kind;
 const tint=b.enemy.plate?'hue-rotate(95deg) saturate(.65)':b.enemy.shard?'hue-rotate(200deg)':b.guild?'hue-rotate(130deg) saturate(.65)':b.enemy.tint||'';
 const enOptions={flip:kind==='hero',flash:b.eHurt>b.t,tilt:eMotion+clamp(b.eVelocity/1000,-.06,.06),tint,squash:b.enemyAct?.type==='wind'&&b.enemyAct.height==='low'?.72:b.eGuardUntil>b.t?.95:1};
 if(b.dummy)drawPracticeDummy(c,eX,eY,3.3,b.eHurt>b.t);else if(!drawCreature(c,kind,eX,eY,155,145,enOptions)&&!window.BridgeArt?.fighter(c,({burrower:'wolf',drake:'wolf',stoneclaw:'brute',wisp:'wraith'})[kind]||kind,eX,eY,b.enemy.kind==='brute'?180:138,b.enemy.kind==='brute'?153:135,enOptions))sprite(c,eX,eY,b.enemy.kind,-1,b.enemy.kind==='brute'?2:1.95,b.enemyAct?.type==='wind'?'attack':Math.abs(b.eVelocity)>5?'run':'idle',t/600,b.eHurt>b.t);
 if(s.syl&&!s.sylForm)drawSyl(c,b.h.x-26,y-113,t,1.05);
 if(b.charging){ring(c,b.h.x,y-56,31+Math.sin(t/85)*3,55,'#f4d998');textPixel(c,'CHARGING',b.h.x,y-144,'#ffe4a4',9)}
 if(b.crewShieldUntil>b.t||b.guardAssistUntil>b.t)ring(c,b.h.x,hY-55,47,65,'#a5eee4');if(b.guard||b.parryUntil>b.t||b.protectiveCharges>0)ring(c,b.h.x,hY-(crouch?40:59),38,crouch?42:60,b.parryUntil>b.t?'#b8ecff':'#f0d69c');
 if(b.attack){
  const a=b.attack,z=clamp((b.t-a.start)/(a.end-a.start),0,1),power=Math.sin(Math.PI*z);
  c.save();c.strokeStyle=a.special?.id==='shard'?'#adf2ff':a.charged?'#ffdc94':'#fff3d4';c.lineWidth=a.charged?5:3;c.shadowBlur=9;c.shadowColor=c.strokeStyle;
  if(a.w.projectile){c.beginPath();c.arc(b.h.x+12,hY-60,16,-1.4,1.4);c.stroke()}
  else if(a.w.arc<.9){c.beginPath();c.moveTo(b.h.x+13,hY-(crouch?28:58));c.lineTo(Math.min(480,b.h.x+a.w.range*power+12),hY-(crouch?28:62)+(a.move==='dive'?air*.65:0));c.stroke()}
  else{c.beginPath();c.ellipse(b.h.x+20,hY-(crouch?25:58),a.w.range*.82,38,-.4,-a.w.arc/2+z*.75,a.w.arc/2+z*.75);c.stroke()}c.restore();
 }
 for(const bolt of b.bolts){if(drawMagicBolt(c,bolt,true,y))continue;c.strokeStyle='#f6d7af';c.lineWidth=2;c.beginPath();c.moveTo(bolt.p.x,y-60);c.lineTo(bolt.p.x-bolt.dir.x*17,y-60);c.stroke()}
 if(b.enemyImpact?.until>b.t){
  const a=b.enemyImpact,alpha=(a.until-b.t)/.24; c.save();c.globalAlpha=alpha;c.strokeStyle='#ffae87';c.lineWidth=3;c.beginPath();
  if(['arrow','volley','bolt'].includes(a.move)){c.strokeStyle=a.move==='bolt'?'#a9edff':'#ffda9d';c.moveTo(b.e.x,y-60);c.lineTo(a.targetPos.x,y-60)}else{c.ellipse(a.targetPos.x,y-51,27,41,.35,Math.PI*.8,Math.PI*2)}c.stroke();c.restore();
 }
 battleOverlay(b,t,c);
}
drawBattle=function(t){if(!battle)return;if(!battle.realtime){initArena(battle);renderBattleControls()}simulate(t);if(!battle)return;try{if(battle.duel)drawDuel(battle,t);else drawArena(battle,t)}catch(err){if(!battle.artFailed){battle.artFailed=true;console.warn('Arena artwork fallback',err)}let b=battle,c=ctx;c.setTransform(cv.width/480,0,0,cv.height/312,0,0);c.fillStyle='#20354a';c.fillRect(0,0,480,312);if(b.duel){c.strokeStyle='#e7cb86';c.beginPath();c.moveTo(b.h.x,b.h.y+18);c.lineTo(Math.min(445,b.h.x+wp().range),b.h.y+18);c.stroke()}else ring(c,b.h.x,b.h.y,wp().range,wp().range,'#e7cb86');ring(c,b.h.x,b.h.y,12,12,'#88ccff',true);ring(c,b.e.x,b.e.y,16,16,'#e99a80',true);if(b.enemyAct?.type==='wind'){let a=b.enemyAct;ring(c,a.targetPos.x,a.targetPos.y,a.radius,a.radius,'#ff765c')}textPixel(c,fighterName()+' '+fighterHP(b)+'/'+fighterStats(b).hp,110,25,'#fff',12);textPixel(c,b.enemy.name+' '+b.hp+'/'+b.enemy.hp,360,25,'#fff',12)}};
/* The Unbroken: training, a missing crew, two trial guardians and a three-floor descent. */
const chDefaults={trained:false,trialA:false,trialB:false,mercy:null,aid:null,alignment:0};
function ensure(){Object.assign(s.chapter1,{...chDefaults,...s.chapter1});s.explored??={};s.bridges??={};s.combatLessons??=0;if(s.syl){s.chapter1.trained=true;s.chapter1.trialA=true;s.chapter1.trialB=true}}
const baseNormalize=normalizeCampaign;normalizeCampaign=function(){baseNormalize();ensure();if(s.zone==='watchpost'&&!pass(s.x,s.y)&&!at(s.x,s.y)) {s.x=3;s.y=3}};
ensure();
const newEnemy=(id,data)=>{ENEMIES[id]=data};
newEnemy('plate',{name:'Shardplate deserter',hp:145,str:24,dex:7,atk:17,def:13,gold:74,xp:95,kind:'bandit',plate:true,tint:'hue-rotate(85deg) saturate(.65)',desc:'Heavy plate absorbs ordinary strikes. Charge or parry to crack it.'});
newEnemy('shardfoe',{name:'Shardweapon deserter',hp:108,str:19,dex:16,atk:31,def:3,gold:85,xp:105,kind:'wraith',shard:true,tint:'hue-rotate(185deg)',desc:'Devastating blade strikes, but little armour. Avoid its reach.'});
newEnemy('scout',{name:'Ridge raider',hp:46,str:9,dex:17,atk:9,def:2,gold:16,xp:24,kind:'bandit',tint:'hue-rotate(105deg)',desc:'Fast raider in green cloak.'});
newEnemy('carapace',{name:'Armoured listener',hp:83,str:16,dex:9,atk:13,def:7,gold:32,xp:44,kind:'skeleton',plate:true,tint:'hue-rotate(215deg) saturate(.55)',desc:'Heavy carapace; charged blows and parries break its guard.'});
newEnemy('archer',{name:'Supply-road bowman',hp:49,str:9,dex:16,atk:12,def:1,gold:18,xp:30,kind:'bandit',ranged:true,tint:'hue-rotate(135deg)',desc:'Shoots from range and retreats when approached.'});
newEnemy('hunter',{name:'Chasm hunter',hp:68,str:13,dex:19,atk:14,def:2,gold:25,xp:38,kind:'wolf',tint:'sepia(.45) saturate(1.4)',desc:'A swift predator that rushes the player.'});
newEnemy('warden',{name:'Ruined hall warden',hp:92,str:19,dex:9,atk:15,def:6,gold:39,xp:50,kind:'wraith',tint:'hue-rotate(65deg) saturate(.5)',desc:'A heavy defensive fighter guarding ancient ruins.'});
newEnemy('burrower',{name:'Basalt burrower',hp:57,str:12,dex:7,atk:11,def:5,gold:17,xp:25,kind:'burrower',plate:true,weakness:'charge',desc:'A rock-shelled scavenger with vulnerable cracked seams.'});
newEnemy('drake',{name:'Plateau glider',hp:70,str:12,dex:20,atk:14,def:2,gold:29,xp:40,kind:'drake',weakness:'air',desc:'A winged predator that dives and retreats.'});
newEnemy('stoneclaw',{name:'Stoneclaw greatshell',hp:102,str:18,dex:5,atk:16,def:8,gold:40,xp:55,kind:'stoneclaw',plate:true,weakness:'charge',desc:'A formidable stone-armoured creature with heavy claws.'});
newEnemy('wisp',{name:'Storm wisp',hp:64,str:8,dex:22,atk:16,def:2,gold:35,xp:48,kind:'wisp',ranged:true,weakness:'ranged',desc:'A volatile elemental apparition.'});
Object.assign(ENEMY_LEVELS,{burrower:{base:2,offset:0,cap:9},drake:{base:3,offset:1,cap:12},stoneclaw:{base:4,offset:2,cap:14},wisp:{base:4,offset:1,cap:14}});
const weaknessByEnemy={wolf:'air',hunter:'air',archer:'advance',scout:'advance',plate:'charge',carapace:'charge',brute:'charge',shardfoe:'low',warden:'charge',burrower:'charge',drake:'air',stoneclaw:'charge',wisp:'ranged'};
const weaknessNames={charge:'charged strikes',air:'aerial and rising strikes',advance:'advancing strikes',low:'low sweeps',ranged:'ranged and Stormlight attacks'};
const creatureArt=new Image();creatureArt.src='assets/creatures.webp?v=106';
const creatureCuts={burrower:[.023,.165,.425,.305],drake:[.510,0,.490,.480],stoneclaw:[0,.565,.498,.400],wisp:[.512,.498,.488,.502]};
function drawCreature(c,key,x,y,maxW,maxH,opts={}){
 const r=creatureCuts[key];if(!r||!creatureArt.naturalWidth)return false;
 let [sx,sy,sw,sh]=r.map((v,i)=>v*(i%2?creatureArt.naturalHeight:creatureArt.naturalWidth)),scale=Math.min(maxW/sw,maxH/sh),w=sw*scale,h=sh*scale;
 c.save();c.translate(x,y);c.rotate(opts.tilt||0);c.globalAlpha=opts.flash?.64:1;if(opts.tint)c.filter=opts.tint;c.imageSmoothingEnabled=true;c.drawImage(creatureArt,sx,sy,sw,sh,-w/2,-h,w,h);c.restore();return true
}
window.BridgeCreatureArt=drawCreature;
Object.assign(ENEMY_LEVELS,{archer:{base:2,offset:0,cap:9},hunter:{base:3,offset:1,cap:10},warden:{base:4,offset:2,cap:12},plate:{base:6,offset:3,cap:16},shardfoe:{base:7,offset:4,cap:17},scout:{base:1,offset:0,cap:5},carapace:{base:3,offset:1,cap:10}});
const oldEnemy=enemyForEntity;enemyForEntity=function(e){if(e.dummy)return {name:e.dummy==='boss'?'Boss practice dummy':'Training dummy',hp:e.dummy==='target'?180:e.dummy==='tag'?200:180+Math.max(0,s.level-1)*12,str:7,dex:8,atk:e.dummy==='boss'?7:0,def:2,gold:0,xp:0,kind:'bandit',level:s.level,desc:'Safe training apparatus',threat:'Practice'};if(e.practice)return {name:'Training partner',level:1,hp:46,str:8,dex:9,atk:5,def:1,gold:0,xp:0,kind:'bandit',desc:'Practice opponent',threat:'Practice'};if(e.storyBoss){let en=oldEnemy(e);return {...en,name:'Ancient Chasm Stalker',hp:Math.max(135,en.hp+38),atk:en.atk+2,def:6,desc:'Three phases: break its carapace, evade crushing blows, protect the crew.'}}let en=oldEnemy(e),profile=enemyProfile({entity:e,enemy:en});let weakness=en.weakness||weaknessByEnemy[e.enemy];return {...en,weakness,desc:en.desc+' Combat style: '+profile.name+'. '+profile.hint+(weakness?' Weak against '+weaknessNames[weakness]+'.':'')}};
const originalEnemies=moveEnemies;moveEnemies=function(){let z=zone();let kept=z.entities; // only elite or explicitly roaming enemies chase
 try{originalEnemies()}finally{z.entities=kept}};
for(let id of Object.keys(REGION_INFO).concat('road')){
 let z=world[id];for(let y=0;y<z.h;y++)for(let x=0;x<z.w;x++)if(z.tiles[y][x]==='tree'&&hash(x,y,id.length+20)>.19)tile(z,x,y,'grass');
 for(let e of z.entities)if(e.type==='enemy'&&!e.boss){e.roam=false;if(e.enemy==='bandit'&&id!=='road')e.enemy='scout'}
 // gate rows/columns allow full width of the road; no click needed.
}
entity(world.east,'plate-deserter','enemy',28,9,{name:'Shardplate deserter',enemy:'plate',roam:true,boss:true});tile(world.east,28,9,'grass');
entity(world.farNorth,'shard-deserter','enemy',23,16,{name:'Shardweapon deserter',enemy:'shardfoe',roam:true,boss:true});tile(world.farNorth,23,16,'grass');
entity(world.northeast,'carapace-elite','enemy',23,7,{name:'Armoured listener',enemy:'carapace',roam:true});tile(world.northeast,23,7,'grass');
const oldWatch=world.watchpost;Object.assign(ZONES.watchpost,{w:39,h:29,note:'Chapter I · upper gallery'});
for(let [id,name] of [['watchpost2','Sunken galleries'],['watchpost3','The guardian’s descent']]){DUNGEONS[id]={name,type:'DUNGEON',note:'Chapter I · Lost watchpost',w:39,h:29};ZONES[id]=DUNGEONS[id]}
function makeFloor(id,rooms,paths){let z=newZone(id);for(let a of rooms)room(z,...a);for(let a of paths)rect(z,...a,'floor');world[id]=z;return z}
let z=makeFloor('watchpost',[[1,1,12,10],[15,1,11,10],[28,1,10,10],[1,14,12,13],[15,14,12,13],[29,14,9,13]],[[12,5,4,1],[25,5,4,1],[6,10,1,5],[20,10,1,5],[32,10,1,5],[12,20,4,1],[26,20,4,1],[6,12,27,1]]);
for(let e of oldWatch.entities.filter(e=>['watchpost-exit','watchpost-cache','watchpost-survivor','watchpost-torch-a','watchpost-torch-b','watchpost-torch-c','watchpost-torch-d'].includes(e.id))){if(!['floor','wood'].includes(z.tiles[e.y]?.[e.x]))tile(z,e.x,e.y,'floor');z.entities.push(e)}
entity(z,'watchpost-gate','door',12,5,{name:'Store gate'});entity(z,'trial-a','enemy',20,6,{name:'Gallery sentry',enemy:'skeleton',variant:'Gallery sentry',chapterTrial:'trialA',roam:false,boss:true});
entity(z,'watchpost-medic','chest',4,23,{name:'Medical satchel',loot:{potion:3,mana:1,gold:12}});entity(z,'first-thief','npc',32,5,{name:'Cornered scavenger',role:'mercy'});
entity(z,'watch-secret','secret',14,20,{name:'Stone wall'});tile(z,14,20,'wall');entity(z,'watch-vault','chest',19,23,{name:'Forgotten supply chest',loot:{gold:40,rapier:1}});
entity(z,'watchpost-down','portal',34,24,{name:'Lower stair',target:'watchpost2',spawn:[3,3],stairs:true,trial:'trialA'});label(z,5,2,'SUPPLY WATCHPOST');label(z,33,23,'LOWER STAIR');
z=makeFloor('watchpost2',[[1,1,11,9],[14,1,10,10],[27,1,11,10],[1,14,11,13],[14,14,11,13],[27,14,11,13]],[[11,5,4,1],[23,5,5,1],[5,9,1,6],[19,10,1,5],[32,10,1,5],[11,20,4,1],[24,20,4,1],[5,12,28,1]]);
entity(z,'gallery-up','portal',3,3,{target:'watchpost',spawn:[34,24],stairs:true,name:'Upper stair'});entity(z,'trial-b','enemy',19,19,{name:'Carapace guardian',enemy:'carapace',variant:'Carapace guardian',chapterTrial:'trialB',boss:true,roam:false});entity(z,'gallery-cache','chest',31,5,{name:'Bridge crew stores',loot:{potion:3,mana:2,gold:24}});entity(z,'gallery-gate','door',19,12,{name:'Iron gate'});entity(z,'gallery-hidden','secret',12,20,{name:'Stone wall'});tile(z,12,20,'wall');entity(z,'gallery-relic','chest',5,24,{name:'Fabrial cache',loot:{ring:1,relic:1}});entity(z,'gallery-down','portal',34,23,{name:'Guardian stairs',target:'watchpost3',spawn:[3,3],stairs:true,trial:'trialB'});label(z,34,22,'GUARDIAN STAIR');
z=makeFloor('watchpost3',[[1,1,12,11],[16,1,22,25],[1,16,12,10]],[[12,5,5,1],[6,11,1,6],[12,21,5,1]]);
entity(z,'guardian-up','portal',3,3,{name:'Return upstairs',target:'watchpost2',spawn:[34,23],stairs:true});entity(z,'guardian-food','chest',6,20,{name:'Last stores',loot:{potion:2,mana:2,gold:15}});entity(z,'watchpost-boss','enemy',27,13,{name:'Ancient Chasm Stalker',enemy:'brute',variant:'Ancient Chasm Stalker',boss:true,storyBoss:true,roam:false});label(z,27,6,'THE GUARDIAN');
for(let id of ['watchpost','watchpost2','watchpost3']){let z=world[id];for(let [i,[x,y]] of [[2,4],[9,7],[17,3],[20,16],[30,7],[34,20]].entries())if(z.tiles[y]?.[x]==='floor'&&!z.entities.some(e=>e.x===x&&e.y===y))entity(z,id+'-lamp-'+i,'torch',x,y,{name:'Sphere lantern'})}
// Reinforce the existing dungeon plans by linking an extra deep level from each main site.
for(let id of ['dungeon','refectory','cistern','nest']){
 let d=world[id],deep=id+'Deep';DUNGEONS[deep]={name:ZONES[id].name+' · Lower vault',type:'DUNGEON',note:'Uncharted lower floor',w:39,h:29};ZONES[deep]=DUNGEONS[deep];let x=3,y=4;
 while(d.entities.some(e=>e.x===x&&e.y===y)||d.tiles[y][x]!=='floor')x++;
 entity(d,id+'-deepstairs','portal',x,y,{name:'Uncharted stairway',target:deep,spawn:[3,3],stairs:true});let f=makeFloor(deep,[[1,1,12,10],[16,1,21,10],[1,15,15,12],[20,15,17,12]],[[12,5,5,1],[6,10,1,6],[27,10,1,6],[15,20,6,1],[6,12,22,1]]);
 entity(f,deep+'-up','portal',3,3,{name:'Return upstairs',target:id,spawn:[x,y],stairs:true});entity(f,deep+'-foe','enemy',25,5,{name:'Vault sentry',enemy:'carapace',roam:true,boss:true});entity(f,deep+'-treasure','chest',30,22,{name:'Lower vault treasure',loot:{gold:60,potion:3,relic:1}});entity(f,deep+'-secret','secret',18,20,{name:'Stone wall'});tile(f,18,20,'wall');entity(f,deep+'-lamp','torch',3,5,{name:'Sphere lantern'});
}
// Chasm crossings: a fixed bridge and an optional crew-deployed shortcut.
let roadBridge=world.road;rect(roadBridge,14,0,2,roadBridge.h,'chasm');rect(roadBridge,14,11,2,3,'bridge');entity(roadBridge,'approach-crew-bridge','bridgepost',13,19,{name:'Bridge deployment site',bridge:{x:14,y:18,w:2,h:3}});tile(roadBridge,13,19,'grass');label(roadBridge,15,10,'FIXED CROSSING');
let crossing=world.farSouth;rect(crossing,0,8,crossing.w,3,'chasm');rect(crossing,18,8,3,3,'bridge');entity(crossing,'crew-bridge','bridgepost',9,11,{name:'Bridge deployment site',bridge:{x:8,y:8,w:3,h:3}});tile(crossing,9,11,'grass');label(crossing,19,7,'FIXED BRIDGE');label(crossing,9,12,'CREW CROSSING');
const origTravel=travelAllowed;travelAllowed=function(e){if(!origTravel(e))return false;if(e.trial&&!s.syl&&!s.chapter1[e.trial]){notice('Defeat this floor’s trial guardian before descending.');return false}return true};
const oldPass=pass;pass=function(x,y,ai){if(!valid(x,y))return false;if(zone().tiles[y][x]==='chasm'){let p=zone().entities.find(e=>e.bridge&&s.bridges[e.id]&&x>=e.bridge.x&&x<e.bridge.x+e.bridge.w&&y>=e.bridge.y&&y<e.bridge.y+e.bridge.h);return !!p}return oldPass(x,y,ai)};
const oldChoose=choose,oldContext=contextData,oldAct=actOn,oldContact=chapterContact,oldSpeech=npcSpeech,oldClose=closeModal,oldOpen=openModal;
const VOICE_LINES={
 gaz:'The supply crew never returned. Train at the hall first, then take the eastern road. Find the watchpost and bring our men back.',
 survivor:'The beast broke through the stone. I can barely stand. Please do not leave me here.',
 mercy:'I took food from the crew. My family was starving. I will return it if you let me go.',
 syl:'You went back for them, Kaladin. Why did you risk yourself when you could have escaped?',
 kaladin:'They were still alive. I could not leave them behind.',
 syl2:'Then I think I should stay with you. My name is Syl.',
 training:'Grip your spear. Choose Guard, then select Strike and its target. Try a heavy blow before you finish the drill.',
 shard:'The plate is cracked. Now strike before it recovers.'
};
window.V10VoiceLines=VOICE_LINES;
npcSpeech=function(e){if(!s.syl&&e.id==='town-npc')return VOICE_LINES.gaz;if(e.id==='watchpost-survivor'&&!s.chapter1.rescued)return VOICE_LINES.survivor;if(e.role==='mercy')return VOICE_LINES.mercy;return oldSpeech(e)};
function say(txt,who,el){audio.speak(txt,who,el)}
closeModal=function(){mapDismissible=false;audio.cancelVoice();clean();oldClose()};
$('#modalClose').onclick=closeModal;
openModal=function(html){mapDismissible=gameMode==='play'&&!battle&&currentTab==='world'&&!!selected&&(mapDismissible||mapActionDepth>0)&&!html.includes('story-cutscene');audio.cancelVoice();clean();oldOpen(html);let p=$('#modalBody .story-cutscene p, #modalBody .syl-dialogue p');if(p&&p.id!=='bondLine'){let heading=$('#modalBody h2')?.textContent||'';say(p.textContent,/Syl/.test(heading)?'Syl':/Kaladin/.test(heading)?'Kaladin':'Narrator',p)}};
chapterContact=function(e){if(e.id==='watchpost-survivor'&&!s.syl&&!s.chapter1.rescued){s.chapter1.entered=true;return}oldContact(e)};
contextData=function(e){let d=oldContext(e);if(!e)return d;if(e.type==='dummy')return {name:'Bridge Four training dummy',desc:'A safe place to practise turn-based attacks, companion commands and boss phases.',actions:[['Practice','dummy']]};if(e.type==='secret'&&!flag(e).open)return {name:'Stone wall',desc:'Ordinary weathered stone.',actions:[['Inspect','inspect']]};if(e.type==='bridgepost')return {name:e.name,desc:s.bridges[e.id]?'The crew bridge has been secured.':'A crossing point. Requires two active bridgemen to deploy.',actions:s.bridges[e.id]?[]:[['Deploy bridge','deploy']]};if(e.id==='watchpost-survivor'&&!s.syl&&!s.chapter1.rescued)d.actions.push(['Help survivor','survivor']);if(e.role==='mercy'&&!s.chapter1.mercy)d.actions.push(['Decide','mercy']);if(e.role==='guild')d.actions.unshift(s.chapter1.trained?['Replay full tutorial','trainingReplay']:['Spear training','training']);return d};
function storyChoice(kind){let cur=s.chapter1;let surv=kind==='survivor';openModal('<div class="eyebrow">CHAPTER I · A CHOICE</div><h2>'+(surv?'A man left behind':'The scavenger')+'</h2><p id="choiceSpeech">'+(surv?VOICE_LINES.survivor:VOICE_LINES.mercy)+'</p><div class="choice-stack">'+(surv?'<button data-decision="aid" '+(!s.bag.potion?'disabled':'')+'>Use a healing salve · save his strength</button><button data-decision="carry">Carry him to shelter · lose 15 HP (minimum 1)</button><button data-decision="leave">Leave him provisions and mark a safe route · 8 spheres</button>':'<button data-decision="spare">Spare him and recover the supplies · +1 salve</button><button data-decision="demand">Demand his spheres · +20 spheres</button>')+'</div><button id="deferChoice" class="quiet wide">Not now</button>');say($('#choiceSpeech').textContent,surv?'Survivor':'Scavenger',$('#choiceSpeech'));$('#deferChoice').onclick=closeModal;$$('[data-decision]').forEach(b=>b.onclick=()=>{let choice=b.dataset.decision;if(surv){if(choice==='aid'&&!takeItem('potion'))return;if(choice==='carry')s.hp=Math.max(1,s.hp-15);if(choice==='leave'){if(s.gold<8){toast('Not enough spheres.');return}s.gold-=8}cur.aid=choice;cur.rescued=true;cur.alignment+=choice==='leave'?1:2;log('Survivor safely sheltered: '+choice+'.')}else{cur.mercy=choice;cur.alignment+=choice==='spare'?2:-1;if(choice==='spare')addItem('potion');else s.gold+=20;log('Decision at the watchpost: '+choice+'.')}closeModal();renderAll();safeSave()})}
choose=function(e,inspection=false){let previous=selected;oldChoose(e,inspection);if(!e||inspection)return;if(e.type==='npc'||e.type==='merchant'){if(previous!==e)say(npcSpeech(e),e.name,$('#context p'));if(e.id==='watchpost-survivor'&&!s.syl&&!s.chapter1.rescued)storyChoice('survivor');if(e.role==='mercy'&&!s.chapter1.mercy)storyChoice('mercy')}};
actOn=function(act){let e=selected;if(!e||!near(e))return oldAct(act);if(act==='dummy'){dummyMenu();return}if(act==='survivor'||act==='mercy'){storyChoice(act);return}if(act==='training'||act==='trainingReplay'){training(act==='trainingReplay');return}if(act==='deploy'){if(s.activeParty.length<2){toast('Recruit two active bridgemen first.');return}if(s.bridges[e.id])return;s.bridges[e.id]=true;advanceClock(30,false);fx('door');notice('Bridge Four deployed the crossing.');log('Opened permanent crew bridge.');renderAll();return}if(act==='talk')say(npcSpeech(e),e.name,$('#context p'));oldAct(act)};
function training(replay=false){if(battle||s.chapter1.trained&&!replay)return;let hp=s.hp,mp=s.mp;let e={type:'enemy',id:'training-drill',enemy:'bandit',practice:true,replayGuide:replay,random:true,name:'Training partner'};s.arenaSnapshot={hp,mp};s.hp=stats().hp;startBattle(e);if(battle){battle.practiceHP=hp;battle.practiceMP=mp;}}
entity(world.town,'bridge-four-dummy','dummy',20,15,{name:'Training dummy'});label(world.town,19.6,13.8,'PRACTICE YARD');
const oldContinue=$('#continueBattle').onclick;$('#continueBattle').onclick=()=>{if((battle?.practice||battle?.dummy)&&battle.done){battle=null;clean();renderAll();return}oldContinue()};
const motionChoose=choose;choose=function(...args){mapActionDepth++;try{return motionChoose(...args)}finally{mapActionDepth--}};
const motionAct=actOn;actOn=function(...args){mapActionDepth++;try{return motionAct(...args)}finally{mapActionDepth--}};
const oldObjective=chapterObjective;chapterObjective=function(){let c=s.chapter1;if(s.syl)return oldObjective();if(!c.briefed)return 'Speak to Gaz near the eastern camp road.';if(!c.trained)return 'Visit the Training Hall and complete the spear drill.';if(!c.entered)return 'Head east to Bridge Approach; take the Watchpost Descent at the southern spur.';if(!c.rescued)return 'Find the wounded bridgeman and decide how to help him.';if(!c.trialA)return 'Defeat the Gallery sentry and locate the lower stair (southeast).';if(!c.trialB)return 'Explore the sunken galleries and defeat the Carapace guardian.';return 'Take the guardian stairs and defeat the Ancient Chasm Stalker.'};
const oldSetZone=setZone;setZone=function(id,xy){mapAnim=null;ensure();s.encounterTarget=rand(10,18);oldSetZone(id,xy);reveal();if(!s.syl&&id==='watchpost'&&!s.chapter1.glimpse1){s.chapter1.glimpse1=true;log('A tiny blue-white light vanishes around the corner.');notice('A strange blue-white light is watching you…');}if(!s.syl&&id==='watchpost2'&&!s.chapter1.glimpse2){s.chapter1.glimpse2=true;log('A curious spren circles your spear, then flees into the darkness.');notice('A curious spren follows your steps.');}};
const prevTravel=travelAllowed;travelAllowed=function(e){if(e.target==='watchpost'&&!s.syl&&!s.chapter1.trained){notice('Complete spear training at the Training Hall first.');return false}return prevTravel(e)};
const oldMove=move;
let mapDismissible=false,mapActionDepth=0,mapAnim=null,worldHeld=new Map(),worldKey=new Map(),stepDue=0;
const WALK_MS=115;
function worldCanMove(){return gameMode==='play'&&!battle&&currentTab==='world'&&($('#modal').hidden||mapDismissible)}
function sampleMap(t){let a=mapAnim;if(!a||a.zone!==s.zone||a.to.x!==s.x||a.to.y!==s.y)return {x:s.x,y:s.y};let q=clamp((t-a.start)/a.duration,0,1);return {x:a.from.x+(a.to.x-a.from.x)*q,y:a.from.y+(a.to.y-a.from.y)*q}}
function followerAt(i,t){let target=followers[i]||{x:s.x,y:s.y,face:s.face};let f=mapAnim?.follows?.[i];if(!f||mapAnim.zone!==s.zone||mapAnim.to.x!==s.x||mapAnim.to.y!==s.y)return target;let q=clamp((t-mapAnim.start)/mapAnim.duration,0,1);return {...target,x:f.x+(target.x-f.x)*q,y:f.y+(target.y-f.y)*q}}
window.BridgeMotion={hero:sampleMap,follower:followerAt,walking:t=>!!mapAnim&&mapAnim.zone===s.zone&&mapAnim.to.x===s.x&&mapAnim.to.y===s.y&&t<mapAnim.start+mapAnim.duration};
move=function(dx,dy,fromPath=false){
 if(mapDismissible&&!$('#modal').hidden&&worldCanMove()){closeModal();selected=null;renderContext()}
 let x=s.x,y=s.y,z=s.zone,t=performance.now(),from=sampleMap(t),fp=Array.from({length:5},(_,i)=>followerAt(i,t));
 if(selected)audio.cancelVoice();let res=oldMove(dx,dy,fromPath);
 if(s.x!==x||s.y!==y||s.zone!==z){if(s.zone===z&&Math.hypot(s.x-x,s.y-y)<=1.01){mapAnim={zone:z,from,to:{x:s.x,y:s.y},follows:fp,start:t,duration:WALK_MS}}else mapAnim=null;reveal();safeSave()}return res
};
function lastWorldDir(){return [...worldHeld.values(),...worldKey.values()].at(-1)}
function worldStart(dir){if(!worldCanMove())return;clearInterval(walkHold);walkHold=null;move(...dir);stepDue=performance.now()+WALK_MS}
function worldFrame(t){if(!worldCanMove()){worldHeld.clear();worldKey.clear();return}let d=lastWorldDir();if(d&&t>=stepDue){move(...d);stepDue=t+WALK_MS}}
function resetWorldInput(){worldHeld.clear();worldKey.clear();stepDue=0}
window.addEventListener('blur',resetWorldInput);document.addEventListener('visibilitychange',resetWorldInput);
const worldDirs={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
window.addEventListener('keydown',e=>{let k=e.key?.length===1?e.key.toLowerCase():e.key,d=worldDirs[k];if(!d||!worldCanMove())return;e.preventDefault();e.stopImmediatePropagation();if(!worldKey.has(k)){worldKey.set(k,d);worldStart(d)}},true);
window.addEventListener('keyup',e=>{let k=e.key?.length===1?e.key.toLowerCase():e.key;if(worldKey.has(k)){worldKey.delete(k);e.stopImmediatePropagation()}},true);
$$('[data-pad]').forEach(el=>{
 let d=el.dataset.pad.split(',').map(Number);
 el.addEventListener('pointerdown',e=>{if(!worldCanMove())return;e.preventDefault();e.stopImmediatePropagation();capture(el,e);worldHeld.set(e.pointerId??el.dataset.pad,d);worldStart(d)},{capture:true});
 el.addEventListener('pointermove',e=>{let id=e.pointerId??el.dataset.pad;if(!worldHeld.has(id)||!worldCanMove())return;let hit=document.elementFromPoint?.(e.clientX,e.clientY)?.closest?.('[data-pad]');if(hit&&hit.dataset.pad!==worldHeld.get(id).join(',')){let dir=hit.dataset.pad.split(',').map(Number);worldHeld.set(id,dir);worldStart(dir)}});
 for(let n of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{worldHeld.delete(e.pointerId??el.dataset.pad)})
});

randomEncounter=function(){if(!isWilderness(s.zone)||s.zone==='ravine'||zone().tiles[s.y]?.[s.x]!=='grass')return false;s.encounterSteps=(s.encounterSteps||0)+1;s.encounterTarget??=rand(10,18);if(s.encounterSteps<s.encounterTarget)return false;s.encounterSteps=0;s.encounterTarget=rand(10,18);let pool=s.level>=3?['bandit','wolf','scout','archer','hunter','burrower','drake','stoneclaw','wisp']:s.level>=2?['bandit','wolf','scout','burrower']:['bandit','wolf','scout'];let id=pool[rand(0,pool.length-1)];let rare=s.level>=3&&Math.random()<.055;startBattle({id:'wild-encounter',type:'enemy',enemy:id,rare,random:true,x:s.x,y:s.y});return true};
function reveal(){if(window.BridgeExplore)return window.BridgeExplore.reveal();if(!isDungeon(s.zone))return;let memory=s.explored[s.zone]??={};for(let y=s.y-4;y<=s.y+4;y++)for(let x=s.x-4;x<=s.x+4;x++)if(valid(x,y)&&Math.hypot(s.x-x,s.y-y)<=4.5)memory[x+','+y]=true}
// Insight is a passive detection skill. It never reveals or opens a secret by itself.
function secretInsightVisible(e,z){
 const rank=rankOf('insight');
 if(!rank||e.concealedRoom||e.type!=='secret'||!live(e)||flag(e).revealed||flag(e).open)return false;
 if(isDungeon(z.id)&&!s.explored?.[z.id]?.[e.x+','+e.y])return false;
 return Math.hypot(s.x-e.x,s.y-e.y)<=Math.min(rank,3)+1;
}
function drawInsightHints(z,t){
 if(!rankOf('insight'))return;
 const pulse=matchMedia('(prefers-reduced-motion: reduce)').matches?1:0.9+Math.sin(t/850)*0.1;
 for(const e of z.entities){
  if(!secretInsightVisible(e,z))continue;
  const x=(e.x-cam.x)*T,y=(e.y-cam.y)*T;
  if(x+T<=0||y+T<=0||x>=W||y>=H)continue;
  // Soft violet light on the existing stonework, not a door outline or an icon.
  ctx.save();ctx.beginPath();ctx.rect(x,y,T,T);ctx.clip();
  const g=ctx.createRadialGradient(x+T/2,y+T/2,0,x+T/2,y+T/2,T*.66);
  g.addColorStop(0,'rgba(191,126,255,'+(.48*pulse)+')');
  g.addColorStop(.58,'rgba(166,94,239,'+(.24*pulse)+')');
  g.addColorStop(1,'rgba(132,73,210,0)');
  ctx.fillStyle=g;ctx.fillRect(x,y,T,T);ctx.restore();
 }
}
const baseMap=drawMap;const spriteMap=new Image();spriteMap.src='assets/walking.webp';
function spren(c,x,y,color,t){c.save();let h=Math.sin(t/320+x)*4;c.shadowColor=color;c.shadowBlur=8;c.strokeStyle=color;c.lineWidth=.85;c.beginPath();c.moveTo(x-3,y+h+4);c.bezierCurveTo(x+8,y+h-8,x-6,y+h-12,x+2,y+h-14);c.stroke();c.fillStyle=color;c.beginPath();c.ellipse(x+2,y+h-9,1.8,3.3,.3,0,Math.PI*2);c.fill();c.restore()}
drawMap=function(t){worldFrame(t);if(battle)return; baseMap(t);let z=zone();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);

 for(let e of z.entities){if(!live(e)||e.type==='secret')continue;let p=pos(e),x=(p.x-cam.x)*T+17,y=(p.y-cam.y)*T+4;if(x<0||x>W||y<0||y>H)continue;if(isDungeon(z.id)&&!s.explored[z.id]?.[p.x+','+p.y])continue;let color=e.type==='enemy'&&(e.boss||e.roam)?'#ff8074':e.role==='guide'||e.role==='survivor'||e.role==='mercy'||e.id==='watchpost-down'||e.trial?'#ffd581':e.role==='recruit'?'#81e6c4':e.type==='merchant'?'#82cfff':e.type==='chest'&&!flag(e).open||e.type==='loot'?'#d8a4ff':null;if(color)spren(ctx,x,y,color,t);if(e.type==='secret'&&flag(e).open){/* renderer shows passage */}}
 if(!s.syl&&['watchpost','watchpost2','watchpost3'].includes(z.id)&&s.chapter1.glimpse1){let h=sampleMap(t),xx=(h.x-cam.x)*T+21+Math.sin(t/900)*6,yy=(h.y-cam.y)*T-7;drawSyl(ctx,xx,yy,t,.8)}
 if(isDungeon(z.id)){reveal();let memory=s.explored[z.id];for(let y=Math.floor(cam.y);y<Math.ceil(cam.y+VH);y++)for(let x=Math.floor(cam.x);x<Math.ceil(cam.x+VW);x++){let visible=memory[x+','+y],d=Math.hypot(s.x-x,s.y-y);if(!visible||d>5){ctx.fillStyle=!visible?'#071019':'#07101995';ctx.fillRect((x-cam.x)*T,(y-cam.y)*T,T,T)}}}
 drawInsightHints(z,t);
};
const origEntityDraw=drawEntity;drawEntity=function(c,e,x,y,t){if(e.type==='secret'&&!flag(e).open)return;origEntityDraw(c,e,x,y,t)};
const oldJournal=renderJournal;renderJournal=function(){oldJournal();if(!s.syl){let el=$('#quests');let rest=el.innerHTML.slice(el.innerHTML.indexOf('<div class="story-heading"><h3>Chapter II'));let c=s.chapter1;let list=[['Camp briefing',c.briefed],['Complete spear training',c.trained],['Reach the watchpost',c.entered],['Help the survivor',c.rescued],['Defeat Gallery sentry',c.trialA],['Defeat Carapace guardian',c.trialB],['Defeat Ancient Chasm Stalker',c.victory],['Form the bond',s.syl]];el.innerHTML='<h3>Chapter I · The Unbroken</h3>'+list.map(([n,d])=>'<div class="quest"><strong>'+(d?'✓ ':'◇ ')+n+'</strong></div>').join('')+rest}};
const originalGrant=grantSylBond;grantSylBond=function(){let ok=originalGrant();if(ok&&s.chapter1.alignment>=3){s.chapter2.trust.teft=Math.max(1,s.chapter2.trust.teft||0);log('Your compassion strengthened the crew’s trust.')}return ok};
showSylArrival=function(page=0){if(!s.syl||!s.chapter1.scenePending)return;let slides=[['Syl',VOICE_LINES.syl],['Kaladin',VOICE_LINES.kaladin],['Syl',VOICE_LINES.syl2]];let [who,line]=slides[page];openModal('<div class="story-cutscene"><div class="story-art"><span>✦</span></div><div class="eyebrow">CHAPTER I · THE UNBROKEN</div><h2>'+who+'</h2><p id="bondLine">'+line+'</p>'+(page===2?'<div class="chapter-unlock">Syl joined · Surgebinding unlocked</div>':'')+'<button id="storyNext" class="primary wide">'+(page===2?'Continue journey':'Continue')+'</button><button id="storySkip" class="quiet wide">Skip scene</button></div>');say(line,who,$('#bondLine'));let finish=()=>{s.chapter1.scenePending=false;closeModal();renderAll();safeSave()};$('#storyNext').onclick=()=>page===2?finish():showSylArrival(page+1);$('#storySkip').onclick=finish};
const oldIntro=showIntro;showIntro=function(){oldIntro();let p=$('.intro-copy p');if(p)say(p.textContent,'Narrator',p)};const oldEnter=enterCampaign;enterCampaign=function(){audio.cancelVoice();ensure();oldEnter();reveal()};
// Voice controls and muted voices cancel even if navigating away.
const origTitle=showTitle;showTitle=function(){audio.cancelVoice();clean();origTitle()};
$('#reset').onclick=()=>{if(battle){toast('Finish the encounter first.');return}safeSave();showTitle()};
/* V10.6: earned recruitment, monster materials, forge and attribute allocation. */
const RECRUIT={
 teft:{title:'Prove your spear',request:'Complete the Training Hall combat tutorial. Then come back and show me you are ready.',done:()=>s.chapter1.trained},
 rock:{title:'A meal for the crew',request:'Collect the supplies from the camp stockpile near the market. Bring the bundle back to me.',done:()=>!!s.flags['recruit-rock-crate']?.gone},
 lopen:{title:'The missing satchel',request:'My supply satchel is on Bridge Approach, near the western track. Find it for me.',done:()=>!!s.flags['recruit-lopen-satchel']?.gone},
 moash:{title:'Earn his respect',request:'Challenge me to a friendly spear duel. Win and I will join your crew.',done:()=>!!s.recruitment?.moash?.won,duel:true},
 skar:{title:'A scout’s report',request:'Reach the marked lookout in North Barracks and inspect it. Then give me your report.',done:()=>!!s.flags['recruit-skar-lookout']?.gone},
 dabbid:{title:'No one left behind',request:'Dabbid is stranded in the upper Watchpost gallery. Give him a healing salve.',done:()=>!!s.recruitment?.dabbid?.helped,aid:true},
 drehy:{title:'A shield in the storm',request:'Defeat the deserter threatening the Tower Approach. Return and I will stand with you.',done:()=>!!s.flags['recruit-drehy-foe']?.gone}
};
function taskState(id){s.recruitment??={};return s.recruitment[id]??={accepted:false}}
function placeNear(z,id,type,x,y,extra={}){let opts=[];for(let yy=1;yy<z.h-1;yy++)for(let xx=1;xx<z.w-1;xx++){let ok=['grass','path','cobble','wood','floor','rug'].includes(z.tiles[yy][xx])&&!z.entities.some(e=>e.x===xx&&e.y===yy);if(ok&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>['grass','path','cobble','wood','floor','rug'].includes(z.tiles[yy+dy][xx+dx])&&!z.entities.some(e=>e.x===xx+dx&&e.y===yy+dy)))opts.push([xx,yy,Math.abs(xx-x)+Math.abs(yy-y)])}opts.sort((a,b)=>a[2]-b[2]);if(!opts.length)return null;return entity(z,id,type,opts[0][0],opts[0][1],extra)}
placeNear(world.town,'recruit-rock-crate','questprop',11,6,{name:'Cookhouse supply bundle',memberTask:'rock'});
placeNear(world.road,'recruit-lopen-satchel','questprop',8,13,{name:'Lost supply satchel',memberTask:'lopen'});
placeNear(world.north,'recruit-skar-lookout','questprop',25,8,{name:'Scout lookout',memberTask:'skar'});
const dabbidOld=world.town.entities.find(e=>e.id==='party-dabbid');if(dabbidOld){world.town.entities=world.town.entities.filter(e=>e!==dabbidOld);placeNear(world.watchpost,'party-dabbid','npc',6,6,{name:'Dabbid',member:'dabbid',role:'recruit',dialogue:'Dabbid gestures to his injured arm.'})}
placeNear(world.east,'recruit-drehy-foe','enemy',26,15,{name:'Tower deserter',enemy:'shardfoe',variant:'Tower deserter',roam:false});
placeNear(world.town,'forge-smith','npc',16,14,{name:'Camp smith',role:'smith',dialogue:'Bring me iron, shells and gems. I can strengthen your weapons.'});
placeNear(world.road,'burrower-pack','enemy',20,18,{enemy:'burrower',name:'Burrower pair',wave:['burrower'],roam:false});
placeNear(world.northeast,'ridge-drake','enemy',25,10,{enemy:'drake',name:'Plateau glider',roam:true});
placeNear(world.nest,'nest-stoneclaw','enemy',10,9,{enemy:'stoneclaw',name:'Stoneclaw',roam:false});
placeNear(world.cistern,'cistern-wisp','enemy',20,14,{enemy:'wisp',name:'Storm wisp',roam:true});
const recruitmentSpeech=npcSpeech;npcSpeech=function(e){
 if(e?.role==='recruit'&&RECRUIT[e.member]&&!s.roster.includes(e.member)){let r=RECRUIT[e.member],st=taskState(e.member);return r.done()?'You kept your promise. I am ready to join you.':st.accepted?'Our task is still waiting. '+r.request:r.request}
 return recruitmentSpeech(e)
};
const recruitContext=contextData;contextData=function(e){
 let d=recruitContext(e);if(!e)return d;if(e.role==='smith')return {name:e.name,desc:e.dialogue,actions:[['Forge','forge']]};
 if(e.type==='questprop')return {name:e.name,desc:taskState(e.memberTask).accepted?'Recover this for '+PARTY[e.memberTask].name+'.':'Speak to '+PARTY[e.memberTask].name+' about this first.',actions:taskState(e.memberTask).accepted?[['Collect / inspect','questprop']]:[['Inspect','inspect']]};
 if(e.role==='recruit'&&RECRUIT[e.member]&&!s.roster.includes(e.member)){let r=RECRUIT[e.member],st=taskState(e.member);d.actions=[['Talk','talk'],!st.accepted?['Accept task','recruitaccept']:r.done()?['Invite to crew','recruitcomplete']:r.duel?['Challenge','recruitduel']:r.aid?['Give salve','recruitaid']:['Check task','recruitcheck']];d.desc='“'+npcSpeech(e)+'”';}
 if(e.role==='market')d.actions.push(['Forge equipment','forge']);return d
};
function beginRecruitDuel(){
 const hp=s.hp,mp=s.mp;s.arenaSnapshot={hp,mp};s.hp=stats(true).hp;s.mp=stats(true).mp;startBattle({id:'moash-trial',type:'enemy',enemy:'bandit',recruitTrial:'moash',random:true});
}
const recruitEnemy=enemyForEntity;enemyForEntity=function(e){if(e.recruitTrial)return {name:'Moash · friendly duel',kind:'bandit',level:s.level,hp:62+s.level*7,str:11+s.level,dex:12+s.level,atk:8+s.level,def:3,gold:0,xp:0,desc:'Prove your technique in a safe sparring match.',threat:'Trial'};let en=recruitEnemy(e);if(e.rare){en={...en,name:'Storm-touched '+en.name,hp:Math.ceil(en.hp*1.35),atk:en.atk+3,def:en.def+1,xp:Math.ceil(en.xp*1.5),gold:Math.ceil(en.gold*1.5),rare:true,tint:'sepia(.4) hue-rotate(12deg) saturate(1.7) brightness(1.15)',desc:en.desc+' A rare, storm-touched variant.'};}return en};
const recruitAct=actOn;actOn=function(act){
 let e=selected;if(!e||!near(e)||battle)return recruitAct(act);
 if(act==='forge'){mapActionDepth++;try{forgeMenu()}finally{mapActionDepth--}return}
 if(act==='questprop'&&e.memberTask&&taskState(e.memberTask).accepted){setFlag(e,'gone');log(RECRUIT[e.memberTask].title+': objective complete. Return to '+PARTY[e.memberTask].name+'.');notice('Objective complete · return to '+PARTY[e.memberTask].name);selected=null;renderAll();return}
 if(e.role==='recruit'&&RECRUIT[e.member]&&!s.roster.includes(e.member)){
  let id=e.member,r=RECRUIT[id],st=taskState(id);
  if(act==='recruitaccept'){st.accepted=true;log('New companion quest: '+r.title);notice('Quest accepted · '+r.title);renderAll();return}
  if(act==='recruitcheck'){notice(r.request);return}
  if(act==='recruitduel'&&st.accepted){beginRecruitDuel();return}
  if(act==='recruitaid'&&st.accepted&&r.aid){if(!takeItem('potion')){notice('You need a healing salve.');return}st.helped=true;notice('Dabbid is safe. Invite him to the crew.');log('Helped Dabbid with a healing salve.');renderAll();return}
  if(['recruit','recruitcomplete'].includes(act)){if(st.accepted&&r.done()){st.completed=true;recruitMember(id,e);safeSave()}else notice('Complete the companion quest first.');return}
 }
 return recruitAct(act)
};
const recruitJournal=renderJournal;renderJournal=function(){recruitJournal();$('#quests').insertAdjacentHTML('beforeend','<div class="story-heading"><h3>Companion quests</h3><small>'+s.roster.length+'/'+Object.keys(RECRUIT).length+' crew</small></div>'+Object.entries(RECRUIT).map(([id,r])=>{let st=s.recruitment?.[id],joined=s.roster.includes(id);return '<div class="quest story-quest"><span class="'+(joined?'quest-done':'')+'">'+(joined?'✓':'◇')+'</span><div><strong>'+PARTY[id].name+' · '+r.title+'</strong><p>'+(joined?'Recruited':r.done()&&st?.accepted?'Objective complete — return to '+PARTY[id].name:st?.accepted?r.request:'Speak to '+PARTY[id].name+' to begin.')+'</p></div></div>'}).join(''))};
const DROP={bandit:'iron_scrap',scout:'iron_scrap',archer:'iron_scrap',wolf:'fang',hunter:'fang',skeleton:'iron_scrap',wraith:'shell',carapace:'shell',warden:'iron_scrap',plate:'shell',shardfoe:'gem',brute:'gem',burrower:'shell',drake:'wing',stoneclaw:'shell',wisp:'storm_dust'};
const secretRecipes=[['dagger',{iron_scrap:2,fang:2},16],['rapier',{iron_scrap:3,fang:1,gem:1},35],['staff',{wing:1,storm_dust:2,gem:1},44]];const allRecipes=()=>recipeBook.concat(secretRecipes.filter(r=>s.discoveredRecipes?.includes(r[0])));
const recipeBook=[
 ['steel',{iron_scrap:3,fang:1},22],['warspear',{iron_scrap:4,shell:2},34],['bow',{iron_scrap:2,wing:2},25],['axe',{iron_scrap:4,fang:2},30],['greatsword',{iron_scrap:6,shell:3},45],['mail',{iron_scrap:5,shell:2},40],['ring',{gem:2,storm_dust:1},55]
];
function costText(needs,gold){return Object.entries(needs).map(([id,q])=>ITEMS[id].name+' '+(s.bag[id]||0)+'/'+q).join(' · ')+' · '+gold+' spheres'}
function canForge(needs,gold){return s.gold>=gold&&Object.entries(needs).every(([id,q])=>(s.bag[id]||0)>=q)}
function forgeCost(id){let n=(s.forged?.[id]||0)+1;return [{iron_scrap:2*n,shell:n,...(n===3?{gem:1}: {})},15*n]}
function spendForge(needs,gold){if(!canForge(needs,gold))return false;for(let [id,q] of Object.entries(needs))takeItem(id,q);s.gold-=gold;return true}
let experiment={};function forgeMenu(tab='upgrade'){
 let weapons=Object.entries(s.bag).filter(([id,q])=>q>0&&ITEMS[id]?.type==='weapon'&&!ITEMS[id].shard);
 let html='<div class="eyebrow">BRIDGE FOUR · EQUIPMENT FORGE</div><h2>Forge</h2><p>Turn creature materials and salvaged iron into equipment. Weapon enhancements add +3 ATK per rank, up to +3.</p><div class="shop-tabs"><button data-forgetab="upgrade" class="'+(tab==='upgrade'?'selected':'')+'">Enhance weapons</button><button data-forgetab="craft" class="'+(tab==='craft'?'selected':'')+'">Craft equipment</button><button data-forgetab="experiment" class="'+(tab==='experiment'?'selected':'')+'">Experiment</button><button data-forgetab="salvage" class="'+(tab==='salvage'?'selected':'')+'">Salvage</button></div>';
 if(tab==='upgrade')html+=weapons.map(([id])=>{let n=s.forged?.[id]||0,[needs,gold]=forgeCost(id);return '<div class="item-row"><span class="item-icon">'+itemIcon(id)+'</span><div class="item-info"><b class="'+gradeName(id)+'">'+ITEMS[id].name+(n?' +'+n:'')+'</b><p>'+(n>=3?'Maximum enhancement':costText(needs,gold))+'</p></div><button data-enhance="'+id+'" '+(n>=3||!canForge(needs,gold)?'disabled':'')+'>+'+(Math.min(3,n+1))+'</button></div>'}).join('');
 else if(tab==='craft')html+=allRecipes().map(([id,needs,gold])=>'<div class="item-row"><span class="item-icon">'+itemIcon(id)+'</span><div class="item-info"><b class="'+gradeName(id)+'">'+ITEMS[id].name+'</b><p>'+costText(needs,gold)+'</p></div><button data-craft="'+id+'" '+(!canForge(needs,gold)?'disabled':'')+'>Craft</button></div>').join('');
 else if(tab==='experiment'){
  html+='<p>Combine exact amounts of materials to discover hidden recipes. Failed combinations do not consume materials. Hints: fangs make blades; gems enhance finesse; storm dust can focus magic.</p><div class="choice-stack">'+Object.keys(DROP).map(k=>DROP[k]).filter((v,i,a)=>a.indexOf(v)===i).map(id=>'<div class="forge-ingredient"><b>'+ITEMS[id].name+' ('+(s.bag[id]||0)+')</b><button data-expminus="'+id+'" '+(!experiment[id]?'disabled':'')+'>−</button><span>'+(experiment[id]||0)+'</span><button data-expplus="'+id+'" '+((experiment[id]||0)>=(s.bag[id]||0)?'disabled':'')+'>+</button></div>').join('')+'</div><button id="forgeExperiment" class="primary wide">Try combination</button><button id="forgeClear" class="quiet wide">Clear ingredients</button>'
 }else{
  html+='<p>Break down spare equipment for reusable iron and shell. Equipped gear, Shard weapons and rare artefacts are protected.</p>'+Object.entries(s.bag).filter(([id,q])=>q>0&&ITEMS[id]&&['weapon','chest','head','feet','accessory'].includes(ITEMS[id].type)&&!ITEMS[id].shard&&ITEMS[id].grade!=='legendary'&&(!Object.values(s.equip).includes(id)||q>1)).map(([id,q])=>'<div class="item-row"><span class="item-icon">'+itemIcon(id)+'</span><div class="item-info"><b>'+ITEMS[id].name+' × '+q+'</b><p>Recover iron scrap'+(ITEMS[id].grade==='rare'?' and shell':'')+'</p></div><button data-salvage="'+id+'">Salvage</button></div>').join('')
 }
 openModal(html+'<p>Materials are collected through battle rewards. Walk away to leave the forge.</p>');drawItemIcons();
 $$('[data-forgetab]').forEach(el=>el.onclick=()=>forgeMenu(el.dataset.forgetab));$$('[data-enhance]').forEach(el=>el.onclick=()=>{let id=el.dataset.enhance,n=s.forged?.[id]||0,[needs,gold]=forgeCost(id);if(n>=3||!s.bag[id]||!spendForge(needs,gold))return;s.forged??={};s.forged[id]=n+1;log('Enhanced '+ITEMS[id].name+' to +'+(n+1));fx('trade');saveVitals();forgeMenu('upgrade')});$$('[data-craft]').forEach(el=>el.onclick=()=>{let row=allRecipes().find(x=>x[0]===el.dataset.craft);if(!row||!spendForge(row[1],row[2]))return;addItem(row[0]);log('Forged '+ITEMS[row[0]].name);fx('loot');saveVitals();forgeMenu('craft')})

 $$('[data-expplus]').forEach(el=>el.onclick=()=>{let id=el.dataset.expplus;experiment[id]=Math.min(s.bag[id]||0,(experiment[id]||0)+1);forgeMenu('experiment')});$$('[data-expminus]').forEach(el=>el.onclick=()=>{let id=el.dataset.expminus;experiment[id]=Math.max(0,(experiment[id]||0)-1);forgeMenu('experiment')});
 if($('#forgeClear'))$('#forgeClear').onclick=()=>{experiment={};forgeMenu('experiment')};
 if($('#forgeExperiment'))$('#forgeExperiment').onclick=()=>{let keys=Object.keys(experiment).filter(k=>experiment[k]>0),row=recipeBook.concat(secretRecipes).find(([id,needs])=>Object.keys(needs).length===keys.length&&keys.every(k=>needs[k]===experiment[k]));if(!row){toast('No recipe matches. Try another combination.');return}if(!spendForge(row[1],row[2])){toast('Not enough materials or spheres.');return}s.discoveredRecipes??=[];if(!s.discoveredRecipes.includes(row[0]))s.discoveredRecipes.push(row[0]);addItem(row[0]);experiment={};log('Discovered a recipe: '+ITEMS[row[0]].name);saveVitals();forgeMenu('craft')};
 $$('[data-salvage]').forEach(el=>el.onclick=()=>{let id=el.dataset.salvage,i=ITEMS[id];if(!i||i.shard||i.grade==='legendary'||Object.values(s.equip).includes(id)&&s.bag[id]<=1)return;if(!takeItem(id))return;addItem('iron_scrap',i.grade==='rare'?3:2);if(i.grade==='rare')addItem('shell');log('Salvaged '+i.name);saveVitals();forgeMenu('salvage')});
}
const beforeContentFinish=finishBattle;finishBattle=function(result){
 let b=battle;if(!b||b.done)return;
 if(b.entity?.recruitTrial){let id=b.entity.recruitTrial;if(result==='win'){taskState(id).won=true;log('Won the friendly duel. Return to '+PARTY[id].name+'.')}finishDummy(result);return}
 const eligible=result==='win'&&!b.guild&&!b.dummy&&!b.practice;
 const defeated=eligible?[...(b.waveDefeated||[]),{enemy:{...b.enemy},id:b.waveCurrent||b.entity?.enemy}]:[];
 if(defeated.length>1){b.enemy.gold=defeated.reduce((n,x)=>n+x.enemy.gold,0);b.enemy.xp=defeated.reduce((n,x)=>n+x.enemy.xp,0)}
 beforeContentFinish(result);
 if(eligible&&b.done&&b.rewards){for(let [i,f] of defeated.entries()){let drop=DROP[f.id]||DROP[f.enemy.kind]||'iron_scrap';rewardItem(b.rewards,drop,Math.random()<.2?2:1);if(f.enemy.rare){rewardItem(b.rewards,'gem',2);if(Math.random()<.45)rewardItem(b.rewards,['stormglass','wardbreaker','ashfang'][rand(0,2)])}if(f.enemy.kind==='brute'||f.id==='stoneclaw')rewardItem(b.rewards,'gem');if(i<defeated.length-1&&f.enemy.shard&&Math.random()<.4)rewardItem(b.rewards,'shardblade')}if(defeated.length>1){s.kills+=defeated.length-1;log('Cleared all '+defeated.length+' opponents in one encounter.')}renderBattleRewards();safeSave()}
};
const contentContinue=$('#continueBattle').onclick;$('#continueBattle').onclick=()=>{if(battle?.entity?.recruitTrial&&battle.done){battle=null;clean();renderAll();return}contentContinue()};
const ATTRIBUTES={
 strength:['Strength','Power: +2 STR, +1 ATK; 3 points: charged-strike bonus'],dexterity:['Dexterity','Agility: +2 DEX; 3 points: faster strike recovery'],vitality:['Vitality','Health: +8 HP, +1 DEF'],endurance:['Endurance','Guard & stamina: +1 DEF, faster stamina recovery; 3 points: cheaper guards'],intellect:['Intellect','Stormlight: +5 SL, stronger special attacks'],perception:['Perception','Weakness damage and +1 DEX per 2 points'],charisma:['Charisma','Companion assist cooldown and dialogue checks']
};
function attrPoints(){return Math.max(0,s.level-1-Object.values(s.attributes||{}).reduce((a,b)=>a+b,0))}
function attributeMenu(){
 if(battle&&!battle.done)return;s.attributes??={};openModal('<div class="eyebrow">CHARACTER DEVELOPMENT</div><h2>Attributes · '+attrPoints()+' available</h2><p>Each level beyond Lv. 1 grants one attribute point, separate from skill points.</p><div class="attribute-list">'+Object.entries(ATTRIBUTES).map(([id,[name,desc]])=>'<div class="attribute-row"><div><b>'+name+' · '+(s.attributes[id]||0)+'</b><small>'+desc+'</small></div><button data-attribute="'+id+'" '+(!attrPoints()?'disabled':'')+'>+</button></div>').join('')+'</div><button id="attributeReset" class="quiet wide" '+(!Object.values(s.attributes).some(Boolean)||s.gold<25?'disabled':'')+'>Reset attributes · 25 spheres</button><button id="attributeDone" class="primary wide">Done</button>');
 $$('[data-attribute]').forEach(el=>el.onclick=()=>{if(!attrPoints())return;let id=el.dataset.attribute;s.attributes[id]=(s.attributes[id]||0)+1;saveVitals();renderInventory();attributeMenu()});
 $('#attributeReset').onclick=()=>{if(s.gold<25)return;s.gold-=25;s.attributes={};saveVitals();renderInventory();attributeMenu()};$('#attributeDone').onclick=closeModal
}
const attrInventory=renderInventory;renderInventory=function(){attrInventory();let el=$('#equipSummary');if(el&&!$('#attributeButton')){el.insertAdjacentHTML('afterend','<button id="attributeButton" class="attribute-access">Attributes · '+attrPoints()+' available</button>')}let btn=$('#attributeButton');if(btn){btn.textContent='Attributes · '+attrPoints()+' available';btn.onclick=attributeMenu}}
const reqs={greatsword:['str',18],warspear:['str',15],bow:['dex',14],rapier:['dex',15],shardblade:['str',22]};
window.BridgeEquipmentAllowed=id=>!reqs[id]||stats()[reqs[id][0]]>=reqs[id][1];
for(let [id,[stat,n]] of Object.entries(reqs))if(ITEMS[id])ITEMS[id].description+=' Requires '+stat.toUpperCase()+' '+n+' to equip.';
/* Dialogue checks and optional bounties. */
const choicesContext=contextData;contextData=function(e){let d=choicesContext(e);if(e?.role==='guild')d.actions.push(['Bounties','bounties']);if(e?.role==='market')d.actions.push(['Buyback','buyback']);if(e?.role==='recruit'&&RECRUIT[e.member]&&!s.roster.includes(e.member)&&(s.attributes?.charisma||0)>=2)d.actions.push(['Ask for advice','affinitytalk']);if(e?.type==='enemy'&&(s.attributes?.perception||0)>=2)d.actions.push(['Study weakness','weakness']);if(e?.role==='traveller')d.actions=[['Specialist wares','traveller']];return d};
const BOUNTIES=[['burrower-pack','Shell scavengers',28],['ridge-drake','The glider hunt',45],['nest-stoneclaw','Stoneclaw hunt',75],['cistern-wisp','Light in the cistern',60]];
function bountyMenu(){s.bounties??={};openModal('<div class="eyebrow">TRAINING HALL · HUNTS</div><h2>Bounty board</h2><p>Hunt named creatures across the Plains. Return here to claim rewards.</p>'+BOUNTIES.map(([id,name,gold])=>{let st=s.bounties[id],done=s.flags[id]?.gone;return '<div class="quest"><strong>'+name+' · '+gold+' spheres</strong><p>'+({'burrower-pack':'Bridge Approach','ridge-drake':'Rockbud Terrace','nest-stoneclaw':'Greatshell Nest','cistern-wisp':'Ancient Cistern'})[id]+'</p><button data-bounty="'+id+'" '+(st==='claimed'||st==='active'&&!done?'disabled':'')+'>'+(st==='claimed'?'Claimed':st==='active'?done?'Claim':'Hunting':'Accept')+'</button></div>'}).join(''));
 $$('[data-bounty]').forEach(el=>el.onclick=()=>{let id=el.dataset.bounty,row=BOUNTIES.find(x=>x[0]===id);if(!s.bounties[id])s.bounties[id]='active';else if(s.bounties[id]==='active'&&s.flags[id]?.gone){s.bounties[id]='claimed';s.gold+=row[2];s.contribution+=5;log('Bounty completed: '+row[1])}saveVitals();bountyMenu()})
}
const oldTrade=trade;trade=function(id){let q=s.bag[id]||0,price=Math.floor((ITEMS[id]?.price||0)*.55),selling=shopMode==='sell';oldTrade(id);if(selling&&(s.bag[id]||0)<q){s.buyback??=[];s.buyback.unshift({id,price:Math.ceil(price*1.10)});s.buyback=s.buyback.slice(0,12);safeSave()}}
function buybackMenu(){let list=s.buyback||[];openModal('<div class="eyebrow">QUARTERMASTER · RECENT SALES</div><h2>Buyback</h2>'+ (list.length?list.map((r,i)=>'<div class="item-row"><span class="item-icon">'+itemIcon(r.id)+'</span><div class="item-info"><b>'+ITEMS[r.id].name+'</b><p>'+r.price+' spheres</p></div><button data-buyback="'+i+'" '+(s.gold<r.price?'disabled':'')+'>Recover</button></div>').join(''):'<p>No recently sold equipment or materials.</p>'));drawItemIcons();$$('[data-buyback]').forEach(el=>el.onclick=()=>{let i=Number(el.dataset.buyback),r=s.buyback[i];if(!r||s.gold<r.price)return;s.gold-=r.price;addItem(r.id);s.buyback.splice(i,1);saveVitals();buybackMenu()})}
const travellingLocations=['town','north','road'];for(let [i,z] of travellingLocations.entries())placeNear(world[z],'traveller-'+z,'npc',z==='town'?12:8,z==='town'?8:9,{name:'Vey, itinerant artisan',role:'traveller',travelIndex:i,dialogue:'Rare materials and strange recipes from beyond the warcamps.'});
const baseLive=live;live=function(e){return baseLive(e)&&(e.travelIndex===undefined||e.travelIndex===(s.day-1)%travellingLocations.length)}
function travellerMenu(){s.travellerStock??={};const stockIds=['wing','storm_dust','gem','shell'],today=s.travellerStock[s.day]??={};openModal('<div class="eyebrow">ITINERANT ARTISAN</div><h2>Specialist materials</h2><p>Vey visits a different region each day. Limited daily stock.</p>'+stockIds.map(id=>{let n=today[id]||0,price=ITEMS[id].price*2;return '<div class="item-row"><span class="item-icon">'+itemIcon(id)+'</span><div class="item-info"><b>'+ITEMS[id].name+'</b><p>'+Math.max(0,2-n)+' remaining · '+price+' spheres</p></div><button data-travelbuy="'+id+'" '+(n>=2||s.gold<price?'disabled':'')+'>Buy</button></div>'}).join(''));drawItemIcons();$$('[data-travelbuy]').forEach(el=>el.onclick=()=>{let id=el.dataset.travelbuy,n=today[id]||0,price=ITEMS[id].price*2;if(n>=2||s.gold<price)return;s.gold-=price;addItem(id);today[id]=n+1;safeSave();travellerMenu()})}
const extrasAct=actOn;actOn=function(act){if(!selected||!near(selected)||battle)return extrasAct(act);mapActionDepth++;try{if(act==='bounties'){bountyMenu();return}if(act==='buyback'){buybackMenu();return}if(act==='traveller'){travellerMenu();return}if(act==='weakness'){let e=enemyForEntity(selected);notice(e.weakness?'Weak against '+weaknessNames[e.weakness]+'.':e.desc);return}if(act==='affinitytalk'){let id=selected.member;notice(PARTY[id].name+' shares a useful tip: '+RECRUIT[id].request);return}return extrasAct(act)}finally{mapActionDepth--}};
const MASTER_NAMES={spear:'Spear mastery',dagger:'Dagger mastery',sword:'Sword mastery',greatsword:'Greatsword mastery',bow:'Bow mastery',axe:'Axe mastery',flail:'Flail mastery',staff:'Staff mastery',rapier:'Rapier mastery'};
const oldMasterFinish=finishBattle;
finishBattle=function(result){
 let b=battle;if(!b||b.done)return;
 const natural=!b.guild&&!b.dummy&&!b.practice&&!b.entity?.recruitTrial;
 const rivalId=b.entity?.nemesis;
 if(result==='loss'&&natural&&isWilderness(s.zone)&&!b.boss&&!b.escort){
  s.nemeses??={};let prior=rivalId&&s.nemeses[rivalId],id=rivalId||'rival-'+s.zone;
  let key=b.waveCurrent||b.entity?.enemy||'bandit';if(ENEMIES[key])s.nemeses[id]={id,zone:s.zone,enemy:key,rank:Math.min(3,(prior?.rank||0)+1),name:prior?.name||'Scarred '+ENEMIES[key].name,x:Math.min(zone().w-3,Math.max(2,s.x+5)),y:Math.min(zone().h-3,Math.max(2,s.y+4))};
 }
 oldMasterFinish(result);
 if(result==='win'&&natural&&b.done){
  const shape=ITEMS[s.equip.weapon]?.shape||'spear',moves=b.techniques?.size||0,parries=b.perfectParries||0;
  const xp=6+Math.min(12,moves*2)+Math.min(9,parries*3)+(!b.damageTaken&&moves?5:0);
  s.weaponMastery??={};s.weaponMastery[shape]=(s.weaponMastery[shape]||0)+xp;b.rewards.mastery={shape,xp,grade:moves>=4&&parries?'S':moves>=3?'A':moves>=2?'B':'C'};
  if(rivalId&&s.nemeses?.[rivalId]){delete s.nemeses[rivalId];rewardItem(b.rewards,['stormglass','wardbreaker','ashfang'][rand(0,2)]);log('Defeated your nemesis. Its legend ends here.')}
  renderBattleRewards();safeSave()
 }
};
function hydrateRivals(){
 for(let z of Object.values(world))z.entities=z.entities.filter(e=>!e.nemesis||!!s.nemeses?.[e.nemesis]);
 for(let r of Object.values(s.nemeses||{})){let z=world[r.zone];if(!z||z.entities.some(e=>e.id===r.id&&!flag(e).gone))continue;if(flag({id:r.id}).gone)delete s.flags[r.id];z.entities=z.entities.filter(e=>e.id!==r.id);placeNear(z,r.id,'enemy',r.x,r.y,{enemy:r.enemy,variant:r.name,rare:true,roam:true,nemesis:r.id})}
}
const beforeRivalZone=setZone;setZone=function(id,xy){hydrateRivals();beforeRivalZone(id,xy)}
const beforeRivalEnter=enterCampaign;enterCampaign=function(){hydrateRivals();beforeRivalEnter()}
const beforeRivalEnemy=enemyForEntity;enemyForEntity=function(e){let en=beforeRivalEnemy(e),r=e.nemesis&&s.nemeses?.[e.nemesis];return r?{...en,name:r.name+' · Rival '+r.rank,hp:en.hp+r.rank*15,atk:en.atk+r.rank*2,xp:en.xp+r.rank*10,desc:'A rival that remembers your defeat. '+en.desc}:en}
const beforeMasterRewards=renderBattleRewards;renderBattleRewards=function(){beforeMasterRewards();let m=battle?.rewards?.mastery;if(battle?.done&&m){$('#battleRewards').insertAdjacentHTML('beforeend','<div class="mastery-result"><strong>Technique grade '+m.grade+'</strong><span>'+MASTER_NAMES[m.shape]+' +'+m.xp+' XP</span></div>')}}
const beforeMasterInventory=renderInventory;renderInventory=function(){beforeMasterInventory();let btn=$('#attributeButton'),shape=ITEMS[s.equip.weapon]?.shape;if(btn&&shape){let xp=s.weaponMastery?.[shape]||0;btn.title=MASTER_NAMES[shape]+' '+Math.min(5,Math.floor(xp/40))+' · '+xp+' mastery XP';let row=$('#masterySummary');if(row)row.textContent=MASTER_NAMES[shape]+' · Rank '+Math.min(5,Math.floor(xp/40))+' · '+xp+' XP'}}
const salvageCaches=[['cistern','cistern-storm-cache',17,11],['dungeon','warrens-storm-cache',9,15],['nest','nest-storm-cache',18,16]];
for(let [z,id,x,y] of salvageCaches)placeNear(world[z],id,'stormcache',x,y,{name:'Storm-washed salvage'});
const beforeCacheLive=live;live=function(e){if(e.type==='stormcache')return s.day>=2&&s.day%2===0&&s.stormCaches?.[e.id]!==s.day;return beforeCacheLive(e)};
const beforeCacheContext=contextData;contextData=function(e){if(e?.type==='stormcache')return {name:e.name,desc:'A deep fissure has deposited unusual minerals after the recent storm. The deposit replenishes on later storm days.',actions:[['Recover materials','stormcache']]};return beforeCacheContext(e)};
const beforeCacheAct=actOn;actOn=function(act){if(act==='stormcache'&&selected?.type==='stormcache'&&near(selected)&&live(selected)){s.stormCaches??={};s.stormCaches[selected.id]=s.day;addItem('gem');addItem('storm_dust',2);log('Recovered storm-washed gems and dust.');notice('Storm salvage recovered');selected=null;fx('loot');renderAll();return}return beforeCacheAct(act)};
window.BridgeTraining={finishPractice,finishDummy};window.addEventListener('pagehide',clean);showTitle();
})();
