import {render,paint,hits,star,clamp} from "./paint.js?v=3";
import {fx} from "./sound.js";

// Animate the transparent ink layer only. The scenery stays behind the eraser.
export function perform(canvas,page,onEnd){
 const g=canvas.getContext("2d"),stamped=page.items.some(o=>o.k);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let start=performance.now(),frame=0,previous=-1000,t=0,positions=new Map(),done=false;
 const bursts=new Map(),parts=[];
 let cost=0;
 if(!stamped)for(const item of page.items){
  const n=Math.max(4,item.pts.length);parts.push({item,start:cost,n});cost+=n;
 }
 let step=0;
 const duration=clamp(cost/132,1.25,10);
 const layer=document.createElement("canvas");layer.width=canvas.width;layer.height=canvas.height;
 const fixed=layer.getContext("2d");fixed.scale(canvas.width/page.w,canvas.height/page.h);
 function animate(now){
  if(done)return;
  frame=requestAnimationFrame(animate);
  if(now-previous<32)return;
  previous=now;t=(now-start)/1000;
  if(stamped)positions=render(g,page,{time:t,bursts});
  else{
   const at=Math.min(cost,t/duration*cost);
   while(step<parts.length&&at>=parts[step].start+parts[step].n){paint(fixed,parts[step].item);step++}
   g.clearRect(0,0,page.w,page.h);g.drawImage(layer,0,0,page.w,page.h);
   if(step<parts.length){
    const {item,start:offset,n}=parts[step],count=Math.min(item.pts.length,1+Math.floor(item.pts.length*(at-offset)/n));
    paint(g,item,count);
    if(!reduced){
     const [x,y]=item.pts[count-1];g.fillStyle="#ffd135";star(g,x,y,page.w*.013,t*5);
    }
   }
   if(t>duration+1.4){stop();onEnd();return}
  }
  for(let i=partsFx.length-1;i>=0;i--){
   const p=partsFx[i],d=(t-p.t)/.66;
   if(d>1){partsFx.splice(i,1);continue}
   g.save();g.globalAlpha=1-d;
   for(let j=0;j<9;j++){
    const a=j*2.4,dist=p.r*(.4+d*.56);
    g.fillStyle=["#ffb429","#32cebc","#ff779e","#46aeff"][j%4];
    star(g,p.x+Math.cos(a)*dist,p.y+Math.sin(a)*dist-dist*d*.2,p.r*.092*(1+d),a+t*4);
   }
   g.restore()
  }
 }
 const partsFx=[];
 function tap(e){
  const b=canvas.getBoundingClientRect(),p=[(e.clientX-b.left)*page.w/b.width,(e.clientY-b.top)*page.h/b.height];
  const s=[...positions.values()].reverse().find(o=>hits(o,p,6,true));
  if(s)bursts.set(s.id,t);
  fx(s?.k||"tap");
  partsFx.push({x:p[0],y:p[1],t,r:s?.w||Math.min(page.w,page.h)*.14});
 }
 function stop(){
  done=true;cancelAnimationFrame(frame);canvas.removeEventListener("pointerdown",tap);
  layer.width=layer.height=1;render(g,page);
 }
 canvas.addEventListener("pointerdown",tap);
 animate(start);
 return stop;
}
