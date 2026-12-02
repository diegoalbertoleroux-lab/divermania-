import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {OperationError} from './errors.js';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const token=/^[a-zA-Z0-9_-]{48,150}$/;
const cookieName='__Host-divermania-visitor';
export function createPublicSecurity({secret,fetcher=fetch,now=Date.now}={}){
 const counters=new Map();
 function guard(key,limit,ms=60000){const t=now(),old=counters.get(key),r=old&&old.until>t?old:{count:0,until:t+ms};if(r.count>=limit)throw new OperationError('resource-exhausted','Hay demasiadas solicitudes. Espera un momento y vuelve a intentarlo.');r.count++;counters.set(key,r);if(counters.size>8000){for(const [k,v]of counters)if(v.until<=t)counters.delete(k);while(counters.size>8000)counters.delete(counters.keys().next().value);}}
 const ip=request=>request.headers.get('CF-Connecting-IP')||'unknown';
 function readGuard(request,type,p={}){guard('read:'+ip(request),1200);if(['order.track','pass.track'].includes(type)){if(!token.test(p.token||''))throw new OperationError('invalid-argument','Enlace inválido.');guard('ticket:'+type+':'+p.token,60);} }
 function key(env){const source=secret||env.PUBLIC_SESSION_SECRET||env.FIREBASE_SERVICE_ACCOUNT;if(!source)throw new OperationError('unavailable','Falta configurar la protección de pedidos públicos.');return createHash('sha256').update('divermania-public-session-v1:'+source).digest();}
 function signature(body,env){return createHmac('sha256',key(env)).update(body).digest('base64url');}
 function visitor(request,env){try{const raw=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1),[body,sig]=String(raw||'').split('.');if(!body||body.length>512||!sig||sig.length!==43)return null;const expected=signature(body,env);if(!timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return null;const data=JSON.parse(Buffer.from(body,'base64url'));if(!uuid.test(data.id)||!Number.isInteger(data.exp)||data.exp<=now()/1000||data.exp>now()/1000+86500)return null;return data;}catch{return null;}}
 function bootstrap(request,env){guard('bootstrap:'+ip(request),90);const enabled=!!env.TURNSTILE_SITE_KEY;if(enabled!==!!env.TURNSTILE_SECRET_KEY)throw new OperationError('unavailable','La verificación de pedidos necesita revisión del propietario.');let data=visitor(request,env),setCookie;if(!data){data={id:crypto.randomUUID(),exp:Math.floor(now()/1000)+86400};const body=Buffer.from(JSON.stringify(data)).toString('base64url');setCookie=cookieName+'='+body+'.'+signature(body,env)+'; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Strict';}return {body:{turnstileSiteKey:env.TURNSTILE_SITE_KEY||null},setCookie};}
 async function verify(request,env,command,verification){guard('orders-ip:'+ip(request),30);const v=visitor(request,env);if(!v)throw new OperationError('unauthenticated','Actualiza el menú para preparar un envío seguro y vuelve a intentar el mismo pedido.');if(!uuid.test(command.key||''))throw new OperationError('invalid-argument','Identificador del pedido inválido. Actualiza el menú.');guard('orders-visitor:'+v.id,6);
  if(!!env.TURNSTILE_SITE_KEY!==!!env.TURNSTILE_SECRET_KEY)throw new OperationError('unavailable','El propietario debe revisar la verificación de pedidos.');
  if(env.TURNSTILE_SECRET_KEY){if(typeof verification?.turnstileToken!=='string'||!verification.turnstileToken||verification.turnstileToken.length>2048)throw new OperationError('failed-precondition','Completa la verificación antes de enviar el pedido.');let result;try{const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:verification.turnstileToken,remoteip:ip(request),idempotency_key:command.key}),signal:AbortSignal.timeout(8000)});result=await r.json();}catch{throw new OperationError('unavailable','No pudimos comprobar la verificación. Conserva el carrito y reintenta el mismo envío.');}if(!result.success||result.hostname!==new URL(request.url).hostname||result.action!=='order')throw new OperationError('failed-precondition','La verificación venció o no es válida. Complétala de nuevo.');}
  return v.id;
 }
 return {guard,ip,readGuard,bootstrap,verify};
}
