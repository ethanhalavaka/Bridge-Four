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
 const silhouettes={weapon:'sword',head:'helm',chest:'mail',accessory:'ring',feet:'boots'};
 const atlas=new Image();
 const originalDraw=drawItemIcons;
 let ready=false;
 const iconHTML=(id,slot)=>{
  const item=ITEMS[id],valid=!!item,grade=item?.grade||'common';
  return '<canvas role="img" class="item-pixel item-art item-art--'+(valid?grade:'empty')+'" width="32" height="32" data-item-icon="'+(valid?id:'empty')+'"'+(!valid&&slot?' data-empty-slot="'+slot+'"':'')+' aria-label="'+(valid?item.name:'Empty '+(slot||'equipment')+' slot')+'"></canvas>';
 };
 itemIcon=iconHTML;
 function paint(el){
  const id=el.dataset.itemIcon,empty=!ITEMS[id],cell=cells[empty?silhouettes[el.dataset.emptySlot]:id];
  if(!cell)return false;
  const w=atlas.naturalWidth/6,h=atlas.naturalHeight/5;
  if(!w||!h)return false;
  // 128px backing store keeps item details crisp on high-DPI phones/tablets.
  if(el.width!==128)el.width=128;if(el.height!==128)el.height=128;
  const c=el.getContext('2d');c.clearRect(0,0,128,128);c.save();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(empty)c.globalAlpha=.22;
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
 atlas.src='assets/item-atlas.webp?v=105';
 // Synchronous image completion is possible from the browser cache.
 if(atlas.complete&&atlas.naturalWidth){ready=true;drawItemIcons()}
 window.BridgeItemArt={get ready(){return ready},has:id=>!!cells[id],columns:6,rows:5};
})();
