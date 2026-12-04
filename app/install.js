let promptEvent=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;});
window.addEventListener('appinstalled',()=>{promptEvent=null;document.querySelectorAll('[data-action=install-app]').forEach(b=>b.hidden=true);});
export async function installApp(toast){if(standalone()){toast('Ya estás utilizando la aplicación instalada.');return;}if(promptEvent){const e=promptEvent;promptEvent=null;await e.prompt();await e.userChoice;return;}const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);toast(ios?'En Safari pulsa Compartir y luego Añadir a pantalla de inicio.':'Abre el menú de Chrome o Edge y selecciona Instalar aplicación o Añadir a pantalla de inicio.');}
