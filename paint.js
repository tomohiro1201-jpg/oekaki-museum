export const stickers = {
 turtle:"ウミガメ",fish:"さかな",whale:"くじら",dolphin:"イルカ",octopus:"タコ",penguin:"ペンギン",
 train:"みどりのしんかんせん",express:"あかいしんかんせん",yellowTrain:"きいろいしんかんせん",steam:"じょうききかんしゃ",localTrain:"でんしゃ",station:"えき",
 firetruck:"しょうぼうしゃ",dump:"ダンプカー",excavator:"ショベルカー",ambulance:"きゅうきゅうしゃ",police:"パトカー",bus:"バス",
 bird:"シマエナガ",cat:"ねこ",dog:"いぬ",rabbit:"うさぎ",tree:"き",flower:"はな"
};
export const papers={white:"まっしろ",sea:"うみ",fork:"どうろ",railway:"せんろ",town:"まち",forest:"もり",space:"うちゅう"};
export const colors=["#f3474e","#ff832c","#ffcf24","#8aca35","#14ad77","#19c4dd","#2281ea","#9356ce","#f56ca9","#9e5b38","#283344","#ffffff"];
export const stampUrl=k=>"assets/stamps/"+k+".png";
export const bgUrl=(k,portrait)=>"assets/papers/"+k+(portrait?"-portrait":"-landscape")+".jpg";
export const still=k=>["station","tree","flower"].includes(k);
export const train=k=>["train","yellowTrain","express","steam","localTrain"].includes(k);
const road=k=>["dump","firetruck","bus","excavator","ambulance","police"].includes(k);
const free=k=>["turtle","fish","dolphin","bird","whale"].includes(k);
const cache=new Map(), masks={};
const tau=Math.PI*2;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function image(url){
 if(!cache.has(url)){let img=new Image();img.src=url;cache.set(url,img)}
 return cache.get(url);
}
export function preload(page){
 const urls=new Set(page.items.filter(o=>o.k).map(o=>stampUrl(o.k)));
 if(page.bg!=="white") urls.add(bgUrl(page.bg,page.w<page.h));
 return Promise.all([...urls].map(u=>{let img=image(u);return img.naturalWidth?null:img.decode()}));
}
export function paper(ctx,page){
 const {w,h,bg}=page;
 ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);
 if(bg==="white")return;
 const img=image(bgUrl(bg,w<h));
 if(!img.naturalWidth)return;
 // Keep the artwork and horizon in view on tall phones and wide monitors.
 const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
 const W=img.naturalWidth*scale,H=img.naturalHeight*scale;
 ctx.drawImage(img,(w-W)/2,(h-H)/2,W,H);
}
function ratio(o){
 const img=image(stampUrl(o.k));
 return img.naturalWidth?img.naturalHeight/img.naturalWidth:0.8;
}
export function relative(p,s){
 let x=p[0]-s.x,y=p[1]-s.y,c=Math.cos(s.r),d=Math.sin(s.r);
 return [(x*c+y*d)*(s.flip?-1:1)/s.w,(y*c-x*d)/s.w];
}
export function world(p,s){
 let x=p[0]*s.w*(s.flip?-1:1),y=p[1]*s.w,c=Math.cos(s.r),d=Math.sin(s.r);
 return [s.x+x*c-y*d,s.y+x*d+y*c];
}
export function hits(s,p,pad=0,solid=false){
 const [x,y]=relative(p,s),h=ratio(s);
 if(Math.abs(x)>.5+pad/s.w||Math.abs(y)>h/2+pad/s.w) return false;
 if(!solid) return true;
 const img=image(stampUrl(s.k));if(!img.naturalWidth)return false;
 if(!masks[s.k]){
  const a=document.createElement("canvas");a.width=a.height=96;
  const c=a.getContext("2d");c.drawImage(img,0,0,96,96);masks[s.k]=c.getImageData(0,0,96,96).data;
 }
 const ix=Math.floor((x+.5)*96),iy=Math.floor((y/h+.5)*96),radius=Math.ceil(pad/s.w*96);
 for(let i=Math.max(0,iy-radius);i<=Math.min(95,iy+radius);i++)
  for(let j=Math.max(0,ix-radius);j<=Math.min(95,ix+radius);j++)
   if(masks[s.k][(i*96+j)*4+3]>22)return true;
 return false;
}
export function lineHit(line,p,pad){
 const lim=(pad+line.size/2)**2,pts=line.pts;
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[i+1]||a,x=b[0]-a[0],y=b[1]-a[1],u=p[0]-a[0],v=p[1]-a[1];
  const t=clamp((u*x+v*y)/(x*x+y*y||1),0,1);
  if((u-x*t)**2+(v-y*t)**2<=lim)return true;
 }
 return false;
}
export function eraserTouches(s,{pts,size}){
 // Test each smoothed stroke segment in stamp coordinates. The curve lies
 // inside its control triangle; paint() cuts only the actual stroke pixels.
 const pad=(size/2+1)/s.w,w=.5+pad,h=ratio(s)/2+pad;
 let [x,y]=relative(pts[0],s),[cx,cy]=relative(pts[1]||pts[0],s);
 for(let i=2;;i++){
  const [u,v]=i<pts.length?relative(pts[i],s):[cx,cy];
  const endX=(cx+u)/2,endY=(cy+v)/2;
  if(Math.min(x,cx,endX)<=w&&Math.max(x,cx,endX)>=-w&&
     Math.min(y,cy,endY)<=h&&Math.max(y,cy,endY)>=-h){
   const dx=endX-x,dy=endY-y,limit=w*Math.abs(dy)+h*Math.abs(dx);
   const a=x*dy-y*dx,b=cx*dy-cy*dx;
   if(Math.min(a,b)<=limit&&Math.max(a,b)>=-limit)return true;
  }
  if(i>=pts.length)return false;
  x=endX;y=endY;cx=u;cy=v;
 }
}
function path(c,pts){
 c.beginPath();c.moveTo(...pts[0]);
 for(let i=1;i<pts.length-1;i++){
  const [x,y]=pts[i],b=pts[i+1];
  c.quadraticCurveTo(x,y,(x+b[0])/2,(y+b[1])/2);
 }
 const [x,y]=pts[pts.length-1];c.lineTo(x+.01,y+.01);
}
export function star(c,x,y,r,angle=0){
 c.beginPath();
 for(let i=0;i<10;i++){
  const a=angle+i*Math.PI/5,rad=i%2?r*.47:r;
  c.lineTo(x+Math.sin(a)*rad,y-Math.cos(a)*rad);
 }
 c.closePath();c.fill();
}
export function paint(c,line,limit){
 const {type,color,size}=line,pts=limit?line.pts.slice(0,limit):line.pts;
 if(!pts.length)return;
 c.save();c.lineWidth=size;c.lineCap=c.lineJoin="round";c.strokeStyle=color;
 if(type==="erase") c.globalCompositeOperation="destination-out";
 if(type==="water")c.globalAlpha=.46;
 if(type==="stars"||type==="rainbow"){
  const rainbow=["#f03e54","#ff8e20","#ffda2b","#5fc55a","#0cbfae","#3192fc","#925bd9","#fa72b8"];
  let dist=0,last=-1000,n=0;
  for(let i=0;i<pts.length;i++){
   let a=pts[i?i-1:0],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   const steps=Math.max(1,Math.ceil(len/Math.max(2,size*.16)));
   for(let j=1;j<=steps;j++){
    const x=a[0]+dx*j/steps,y=a[1]+dy*j/steps;
    dist+=len/steps;
    if(type==="stars"){
     if(dist-last<size*1.35)continue;
     last=dist;c.fillStyle=rainbow[(n*3+2)%8];star(c,x,y,size*(.5+.22*Math.sin(n+1)),n++*.88);
    }else{
     c.fillStyle="hsl("+(350+dist*.7)%360+" 86% 58%)";c.beginPath();c.arc(x,y,size/2,0,tau);c.fill();
    }
   }
  }
 } else {
  path(c,pts);c.stroke();
  if(type==="crayon"){
   // A dry wax grain, deterministic across undo, reopening and replay.
   c.globalCompositeOperation="source-atop";c.fillStyle="rgba(255,255,255,.32)";
   let seed=907;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<pts.length;i++){
    const a=pts[i?i-1:0],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1];
    const n=(Math.hypot(dx,dy)+1)*size*.08;
    for(let j=0;j<n;j++){
     const t=noise(),r=size*.48*Math.sqrt(noise()),arg=noise()*tau;
     c.fillRect(a[0]+dx*t+Math.cos(arg)*r,a[1]+dy*t+Math.sin(arg)*r,.9+noise(),1+noise());
    }
   }
  }
 }
 c.restore();
}
export function drawStamp(c,o,focus=false){
 const img=image(stampUrl(o.k)); if(!img.naturalWidth)return;
 const w=o.w,h=w*ratio(o);
 c.save();c.translate(o.x,o.y);c.rotate(o.r);c.scale(o.flip?-1:1,1);
 c.drawImage(img,-w/2,-h/2,w,h);
 if(focus){
  const d=w*.04+3;c.strokeStyle="#119479";c.lineWidth=Math.max(2,w*.01);c.setLineDash([9,6]);
  c.beginPath();c.roundRect(-w/2-d,-h/2-d,w+d*2,h+d*2,d*1.4);c.stroke();
 }
 c.restore();
}
function smooth(t){return (t=clamp(t,0,1))*t*(3-2*t)}
function track(page,x,lower){
 const {w,h}=page,p=w<h,sw=p?1080:1440,sh=p?1440:1080,scale=Math.max(w/sw,h/sh);
 const t=(x-(w-sw*scale)/2)/(sw*scale);
 const y=page.bg==="railway"?sh*.625-.85*Math.sin((t-.035)*1.84*Math.PI)*Math.min(.071*sw,95)+30:
 sh*(.58+.04*(1-smooth(t/.26))+(lower?.14:-.14)*smooth((t-.26)/.56));
 return y*scale+(h-sh*scale)/2;
}
function pose(s,t,page,burst){
 let {x,y,w,r,k}=s;
 const dir=s.flip?-1:1,phase=t*2.5+s.x*.015,d=Math.min(page.w,page.h),ease=smooth(t/.46);
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
  if(train(k)||road(k)){
   const range=page.w+w*1.65;
   x=((x+w*.825+dir*t*page.w*(train(k)?.21:.16))%range+range)%range-w*.825;
   if(((train(k)&&page.bg==="railway")||(road(k)&&page.bg==="fork"))&&Math.abs(s.r)<.3){
    const lower=s.y>page.h*.57;
    const o=track(page,s.x,lower)-w*ratio(s)*.45;
    if(Math.abs(s.y-o)<d*.21){
     y+=ease*(track(page,x,lower)-w*ratio(s)*.45-s.y);
     r+=ease*(Math.atan((track(page,x+6,lower)-track(page,x-6,lower))/12)-r);
    }
   }
  }else if(free(k)){
   const minX=Math.min(s.x,w*.38),maxX=Math.max(s.x,page.w-w*.38);
   x+=ease*(clamp(s.x+dir*Math.sin(t*1.45)*Math.min(page.w*.25,d*.38),minX,maxX)-s.x);
   y+=ease*(clamp(s.y+Math.sin(phase)*d*(k==="bird"?.16:.1),Math.min(s.y,w*.3),Math.max(s.y,page.h-w*.3))-s.y);
   r+=ease*Math.cos(phase)*.19*dir;
  }else if(!still(k)){
   y-=Math.abs(Math.sin(t*3.6))*w*.27;x+=Math.sin(t*2)*w*.14;r+=Math.sin(t*3.6)*.14;
  }else r+=Math.sin(t*2)*.04;
 }
 if(burst>0&&burst<1){const b=Math.sin(burst*Math.PI);w*=1+.25*b;y-=s.w*.21*b;r+=Math.sin(burst*tau)*.32}
 return {...s,x,y,w,r};
}
const cutLayer=document.createElement("canvas");
function align(c,from,to){
 c.translate(to.x,to.y);c.rotate(to.r);
 const scale=to.w/from.w;c.scale(to.flip!==from.flip?-scale:scale,scale);
 c.rotate(-from.r);c.translate(-from.x,-from.y);
}
export function render(ctx,page,opts={}){
 const {w,h,items}=page, positions=new Map();
 ctx.clearRect(0,0,w,h);
 const separate=items.some(o=>o.k)&&items.some(o=>o.type==="erase");
 if(separate&&(cutLayer.width!==w||cutLayer.height!==h)){
  cutLayer.width=w;cutLayer.height=h;
 }
 const c=separate?cutLayer.getContext("2d"):ctx;
 const cuts=separate?items.map((o,i)=>({o,i})).filter(e=>e.o.type==="erase"):[];
 let layer,start;
 function flush(){
  if(!separate||start===undefined)return;
  for(const {i,o} of cuts){
   if(i<start)continue;
   if(!layer){paint(c,o);continue}
   const prior=o.poses?.find(p=>p.id===layer);
   if(prior){
    c.save();align(c,prior,positions.get(layer));paint(c,o);c.restore();
   }
  }
  ctx.drawImage(cutLayer,0,0,w,h);
 }
 for(let i=0;i<items.length;i++){
  const o=items[i];
  if(separate){
   if(o.type==="erase"){flush();start=undefined;continue}
   const target=o.k?o.id:o.on;
   if(start===undefined||layer!==target){
    flush();c.clearRect(0,0,w,h);layer=target;start=i;
   }
  }
  if(o.k){
   const pos=opts.time==null?o:pose(o,opts.time,page,(opts.time-(opts.bursts?.get(o.id)??-2))/.7);
   positions.set(o.id,pos);drawStamp(c,pos,opts.focus===o.id);
  }else if(o.on&&positions.has(o.on)&&opts.time!=null){
   const s=positions.get(o.on),orig=items.find(x=>x.id===o.on);
   c.save();align(c,orig,s);paint(c,o);c.restore();
  }else paint(c,o);
 }
 flush();
 return positions;
}
export function thumbnail(page,max=500){
 const c=document.createElement("canvas"),s=Math.min(1,max/Math.max(page.w,page.h));
 c.width=Math.round(page.w*s);c.height=Math.round(page.h*s);
 const g=c.getContext("2d");g.scale(s,s);
 render(g,page);g.globalCompositeOperation="destination-over";
 const b=document.createElement("canvas");b.width=c.width;b.height=c.height;const bg=b.getContext("2d");bg.scale(s,s);paper(bg,page);
 g.drawImage(b,0,0,page.w,page.h);
 return c;
}
