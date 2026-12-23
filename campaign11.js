/* Bridge Four V11 — original formation-based battles and dungeon expedition system. */
(() => {
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const blocked=t=>['rock','wall','townwall','chasm','water','tree','counter'].includes(t);
const floorGroups={watchpost:['watchpost','watchpost2','watchpost3'],dungeon:['dungeon','dungeonDeep','dungeonVault'],cistern:['cistern','cisternDeep','cisternVault'],refectory:['refectory','refectoryDeep','refectoryVault'],nest:['nest','nestDeep','nestVault']};
const groupOf=id=>Object.keys(floorGroups).find(k=>floorGroups[k].includes(id));
const floors=id=>floorGroups[groupOf(id)]||[];
const pocketList=[];
const portals=()=>Object.values(world).flatMap(z=>z.entities.filter(e=>e.type==='portal').map(e=>({z,e})));
function line(z,x1,y1,x2,y2){rect(z,Math.min(x1,x2),Math.min(y1,y2),Math.abs(x1-x2)+1,Math.abs(y1-y2)+1,'floor')}
function unique(z,x,y){return !z.entities.some(e=>e.x===x&&e.y===y)}
/* Build four new terminal floors; the entrances and all existing quest identifiers remain stable. */
for(const root of ['dungeon','cistern','refectory','nest']){
 const id=root+'Vault',name=ZONES[root].name+' · Inner sanctum';
 DUNGEONS[id]=ZONES[id]={name,type:'DUNGEON',note:'Floor 3 · Inner sanctum',w:38,h:29};
 const z=world[id]=newZone(id);
 for(const [x,y,w,h] of [[1,1,13,10],[17,1,20,10],[1,15,13,12],[17,15,20,12]])room(z,x,y,w,h);
 line(z,13,5,17,5);line(z,6,10,6,15);line(z,27,10,27,15);line(z,13,20,17,20);line(z,6,12,27,12);
 entity(z,id+'-up','portal',3,3,{target:root+'Deep',spawn:[32,22],stairs:true,name:'Return upstairs'});
 entity(z,id+'-guard','enemy',25,5,{enemy:root==='nest'?'stoneclaw':root==='cistern'?'wisp':'carapace',boss:true,roam:false,variant:'Sanctum guardian',wave:['skeleton','scout']});
 entity(z,id+'-cache','chest',31,22,{name:'Inner sanctum cache',loot:{gold:90,gem:2,relic:1,storm_dust:2}});
 entity(world[root+'Deep'],id+'-down','portal',32,22,{target:id,spawn:[3,3],stairs:true,name:'Stairs to the inner sanctum'});
}
function expand(id,i){
 const z=world[id],w=z.w,h=z.h;const base=floors(id),index=base.indexOf(id);
 // Connect to an existing eastern room without obstructing old routes.
 let best={x:2,y:3};
 for(let y=2;y<h-2;y++)for(let x=2;x<w-1;x++)if(z.tiles[y][x]==='floor'&&unique(z,x,y)&&x>best.x)best={x,y};
 const newW=w+27,newH=Math.max(h+9,38);
 for(const row of z.tiles)while(row.length<newW)row.push('rock');
 while(z.tiles.length<newH)z.tiles.push(Array(newW).fill('rock'));
 z.w=newW;z.h=newH;Object.assign(ZONES[id],{w:newW,h:newH,note:'Dungeon · Floor '+(index+1)+' of '+base.length});
 const a=w+2,b=w+15,upper=3,lower=19;
 room(z,a,upper,11,10);room(z,b,upper,11,10);
 room(z,a,lower,11,12);room(z,b,lower,11,12);
 line(z,best.x,best.y,w,best.y);line(z,w,best.y,w,8);line(z,w,8,a+1,8);
 line(z,a+10,8,b,8);line(z,a+5,12,a+5,20);line(z,b+5,12,b+5,20);line(z,a+10,25,b,25);
 // Loop and alternate path, with a deliberate narrow passage around a water pocket.
 line(z,a+5,16,b+5,16);line(z,a+5,30,a+5,33);line(z,a+5,33,b+5,33);line(z,b+5,30,b+5,33);
 rect(z,b+2,21,3,3,i%3===1?'ash':'floor');
 entity(z,id+'-wing-cache','chest',a+2,22,{name:'Surveyor’s abandoned cache',loot:{potion:2,mana:1,gold:18+index*12,iron_scrap:2}});
 entity(z,id+'-wing-foes','enemy',b+5,8,{enemy:index===0?'scout':index===1?'carapace':'wraith',variant:index===0?'Gallery patrol':'Deep gallery patrol',wave:index===0?['bandit']:['skeleton','wolf'],roam:false});
 entity(z,id+'-wing-lantern','torch',a+2,5,{name:'Old lantern'});
 entity(z,id+'-wing-lantern2','torch',b+8,27,{name:'Old lantern'});
 if(index>0)entity(z,id+'-wing-shard','loot',a+8,27,{name:'Lost survey supplies',loot:{storm_dust:1,shell:2}});
 // Move each down stair to deepest wing, keeping paired return location coherent.
 const down=z.entities.find(e=>e.type==='portal'&&e.target===base[index+1]);
 if(down){const old=[down.x,down.y];down.x=b+8;down.y=28;tile(z,down.x,down.y,'floor');
  for(const {z:other,e} of portals())if(other.id===down.target&&e.target===id)e.spawn=[down.x,down.y];
  z.labels=z.labels.filter(l=>!(/STAIR/i.test(l.text)&&Math.abs(l.x-old[0])<4&&Math.abs(l.y-old[1])<4));
 }
 if(id==='watchpost3'){let boss=z.entities.find(e=>e.storyBoss);if(boss){boss.x=b+7;boss.y=26;}}
 // A completely solid looking pocket: no floor, labels, torch or treasure before discovery.
 let secret=z.entities.find(e=>e.type==='secret');
 if(secret){tile(z,secret.x,secret.y,'floor');}
 else secret=entity(z,id+'-sealed-pocket','secret',0,0,{name:'Stone wall'});
 secret.x=a+3;secret.y=upper;secret.concealedRoom=true;secret.name='Stone wall';secret.desc='Ordinary weathered stone.';
 // Hidden chamber lies off the south branch, beyond a seamless southern wall.
 secret.x=a+3;secret.y=30;tile(z,secret.x,secret.y,'wall');
 const cells=[];
 for(let y=31;y<=36;y++)for(let x=a+1;x<=a+4;x++)cells.push({x,y,t:(x===a+1||x===a+4||y===36)?'wall':'floor'});
 cells.push({x:secret.x,y:31,t:'floor'});
 const seen=new Set();const uniqueCells=cells.filter(c=>{let k=c.x+','+c.y;if(seen.has(k))return false;seen.add(k);return true});
 // Ensure entrance to chamber is actually walkable and doesn't overlap the public loop.
 for(const c of uniqueCells)tile(z,c.x,c.y,'rock');
 const chest=entity(z,id+'-concealed-cache','chest',a+2,34,{name:'Sealed chamber treasure',loot:{gold:30+index*25,mana:2,gem:1,...(index===2?{relic:1}:{})},secretOwner:secret.id});
 pocketList.push({z,secret,cells:uniqueCells,chest});
}
Object.keys(DUNGEONS).forEach((id,i)=>expand(id,i));
function syncSecrets(){
 let changed=false;
 for(const p of pocketList){
  const open=!!flag(p.secret).open;
  for(const c of p.cells){const t=open?c.t:'rock';if(p.z.tiles[c.y][c.x]!==t){tile(p.z,c.x,c.y,t);changed=true}if(!open&&s.explored?.[p.z.id])delete s.explored[p.z.id][c.x+','+c.y];}
  const t=open?'floor':'wall';if(p.z.tiles[p.secret.y][p.secret.x]!==t){tile(p.z,p.secret.x,p.secret.y,t);changed=true}
 }
 if(changed)window.BridgeArt?.invalidateTerrain();
}
const priorLive=live;live=function(e){return (!e.secretOwner||!!s.flags[e.secretOwner]?.open)&&priorLive(e)};
const priorContext=contextData;contextData=function(e){
 if(e?.concealedRoom)return flag(e).open?{name:'Open passage',desc:'The stone slid aside, exposing a hidden chamber.',actions:[['Inspect','inspect']]}:{name:'Stone wall',desc:'A worn stone wall. Look closely for secrets.',actions:[['Inspect','inspect']]};
 return priorContext(e);
};
function sight(x,y){
 const n=Math.max(Math.abs(x-s.x),Math.abs(y-s.y));if(n<2)return true;
 for(let i=1;i<n;i++){const px=Math.round(s.x+(x-s.x)*i/n),py=Math.round(s.y+(y-s.y)*i/n),e=at(px,py);if(blocked(zone().tiles[py]?.[px])||(['secret','door'].includes(e?.type)&&!flag(e).open))return false}
 return true;
}
window.BridgeExplore={reveal(){
 if(!isDungeon(s.zone))return;s.explored??={};const memory=s.explored[s.zone]??={};
 const hidden=new Set(pocketList.filter(p=>p.z.id===s.zone&&!flag(p.secret).open).flatMap(p=>p.cells.map(c=>c.x+','+c.y)));
 let range=window.BridgeV12?.loadout('kaladin').some(i=>i.fabrial==='illumination')?7:5;for(let y=s.y-range;y<=s.y+range;y++)for(let x=s.x-range;x<=s.x+range;x++){let k=x+','+y;if(valid(x,y)&&Math.hypot(x-s.x,y-s.y)<=range+.1&&!hidden.has(k)&&sight(x,y))memory[k]=true}
}};
function unlocked(id){return !!s.floorUnlocks?.[id]||s.zone===id||s.discovered?.includes(ZONES[id].name)}
function remember(id){s.floorUnlocks??={};if(isDungeon(id))s.floorUnlocks[id]=true;}
const zoneBefore=setZone;setZone=function(id,xy){syncSecrets();zoneBefore(id,xy);remember(id);window.BridgeExplore.reveal();safeSave()};
const enterBefore=enterCampaign;enterCampaign=function(){s.floorUnlocks??={};for(const id of Object.keys(DUNGEONS))if(unlocked(id))remember(id);syncSecrets();enterBefore();window.BridgeExplore.reveal()};
function externalEntry(e){return e?.type==='portal'&&!isDungeon(s.zone)&&isDungeon(e.target)&&floors(e.target)[0]===e.target}
function floorMenu(e){
 if(!travelAllowed(e))return;
 const group=floors(e.target);if(!group.slice(1).some(unlocked)){advanceClock();setZone(e.target,e.spawn);fx('door');return}
 openModal('<div class="eyebrow">DUNGEON ENTRANCE</div><h2>'+esc(ZONES[e.target].name)+'</h2><p>Choose a floor you have physically reached. Undiscovered floors must be reached via stairs.</p><div class="choice-stack">'+group.map((id,i)=>'<button data-floor11="'+id+'" '+(i&&!unlocked(id)?'disabled':'')+'><b>Floor '+(i+1)+'</b> · '+esc(i?ZONES[id].name:'Entrance galleries')+(i&&!unlocked(id)?' · Locked':'')+'</button>').join('')+'</div><button id="floorCancel" class="quiet wide">Cancel</button>');
 $$('[data-floor11]').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.floor11,up=world[id].entities.find(p=>p.type==='portal'&&p.target===group[group.indexOf(id)-1]);closeModal();advanceClock();setZone(id,id===e.target?e.spawn:[up?.x??3,up?.y??3]);fx('door')});$('#floorCancel').onclick=closeModal;
}
const moveBefore=move;move=function(dx,dy,path){if(gameMode==='play'&&!battle&&currentTab==='world'&&$('#modal').hidden){const e=at(s.x+dx,s.y+dy);if(e?.concealedRoom&&!flag(e).open){s.face=[dx,dy];selected=null;renderContext();updatePad();return false}if(externalEntry(e)){s.face=[dx,dy];floorMenu(e);return false}}return moveBefore(dx,dy,path)};
const actBefore=actOn;actOn=function(act){const e=selected;if(!battle&&e&&near(e)){if(act==='enter'&&externalEntry(e)){floorMenu(e);return}if(e.concealedRoom&&act==='inspect'&&!flag(e).open){setFlag(e,'revealed');setFlag(e,'open');syncSecrets();window.BridgeExplore.reveal();notice('The wall slides aside. A hidden chamber!');log('Discovered a concealed chamber.');fx('discover');renderAll();return}}
 return actBefore(act)
};
/* Two interconnected expedition contracts, with decisions, physical evidence and a final encounter. */
const contract=()=>s.expeditions??={survey:{stage:0},rescue:{stage:0}};
const questState=k=>contract()[k]??=( {stage:0} );
const addQuest=(z,id,role,name,nearX,nearY,extra={})=>{
 let a=world[z];let x=nearX,y=nearY;
 if(blocked(a.tiles[y]?.[x])||!unique(a,x,y)){outer:for(let r=1;r<=9;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){let xx=x+dx,yy=y+dy;if(a.tiles[yy]?.[xx]==='floor'&&unique(a,xx,yy)){x=xx;y=yy;break outer}}}
 return entity(a,id,'npc',x,y,{role:'expedition11',name,questRole:role,dialogue:({ledger:'A water-stained ledger has been left here. Inspect the evidence.',archive:'The old script records the locations of buried stores.',scout:'I escaped the collapse, but our captain is trapped deeper below.',captain:'The guard trapped us here. We cannot leave until it is defeated.'})[role],...extra});
};
const surveyMap=world.dungeon, cisMap=world.cisternDeep, rescueMap=world.refectory, finalMap=world.refectoryVault;
addQuest('dungeon','survey-ledger11','ledger','Lost survey ledger',surveyMap.w-20,10);
addQuest('cisternDeep','survey-archive11','archive','Scribe’s inscription',cisMap.w-7,25);
addQuest('refectory','rescue-scout11','scout','Missing surveyor',rescueMap.w-18,24);
addQuest('refectoryVault','rescue-captain11','captain','Stranded expedition captain',finalMap.w-9,26);
const sentry=entity(finalMap,'rescue-sentry11','enemy',finalMap.w-8,23,{enemy:'carapace',variant:'The Hollow Guard',boss:true,roam:false,wave:['wraith','skeleton'],questGuard:true});
const qLive=live;live=function(e){if(e.questGuard)return questState('rescue').stage===3&&qLive(e);if(e.questRole==='captain')return questState('rescue').stage>=3&&qLive(e);return qLive(e)};
const quests={
 survey:{name:'The Lost Cartographers',steps:['Accept the survey contract at the Training Hall.','Locate the ledger in Chasm Warrens, Floor 1’s eastern gallery.','Bring the ledger to the Training Hall; decide how to handle the findings.','Read the inscription in Ancient Cistern, Floor 2’s eastern vault.','Return the evidence to the Training Hall.','Complete']},
 rescue:{name:'Echoes Beneath the Shelter',steps:['Accept the rescue contract at the Training Hall.','Locate the missing surveyor in Buried Storm Shelter, Floor 1.','Return to the Training Hall and choose supplies or intelligence.','Reach the Inner Sanctum (Floor 3), defeat the Hollow Guard and speak to the captain.','Return to the Training Hall with the captain’s report.','Complete']}
};
function questAdvance(k,stage,msg){questState(k).stage=stage;log(msg);notice(msg);safeSave();renderAll()}
function board(){
 const rows=Object.entries(quests).map(([k,q])=>{let st=questState(k).stage;return '<div class="quest"><strong>'+q.name+'</strong><p>'+q.steps[st]+'</p>'+([0,2,4].includes(st)?'<button data-contract11="'+k+'">'+(st===0?'Accept':st===2?'Discuss findings':'Report & claim')+'</button>':'')+'</div>'}).join('');
 openModal('<div class="eyebrow">TRAINING HALL · EXPEDITIONS</div><h2>Field contracts</h2><p>Explore the extended galleries, gather information and make decisions. Contracts save your progress.</p>'+rows);
 $$('[data-contract11]').forEach(b=>b.onclick=()=>{let k=b.dataset.contract11,st=questState(k);if(st.stage===0){questAdvance(k,1,'Accepted '+quests[k].name);board()}else if(st.stage===4){
    const gold=k==='survey'?(st.choice==='public'?75:110):100;s.gold+=gold;s.contribution+=k==='survey'?(st.choice==='public'?18:10):20;addItem(k==='survey'?'storm_dust':'gem',3);questAdvance(k,5,'Contract complete · +'+gold+' spheres');board();
 }else{
    let choices=k==='survey'?[['public','Share the ledger with the entire crew','Gain more contribution on completion.'],['private','Give the ledger to the quartermaster','Earn more spheres on completion.']]:[['supplies','Send medicine with the search party','Receive 3 salves and 1 Stormlight vial.'],['intel','Ask for an enemy briefing','Receive a shard of armour and information on guard weaknesses.']];
    openModal('<h2>'+quests[k].name+'</h2><p>'+ (k==='survey'?'The ledger maps the old irrigation chambers. Who should benefit from the discovery?':'The surveyor escaped, but the captain remains trapped. How should the crew prepare?')+'</p>'+choices.map(([v,n,d])=>'<button class="wide choice" data-qchoice11="'+v+'"><b>'+n+'</b><small>'+d+'</small></button>').join(''));
    $$('[data-qchoice11]').forEach(btn=>btn.onclick=()=>{st.choice=btn.dataset.qchoice11;if(k==='rescue'){if(st.choice==='supplies'){addItem('potion',3);addItem('mana')}else{addItem('shell',2);log('The Hollow Guard is vulnerable to heavy attacks. Wraith reinforcements dislike Stormlight.')}}questAdvance(k,3,'Expedition updated');closeModal()})
 }});
}
const qContext=contextData;contextData=function(e){if(e?.questRole){let k=['ledger','archive'].includes(e.questRole)?'survey':'rescue',st=questState(k).stage;return {name:e.name,desc:quests[k].steps[st],actions:[['Investigate','expeditionContact11']]}}let d=qContext(e);if(e?.role==='guild')d.actions.push(['Expedition contracts','expeditions11']);return d};
const qAct=actOn;actOn=function(act){if(!battle&&selected&&near(selected)){
 if(act==='expeditions11'){board();return}
 if(act==='expeditionContact11'){const e=selected,r=e.questRole,k=['ledger','archive'].includes(r)?'survey':'rescue',st=questState(k).stage;
  if(r==='ledger'&&st===1)questAdvance(k,2,'Recovered the missing ledger. Report to the Training Hall.');
  else if(r==='archive'&&st===3)questAdvance(k,4,'Decoded the ancient survey inscription. Report to the Training Hall.');
  else if(r==='scout'&&st===1)questAdvance(k,2,'The surveyor escaped. The captain is trapped three floors below.');
  else if(r==='captain'&&st===3&&flag(sentry).gone)questAdvance(k,4,'The captain is safe. Return to the Training Hall.');
  else notice(r==='captain'&&!flag(sentry).gone?'Defeat the Hollow Guard before escorting the captain.':quests[k].steps[st]);
  return;
 }
 }return qAct(act)};
