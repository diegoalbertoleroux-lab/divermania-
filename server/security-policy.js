import {allowed} from '../shared/workspace.js';
import {OperationError} from './errors.js';
export function assertGrant(access,next,previous){
 if(access.role==='admin')return;
 const has=cap=>allowed(access,cap);
 if(next.caps.some(cap=>!has(cap))||(previous?.caps||[]).some(cap=>!has(cap))||next.profile==='admin'||previous?.profile==='admin')throw new OperationError('permission-denied','Solo puedes administrar cuentas y conceder permisos dentro de tus propios permisos. El propietario administra los accesos superiores.');
}
export function requireRecentOwner(request,now=Date.now()){
 if(request.access?.role!=='admin')throw new OperationError('permission-denied','Esta acción requiere la cuenta propietaria.');
 const time=Number(request.auth?.token?.auth_time)*1000;
 if(!Number.isFinite(time)||time>now+60000||now-time>10*60000)throw new OperationError('failed-precondition','Confirma nuevamente tu contraseña para realizar esta acción de seguridad.');
}
