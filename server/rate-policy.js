import {createHash} from 'node:crypto';
import {OperationError} from './errors.js';
const commands=new Set(['order.payment','ticket.create','ticket.group.create','session.extend','inventory.purchase','inventory.receive','inventory.return','finance.payment','finance.transaction','finance.refund','reservation.payment','reservation.refund']);
export const paymentFingerprint=p=>createHash('sha256').update(JSON.stringify(p,(key,value)=>key==='ratePolicyVersion'?undefined:value)).digest('hex');
export async function authorizePaymentRates(db,request){
 const {type,payload:original={},key}=request.data||{};if(!commands.has(type)||!request.auth)return;const p=structuredClone(original);for(const row of Array.isArray(p.payments)?p.payments:[p])if(row&&typeof row==='object')delete row.ratePolicyVersion;request.data={...request.data,payload:p};
 const rows=Array.isArray(p.payments)?p.payments:[p];if(!rows.some(r=>r.currency&&r.currency!=='USD'))return;
 // A previously confirmed operation must remain recoverable after a policy change.
 if(/^[a-zA-Z0-9_-]{8,150}$/.test(key||'')){const saved=await db.doc('operaciones/'+key).get();if(saved.exists&&saved.data().actor===request.auth.uid&&saved.data().type===type)return;}
 const snap=await db.doc('configuracion/tasas').get(),policy=snap.data();
 const next=structuredClone(p),parts=Array.isArray(next.payments)?next.payments:[next];
 for(const row of parts){if(!row.currency||row.currency==='USD')continue;const rate=Number(policy?.rates?.[row.currency]);if(!Number.isFinite(rate)||rate<=0)throw new OperationError('failed-precondition','El propietario debe configurar la tasa de '+row.currency+' en Finanzas → Tasas de cobro antes de registrar este pago.');if(!Number.isFinite(Number(row.rate))||Math.abs(Number(row.rate)-rate)>Math.max(1e-8,rate*1e-10))throw new OperationError('failed-precondition','La tasa de '+row.currency+' cambió o no coincide con la autorizada. Actualiza las tasas y revisa el monto recibido.');row.rate=rate;row.ratePolicyVersion=policy.version;}
 request.data={...request.data,payload:next};
}
export function checkedRates(input){const rates={};for(const currency of ['VES','EUR','USDT']){const raw=input?.[currency];if(raw===''||raw===null||raw===undefined)continue;const value=Number(raw);if(!Number.isFinite(value)||value<=0||value>1e8)throw new OperationError('invalid-argument','Revisa la tasa de '+currency+'.');rates[currency]=value;}return rates;}
