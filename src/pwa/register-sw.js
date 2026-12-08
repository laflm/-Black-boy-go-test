// src/pwa/register-sw.js — registers the service worker and offers to reload when a new version is ready.
// It never clears localStorage, so saves are kept.
import { IDENTITY } from '../config/identity.js';

if('serviceWorker' in navigator){
 let acceptedUpdate=false,reloadingForUpdate=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(acceptedUpdate&&!reloadingForUpdate){reloadingForUpdate=true;window.location.reload()}});
 async function checkForGameUpdate(registration){
  try{await registration.update()}catch(_){}
  const waitingWorker=registration.waiting;
  if(waitingWorker&&!acceptedUpdate&&window.confirm('A new version of '+IDENTITY.title+' is ready. Reload now? Your saved game will be kept.')){acceptedUpdate=true;waitingWorker.postMessage({type:'SKIP_WAITING'})}
 }
 window.addEventListener('load',async()=>{
  try{
   const registration=await navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'});
   await checkForGameUpdate(registration);
   registration.addEventListener('updatefound',()=>{const worker=registration.installing;if(!worker)return;
    worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)checkForGameUpdate(registration)})});
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkForGameUpdate(registration)});
  }catch(error){console.warn(IDENTITY.title+' update check failed:',error)}
 });
}
