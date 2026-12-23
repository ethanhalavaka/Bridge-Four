'use strict';
/* V7: original, layered HD pixel world renderer. The simulation, save format and controls remain in game.js. */
(() => {
 const SCALE=2, mobile=matchMedia('(max-width: 650px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const origMap=drawMap,origBattle=drawBattle,origFront=frontArt,origMini=miniPerson,origEntity=drawEntity,origDoll=drawPaperdoll,origPortrait=drawPortrait;
 const art=new Image(),sheet=new Image(),tilesArt=new Image(),walkArt=new Image();walkArt.src='assets/walking.webp';let arenaReady=false,spritesReady=false,tilesReady=false;let cuts={},terrain=null,terrainZone=null,terrainLights=[],terrainWater=[];
 const basic=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const shape=(c,p,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i++)i?c.lineTo(...p[i]):c.moveTo(...p[i]);c.closePath();c.fill()};
 const line=(c,p,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()};
 const shade=(hex,amt)=>{let n=parseInt(hex.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,v+amt)).toString(16).padStart(2,'0')).join('')};
 const distH=(a,b,c)=>hash(a,b,c), pick=(a,x,y,k)=>a[Math.floor(distH(x,y,k)*a.length)];
 function viewport(combat){
   let w=480,h=312;
   if(!combat && mobile.matches){w=360;h=336;if(innerHeight>880)h=384;if(innerHeight<700)h=288}
   if(W!==w||H!==h||cv.width!==w*SCALE||cv.height!==h*SCALE){
     W=w;H=h;VW=W/T;VH=H/T;cv.width=W*SCALE;cv.height=H*SCALE;ctx.setTransform(SCALE,0,0,SCALE,0,0);ctx.imageSmoothingEnabled=false;cv.style.aspectRatio=W+'/'+H;
   }
   if(cv.parentElement)cv.parentElement.classList.toggle('combat-view',combat);
 }
 function glow(c,x,y,rad,color,opacity=1){
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=opacity;
   const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,color);g.addColorStop(.32,color.slice(0,7)+'50');g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);c.restore();
 }
 // Dense irregular stone mosaic in a 48px native-resolution tile.
 function stone(c,x,y,w,h,base,key,style='flat'){
   const k=hash(key,17)*4,bevel=(style==='raised'?3:1.5);
   const p=[[x+1,y+2+k*.2],[x+w*.38,y+1],[x+w-2,y+2],[x+w-1,y+h*.61],[x+w-4,y+h-1],[x+3,y+h-1],[x+1,y+h*.7]];
   shape(c,p,shade(base,-20));shape(c,[[x+1,y+2],[x+w*.36,y+1],[x+w-2,y+3],[x+w-3,y+h-bevel-2],[x+3,y+h-bevel-1]],base);
   line(c,[[x+2,y+2],[x+w*.36,y+1],[x+w-3,y+3]],shade(base,27),1.3);
   line(c,[[x+2,y+h-3],[x+w-4,y+h-2],[x+w-1,y+h*.62]],shade(base,-15),1.2);
   for(let i=0;i<4;i++){let px=x+3+hash(key,i,43)*Math.max(1,w-6),py=y+3+hash(key,i,27)*Math.max(1,h-6);basic(c,px|0,py|0,Math.min(w/3,2+hash(key,i,6)*3),1,shade(base,i%2?12:-12))}
   if(w>13&&h>12&&hash(key,5)>.48)line(c,[[x+w*.32,y+3],[x+w*.42,y+h*.5],[x+w*.66,y+h*.56]],shade(base,-28),1);
 }
 const groundColors={grass:['#6f7468','#767866','#7a7868','#707365'],path:['#8e7b62','#9c8b70','#aa9778','#8e816d'],ash:['#56565a','#66656a','#777472'],rock:['#26333b','#303e45','#35464b'],floor:['#5d605e','#4d5759','#626561','#656661'],cobble:['#807f78','#918b7e','#a0988b','#716d69']};
 function nativeTile(c,t,gx,gy){
   if(t==='chasm'||t==='bridge'){basic(c,0,0,48,48,t==='chasm'?'#142635':'#8e6742');if(t==='bridge'){for(let i=0;i<12;i++)basic(c,1,i*4,46,3,i%2?'#b79967':'#94724d');basic(c,0,0,3,48,'#583f2b');basic(c,45,0,3,48,'#583f2b')}else{basic(c,0,0,48,4,'#425360');for(let i=0;i<6;i++)basic(c,i*8,5,2,35,'#1f3544')}return}
   const q=gx*73+gy*167,base=pick(groundColors[t]||groundColors.grass,gx,gy,3);
   if(t==='water'){
     const g=c.createLinearGradient(0,0,48,48);g.addColorStop(0,'#183848');g.addColorStop(1,'#09212e');c.fillStyle=g;c.fillRect(0,0,48,48);
     for(let j=0;j<18;j++){let x=hash(gx,gy,j+20)*46,y=hash(gy,gx,j+3)*46;basic(c,x|0,y|0,3+hash(q,j)*10,1,pick(['#265264','#34657a','#153748','#21475b'],gx,gy,j))}
     return;
   }
   if(t==='wood'||t==='counter'||t==='rug'){
     basic(c,0,0,48,48,'#372a25');
     for(let j=0;j<6;j++){let top=j*8,clr=pick(['#8d6945','#a87b4f','#926945','#b38654','#967352'],gx,gy,j);basic(c,0,top+1,48,7,clr);basic(c,0,top+1,48,1,shade(clr,28));basic(c,0,top+7,48,1,shade(clr,-23));let seam=(j*23+q*9)%48;basic(c,seam,top+1,1,7,'#5c4533');for(let i=0;i<5;i++){let x=hash(q,j,i)*42;basic(c,x|0,top+3+(i%3),3+hash(j,i)*8,1,shade(clr,i%2?15:-11))}}
     if(t==='rug'){basic(c,1,1,46,46,'#643c39');basic(c,2,2,44,44,'#935f4d');c.strokeStyle='#d5ad77';c.lineWidth=1.7;c.strokeRect(4,4,40,40);shape(c,[[24,7],[41,24],[24,41],[7,24]],'#6c3837');shape(c,[[24,11],[37,24],[24,37],[11,24]],'#c3a06e');shape(c,[[24,16],[32,24],[24,32],[16,24]],'#543e4e');for(let i=4;i<44;i+=4){basic(c,i,2,1,3,'#e3b784');basic(c,i,43,1,3,'#d6b58c')}}
     if(t==='counter'){basic(c,0,11,48,33,'#382a22');basic(c,2,8,44,25,'#af8655');basic(c,1,8,46,3,'#dbad74');for(let i=1;i<44;i+=8)line(c,[[i,14],[i+1,30]],'#8c6440');basic(c,3,34,42,5,'#775335');basic(c,4,38,40,4,'#4a3527');basic(c,5,11,36,1,'#e9bc7c')}
     return;
   }
   if(t==='wall'||t==='townwall'){
     const town=t==='townwall';basic(c,0,0,48,48,town?'#39352c':'#253038');
     const tones=town?['#9c8a70','#ac9b82','#918473','#aa9c88']:['#777d7c','#838b89','#697575','#8e9290'];
     for(let j=0;j<3;j++)for(let i=-1;i<3;i++){let x=i*21+(j%2)*10,y=17+j*10;c.save();c.beginPath();c.rect(0,17,48,31);c.clip();stone(c,x,y,21,10,shade(pick(tones,gx+i,gy,j),-20-j*8),q+i*19+j,'raised');c.restore()}
     for(let i=0;i<3;i++)stone(c,i*16,1,16,19,pick(tones,gx,gy,i),q+i*37,'raised');
     basic(c,0,17,48,2,town?'#534b40':'#354349');basic(c,0,47,48,1,'#1a2020');
     return;
   }
   if(t==='tree'){
     nativeTile(c,'grass',gx,gy);
     if(tilesReady){const iw=tilesArt.naturalWidth/3,ih=tilesArt.naturalHeight/3;c.save();c.globalAlpha=.84;c.imageSmoothingEnabled=true;c.drawImage(tilesArt,2*iw+2,ih+2,iw-4,ih-4,0,0,48,48);c.restore()}
     const rock=pick(['#74756c','#817b71','#888578','#777c76'],gx,gy,7);
     shape(c,[[5,24],[10,12],[27,5],[42,14],[46,32],[35,46],[12,45]],'#364247');
     shape(c,[[3,22],[9,9],[23,3],[36,7],[43,18],[37,28],[22,34],[8,31]],rock);
     shape(c,[[9,9],[23,3],[36,7],[29,16],[15,18],[8,13]],shade(rock,30));
     shape(c,[[29,16],[36,7],[43,18],[37,28],[22,34],[23,25]],shade(rock,-22));
     shape(c,[[8,31],[22,34],[37,28],[35,40],[19,43],[9,40]],shade(rock,-27));
     if(tilesReady){const iw=tilesArt.naturalWidth/3,ih=tilesArt.naturalHeight/3;c.save();c.beginPath();[[3,22],[9,9],[23,3],[36,7],[43,18],[37,28],[22,34],[8,31]].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();c.globalAlpha=.78;c.imageSmoothingEnabled=true;c.drawImage(tilesArt,2*iw+iw*.12,2*ih+ih*.09,iw*.56,ih*.57,2,2,43,35);c.restore();line(c,[[9,9],[23,3],[36,7]],'#cebea480',1.5)}
     line(c,[[13,12],[20,18],[19,28],[23,34]],'#525d59',1.4);line(c,[[29,18],[35,23],[34,28]],'#c1b9a2',1);
     for(let i=0;i<18;i++){let x=8+hash(q,i,4)*29,y=9+hash(q,i,19)*22;basic(c,x|0,y|0,2,1,shade(rock,i%2?15:-13))}
     if(hash(q,2)>.4)plant(c,10,38,q,1);
     return;
   }
   basic(c,0,0,48,48,shade(base,-18));
   if(t==='floor'||t==='cobble'||t==='path'){
     const size=t==='floor'?24:t==='cobble'?12:16;
     for(let y=0;y<48;y+=size){for(let x=-(y/size%2)*Math.floor(size/2);x<48;x+=size){c.save();c.beginPath();c.rect(0,0,48,48);c.clip();let color=pick(groundColors[t],gx*3+x,gy*3+y,9);stone(c,x,y,size,size,color,q+x+y*13);c.restore()}}
     if(t==='path'){c.globalAlpha=.24;for(let j=0;j<9;j++)basic(c,(hash(q,j)*43)|0,(hash(q,j,4)*43)|0,5,2,'#beb197');c.globalAlpha=1}
     return;
   }
   // weathered stone flats with clusters of smaller pebbles, lichen and strata.
   for(let j=0;j<10;j++){let x=hash(gx,gy,j+1)*43,y=hash(gy,gx,j+31)*43,w=5+hash(q,j)*12,h=3+hash(q,j,47)*8;let col=shade(base,Math.round((hash(q,j,9)-.5)*37));stone(c,x,y,w,h,col,q+j*31)}
   for(let j=0;j<45;j++){let x=hash(q,j,22)*47,y=hash(q,j,82)*47;basic(c,x|0,y|0,1+(j%4===0?1:0),1,shade(base,j%2?12:-15))}
   if(t==='grass'&&hash(q,12)>.61)plant(c,24+hash(q,8)*10,26+hash(q,3)*10,q,1);
 }
 function plant(c,x,y,key,scale=1){
   c.save();c.translate(x,y);c.scale(scale,scale);shape(c,[[-11,4],[-5,-1],[8,0],[12,5],[4,9],[-6,8]],'#26393688');
   for(let j=0;j<7;j++){let xx=(j-3)*3,len=7+hash(key,j)*12,col=pick(['#7d8051','#a4a36a','#c0b78d','#b19b6c','#6c805c'],key,0,j);shape(c,[[0,4],[xx*.7,-len*.65],[xx,-len],[xx*.4,-len*.25],[2,4]],col);if(j%2===0)line(c,[[xx,-len],[xx*.7,-len*.7]],shade(col,35),1)}
   if(hash(key,17)>.72){for(let i=0;i<3;i++){let px=(i-1)*4,py=-4-i;shape(c,[[px-2,py],[px-1,py-5],[px+2,py-7],[px+3,py-2],[px+1,py+1]],'#b39560');basic(c,px,py-5,1,3,'#e4cf9f')}}
   c.restore();
 }
 function lamp(c,x,y,scale=1){
   c.save();c.translate(x,y);c.scale(scale,scale);shape(c,[[-6,2],[-2,2],[4,7],[-1,8]],'#0b161866');basic(c,-1,-9,2,18,'#503c2c');basic(c,-2,-11,4,2,'#bd9758');basic(c,-4,-9,8,9,'#31251c');basic(c,-3,-8,6,7,'#eaa14d');basic(c,-2,-7,4,5,'#fff0a6');basic(c,-5,-10,10,2,'#77512c');basic(c,-4,0,8,2,'#77512c');c.restore();
 }
 function props(c,x,y,q,kind){
   c.save();c.translate(x,y);c.scale(.5,.5);
   if(kind==='crate'){shape(c,[[2,37],[44,37],[47,46],[8,47]],'#1d20204d');basic(c,2,8,40,35,'#49362b');basic(c,5,9,35,27,'#9c7146');basic(c,5,9,35,3,'#c5a071');basic(c,5,35,35,5,'#63462d');for(let i=8;i<40;i+=9)basic(c,i,13,1,22,'#75542f');line(c,[[7,35],[37,12]],'#c9a16e',3);c.strokeStyle='#5d402c';c.lineWidth=3;c.strokeRect(5,9,35,28)}
   if(kind==='banner'){basic(c,20,5,3,37,'#47382b');basic(c,4,4,37,3,'#ba9c68');shape(c,[[8,8],[38,8],[38,32],[23,41],[8,32]],'#263d5c');shape(c,[[8,8],[12,8],[12,30],[23,37],[34,30],[34,8],[38,8],[38,32],[23,41],[8,32]],'#bd9961');shape(c,[[23,13],[27,22],[24,32],[20,22]],'#dfd2a0');basic(c,22,18,2,14,'#ebd7a0')}
   if(kind==='crystal'){for(let i=0;i<4;i++){let xx=8+i*9,l=12+hash(q,i)*17;shape(c,[[xx-4,35],[xx-5,35-l*.7],[xx,35-l],[xx+6,35-l*.5],[xx+4,35]],'#867d66');shape(c,[[xx-5,35-l*.7],[xx,35-l],[xx+1,33],[xx-4,35]],'#dad0aa');shape(c,[[xx,35-l],[xx+6,35-l*.5],[xx+4,35],[xx+1,33]],'#b6a681')}}
   c.restore();
 }
 function buildTerrain(z){
   terrain=document.createElement('canvas');terrain.width=z.w*T*SCALE;terrain.height=z.h*T*SCALE;const c=terrain.getContext('2d');c.imageSmoothingEnabled=false;terrainZone=z.id;terrainLights=[];terrainWater=[];
   for(let gy=0;gy<z.h;gy++)for(let gx=0;gx<z.w;gx++){
     let t=z.tiles[gy][gx];c.save();c.translate(gx*48,gy*48);c.beginPath();c.rect(0,0,48,48);c.clip();nativeTile(c,t,gx,gy);
     if(tilesReady){
       const coords={grass:[0,0,.82],path:[2,0,.80],cobble:[1,0,.91],floor:[0,1,.84],wood:[1,1,.78],ash:[2,2,.56],rock:[2,2,.57],water:[0,2,.70],wall:[1,2,.55],townwall:[1,2,.68]}[t];
       if(coords){let [col,row,alpha]=coords,iw=tilesArt.naturalWidth/3,ih=tilesArt.naturalHeight/3;
         c.save();c.globalAlpha=alpha;c.imageSmoothingEnabled=true;
         if(t==='wall'||t==='townwall'){c.drawImage(tilesArt,col*iw+2,row*ih+2,iw-4,ih-4,0,0,48,18)}
         else{if(t==='wood')c.drawImage(tilesArt,col*iw+2,row*ih+2,iw-4,ih-4,0,0,48,48);else{c.save();c.translate(24,24);c.rotate(Math.floor(hash(gx,gy,57)*4)*Math.PI/2);let factor=t==='cobble'||t==='floor'?0.94:.76;let ox=(1-factor)*iw*hash(gx,gy,71),oy=(1-factor)*ih*hash(gx,gy,92);c.drawImage(tilesArt,col*iw+ox+2,row*ih+oy+2,iw*factor-4,ih*factor-4,-24,-24,48,48);c.restore()}if(t==='grass'&&hash(gx,gy,17)>.77){c.globalAlpha=.8;c.drawImage(tilesArt,2*iw+2,ih+2,iw-4,ih-4,0,0,48,48)}}
         c.restore();
         if(t==='grass'||t==='path'||t==='rock')basic(c,0,0,48,48,hash(gx,gy,4)>.5?'#dfc38f0b':'#143c4814');
         if(t==='grass'&&hash(gx,gy,23)>.82)plant(c,22,26,gx*37+gy,1.1)
       }
     }c.restore();
     if(t==='water')terrainWater.push([gx,gy]);
   }
   // Cast shadows and canyon rims are painted in a stable second pass, keeping the walk grid unchanged.
   const solid=t=>['wall','townwall','tree','rock'].includes(t);
   for(let gy=0;gy<z.h;gy++)for(let gx=0;gx<z.w;gx++){
     let t=z.tiles[gy][gx],x=gx*48,y=gy*48;
     if(!solid(t)&&t!=='water'){
       if(solid(z.tiles[gy-1]?.[gx])){let g=c.createLinearGradient(x,y,x,y+12);g.addColorStop(0,'#15191b80');g.addColorStop(1,'#15191b00');c.fillStyle=g;c.fillRect(x,y,48,12)}
       if(solid(z.tiles[gy]?.[gx-1])){let g=c.createLinearGradient(x,y,x+9,y);g.addColorStop(0,'#14202560');g.addColorStop(1,'#14202500');c.fillStyle=g;c.fillRect(x,y,9,48)}
     }
     if(t==='water'){
       for(let [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(z.tiles[gy+dy]?.[gx+dx]&&z.tiles[gy+dy][gx+dx]!=='water'){
         c.save();c.translate(x+24,y+24);c.rotate(dy===-1?0:dy===1?Math.PI:dx===-1?-Math.PI/2:Math.PI/2);
         shape(c,[[-24,-24],[24,-24],[24,-15],[13,-9],[5,-13],[-9,-8],[-24,-13]],'#526169');shape(c,[[-24,-24],[24,-24],[24,-20],[9,-17],[-8,-19],[-24,-15]],'#a3a093');line(c,[[-24,-14],[-9,-8],[5,-13],[13,-9],[24,-15]],'#142b37',2);c.restore();
       }
     }
     let adjacent=solid(z.tiles[gy-1]?.[gx])||solid(z.tiles[gy]?.[gx-1]);
     let hasEntity=z.entities.some(e=>e.x===gx&&e.y===gy);
     if(t==='townwall'&&gy>0&&gy<z.h-1&&z.tiles[gy+1]?.[gx]==='wood'&&hash(gx,gy,19)>.63){
       c.save();c.scale(2,2);lamp(c,gx*T+12,gy*T+15,.85);c.restore();terrainLights.push([gx*T+12,gy*T+13]);
     }
     if(!hasEntity&&t==='townwall'&&z.tiles[gy+1]?.[gx]==='wood'&&hash(gx,gy,39)>.83){c.save();c.scale(2,2);props(c,gx*T,gy*T,gx*31+gy,'banner');c.restore()}
     if(!hasEntity&&t==='tree'&&isWilderness(z.id)&&hash(gx,gy,26)>.82){c.save();c.scale(2,2);props(c,gx*T,gy*T,gx*31+gy,'crystal');c.restore()}
     if(!hasEntity&&t==='wall'&&isDungeon(z.id)&&gy%4===1&&z.tiles[gy+1]?.[gx]==='floor'&&hash(gx,gy,12)>.67){c.save();c.scale(2,2);lamp(c,gx*T+12,gy*T+15,.8);c.restore();terrainLights.push([gx*T+12,gy*T+13])}
   }
 }
 // Directional, hand-shaded pixel characters at double the original sprite resolution.
 const palettes={
   hero:['#13222d','#254767','#456f98','#86acc2','#342a2b','#b57e58','#e1b48a','#ceb077'],
   npc:['#202926','#455343','#70845e','#b4b995','#4d352a','#aa7959','#e2b997','#d3ad75'],
   merchant:['#35271f','#755237','#b18b57','#e4bd84','#4d3229','#ba8561','#efc6a1','#e2be7d'],
   party:['#19292c','#36505a','#648d8c','#a3bdb6','#4f382d','#b88760','#dcb498','#d1ad76'],
   bandit:['#2a2227','#654138','#966050','#c79978','#473027','#a9745b','#ddb195','#cea875'],
   skeleton:['#292329','#753c3b','#a35e55','#d79478','#59423b','#99634e','#d29c7b','#c9b48c'],
   wraith:['#2a2029','#653a40','#9a524e','#c4826e','#41363c','#b17761','#d8ac8c','#c39f6b'],
   brute:['#292b2c','#4d5558','#808477','#b4b2a0','#514632','#9f8869','#c9b18c','#d9ae79']
 };
 function detailedPerson(c,x,y,kind='hero',face=[0,1],step=0,mounted=false,large=false){
   if(kind==='hero'&&walkArt.naturalWidth){let col=step?Math.floor(step)%4:0,row=face[1]>0?0:face[1]<0?3:face[0]<0?1:2,sw=walkArt.naturalWidth/4,sh=walkArt.naturalHeight/4;c.save();c.imageSmoothingEnabled=true;c.drawImage(walkArt,col*sw,row*sh,sw,sh,x-16,y-25,32,32);c.restore();return}
   if(kind==='hero'&&cutout(c,'hero',x,y+8,33,34,{flip:face[0]<0}))return;
   if(mounted){origMini(c,x,y,kind,face,step,mounted);return}
   let p=palettes[kind]||palettes.npc,hero=kind==='hero',back=face[1]<0,side=face[0]!==0,flip=face[0]<0?-1:1;
   const [outline,dark,mid,hi,hair,skin,skinHi,gold]=p;
   c.save();c.translate(Math.round(x),Math.round(y));c.scale((side?flip:1)*.5,.5);
   let walk=step?Math.sin(step)*3:0, bob=step?Math.round(Math.abs(walk)*-.35):0;c.translate(0,bob);
   c.fillStyle='#111b235d';c.beginPath();c.ellipse(0,22,18,5,0,0,Math.PI*2);c.fill();
   shape(c,[[-13,-7],[-16,14],[-9,19],[11,18],[16,14],[12,-7]],outline);shape(c,[[-11,-7],[-13,14],[-7,17],[8,16],[12,12],[9,-7]],dark);line(c,[[-10,0],[-11,11],[-7,14]],mid);
   for(let side of [-1,1]){let xx=side<0?-10:2, yy=12+Math.round(side*walk);basic(c,xx,yy,9,10,outline);basic(c,xx+1,yy+1,7,8,'#3d3936');basic(c,xx+1,yy+2,3,5,mid);basic(c,xx,yy+8,11,4,outline);basic(c,xx+1,yy+9,9,2,hero&&s.equip.feet==='swift'?'#91b8b3':'#805e43');basic(c,xx+3,yy+8,5,1,'#bda17d')}
   shape(c,[[-13,-13],[-9,-17],[9,-17],[14,-12],[12,10],[8,13],[-8,13],[-13,8]],outline);
   shape(c,[[-11,-12],[-7,-15],[7,-15],[11,-11],[10,7],[7,10],[-8,10],[-10,6]],hero&&s.equip.chest==='mail'?'#84979c':mid);
   shape(c,[[-10,-12],[-5,-14],[7,-12],[8,-7],[0,-4],[-6,-6]],hi);line(c,[[-7,-9],[-6,6]],dark,2);line(c,[[7,-9],[6,6]],dark,2);
   basic(c,-9,3,18,4,'#4e392b');basic(c,-2,3,5,4,gold);basic(c,-1,4,2,2,'#54422b');
   for(let side of [-1,1]){let xx=side<0?-16:10;shape(c,[[xx,-11],[xx+6,-12],[xx+6,3],[xx+4,6],[xx,6]],outline);basic(c,xx+1,-9,5,11,mid);basic(c,xx+1,-10,5,3,hi);basic(c,xx+1,2,5,4,skinHi)}
   if(hero){shape(c,[[-11,-13],[-5,-15],[-4,1],[-8,3],[-11,1]],'#28486b');line(c,[[-10,-11],[-7,1]],'#7c9cbd',1.5)}
   let hx=side?2:0;
   shape(c,[[hx-10,-29],[hx-5,-34],[hx+6,-34],[hx+11,-28],[hx+11,-20],[hx+6,-15],[hx-7,-15],[hx-11,-20]],outline);
   shape(c,[[hx-8,-28],[hx-4,-31],[hx+5,-31],[hx+8,-27],[hx+8,-20],[hx+5,-17],[hx-5,-17],[hx-8,-21]],skin);
   basic(c,hx-6,-27,12,5,skinHi);basic(c,hx-7,-22,3,4,shade(skin,-18));
   // hair with distinct textured strands and profile.
   shape(c,[[hx-11,-28],[hx-8,-34],[hx-3,-36],[hx+6,-34],[hx+11,-29],[hx+8,-26],[hx+4,-29],[hx-4,-27],[hx-7,-20],[hx-11,-22]],hero?'#17242d':hair);
   for(let j=0;j<5;j++){line(c,[[hx-7+j*3,-33+hash(j,7)*2],[hx-9+j*3,-29+hash(j,4)*2]],hero?'#35434b':shade(hair,20),1.4)}
   if(back){basic(c,hx-8,-28,16,10,hero?'#26343d':hair);line(c,[[hx-6,-26],[hx-7,-20],[hx-3,-18]],hero?'#43515b':shade(hair,25),2)}
   else if(side){basic(c,hx+5,-25,3,2,'#172327');basic(c,hx+8,-23,3,3,skinHi);basic(c,hx+5,-19,4,1,shade(skin,-25))}
   else{basic(c,hx-6,-24,4,2,'#253139');basic(c,hx+2,-24,4,2,'#253139');basic(c,hx-4,-24,1,1,'#f3e0bd');basic(c,hx+4,-24,1,1,'#f3e0bd');basic(c,hx-1,-20,3,2,shade(skin,-16));basic(c,hx-3,-18,6,1,shade(skin,-23))}
   if(hero&&s.equip.head||kind==='skeleton'||kind==='wraith'){shape(c,[[hx-11,-29],[hx-6,-36],[hx+7,-35],[hx+11,-29],[hx+8,-24],[hx-9,-24]],dark);shape(c,[[hx-8,-30],[hx-4,-34],[hx+6,-32],[hx+8,-28],[hx-8,-27]],hi);basic(c,hx-10,-25,20,2,mid)}
   if(hero||kind==='party'||kind==='bandit'||kind==='skeleton'){
     const blue=hero&&s.sylForm;let weapon=hero?ITEMS[s.equip.weapon]?.shape:'spear';
     if(weapon==='spear'||!hero||weapon==='staff'){line(c,[[14,21],[17,-30]],blue?'#8adeff':'#8f6847',2.8);line(c,[[15,19],[18,-30]],blue?'#ddfcff':'#c6a479',1);if(weapon!=='staff'){shape(c,[[16,-28],[18,-43],[23,-35],[19,-27]],blue?'#d7f7ff':'#a6b6bb');line(c,[[18,-42],[18,-29]],'#f5f5e3',1.2)}else{basic(c,15,-34,6,6,'#74b0c8')}}
     else{shape(c,[[12,6],[15,-14],[17,-18],[19,-14],[17,7]],'#b7c4c4');basic(c,11,5,11,2,gold)}
   }
   c.restore();
 }
 miniPerson=detailedPerson;
 function sylGlow(c,x,y,t,scale=1){
   const bob=reduced.matches?0:Math.sin(t/220)*2,yy=y+bob;
   glow(c,x,yy+1,18*scale,'#32aaff9b',.72);
   c.save();c.translate(x,yy);c.scale(scale,scale);
   c.globalAlpha=.55;c.strokeStyle='#5ccaff';c.lineWidth=.7;c.beginPath();c.moveTo(-2,-5);c.bezierCurveTo(-12,-3,-9,5,-14,8+Math.sin(t/180)*2);c.stroke();c.beginPath();c.moveTo(2,-5);c.bezierCurveTo(11,-7,8,1,12,4+Math.cos(t/230)*3);c.stroke();c.globalAlpha=1;
   shape(c,[[-1,-9],[-3,-7],[-4,-3],[-2,1],[-5,6],[-6,10],[-1,8],[2,10],[5,7],[3,1],[4,-4],[3,-8]],'#65c9f4');
   shape(c,[[-2,-8],[-3,-5],[-1,-2],[2,-2],[3,-5],[2,-8]],'#edfcff');basic(c,-1,-7,2,2,'#fff');
   shape(c,[[-1,-2],[-3,2],[-1,5],[-3,8],[2,6],[3,3],[1,-2]],'#bbf0ff');line(c,[[-3,0],[-8,1],[-9,4]],'#b2f6ff',.8);line(c,[[3,-1],[7,-3],[9,-1]],'#c5f7ff',.8);line(c,[[-2,5],[-2,8]],'#f1fdff',.65);c.restore();
   c.save();for(let i=0;i<9;i++){let a=t/1250+i*.8,xx=x+Math.cos(a)*14*scale,py=yy+Math.sin(a)*10*scale;c.globalAlpha=.3+.55*Math.sin(a*2)**2;basic(c,xx,py,1*scale,1*scale,'#aef5ff')}c.restore();
 }
 function mapEntity(c,e,x,y,t){
   if(e.type==='enemy'&&window.BridgeCreatureArt?.(c,e.enemy,x+12,y+22,30,30))return;
   if(e.type==='stormcache'){glow(c,x+12,y+13,14,'#82dcff77',1);basic(c,x+8,y+12,8,9,'#8ec3cb');basic(c,x+11,y+7,3,8,'#d7faff');return}
   if(e.type==='questprop'){basic(c,x+6,y+10,12,11,'#a68751');basic(c,x+8,y+12,8,3,'#f2d398');return}
   if(e.type==='dummy'){window.BridgeDummyArt?.(c,x+12,y+22,.62,false);return}
   if(e.type==='secret'){if(!flag(e).open)return;basic(c,x,y,24,24,'#5c6868');basic(c,x+1,y+1,22,22,'#667577');return}
   if(e.type==='bridgepost'){basic(c,x+2,y+7,20,12,'#96724c');for(let i=0;i<4;i++)basic(c,x+3,y+7+i*3,18,2,'#bc9a63');return}
   if(e.type==='enemy'&&(e.enemy==='wolf'||e.enemy==='brute')){
     if(spritesReady&&cuts[e.enemy]){const cut=cuts[e.enemy];const w=e.enemy==='brute'?34:23;const h=Math.min(e.enemy==='brute'?31:19,w*cut.h/cut.w);c.save();c.imageSmoothingEnabled=true;c.drawImage(sheet,cut.x,cut.y,cut.w,cut.h,x+12-w/2,y+22-h,w,h);c.restore();basic(c,x+6,y+2,12,2,'#793f41');return}
   }
   if(e.type==='spren'){sylGlow(c,x+12,y+8,t,1);return}
   origEntity(c,e,x,y,t);
 }
 const tileVisible=(px,py)=>px>-28&&py>-35&&px<W+28&&py<H+25;
 drawMap=function(t){
   viewport(false);const z=zone();if(!z){origMap(t);return}
   if(terrainZone!==z.id||!terrain)buildTerrain(z);
   const hero=window.BridgeMotion?.hero(t)||s;cam.x=clamp(hero.x-Math.floor(VW/2),0,Math.max(0,z.w-VW));cam.y=clamp(hero.y-Math.floor(VH/2),0,Math.max(0,z.h-VH));
   ctx.setTransform(SCALE,0,0,SCALE,0,0);ctx.imageSmoothingEnabled=false;basic(ctx,0,0,W,H,'#10212a');
   let sw=Math.min(W,z.w*T),sh=Math.min(H,z.h*T);
   ctx.drawImage(terrain,cam.x*T*SCALE,cam.y*T*SCALE,sw*SCALE,sh*SCALE,0,0,sw,sh);
   for(let [gx,gy] of terrainWater){let x=(gx-cam.x)*T,y=(gy-cam.y)*T;if(!tileVisible(x,y))continue;for(let j=0;j<3;j++){let xx=x+5+hash(gx,gy,j)*12,yy=y+6+(j*5)+Math.sin(t/660+j+gx)*1;basic(ctx,xx,yy,3+hash(gx,j)*4,.6,'#538fa45c')}}
   for(let e of z.entities)if(e.bridge&&s.bridges?.[e.id]){let a=e.bridge;for(let yy=a.y;yy<a.y+a.h;yy++)for(let xx=a.x;xx<a.x+a.w;xx++){let x=(xx-cam.x)*T,y=(yy-cam.y)*T;basic(ctx,x,y,T,T,'#8e6742');for(let i=0;i<6;i++)basic(ctx,x+1,y+i*4,T-2,3,i%2?'#b79967':'#94724d');basic(ctx,x,y,2,T,'#583f2b');basic(ctx,x+T-2,y,2,T,'#583f2b')}}
   // All entities are depth sorted by vertical tile position; collision logic is unchanged.
   let list=[];
   for(let e of z.entities){if(!live(e))continue;let p=pos(e),x=(p.x-cam.x)*T,y=(p.y-cam.y)*T;if(tileVisible(x,y))list.push({y:y+12,draw:()=>mapEntity(ctx,e,x,y,t)})}
   for(let [i,id] of effectiveParty().entries()){let p=window.BridgeMotion?.follower(i,t)||followers[i]||{x:s.x,y:s.y};let x=(p.x-cam.x)*T+12,y=(p.y-cam.y)*T+12;list.push({y,draw:()=>detailedPerson(ctx,x,y,'party',p.face||[0,1],window.BridgeMotion?.walking(t)?t/82:0)})}
   if(z.id==='ravine'&&s.chapter2.rescue&&!s.chapter2.escort){let i=effectiveParty().length,p=window.BridgeMotion?.follower(i,t)||followers[i]||{x:s.x,y:s.y};let x=(p.x-cam.x)*T+12,y=(p.y-cam.y)*T+12;list.push({y,draw:()=>{detailedPerson(ctx,x,y,'party',p.face||[0,1],window.BridgeMotion?.walking(t)?t/82:0);textPixel(ctx,'SCOUT',x,y-20,'#c0f0e4',6)}})}
   const hx=(hero.x-cam.x)*T+12,hy=(hero.y-cam.y)*T+12;
   list.push({y:hy,draw:()=>detailedPerson(ctx,hx,hy,'hero',s.face,window.BridgeMotion?.walking(t)?t/82:0)});list.sort((a,b)=>a.y-b.y);for(let item of list)item.draw();
   if(isDungeon(z.id)){let g=ctx.createRadialGradient(hx,hy,18,hx,hy,Math.max(W,H)*.64);g.addColorStop(0,'#07142116');g.addColorStop(.55,'#07142145');g.addColorStop(1,'#06111ad7');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
   else if(!daylight())basic(ctx,0,0,W,H,'#071a4387');
   else{const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f3d4981c');g.addColorStop(.5,'#fff0ca06');g.addColorStop(1,'#08232e28');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
   for(let [lx,ly] of terrainLights){let x=lx-cam.x*T,y=ly-cam.y*T;if(tileVisible(x,y))glow(ctx,x,y,36+Math.sin(t/170+x)*2,'#ffb54e75',isDungeon(z.id)||!daylight()?1:.6)}
   for(let e of z.entities){if(!live(e))continue;let p=pos(e),x=(p.x-cam.x)*T+12,y=(p.y-cam.y)*T+8;if(!tileVisible(x,y))continue;
     if(e.type==='torch')glow(ctx,x,y,47+Math.sin(t/180+x)*3,'#ffb54c8c',1);
     if(e.type==='merchant')glow(ctx,x,y-12,32,'#ffd38a49',.7);
     if(e.type==='portal'&&e.stairs)glow(ctx,x,y+4,21,'#70c8ee44',.72);
     if(e.type==='loot')glow(ctx,x,y,14,'#ffcc6f63',.8);
     if(e.type==='spren')sylGlow(ctx,x,y,t,1);
   }

   if(s.syl&&!s.sylForm)sylGlow(ctx,hx+15,hy-9,t,1);
   const vignette=ctx.createRadialGradient(W*.5,H*.48,Math.min(W,H)*.34,W*.5,H*.48,Math.max(W,H)*.79);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#040a177d');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
   // drifting grit, sparks and floating dust, lower-density on mobile.
   if(!reduced.matches)for(let i=0;i<18;i++){let x=(hash(i,91)*W+t*.008*(1+i%3))%W,y=(hash(i,12)*H+Math.sin(t/800+i)*6)%H;basic(ctx,x,y,i%4===0?1.2:.6,i%4===0?1.2:.6, i%3===0?'#ffdda55c':'#c3d2df34')}
   if(selected?.type==='wall'){let x=(selected.x-cam.x)*T,y=(selected.y-cam.y)*T;ctx.strokeStyle='#f1cd8c';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,23,23)}
   for(let l of z.labels){let x=(l.x-cam.x)*T,y=(l.y-cam.y)*T;if(x>10&&x<W-10&&y>12&&y<H-4){ctx.font='bold 8px Georgia,serif';let width=ctx.measureText(l.text).width+10;x=clamp(x,width*.5+2,W-width*.5-2);basic(ctx,x-width*.5,y-11,width,14,'#101b2be8');ctx.strokeStyle='#b5955f';ctx.lineWidth=.65;ctx.strokeRect(x-width*.5+.3,y-11+.3,width-.6,13.4);ctx.textAlign='center';ctx.fillStyle='#f1deb3';ctx.fillText(l.text,x,y-1)}}
   // a compact gold marker makes the active character easy to locate while preserving a clear tile.
   
 };
 // Image atlas: dynamically bound each alpha sprite to its own cell.
 const spriteCells={hero:[0,0,500,500],bandit:[505,0,985,500],wolf:[985,0,1536,500],skeleton:[0,512,428,1024],wraith:[428,512,858,1024],brute:[858,512,1536,1024]};
 function readSpriteCells(){
   const canvas=document.createElement('canvas');canvas.width=sheet.naturalWidth;canvas.height=sheet.naturalHeight;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(sheet,0,0);
   let all=c.getImageData(0,0,canvas.width,canvas.height),data=all.data,w=canvas.width,h=canvas.height;
   for(let [key,[a,b,c,d]] of Object.entries(spriteCells)){
     let l=Math.round(a*w/1536),r=Math.round(c*w/1536),top=Math.round(b*h/1024),bottom=Math.round(d*h/1024),minX=r,minY=bottom,maxX=l,maxY=top,count=0;
     for(let yy=top;yy<bottom;yy++)for(let xx=l;xx<r;xx++)if(data[(yy*w+xx)*4+3]>55){minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);count++}
     if(count>(r-l)*(bottom-top)*.96||maxX-minX<30||maxY-minY<30)continue;
     const x=Math.max(l,minX-2),y=Math.max(top,minY-2);cuts[key]={x,y,w:Math.min(r,maxX+3)-x,h:Math.min(bottom,maxY+3)-y};
   }spritesReady=!!cuts.hero;
 }
 sheet.onload=()=>{try{readSpriteCells();if(arenaReady&&gameMode!=='play')frontArt($('#frontArt').getContext('2d'),gameMode==='title'?0:introIndex+1,0)}catch(e){console.warn('HD sprite atlas fallback',e)}};
 art.onload=()=>{arenaReady=true;if(gameMode!=='play')try{frontArt($('#frontArt').getContext('2d'),gameMode==='title'?0:introIndex+1,0)}catch{}};
 sheet.src='assets/combat-sprites.webp?v=7';art.src='assets/combat-arenas.webp?v=7';tilesArt.onload=()=>{tilesReady=true;terrainZone=null};tilesArt.src='assets/terrain-atlas.webp?v=7';
 function arenaIndex(){if(battle?.guild||s.zone==='town'||s.zone==='haven')return [1,1];if(isDungeon(s.zone))return s.zone==='dungeon'||s.zone==='nest'||s.zone==='watchpost'?[1,0]:[0,1];return [0,0]}
 function renderArena(c,col,row,x,y,w,h){
   let sw=art.naturalWidth/2,sh=art.naturalHeight/2,aspect=w/h,sourceAspect=sw/sh;
   let sx=col*sw,sy=row*sh;
   if(aspect>sourceAspect){let hh=sw/aspect;sy+=(sh-hh)*.45;sh=hh}else{let ww=sh*aspect;sx+=(sw-ww)*.5;sw=ww}
   c.save();c.imageSmoothingEnabled=true;c.drawImage(art,sx,sy,sw,sh,x,y,w,h);c.restore();
 }
 function cutout(c,key,x,y,maxW,maxH,{flip=false,flash=false,tilt=0,squash=1,opacity=1,tint=''}={}){
   let cut=cuts[key];if(!cut)return false;let h=Math.min(maxH,maxW*cut.h/cut.w),w=h*cut.w/cut.h;
   c.save();c.translate(x,y);c.rotate(tilt);c.scale(flip?-1:1,squash);c.globalAlpha=opacity;c.imageSmoothingEnabled=true;if(flash)c.filter='brightness(1.7) saturate(.7)';else if(tint)c.filter=tint;c.drawImage(sheet,cut.x,cut.y,cut.w,cut.h,-w/2,-h,w,h);c.restore();return true;
 }
 function shadow(c,x,y,rx,ry){
   c.save();c.translate(x,y);c.scale(1,ry/rx);let g=c.createRadialGradient(0,0,2,0,0,rx);g.addColorStop(0,'#081016b5');g.addColorStop(.55,'#0c14217a');g.addColorStop(1,'#09121c00');c.fillStyle=g;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();
 }
 function panel(c,x,y,w,h,title,hp,max,mp=null,mpMax=null,enemy=false){
   const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#0d172bef');g.addColorStop(1,'#0b1a29d9');c.fillStyle=g;c.fillRect(x,y,w,h);c.strokeStyle='#c7a368';c.lineWidth=.8;c.strokeRect(x+.4,y+.4,w-.8,h-.8);basic(c,x+3,y+3,w-6,.65,'#e7ca9666');
   c.fillStyle='#f5e4c2';c.font='bold 10px Georgia,serif';c.textAlign='left';c.fillText(title.toUpperCase(),x+7,y+12);
   const bx=x+7,by=y+20,bw=w-14;
   c.font='7px system-ui';c.fillStyle='#d8e0e7';c.fillText('HP',bx,by-1);c.textAlign='right';c.fillText(hp+' / '+max,x+w-7,by-1);
   basic(c,bx,by+2,bw,7,'#07101b');let grad=c.createLinearGradient(0,by,0,by+8);grad.addColorStop(0,enemy?'#ff9681':'#a5f098');grad.addColorStop(.55,enemy?'#ca5145':'#72bc6e');grad.addColorStop(1,enemy?'#8b3136':'#386d43');c.fillStyle=grad;c.fillRect(bx+1,by+3,(bw-2)*clamp(hp/max,0,1),5);
   if(mp!==null){let yy=by+12;c.textAlign='left';c.fillStyle='#a6e8ff';c.fillText('STORMLIGHT',bx,yy+2);c.textAlign='right';c.fillText(mp+' / '+mpMax,x+w-7,yy+2);basic(c,bx,yy+4,bw,6,'#07101b');let grd=c.createLinearGradient(0,yy,0,yy+10);grd.addColorStop(0,'#c0f7ff');grd.addColorStop(.5,'#55d2f2');grd.addColorStop(1,'#217eaf');c.fillStyle=grd;c.fillRect(bx+1,yy+5,(bw-2)*clamp(mp/mpMax,0,1),4)}
 }
 function slashFX(c,x,y,d,t,magic,outcome){
   let intensity=Math.sin(t*Math.PI),hue=magic?'#67d9ff':outcome==='block'?'#ffd58a':'#fff1c9';glow(c,x,y,55,magic?'#55b6ff99':'#ffd38b85',intensity);
   c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha=clamp(intensity,0,1);c.strokeStyle=hue;c.lineWidth=2.5;c.beginPath();c.ellipse(0,0,33,52,-.68,-1.05,1.6);c.stroke();c.globalAlpha*=.57;c.lineWidth=7;c.stroke();c.restore();
   for(let i=0;i<19;i++){let a=hash(i,74)*Math.PI*2,rad=(17+hash(i,136)*46)*t;let px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;basic(c,px,py,1.1+hash(i,37)*2,1.2,hue)}
 }
 drawBattle=function(t){
   viewport(true);const b=battle;if(!b)return;if(!arenaReady){origBattle(t);return}
   ctx.setTransform(SCALE,0,0,SCALE,0,0);let [col,row]=arenaIndex();renderArena(ctx,col,row,0,0,W,H);
   if(!daylight()&&!isDungeon(s.zone)&&!b.guild)basic(ctx,0,0,W,H,'#0b1f465b');
   const dark=ctx.createLinearGradient(0,0,0,H);dark.addColorStop(0,'#04101e52');dark.addColorStop(.3,'#0918260b');dark.addColorStop(.68,'#0000');dark.addColorStop(1,'#04111b76');ctx.fillStyle=dark;ctx.fillRect(0,0,W,H);
   let a=b.anim,p=a?clamp((performance.now()-a.start)/a.ms,0,1):0,attack=a&&['attack','slash','flame'].includes(a.kind),heroSide=a?.side==='hero',impact=attack&&p>.43&&p<.83;
   let hx=110,ex=b.enemy.kind==='brute'?345:365,hy=247,ey=247,heroPose=b.guard?'guard':'idle',enemyPose=b.enemyGuard?'guard':'idle',heroFlash=false,enemyFlash=false,heroTilt=0,enemyTilt=0,heroSquash=1,enemySquash=1;
   if(a){if(heroSide)heroPose=a.kind;else enemyPose=a.kind;
     if(attack){let amount=Math.sin(p*Math.PI)*(b.enemy.kind==='brute'?86:112);if(heroSide){hx+=amount;heroTilt=-.14*Math.sin(p*Math.PI)}else{ex-=amount;enemyTilt=.14*Math.sin(p*Math.PI)}
       if(impact){let recoil=Math.sin((p-.43)/.40*Math.PI)*20;if(heroSide){ex+=recoil*(a.outcome==='dodge'?1.8:1);enemyFlash=a.outcome!=='dodge'&&a.outcome!=='block'&&Math.floor(p*32)%2===0;enemyTilt=.09*recoil/20;if(a.outcome==='block')enemySquash=.96}else if(a.target!=='scout'){hx-=recoil*(a.outcome==='dodge'?1.8:1);heroFlash=a.outcome!=='dodge'&&a.outcome!=='block'&&Math.floor(p*32)%2===0;heroTilt=-.09*recoil/20;if(a.outcome==='block')heroSquash=.96}}
     }
     if(a.kind==='run')hx-=Math.sin(p*Math.PI/2)*(a.outcome==='escape'?180:35);
   }
   if(!reduced.matches){for(let i=0;i<26;i++){let px=(hash(i,61)*W+t*.009*(i%3+1))%W,py=77+hash(i,82)*195+Math.sin(t/740+i)*5;basic(ctx,px,py,i%4===0?1.5:.65,i%4===0?1.5:.65,i%3===0?'#f9d7a66c':'#c7eaff42')}}
   if(!b.guild)for(let [i,id] of effectiveParty().entries()){let xx=21+i*22;shadow(ctx,xx,ey+5,15,3);if(!cutout(ctx,'hero',xx,ey+4,42,48,{opacity:.88,tint:i%2?'hue-rotate(25deg) saturate(.63)':'hue-rotate(-24deg) saturate(.68)'}))sprite(ctx,xx,ey+3,'party',1,.73,'idle',t/600)}

   if(b.protectiveCharges>0)glow(ctx,hx,hy-54,57,'#7cd9ff80',.9);
   shadow(ctx,hx,hy+1,47,9);shadow(ctx,ex,ey,b.enemy.kind==='brute'?90:47,b.enemy.kind==='brute'?15:9);
   const heroDef=b.done&&b.result==='loss',enemyDef=b.done&&b.result==='win';
   const shapeWeapon=ITEMS[s.equip.weapon]?.shape,heroAtlas=true;
   if(!heroAtlas||!cutout(ctx,'hero',hx,hy,167,167,{flash:heroFlash,tilt:heroDef?1.30:heroTilt,squash:heroSquash,opacity:heroDef?.8:1})){
     sprite(ctx,hx,hy,'hero',1,2.35,heroPose,a&&heroSide?p:t/600,heroFlash);
   }
   const enKey=b.guild?(b.enemy.className==='warden'?'hero':b.enemy.className==='ranger'?'bandit':null):b.enemy.kind,brute=b.enemy.kind==='brute';if(!enKey||!cutout(ctx,enKey,ex,ey,brute?246:150,brute?190:160,{flash:enemyFlash,flip:b.guild&&b.enemy.className==='warden',tilt:enemyDef?-.72:enemyTilt,squash:enemySquash,opacity:enemyDef?.36:1,tint:b.guild?'hue-rotate(145deg) saturate(.55)':''})){
     ctx.save();if(enemyDef)ctx.globalAlpha=.38;sprite(ctx,ex,ey,b.enemy.kind,-1,brute?2.7:2.35,enemyPose,a&&!heroSide?p:t/600,enemyFlash);ctx.restore();
   }
   if(b.escort){let sx=208,sy=255,scoutFlash=a?.target==='scout'&&impact&&Math.floor(p*32)%2===0;shadow(ctx,sx,sy+2,19,4);if(b.escortThreat)glow(ctx,sx,sy-30,31,'#eb7b4266',1);if(!cutout(ctx,'hero',sx,sy,62,73,{opacity:b.escortHP>0?.96:.4,flash:scoutFlash,tint:'saturate(.5) hue-rotate(38deg)'}))sprite(ctx,sx,sy,'party',1,.9,'idle',t/600,scoutFlash);basic(ctx,sx-25,sy-83,50,16,'#0b1b2be6');textPixel(ctx,'SCOUT',sx,sy-75,'#f4e4c2',7);basic(ctx,sx-21,sy-72,42,3,'#080e16');basic(ctx,sx-21,sy-72,42*b.escortHP/60,3,b.escortThreat?'#ffb278':'#80d6ab')}
   if(s.syl&&!s.sylForm)sylGlow(ctx,hx-45,hy-119,t,1.5);
   if(s.sylForm){glow(ctx,hx+44,hy-95,32,'#6ccfff8f',.8);for(let i=0;i<4;i++)basic(ctx,hx+38+hash(i,9)*20,hy-92+Math.sin(t/230+i)*9,1.7,1.7,'#d5fcff')}
   if(a){
     if(attack&&p>.20&&p<.80){let px=heroSide?hx+49:ex-49;slashFX(ctx,px,hy-80,heroSide?1:-1,(p-.2)/.6,a.kind==='flame'||s.sylForm&&heroSide,a.outcome)}
     if(a.kind==='guard'||a.kind==='heal'||impact&&a.outcome==='block'){
       let xx=impact?(heroSide?ex:hx):heroSide?hx:ex,yy=hy-78,heal=a.kind==='heal',col=heal?'#79eab0':'#e5c487';glow(ctx,xx,yy,45,heal?'#70efa18a':'#efd89995',.95);ctx.save();ctx.globalAlpha=.75;ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(xx,yy,31+Math.sin(p*Math.PI)*9,64,0,0,Math.PI*2);ctx.stroke();ctx.restore();for(let i=0;i<12;i++){let angle=t/400+i*Math.PI/6;basic(ctx,xx+Math.cos(angle)*36,yy+Math.sin(angle)*50,2,2,col)}
     }
   }
   let st=stats();panel(ctx,9,9,164,51,'Kaladin',s.hp,st.hp,s.mp,st.mp,false);panel(ctx,307,9,164,b.guild?51:39,b.enemy.name,b.hp,b.enemy.hp,b.guild?b.enemyMp:null,b.enemy.mp,true);
   if(b.enemy.level){ctx.font='bold 8px Georgia,serif';ctx.textAlign='right';ctx.fillStyle='#ffe4b3';ctx.fillText('LV '+b.enemy.level,464,b.guild?69:58)}
   b.floats=(b.floats||[]).filter(f=>t-f.start<1300);for(let f of b.floats){let pp=(t-f.start)/1300,px=f.side==='scout'?208:f.side==='hero'?hx:ex;ctx.save();ctx.globalAlpha=1-pp*.65;ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#101722';ctx.strokeText(f.text,px,112-pp*42);ctx.fillStyle=f.color;ctx.fillText(f.text,px,112-pp*42);ctx.restore()}
   const text=b.done?(b.result==='win'?'VICTORY':b.result==='escape'?'ESCAPED':b.scoutDown?'RESCUE FAILED':'PASSED OUT'):b.busy?'ACTION':who()==='hero'?'YOUR TURN':'ENEMY TURN';
   const y=278;shape(ctx,[[156,y],[324,y],[333,y+10],[324,y+20],[156,y+20],[147,y+10]],'#0d1c2ce8');line(ctx,[[156,y],[324,y],[333,y+10],[324,y+20],[156,y+20],[147,y+10],[156,y]],'#c2a46d',.9);ctx.fillStyle=b.done?'#ffe2a2':'#e1f4ff';ctx.font='bold 12px Georgia,serif';ctx.textAlign='center';ctx.fillText(text,240,y+14);
 };
 // Title art uses the same original landscape atlas, giving the first screen a coherent look.
 frontArt=function(c,scene=0,t=0){
   if(!arenaReady){origFront(c,scene,t);return}let w=c.canvas.width,h=c.canvas.height;renderArena(c,0,0,0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b172222');g.addColorStop(1,'#0713238f');c.fillStyle=g;c.fillRect(0,0,w,h);if(scene!==1){shadow(c,w*.39,h*.91,55,7);if(!cutout(c,'hero',w*.39,h*.91,w*.42,h*.7))sprite(c,w*.38,h*.90,'hero',1,2.1);if(scene===0||s.syl)sylGlow(c,w*.29,h*.35,0,1.7)}
 };
 drawPortrait=function(){const p=$('#portrait'),c=p.getContext('2d');if(p.width!==120){p.width=120;p.height=120}c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,60,60);const g=c.createRadialGradient(30,25,2,30,30,40);g.addColorStop(0,'#667e91');g.addColorStop(1,'#172a40');c.fillStyle=g;c.fillRect(0,0,60,60);c.save();c.translate(30,48);c.scale(2.4,2.4);detailedPerson(c,0,0,'hero',[0,1],0);c.restore()};
 drawPaperdoll=function(){const el=$('#paperdoll'),c=el.getContext('2d');if(el.width!==288){el.width=288;el.height=440}c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,144,220);let g=c.createRadialGradient(72,106,8,72,114,105);g.addColorStop(0,'#63829f66');g.addColorStop(1,'#14243400');c.fillStyle=g;c.fillRect(0,0,144,220);shadow(c,72,193,51,8);c.save();c.translate(68,119);c.scale(6.2,6.2);detailedPerson(c,0,0,'hero',[0,1],0);c.restore();c.font='bold 11px Georgia';c.textAlign='center';c.fillStyle='#e2c992';c.fillText('KALADIN',72,213)};
 window.BridgeArt={invalidateTerrain(){terrain=null;terrainZone=null},duelBackdrop(c){if(!arenaReady)return false;let [col,row]=arenaIndex();renderArena(c,col,row,0,0,480,312);return true},fighter(c,key,x,y,maxW,maxH,options){return cutout(c,key,x,y,maxW,maxH,options)},floor(c,underground){if(!tilesReady)return false;let iw=tilesArt.naturalWidth/3,ih=tilesArt.naturalHeight/3,row=underground?1:0;for(let y=45;y<312;y+=52)for(let x=0;x<480;x+=52){c.save();c.translate(x+26,y+26);c.rotate(Math.floor(hash(x,y,8)*4)*Math.PI/2);c.drawImage(tilesArt,2,row*ih+2,iw-4,ih-4,-26,-26,52,52);c.restore()}return true},enemy(c,key,x,y,size,options){return cutout(c,key,x,y,size,size,options)}};
 drawPortrait();
 const oldRenderAll=renderAll; renderAll=function(){oldRenderAll();if(gameMode==='play'){viewport(!!battle);if(!battle)document.body.classList.remove('in-battle');else document.body.classList.add('in-battle')}};
 window.addEventListener('resize',()=>{if(gameMode==='play')viewport(!!battle)});
})();
