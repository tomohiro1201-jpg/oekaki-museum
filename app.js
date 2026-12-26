import {stickers,papers,colors,stampUrl,bgUrl,still,train,clamp,image,preload,paper,relative,world,hits,lineHit,eraserTouches,paint,render,thumbnail} from "./paint.js?v=3";
import {icon,crayon} from "./icons.js";
import {openShelf,readArchive,saveDraft,keep,renamePicture,remove,uid} from "./shelf.js?v=3";
import {perform} from "./show.js?v=3";
import {fx,mute,ready} from "./sound.js";
import {examples} from "./examples.js";
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const art=$("#art"),back=$("#background"),work=$("#work"),sheet=$("#paper"),dialog=$("#dialog"),content=$("#content");
const g=art.getContext("2d"),bg=back.getContext("2d"),copy=document.createElement("canvas");
const colorNames=["あか","オレンジ","きいろ","きみどり","みどり","みずいろ","あお","むらさき","ピンク","ちゃいろ","くろ","しろ"];
const brushSizes={pen:[5,15,35],crayon:[9,24,51],water:[21,50,94],rainbow:[11,26,48],stars:[12,28,58],erase:[32,73,128]};
const labels={pen:"ペン",crayon:"クレヨン",water:"すいさい",rainbow:"にじ",stars:"ほし"};
let page,undo=[],redo=[],archive=[],mode="pen",brush="crayon",magic="rainbow",color=0,size=1,selected=null,stamp="turtle",flip=false,ratio=1,angle=0,erase="area",gesture=null,playing=null,preview=null,locked=true;
let toastTimer,paintingId=0,modalId=0,drawTask=0,failure=false;
const contacts=new Map();
const unit=()=>Math.min(page.w,page.h)/740;
const ink=()=>mode==="erase"?"erase":mode==="magic"?magic:brush;
function blank(){
 const b=work.getBoundingClientRect(),factor=Math.min(2.65,1720/Math.max(b.width,b.height));
 return {w:Math.max(1,Math.round(b.width*factor)),h:Math.max(1,Math.round(b.height*factor)),bg:"white",items:[]};
}
function toast(t,d=1900){
 const e=$("#toast");e.textContent=t;e.classList.add("visible");clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>e.classList.remove("visible"),d);
}
function problem(){failure=true;toast("このブラウザには保存できません。絵は画像で残せます。",4400)}
function storeDraft(){
 saveDraft(page).catch(problem);
}
function symbol(name){return icon(name)}
function press(button,active){button.setAttribute("aria-pressed",String(active))}
function action(title,click,sym,cls=""){
 const b=document.createElement("button");b.type="button";b.className=cls;
 if(sym)b.innerHTML=icon(sym);
 b.append(document.createTextNode(title));b.onclick=click;return b;
}
function el(tag,txt,cls){
 const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e
}
function img(url){const i=new Image();i.src=url;i.alt="";return i}
function fit(){
 if(!page)return;
 if(!page.items.length&&page.bg==="white"&&!gesture&&!playing)page=blank();
 const {w,h}=page,scale=Math.min(work.clientWidth/w,work.clientHeight/h);
 sheet.style.width=Math.floor(w*scale)+"px";sheet.style.height=Math.floor(h*scale)+"px";
 if(art.width!==w||art.height!==h){
  for(const c of [back,art,copy]){c.width=w;c.height=h}
 }
}
function sync(){
 $("#undo").disabled=!undo.length||!!playing;$("#redo").disabled=!redo.length||!!playing;
 all("#tools button").forEach(b=>press(b,b.dataset.tool===mode));
 all("#favorites [data-kind]").forEach(b=>press(b,mode==="stamp"&&stamp===b.dataset.kind));
 all("#colors button").forEach((b,i)=>press(b,(mode==="pen"||mode==="magic")&&color===i));
 all("#sizes button").forEach((b,i)=>press(b,size===i));
 all("[data-erase]").forEach(b=>press(b,b.dataset.erase===erase));
 $("#stamp-options").hidden=mode!=="stamp"||!!playing;
 $("#erase-options").hidden=mode!=="erase"||!!playing;
 $("#mirror").hidden=still(stamp);press($("#mirror"),flip);
 $("#current-stamp").src=stampUrl(stamp);
 $("#current-stamp").style.transform="rotate("+angle+"rad) scaleX("+(flip?-1:1)+")";
 $("#play").classList.toggle("running",!!playing);
 const playbackLabel=playing?"とめる":"うごかす";
 $("#play").setAttribute("aria-label",playbackLabel);
 $("#play").innerHTML=icon(playing?"stop":"play")+playbackLabel;
 $("#studio").classList.toggle("playing",!!playing);
 for(const name of ["#tools","#favorites","#colors","#sizes"]) $(name).inert=!!playing;
}
function redraw(){
 fit();paper(bg,page);render(g,page,{focus:selected});
 const id=++paintingId;
 preload(page).then(()=>{
  if(id===paintingId&&!playing&&!gesture){paper(bg,page);render(g,page,{focus:selected})}
 }).catch(()=>toast("絵を読み込めませんでした。通信を確認してね"));
 sync();
}
function edit(next,focus=null){
 if(next===page)return;
 undo.push(page);if(undo.length>30)undo.shift();redo=[];page=next;selected=focus;
 redraw();storeDraft();
}
function travel(src,dest){
 if(playing||gesture||!src.length)return;
 dest.push(page);page=src.pop();selected=null;redraw();storeDraft();fx("tap")
}
function replacePage(p){
 stop();selected=null;undo=[];redo=[];page=p;mode="pen";redraw();storeDraft();
}
function stop(){
 if(!playing)return;
 playing();playing=null;fit();sync();
}
function play(){
 if(playing){stop();return}
 if(!page.items.length){toast("絵をかくか、スタンプをおしてね");return}
 if(gesture)return;
 selected=null;
 playing=perform(art,page,stop);sync();fx("tap")
}
function chooseMode(name){
 if(playing||gesture)return;
 mode=name;selected=null;sync();render(g,page);
}
function setStamp(k){
 close();chooseMode("stamp");stamp=k;angle=0;ratio=1;flip=false;
 image(stampUrl(k)).decode().catch(()=>{});sync();
}
function setSize(n){
 size=n;
 if(mode==="stamp"){
  const target=page.items.find(o=>o.id===selected);
  const prev=ratio;ratio=[.62,1,1.5][size];
  if(target)changeStamp(o=>({...o,w:clamp(o.w*ratio/prev,unit()*60,unit()*500)}))
 }
 sync();
}
function changed(items,s,to){
 return items.map(o=>o===s?to:o.on===s.id?{...o,size:o.size*to.w/s.w,pts:o.pts.map(p=>world(relative(p,s),to))}:o);
}
function changeStamp(f){
 const s=page.items.find(o=>o.id===selected);
 if(s){const next=f(s);edit({...page,items:changed(page.items,s,next)},s.id)}
 sync()
}
function scaleStamp(f){
 ratio=clamp(ratio*f,.38,2.6);
 changeStamp(s=>({...s,w:clamp(s.w*f,unit()*60,unit()*500)}))
}
function pos(e){
 const r=art.getBoundingClientRect();
 return [Math.round((e.clientX-r.left)/r.width*page.w),Math.round((e.clientY-r.top)/r.height*page.h)]
}
const topStamp=(p,pad,solid)=>page.items.slice().reverse().find(o=>o.k&&hits(o,p,pad,solid));
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const arg=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function whole(p){
 const a=gesture,items=a.items,pad=10*unit();
 for(let i=items.length-1;i>=0;i--){
  const o=items[i];
  if(o.type==="erase")continue;
  if(o.k?hits(o,p,pad,true):lineHit(o,p,pad)){
   a.items=items.filter(x=>x!==o&&(!o.k||x.on!==o.id));break;
  }
 }
}
function track(p){
 const a=gesture;if(!a)return;
 if(a.kind==="stroke"){
  const pts=a.line.pts,prev=pts[pts.length-1];
  if(dist(p,prev)>.95)pts.push(p);
 }else if(a.kind==="whole"){
  if(a.last&&dist(p,a.last)<1)return;
  const prev=a.last||p,n=Math.max(1,Math.ceil(dist(p,prev)/(5*unit())));
  for(let i=1;i<=n;i++)whole([prev[0]+(p[0]-prev[0])*i/n,prev[1]+(p[1]-prev[1])*i/n]);
  a.last=p;
 }else if(a.kind==="stamp"){
  const s=a.s;
  let x=s.x+p[0]-a.p[0],y=s.y+p[1]-a.p[1],w=s.w,r=s.r;
  if(a.pair){
   if(contacts.size!==2)return;
   const [u,v]=contacts.values(),q=mid(u,v);
   x=s.x+q[0]-a.p[0];y=s.y+q[1]-a.p[1];
   w=clamp(s.w*dist(u,v)/a.pair.d,60*unit(),500*unit());r=s.r+arg(u,v)-a.pair.a;
  }
  a.to={...s,x:clamp(x,0,page.w),y:clamp(y,0,page.h),w,r};
  a.items=a.fresh?[...page.items,a.to]:changed(page.items,s,a.to);
 }
 if(!drawTask)drawTask=requestAnimationFrame(live);
}
function live(){
 drawTask=0;
 const a=gesture;if(!a)return;
 if(a.line){
  g.clearRect(0,0,page.w,page.h);g.drawImage(copy,0,0);paint(g,a.line)
 }else render(g,{...page,items:a.items},{focus:a.to?.id})
}
function cancel(){
 if(drawTask)cancelAnimationFrame(drawTask);
 drawTask=0;contacts.clear();gesture=null;
 if(page&&!playing)render(g,page,{focus:selected});
}
art.addEventListener("pointerdown",e=>{
 if(locked||playing||dialog.open||e.button>0||contacts.size>1)return;
 e.preventDefault();ready();art.setPointerCapture(e.pointerId);
 const p=pos(e);contacts.set(e.pointerId,p);
 if(contacts.size===2){
  const [u,v]=contacts.values(),q=mid(u,v);
  const s=topStamp(q,45*unit())||topStamp(u,20*unit())||topStamp(v,20*unit());
  if(!s){cancel();return}
  mode="stamp";stamp=s.k;selected=s.id;
  gesture={kind:"stamp",p:q,s,items:page.items,pair:{d:Math.max(8,dist(u,v)),a:arg(u,v)}};
  sync();track(p);return;
 }
 selected=null;
 if(mode==="stamp"){
  let s=topStamp(p,0,true);
  if(s?.k!==stamp)s=null;
  const fresh=!s;
  if(!s){
   const w=unit()*(train(stamp)?228:164)*ratio;
   s={k:stamp,x:p[0],y:p[1],w,r:angle,flip,id:uid()};fx(stamp)
  }else{stamp=s.k;angle=s.r;flip=s.flip}
  gesture={kind:"stamp",s,p,items:page.items,fresh};sync();track(p);
 }else if(mode==="erase"&&erase==="whole"){
  gesture={kind:"whole",items:page.items};track(p)
 }else{
  const ctx=copy.getContext("2d");ctx.clearRect(0,0,copy.width,copy.height);ctx.drawImage(art,0,0);
  const type=ink();
  gesture={kind:"stroke",base:mode==="erase"?null:topStamp(p,1,true),line:{type,color:colors[color],size:brushSizes[type][size]*unit(),pts:[p]}};
  track(p);
 }
});
art.addEventListener("pointermove",e=>{
 if(!gesture||!contacts.has(e.pointerId))return;
 e.preventDefault();const seq=e.getCoalescedEvents?.();
 for(const ev of seq?.length?seq:[e]){
  const p=pos(ev);contacts.set(e.pointerId,p);track(p)
 }
});
art.addEventListener("pointerup",e=>{
 if(!gesture||!contacts.has(e.pointerId))return;
 const p=pos(e);contacts.set(e.pointerId,p);track(p);
 const a=gesture;
 if(drawTask)cancelAnimationFrame(drawTask);drawTask=0;gesture=null;contacts.clear();
 if(a.line){
  const o=a.line;
  if(a.base&&o.pts.every(pt=>hits(a.base,pt,unit()*9)))o.on=a.base.id;
  if(o.type==="erase"&&!page.items.length){render(g,page);return}
  if(o.type==="erase"){
   // Save the stamp's transform at erasure time. A cut follows that
   // stamp when it moves, without cutting a hole in a passing vehicle.
   o.poses=page.items.filter(s=>s.k&&eraserTouches(s,o)).map(({id,x,y,w,flip,r})=>({id,x,y,w,flip,r}));
  }
  edit({...page,items:[...page.items,o]});
 }else if(a.kind==="stamp"){
  selected=a.s.id;flip=a.to.flip;angle=a.to.r;
  if(a.fresh||a.pair||dist(p,a.p)>2)edit({...page,items:a.items},selected);
  else redraw()
 }else if(a.items!==page.items)edit({...page,items:a.items});
});
art.addEventListener("pointercancel",cancel);
art.addEventListener("lostpointercapture",e=>{if(contacts.has(e.pointerId))cancel()});

