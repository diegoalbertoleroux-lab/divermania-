import {optionValues} from './menu-options.js';
// Unknown recipe weights cannot establish availability. Staff can always hide a product/variant.
export function menuAvailability(catalog,inventory){
 const checkRecipe=rows=>!rows?.length||rows.some(r=>r.qty===null||r.qty===undefined)?true:rows.every(r=>inventory[r.id]&&Number(inventory[r.id].stock)>=Number(r.qty));
 const projected=catalog.map(p=>{const values=optionValues(p),blocked=new Set(p.unavailableOptions||[]);let available=p.enabled!==false;
  if(p.inventoryMode==='unit')available=available&&Number(inventory[p.stockItemId]?.stock||0)>=1;
  else if(values.length){for(const v of values)if(!checkRecipe(p.recipeDraftsByOption?.[v]?.length?p.recipeDraftsByOption[v]:p.recipesByOption?.[v]||[]))blocked.add(v);available=available&&values.some(v=>!blocked.has(v));}
  else if(!p.comboSlots?.length)available=available&&checkRecipe(p.recipeDraft?.length?p.recipeDraft:p.receta||[]);
  return {...p,enabled:available,unavailableOptions:[...blocked]};
 });
 return projected.map(p=>p.comboSlots?.length?{...p,enabled:p.enabled!==false&&p.comboSlots.every(slot=>slot.choices.some(id=>projected.find(c=>c.id===id)?.enabled!==false&&projected.some(c=>c.id===id)))}:p);
}
