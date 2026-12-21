'use strict';
/* V10: precision tactical combat, an expanded first expedition and exploration. */
(() => {
const $id=id=>document.getElementById(id), active=()=>battle?.realtime&&!battle.done, paused=()=>!$('#modal').hidden||document.hidden;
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
const wp=()=>weaponData[ITEMS[s.equip.weapon]?.shape]||weaponData.sword;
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
 b.realtime=true;b.t=0;b.h={x:105,y:177};b.e={x:290,y:165};b.approach=null;b.queuedAttack=null;b.statusText='Ready — tap Attack or move into range';b.statusUntil=0;b.face={x:1,y:0};b.stamina=100;b.momentum=0;b.stance='balanced';b.order='focus';b.armor=b.enemy.kind==='brute'?4:b.enemy.plate?8:0;b.attack=null;b.enemyAct=null;b.eNext=1.2;b.next=0;b.phase=1;b.hurt=0;b.eHurt=0;b.invul=0;b.dash=null;b.parryUntil=0;b.guard=false;b.bolts=[];b.floats=[];b.crewNext=2.1;b.elapsed=0;b.scout={x:92,y:247};b.members=b.guild?[]:effectiveParty().map((id,i)=>({id,x:65,y:120+i*35,at:1.8+i*.4}));b.obstacles=b.guild?[]:[{x:240,y:103,r:17},{x:295,y:246,r:19}];b.practice=!!b.entity?.practice;if(b.entity?.storyBoss&&!s.syl){b.guardianEscort=true;b.escort=true;b.escortHP=s.chapter1.aid==='aid'?60:s.chapter1.aid==='carry'?50:44;b.escortMax=60;}if(b.practice)b.members=[];
 b.duel=!b.escort&&b.members.length===0;
 if(b.duel){b.h={x:72,y:DUEL_Y};b.e={x:b.enemy.kind==='brute'?398:408,y:DUEL_Y};b.obstacles=[];b.face={x:1,y:0};b.jump=null;b.crouching=false;b.crouchAt=-99;b.risingUntil=-99;b.airUsed=false;b.hVelocity=0;b.eVelocity=0;}
 b.tutorialLevel=(s.combatLessons||0);b.tutorialShown=false;clean();last=0;
}
function getLesson(b){if(b.duel&&(b.practice||!s.duelTutorialSeen))return [b.practice?'Spear training · One-on-one':'One-on-one duel','LEFT / RIGHT move · UP jumps · DOWN crouches. A strikes; hold A then release for a charged strike. Hold B to block; tap just before impact to parry. Try Forward + A to advance, Down + A to sweep, Jump + A to strike in the air, or Down + A in the air to dive. From crouch, Up + A performs a rising strike. Jump low attacks; crouch-block with B. The gold line shows weapon reach. Start or Select opens tactics.'];if(b.duel)return null;if(b.practice)return ['Training drill','Tap Attack to close the gap and strike, or move manually using the D-pad or tapping the arena. The gold circle shows your weapon reach. Tap B to dodge or press B just before a red attack lands to parry. Hold B to guard. Start or Select pauses for tactics.'];if(b.tutorialLevel===0)return ['First field encounter','Move freely. The gold ring shows attack range. Hold A to charge; release to strike. Watch your stamina and time your recovery.'];if(b.tutorialLevel===1)return ['Defence & timing','When the enemy winds up, move outside its red area. Tap B to evade; press B in the last quarter-second before impact for a perfect parry. Hold B to guard and lose less HP.'];if(b.enemy.storyBoss)return ['Guardian trial','Break carapace using charged attacks or well-timed parries. The guardian changes attack patterns at two-thirds and one-third health. Keep moving; it may target the survivor.'];return null}
function maybeTutorial(b){if(b.tutorialShown)return;b.tutorialShown=true;let l=getLesson(b);if(!l)return;openModal('<div class="eyebrow">COMBAT TRAINING</div><h2>'+l[0]+'</h2><p>'+l[1]+'</p><p><b>A</b> attack / charge · <b>B</b> dodge / guard · <b>SELECT</b> tactics</p><button id="lessonGo" class="primary wide">Ready</button>');$('#lessonGo').onclick=()=>{if(b.duel){s.duelTutorialSeen=true;safeSave()}closeModal()}}
const baseBattleControls=renderBattleControls;
renderBattleControls=function(){
 let b=battle;if(!b)return;if(!b.realtime)initArena(b);
 if(b.done){baseBattleControls();return}
 $('#turnStatus').textContent=b.duel?'ONE-ON-ONE DUEL':'PRECISION COMBAT';$('#turnQueue').innerHTML='<small id="arenaWeapon"></small>';$('#continueBattle').hidden=true;$('#battleRewards').hidden=true;$('#battleActions').hidden=false;
 if(!b.uiMounted||!$('#arenaHud')){$('#battleActions').innerHTML='<div class="arena-hud" id="arenaHud"><div class="arena-meters"><div><label>STAMINA <span id="staText"></span></label><progress id="staMeter" max="100"></progress></div><div><label>MOMENTUM <span id="momText"></span></label><progress id="momMeter" max="100"></progress></div></div><div id="arenaMessage" class="arena-message"></div><div class="arena-buttons"><button id="arenaAttack" class="primary">⚔ Attack</button><button id="arenaCharge">Charge</button><button id="arenaGuard">Dodge / parry</button><button id="arenaBlock">Guard</button><button id="arenaMenu">Tactics ⏸</button><button id="arenaHeal">Salve</button></div><p class="arena-hint">'+(b.duel?'← → Move · ↑ Jump · ↓ Crouch · A Attack · B Block':'Tap the arena to move. Attack will approach if out of range; D-pad overrides movement.')+'</p></div>';b.uiMounted=true;}
 $('#arenaAttack').onclick=()=>requestAttack(false);$('#arenaCharge').onclick=()=>requestAttack(true);$('#arenaGuard').textContent=b.duel?'Backstep':'Dodge / parry';$('#arenaGuard').onclick=()=>{b.approach=null;b.walkTarget=null;if(b.duel){if(!b.dash&&cost(b,17)){b.dash={dir:{x:-1,y:0},end:b.t+.25};b.invul=b.t+.29;fx('dodge')}}else defend(false)};$('#arenaBlock').onclick=()=>{if(b.duel)raiseDuelGuard(b,1.2);else{b.approach=null;b.walkTarget=null;b.guard=true;b.guardUntil=b.t+1.2;report(b,'Guard raised',1.1);fx('guard')}};$('#arenaMenu').onclick=()=>crewAvailable(b)?beginCombo('crew'):tactics();$('#arenaHeal').onclick=()=>{if(s.bag.potion){ability('heal');report(b,'Used healing salve',1)}else report(b,'No healing salves',1)};renderEscortStatus();hud(b);updatePad();
 if(!b.tutorialShown)requestAnimationFrame(()=>{if(battle===b&&!b.done)maybeTutorial(b)});
};
function hud(b){if(!b||b.done)return;let w=wp();$('#arenaWeapon').textContent=w.label+' · '+w.range+' reach';$('#staMeter').value=b.stamina;$('#momMeter').value=b.momentum;$('#staText').textContent=Math.floor(b.stamina);$('#momText').textContent=Math.floor(b.momentum)+'%';let en=b.enemyAct;$('#arenaMessage').textContent=crewAvailable(b)?'BOSS ULTIMATE — CREW SHIELD READY':en?.type==='wind'?en.label+(b.duel?(en.height==='low'?' — JUMP / CROUCH BLOCK':en.height==='high'?' — DUCK / BLOCK':' — BLOCK / RETREAT'):' — DODGE / PARRY'):b.statusUntil>b.t?b.statusText:b.approach?'Approaching — your strike is queued':b.attack?'Weapon recovering':b.stamina<15?'Low stamina — create distance':b.practice?'Practice: land strikes and avoid the training spear.':b.armor?'Armour '+b.armor+' · charged strikes break it':(b.stance==='balanced'?('Stay inside your weapon’s '+reachHint(b)+'.'):stances[b.stance].name+' stance');$('#arenaMessage').classList.toggle('danger',en?.type==='wind');$('#arenaMenu').textContent=crewAvailable(b)?'Crew shield!':'Tactics ⏸';$('#arenaMenu').classList.toggle('special-ready',crewAvailable(b));renderHud();renderEscortStatus()}
function report(b,text,seconds=1.3){b.statusText=text;b.statusUntil=b.t+seconds;let el=$('#arenaMessage');if(el)el.textContent=text}
function airHeight(b){if(!b.duel||!b.jump)return 0;let z=clamp((b.t-b.jump.start)/(b.jump.end-b.jump.start),0,1);return Math.sin(Math.PI*z)*b.jump.height}
function posture(b,previousY=input.y){if(!b.duel)return;if(b.jump&&b.t>=b.jump.end){b.jump=null;b.airUsed=false}if(input.y<0&&previousY>=0&&!b.jump&&!b.dash){
 let rise=b.crouching||b.t-b.crouchAt<.24;b.jump={start:b.t,end:b.t+.76,height:64};b.airUsed=false;b.risingUntil=rise?b.t+.38:-99;b.crouching=false;b.approach=null;b.walkTarget=null;fx('dodge');
 }else if(!b.jump){b.crouching=input.y>0;if(b.crouching)b.crouchAt=b.t}
}
function currentMove(b){if(!b.duel)return 'normal';if(b.jump){if(input.y>0)return 'dive';if(b.risingUntil>b.t)return 'rising';return 'air'}if(b.crouching||input.y>0)return 'low';if(input.x>0)return 'advance';return 'normal'}
const duelMoves={normal:{name:'Attack',factor:1},advance:{name:'Advancing strike',factor:1.12,step:18,cost:4},low:{name:'Low sweep',factor:.87,reach:.83,wind:.82,cost:-2},air:{name:'Aerial strike',factor:1.12,reach:.93,cost:3},dive:{name:'Diving strike',factor:1.30,step:12,cost:7,wind:.8},rising:{name:'Rising strike',factor:1.23,step:6,cost:5}};
function requestAttack(charged=false,special=null,move=null){
 let b=battle;if(!active()||paused())return;move=special?'normal':move||currentMove(b);
 if(b.duel&&['air','dive','rising'].includes(move)&&(!b.jump||b.airUsed)){report(b,'One aerial strike per jump');return}
 if(b.attack||b.t<b.next||b.dash){b.queuedAttack={charged,special,move,until:b.t+.75};report(b,'Strike queued',.55);return}
 let w=wp(),reach=w.range+(special?.id==='shard'?22:0);
 // Only a neutral attack (or Syl's special) automatically closes distance; directional strikes are intentional.
 if(move==='normal'&&!b.jump&&!b.crouching&&nearD(b.h,b.e)>reach+w.move*.6){b.approach={charged,special,move,until:b.t+5};b.walkTarget=null;report(b,'Closing distance — '+w.label+' reach',1);return}
 b.approach=null;b.walkTarget=null;attack(charged,special,move)
}
function cost(b,n){if(b.stamina<n){floatText('TIRED','hero','#e8c693');report(b,'Low stamina — recover first');return false}b.stamina-=n;return true}
function attack(charged=false,special=null,move='normal'){
 let b=battle;if(!active()||paused()||b.t<b.next||b.attack||b.dash)return;
 let type=b.duel?duelMoves[move]||duelMoves.normal:duelMoves.normal;if(wp().projectile&&b.duel)type={...type,name:({advance:'Advancing shot',low:'Crouched shot',air:'Aerial shot',dive:'Diving shot',rising:'Rising shot'})[move]||'Shot'};
 if(b.duel&&['air','dive','rising'].includes(move)&&(!b.jump||b.airUsed))return;
 let w={...wp()};w.range*=type.reach||1;w.move+=type.step||0;w.wind*=type.wind||1;w.cost=Math.max(5,w.cost+(type.cost||0));
 let c=w.cost*(charged?1.65:1);if(!cost(b,c))return;
 if(b.duel&&['air','dive','rising'].includes(move))b.airUsed=true;
 let aim=unit(b.h,b.e);b.face=aim;let factor=(charged?1.55:1)*type.factor,buff=special?.factor||1;let wind=w.wind*(charged?1.28:1);if(special?.id==='shard')wind=.33;
 b.attack={start:b.t,impact:b.t+wind,end:b.t+wind+w.rec*(charged?1.15:1),w,aim,charged,factor:factor*buff,special,move,hit:false};b.next=b.attack.end;b.guard=false;
 report(b,special?.syl?'Syl · Lashing strike!':(charged?'Charged ':'')+type.name+'!',.8);fx(charged?'power':special?'magic':'attack');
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
function moveArena(dx,dy,dt,b){if(b.duel)dy=0;if(!dx&&!dy)return;let len=Math.hypot(dx,dy)||1;let speed=(73+stats().dex*1.8)*stances[b.stance].speed*(b.guard?.45:1)*(b.attack?.45:1)*(b.duel&&b.crouching?.40:1);let p=fighterBounds({x:b.h.x+dx/len*speed*dt,y:b.h.y+dy/len*speed*dt},b);if(!b.obstacles.some(o=>nearD(p,o)<o.r+8))b.h=p;b.face=b.duel?{x:1,y:0}:{x:dx/len,y:dy/len}}
function enemyAir(b){let a=b.enemyAct;if(!b.duel||a?.type!=='wind'||a.height!=='overhead')return 0;return Math.sin(Math.PI*clamp((b.t-a.start)/(a.end-a.start),0,1))*38}
function heroDamage(b,a){if(b.duel&&a.move==='low'&&enemyAir(b)>18){report(b,'Enemy leapt over the sweep');floatText('EVADED','enemy','#a9e8dd');return}
 let st=stats(),pen=(stances[b.stance].pen||0)+(a.special?.id==='shard'?b.enemy.plate?2:99:0);let def=Math.max(0,b.enemy.def+(b.armor||0)*1.1-pen),d=Math.max(2,Math.round((st.atk*a.w.hit*a.factor*stances[b.stance].atk*(1+b.momentum/230)-def*.67)*(b.guild?matchup(s.className,b.enemy.className):1)));
 if(a.charged||a.special?.id==='shard'){b.armor=Math.max(0,b.armor-Math.ceil(a.w.crush||1));if(b.armor===0)floatText('ARMOUR OPEN','enemy','#efd99b')}
 if(b.eGuardUntil>b.t&&!a.charged&&a.special?.id!=='shard'){d=Math.max(1,Math.round(d*.35));floatText('BLOCK','enemy','#f1daad');fx('block')}
 b.hp=Math.max(0,b.hp-d);b.momentum=Math.min(100,b.momentum+(a.charged?16:10));b.eHurt=b.t+.19;report(b,'Hit! −'+d+' HP',1);floatText('-'+d,'enemy','#ffdfab');fx('hit');
}
function resolveAttack(b,a){if(a.hit||b.t<a.impact)return;a.hit=true;
 if(a.w.projectile){let dir=unit(b.h,b.e);b.bolts.push({p:{...b.h},dir,distance:0,attack:a});return}
 let aim=a.aim,travel=a.w.move*(a.charged?1.2:1);let p=fighterBounds(add(b.h,aim,travel),b);if(!b.obstacles.some(o=>nearD(p,o)<o.r+8))b.h=p;
 if(b.duel&&a.move==='dive'&&b.jump)b.jump.end=Math.min(b.jump.end,b.t+.12);let d=nearD(b.h,b.e);if(d<=a.w.range+(a.special?.id==='shard'?22:0))heroDamage(b,a);else{report(b,'Out of reach — move closer');floatText('OUT OF REACH','hero','#d4c2a1');b.momentum=Math.max(0,b.momentum-5)}
}
function enemyHit(b,a){if(b.duel)b.enemyImpact={...a,until:b.t+.24};
 let target=(a.target==='scout'&&b.escort&&!b.intercept)?b.scout:b.h,within=nearD(target,a.targetPos)<=a.radius;
 if(a.target==='scout'&&b.escort&&!b.intercept){let dmg=Math.max(6,Math.round(b.enemy.atk*.9));dmg=crewMitigate(b,a,dmg);if(b.protectiveCharges>0){dmg=Math.ceil(dmg*.35);b.protectiveCharges--;b.crewGuarded=true}if(b.order==='protect'&&b.members.length){dmg=Math.ceil(dmg*.55);b.crewGuarded=true}b.escortHP=Math.max(0,b.escortHP-dmg);floatText('-'+dmg,'scout','#ffaaaa');return}
 if(a.target==='scout'&&b.intercept){b.intercept=false;b.crewGuarded=true;within=true}
 if(b.duel&&((a.height==='low'&&airHeight(b)>18)||(a.height==='high'&&b.crouching)))within=false;
 if(!within){floatText('EVADED','hero','#a9e8dd');b.momentum=Math.min(100,b.momentum+9);return}
 if(b.t<=b.parryUntil&&guardFits(b,a)){b.armor=Math.max(0,b.armor-2);b.momentum=Math.min(100,b.momentum+22);b.eNext=b.t+1.35;floatText('PERFECT PARRY','hero','#a4edff');fx('block');b.parryUntil=0;return}
 if(b.t<=b.invul){floatText('DODGE','hero','#9fe3c6');return}
 let st=stats(),d=Math.max(2,Math.round((b.enemy.atk*a.power-st.def*.68)*stances[b.stance].def*(b.guild?matchup(b.enemy.className,s.className):1)));
 if(b.guard&&b.stamina>=8&&guardFits(b,a)){b.stamina-=8;d=Math.max(1,Math.ceil(d*.33));floatText('GUARD −'+d,'hero','#ebd39f');fx('block')}else{floatText('-'+d,'hero','#ff9f9e');fx('hit');b.momentum=Math.max(0,b.momentum-18)}
 d=crewMitigate(b,a,d);if(b.protectiveCharges>0){b.protectiveCharges--;d=Math.ceil(d*.35)}s.hp=Math.max(0,s.hp-d);b.hurt=b.t+.23;
}
function enemyAI(b,dt){let e=b.enemy,brute=e.kind==='brute',quick=e.kind==='wolf'||e.className==='ranger',d=nearD(b.h,b.e),phase=b.hp<e.hp/3?3:b.hp<e.hp*2/3?2:1;
 if(phase!==b.phase){b.phase=phase;if(brute||b.entity?.boss){floatText(phase===2?'CARAPACE CRACKS':'FRENZY','enemy','#f9b46c');b.armor=Math.max(0,b.armor-1);fx('boss')}}
 if(b.enemyAct){let a=b.enemyAct;if(b.t>=a.end){if(a.type==='wind'){enemyHit(b,a);b.enemyAct={type:'recover',end:b.t+(brute?.8:.45)};b.eNext=b.t+(quick?.9:brute?1.45:1.25)/(1+.16*(phase-1))}else b.enemyAct=null}return}
 if(b.t<b.eNext)return;
 let range=e.ranged?170:e.shard?88:brute?76:quick?43:55;
 if(e.ranged&&d<78){let dir=unit(b.h,b.e);b.e=fighterBounds(add(b.e,dir,dt*68),b,'enemy');return}if(d>range){let dir=unit(b.e,b.h),p=fighterBounds(add(b.e,dir,dt*(quick?113:brute?54:75)),b,'enemy');if(b.obstacles.some(o=>nearD(p,o)<o.r+10)){p=fighterBounds(add(b.e,{x:-dir.y,y:dir.x},dt*85),b,'enemy')}b.e=p;return}
 b.enemyCount=(b.enemyCount||0)+1;let scoutTarget=!!b.escort&&b.enemyCount%3===0&&(!b.guardianEscort||b.phase>=2),heavy=(brute||b.entity?.boss||b.entity?.storyBoss)&&b.enemyCount%3===0||e.shard&&b.enemyCount%2===0,target=scoutTarget?b.scout:b.h;
 if(e.plate&&b.enemyCount%3===1)b.eGuardUntil=b.t+1.1;
 let radius=scoutTarget?43:heavy?77:e.shard?62:quick?34:45,power=heavy?1.65:phase===3&&brute?1.18:1;
 let ultimate=heavy&&(brute||b.entity?.boss||b.entity?.storyBoss),height=b.duel?(heavy?'overhead':b.enemyCount%4===2?'low':b.enemyCount%4===3?'high':'mid'):'mid';
 b.enemyAct={type:'wind',heavy,ultimate,height,target:scoutTarget?'scout':'hero',targetPos:{...target},radius,power,start:b.t,end:b.t+(scoutTarget?1.45:heavy?1.05:quick?.53:.76)/(1+.10*(phase-1)),label:ultimate?'BOSS ULTIMATE':scoutTarget?'CREW TARGETED':height==='low'?'LOW SWEEP':height==='high'?'HIGH STRIKE':height==='overhead'?'OVERHEAD STRIKE':heavy?'CRUSHING BLOW':e.ranged?'RANGED VOLLEY':quick?'LUNGE':'INCOMING STRIKE'};b.escortThreat=scoutTarget;fx(heavy?'boss':'guard');
}
function simulate(t){
 let b=battle;if(!active()){last=t;return}let dt=Math.min(.045,Math.max(0,(t-(last||t))/1000));last=t;if(b.combo){tickCombo(b);return}if(paused())return;let hx=b.h.x,ex=b.e.x;b.t+=dt;b.elapsed+=dt;posture(b);
 if(input.b!==null&&performance.now()-input.b>=180&&(!b.duel||!b.attack||b.t>=b.attack.impact))b.guard=true;else if(b.guardUntil&&b.t>b.guardUntil){b.guard=false;b.guardUntil=0}
 if(input.a!==null&&performance.now()-input.a>480&&!b.attack)b.charging=true;
 if(b.dash){b.h=fighterBounds(add(b.h,b.dash.dir,dt*220),b);if(b.t>=b.dash.end)b.dash=null}
 else if(input.x||!b.duel&&input.y){b.approach=null;b.walkTarget=null;moveArena(input.x,input.y,dt,b)}
 else if(b.approach){let action=b.approach,w=wp(),reach=w.range+(action.special?.id==='shard'?22:0);if(b.t>action.until){b.approach=null;report(b,'Could not reach — move with D-pad')}else if(nearD(b.h,b.e)<=reach+w.move*.6){b.approach=null;attack(action.charged,action.special,action.move)}else{let dir=unit(b.h,b.e),old={...b.h};moveArena(dir.x,dir.y,dt,b);if(nearD(old,b.h)<.01)moveArena(-dir.y,dir.x,dt,b)}}
 else if(b.walkTarget){b.walkTarget=fighterBounds(b.walkTarget,b);let d=nearD(b.h,b.walkTarget);if(d<5)b.walkTarget=null;else{let dir=unit(b.h,b.walkTarget);moveArena(dir.x,dir.y,dt,b)}}
 if(b.queuedAttack&&b.t>=b.next&&!b.attack&&!b.dash){let a=b.queuedAttack;b.queuedAttack=null;if(b.t<=a.until)requestAttack(a.charged,a.special,a.move)}
 if(b.guard)b.stamina=Math.max(0,b.stamina-dt*9);else if(!b.attack&&input.a===null)b.stamina=Math.min(100,b.stamina+dt*22);
 if(b.attack){resolveAttack(b,b.attack);if(b.t>=b.attack.end)b.attack=null}
 for(let p of b.bolts){let step=dt*350;p.p=add(p.p,p.dir,step);p.distance+=step;if(nearD(p.p,b.e)<23){heroDamage(b,p.attack);p.distance=999}}
 b.bolts=b.bolts.filter(p=>p.distance<p.attack.w.range&&p.p.x>0&&p.p.x<480&&p.p.y>45&&p.p.y<300);
 enemyAI(b,dt);b.hVelocity=dt?(b.h.x-hx)/dt:0;b.eVelocity=dt?(b.e.x-ex)/dt:0;b.escortThreat=b.enemyAct?.target==='scout'&&b.enemyAct.type==='wind';
 if(b.members.length){for(let [i,m] of b.members.entries()){let target=b.order==='protect'?(b.escort?b.scout:b.h):b.e,dir=unit(m,target),d=nearD(m,target);if(d>44)m.x+=dir.x*dt*65,m.y+=dir.y*dt*65;if(b.t>=m.at){m.at=b.t+2.3-i*.12;if(b.order!=='protect'&&nearD(m,b.e)<70){let damage=3+(PARTY[m.id].atk||0)+(s.chapter2.trust[m.id]||0);b.hp=Math.max(0,b.hp-damage);floatText('-'+damage,'enemy','#9ec9c9');m.swing=b.t+.24}else if(b.order==='protect'&&m.id==='rock'&&s.hp<stats().hp){s.hp=Math.min(stats().hp,s.hp+2)}}}}
 if(b.t-liveUI>.13||b.t<liveUI){liveUI=b.t;hud(b)}
 if(b.hp<=0||s.hp<=0||b.escort&&b.escortHP<=0){clean();if(b.practice){finishPractice(b.hp<=0);return}if(b.hp<=0&&s.hp>0&&(!b.escort||b.escortHP>0))finishBattle('win');else finishBattle('loss')}
}
function finishPractice(won){let b=battle;b.done=true;b.result=won?'win':'loss';s.hp=b.practiceHP;s.mp=b.practiceMP;delete s.arenaSnapshot;s.chapter1.trained=won;s.combatLessons=Math.max(1,s.combatLessons||0);b.rewards={items:{},xp:0,gold:0,skillXP:0};if(won){s.gold+=12;b.rewards.gold=12;addItem('potion',1);b.rewards.items.potion=1;log('Training complete. Gaz’s crew trusts your spear.');}renderAll();safeSave()}
const baseFinish=finishBattle;finishBattle=function(result){let b=battle;clean();let shardDrop=false;if(result==='win'&&!b.guild){s.combatLessons=(s.combatLessons||0)+1;if(b.entity?.chapterTrial){s.chapter1[b.entity.chapterTrial]=true;log('Trial cleared: '+b.enemy.name);}shardDrop=!!b.enemy.shard&&Math.random()<.65}if(!b.guild)advanceClock(Math.max(8,Math.floor((b.elapsed||5)/4)),false);let escort=b.escort;if(b.guardianEscort){b.escort=false;if(result==='win'&&b.escortHP>0){s.chapter1.alignment++;log('Protected the surviving bridgeman against the guardian.')}}baseFinish(result);if(b.guardianEscort)b.escort=escort;if(shardDrop){rewardItem(b.rewards,'shardblade');log('Recovered a Shardblade from the deserter.');renderBattleRewards();safeSave()}};
const originalBattle=startBattle;startBattle=function(e){if(e.storyBoss&&!s.syl&&!(s.chapter1.trialA&&s.chapter1.trialB&&s.chapter1.rescued)){toast('Clear both trial chambers and help the wounded crew.');return}audio.cancelVoice();originalBattle(e)};
const comboSymbols={right:'→',left:'←',up:'↑',down:'↓',a:'A',b:'B'};
function crewAvailable(b){return !!(b?.members?.length&&b.enemyAct?.type==='wind'&&b.enemyAct.ultimate&&b.t>=(b.crewSpecialNext||0))}
function crewMitigate(b,a,damage){if(a.ultimate&&b.crewShieldUntil>b.t){b.crewShieldUntil=0;b.crewGuarded=true;floatText('CREW SHIELD','hero','#a8efe5');return Math.max(1,Math.ceil(damage*.25))}return damage}
function beginCombo(kind){
 const b=battle;if(!active()||b.combo)return;
 if(kind==='syl'&&(!s.syl||s.equip.weapon!=='sylspear'||s.mp<8||b.t<(b.sylNext||0)||b.stamina<wp().cost)){report(b,'Syl needs 8 SL, stamina and recovery');return}
 if(kind==='crew'&&!crewAvailable(b)){report(b,'Crew shield is available during a boss ultimate');return}
 const seq=kind==='syl'?['right','a','up']:['down','b','left'];
 b.combo={kind,seq,index:0,deadline:performance.now()+3500};
 openModal('<div class="eyebrow">TIMED SPECIAL</div><h2>'+(kind==='syl'?'Syl · Lashing strike':'Bridge Four · Shield wall')+'</h2><p>Tap the three inputs in order before time runs out. Combat is briefly paused.</p><div id="comboSequence" class="combo-sequence">'+seq.map((v,i)=>'<span data-combo-step="'+i+'">'+comboSymbols[v]+'</span>').join('')+'</div><progress id="comboTimer" max="3500" value="3500"></progress><p id="comboTime">3.5 s remaining</p><div class="combo-keys">'+Object.keys(comboSymbols).map(k=>'<button data-combo-key="'+k+'" aria-label="'+k+'">'+comboSymbols[k]+'</button>').join('')+'</div><button id="comboCancel" class="quiet wide">Cancel</button>');
 $$('[data-combo-key]').forEach(el=>el.onclick=()=>comboInput(el.dataset.comboKey));$('#comboCancel').onclick=()=>endCombo(false,'Cancelled');
}
function endCombo(success,reason='Sequence missed'){
 let b=battle,q=b?.combo;if(!q)return;b.combo=null;closeModal();
 if(!success){if(q.kind==='syl')b.sylNext=b.t+2;else b.crewSpecialNext=b.t+2;report(b,reason,1.5);return}
 if(q.kind==='syl'){s.mp-=8;b.sylNext=b.t+6;requestAttack(false,{id:'shard',factor:2.15,syl:true})}
 else{b.crewShieldUntil=b.t+3;b.crewSpecialNext=b.t+8;report(b,'Shield wall ready · ultimate damage reduced by 75%',1.8);fx('guard')}
}
function tickCombo(b){let q=b.combo;if(!q)return;if($('#modal').hidden){endCombo(false,'Sequence cancelled');return}let remaining=Math.max(0,q.deadline-performance.now());if(!remaining){endCombo(false,'Time ran out');return}let meter=$('#comboTimer'),label=$('#comboTime');if(meter)meter.value=remaining;if(label)label.textContent=(remaining/1000).toFixed(1)+' s remaining'}
function comboInput(key){let b=battle,q=b?.combo;if(!q)return false;if(performance.now()>=q.deadline){endCombo(false,'Time ran out');return true}if(key!==q.seq[q.index]){endCombo(false,'Wrong input — sequence missed');return true}q.index++;let el=$('[data-combo-step="'+(q.index-1)+'"]');if(el)el.classList.add('complete');fx('click');if(q.index===q.seq.length)endCombo(true);return true}
function tactics(){let b=battle;if(!active())return;clean();let list=skillActions.filter(a=>!['attack','guard','run'].includes(a.id)&&(!a.escort||b.escort)&&(!a.ideal||s.chapter2.ideal)&&(!a.bond||syltier()>=a.bond)&&(!a.skill||rankOf(a.skill)>0&&(!a.kind||a.kind!=='flame'||s.syl)));
 if(ITEMS[s.equip.weapon]?.shard)list.unshift(s.equip.weapon==='sylspear'?{id:'sylcombo',name:'Syl · Lashing strike',mp:8,note:'8 SL · timed 3-input special'}:{id:'shard',name:'Shard strike',note:wp().cost+' stamina · armour-piercing surge'});if(crewAvailable(b))list.unshift({id:'crewcombo',name:'Crew shield wall',note:'Timed defence against the boss ultimate'});
 openModal('<div class="eyebrow">PAUSED · TACTICS</div><h2>Battle orders</h2><p>Choose an ability, stance or crew order. Combat is paused while this menu is open.</p>'+(b.duel?'<details class="duel-help"><summary>Directional attacks</summary><p>→ + A: advancing strike · ↓ + A: low sweep · ↑ then A: aerial strike · in air ↓ + A: dive · crouch then ↑ + A: rising strike. Hold B to guard; use ↓ + B against low attacks.</p></details>':'')+'<div class="choice-stack">'+list.map(a=>'<button data-tech="'+a.id+'" '+((a.mp&&s.mp<a.mp)||['heal','aidcrew'].includes(a.id)&&!s.bag.potion?'disabled':'')+'><b>'+a.name+'</b> · '+a.note+'</button>').join('')+'</div><h3>Stance</h3><div class="shop-tabs">'+Object.entries(stances).filter(([k])=>k==='balanced'||s.level>=2||s.chapter1.trained).map(([k,v])=>'<button data-stance="'+k+'" '+(b.stance===k?'class="selected"':'')+'>'+v.name+'</button>').join('')+'</div>'+(b.members.length?'<h3>Crew orders</h3><div class="shop-tabs"><button data-order="focus">Focus fire</button><button data-order="protect">Protect</button></div>':'')+'<button id="arenaEscape" class="quiet wide">Retreat</button><button id="arenaResume" class="primary wide">Resume</button>');
 $$('[data-tech]').forEach(el=>el.onclick=()=>{let id=el.dataset.tech;closeModal();ability(id)});$$('[data-stance]').forEach(el=>el.onclick=()=>{b.stance=el.dataset.stance;closeModal()});$$('[data-order]').forEach(el=>el.onclick=()=>{b.order=el.dataset.order;closeModal()});$('#arenaResume').onclick=closeModal;$('#arenaEscape').onclick=()=>{closeModal();if(b.practice){finishPractice(false);return}finishBattle('escape')};
}
function ability(id){let b=battle;if(!active())return;let a=stats();if(id==='sylcombo'){beginCombo('syl');return}else if(id==='crewcombo'){beginCombo('crew');return}else if(id==='heal'){if(takeItem('potion')){s.hp=Math.min(a.hp,s.hp+30);fx('heal')}}else if(id==='aidcrew'){if(b.escort&&takeItem('potion')){b.escortHP=Math.min(60,b.escortHP+25);b.crewAided=true;fx('heal')}}else if(id==='intercept'){b.intercept=true;b.crewGuarded=true;floatText('INTERPOSE','hero','#eee2a5')}else if(id==='protectlash'&&s.mp>=6){s.mp-=6;b.protectiveCharges=2;fx('magic')}else if(id==='sylmend'&&s.mp>=8){s.mp-=8;s.hp=Math.min(a.hp,s.hp+25);fx('heal')}else if(id==='shard'&&ITEMS[s.equip.weapon]?.shard&&b.stamina>=wp().cost){requestAttack(false,{id:'shard',factor:1.9})}else{let k=SKILL_ATTACKS[id]||id==='sylwind'&&{mp:10,base:2.1,per:0,skill:'power'};if(k&&s.mp>=k.mp&&b.t>=b.next&&!b.attack&&!b.dash&&b.stamina>=wp().cost){s.mp-=k.mp;requestAttack(false,{id,factor:k.base+k.per*rankOf(k.skill)})}}hud(b)}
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
 let begin=e=>{if(battle?.combo){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();comboInput(d[0]>0?'right':d[0]<0?'left':d[1]<0?'up':'down');return}if(!active()||paused())return;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();capture(el,e);padDirs.set(token,d);keyboardDir();battle.approach=null;battle.walkTarget=null;moveArena(input.x,input.y,.085,battle)};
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
function enemyArt(b){let k=b.enemy.kind,p=b.e,brute=k==='brute',tint=b.enemy.plate?'hue-rotate(95deg) saturate(.65)':b.enemy.shard?'hue-rotate(200deg)':b.enemy.tint||null;ctx.save();if(tint)ctx.filter=tint;if(b.eHurt>b.t)ctx.globalAlpha=.65;let image=cut[k];if(window.BridgeArt?.enemy(ctx,k,p.x,p.y+8,brute?105:k==='wolf'?62:73,{tint:tint||'',flash:b.eHurt>b.t,flip:p.x<b.h.x})){ctx.restore();return}if(image&&arenaEnemyReady&&atlas.naturalWidth){let scaleX=atlas.naturalWidth/1536,scaleY=atlas.naturalHeight/1024;let size=brute?96:k==='wolf'?56:66;ctx.drawImage(atlas,image[0]*scaleX,image[1]*scaleY,image[2]*scaleX,image[3]*scaleY,p.x-size/2,p.y-size*.80,size,size)}else person(ctx,p,'bandit',unit(p,b.h),null,1.25);ctx.restore()}
function drawArena(b,t){ctx.setTransform(cv.width/480,0,0,cv.height/312,0,0);let c=ctx;c.globalAlpha=1;c.filter='none';c.fillStyle='#39464d';c.fillRect(0,0,480,312);
 // textured walkable arena, clear of perspective ambiguity.
 if(!window.BridgeArt?.floor(c,isDungeon(s.zone))&&arenaTilesReady&&terrainArt.naturalWidth){let iw=terrainArt.naturalWidth/3,ih=terrainArt.naturalHeight/3;for(let y=45;y<312;y+=52)for(let x=0;x<480;x+=52){let col=isDungeon(s.zone)?0:0,row=isDungeon(s.zone)?1:0;c.drawImage(terrainArt,col*iw+4,row*ih+4,iw-8,ih-8,x,y,52,52)}}
 let g=c.createLinearGradient(0,0,0,312);g.addColorStop(0,'#0d1727');g.addColorStop(.2,'#10263c36');g.addColorStop(.8,'#0a152222');g.addColorStop(1,'#07131f');c.fillStyle=g;c.fillRect(0,0,480,312);
 c.strokeStyle='#9caaae77';c.lineWidth=1;c.strokeRect(field.l-5,field.t-5,field.r-field.l+10,field.b-field.t+10);
 for(let o of b.obstacles){ring(c,o.x,o.y+8,o.r+4,9,'#131b2299',true);c.fillStyle='#4a5459';c.beginPath();c.moveTo(o.x-o.r,o.y+8);c.lineTo(o.x-o.r*.7,o.y-12);c.lineTo(o.x+5,o.y-19);c.lineTo(o.x+o.r,o.y-7);c.lineTo(o.x+o.r,o.y+8);c.fill();c.strokeStyle='#8b9695';c.stroke()}
 if(b.enemyAct?.type==='wind'){let a=b.enemyAct,p=a.targetPos,progress=clamp((b.t-a.start)/(a.end-a.start),0,1);ring(c,p.x,p.y,a.radius,a.radius,'#d64c3e36',true);ring(c,p.x,p.y,a.radius,a.radius,'#ff765c');ring(c,p.x,p.y,a.radius*progress,a.radius*progress,'#ffad78');textPixel(c,a.label,p.x,p.y+a.radius+10,'#ffd0ad',9)}
 let w=wp();ring(c,b.h.x,b.h.y,w.range,w.range,'#e7cb86a0');if(b.charging)ring(c,b.h.x,b.h.y,16+Math.sin(t/85)*3,16,'#f4d998',true);
 let list=[{p:b.h,draw:()=>{ring(c,b.h.x,b.h.y+6,17,6,'#15222baa',true);person(c,b.h,'hero',b.face,b.hurt>b.t?'brightness(1.6)':null,1.16)}},{p:b.e,draw:()=>{ring(c,b.e.x,b.e.y+6,b.enemy.kind==='brute'?36:22,8,'#121920bb',true);enemyArt(b)}}];for(let m of b.members)list.push({p:m,draw:()=>{person(c,m,'party',unit(m,b.e),null,.85);textPixel(c,PARTY[m.id].name,m.x,m.y+12,'#e2e6c9',8);if(m.swing>b.t)ring(c,m.x,m.y,24,18,'#b7e0e3')}});if(b.escort)list.push({p:b.scout,draw:()=>{person(c,b.scout,'party',{x:0,y:1},null,.8);textPixel(c,'SCOUT',b.scout.x,b.scout.y+12,'#a4ded6',8)}});list.sort((a,b)=>a.p.y-b.p.y).forEach(a=>a.draw());
 if(b.crewShieldUntil>b.t){for(let m of b.members)ring(c,m.x,m.y-12,27,32,'#a8efe5');ring(c,b.h.x,b.h.y-13,40,37,'#a8efe5')}
 if(b.guard||b.parryUntil>b.t||b.protectiveCharges>0)ring(c,b.h.x,b.h.y-13,26,34,b.parryUntil>b.t?'#b8ecff':'#f0d69c');
 if(b.attack){let a=b.attack,z=clamp((b.t-a.start)/(a.end-a.start),0,1),ang=Math.atan2(a.aim.y,a.aim.x);c.save();c.translate(b.h.x,b.h.y-10);c.rotate(ang);c.strokeStyle=a.special?.id==='shard'?'#b2efff':a.charged?'#ffdc94':'#ecf2e4';c.lineWidth=a.special?5:3;c.shadowBlur=8;c.shadowColor=c.strokeStyle;if(a.w.projectile){c.beginPath();c.arc(4,0,16,-1.4,1.4);c.stroke()}else if(a.w.arc<.9){c.beginPath();c.moveTo(7,0);c.lineTo(a.w.range*Math.sin(Math.PI*z)+12,0);c.stroke()}else{c.beginPath();c.arc(0,0,a.w.range*.82,-a.w.arc/2+z*.8,a.w.arc/2+z*.8);c.stroke()}c.restore()}
 for(let bolt of b.bolts){c.strokeStyle='#efcca0';c.lineWidth=2;c.beginPath();c.moveTo(bolt.p.x,bolt.p.y);c.lineTo(bolt.p.x-bolt.dir.x*15,bolt.p.y-bolt.dir.y*15);c.stroke()}
 if(s.syl&&!s.sylForm)drawSyl(c,b.h.x-22,b.h.y-32,t,.9);
 battleOverlay(b,t,c);
}
function battleOverlay(b,t,c){
 c.fillStyle='#101e2de8';c.fillRect(8,8,205,48);c.fillRect(267,8,205,48);textPixel(c,'KALADIN',110,20,'#e4e1d1',10);textPixel(c,b.enemy.name.toUpperCase().slice(0,26),369,20,'#f0dfc3',10);canvasBar(15,26,190,7,s.hp,stats().hp,'#70b698','HP '+s.hp+'/'+stats().hp);canvasBar(275,26,189,7,b.hp,b.enemy.hp,'#d46966','HP '+b.hp+'/'+b.enemy.hp);textPixel(c,'SL '+s.mp+'  ·  '+stances[b.stance].name.toUpperCase(),110,52,'#bde6fa',8);textPixel(c,b.armor?'ARMOUR '+b.armor+' · PHASE '+b.phase:'PHASE '+b.phase,369,52,'#e6cfaa',8);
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
 const air=airHeight(b),crouch=b.crouching&&!b.jump,hBob=Math.abs(b.hVelocity)>5?Math.sin(t/80)*2:Math.sin(t/350)*.6,eBob=Math.abs(b.eVelocity)>5?Math.sin(t/85)*2:Math.sin(t/370)*.8;
 const hX=b.h.x+(b.hurt>b.t?-5:0),eX=b.e.x+(b.eHurt>b.t?5:0),hY=y-air+hBob,eY=y-enemyAir(b)+eBob;
 ring(c,hX,y+2,31,7,'#0e151cb0',true);ring(c,eX,y+2,b.enemy.kind==='brute'?47:32,8,'#0e151cb0',true);
 const heroSpear=ITEMS[s.equip.weapon]?.shape==='spear',heroOptions={flash:b.hurt>b.t,tilt:.08*hMotion+clamp(b.hVelocity/1000,-.07,.07)+(b.attack?.move==='dive'?.11:0),squash:crouch?.66:b.guard?.94:1,tint:s.sylForm?'brightness(1.13) saturate(.9)':''};
 if(!heroSpear||!window.BridgeArt?.fighter(c,'hero',hX,hY,138,135,heroOptions)){c.save();c.translate(hX,hY);if(crouch)c.scale(1,.66);sprite(c,0,0,'hero',1,1.95,b.guard?'guard':b.attack?'attack':Math.abs(b.hVelocity)>5||b.jump?'run':'idle',b.attack?hMotion:t/600,b.hurt>b.t);c.restore()}
 const kind=b.guild?(b.enemy.className==='warden'?'hero':b.enemy.className==='arcanist'?'wraith':'bandit'):b.enemy.kind;
 const tint=b.enemy.plate?'hue-rotate(95deg) saturate(.65)':b.enemy.shard?'hue-rotate(200deg)':b.guild?'hue-rotate(130deg) saturate(.65)':b.enemy.tint||'';
 const enOptions={flip:kind==='hero',flash:b.eHurt>b.t,tilt:eMotion+clamp(b.eVelocity/1000,-.06,.06),tint,squash:b.enemyAct?.type==='wind'&&b.enemyAct.height==='low'?.72:b.eGuardUntil>b.t?.95:1};
 if(!window.BridgeArt?.fighter(c,kind,eX,eY,b.enemy.kind==='brute'?180:138,b.enemy.kind==='brute'?153:135,enOptions))sprite(c,eX,eY,b.enemy.kind,-1,b.enemy.kind==='brute'?2:1.95,b.enemyAct?.type==='wind'?'attack':Math.abs(b.eVelocity)>5?'run':'idle',t/600,b.eHurt>b.t);
 if(s.syl&&!s.sylForm)drawSyl(c,b.h.x-26,y-113,t,1.05);
 if(b.charging){ring(c,b.h.x,y-56,31+Math.sin(t/85)*3,55,'#f4d998');textPixel(c,'CHARGING',b.h.x,y-144,'#ffe4a4',9)}
 if(b.guard||b.parryUntil>b.t||b.protectiveCharges>0)ring(c,b.h.x,hY-(crouch?40:59),38,crouch?42:60,b.parryUntil>b.t?'#b8ecff':'#f0d69c');
 if(b.attack){
  const a=b.attack,z=clamp((b.t-a.start)/(a.end-a.start),0,1),power=Math.sin(Math.PI*z);
  c.save();c.strokeStyle=a.special?.id==='shard'?'#adf2ff':a.charged?'#ffdc94':'#fff3d4';c.lineWidth=a.charged?5:3;c.shadowBlur=9;c.shadowColor=c.strokeStyle;
  if(a.w.projectile){c.beginPath();c.arc(b.h.x+12,hY-60,16,-1.4,1.4);c.stroke()}
  else if(a.w.arc<.9){c.beginPath();c.moveTo(b.h.x+13,hY-(crouch?28:58));c.lineTo(Math.min(480,b.h.x+a.w.range*power+12),hY-(crouch?28:62)+(a.move==='dive'?air*.65:0));c.stroke()}
  else{c.beginPath();c.ellipse(b.h.x+20,hY-(crouch?25:58),a.w.range*.82,38,-.4,-a.w.arc/2+z*.75,a.w.arc/2+z*.75);c.stroke()}c.restore();
 }
 for(const bolt of b.bolts){c.strokeStyle='#f6d7af';c.lineWidth=2;c.beginPath();c.moveTo(bolt.p.x,y-60);c.lineTo(bolt.p.x-bolt.dir.x*17,y-60);c.stroke()}
 if(b.enemyImpact?.until>b.t){
  const a=b.enemyImpact,alpha=(a.until-b.t)/.24; c.save();c.globalAlpha=alpha;c.strokeStyle='#ffae87';c.lineWidth=3;c.beginPath();
  if(b.enemy.ranged){c.moveTo(b.e.x,y-60);c.lineTo(a.targetPos.x,y-60)}else{c.ellipse(a.targetPos.x,y-51,27,41,.35,Math.PI*.8,Math.PI*2)}c.stroke();c.restore();
 }
 battleOverlay(b,t,c);
}
drawBattle=function(t){if(!battle)return;if(!battle.realtime){initArena(battle);renderBattleControls()}simulate(t);if(!battle)return;try{if(battle.duel)drawDuel(battle,t);else drawArena(battle,t)}catch(err){if(!battle.artFailed){battle.artFailed=true;console.warn('Arena artwork fallback',err)}let b=battle,c=ctx;c.setTransform(cv.width/480,0,0,cv.height/312,0,0);c.fillStyle='#20354a';c.fillRect(0,0,480,312);if(b.duel){c.strokeStyle='#e7cb86';c.beginPath();c.moveTo(b.h.x,b.h.y+18);c.lineTo(Math.min(445,b.h.x+wp().range),b.h.y+18);c.stroke()}else ring(c,b.h.x,b.h.y,wp().range,wp().range,'#e7cb86');ring(c,b.h.x,b.h.y,12,12,'#88ccff',true);ring(c,b.e.x,b.e.y,16,16,'#e99a80',true);if(b.enemyAct?.type==='wind'){let a=b.enemyAct;ring(c,a.targetPos.x,a.targetPos.y,a.radius,a.radius,'#ff765c')}textPixel(c,'Kaladin '+s.hp+'/'+stats().hp,110,25,'#fff',12);textPixel(c,b.enemy.name+' '+b.hp+'/'+b.enemy.hp,360,25,'#fff',12)}};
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
Object.assign(ENEMY_LEVELS,{archer:{base:2,offset:0,cap:9},hunter:{base:3,offset:1,cap:10},warden:{base:4,offset:2,cap:12},plate:{base:6,offset:3,cap:16},shardfoe:{base:7,offset:4,cap:17},scout:{base:1,offset:0,cap:5},carapace:{base:3,offset:1,cap:10}});
const oldEnemy=enemyForEntity;enemyForEntity=function(e){if(e.practice)return {name:'Training partner',level:1,hp:46,str:8,dex:9,atk:5,def:1,gold:0,xp:0,kind:'bandit',desc:'Practice opponent',threat:'Practice'};if(e.storyBoss){let en=oldEnemy(e);return {...en,name:'Ancient Chasm Stalker',hp:Math.max(135,en.hp+38),atk:en.atk+2,def:6,desc:'Three phases: break its carapace, evade crushing blows, protect the crew.'}}return oldEnemy(e)};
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
 training:'Grip your spear. Move into reach, then strike. Watch my wind-up and time your defence.',
 shard:'The plate is cracked. Now strike before it recovers.'
};
window.V10VoiceLines=VOICE_LINES;
npcSpeech=function(e){if(!s.syl&&e.id==='town-npc')return VOICE_LINES.gaz;if(e.id==='watchpost-survivor'&&!s.chapter1.rescued)return VOICE_LINES.survivor;if(e.role==='mercy')return VOICE_LINES.mercy;return oldSpeech(e)};
function say(txt,who,el){audio.speak(txt,who,el)}
closeModal=function(){audio.cancelVoice();clean();oldClose()};
$('#modalClose').onclick=closeModal;
openModal=function(html){audio.cancelVoice();clean();oldOpen(html);let p=$('#modalBody .story-cutscene p, #modalBody .syl-dialogue p');if(p&&p.id!=='bondLine'){let heading=$('#modalBody h2')?.textContent||'';say(p.textContent,/Syl/.test(heading)?'Syl':/Kaladin/.test(heading)?'Kaladin':'Narrator',p)}};
chapterContact=function(e){if(e.id==='watchpost-survivor'&&!s.syl&&!s.chapter1.rescued){s.chapter1.entered=true;return}oldContact(e)};
contextData=function(e){let d=oldContext(e);if(!e)return d;if(e.type==='secret'&&!flag(e).open)return {name:'Stone wall',desc:'Ordinary weathered stone.',actions:[['Inspect','inspect']]};if(e.type==='bridgepost')return {name:e.name,desc:s.bridges[e.id]?'The crew bridge has been secured.':'A crossing point. Requires two active bridgemen to deploy.',actions:s.bridges[e.id]?[]:[['Deploy bridge','deploy']]};if(e.id==='watchpost-survivor'&&!s.syl&&!s.chapter1.rescued)d.actions.push(['Help survivor','survivor']);if(e.role==='mercy'&&!s.chapter1.mercy)d.actions.push(['Decide','mercy']);if(e.role==='guild'&&!s.chapter1.trained)d.actions.unshift(['Spear training','training']);return d};
function storyChoice(kind){let cur=s.chapter1;let surv=kind==='survivor';openModal('<div class="eyebrow">CHAPTER I · A CHOICE</div><h2>'+(surv?'A man left behind':'The scavenger')+'</h2><p id="choiceSpeech">'+(surv?VOICE_LINES.survivor:VOICE_LINES.mercy)+'</p><div class="choice-stack">'+(surv?'<button data-decision="aid" '+(!s.bag.potion?'disabled':'')+'>Use a healing salve · save his strength</button><button data-decision="carry">Carry him to shelter · lose 15 HP (minimum 1)</button><button data-decision="leave">Leave him provisions and mark a safe route · 8 spheres</button>':'<button data-decision="spare">Spare him and recover the supplies · +1 salve</button><button data-decision="demand">Demand his spheres · +20 spheres</button>')+'</div><button id="deferChoice" class="quiet wide">Not now</button>');say($('#choiceSpeech').textContent,surv?'Survivor':'Scavenger',$('#choiceSpeech'));$('#deferChoice').onclick=closeModal;$$('[data-decision]').forEach(b=>b.onclick=()=>{let choice=b.dataset.decision;if(surv){if(choice==='aid'&&!takeItem('potion'))return;if(choice==='carry')s.hp=Math.max(1,s.hp-15);if(choice==='leave'){if(s.gold<8){toast('Not enough spheres.');return}s.gold-=8}cur.aid=choice;cur.rescued=true;cur.alignment+=choice==='leave'?1:2;log('Survivor safely sheltered: '+choice+'.')}else{cur.mercy=choice;cur.alignment+=choice==='spare'?2:-1;if(choice==='spare')addItem('potion');else s.gold+=20;log('Decision at the watchpost: '+choice+'.')}closeModal();renderAll();safeSave()})}
choose=function(e,inspection=false){let previous=selected;oldChoose(e,inspection);if(!e||inspection)return;if(e.type==='npc'||e.type==='merchant'){if(previous!==e)say(npcSpeech(e),e.name,$('#context p'));if(e.id==='watchpost-survivor'&&!s.syl&&!s.chapter1.rescued)storyChoice('survivor');if(e.role==='mercy'&&!s.chapter1.mercy)storyChoice('mercy')}};
actOn=function(act){let e=selected;if(!e||!near(e))return oldAct(act);if(act==='survivor'||act==='mercy'){storyChoice(act);return}if(act==='training'){training();return}if(act==='deploy'){if(s.activeParty.length<2){toast('Recruit two active bridgemen first.');return}if(s.bridges[e.id])return;s.bridges[e.id]=true;advanceClock(30,false);fx('door');notice('Bridge Four deployed the crossing.');log('Opened permanent crew bridge.');renderAll();return}if(act==='talk')say(npcSpeech(e),e.name,$('#context p'));oldAct(act)};
function training(){if(battle||s.chapter1.trained)return;let hp=s.hp,mp=s.mp;let e={type:'enemy',id:'training-drill',enemy:'bandit',practice:true,random:true,name:'Training partner'};s.arenaSnapshot={hp,mp};s.hp=stats().hp;startBattle(e);if(battle){battle.practiceHP=hp;battle.practiceMP=mp;}}
const oldContinue=$('#continueBattle').onclick;$('#continueBattle').onclick=()=>{if(battle?.practice&&battle.done){battle=null;clean();renderAll();return}oldContinue()};
const oldObjective=chapterObjective;chapterObjective=function(){let c=s.chapter1;if(s.syl)return oldObjective();if(!c.briefed)return 'Speak to Gaz near the eastern camp road.';if(!c.trained)return 'Visit the Training Hall and complete the spear drill.';if(!c.entered)return 'Head east to Bridge Approach; take the Watchpost Descent at the southern spur.';if(!c.rescued)return 'Find the wounded bridgeman and decide how to help him.';if(!c.trialA)return 'Defeat the Gallery sentry and locate the lower stair (southeast).';if(!c.trialB)return 'Explore the sunken galleries and defeat the Carapace guardian.';return 'Take the guardian stairs and defeat the Ancient Chasm Stalker.'};
const oldSetZone=setZone;setZone=function(id,xy){ensure();s.encounterTarget=rand(10,18);oldSetZone(id,xy);reveal();if(!s.syl&&id==='watchpost'&&!s.chapter1.glimpse1){s.chapter1.glimpse1=true;log('A tiny blue-white light vanishes around the corner.');notice('A strange blue-white light is watching you…');}if(!s.syl&&id==='watchpost2'&&!s.chapter1.glimpse2){s.chapter1.glimpse2=true;log('A curious spren circles your spear, then flees into the darkness.');notice('A curious spren follows your steps.');}};
const prevTravel=travelAllowed;travelAllowed=function(e){if(e.target==='watchpost'&&!s.syl&&!s.chapter1.trained){notice('Complete spear training at the Training Hall first.');return false}return prevTravel(e)};
const oldMove=move;move=function(dx,dy,fromPath=false){let x=s.x,y=s.y,z=s.zone;if(selected)audio.cancelVoice();let res=oldMove(dx,dy,fromPath);if(s.x!==x||s.y!==y||s.zone!==z){reveal();safeSave()}return res};
randomEncounter=function(){if(!isWilderness(s.zone)||s.zone==='ravine'||zone().tiles[s.y]?.[s.x]!=='grass')return false;s.encounterSteps=(s.encounterSteps||0)+1;s.encounterTarget??=rand(10,18);if(s.encounterSteps<s.encounterTarget)return false;s.encounterSteps=0;s.encounterTarget=rand(10,18);let pool=s.level>=3?['bandit','wolf','scout','archer','hunter']:['bandit','wolf','scout'];let id=pool[rand(0,pool.length-1)];startBattle({id:'wild-encounter',type:'enemy',enemy:id,random:true,x:s.x,y:s.y});return true};
function reveal(){if(!isDungeon(s.zone))return;let memory=s.explored[s.zone]??={};for(let y=s.y-4;y<=s.y+4;y++)for(let x=s.x-4;x<=s.x+4;x++)if(valid(x,y)&&Math.hypot(s.x-x,s.y-y)<=4.5)memory[x+','+y]=true}
// Insight is a passive detection skill. It never reveals or opens a secret by itself.
function secretInsightVisible(e,z){
 const rank=rankOf('insight');
 if(!rank||e.type!=='secret'||!live(e)||flag(e).revealed||flag(e).open)return false;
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
drawMap=function(t){baseMap(t);let z=zone();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);

 for(let e of z.entities){if(!live(e)||e.type==='secret')continue;let p=pos(e),x=(p.x-cam.x)*T+17,y=(p.y-cam.y)*T+4;if(x<0||x>W||y<0||y>H)continue;if(isDungeon(z.id)&&!s.explored[z.id]?.[p.x+','+p.y])continue;let color=e.type==='enemy'&&(e.boss||e.roam)?'#ff8074':e.role==='guide'||e.role==='survivor'||e.role==='mercy'||e.id==='watchpost-down'||e.trial?'#ffd581':e.role==='recruit'?'#81e6c4':e.type==='merchant'?'#82cfff':e.type==='chest'&&!flag(e).open||e.type==='loot'?'#d8a4ff':null;if(color)spren(ctx,x,y,color,t);if(e.type==='secret'&&flag(e).open){/* renderer shows passage */}}
 if(!s.syl&&['watchpost','watchpost2','watchpost3'].includes(z.id)&&s.chapter1.glimpse1){let xx=(s.x-cam.x)*T+21+Math.sin(t/900)*6,yy=(s.y-cam.y)*T-7;drawSyl(ctx,xx,yy,t,.8)}
 if(isDungeon(z.id)){reveal();let memory=s.explored[z.id];for(let y=cam.y;y<cam.y+VH;y++)for(let x=cam.x;x<cam.x+VW;x++){let visible=memory[x+','+y],d=Math.hypot(s.x-x,s.y-y);if(!visible||d>5){ctx.fillStyle=!visible?'#071019':'#07101995';ctx.fillRect((x-cam.x)*T,(y-cam.y)*T,T,T)}}}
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
window.addEventListener('pagehide',clean);showTitle();
})();
