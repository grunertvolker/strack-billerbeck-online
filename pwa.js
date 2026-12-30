(()=>{
const CACHE="sb-workstatt-c92b312b631a-pwa1", files=["./sb088-c92b312b-kern.json.gz", "./sb088-c92b312b-band-I.json.gz", "./sb088-c92b312b-band-II.json.gz", "./sb088-c92b312b-band-III.json.gz", "./sb088-c92b312b-band-IV-1.json.gz", "./sb088-c92b312b-band-IV-2.json.gz", "./sb088-c92b312b-querverweise-I.json.gz", "./sb088-c92b312b-querverweise-II.json.gz", "./sb088-c92b312b-querverweise-III.json.gz", "./sb088-c92b312b-suchindex.json.gz"], total=33554733;
const offline=document.getElementById('pwa-save'), install=document.getElementById('pwa-install'), status=document.getElementById('pwa-status');
let promptEvent=null, busy=false;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;install.hidden=false;});
window.addEventListener('appinstalled',()=>{promptEvent=null;install.hidden=true;status.textContent='App installiert.';});
install.addEventListener('click',async()=>{if(!promptEvent)return;const choice=promptEvent;promptEvent=null;install.hidden=true;await choice.prompt();await choice.userChoice;});
const abs=p=>new URL(p,location.href).href;
async function check(){const c=await caches.open(CACHE);return (await Promise.all(files.map(p=>c.match(abs(p))))).every(Boolean);}
const mib=Math.ceil(total/1024/1024);
async function update(){if(await check()){offline.textContent='Offline verfügbar';offline.disabled=true;status.textContent='Der Kommentarbestand und die Volltextsuche sind auf diesem Gerät gespeichert.';}else{offline.textContent='Offline speichern ('+mib+' MB)';offline.disabled=false;}}
if('serviceWorker' in navigator&&'caches' in window&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{offline.hidden=false;await update();}).catch(error=>{status.textContent='Offline-Speicherung ist in diesem Browser nicht verfügbar.';console.warn(error);});
 offline.addEventListener('click',async()=>{if(busy)return;busy=true;offline.disabled=true;
  try{const c=await caches.open(CACHE);let done=0;for(const p of files){status.textContent='Offline-Speicherung: '+done+' von '+files.length+' Bestandteilen';const url=abs(p);if(!await c.match(url)){const r=await fetch(url);if(!r.ok)throw Error('Datei '+p+' nicht verfügbar');await c.put(url,r);}done++;}await update();}
  catch(error){status.textContent='Offline-Speicherung nicht abgeschlossen. '+error.message+' – erneut versuchen.';offline.disabled=false;console.error(error);}finally{busy=false;}
 });
}
})();