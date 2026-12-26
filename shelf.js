// Structured drawings only. No microphone, accounts, cookies or uploads.
let db, useStorage=false;
const key="oekaki-museum-1:";
const tabKey=key+"paper";
const isDraft=id=>id==="draft"||id.startsWith("draft:");
let draftId;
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
async function entries(){
 return (await query("list")).filter(x=>typeof x?.id==="string"&&x.page?.w&&Array.isArray(x.page.items)).sort((a,b)=>b.when-a.when);
}
// Re-read inside the write transaction. A stale gallery must never create
// a picture on rename, or import the same old draft in two tabs.
async function updateExisting(id,changes){
 if(useStorage){
  const record=JSON.parse(localStorage.getItem(key+id));
  if(!record)return null;
  const next={...record,...changes};
  localStorage.setItem(key+next.id,JSON.stringify(next));
  if(next.id!==id)localStorage.removeItem(key+id);
  return next;
 }
 return new Promise((resolve,reject)=>{
  const tx=db.transaction("pictures","readwrite"),store=tx.objectStore("pictures");
  const request=store.get(id);
  let next=null;
  request.onsuccess=()=>{
   if(!request.result)return;
   next={...request.result,...changes};
   store.put(next);
   if(next.id!==id)store.delete(id);
  };
  tx.oncomplete=()=>resolve(next);
  tx.onabort=tx.onerror=()=>reject(tx.error);
 });
}
export const renamePicture=(id,title)=>updateExisting(id,{title});
export async function readArchive(){
 return (await entries()).filter(o=>!isDraft(o.id));
}

// Duplicating a tab can copy sessionStorage. A live page alone may write
// to its paper, even when another tab opens with the same remembered ID.
function claim(id){
 return new Promise((resolve,reject)=>{
  navigator.locks.request(key+id,{ifAvailable:true},lock=>{
   if(!lock){resolve(false);return}
   return new Promise(release=>{
    window.addEventListener("pagehide",e=>{if(!e.persisted)release()});
    resolve(true);
   });
  }).catch(reject);
 });
}
// Some browsers support cross-tab messages but do not offer Web Locks.
// Ask only for occupied paper IDs. Drawings stay in browser storage.
async function availablePaper(candidates,fresh){
 const channel=new BroadcastChannel(tabKey);
 const busy=new Set();
 let chosen;
 channel.onmessage=({data})=>{
  if(data==="occupied?")channel.postMessage(chosen?[chosen]:candidates);
  else if(Array.isArray(data))for(const id of data)busy.add(id);
 };
 if(candidates.length){
  channel.postMessage("occupied?");
  await new Promise(resolve=>setTimeout(resolve,160));
 }
 chosen=candidates.find(id=>!busy.has(id))||fresh;
 window.addEventListener("pagehide",e=>{if(!e.persisted)channel.close()});
 return chosen;
}
async function chooseDraft(drafts){
 let remembered;
 try{remembered=sessionStorage.getItem(tabKey)}catch{}
 if(remembered&&!isDraft(remembered))remembered=null;
 const fresh="draft:"+uid();
 // A reloaded blank tab stays blank. A new tab can resume the latest
 // unfinished picture whose tab has already closed.
 const candidates=remembered?[remembered]:drafts.map(d=>d.id);
 try{
  if(navigator.locks){
   for(const id of candidates)if(await claim(id))return id;
   if(await claim(fresh))return fresh;
  }
 }catch{/* Private browsing can deny Web Locks. */}
 try{if("BroadcastChannel" in window)return await availablePaper(candidates,fresh)}catch{}
 // With both coordination APIs disabled, avoid sharing another tab's key.
 if(remembered&&performance.getEntriesByType("navigation")[0]?.type==="reload")return remembered;
 return fresh;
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
 const drafts=(await entries()).filter(o=>isDraft(o.id));
 // Previous releases always write "draft". Import it under its own ID
 // so a still-open older version cannot overwrite the resumed drawing.
 const legacy=drafts.findIndex(o=>o.id==="draft");
 if(legacy>=0){
  try{
   const moved=await updateExisting("draft",{id:"draft:"+uid()});
   if(moved)drafts[legacy]=moved;
   else drafts.splice(legacy,1);
  }catch{
   // At quota, leave the original intact and let the child open/export it.
   drafts[legacy]={...drafts[legacy],id:"draft:"+uid()};
  }
 }
 draftId=await chooseDraft(drafts);
 try{sessionStorage.setItem(tabKey,draftId)}catch{}
 return drafts.find(d=>d.id===draftId);
}
export async function saveDraft(page){
 if(!draftId)throw new Error("No draft storage");
 if(!page.items.length&&page.bg==="white")return remove(draftId);
 return keep({id:draftId,when:Date.now(),page});
}
export const keep=entry=>query("put",entry);
export const remove=id=>query("delete",null,id);
export const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
