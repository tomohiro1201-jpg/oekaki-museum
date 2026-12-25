// Short, locally generated sound effects. No audio permissions are required.
let ctx,enabled=true,last=0;
export function mute(){enabled=!enabled;return enabled}
export function ready(){
 if(!enabled)return;
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume().catch(()=>{})}catch{}
}
export function fx(kind){
 if(!enabled)return;
 ready();if(!ctx||ctx.currentTime-last<.035)return;
 last=ctx.currentTime;
 function chirp(a,b,t,d,vol=.045,type="sine"){
  const start=ctx.currentTime+t;
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(a,start);osc.frequency.exponentialRampToValueAtTime(b,start+d);
  gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(vol,start+.01);gain.gain.exponentialRampToValueAtTime(.0001,start+d);
  osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+d+.02);
 }
 if(["train","express","yellowTrain","steam","localTrain"].includes(kind)){
  chirp(465,463,0,.43,.06,"triangle");chirp(604,599,0,.45,.05)
 }else if(["firetruck","ambulance","police"].includes(kind)){
  chirp(620,820,0,.2);chirp(820,560,.15,.24)
 }else if(["dump","excavator","bus"].includes(kind)){
  chirp(310,300,0,.13,.054,"triangle");chirp(305,268,.12,.19,.05,"triangle")
 }else if(kind==="bird"||kind==="dolphin"){
  chirp(1320,2400,0,.13,.035);chirp(2050,1170,.09,.12,.03)
 }else if(kind==="cat"||kind==="whale"){
  chirp(315,646,0,.14);chirp(643,218,.09,.36)
 }else if(kind==="dog"){
  chirp(510,130,0,.125,.065,"triangle");chirp(470,120,.15,.155,.05,"triangle")
 }else if(kind==="done"){
  chirp(890,910,0,.38);chirp(1310,1330,.06,.42,.032)
 }else if(kind==="tap"){chirp(520,340,0,.078,.033)}
 else {chirp(360,830,0,.125,.059);chirp(520,1280,.09,.15,.04)}
}
