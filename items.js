'use strict';
// V10.4 Original HD item artwork; a shared atlas is used for gear, inventory, shops and loot.
(() => {
 const rows=[
  ['sword','steel','ember','spear','warspear','sylspear'],
  ['flail','dagger','staff','rapier','axe','bow'],
  ['greatsword','shardblade','tunic','mail','boots','swift'],
  ['charm','ring','potion','mana','cap','helm'],
  ['crown','relic','shard','currency','pouch','crystal']
 ];
 const cells=Object.fromEntries(rows.flatMap((row,y)=>row.map((id,x)=>[id,{x,y}])));
 Object.assign(cells,{stormglass:{x:4,y:0},wardbreaker:{x:0,y:2},ashfang:{x:1,y:1},iron_scrap:{x:0,y:0},fang:{x:3,y:0},shell:{x:2,y:4},wing:{x:5,y:1},storm_dust:{x:4,y:4},gem:{x:5,y:4}});
 const materialTint={iron_scrap:'saturate(.25) brightness(.72)',fang:'sepia(.6) brightness(1.25)',shell:'hue-rotate(35deg)',wing:'sepia(.7) saturate(1.1)',storm_dust:'hue-rotate(210deg)',gem:'hue-rotate(40deg)'};
 const silhouettes={weapon:'sword',head:'helm',chest:'mail',accessory:'ring',feet:'boots'};
 const atlas=new Image();
 const originalDraw=drawItemIcons;
 let ready=false;
 const iconHTML=(id,slot)=>{
  const item=ITEMS[id],valid=!!item,grade=item?.grade||'common';
  return '<canvas role="img" class="item-pixel item-art item-art--'+(valid?grade:'empty')+'" width="32" height="32" data-item-icon="'+(valid?id:'empty')+'"'+(!valid&&slot?' data-empty-slot="'+slot+'"':'')+' aria-label="'+(valid?item.name:'Empty '+(slot||'equipment')+' slot')+'"></canvas>';
 };
 itemIcon=iconHTML;
 function materialArt(el,id){
  if(!materialTint[id])return false;
  if(el.width!==128)el.width=128;if(el.height!==128)el.height=128;
  const c=el.getContext('2d');c.clearRect(0,0,128,128);c.save();c.lineJoin='round';c.shadowColor='#061015';c.shadowBlur=5;c.shadowOffsetY=3;
  const poly=(pts,color,stroke='#22313a')=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()};
  const grad=(a,b)=>{let g=c.createLinearGradient(24,25,95,108);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  if(id==='iron_scrap'){
   poly([[18,63],[37,27],[75,18],[106,43],[93,92],[59,110],[26,96]],grad('#adb7bd','#4a535b'));
   poly([[37,27],[60,55],[106,43],[75,18]],'#c2cdd1');poly([[18,63],[60,55],[59,110],[26,96]],'#5f7078');poly([[60,55],[106,43],[93,92],[59,110]],'#363f49');
   poly([[48,38],[66,32],[70,45],[59,51]],'#e0d1a6');
  }else if(id==='fang'){
   c.beginPath();c.moveTo(32,26);c.quadraticCurveTo(58,10,79,33);c.bezierCurveTo(103,58,68,88,37,113);c.bezierCurveTo(49,74,40,51,32,26);c.fillStyle=grad('#fff4ca','#ae8862');c.fill();c.lineWidth=2;c.strokeStyle='#775f48';c.stroke();c.beginPath();c.moveTo(51,28);c.quadraticCurveTo(80,44,53,83);c.strokeStyle='#fff8df';c.lineWidth=4;c.stroke();
  }else if(id==='shell'){
   poly([[22,83],[29,39],[62,19],[100,42],[108,76],[78,107],[39,108]],grad('#879d80','#384649'));poly([[29,39],[62,19],[74,55],[44,70]],'#b5b68b');poly([[74,55],[100,42],[108,76],[78,107]],'#617067');poly([[22,83],[44,70],[74,55],[78,107],[39,108]],'#495b5b');
   c.strokeStyle='#8ce8d1';c.lineWidth=3;c.beginPath();c.moveTo(35,68);c.lineTo(66,48);c.lineTo(92,67);c.stroke();
  }else if(id==='wing'){
   poly([[19,103],[31,25],[59,38],[91,12],[112,48],[93,75],[65,65],[54,99],[36,83]],grad('#dca467','#70455a'),'#513842');c.strokeStyle='#523941';c.lineWidth=4;for(let [x,y] of [[31,25],[91,12],[112,48],[93,75],[54,99]]){c.beginPath();c.moveTo(19,103);c.lineTo(x,y);c.stroke()}
  }else if(id==='storm_dust'){
   poly([[36,37],[92,37],[101,93],[77,110],[38,108],[22,90]],grad('#6c627f','#2e2a45'));poly([[39,39],[48,21],[82,21],[91,39]],'#b19bb8');for(let j=0;j<17;j++){let x=44+(j*37)%51,y=39+(j*19)%51;c.fillStyle=j%2?'#e0bfff':'#73e5ff';c.beginPath();c.arc(x,y,2+j%3,0,Math.PI*2);c.fill()}
  }else{
   poly([[63,10],[98,34],[108,79],[77,113],[35,100],[18,57],[34,28]],grad('#9fffee','#164e69'));poly([[63,10],[72,48],[34,28]],'#d6ffff');poly([[72,48],[98,34],[108,79],[77,113]],'#258aa0');poly([[34,28],[72,48],[77,113],[35,100],[18,57]],'#57c6d6');poly([[63,10],[98,34],[72,48]],'#aaf8ff');
  }
  c.restore();return true
 }
 function paint(el){
  const id=el.dataset.itemIcon;if(materialArt(el,id))return true;const empty=!ITEMS[id],cell=cells[empty?silhouettes[el.dataset.emptySlot]:id];
  if(!cell)return false;
  const w=atlas.naturalWidth/6,h=atlas.naturalHeight/5;
  if(!w||!h)return false;
  // 128px backing store keeps item details crisp on high-DPI phones/tablets.
  if(el.width!==128)el.width=128;if(el.height!==128)el.height=128;
  const c=el.getContext('2d');c.clearRect(0,0,128,128);c.save();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(materialTint[id])c.filter=materialTint[id];else if(id==='stormglass')c.filter='hue-rotate(145deg) saturate(1.25) brightness(1.15)';else if(id==='wardbreaker')c.filter='sepia(.5) saturate(1.4)';else if(id==='ashfang')c.filter='hue-rotate(315deg) saturate(1.45)';if(empty)c.globalAlpha=.22;
  // The 6x5 atlas uses square cells; do not stretch weapons or armour.
  const scale=Math.min(120/w,120/h),dw=w*scale,dh=h*scale;
  c.drawImage(atlas,cell.x*w,cell.y*h,w,h,(128-dw)/2,(128-dh)/2,dw,dh);
  c.restore();return true;
 }
 drawItemIcons=function(){
  const all=$$('[data-item-icon]');
  // Keep the former procedural icons if the atlas is unavailable or a future item has no matching art.
  if(!ready){originalDraw();return}
  const unmapped=all.filter(el=>!cells[ITEMS[el.dataset.itemIcon]?el.dataset.itemIcon:silhouettes[el.dataset.emptySlot]]);
  if(unmapped.length){for(const el of all){if(el.width!==32)el.width=32;if(el.height!==32)el.height=32}originalDraw()}
  for(const el of all)paint(el);
 };
 atlas.onload=()=>{ready=!!atlas.naturalWidth;drawItemIcons()};
 atlas.onerror=()=>{ready=false;drawItemIcons()};
 atlas.src='assets/item-atlas.webp?v=106';
 // Synchronous image completion is possible from the browser cache.
 if(atlas.complete&&atlas.naturalWidth){ready=true;drawItemIcons()}
 window.BridgeItemArt={get ready(){return ready},has:id=>!!cells[id],columns:6,rows:5};
})();
