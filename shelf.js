// Structured drawings only. No microphone, accounts, cookies or uploads.
let db, useStorage=false;
const key="oekaki-museum-1:";
function query(action,entry,id){
 return new Promise((resolve,reject)=>{
  if(useStorage){
   try{
    if(action==="put")localStorage.setItem(key+entry.id,JSON.stringify(entry));
    if(action==="delete")localStorage.removeItem(key+id);
    resolve(action==="list"?Object.keys(localStorage).filter(k=>k.startsWith(key)).map(k=>JSON.parse(localStorage.getItem(k))):null);
   }catch(e){reject(e)}
   return;
  }
  const tx=db.transaction("pictures",action==="list"?"readonly":"readwrite");
  const store=tx.objectStore("pictures");
  const request=action==="put"?store.put(entry):action==="delete"?store.delete(id):store.getAll();
  tx.oncomplete=()=>resolve(request.result);
  tx.onabort=tx.onerror=()=>reject(tx.error);
 })
}
export async function openShelf(){
 try{
  db=await new Promise((resolve,reject)=>{
   const op=indexedDB.open("oekaki-museum-browser-v1",1);
   op.onupgradeneeded=()=>op.result.createObjectStore("pictures",{keyPath:"id"});
   op.onsuccess=()=>resolve(op.result);
   op.onerror=op.onblocked=()=>reject(op.error);
  });
 }catch{useStorage=true}
 return (await query("list")).filter(x=>x?.id&&x.page?.w&&Array.isArray(x.page.items)).sort((a,b)=>b.when-a.when);
}
export const keep=entry=>query("put",entry);
export const remove=id=>query("delete",null,id);
export const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
