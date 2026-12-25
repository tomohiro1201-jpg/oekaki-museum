// Each example is ordinary artwork, so a child can add to it or replay it.
const mark = (id,k,x,y,w,r=0,flip=false) => ({id,k,x,y,w,r,flip});
const line = (color,size,pts,type="crayon") => ({type,color,size,pts});
const yellow="#ffcf24",pink="#f56ca9",red="#f3474e",orange="#ff832c",leaf="#14ad77",green="#8aca35",sky="#19c4dd",white="#ffffff";
const ring = (x,y,r) => [
 [x,y-r],[x+r*.65,y-r],[x+r*1.07,y-r*.44],[x+r,y+r*.32],[x+r*.68,y+r*.91],
 [x-r*.08,y+r*1.06],[x-r*.8,y+r*.77],[x-r*1.06,y+r*.1],[x-r*.88,y-r*.6],
 [x-r*.35,y-r*1.02],[x+r*.09,y-r]
];
const bubble = (x,y,r) => [
 line(white,Math.ceil(r*.2),ring(x,y,r)),
 line(sky,Math.ceil(r*.14),[[x+r*.6,y+r*.14],[x+r*.47,y+r*.49],[x+r*.02,y+r*.62]]),
 line(white,Math.ceil(r*.31),[[x-r*.42,y-r*.38]],"pen")
];
const glint = (x,y,r) => [
 line(yellow,r*.29,[[x-r,y+1],[x+r,y-1]]),
 line(yellow,r*.31,[[x-2,y-r],[x+1,y+r]])
];
const sea = [
 // Two round trails of bubbles meet below a hand-drawn heart.
 ...bubble(594,315,21), ...bubble(534,249,36), ...bubble(578,161,14),
 ...bubble(864,394,18), ...bubble(905,325,30), ...bubble(877,235,13),
 line(pink,43,[[708,224],[674,191],[668,174],[680,167],[727,212],[763,168],[774,178],[743,222],[709,250]]),
 line(red,19,[[710,276],[643,211],[630,163],[655,135],[682,133],[708,164],[737,132],[771,128],[801,153],[795,196],[756,238],[705,277]]),
 line(orange,13,[[600,99],[579,73]]),line(orange,12,[[703,79],[703,50]]),line(orange,14,[[818,97],[844,71]]),
 ...glint(224,116,24),...glint(1047,241,33),...glint(719,692,23),
 line(white,12,[[68,482],[105,479],[127,465]]),line(white,13,[[105,525],[160,507]]),
 ...bubble(1259,582,25),...bubble(1295,501,13),
 line(leaf,25,[[1023,953],[997,887],[1006,833],[986,773]]),
 line(green,18,[[1020,946],[1045,897],[1042,842],[1074,793]]),
 line(leaf,19,[[1015,949],[979,928],[937,864]]),
 line(pink,19,[[712,918],[728,863],[720,826],[743,780]]),
 line(pink,17,[[723,853],[676,831],[662,798]]),line(pink,14,[[725,880],[762,853],[764,828]]),
 line(yellow,37,[[348,961],[449,981],[552,944],[635,981],[781,1016],[903,1017],[981,995]],"stars"),
 mark("ocean-baby","turtle",337,221,211,-.13),
 mark("ocean-turtle","turtle",432,525,477,-.11),
 mark("ocean-whale","whale",984,540,449,-.09),
 mark("ocean-small","fish",904,804,126,-.18),
 mark("ocean-fish","fish",443,787,193,-.14)
];

function sun(){
 const items=[];
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6+.08, r=[108,124,102,118][i%4];
  items.push(line(orange,15,[[144+84*Math.cos(a),156+84*Math.sin(a)],[143+r*Math.cos(a),155+r*Math.sin(a)]]));
 }
 items.push(line(yellow,30,ring(143,156,49)),line(yellow,66,[[136,150],[146,159]]),
  line("#9e5b38",12,[[124,142],[124,149]],"pen"),line("#9e5b38",12,[[163,142],[164,149]],"pen"),
  line("#9e5b38",9,[[122,167],[131,180],[144,184],[159,180],[165,168]],"pen"),
  line(pink,10,[[104,161],[111,160]]),line(pink,10,[[178,161],[184,161]]));
 return items;
}

function arch(){
 return [red,orange,yellow,green,sky,"#2281ea","#9356ce"].map((color,i)=>{
  const rx=413-22*i,ry=320-22*i;
  const pts=Array.from({length:24},(_,j)=>{
   const t=Math.PI*(1-j/23);
   return [Math.round(819+rx*Math.cos(t)+3*Math.sin(i+j*.8)),Math.round(386-ry*Math.sin(t)+4*Math.cos(j*1.3+i))];
  });
  return line(color,26,pts);
 });
}

const grass = (x,y,s) => [
 line(leaf,14,[[x-43*s,y-44*s],[x-14*s,y-24*s],[x,y]]),
 line(green,16,[[x-3*s,y-70*s],[x-11*s,y-35*s],[x,y]]),
 line(leaf,14,[[x,y],[x+17*s,y-45*s],[x+43*s,y-67*s]])
];
const railway = [
 ...arch(),...sun(),
 line(white,47,[[1090,391],[1125,378],[1142,330],[1177,343],[1204,328],[1235,377],[1271,384],[1244,403],[1137,406],[1115,386],[1162,371],[1211,388]]),
 line(white,48,[[414,385],[439,367],[467,341],[491,343],[522,377],[557,371],[563,394],[480,399],[447,388],[477,365],[517,390]]),
 ...glint(940,354,25), ...glint(1347,244,20),
 line(orange,40,[[1030,481],[1077,454],[1131,453],[1183,472],[1243,486],[1301,461]],"stars"),
 line(orange,13,[[488,456],[536,465]]),line(orange,14,[[472,492],[523,502]]),
 ...grass(280,950,.95),...grass(688,1004,1.3),...grass(995,981,.8),...grass(1323,992,1.15),
 mark("sunny-bird","bird",358,164,196,-.17),
 mark("sunny-baby","bird",1252,130,139,.19,true),
 mark("sunny-steam","steam",785,533,495,.286),
 mark("sunny-left","flower",157,886,206,-.06),
 mark("sunny-right","flower",858,921,217,.14),
 mark("sunny-bud","flower",1140,955,166,-.16)
];

export const examples=[
 {title:"うみの ともだち",page:{w:1440,h:1080,bg:"sea",items:sea}},
 {title:"にじいろ きかんしゃ",page:{w:1440,h:1080,bg:"railway",items:railway}}
];