const qJournal=renderJournal;renderJournal=function(){qJournal();$('#quests').insertAdjacentHTML('beforeend','<div class="story-heading"><h3>Expedition contracts</h3></div>'+Object.entries(quests).map(([k,q])=>{let st=questState(k);return '<div class="quest"><strong>'+q.name+'</strong><p>'+q.steps[st.stage]+'</p>'+q.steps.slice(1,5).map((step,i)=>'<small class="'+(st.stage>i+1?'quest-done':'')+'">'+(st.stage>i+1?'✓ ':'◇ ')+step+'</small><br>').join('')+'</div>'}).join(''))};
/* Formation combat. Each side has two slots; all commands are committed before the round resolves. */
const alive=a=>a&&a.hp>0;
const V=()=>window.BridgeV12;
const has=(u,k)=>u?.effects?.[k]?.rounds>0;
const value=(u,k)=>has(u,k)?u.effects[k].power:0;
function effect(u,k,rounds=3,power=.2){u.effects??={};u.effects[k]={rounds,power,new:true};}
const resistance={burrower:'low',stoneclaw:'low',carapace:'low',plate:'advance',wisp:'charge',drake:'low',wolf:'charge',hunter:'charge',archer:'air',shardfoe:'advance',warden:'advance'};
const fxNames={bleeding:'Bleeding',venom:'Poison',stagger:'Staggered',exposed:'Exposed',fracture:'Armour broken',weaken:'Weakened',disrupt:'Disrupted',marked:'Marked',disorient:'Disorientation',burden:'Burden',seal:'Stormlight seal',chilled:'Chilled',wither:'Wither',dazzle:'Dazzle',tailwind:'Tailwind',shadow:'Shadow focus',fortify:'Fortification',storm:'Stormcharged',vitality:'Vitality',clarity:'Clarity',ice:'Ice ward',weightless:'Weightlessness',evade:'Evade',parry:'Parry',counter:'Counter',taunt:'Taunt',guard:'Guard'};
const listEffects=u=>Object.keys(u.effects||{}).filter(k=>has(u,k)).map(k=>fxNames[k]||k);
const spd=u=>Math.max(1,u.speed*(1+value(u,'tailwind')+value(u,'weightless')-value(u,'burden')-value(u,'chilled'))-value(u,'stagger')*10);
const shapeOf=a=>a.id==='kaladin'?ITEMS[s.equip.weapon]?.shape||'spear':ITEMS[V().equipOf(a.id).weapon]?.shape||({rock:'staff',skar:'bow',lopen:'dagger',moash:'spear',teft:'spear',drehy:'spear',dabbid:'staff'})[a.id]||'spear';
const atkType=shape=>({bow:'ranged',crossbow:'ranged',dagger:'low',axe:'charge',greataxe:'charge',hammer:'charge',greathammer:'charge',greatsword:'charge',flail:'charge',staff:'ranged'})[shape]||'advance';
const statusFor=shape=>({dagger:'bleeding',sword:'bleeding',rapier:'exposed',spear:'exposed',longspear:'exposed',halberd:'exposed',axe:'fracture',greataxe:'fracture',hammer:'stagger',greathammer:'stagger',greatsword:'weaken',flail:'disrupt',bow:'marked',crossbow:'fracture'})[shape];
const sprenFX={wind:['tailwind','disorient'],dark:['shadow','venom'],stone:['fortify','burden'],storm:['storm','seal'],life:['vitality','weaken'],light:['clarity','exposed'],frost:['ice','chilled'],gravity:['weightless','fracture']};
function applyStatus(b,u,k,power=.2,rounds=3){if(k==='seal'&&u.boss)rounds=1;effect(u,k,rounds,power);message(b,u.name+' · '+(fxNames[k]||k)+' ('+rounds+' rounds)')}
function plateUnit(a){let eq=V().equipOf(a.id),pieces=Object.entries(eq).filter(([k,id])=>['head','chest','feet'].includes(k)&&ITEMS[id]?.shard).length;if(pieces>=3){a.plateMax=100;a.plate=a.id==='kaladin'?V().state().integrity:100}}
function unitExtras(a,b){a.effects={};a.affinity=V().affinity(a.id).active;a.shape=shapeOf(a);plateUnit(a);if(a.affinity){let [good]=sprenFX[a.affinity.type];effect(a,good,99,a.affinity.power)}}
function comboAdd(b,n){b.combo=Math.min(100,(b.combo||0)+n)}
function track(b,k,n=1){if(!practice(b))V().event(k,n)}
function enhanceArmor(b,u){if(['plate','carapace','warden','brute','stoneclaw','burrower'].includes(u.key)||u.boss){u.armorMax=4+Math.round(u.def*.8);u.armor=u.armorMax}u.effects={};u.resistance=resistance[u.key]||null;u.behavior={};if(u.enemy?.rare){u.mod=['Regenerating','Swift','Armoured','Berserk'][rand(0,3)];if(u.mod==='Swift')u.speed+=3;if(u.mod==='Armoured'){u.armorMax=(u.armorMax||3)+4;u.armor=u.armorMax}if(u.mod==='Berserk')u.atk+=2}if(!practice(b))V().seen(u)}