let saving=false;
async function archivePicture(entry,rename=false){
 if(saving)return false;
 saving=true;dialog.inert=true;
 let failed=false,missing=false;
 try{
  if(rename)missing=!(await renamePicture(entry.id,entry.title));
  else await keep(entry);
 }catch{failed=true;failure=true}
 finally{saving=false;dialog.inert=false}
 if(missing){
  panel("この絵はすでに削除されました");
  buttons().append(action("いちらん",gallery,"museum","pill"));
  return false;
 }
 if(failed){
  panel("ほぞんできませんでした");
  content.append(el("p","いまの絵はそのままです。ブラウザの空き容量や設定を確認するか、画像で保存してください。"));
  buttons().append(action("もどる",rename?gallery:close,null,"pill"),action("画像で保存",async()=>{
   try{await preload(entry.page);download(entry.page,entry.when)}catch{hint("通信を確認して、もう一度試してください。")}
  },"save","pill play"));
  return false;
 }
 if(!rename)archive.unshift(entry);
 return true;
}
function download(p,time){
 const a=el("a");a.download="oekaki-"+time+".png";a.href=thumbnail(p,2048).toDataURL("image/png");content.append(a);a.click();a.remove()
}
function close(){
 if(saving)return;
 ++modalId;if(preview){preview();preview=null}
 if(dialog.open)dialog.close();
}
function panel(title,wide=false){
 if(gesture)cancel();stop();
 if(preview){preview();preview=null}
 ++modalId;dialog.classList.toggle("wide",wide);
 $("#panel-title").textContent=title;content.replaceChildren();
 if(!dialog.open)dialog.showModal();
 content.scrollTop=0;
}
function buttons(){const row=el("div","","actions");content.append(row);return row}
function list(cls){const box=el("div","","choices "+cls);content.append(box);return box}
function hint(text){content.append(el("p",text,"hint"))}
function brushPicker(m){
 panel(m==="pen"?"ペン":"まほう");
 const choices=list("brushes");
 for(const type of m==="pen"?["crayon","pen","water"]:["rainbow","stars"]){
  const b=action(labels[type],()=>{if(m==="pen")brush=type;else magic=type;close();chooseMode(m)});
  const c=document.createElement("canvas");c.width=220;c.height=100;
  const pts=Array.from({length:181},(_,i)=>[i+20,50+Math.sin(i*.042+1.5)*27]);
  paint(c.getContext("2d"),{type,color:color===11?colors[6]:colors[color],size:type==="stars"?24:17,pts});
  c.style.height="65px";c.style.width="100%";c.style.objectFit="contain";b.prepend(c);
  press(b,ink()===type);choices.append(b)
 }
}
function stampPanel(){
 panel("スタンプ");
 const choices=list("stickers");
 for(const [k,name] of Object.entries(stickers)){
  const b=action("",()=>setStamp(k));b.setAttribute("aria-label",name);b.title=name;b.append(img(stampUrl(k)));press(b,mode==="stamp"&&k===stamp);choices.append(b)
 }
 hint("おすと ぺたっ！　スタンプは 指でうごかしたり、2本の指で大きくしたり、まわしたりできるよ。")
}
function paperPanel(){
 panel("はいけい");
 const choices=list("papers");
 for(const [k,name] of Object.entries(papers)){
  const b=action(name,()=>{close();if(k!==page.bg)edit({...page,bg:k})});
  b.prepend(k==="white"?el("span","","blank"):img(bgUrl(k,false)));press(b,page.bg===k);choices.append(b);
 }
}
function promptClear(){
 panel("ぜんぶ けす？");content.append(el("p","いまの紙が まっしろになるよ。はくぶつかんの絵は のこるよ。"));
 buttons().append(action("やめる",close,null,"pill"),action("ぜんぶ けす",()=>{close();edit(blank());chooseMode("pen")},"trash","pill danger"))
}
function mount(p){
 const frame=el("div","","preview");frame.style.setProperty("--aspect",p.w+"/"+p.h);
 frame.style.width="min(100%, "+Math.round((dialog.classList.contains("wide")?59:48)*p.w/p.h)+"dvh)";
 const bgCanvas=document.createElement("canvas"),drawing=document.createElement("canvas");
 const scale=Math.min(1,1240/Math.max(p.w,p.h));
 for(const c of [bgCanvas,drawing]){
  c.width=Math.round(p.w*scale);c.height=Math.round(p.h*scale);c.getContext("2d").scale(c.width/p.w,c.height/p.h);
 }
 frame.style.position="relative";
 drawing.style.position="absolute";drawing.style.inset=0;
 frame.append(bgCanvas,drawing);content.append(frame);
 const show=()=>{paper(bgCanvas.getContext("2d"),p);render(drawing.getContext("2d"),p)};
 show();
 const id=modalId;preload(p).then(()=>{if(id===modalId&&!preview)show()}).catch(()=>{});
 return drawing
}
function finish(){
 if(locked)return;
 if(!page.items.length&&page.bg==="white"){toast("まずは 絵をかいてね");return}
 panel("はくぶつかんに かざろう");
 mount(page);
 const input=el("input");input.placeholder="えのなまえ（なくてもいいよ）";input.maxLength=40;
 input.setAttribute("aria-label","えのなまえ");input.autocomplete="off";input.enterKeyHint="done";
 content.append(input);
 const save=action("かざる",async()=>{
  save.disabled=true;
  const entry={id:uid(),when:Date.now(),title:input.value.trim(),page};
  if(!await archivePicture(entry))return;
  fx("done");
  close();replacePage(blank());exhibit(entry,false,true);
 },"star","pill play");
 buttons().append(action("もどる",close,null,"pill"),save);
 input.onkeydown=e=>{if(!e.isComposing&&e.key==="Enter")save.click()};
 hint("絵はこのブラウザに保存します。お名前などの個人情報は書かないでください。")
}
async function gallery(){
 panel("はくぶつかん",true);
 const view=modalId;
 // Finished pictures are shared by tabs. Refresh when opening the museum.
 try{archive=await readArchive()}catch{failure=true}
 if(view!==modalId)return;
 const grid=el("div","","grid");
 const create=action("あたらしくかく",()=>{
  if(page.items.length||page.bg!=="white"){
   panel("あたらしい紙にする？");content.append(el("p","いまの絵も はくぶつかんに かざっておくよ。"));
   buttons().append(action("やめる",gallery,null,"pill"),action("かざって つぎへ",async()=>{
    const entry={id:uid(),page,title:"",when:Date.now()};if(!await archivePicture(entry))return;
    close();replacePage(blank())
   },"plus","pill play"))
  }else close();
 },"plus","pill");
 const row=el("div","","smallrow");row.append(create);content.append(row);
 content.append(el("h3","じぶんのえ"));
 if(!archive.length)content.append(el("p","「かんせい」をおすと、ここに絵がならぶよ。"));
 else content.append(grid);
 function card(entry,sample){
  const b=action("",()=>exhibit(entry,sample),null,"frame");
  b.append(el("span",entry.title||"なまえのないえ"));
  if(!sample)b.append(el("small",new Date(entry.when).toLocaleDateString("ja-JP",{year:"numeric",month:"long",day:"numeric"})));
  const holder=el("div","","holder");holder.style.aspectRatio="1.28";holder.style.width="100%";b.prepend(holder);
  const fill=()=>{if(b.isConnected)holder.replaceWith(thumbnail(entry.page,392))};
  if("IntersectionObserver" in window){
   const io=new IntersectionObserver(entries=>{if(!b.isConnected){io.disconnect();return}if(entries.some(e=>e.isIntersecting)){io.disconnect();preload(entry.page).then(fill).catch(fill)}});
   requestAnimationFrame(()=>{if(b.isConnected)io.observe(b)});
  }else preload(entry.page).then(fill).catch(fill);
  return b;
 }
 for(const entry of archive)grid.append(card(entry,false));
 const samples=el("div","","grid samples");
 for(const sample of examples)samples.append(card(sample,true));
 content.append(el("h3","あそべる おてほん"),samples);
 hint(failure?"このブラウザには保存できません。閉じる前に大切な絵を画像で保存してください。":"このブラウザだけの博物館です。サイトのデータを消すと絵も消えます。LINEなどのアプリ内で開いた場合も、大切な絵は画像で保存してください。");
}
function exhibit(entry,sample=false,justFinished=false){
 panel(justFinished?"かざったよ！":entry.title||"なまえのないえ",true);
 const p=entry.page,c=mount(p);
 if(!sample&&justFinished&&entry.title)content.append(el("h3",entry.title));
 const run=action("うごかす",()=>{
  if(preview){preview();stopped();return}
  run.innerHTML=icon("stop")+"とめる";run.classList.add("running");preview=perform(c,p,stopped)
 },"play","pill play");
 function stopped(){preview=null;run.innerHTML=icon("play")+"うごかす";run.classList.remove("running")}
 function copyHere(){
  if(page.items.length||page.bg!=="white"){
   panel("いまの絵を かざってから あそぶ？");
   buttons().append(action("もどる",()=>exhibit(entry,sample),null,"pill"),action("かざって あそぶ",async()=>{
    const current={id:uid(),when:Date.now(),title:"",page};if(!await archivePicture(current))return;
    close();replacePage(p)
   },"star","pill play"))
  }else{close();replacePage(p)}
 }
 const row=buttons();
 row.append(run,action("いちらん",gallery,"museum","pill"),action(sample?"これにかく":"つづきをかく",copyHere,"pencils","pill"));
 if(!sample){
  const save=action("画像で保存",async()=>{
   save.disabled=true;
   try{
    await preload(p);
    download(p,entry.when)
   }catch{hint("画像の保存ができませんでした。ブラウザで開いて、もう一度試してください。")}
   save.disabled=false;
  },"save","pill");
  const alt=buttons();alt.append(save,action("なまえをかえる",()=>{
   panel("えのなまえ");const input=el("input");input.value=entry.title;input.maxLength=40;input.placeholder="えのなまえ（なくてもいいよ）";
   input.setAttribute("aria-label","えのなまえ");content.append(input);
   buttons().append(action("もどる",()=>exhibit(entry),null,"pill"),action("ほぞん",async()=>{
    const title=input.value.trim();if(!await archivePicture({...entry,title},true))return;
    entry.title=title;
    exhibit(entry)
   },"check","pill play"))
  },null,"pill"),action("けす",()=>confirmDelete(entry),"trash","pill danger"));
  if(failure)hint("ブラウザに保存できませんでした。「画像で保存」で残せます。");
 }
}
function confirmDelete(entry){
 panel("おうちの方へ");const a=13+Math.floor(Math.random()*24),b=11+Math.floor(Math.random()*35);
 content.append(el("p","この絵を博物館から削除します。取り消せません。"));
 const input=el("input");input.inputMode="numeric";input.maxLength=2;input.placeholder=a+" ＋ "+b+" ＝ ？";input.autocomplete="off";input.setAttribute("aria-label",input.placeholder);
 content.append(el("h3",a+" ＋ "+b+" ＝ ？"),input);
 const del=action("削除する",async()=>{
  if(Number(input.value)!==a+b)return;del.disabled=true;
  try{await remove(entry.id);archive=archive.filter(o=>o.id!==entry.id);gallery()}
  catch{hint("削除できませんでした。もう一度試してください。");del.disabled=false}
 },"trash","pill danger");
 del.disabled=true;input.oninput=()=>{del.disabled=Number(input.value)!==a+b};
 buttons().append(action("やめる",()=>exhibit(entry),null,"pill"),del)
}
function setup(){
 for(const b of all("[data-symbol]"))b.insertAdjacentHTML("afterbegin",symbol(b.dataset.symbol));
 document.body.insertAdjacentHTML("afterbegin",'<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="wax"><stop stop-opacity=".17"/><stop offset=".18" stop-color="white" stop-opacity=".14"/><stop offset=".55" stop-opacity="0"/><stop offset=".86" stop-opacity=".12"/><stop offset="1" stop-opacity=".23"/></linearGradient></defs></svg>');
 for(const [i,col] of colors.entries()){
  const b=action("",()=>{
   color=i;chooseMode("pen");fx("tap");
   if(b.offsetLeft+b.offsetWidth>$("#colors").clientWidth)b.scrollIntoView({block:"nearest",inline:"nearest"})
  });
  b.innerHTML=crayon(col);b.setAttribute("aria-label",colorNames[i]);b.title=colorNames[i];
  $("#colors").append(b)
 }
 for(const k of ["train","whale","excavator","cat","bird"]){
  const b=action("",()=>{if(!playing){setStamp(k);fx("tap")}});
  b.append(img(stampUrl(k)));b.title=stickers[k];b.setAttribute("aria-label",stickers[k]);b.dataset.kind=k;
  $("#favorites").append(b)
 }
 $("#favorites").append(action("もっと",stampPanel,"grid"));
 for(const b of all("[data-tool]")){
  const m=b.dataset.tool;
  b.onclick=()=>{
   if(playing||gesture)return;
   fx("tap");
   if(m==="paper")paperPanel();
   else if(m==="stamp")stampPanel();
   else if(m==="erase")chooseMode("erase");
   else if(mode===m||m==="magic")brushPicker(m);
   else chooseMode(m)
  }
 }
 for(const b of all("[data-size]"))b.onclick=()=>{
  if($("#sizes").clientWidth<70){
   panel("ふとさ");const row=list("brushes");
   ["ほそい","ふつう","ふとい"].forEach((s,i)=>{
    const opt=action(s,()=>{setSize(i);close()});
    const dot=el("i");dot.style.cssText="display:block;background:#204058;border-radius:100%;width:"+(10+i*10)+"px;aspect-ratio:1";opt.prepend(dot);press(opt,i===size);row.append(opt)
   });
  }else setSize(+b.dataset.size);
 };
 for(const b of all("[data-erase]"))b.onclick=()=>{erase=b.dataset.erase;sync()};
 $("#clear").onclick=promptClear;
 $("#undo").onclick=()=>travel(undo,redo);$("#redo").onclick=()=>travel(redo,undo);
 $("#mirror").onclick=()=>{flip=!flip;changeStamp(s=>({...s,flip}))};
 $("#turn").onclick=()=>{angle+=Math.PI/6;changeStamp(s=>({...s,r:angle}))};
 $("#bigger").onclick=()=>scaleStamp(1.25);$("#smaller").onclick=()=>scaleStamp(.8);
 $("#endStamp").onclick=()=>chooseMode("pen");
 $("#play").onclick=play;
 $("#sound").onclick=()=>{
  const enabled=mute();press($("#sound"),enabled);$("#sound").innerHTML=icon(enabled?"sound":"quiet");if(enabled)fx("tap");
 };
 $("#finish").onclick=finish;$("#gallery").onclick=gallery;
 $("#close").onclick=close;
 dialog.addEventListener("cancel",e=>{e.preventDefault();close()});
 dialog.addEventListener("click",e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientY>r.bottom||e.clientX>r.right)close();
 });
 window.addEventListener("keydown",e=>{
  if(dialog.open||gesture)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?travel(redo,undo):travel(undo,redo)}
  if(e.key==="Escape"){stop();chooseMode("pen")}
  if(e.code==="Space"&&e.target===art){e.preventDefault();play()}
 });
 document.addEventListener("visibilitychange",()=>{
  if(document.hidden){cancel();stop();if(preview)close()}
 });
 page=blank();redraw();
 new ResizeObserver(()=>{if(!gesture){fit();if(!playing){paper(bg,page);render(g,page,{focus:selected})}}}).observe(work);
}
setup();
try{
 const previous=await openShelf();
 if(previous){page=previous.page;redraw()}
}catch{problem()}
locked=false;
$("#studio").inert=false;
$("#studio").setAttribute("aria-busy","false");
