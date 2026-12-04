// Customer-facing menu details; recipe quantities remain private.
export const optionValues=p=>(p.options||[]).flatMap(o=>o.values||[o.value||o.label||o]);
export const optionEnabled=(p,o)=>!(p.unavailableOptions||[]).includes(o);
export const optionPrice=(p,o)=>Number.isSafeInteger(p.optionPrices?.[o])?p.optionPrices[o]:p.price;
export const hasAvailableOption=p=>p.enabled!==false&&(!optionValues(p).length||optionValues(p).some(o=>optionEnabled(p,o)));
export function menuOptionFields(p,old,values){
 if(values.length>12||values.some(v=>typeof v!=='string'||!v.trim()||v.length>80)||new Set(values).size!==values.length)throw new Error('Usa hasta doce variantes distintas, de 1 a 80 caracteres.');
 const unavailableOptions=p.unavailableOptions??old.unavailableOptions??[];if(!Array.isArray(unavailableOptions)||unavailableOptions.some(v=>!values.includes(v)))throw new Error('Revisa las variantes no disponibles.');
 const source=p.optionPrices??old.optionPrices??{},optionPrices={};if(!source||typeof source!=='object'||Array.isArray(source))throw new Error('Precios de variantes inválidos.');for(const v of values){if(source[v]===null||source[v]===undefined||source[v]==='')continue;const n=Number(source[v]);if(!Number.isSafeInteger(n)||n<0||n>1000000)throw new Error('Revisa el precio de cada variante.');optionPrices[v]=n;}
 const details=String(p.ingredientDetails??old.ingredientDetails??'').trim();if(details.length>2000)throw new Error('El detalle de ingredientes admite hasta 2000 caracteres.');
 return {ingredientDetails:details,optionPrices,unavailableOptions:[...new Set(unavailableOptions)]};
}

export function startingPrice(p){const values=optionValues(p).filter(o=>optionEnabled(p,o));return values.length?Math.min(...values.map(o=>optionPrice(p,o))):p.price;}