const practice=b=>b.practice||b.dummy||b.entity?.recruitTrial||b.guild;
const freePractice=b=>b.practice||b.dummy||b.entity?.recruitTrial;
function unit(id,name,a,side,extra={}){
 return {id,name,side,hp:a.hp,max:a.hp,mp:a.mp||0,mpMax:a.mp||0,atk:a.atk,def:a.def,speed:a.speed??(a.str+a.dex)/2,guard:false,...extra};
}
function companion(id,trial=false){
 const p=PARTY[id],l=s.level,t=s.chapter2.trust[id]||0;
 let a={hp:Math.round(52+l*8+(p.hp||0)+t*3),atk:Math.round(7+l*2+(p.atk||0)+t*.4),def:2+Math.floor(l/2)+(p.def||0),speed:10+l+(p.dex||0),mp:10+l*2+(p.mp||0)};
 let c=V().crewState(id),eq=V().equipOf(id),g=V().affinity(id).statsBonus;for(const [k,v] of Object.entries(g))if(k in a)a[k]+=v;for(const it of V().loadout(id)){a.atk+=(it.atk||0)*(it.shape==='dagger'&&eq.offhand?.includes?.('dagger')?.4:.7);a.def+=it.def||0;a.hp+=it.hp||0;a.mp+=it.mp||0;a.speed+=(it.dex||0)*.5}a.atk+=c.skills[0]||0;a.def+=c.skills[1]||0;a.speed=Math.max(3,a.speed-Math.max(0,V().weight(id)-3)*.6);a.atk=Math.round(a.atk);
 let u=unit(id,p.name,a,'ally',{key:'hero',role:p.role,trial});
 if(!trial&&s.crewHealth11?.[id]!=null)u.hp=clamp(s.crewHealth11[id],0,u.max);return u;
}
const enemyUnit=(en,key,i,boss=false)=>unit('foe'+i,en.name,en,'enemy',{key,enemy:{...en},boss,phase:1,telegraph:false});
function init(b){
 if(b.formationCombat)return;
 b.realtime=true;b.formationCombat=true;b.round=1;b.commands=[];b.stage='command';b.techniques=new Set();b.perfectParries=0;b.damageTaken=0;b.hits=0;b.tags=0;b.totalDamage=0;b.phase=1;b.elapsed=0;b.started=performance.now();b.practice=!!b.entity?.practice;b.dummy=b.entity?.dummy||false;b.boss=!!b.entity?.boss||!!b.entity?.storyBoss||!!b.entity?.escortBoss;
 if(b.entity?.storyBoss){b.escort=true;b.guardianEscort=true;b.escortHP=60;b.escortMax=60;}
 const a=stats(),hero=unit('kaladin','Kaladin',a,'ally',{key:'hero',hp:Math.min(s.hp,a.hp),mp:s.mp});
 let crew=b.guild||b.practice||b.entity?.recruitTrial?[]:effectiveParty().filter(id=>PARTY[id]).map(id=>companion(id,!!b.dummy)).filter(alive);
 if(b.dummy==='tag'&&!crew.length)crew=[companion('teft',true)];
 b.allies=[hero,crew.shift()||null];b.crewReserve=crew;
 b.crewUnits=[...b.allies.filter(Boolean),...crew];
 const key=b.entity?.enemy||b.enemy.kind||'bandit',first=enemyUnit(b.enemy,key,0,b.boss);
 let waves=Array.isArray(b.entity?.wave)?b.entity.wave.filter(k=>ENEMIES[k]).slice(0,4):[];
 if(!waves.length&&b.random&&!practice(b)&&s.level>=2&&Math.random()<.3)waves=[['wolf','burrower','hunter','drake'].includes(key)?key:'scout',...(s.level>=5&&Math.random()<.35?['bandit']:[])];
 // Named bosses retain a solo phase unless expressly assigned a wave.
 let all=[first,...waves.map((k,i)=>enemyUnit(enemyForEntity({type:'enemy',enemy:k,random:true}),k,i+1,false))];
 b.foes=[all.shift(),all.shift()||null];b.reserve=all;b.foeTotal=1+waves.length;b.defeated=[];b.felled=0;b.messages=[b.practice?'Training begins. Select Guard first to learn how to protect yourself.':b.foeTotal>1?'A hostile group approaches. Defeat all '+b.foeTotal+' opponents.':first.name+' approaches.'];
 b.lesson=b.practice?0:null;
 b.actor=0;b.waveDefeated=[];b.waveCurrent=key;b.menu=null;b.combo=0;b.weakHits=0;b.totalActions=0;for(const a of b.crewUnits)unitExtras(a,b);for(const u of [...b.foes.filter(Boolean),...b.reserve])enhanceArmor(b,u);
}
function message(b,m){b.messages.push(m);b.messages=b.messages.slice(-5);log(m)}
function sync(b){
 const h=b.allies[0];s.hp=Math.max(0,h.hp);s.mp=Math.max(0,h.mp);b.hp=b.foes.find(alive)?.hp??0;
 if(!practice(b)){if(h.plateMax)V().state().integrity=h.plate;s.crewHealth11??={};for(const a of b.crewUnits)if(a.id!=='kaladin'&&!a.trial)s.crewHealth11[a.id]=Math.max(0,a.hp)}
}
const oldRest=rest;rest=function(cost=0){if(s.gold>=cost)s.crewHealth11={};return oldRest(cost)};
const currentActor=b=>b.allies[b.actor];
const validFoes=b=>b.foes.filter(alive);
const validAllies=b=>b.allies.filter(alive);
const wshape=()=>ITEMS[s.equip.weapon]?.shape||'spear';
const basicType=()=>({bow:'ranged',dagger:'low',rapier:'advance',axe:'charge',greatsword:'charge',flail:'charge',staff:s.syl?'ranged':'air',spear:'advance'})[wshape()]||'advance';
const weaknesses={charge:'Heavy',air:'Rising',advance:'Thrust',low:'Sweep',ranged:'Ranged / Stormlight'};
function actions(b,a){
 const hero=a.id==='kaladin',mp=a.mp,free=freePractice(b),items=free||s.bag.potion>0;
 let list=[{id:'attack',name:'Strike',note:hero?ITEMS[s.equip.weapon]?.name||'Weapon':'Standard strike',target:'enemy',factor:1,type:hero?basicType():'advance'},
  {id:'guard',name:'Guard',note:'Priority · reduce damage',factor:0,target:'self'},
  {id:'heavy',name:'Heavy blow',note:'Powerful · slower',target:'enemy',factor:1.42,type:'charge',speed:-7},
  {id:'quick',name:'Quick strike',note:'Fast · lighter',target:'enemy',factor:.8,type:'advance',speed:12},
  {id:'sweep',name:'Low sweep',note:'Exploit agile foes',target:'enemy',factor:.95,type:'low'},
  {id:'rise',name:'Rising strike',note:'Counter leaping enemies',target:'enemy',factor:1.05,type:'air'}];
 if(hero){
  for(const [id,k] of Object.entries(SKILL_ATTACKS))if(rankOf(k.skill)>0&&(k.kind!=='flame'||s.syl))list.push({id,name:k.name,note:k.mp+' SL · technique',target:'enemy',factor:k.base+k.per*rankOf(k.skill),type:k.kind==='flame'?'ranged':id==='cleave'||id==='slash'?'charge':'low',mp:k.mp,disabled:mp<k.mp});
  if(ITEMS[s.equip.weapon]?.shard)list.push({id:'shard',name:s.equip.weapon==='sylspear'?'Radiant surge':'Shard flare',note:'8 SL · pierces armour',target:'enemy',factor:2.15,type:'ranged',mp:8,disabled:mp<8,pierce:true});
  if(syltier()>=3)list.push({id:'mend',name:'Stormlight mend',note:'8 SL · heal 30 HP',target:'ally',mp:8,disabled:mp<8});
  if(syltier()>=4)list.push({id:'wind',name:'Wind lashing',note:'10 SL · strike both foes',target:'allEnemy',mp:10,disabled:mp<10,factor:1.45,type:'ranged'});
  if(s.chapter2.ideal)list.push({id:'ward',name:'Protective lashing',note:'6 SL · guard both allies',target:'self',mp:6,disabled:mp<6});
  if(b.escort){list.push({id:'interpose',name:'Interpose',note:'Protect the wounded scout',target:'self'});list.push({id:'aid',name:'Treat scout',note:'Salve · +25 HP',target:'self',disabled:!items||b.escortHP>=60})}
 }else{
  const special={teft:['Spear formation','charge'],rock:['Shield wall','guard'],lopen:['Distracting dash','low'],moash:['Piercing thrust','advance'],skar:['Scout shot','ranged'],drehy:['Shield wall','guard'],dabbid:['Field aid','heal']}[a.id]||['Crew strike','advance'];
  list.push({id:'crew',name:special[0],note:'Companion technique',target:special[1]==='guard'?'self':special[1]==='heal'?'ally':'enemy',factor:1.55,type:special[1],mp:4,disabled:a.mp<4});
 }
 const salvesQueued=b.commands.filter(c=>['salve','aid'].includes(c.action.id)).length;
 list.push({id:'salve',name:'Healing salve',note:'Item · +30 HP',target:'ally',disabled:!items||(!free&&salvesQueued>=s.bag.potion)});
 if(hero)list.push({id:'vial',name:'Stormlight vial',note:'Item · +20 SL',target:'ally',disabled:!free&&!s.bag.mana});
 if(hero)list.push({id:'retreat',name:b.guild?'Concede':'Retreat',note:b.escort?'Cannot abandon scout':'Leave encounter',target:'self',disabled:!!b.escort});
 const shape=shapeOf(a),equip=V().equipOf(a.id),active=V().state().activeSkills;
 if(hero&&active)list=list.filter(v=>!SKILL_ATTACKS[v.id]||active.includes(v.id));
 // Weapon families have a signature technique and a conventional status, not six duplicated generic attacks.
 let signature={spear:['Piercing thrust','advance','exposed'],longspear:['Long thrust','advance','exposed'],dagger:['Bleeding slash','low','bleeding'],sword:['Cutting arc','advance','bleeding'],rapier:['Precision lunge','advance','exposed'],axe:['Armour cleave','charge','fracture'],greataxe:['Armour cleave','charge','fracture'],hammer:['Crushing strike','charge','stagger'],greathammer:['Crushing strike','charge','stagger'],greatsword:['Wide cleave','charge','weaken'],halberd:['Hook and thrust','advance','exposed'],flail:['Guard breaker','charge','disrupt'],bow:['Marked shot','ranged','marked'],crossbow:['Piercing bolt','ranged','fracture'],staff:['Focused burst','ranged',null]}[shape];
 if(signature)list.push({id:'weapon12',name:signature[0],note:'Weapon technique · '+(signature[2]||'magical'),target:'enemy',type:signature[1],factor:1.18,status:signature[2],speed:shape==='dagger'?7:0});
 if(equip.offhand&&ITEMS[equip.offhand]?.shape==='dagger'&&!V().TWO.has(shape)){list.push({id:'dual12',name:'Dual strike',note:'Main hand and dagger follow-up',target:'enemy',type:atkType(shape),factor:1.2+(ITEMS[equip.offhand].atk||0)*.015,status:'bleeding',speed:4})}
 list.push({id:'evade12',name:'Evade',note:'Dexterity and speed improve avoidance',target:'self',type:'defend'},{id:'parry12',name:'Parry',note:'Counter close-range attacks',target:'self',type:'defend'},{id:'counter12',name:'Counter stance',note:'Retaliate against melee',target:'self',type:'defend'},{id:'protect12',name:'Protect ally',note:'Intercept the next close attack',target:'ally',type:'defend',disabled:validAllies(b).length<2},{id:'taunt12',name:'Taunt',note:'Draw attacks toward this fighter',target:'self',type:'defend'},{id:'focus12',name:'Focus',note:'Recover 5 Stormlight',target:'self'},{id:'rally12',name:'Rally',note:'Build combo energy and empower ally',target:'ally'},{id:'cleanse12',name:'Cleanse',note:'4 SL · removes negative effects',target:'ally',mp:4,disabled:mp<4});
 if(a.affinity){let af=a.affinity;list.push({id:'affinity12',name:af.good+' / '+af.bad,note:'Elemental resonance · '+(Math.max(2,6-rankOf('sp_efficient')))+' SL',mp:Math.max(2,6-rankOf('sp_efficient')),disabled:mp<Math.max(2,6-rankOf('sp_efficient')),target:'enemy',factor:1.1,type:'ranged',affinity:af.type})}
 if(hero&&s.syl){let sp=V().state().sylPoints;if(sp.offense)list.push({id:'sylOff12',name:'Radiant assault',note:'Syl · armour piercing',mp:5,disabled:mp<5,target:'enemy',type:'charge',factor:1.35+sp.offense*.12,pierce:true,status:'fracture'});if(sp.guard)list.push({id:'sylGuard12',name:'Syl guardian',note:'Syl · shields both allies',mp:4,disabled:mp<4,target:'self'});if(sp.support)list.push({id:'sylHeal12',name:'Syl mend',note:'Syl · heal and cleanse',mp:5,disabled:mp<5,target:'ally'})}
 let fab=ITEMS[equip.accessory]?.fabrial;if(fab)list.push({id:'fab12',name:ITEMS[equip.accessory].name,note:'Fabrial · once per round',mp:3,disabled:mp<3,target:fab==='healing'||fab==='reservoir'?'ally':'self',fabrial:fab});
 if(hero&&validAllies(b).length>1)list.push({id:'combo12',name:({rock:'Shield and Spear',teft:'Twin Spear Assault',lopen:'Distract and Strike',moash:'Shattering Assault',skar:'Pinning Volley',dabbid:'Radiant Recovery',drehy:'Twin Guard'})[b.allies[1].id]||'Companion combo',note:'100 combo · both actions',target:'enemy',factor:2.05,type:'charge',disabled:b.combo<100||b.commands.some(c=>c.action.id==='switch12')});
 if(b.crewReserve.some(alive)&&validAllies(b).length>1&&!b.commands.some(c=>c.action.id==='switch12'))list.push({id:'switch12',name:'Switch companion',note:'Consumes companion’s action',target:'reserve'});
 if(V().state().expedition?.mode==='restricted'&&s.zone.startsWith('exp12_'))list.forEach(x=>{if(['salve','mend','sylHeal12','aid','vial'].includes(x.id)||x.id==='fab12'&&x.fabrial==='healing')x.disabled=true});
 if(has(a,'seal'))list.forEach(x=>{if(x.mp)x.disabled=true});
 if(b.lesson===0)return list.filter(v=>v.id==='guard');
 if(b.lesson===1)return list.filter(v=>v.id==='attack');
 if(b.lesson===2&&hero)return list.filter(v=>v.id==='heavy');
 return list;
}
function resetCursor(){menuIndex=0;padIndex=0}
function selectAction(b,act){
 if(b.busy||b.done||act.disabled)return;
 const a=currentActor(b);if(!alive(a))return;
 if(act.id==='retreat'){openModal('<h2>Leave this encounter?</h2><p>No loot is earned when retreating.</p><button id="yesRetreat">Retreat</button><button id="noRetreat" class="primary">Keep fighting</button>');$('#yesRetreat').onclick=()=>{closeModal();end(b,'escape')};$('#noRetreat').onclick=closeModal;return}
 if(act.target==='reserve'){b.pending=act;b.stage='target';resetCursor();renderBattleControls();return}
 if(act.target==='self'||act.target==='allEnemy'){commit(b,act,act.target==='self'?a:null);return}
 b.pending=act;b.stage='target';resetCursor();renderBattleControls();
}
function commit(b,act,target){
 if(act.id==='switch12'){
 let old=b.allies[1];if(!old||!target||!b.crewReserve.includes(target))return;
 b.commands.push({actor:old,action:act,target});b.pending=null;b.stage='command';b.menu=null;resetCursor();
 if(b.actor===0){renderBattleControls();return}else {resolve(b);return}
 }
 b.commands.push({actor:currentActor(b),action:act,target});
 if(act.id==='combo12'){b.pending=null;b.menu=null;resolve(b);return}
 const next=b.allies.findIndex((a,i)=>i>b.actor&&alive(a)&&!b.commands.some(c=>c.actor===a));
 b.pending=null;b.stage='command';b.menu=null;resetCursor();
 if(next>=0){b.actor=next;renderBattleControls();return}
 resolve(b);
}
function cancel(b){
 if(b.busy)return;
 if(b.stage==='target'){b.stage='command';b.pending=null;resetCursor();renderBattleControls();return}if(b.menu){b.menu=null;resetCursor();renderBattleControls();return}
 if(b.commands.length){let prev=b.commands.pop();b.actor=b.allies.indexOf(prev.actor);resetCursor();renderBattleControls()}
}
function hit(b,att,target,act){
 const en=target.enemy,weak=target.side==='enemy'&&en?.weakness===act.type,resist=target.side==='enemy'&&target.resistance===act.type;
 let factor=(act.factor||1)*(att.side==='ally'?1+.015*Math.min(5,Math.floor((V().state().proficiency?.[act.id]||0)/30)):1);if(weak){factor*=1.45+(s.attributes?.perception||0)*.035;V().discover(target,act.type);comboAdd(b,10);track(b,'weak');b.weakHits++}
 if(resist){factor*=.82;V().discover(target,act.type,true)}
 if(b.guild)factor*=att.side==='ally'?matchup(s.className,b.enemy.className):matchup(b.enemy.className,s.className);
 let dodge=clamp(.045+(spd(target)-spd(att))*.006+value(target,'evade')+value(target,'tailwind')*.8+value(att,'dazzle')-value(target,'disorient')-value(target,'marked')-value(att,'clarity'),.015,.65);
 if(Math.random()<dodge&&!b.practice&&!act.pierce){if(target.side==='ally')track(b,'evade');return {damage:0,label:'Dodged',weak:false}}
 let cr=clamp(.06+value(att,'shadow')-value(att,'disorient')+(has(target,'exposed')?.05:0),.01,.42),critical=Math.random()<cr&&!b.practice;
 if(critical){factor*=1.35;if(att.side==='ally')track(b,'critical')}
 let def=target.def*(1+value(target,'fortify')-value(target,'fracture'));
 let armor=target.armor>0?Math.min(4,target.armor*.25):0;
 let d=Math.max(2,Math.round(att.atk*factor*(1-value(att,'weaken')+value(att,'empower'))*(1+value(target,'exposed'))+(b.practice?0:rand(-2,2))-(act.pierce?def*.18:def*.65)-armor));
 if(target.armor>0&&act.type==='charge'){target.armor=Math.max(0,target.armor-Math.max(2,Math.ceil(att.atk*.08)));if(!target.armor){applyStatus(b,target,'fracture',.3);comboAdd(b,15);if(att.side==='ally')track(b,'heavy')}}
 if(target.plate>0){let absorb=Math.min(target.plate,Math.floor(d*.35));target.plate-=absorb;d-=absorb}
 if(has(target,'ice'))d=Math.max(1,Math.round(d*(1-value(target,'ice'))));
 if(target.guard){d=Math.max(1,Math.round(d*(has(target,'disrupt')?.63:.34)));return {damage:d,label:'Guarded',weak,critical}}
 if(has(target,'parry')&&act.type!=='ranged'&&Math.random()<.5){comboAdd(b,10);if(target.side==='ally')track(b,'guard');return {damage:Math.max(1,Math.round(d*.35)),label:'Parried',weak,critical}}
 return {damage:d,label:critical?'Critical':weak?'Weak point!':resist?'Resisted':'Hit',weak,critical};
}
async function delay(b,ms){await sleep(ms);return battle===b&&!b.done}
function announce(b,att,target,kind,text){b.visual={att:att?.id,target:target?.id,kind,text,start:performance.now(),ms:420}}
function foesAndAllies(b){return [...b.allies,...b.foes].filter(Boolean)}
function replace(b){
 for(let i=0;i<2;i++){
  if(b.foes[i]&&!alive(b.foes[i])){let dead=b.foes[i];b.defeated.push(dead);b.felled++;message(b,dead.name+' was defeated.');b.foes[i]=b.reserve.shift()||null;if(b.foes[i]){message(b,b.foes[i].name+' joins the enemy formation!');fx('encounter')}}
  if(i===1&&b.allies[i]&&!alive(b.allies[i])){message(b,b.allies[i].name+' can no longer fight.');b.allies[i]=b.crewReserve.shift()||null;if(b.allies[i])message(b,b.allies[i].name+' joins the formation.')}
 }
}
function enemyCommand(b,a,i){
 let target=validAllies(b).find(x=>has(x,'taunt'))||validAllies(b)[Math.floor(Math.random()*validAllies(b).length)],kind=a.key,action={id:'foeStrike',factor:1,target:'enemy',type:'advance'};
 if(a.boss){
  let phase=a.hp/a.max<.34?3:a.hp/a.max<.67?2:1;
  if(phase>a.phase){a.phase=phase;b.phase=Math.max(b.phase,phase);message(b,a.name+' enters phase '+phase+'!')}
  if(a.telegraph){a.telegraph=false;action={id:'ultimate',factor:1.65+phase*.12,target:'allEnemy',type:'charge'};}
  else if(b.round%(phase===3?3:4)===0){a.telegraph=true;action={id:'windup',target:'self'};}
  else if(b.round%3===0){action={id:'guard',target:'self'};}
 }else if(['plate','carapace','warden','stoneclaw'].includes(kind)&&b.round%3===0){let other=validFoes(b).find(u=>u!==a);if(other){target=other;action={id:'protect12',name:'Protect ally',target:'ally',type:'defend'}}else action={id:'guard',target:'self'}}
 else if(['archer','wisp','drake'].includes(kind)){action.factor=1.1;action.type='ranged';if(b.round%3===0)action.factor=1.4}
 else if(['wolf','hunter','burrower'].includes(kind)){action.factor=b.round%3===0?1.35:.95;action.speed=5}
 else if(kind==='shardfoe'){action.factor=1.25;action.type='charge'}
 if(!practice(b)&&b.commands.length&&b.round>2){let most=b.techniques.has('heavy')&&b.techniques.size<4;if(most&&b.round%3===0&&!a.telegraph)action={id:'guard',target:'self'};if(a.mod==='Regenerating')a.hp=Math.min(a.max,a.hp+Math.max(1,Math.round(a.max*.03)))}
 if(b.practice){action.factor=.7;target=b.allies[0];action.id='foeStrike'}
 if(b.dummy&&b.dummy!=='boss')action={id:'wait',target:'self'};
 return {actor:a,target,action}
}
async function perform(b,c){
 const a=c.actor,act=c.action;
 if(!alive(a)||!foesAndAllies(b).includes(a))return;
 if(a.side==='ally'&&act.mp){if(a.mp<act.mp||has(a,'seal')){message(b,a.name+' cannot use Stormlight.');return}a.mp-=act.mp;track(b,'storm')}
 if(act.id==='switch12'){let idx=b.crewReserve.indexOf(c.target);if(idx<0)return;const old=b.allies[1];b.allies[1]=c.target;b.crewReserve.splice(idx,1,old);message(b,c.target.name+' replaces '+old.name+'.');announce(b,c.target,c.target,'guard','Switch');await delay(b,200);return}
 if(act.id==='combo12'){if(b.combo<100||!alive(b.allies[1]))return;b.combo=0;message(b,'Companion combo! '+a.name+' and '+b.allies[1].name+' combine attacks.');act.factor+=b.allies[1].atk/Math.max(1,a.atk)*.6}
 if(['evade12','parry12','counter12','taunt12','protect12'].includes(act.id)){let k={evade12:'evade',parry12:'parry',counter12:'counter',taunt12:'taunt'}[act.id];if(k)effect(a,k,1,k==='evade'?.35:.25);if(act.id==='protect12'&&c.target!==a){a.protect=c.target.id;effect(a,'guard',1,.2);comboAdd(b,15);track(b,'guard')}message(b,a.name+' prepares '+act.name+'.');announce(b,a,a,'guard',act.name);await delay(b,150);return}
 if(act.id==='focus12'){a.mp=Math.min(a.mpMax,a.mp+5);message(b,a.name+' focuses.');return}
 if(act.id==='rally12'){let t=c.target||a;effect(t,'empower',2,.15);comboAdd(b,12);return}
 if(act.id==='cleanse12'||act.id==='sylHeal12'){let t=c.target||a;for(let k of ['bleeding','venom','weaken','burden','seal','chilled','fracture','disorient','exposed','marked','stagger'])delete t.effects[k];if(act.id==='sylHeal12'){t.hp=Math.min(t.max,t.hp+20);track(b,'heal')}message(b,t.name+' cleansed.');return}
 if(act.id==='sylGuard12'){for(const t of validAllies(b)){t.guard=true;effect(t,'fortify',2,.2)}track(b,'guard');return}
 if(act.id==='fab12'){let t=c.target||a,k=act.fabrial;if(k==='healing'||k==='restoration'){t.hp=Math.min(t.max,t.hp+22);track(b,'heal')}else if(k==='reservoir')t.mp=Math.min(t.mpMax,t.mp+15);else if(k==='speed')effect(t,'tailwind',2,.22);else if(k==='strength')effect(t,'empower',2,.2);else if(k==='protective'||k==='pain')effect(t,'ice',2,.25);else if(k==='detector'){for(let f of validFoes(b))if(f.enemy.weakness)V().discover(f,f.enemy.weakness)}message(b,a.name+' activates '+act.name+'.');return}
 
 let targets=act.target==='allEnemy'?(a.side==='ally'?validFoes(b):validAllies(b)):[c.target];
 if(act.id==='guard'||act.id==='ward'||act.id==='crew'&&act.type==='guard'){
  const group=act.id==='guard'?[a]:validAllies(b);group.forEach(u=>u.guard=true);if(a.side==='ally'){b.perfectParries++;b.techniques.add('guard');b.crewGuarded=true;track(b,'guard');comboAdd(b,5)}
  message(b,a.name+(group.length>1?' shields the formation.':' braces for attacks.'));announce(b,a,a,'guard','Guard');fx('guard');await delay(b,270);return
 }
 if(act.id==='windup'){message(b,a.name+' is preparing a crushing attack next round! Guard both fighters.');announce(b,a,a,'magic','Wind-up');fx('magic');await delay(b,270);return}
 if(act.id==='wait')return;
 if(act.id==='interpose'){b.intercept=true;b.crewGuarded=true;message(b,a.name+' shields the scout.');fx('guard');return}
 if(act.id==='aid'){if(freePractice(b)||takeItem('potion')){b.escortHP=Math.min(60,b.escortHP+25);b.crewAided=true;message(b,'Scout restored to '+b.escortHP+' HP.');fx('heal')}return}
 if(['salve','vial','mend'].includes(act.id)||act.id==='crew'&&act.type==='heal'){
  let t=targets[0];if(!t||t.hp<=0||!foesAndAllies(b).includes(t))t=a;
  if(act.id==='salve'&&!freePractice(b)&&!takeItem('potion')||act.id==='vial'&&!freePractice(b)&&!takeItem('mana'))return;
  if(act.id==='vial'){let amount=Math.min(20,t.mpMax-t.mp);t.mp+=amount;message(b,t.name+' restored '+amount+' SL.');announce(b,a,t,'heal','+'+amount+' SL')}
  else {track(b,'heal');let amount=Math.min(act.id==='crew'?23:30,t.max-t.hp);t.hp+=amount;message(b,t.name+' recovered '+amount+' HP.');announce(b,a,t,'heal','+'+amount+' HP')}
  fx('heal');sync(b);renderHud();await delay(b,350);return
 }
 for(let t of targets){
  if(!alive(t)||!foesAndAllies(b).includes(t))t=a.side==='ally'?validFoes(b)[0]:validAllies(b)[0];if(!t)continue;
  if(act.type!=='ranged'){let protector=(a.side==='ally'?validFoes(b):validAllies(b)).find(u=>u.protect===t.id&&u!==t);if(protector){t=protector;protector.protect=null;message(b,protector.name+' intercepts the strike.')}}const result=hit(b,a,t,act);
 if(result.damage&&a.side==='ally'){if(act.type==='charge')track(b,'heavy');let st=act.status||statusFor(shapeOf(a));if(st&&Math.random()<(act.status?.length?.5:.17)&&!practice(b))applyStatus(b,t,st,st==='bleeding'?.035:.2,st==='stagger'?1:3);if(act.affinity&&a.affinity){let [good,bad]=sprenFX[a.affinity.type];effect(a,good,99,a.affinity.power);applyStatus(b,t,bad,bad==='venom'?.04:.18,bad==='seal'?1:3)}}
 if(result.damage&&a.side==='enemy'&&!practice(b)&&Math.random()<.15){let st={wolf:'bleeding',hunter:'bleeding',shardfoe:'weaken',wisp:'seal',stoneclaw:'fracture',carapace:'burden',drake:'disorient'}[a.key];if(st)applyStatus(b,t,st,st==='bleeding'?.035:.18,st==='seal'?1:3)}
 if(result.damage&&has(t,'counter')&&act.type!=='ranged'){a.hp=Math.max(0,a.hp-Math.max(1,Math.round(t.atk*.42)));message(b,t.name+' counterattacks!')}
 if(result.label==='Parried'&&act.id==='ultimate'){result.damage=Math.round(result.damage*.5);message(b,'Ultimate deflected!')}
 
  announce(b,a,t,act.type==='ranged'?'magic':'strike',result.damage?'-'+result.damage:result.label);
  fx(act.type==='ranged'?'magic':'attack');if(!await delay(b,190))return;
  t.hp=Math.max(0,t.hp-result.damage);
  if(a.side==='ally'){b.hits++;b.totalDamage+=result.damage;b.techniques.add(act.id);if(a.id!=='kaladin')b.tags++}else b.damageTaken+=result.damage;
  message(b,a.name+' '+(a.side==='ally'?act.name||'attacks':act.id==='ultimate'?'unleashes a crushing attack':'attacks')+' → '+t.name+': '+(result.damage?result.damage+' damage'+(result.weak?' · weak point':result.label==='Guarded'?' · guarded':''):'dodged')+'.');
  fx(result.damage?(result.label==='Guarded'?'block':'hit'):'dodge');sync(b);renderHud();renderBattleControls();if(!await delay(b,280))return;
  if(b.allies[0].hp<=0)return;replace(b);
 }
 if(b.escort&&a.side==='enemy'&&a.boss&&b.round%3===0&&alive(a)){
  if(b.intercept){b.intercept=false;b.crewGuarded=true;message(b,'Kaladin intercepted a strike at the scout.')}
  else{let d=b.guild?0:a.telegraph?5:9;b.escortHP=Math.max(0,b.escortHP-d);message(b,'The scout takes '+d+' damage.')}
  if(!b.guardianEscort)s.chapter2.escortHP=b.escortHP;
 }
}
async function resolve(b){
 if(b.busy||b.done)return;b.busy=true;b.stage='resolve';b.escortThreat=b.escort&&b.round%3===0;
 for(const a of foesAndAllies(b)){a.guard=false;a.protect=null;}
 const commands=[...b.commands,...validFoes(b).map((a,i)=>enemyCommand(b,a,i))];
 const priority=c=>['guard','ward','interpose','switch12','evade12','parry12','counter12','protect12','taunt12','sylGuard12'].includes(c.action.id)||c.action.id==='crew'&&c.action.type==='guard'?1000+spd(c.actor):spd(c.actor)+(c.action.speed||0);
 commands.sort((x,y)=>priority(y)-priority(x));b.order=commands.map(c=>c.actor.name);renderBattleControls();
 while(commands.length){commands.sort((x,y)=>priority(y)-priority(x));let c=commands.shift();b.order=commands.map(x=>x.actor.name);
  if(battle!==b||b.done)return;
  await perform(b,c);
  if(battle!==b||b.done)return;
  sync(b);
  if(b.allies[0].hp<=0||b.escort&&b.escortHP<=0){end(b,'loss');return}
  replace(b);
  if(!validFoes(b).length&&!b.reserve.length){end(b,'win');return}
 }
 for(const u of foesAndAllies(b)){if(!alive(u))continue;for(let [k,z] of Object.entries(u.effects||{})){if(k==='bleeding'||k==='venom'){let hurt=Math.max(1,Math.round(u.max*z.power*(u.boss?.45:1)));u.hp=Math.max(0,u.hp-hurt);message(b,u.name+' suffers '+hurt+' '+fxNames[k]+' damage.')}if(k==='vitality')u.hp=Math.min(u.max,u.hp+Math.max(1,Math.round(u.max*z.power*.3)));if(k==='storm')u.mp=Math.min(u.mpMax,u.mp+2);if(z.rounds<90){z.rounds--;if(z.rounds<=0)delete u.effects[k]}}}
 sync(b);replace(b);if(b.allies[0].hp<=0){end(b,'loss');return}if(!validFoes(b).length&&!b.reserve.length){end(b,'win');return}comboAdd(b,15);
 if(b.lesson!=null&&b.lesson<3){b.lesson++;message(b,['','Now select Strike and choose the target.','Try Heavy blow against the training partner.','Training commands unlocked. Finish the opponent.'][b.lesson])}
 b.round++;b.actor=0;b.commands=[];b.pending=null;b.menu=null;b.stage='command';b.busy=false;b.visual=null;b.escortThreat=b.escort&&b.round%3===0;resetCursor();renderBattleControls();renderHud();
}
function end(b,result){
 if(battle!==b||b.done)return;
 sync(b);b.elapsed=(performance.now()-b.started)/1000;b.visual=null;b.stage='complete';
 if(result==='win'&&b.defeated.length){const last=b.defeated.at(-1);b.enemy={...last.enemy};b.waveCurrent=last.key;b.waveDefeated=b.defeated.slice(0,-1).map(u=>({enemy:{...u.enemy},id:u.key}));b.hp=0}
 if(b.practice){window.BridgeTraining.finishPractice(result==='win');return}
 if(result==='loss'&&!practice(b))s.crewHealth11={};
 finishBattle(result);
}
const prevRewards=renderBattleRewards;renderBattleRewards=function(){prevRewards();if(battle?.formationCombat&&battle.done){
 const e=$('#battleRewards');e.insertAdjacentHTML('beforeend','<div class="formation-reward-tools"><button id="rewardEquip11" class="primary">Character &amp; equipment</button><small>START opens the adventure menu. B from equipment returns here; rewards are already secured.</small></div>');$('#rewardEquip11').onclick=()=>setTab('inventory')
 }};
