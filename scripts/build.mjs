import {createHash} from 'node:crypto';
import {copyFile,cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
const preview=process.argv.includes('--preview');
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
const files=['plan-hibrido.html','PLAN-HIBRIDO.md','CAMBIOS-MENU.md','guia.html','GUIA-INDUCCION.md','inventario.html','ticketeras.html','imagenes.html','pase.html','workspace.css','queue.css','staff-colors.css','areas.css','display.css','operations.css','index.html','admin.html','cliente.html','televisores.html','seguimiento.html','gestion.html','assets-base.css','identidad.css','menu-divermania.css','gestion-identidad.css','qr.js','sw.js','manifest.json','manifest-admin.json','icon.svg','logodivermania.png','perrosencillo.jpeg','perroespecial.jpeg','_headers'];
for(const file of files){let data=await readFile(file);if(preview&&file.endsWith('.html'))data=Buffer.from(data.toString().replace('<script type="module">','<script>globalThis.DIVERMANIA_PREVIEW=true;</script><script type="module">').replace('<script type="module" src=','<script>globalThis.DIVERMANIA_PREVIEW=true;</script><script type="module" src=').replace('<script src="/app/boot.js"','<script>globalThis.DIVERMANIA_PREVIEW=true;</script><script src="/app/boot.js"'));await writeFile('dist/'+file,data);}
// Only source-controlled inline entry scripts may execute. User-supplied scripts
// cannot acquire these hashes. Styles remain inline-compatible for the theme UI.
const scriptHashes=new Set();
for(const file of files.filter(f=>f.endsWith('.html'))){const html=await readFile('dist/'+file,'utf8');if(/\son\w+\s*=/.test(html))throw new Error('Move HTML event handlers to an external script: '+file);for(const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(match[1].trim())scriptHashes.add("'sha256-"+createHash('sha256').update(match[1]).digest('base64')+"'");}
await writeFile('dist/_headers',(await readFile('_headers','utf8')).replace("script-src 'self'","script-src 'self' "+[...scriptHashes].join(' ')));
for(const dir of ['app','shared','legacy','data','assets'])await cp(dir,'dist/'+dir,{recursive:true});
await build({entryPoints:['scripts/vendor/firebase-app.js','scripts/vendor/firebase-auth.js','scripts/vendor/firebase-firestore.js'],outdir:'dist/vendor',bundle:true,splitting:true,format:'esm',platform:'browser',target:'es2022',minify:true,chunkNames:'shared-[hash]'});
await build({entryPoints:['app/barcode-camera.js'],outfile:'dist/app/barcode-camera.js',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true});
const clientBuild=await build({metafile:true,entryPoints:['app/ui.js','app/store.js','app/demo-store.js'],outdir:'dist/app',bundle:true,splitting:true,format:'esm',platform:'browser',target:'es2022',minify:true,external:['/vendor/*','./barcode-camera.js'],chunkNames:'bundled-[hash]'});
const appFiles=['boot.js','document-controls.js',...Object.keys(clientBuild.metafile.outputs).filter(f=>f.endsWith('.js')).map(f=>f.replace('dist/app/',''))],vendorFiles=await readdir('dist/vendor');
await writeFile('dist/precache.json',JSON.stringify([...files.filter(f=>!f.startsWith('_')&&f!=='sw.js'),...appFiles.filter(f=>f.endsWith('.js')).map(f=>'/app/'+f),...vendorFiles.map(f=>'/vendor/'+f),'/data/menu.json','/data/recipe-templates.json'].map(f=>f.startsWith('/')?f:'/'+f)));
const cachePaths=JSON.parse(await readFile('dist/precache.json','utf8')),fingerprint=createHash('sha256').update(JSON.stringify(cachePaths)).update(await readFile('dist/_headers'));for(const path of [...cachePaths].sort())fingerprint.update(await readFile('dist'+path));const cacheVersion='divermania-'+fingerprint.digest('hex').slice(0,16);await writeFile('dist/sw.js',(await readFile('sw.js','utf8')).replace("divermania-v5-personal",cacheVersion));
if(!preview){
 await build({entryPoints:['server/worker.js'],outfile:'dist/_worker.js',bundle:true,format:'esm',platform:'neutral',target:'es2022',external:['node:*'],minify:true});
 await writeFile('dist/_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}));
}
try{await mkdir('dist/.openai',{recursive:true});await copyFile('.openai/hosting.json','dist/.openai/hosting.json');}catch{}
console.log(preview?'Vista previa preparada, sin acceso a los datos reales.':'Aplicación y Worker preparados en dist/. Firebase Spark, sin Functions ni Storage.');
