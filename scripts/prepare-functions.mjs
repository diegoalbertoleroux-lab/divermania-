import {copyFile,mkdir} from 'node:fs/promises';
await mkdir('functions/shared',{recursive:true});await mkdir('functions/server',{recursive:true});
for(const file of ['domain.js','settings.js','codec.js','catalog.js','presentation.js','finance.js','workspace.js','barcodes.js','payments.js','management.js','fonts.js','lots.js','theme.js','composition.js','menu-options.js','menu-availability.js','fulfillment.js','privacy.js'])await copyFile('shared/'+file,'functions/shared/'+file);
for(const file of ['control.js','errors.js','workspace.js','barcodes.js','delivery.js','cash-ledger.js','management.js','push.js','chat.js','composition.js','family-passes.js','reservations.js','delivery-reset.js','security-policy.js','rate-policy.js','public-security.js'])await copyFile('server/'+file,'functions/server/'+file);
console.log('Adaptador local de Firebase preparado. El despliegue gratuito utiliza Workers.');