function targetButton(a,i,b){let weak=false;return '<button class="formation-choice" data-target11="'+a.id+'"><b>'+esc(a.name)+'</b><small>'+a.hp+' / '+a.max+' HP'+(weak?' · Weak point!':'')+'</small></button>'}
function category(act){if(['guard','ward','interpose','evade12','parry12','counter12','protect12','taunt12'].includes(act.id))return 'defend';if(['shard','wind','mend','sylOff12','sylGuard12','sylHeal12','affinity12'].includes(act.id))return act.id==='affinity12'?'strike':'syl';if(['switch12'].includes(act.id))return 'switch';if(act.id==='combo12')return 'combo';if(act.target==='enemy'||act.target==='allEnemy')return 'strike';return 'tactics'}
renderBattleControls=function(){
 let b=battle;if(!b)return;init(b);let a=currentActor(b);
 $('#turnStatus').textContent=b.done?(b.result==='win'?'Victory':b.result==='escape'?'Retreated':'Passed out'):b.busy?'Round '+b.round+' · Resolving':b.stage==='target'?'Choose a target':'Round '+b.round+' · '+a.name+'’s command';
 $('#turnQueue').innerHTML='<span class="queue">'+b.felled+'/'+b.foeTotal+' defeated</span>'+(b.reserve.length?'<span class="queue enemy">+'+b.reserve.length+' reserves</span>':'')+(b.order?.length&&b.busy?'<span class="queue">'+esc(b.order.join(' → '))+'</span>':'');
 $('#battleActions').hidden=b.done;$('#continueBattle').hidden=!b.done;$('#continueBattle').textContent=b.rewards?.sylRecruited?'Meet your new companion':'Return to exploration';
 renderBattleRewards();renderEscortStatus();
 let panel=$('#battleActions');panel.classList.add('formation-actions','v12-battle-actions');
 if(b.done){panel.innerHTML='';if(b.rewards?.expGrade)$('#battleRewards').insertAdjacentHTML('beforeend','<div class="v12-grade-banner">Expedition grade '+esc(b.rewards.expGrade)+'</div>');updatePad();return}
 let lesson=b.lesson===0?'Tutorial 1/3 · Defend → Guard.':b.lesson===1?'Tutorial 2/3 · Strike → Standard strike.':b.lesson===2?'Tutorial 3/3 · Strike → Heavy blow.':'';
 let caution=validFoes(b).filter(u=>u.telegraph).map(u=>esc(u.name)+' is charging an ultimate!').join(' ');
 let queued=b.commands.map(c=>esc(c.actor.name)+': '+esc(c.action.name)).join(' · ');
 panel.innerHTML='<div class="formation-info">'+(lesson?'<p class="formation-tutorial">'+lesson+'</p>':'')+(caution?'<p class="formation-warning">⚠ '+caution+'</p>':'')+(queued?'<small>'+queued+'</small>':'')+'<div class="formation-message" role="status">'+esc(b.messages.at(-1))+'</div><div class="v12-combo-label">Combo '+(b.combo||0)+'/100</div><div class="v12-combo-meter"><i style="width:'+(b.combo||0)+'%"></i></div></div>';
 if(!b.busy){
 let list=actions(b,a),choices='';
 if(b.stage==='target'){let group=b.pending.target==='reserve'?b.crewReserve.filter(alive):b.pending.target==='enemy'?validFoes(b):validAllies(b);choices=group.map((v,i)=>targetButton(v,i,b)).join('')+'<button class="quiet" id="formationBack">Back</button>'}
 else if(b.menu){choices=list.filter(x=>category(x)===b.menu).map(act=>'<button class="formation-choice" data-action11="'+act.id+'" '+(act.disabled?'disabled':'')+'><b>'+esc(act.id==='attack'?'Standard strike':act.name)+'</b><small>'+esc(act.note||'')+'</small></button>').join('')+'<button class="quiet" id="formationBack">Back</button>'}
 else {choices=[['strike','⚔','Strike'],['defend','◇','Defend'],['tactics','✚','Tactics'],['syl','✦','Syl'],['switch','⇄','Switch ally'],['combo','∞','Combo']].map(([k,i,n])=>'<button class="formation-choice v12-root" data-cat12="'+k+'" '+(!list.some(x=>category(x)===k&&!x.disabled)?'disabled':'')+'><span>'+i+'</span><b>'+n+'</b></button>').join('')}
 panel.insertAdjacentHTML('beforeend','<div class="formation-grid">'+choices+'</div>');
 $$('[data-cat12]').forEach(btn=>btn.onclick=()=>{let k=btn.dataset.cat12,filtered=list.filter(x=>category(x)===k);if(k==='switch'||k==='combo'){selectAction(b,filtered.find(x=>!x.disabled));return}b.menu=k;resetCursor();renderBattleControls()});
 $$('[data-action11]').forEach(btn=>btn.onclick=()=>selectAction(b,actions(b,a).find(x=>x.id===btn.dataset.action11)));
 $$('[data-target11]').forEach(btn=>btn.onclick=()=>commit(b,b.pending,[...foesAndAllies(b),...b.crewReserve].find(x=>x.id===btn.dataset.target11)));
 if($('#formationBack'))$('#formationBack').onclick=()=>cancel(b);
 }else panel.insertAdjacentHTML('beforeend','<div class="formation-resolving">Resolving commands…</div>');
 updatePad()
};
const prevHud=renderHud;renderHud=function(){prevHud();const b=battle;if(!b?.formationCombat)return;$('#battleVitals').innerHTML='<div class="eyebrow">FORMATION</div>'+b.allies.filter(Boolean).map(a=>bar(a.name,a.hp,a.max)).join('')+b.foes.filter(Boolean).map(a=>bar(a.name,a.hp,a.max)).join('');};
const legacyPad=padMenuButtons;padMenuButtons=function(){if(battle?.formationCombat&&!battle.done&&currentTab==='world'&&$('#modal').hidden)return $$('#battleActions button').filter(x=>!x.disabled);return legacyPad()};
const prevPadMove=padMove;padMove=function(dx,dy){prevPadMove(dx,dy);if(battle?.formationCombat&&!battle.done&&$('#modal').hidden&&currentTab==='world')padMenuButtons()[menuIndex]?.scrollIntoView({block:'nearest'})};
const prevUpdate=updatePad;updatePad=function(){prevUpdate();if(!battle?.formationCombat||currentTab!=='world'||!$('#modal').hidden)return;$('#controllerMode').textContent=battle.done?'VICTORY / RESULTS':'FORMATION COMBAT';$('#aLabel').textContent=battle.done?'Continue':'Select';$('#bLabel').textContent=battle.done?'Continue':'Back'};
const prevB=$('#bPad').onclick;$('#bPad').onclick=()=>{if(battle?.formationCombat&&!battle.done&&currentTab==='world'&&$('#modal').hidden){cancel(battle);return}prevB()};
const prevStart=$('#startPad').onclick;$('#startPad').onclick=()=>{
 if(!battle?.formationCombat)return prevStart();
 if(!$('#modal').hidden){closeModal();return}
 if(!battle.done){if(battle.busy){toast('Wait until this round finishes.');return}openModal('<h2>Formation battle</h2><p>Choose one command for each active ally. Faster moves resolve first; Guard has priority. B changes your selection before both commands are committed.</p><button id="resume11" class="primary wide">Resume battle</button><button id="settings11" class="wide">Settings</button>');$('#resume11').onclick=closeModal;$('#settings11').onclick=openAudioSettings;return}
 openModal('<div class="eyebrow">ENCOUNTER COMPLETE</div><h2>Adventure menu</h2><p>Your rewards are secured. Review your equipment before returning to the map.</p><div class="choice-stack"><button data-rmenu="inventory">Character &amp; equipment</button><button data-rmenu="skills">Skills</button><button data-rmenu="party" '+(!s.roster.length&&!s.syl?'disabled':'')+'>Party</button><button data-rmenu="journal">Quests</button><button data-rmenu="world">Return to rewards</button></div><button id="settings11" class="wide">Settings</button>');
 $$('[data-rmenu]').forEach(btn=>btn.onclick=()=>{closeModal();setTab(btn.dataset.rmenu)});$('#settings11').onclick=openAudioSettings
};
const prevSelect=$('#selectPad').onclick;$('#selectPad').onclick=()=>{if(battle?.formationCombat&&!battle.done&&currentTab==='world'&&$('#modal').hidden){padMove(0,1);return}prevSelect()};
window.addEventListener('keydown',ev=>{if(!battle?.formationCombat||gameMode!=='play'||currentTab!=='world'||!$('#modal').hidden)return;let k=ev.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','enter',' ','escape','b','x','i','p','z'].includes(k)){ev.preventDefault();ev.stopImmediatePropagation();if(['enter',' ','z'].includes(k))$('#aPad').click();else if(['escape','b','x'].includes(k))$('#bPad').click();else if(['i','p'].includes(k))$('#startPad').click();else padMove(['arrowleft','a'].includes(k)?-1:['arrowright','d'].includes(k)?1:0,['arrowup','w'].includes(k)?-1:['arrowdown','s'].includes(k)?1:0)}},true);
/* Original HD-2D formation presentation, using the existing game's own artwork. */
const slots={ally:[[86,240],[176,265]],enemy:[[320,166],[417,187]]};
const pct=(v,m)=>clamp(v/Math.max(1,m),0,1);
const rounded=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
function healthCard(c,u,x,y,w,chosen,targeted){
 const h=42;rounded(c,x,y,w,h,5);c.fillStyle='#111a27e8';c.fill();c.strokeStyle=chosen?'#f6d58b':targeted?'#e5bd8d':'#82735b99';c.lineWidth=chosen?1.6:.7;c.stroke();
 c.font='bold 10px system-ui';c.textAlign='left';c.fillStyle='#f4e6cf';c.fillText(u.name.length>22?u.name.slice(0,20)+'…':u.name,x+6,y+12);
 c.font='8px system-ui';c.fillStyle='#c4d3dc';c.fillText(u.hp+'/'+u.max+' HP',x+6,y+23);c.textAlign='right';c.fillText(u.guard?'GUARD':u.telegraph?'CHARGING':u.side==='ally'?u.mp+' SL':'',x+w-6,y+23);
 c.fillStyle='#060b13';c.fillRect(x+6,y+28,w-12,5);c.fillStyle=pct(u.hp,u.max)<.25?'#dc7567':pct(u.hp,u.max)<.5?'#d8b35d':'#83bc9a';c.fillRect(x+6,y+28,(w-12)*pct(u.hp,u.max),5);c.font='7px system-ui';c.textAlign='left';c.fillStyle='#ecd3aa';let effects=listEffects(u).slice(0,2).join(' · ');c.fillText((u.armor>0?'ARM '+u.armor+' · ':u.plate>0?'PLATE '+u.plate+' · ':'')+effects,x+6,y+40);
}
const rearAtlas=new Image();rearAtlas.src='assets/ally-rear-atlas.png?v=120';
const rearIndex={kaladin:0,teft:1,rock:2,lopen:3,moash:4,skar:5,drehy:6,dabbid:7};
function rearFighter(c,u,x,y,h,opts){if(!rearAtlas.complete||!rearAtlas.naturalWidth)return false;let i=rearIndex[u.id]??0,w=rearAtlas.naturalWidth/4,sh=rearAtlas.naturalHeight/2,dw=h*w/sh;c.save();c.translate(x,y);c.rotate(opts.tilt||0);if(opts.flash)c.filter='brightness(1.7)';c.imageSmoothingEnabled=false;c.drawImage(rearAtlas,(i%4)*w,Math.floor(i/4)*sh,w,sh,-dw/2,-h,dw,h);c.restore();return true}
function drawUnit(c,u,x,y,b,t,chosen){
 if(!u||u.hp<=0)return;
 const v=b.visual,p=v?clamp((t-v.start)/v.ms,0,1):0,active=v?.att===u.id&&p<1,hit=v?.target===u.id&&p>.3&&p<.85;
 const lunge=active&&['strike','magic'].includes(v.kind)?Math.sin(p*Math.PI)*(u.side==='ally'?19:-19):0;
 x+=lunge;let bob=Math.sin(t/540+(u.id.length*3))*.9;
 c.save();c.globalAlpha=.55;c.fillStyle='#070e17';c.beginPath();c.ellipse(x,y+2,u.boss?45:33,9,0,0,Math.PI*2);c.fill();c.restore();
 if(chosen||u.guard){c.save();c.strokeStyle=chosen?'#e6ca88aa':'#a0cde4a0';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+2,40,11,0,0,Math.PI*2);c.stroke();c.restore()}
 const enemyKey={plate:'skeleton',carapace:'brute',shardfoe:'skeleton',scout:'bandit',archer:'bandit',hunter:'wolf',warden:'bandit'}[u.key]||u.key;
 const tint=u.id==='kaladin'?(s.sylForm?'brightness(1.24) saturate(1.25)':''):u.side==='ally'?({teft:'hue-rotate(27deg)',rock:'hue-rotate(115deg) saturate(.6)',lopen:'hue-rotate(285deg)',moash:'hue-rotate(345deg)',skar:'hue-rotate(70deg)',drehy:'hue-rotate(180deg)',dabbid:'saturate(.35)'}[u.id]||''):'';
 const size=u.side==='ally'?142:u.boss?148:120,opts={flip:u.side==='enemy',flash:hit&&v.kind!=='heal',tint,tilt:active&&v.kind==='strike'?(u.side==='ally'?.10:-.10):0};
 let ok=u.side==='ally'&&rearFighter(c,u,x,y+bob,size,opts);if(!ok)ok=u.side==='enemy'&&window.BridgeCreatureArt?.(c,u.key,x,y+bob,size+20,size,opts);
 if(!ok)ok=window.BridgeArt?.fighter(c,u.side==='ally'?'hero':enemyKey,x,y+bob,size+20,size,opts);
 if(!ok)ok=window.BridgeArt?.fighter(c,'bandit',x,y+bob,size,size,opts);
 if(!ok){c.fillStyle=u.side==='ally'?'#94b9d9':'#d8ab86';c.beginPath();c.arc(x,y-40,19,0,Math.PI*2);c.fill();c.fillRect(x-15,y-32,30,32)}
 if(u.id==='kaladin'&&s.syl){let sx=x+24,sy=y-size*.78+Math.sin(t/370)*3;c.save();c.shadowColor='#8ff2ff';c.shadowBlur=13;c.fillStyle='#b9f4ff';c.beginPath();c.ellipse(sx,sy,3.5,7,-.3,0,Math.PI*2);c.fill();c.strokeStyle='#8eddf8';c.lineWidth=1.6;c.beginPath();c.moveTo(sx-1,sy);c.quadraticCurveTo(sx-14,sy-7,sx-12,sy+3);c.moveTo(sx+1,sy);c.quadraticCurveTo(sx+14,sy-7,sx+12,sy+3);c.stroke();c.restore()}
 if(hit){
  c.save();c.globalAlpha=Math.sin(p*Math.PI);c.shadowBlur=8;c.shadowColor=v.kind==='heal'?'#a4ffc4':'#e6cf9e';c.fillStyle=v.kind==='heal'?'#b6ffcb':'#fff1c4';c.font='bold 17px system-ui';c.textAlign='center';c.fillText(v.text||'',x,y-size*.55-p*22);c.restore()
 }
 if(active&&v.kind==='magic'){c.save();c.strokeStyle='#c5edff';c.shadowBlur=12;c.shadowColor='#8bdfff';c.beginPath();c.arc(x,y-39,25+15*p,0,Math.PI*2);c.stroke();c.restore()}
}
drawBattle=function(t){
 let b=battle;if(!b)return;init(b);let c=ctx;c.setTransform(cv.width/480,0,0,cv.height/312,0,0);
 c.clearRect(0,0,480,312);if(!window.BridgeArt?.duelBackdrop(c)){let g=c.createLinearGradient(0,0,0,312);g.addColorStop(0,'#253e51');g.addColorStop(1,'#5c5650');c.fillStyle=g;c.fillRect(0,0,480,312)}
 let g=c.createLinearGradient(0,0,0,312);g.addColorStop(0,'#131e2a5e');g.addColorStop(.48,'#141d2410');g.addColorStop(1,'#1017228c');c.fillStyle=g;c.fillRect(0,0,480,312);
 const chosen=!b.busy&&!b.done?currentActor(b):null;
 const order=[];for(const side of ['ally','enemy']){let group=side==='ally'?b.allies:b.foes;group.forEach((u,i)=>{if(u)order.push({u,x:slots[side][i][0],y:slots[side][i][1]})})}
 order.sort((a,d)=>a.y-d.y);order.forEach(o=>drawUnit(c,o.u,o.x,o.y,b,t,chosen===o.u));
 const cardW=148;
 if(alive(b.foes[0]))healthCard(c,b.foes[0],286,13,cardW,false,b.stage==='target'&&b.pending?.target==='enemy');
 if(alive(b.foes[1]))healthCard(c,b.foes[1],326,59,cardW,false,b.stage==='target'&&b.pending?.target==='enemy');
 if(alive(b.allies[0]))healthCard(c,b.allies[0],6,265,cardW,chosen===b.allies[0],b.stage==='target'&&b.pending?.target==='ally');
 if(alive(b.allies[1]))healthCard(c,b.allies[1],159,265,cardW,chosen===b.allies[1],b.stage==='target'&&b.pending?.target==='ally');
 c.fillStyle='#172330cd';rounded(c,173,10,134,25,5);c.fill();c.fillStyle='#f0d7a8';c.font='bold 10px system-ui';c.textAlign='center';c.fillText(b.done?b.result==='win'?'ENCOUNTER CLEARED':'ENCOUNTER ENDED':'ROUND '+b.round+'  ·  '+b.felled+'/'+b.foeTotal+' DEFEATED',240,26);
 if(b.reserve.length){c.fillStyle='#132131df';rounded(c,5,10,145,24,4);c.fill();c.fillStyle='#e5d3b1';c.font='9px system-ui';c.fillText('RESERVES  '+b.reserve.length,77,25)}
};
cv.addEventListener('click',ev=>{let b=battle;if(!b?.formationCombat||b.done||b.busy)return;const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*480/r.width,y=(ev.clientY-r.top)*312/r.height,group=b.stage==='target'?(b.pending.target==='enemy'?b.foes:b.allies):b.foes,side=b.stage==='target'&&b.pending.target!=='enemy'?'ally':'enemy';if(b.stage==='target'&&b.pending.target==='reserve')return;let best=null,d=70;group.forEach((u,i)=>{if(!alive(u))return;let [xx,yy]=slots[side][i],dd=Math.hypot(xx-x,yy-44-y);if(dd<d){d=dd;best=u}});if(best){if(b.stage==='target')commit(b,b.pending,best);else V().inspectEnemy(best)}});
/* Test-only inspection is not exposed by the interface; state remains local to the existing save system. */
window.BridgeV11={version:'12.0',floorGroups,engine:{actions,commit,selectAction,hit,resolve,drawBattle:()=>drawBattle(performance.now())}};
})();
