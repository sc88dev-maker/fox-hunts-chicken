import * as T from './three.module.js'
const canvas=document.createElement("canvas"),r=canvas.getContext("webgl2",{alpha:true,antialias:true})?new T.WebGLRenderer({canvas,antialias:true,alpha:true}):software(),s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.1,180),PI=Math.PI,O=0xff7906,K=0x201c26,W=0xfffafa,H=0xffffff,R=0xe32221,Y=0xffca00
document.body.append(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const mats={},sphere=new T.SphereGeometry(1,20,14)
function put(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
function group(p,x=0,y=0,z=0){return put(p,new T.Group,x,y,z)}
function mesh(p,g,a,...v){let m=put(p,new T.Mesh(g,mats[a]??=new T.MeshPhongMaterial({color:a,shininess:55,specular:0x545454})),...v);m.castShadow=true;return m}
function ball(p,a,x,y,z,w,h=w,d=w){let m=mesh(p,sphere,a,x,y,z);m.scale.set(w,h,d);return m}
function box(p,a,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),a,x,y,z)}
function cyl(p,a,x,y,z,w,h,b=w){return mesh(p,new T.CylinderGeometry(w,b,h,40),a,x,y,z)}
function cut(p,a,v,z,d=.02,b=.015){let sh=new T.Shape(v.map(([x,y])=>new T.Vector2(x,y)));return mesh(p,new T.ExtrudeGeometry(sh,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:3}),a,0,0,z)}
function line(p,a,pts,w){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),24,w,16),a,0,0,0)}
s.add(new T.HemisphereLight(0xfffaff,0xffe1dd,1.86))
let light=put(s,new T.DirectionalLight(0xfff5dd,2.12),-7,14,8);light.castShadow=true;Object.assign(light.shadow.camera,{left:-17,right:17,top:17,bottom:-17});light.shadow.mapSize.set(2048,2048);light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.025;light.shadow.bias=-.00018
put(s,new T.DirectionalLight(0xe3faff,1.55),4,5,-6)
let fox=group(s),f=group(fox),head=group(f,0,3.58,0),legs=[],arms=[]
let body=box(f,O,0,2.77,0,1.94,1.58,1),pos=body.geometry.attributes.position
for(let i=0;i<pos.count;i++)if(pos.getY(i)>0)pos.setX(i,pos.getX(i)*.79)
body.geometry.computeVertexNormals()
box(f,O,0,1.87,0,1.9,.20,.98)
let fur=[[0,3.55],[.32,3.48],[.53,3.3]]
for(let j=0;j<8;j++){let w=.61-j*j*.009;fur.push([w,3.18-j*.14],[w-.12,3.22-j*.14])}
cut(f,W,[...fur,[0,2.03],...fur.reverse().map(([x,y])=>[-x,y])],.501,.005,.001)
// Closed rings form the moulded hood, face print and tapered tail.
function loft(parent,color,rows,sample,n=64){
 const xyz=[],tri=[]
 rows.forEach((row,j)=>{
  for(let i=0;i<n;i++){
   xyz.push(...sample(row,i*2*PI/n,j))
   if(j){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    tri.push(a,b,a+n,b,b+n,a+n)}
  }
 })
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);g.computeVertexNormals()
 return mesh(parent,g,color,0,0,0)
}
const profile=[[0,0,0],[.001,.835,.89],[.045,.90,.949],[.17,.91,.96],[.45,.955,.96],[.68,.985,.96,.12],[.84,1,.965,.255],[.885,1,.96,.27],[.95,1,.97,.09],[1.05,1,.98,.28],[1.1,1,.99,.29],[1.19,.993,1,.12],[1.37,.968,.98],[1.56,.88,.885],[1.73,.73,.73],[1.845,.49,.51],[1.89,.29,.31],[1.9,0,0]]
function hood([y,w,d,tuft=0],t){
 let x=Math.sin(t),z=Math.cos(t),side=Math.exp(-((z-.32)**2)/.16)
 let bridge=Math.max(0,z)**10*Math.exp(-((y-1.22)**2)/.05)
 return [x*(w+side*tuft),y,z*d+bridge*.38]
}
loft(head,O,profile,hood,96)
// Paint follows the shell without a raised seam at the back.
const cheeks=new T.BufferGeometry(),paint=[],faces=[]
for(let j=0;j<=10;j++){
 for(let k=0;k<=64;k++){
  let t=(k/32-1)*(1.12+j*.035)
  let [x,y,z]=hood(profile[j],t)
  paint.push(x*1.009,y+.002,z*1.009)
  if(k&&j){let a=j*65+k;faces.push(a-66,a-65,a-1,a-65,a,a-1)}
 }
}
cheeks.setAttribute('position',new T.Float32BufferAttribute(paint,3));cheeks.setIndex(faces);cheeks.computeVertexNormals()
let coat=mesh(head,cheeks,W,0,0,0);coat.castShadow=false;coat.material=coat.material.clone();coat.material.polygonOffset=true;coat.material.polygonOffsetFactor=-1;coat.material.polygonOffsetUnits=-2
function patch([w,h,z],t){
 const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),.55)
 let x=w*pow(Math.sin(t))
 return [x,.607-h*pow(Math.cos(t)),z-.48*x*x]
}
loft(head,O,[[0,0,1],[.676,.434,1.003],[.649,.412,1.076],[.564,.341,1.079]],patch)
loft(head,Y,[[.565,.342,1.078],[.53,.318,1.067],[.41,.24,1.07],[0,0,1.073]],patch)
function ink(x,y){return [x,y,1.082-.48*x*x]}
line(head,K,[ink(-.255,.488),ink(-.112,.445),ink(.049,.441),ink(.21,.492),ink(.225,.542),ink(.17,.54),ink(.092,.46)],.017)
ball(head,0xe44036,.175,.506,1.075,.045,.025,.013)
loft(head,K,[[1.048,.04,.05],[1.08,.097,.088],[1.216,.175,.082],[1.262,.148,.067],[1.27,0,0]],([y,w,d],t)=>[w*Math.sin(t),y,1.352+d*Math.cos(t)],32)
for(let i of [-1,1]){
 loft(head,K,[[1.38,.71,.22,.12],[1.59,.667,.324,.183],[1.82,.724,.246,.156],[2.098,.843,.125,.09],[2.172,.864,.067,.056],[2.19,.87,0,0]],([y,x,w,d],t)=>[x*i+w*Math.sin(t),y,.02+d*Math.cos(t)],36)
 ball(head,K,i*.39,1.433,.889,.091,.115,.055).rotation.y=i*.49
 ball(head,W,i*.396,1.469,.939,.034,.039,.018)
 ball(head,K,...ink(i*.196,.73),.069,.09,.024)
 ball(head,W,i*.186,.751,1.093,.023)
 line(head,K,[ink(i*.105,.813),ink(i*.201,.802),ink(i*.321,.821)],.018)
 for(let j=0;j<3;j++)line(head,K,[ink(i*.224,.787-j*.023),ink(i*(.286+j*.025),.84-j*.046)],.011)
}
let spine=new T.CatmullRomCurve3([[0,1.94,-.4],[.04,1.88,-.89],[.16,1.45,-1.13],[.295,.92,-1.18],[.58,.64,-1.24],[1.08,.62,-1.26]].map(p=>new T.Vector3(...p)))
function brush(u,t){
 if(u===.75)u+=.046*Math.cos(9*t)
 let p=spine.getPointAt(u),axis=spine.getTangentAt(u)
 let side=new T.Vector3().crossVectors(axis,new T.Vector3(0,0,1)).normalize()
 let normal=new T.Vector3().crossVectors(side,axis)
 let radius=(.17+.172*Math.sin(u*PI))*Math.min(1,Math.pow((1-u)*3.6,.76))
 return p.addScaledVector(side,radius*Math.sin(t)).addScaledVector(normal,.85*radius*Math.cos(t)).toArray()
}
loft(f,O,[0,.06,.12,.18,.24,.3,.38,.46,.54,.61,.68,.75],brush,54)
loft(f,W,[.75,.81,.86,.91,.95,.98,1],brush,54)
for(let i of [-1,1]){
let leg=group(f,i*.485,1.36,0);legs.push(leg)
cyl(leg,O,0,0,0,.417,.922).rotation.z=PI/2
box(leg,O,0,-.295,0,.922,.58,.8);box(leg,K,0,-.89,0,.922,.61,.8);box(leg,K,0,-1.2,.108,.922,.32,1.016)
for(let y of [0,-.91])cyl(leg,0x131321,0,y,y?-.403:-.414,.257,.016).rotation.x=PI/2
let a=group(f,i*1.013,3.245,0);arms.push(a)
ball(a,O,0,0,0,.31)
line(a,O,[[0,0,0],[i*.23,-.635,.051],[i*.28,-1.001,.42]],.284)
let hand=group(a,i*.29,-1.28,.72)
grip(a,hand,K);if(i>0)hand.children[0].rotation.y=.39
if(i<0){
let sack=group(hand,-.22,0,0)
cyl(sack,0xc29a63,.12,0,0,.136,.61).rotation.z=PI/2
mesh(sack,new T.LatheGeometry([[0,-1.5],[.54,-1.5],[.68,-1.39],[.716,-1.07],[.65,-.76],[.47,-.54],[.22,-.29],[.13,0],[0,.04]].map(v=>new T.Vector2(...v)),40),0xc29a63,0,0,0)
}
}
let bird=group(s)
cyl(bird,H,0,.17,0,.39,.34);cyl(bird,H,0,.33,0,.43,.12)
ball(bird,H,0,.92,0,.51,.65,.77)
ball(bird,H,0,1.39,.537,.325,.63,.343).rotation.x=.42
ball(bird,H,0,1.795,.744,.302,.317,.32)
for(let i of [-1,1]){
ball(bird,H,i*.398,1,-.074,.164,.39,.51).rotation.x=.36
ball(bird,K,i*.279,1.824,.85,.042,.061,.06)}
for(let j=-1;j<=1;j++){
ball(bird,H,0,1.31+j*.125,-.716+j*.09,.23,.235,.39).rotation.x=.5
ball(bird,R,0,2.074-j*j*.05,.735+j*.148,.088,.156,.124)}
ball(bird,R,0,1.564,.985,.121,.171,.108)
cyl(bird,O,0,1.754,1.111,.01,.263,.146).rotation.x=PI/2
let stand=group(s),board=group(s)
function plate(p,w,d,a,h){
let base=box(p,a,0,-h/2-.14,0,w,h,d);base.receiveShadow=true
let studs=new T.InstancedMesh(new T.CylinderGeometry(.298,.298,.16,12),mats[a],w*d)
for(let i=0;i<w*d;i++)studs.setMatrixAt(i,new T.Matrix4().makeTranslation(i%w-w/2+.5,-.065,Math.floor(i/w)-d/2+.5))
studs.receiveShadow=studs.castShadow=true;p.add(studs)}
plate(stand,6,4,0x24334a,.36);plate(board,24,18,0x80cba4,.51)
const $=id=>document.getElementById(id),ui=(id,v)=>$(id).hidden=!v,clamp=T.MathUtils.clamp
function tone(freq){if(muted||!ctx||ctx.state!=='running')return;let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.1,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.22);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.23)}
// Closed, bevelled clamp with solid cuff and wrist pin
function grip(a,h,color,sleeve=O){
let x=h.position.x
ball(a,sleeve,x,-1,.42,.283,.23,.23)
cyl(a,color,x,-1.13,.55,.153,.43).rotation.x=-.82
let v=[]
for(let rad of [.33,.17])for(let j=0;j<=30;j++){
let t=-.82+4.78*(rad>.2?j:30-j)/30
v.push([rad*Math.cos(t),rad*Math.sin(t)])}
const claw=group(h);claw.rotation.y=PI/2
cut(claw,color,v,-.133,.266,.016)
}
const G=0x278a42,B=0x5494cf,D=0x472316,TAN=0xb57438,gray=0x858489
let farmer=group(s),farmerBody=group(farmer),boots=[],sleeves=[]
function copyPart(part,p,col){let m=part.clone();p.add(m);m.material=mats[col]??=new T.MeshPhongMaterial({color:col});return m}
copyPart(body,farmerBody,G)
box(farmerBody,B,0,1.875,0,1.9,.21,.99)
for(let i of [-1,1]){
let leg=group(farmerBody,i*.485,1.36,0);boots.push(leg)
legs[0].children.forEach((m,j)=>copyPart(m,leg,j<2?B:j<4?D:K))
let a=group(farmerBody,i*1.013,3.245,0);sleeves.push(a)
for(let m of arms[0].children.slice(0,2))copyPart(m,a,G)
let hand=group(a,i*.29,-1.28,.72);grip(a,hand,Y,G)
if(i>0){
a.rotation.x=-.74
let fork=group(hand);fork.rotation.order='ZXY';fork.rotation.z=-.24;fork.rotation.x=.74
hand.children[0].rotation.set(.74+PI/2,0,-.24,"ZXY")
cyl(fork,D,0,.36,0,.127,4.98)
for(let y of [2.22,2.68,3.12])box(fork,D,0,y,0,1.24,.13,.155)
for(let j=-1;j<=1;j++){line(fork,D,[[j*.6,2.2,0],[j*.6,3.45,0],[j*.6,3.98,.21]],.107);ball(fork,D,j*.6,3.98,.21,.107)}
}
let bib=group(farmerBody);bib.rotation.y=i===1?0:PI
cut(bib,B,[[-.91,2],[.91,2],[.59,3.03],[-.59,3.03]],.505)
for(let side of [-1,1]){
box(bib,B,side*.52,3.27,.529,.192,.56,.05).rotation.z=-side*.13
ball(bib,K,side*.49,3.01,.56,.106,.106,.032)
ball(bib,gray,side*.49,3.01,.59,.069,.069,.025)}
line(bib,0x254773,[[-.38,2.74,.55],[-.35,2.32,.55],[0,2.27,.55],[.35,2.32,.55],[.38,2.74,.55],[-.38,2.74,.55]],.018)
}
let face=group(farmerBody,0,3.55,0)
cyl(face,Y,0,.12,0,.43,.28);cyl(face,Y,0,.74,0,.69,1.12)
ball(face,gray,0,.417,.49,.622,.235,.24)
box(face,K,0,.79,.682,1.04,.05,.042)
for(let i of [-1,1]){
ball(face,K,i*.235,.8,.667,.215,.198,.05);ball(face,W,i*.235,.8,.703,.181,.158,.04)
ball(face,K,i*.216,.8,.74,.092,.106,.03);ball(face,W,i*.197,.835,.77,.025)
ball(face,gray,i*.155,.52,.724,.22,.08,.035).rotation.z=-i*.24
}
box(face,K,0,.409,.728,.355,.035,.025)
mesh(face,new T.LatheGeometry([[0,1.11],[1.22,1.11],[1.24,1.19],[.87,1.38],[.68,1.95],[.57,2],[0,2]].map(p=>new T.Vector2(...p)),40),TAN,0,0,0)
cyl(face,0x8a4924,0,1.46,0,.867,.136,.91)
ball(face,TAN,-.54,1.45,.726,.126)
const flock=Array.from({length:7},()=>{let m=bird.clone();s.add(m);m.scale.setScalar(.84);return m})
// Golden chicken: a single rigid, moulded gold figure with crest, wings,
 // curled tail and cylindrical stud base; no separate painted eyes or comb.
const golden=bird.clone()
s.add(golden);golden.scale.setScalar(.84)
const goldMaterial=new T.MeshPhongMaterial({color:0xe8b64b,shininess:100,specular:0xffe5a5})
golden.traverse(m=>{if(m.isMesh){if(m.material.color.getHex()===K)m.visible=false;else m.material=goldMaterial}})
golden.visible=false
let eggs=Array.from({length:5},()=>{
let e=group(s)
mesh(e,new T.LatheGeometry([[0,0],[.27,.034],[.405,.18],[.455,.44],[.408,.71],[.29,.96],[.16,1.09],[0,1.13]].map(p=>new T.Vector2(...p)),24),0xffeac5,0,0,0)
cyl(e,0xff9e27,0,.041,0,.58,.045);return e})
function marker(color,size){let m=mesh(s,new T.RingGeometry(size-.1,size,40),color,0,.06,0);m.rotation.x=-PI/2;m.castShadow=false;return m}
let mark=marker(Y,1.3),danger=marker(R,1.32),aimRing=marker(0x156d94,.82)
const goldRing=marker(0xffb300,1.06),boostRing=marker(0xffd13b,1.62)
goldRing.visible=boostRing.visible=false
let boost=0,nextGoldAt=Infinity
let state='home' ,score=0,goldScore=0,left=45,slip=0,phase=0,pace=0,muted=false,ctx,rot=0,down=false,last,follow=null,goal=new T.Vector3(),X=10,Z=7,records=[]
try{records=JSON.parse(localStorage.chase4||'[]').filter(Number.isInteger).slice(0,4)}catch{}
function fit(){
let a=innerWidth/innerHeight,portrait=a<=1,play=state!=='home'
r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight)
let h=play?Math.max(X<7?26:18,(X*2+5)/a):portrait?Math.max(11.6,7.4/a):Math.max(8.6,14/a)
let center=new T.Vector3(play?0:portrait?0:-h*a*.224,play?1.78:portrait?4.47:2.62,0)
c.position.copy(center).add(new T.Vector3(0,play?29:10,play?40:50));c.lookAt(center)
Object.assign(c,{left:-h*a/2,right:h*a/2,top:h/2,bottom:-h/2});c.updateProjectionMatrix();c.updateMatrixWorld()
stand.visible=bird.visible=!play;board.visible=play&&X>7;if(play)narrow.visible=X<7;farmer.visible=danger.visible=mark.visible=play
if(!play){
fox.position.set(-.6,0,0);bird.position.set(1.89,0,.65);bird.rotation.y=-.87;stand.rotation.y=-.16
for(let obj of [...flock,...eggs,aimRing,golden,goldRing,boostRing])obj.visible=false}}
window.onresize=fit;fit()
let narrow=group(s);plate(narrow,16,34,0x80cba4,.51);narrow.visible=false
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function place(m,x,z){m.visible=true;m.position.set(x,0,z);m.turn=0;m.dir=Math.random()*PI*2}
function scheduleGold(age){
 // First appearance is guaranteed within the first 5–10 seconds of active play.
 // Following captures, choose a later time; there is only one golden figure.
 const earliest=age===0?5:age+.75
 nextGoldAt=earliest<45?earliest+Math.random()*(age===0?5:Math.min(8,45-earliest)):Infinity
}
function spawnGold(age){
 if(golden.visible||age<nextGoldAt||age>=45)return
 let best=-1,point
 for(let j=0;j<80;j++){
  const q={x:(Math.random()*2-1)*(X-.5),z:(Math.random()*2-1)*(Z-.5)}
  const gap=Math.min(dist(q,fox.position)/3.8,dist(q,farmer.position)/3.8,
   ...[...flock,...eggs,golden].filter(m=>m.visible).map(m=>dist(q,m.position)/2.2))
  if(gap>best){best=gap;point=q}
  if(gap>=1)break
 }
 place(golden,point.x,point.z);nextGoldAt=Infinity
 goldRing.visible=true;goldRing.position.set(point.x,.065,point.z)
 tone(880)
}
function captureGold(age){
 if(!golden.visible)return
 golden.visible=false;goldRing.visible=false
 if(follow===golden){follow=null;goal.copy(fox.position)}
 goldScore++;boost=4;scheduleGold(age);tone(1047)
}
function powerStatus(){
 const active=state==='play'&&boost>0
 ui('power',active);ui('goldAlert',state==='play'&&golden.visible&&!active)
 if(active){$('boostTime').textContent=Math.ceil(boost);$('boostFill').style.transform='scaleX('+boost/4+')'}
 boostRing.visible=active
}
function refill(){
for(let m of flock)if(!m.visible){
let best=-1,bx,bz
for(let j=0;j<36;j++){
let p={x:(Math.random()*2-1)*X,z:(Math.random()*2-1)*Z}
let gap=Math.min(dist(p,fox.position)*.58,...[farmer,...flock,...eggs,golden].filter(k=>k.visible).map(k=>dist(p,k.position)))
if(gap>best){best=gap;bx=p.x;bz=p.z}}
place(m,bx,bz)}}
let coast=0,farmerSlip=0,trail=[],lastLayout=[]
try{let old=JSON.parse(localStorage.eggLayout);if(Array.isArray(old))lastLayout=old.filter(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.z))}catch{}
function replaceEgg(egg){
 let best,quality=-1
 for(let j=0;j<240;j++){
  const p={x:(Math.random()*2-1)*(X-.5),z:(Math.random()*2-1)*(Z-.5)}
  const gap=Math.min(dist(p,fox.position)/3,dist(p,farmer.position)/3,
   ...eggs.map(m=>dist(p,m.position)/(m===egg?4:3.2)),
   ...[...flock,golden].filter(m=>m.visible).map(m=>dist(p,m.position)/1.8))
  if(gap>quality){best=p;quality=gap}
  if(gap>=1)break
 }
 place(egg,best.x,best.z)
 lastLayout=eggs.map(({position:{x,z}})=>({x,z}))
 try{localStorage.eggLayout=JSON.stringify(lastLayout)}catch{}
}
function scatterEggs(){
 const points=[]
 for(let egg of eggs){
  let best,quality=-1
  for(let j=0;j<250;j++){
   const p={x:(2*Math.random()-1)*(X-.5),z:(2*Math.random()-1)*(Z-.5)}
   const gap=Math.min(dist(p,fox.position)/3,dist(p,farmer.position)/3,
    ...flock.map(m=>dist(p,m.position)/1.95),...points.map(v=>dist(p,v)/3.6),
    ...lastLayout.map(v=>dist(p,v)/1.45))
   if(gap>quality){quality=gap;best=p}
   if(gap>=1)break
  }
  points.push(best);place(egg,best.x,best.z)
 }
 lastLayout=points
 try{localStorage.eggLayout=JSON.stringify(points)}catch{}
}
function pursue(p,age,dt){
 const q=farmer.position
 trail.push({x:p.x,z:p.z,t:age})
 // A close pursuer reacts late and needs room to turn.
 const delay=dist(q,p)<5?.34:.14
 while(trail.length>1&&trail[1].t<=age-delay)trail.shift()
 let step=0
 if(farmerSlip>0){
  farmerSlip=Math.max(0,farmerSlip-dt)
  if(farmerSlip<1e-8)farmerSlip=0
  trail.splice(0,trail.length-1)
 }else if(age>=1){
  let v=dist(q,trail[0])<.25?p:trail[0],yaw=farmer.rotation.y
  let diff=Math.atan2(v.x-q.x,v.z-q.z)-yaw
  let limit=(dist(q,p)<6?3.3:4.6)*dt
  if(coast>0)coast=Math.max(0,coast-dt)
  else yaw+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-limit,limit)
  farmer.rotation.y=yaw
  step=(2.32+age*.042)*dt
  q.x=clamp(q.x+Math.sin(yaw)*step,-X,X)
  q.z=clamp(q.z+Math.cos(yaw)*step,-Z,Z)
  for(let egg of eggs)if(egg.visible&&dist(q,egg.position)<.92){
   replaceEgg(egg);coast=0;farmerSlip=1;tone(143);break
  }
 }
 pace+=step*2.52
 const fall=Math.min(1,(1-farmerSlip)*6,farmerSlip*5)
 const kick=fall*Math.sin(farmerSlip*22)
 farmerBody.rotation.x=-1.43*fall
 farmerBody.position.set(0,1.22*fall,1.55*fall)
 let march=farmerSlip?kick*.57:step?Math.sin(pace)*.39:0
 boots[0].rotation.x=march-.39*fall;boots[1].rotation.x=-march-.39*fall
 sleeves[0].rotation.x=-march-.78*fall;sleeves[1].rotation.x=-.74-.42*fall+.18*kick
 return !farmerSlip&&dist(p,q)<1.85
}

function start(){
let vertical=innerWidth<innerHeight
X=vertical?6.5:10;Z=vertical?15:7
score=goldScore=slip=phase=pace=boost=0;left=45;follow=null;golden.visible=goldRing.visible=boostRing.visible=false;scheduleGold(0);powerStatus()
fox.position.set(-X*.54,0,Z*.46);fox.rotation.y=1.94;goal.copy(fox.position)
farmer.position.set(X*.74,0,-Z*(vertical?.48:.72));farmer.rotation.y=-.93
f.rotation.set(0,0,0);f.position.set(0,0,0);head.rotation.y=0
;[[-.84,-.78],[-.33,-.42],[.25,-.84],[.87,.09],[.56,.81],[.03,.32],[-.91,-.13]].forEach(([x,z],i)=>place(flock[i],x*X,z*Z))
scatterEggs();coast=0;farmerSlip=0;trail=[];farmerBody.rotation.x=0;farmerBody.position.set(0,0,0)
$('num').textContent=0;$('time').textContent=45
}
function totalScore(){return score+goldScore}
function menu(mode,reason){
state=mode;powerStatus();down=false;ui('menu',true);ui('hud',false);ui('pause',false);ui('hint',false);ui('ranks',mode==='end')
$('menu').className=mode;$('title').textContent=reason
$('info').textContent='白雞 '+score+' 隻　｜　金雞 '+goldScore+' 隻\n本局合計 '+totalScore()+' 隻'
$('go').textContent=mode==='pause'?'▶　繼續遊戲':'↻　再玩一次'
if(mode==='end'){
records=[...records,totalScore()].sort((a,b)=>b-a).slice(0,4)
try{localStorage.chase4=JSON.stringify(records)}catch{}
$('ranks').innerHTML='本機排行榜（總捕獲數）'+records.map((v,i)=>'<div>第 '+(i+1)+' 名 <b>'+v+' 隻</b></div>').join('')
tone(165)}}
// Use an ordinary, preloaded audio element and static AAC/MP3 files.
const music=$('bgmusic')
let mediaAttempt=0,mediaPending=false,mediaError=false,mediaPlaying=false
function soundStatus(){
 const button=$('sound'),playing=mediaPlaying&&!music.paused&&!muted
 button.textContent=muted?'×':playing?'♫':'♪'
 button.setAttribute('aria-pressed',String(playing))
 const label=muted?'開啟音樂與音效':playing?'關閉音樂與音效':'點擊開啟音樂與音效'
 button.setAttribute('aria-label',label);button.title=label
 $('audioNotice').hidden=!mediaError||muted
}
music.addEventListener('playing',()=>{if(muted||document.hidden){music.pause();return}mediaPlaying=true;mediaError=false;mediaPending=false;soundStatus()})
music.addEventListener('pause',()=>{mediaPlaying=false;soundStatus()})
music.addEventListener('error',()=>{mediaError=true;mediaPending=false;mediaPlaying=false;soundStatus()})
function enableAudio(){
 if(muted||document.hidden)return
 // iOS: request the playback session before directly invoking play() in a click.
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 if(music.paused&&!mediaPending){
  const attempt=++mediaAttempt
  mediaPending=true;mediaError=false
  try{
   Promise.resolve(music.play()).then(()=>{
    if(attempt!==mediaAttempt)return
    mediaPending=false
    if(muted||document.hidden){music.pause();return}
    mediaPlaying=!music.paused;mediaError=music.paused;soundStatus()
   }).catch(()=>{
    if(attempt!==mediaAttempt)return
    mediaPending=false;mediaPlaying=false;mediaError=true;soundStatus()
   })
  }catch{mediaPending=false;mediaError=true;soundStatus()}
 }
 try{
  const AudioCtor=window.AudioContext||window.webkitAudioContext
  if(AudioCtor){ctx??=new AudioCtor();if(ctx.state!=='running')Promise.resolve(ctx.resume()).catch(()=>{})}
 }catch{}
 soundStatus()
}
function silenceAudio(){
 mediaAttempt++;mediaPending=false;mediaPlaying=false;mediaError=false
 music.pause()
 try{if(ctx&&ctx.state==='running')Promise.resolve(ctx.suspend()).catch(()=>{})}catch{}
 soundStatus()
}
soundStatus()
$('sound').onclick=()=>{
 if(!muted&&(mediaPlaying||mediaPending)){muted=true;silenceAudio()}
 else{muted=false;enableAudio();tone(660)}
}
$('pause').onclick=()=>menu('pause','暫停中')
document.onvisibilitychange=()=>{if(document.hidden){if(state==='play')$('pause').onclick();silenceAudio()}else soundStatus()}
$('go').onclick=()=>{enableAudio();if(state==='home')$('rules').showModal();else begin()}
$('ready').onclick=()=>{$('rules').close();begin()}
$('back').onclick=()=>$('rules').close()
function begin(){
enableAudio();tone(550)
if(state!=='pause')start()
state='play';powerStatus();previous=performance.now();fit();ui('menu',false);ui('hud',true);ui('pause',true)}
let ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),el=r.domElement
function aim(e){
if(state!=='play')return
let nearest=Math.max(23,innerHeight*1.03/(2*c.top));follow=null
for(let m of [...flock,golden])if(m.visible){
let v=m.position.clone();v.y+=.82;v.project(c)
let d=Math.hypot((v.x+1)*innerWidth/2-e.clientX,(1-v.y)*innerHeight/2-e.clientY)
if(d<nearest){nearest=d;follow=m}}
ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},c);ray.ray.intersectPlane(ground,goal)
goal.set(clamp(goal.x,-X,X),0,clamp(goal.z,-Z,Z))}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);down=true;last=e.clientX;aim(e)}
el.onpointermove=e=>{if(!down)return;if(state==='home')rot+=(e.clientX-last)*.013;else aim(e);last=e.clientX}
el.addEventListener("click",enableAudio);el.onlostpointercapture=()=>down=false
function move(m,to,speed,dt){
let p=m.position,d=dist(p,to)
if(d<.015)return 0
let turn=Math.atan2(to.x-p.x,to.z-p.z)-m.rotation.y
m.rotation.y+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-dt*14,dt*14)
let step=Math.min(d,speed*dt);p.x+=(to.x-p.x)*step/d;p.z+=(to.z-p.z)*step/d;return step}
function simulate(dt){
left=Math.max(0,left-dt)
let p=fox.position,age=45-left
if(!left)return menu('end','時間到！')
if(pursue(p,age,dt))return menu('end','被農夫抓到了！')
spawnGold(age)
for(let m of [...flock,golden])if(m.visible){
let q=m.position
if((m.turn-=dt)<=0){
m.turn=.6+Math.random()*1.25
m.dir=dist(p,q)<4.2?Math.atan2(q.x-p.x,q.z-p.z)+(Math.random()-.5)*1.5:m.dir+(Math.random()-.5)*3.5}
let speed=dist(p,q)<4.2?2.9:1.18
q.x+=Math.sin(m.dir)*dt*speed;q.z+=Math.cos(m.dir)*dt*speed
if(Math.abs(q.x)>X)m.dir=-m.dir
if(Math.abs(q.z)>Z)m.dir=PI-m.dir
q.x=clamp(q.x,-X,X);q.z=clamp(q.z,-Z,Z)
q.y=.19*Math.abs(Math.sin(age*8+m.id));m.rotation.y=m.dir}
if(follow)goal.set(follow.position.x,0,follow.position.z)
if(!slip&&age>1&&!farmerSlip&&!coast&&dist(p,farmer.position)<4.6&&dist(goal,p)>.3){
 const yaw=farmer.rotation.y,bearing=Math.atan2(p.x-farmer.position.x,p.z-farmer.position.z),heading=Math.atan2(goal.x-p.x,goal.z-p.z)
 if(Math.cos(bearing-yaw)>.98&&Math.cos(heading-yaw)<.38)coast=2.7/(2.32+age*.042)
}
// Account for the precise expiry when it falls partway through a physics step.
let speed=7.55*(1+Math.min(boost,dt)/dt)
let step=slip?0:move(fox,goal,speed,dt)
boost=Math.max(0,boost-dt);if(boost<1e-8)boost=0
phase+=step*2.52
if(slip>0)slip=Math.max(0,slip-dt)
else if(step)for(let egg of eggs)if(egg.visible&&dist(p,egg.position)<.92){
replaceEgg(egg);slip=2;tone(222);break}
if(!slip){
if(golden.visible&&dist(p,golden.position)<1.49)captureGold(age)
for(let m of flock)if(m.visible&&dist(p,m.position)<1.49){
m.visible=false;score++;tone(570+score%6*75)
if(m===follow){follow=null;goal.copy(p)}
if(flock.filter(k=>k.visible).length===2){refill();break}}}
let fall=Math.min(1,(2-slip)*5,slip*4),kick=Math.sin(slip*17)*fall
f.rotation.x=-fall*1.44;f.position.y=fall*1.22;f.position.z=fall*1.5
let walk=slip?kick*.56:step?Math.sin(phase)*.43:0
legs[0].rotation.x=walk-.39*fall;legs[1].rotation.x=-walk-.39*fall
arms[0].rotation.x=-.28-walk*.35-.42*fall;arms[1].rotation.x=walk-.32-.65*fall
mark.position.set(p.x,.06,p.z);danger.position.set(farmer.position.x,.06,farmer.position.z)
if(golden.visible)goldRing.position.set(golden.position.x,.067,golden.position.z)
boostRing.position.set(p.x,.068,p.z)
boostRing.scale.setScalar(1+.045*Math.sin(age*15))
aimRing.visible=dist(p,goal)>.5;aimRing.position.set(goal.x,.055,goal.z)
}
let previous=0
function frame(t){
requestAnimationFrame(frame)
let elapsed=Math.max(0,(t-previous)/1000);previous=t
if(state==='play'){
while(elapsed>0&&state==='play'){let dt=Math.min(1/60,elapsed);simulate(dt);elapsed-=dt}
if(state==='play'){
$('time').textContent=Math.ceil(left);$('num').textContent=totalScore();powerStatus()
ui('hint',slip>0||farmerSlip>0||left>41)
$('hint').textContent=slip?'踩到蛋了！ '+slip.toFixed(1)+' 秒後起身':farmerSlip?'農夫滑倒了！ 快跑！':'點白雞追捕，蛋前急轉甩開農夫'}}
else if(state==='home'){
fox.rotation.y=.27+rot+.095*Math.sin(t*.001);head.rotation.y=.15*Math.sin(t*.0015)
arms[0].rotation.x=-.28;arms[1].rotation.x=-1.22+.22*Math.sin(t*.003)}
else return
r.render(s,c)}
requestAnimationFrame(frame)
function software(){
let el=document.createElement('canvas'),ctx=el.getContext('2d'),w,h,img,zbuf
return {domElement:el,shadowMap:{},setPixelRatio(){},setSize(x,y){
let scale=Math.min(1.6,990/Math.max(x,y));w=el.width=Math.round(x*scale);h=el.height=Math.round(y*scale);el.style.width=x+'px';el.style.height=y+'px';img=ctx.createImageData(w,h);zbuf=new Float32Array(w*h)
},render(scene,cam){
scene.updateMatrixWorld();cam.updateMatrixWorld()
let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),v=new T.Vector3(),n=new T.Vector3(),pixels=img.data
zbuf.fill(2);pixels.fill(0)
scene.traverseVisible(m=>{
if(!m.isMesh)return
let g=m.geometry,p=g.attributes.position,norm=g.attributes.normal,idx=g.index?.array,count=idx?.length||p.count,color=m.material.color.clone().convertLinearToSRGB(),rr=color.r*255,gg=color.g*255,bb=color.b*255,pts=new Float32Array(p.count*4),mat=new T.Matrix4(),mw=new T.Matrix4()
for(let k=0;k<(m.isInstancedMesh?m.count:1);k++){
if(m.isInstancedMesh){m.getMatrixAt(k,mw);mw.premultiply(m.matrixWorld)}else mw.copy(m.matrixWorld)
mat.multiplyMatrices(vp,mw)
let normal=new T.Matrix3().getNormalMatrix(mw)
for(let i=0;i<p.count;i++){
v.fromBufferAttribute(p,i).applyMatrix4(mat);n.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
let j=i*4;pts[j]=(v.x+1)*w*.5;pts[j+1]=(1-v.y)*h*.5;pts[j+2]=v.z;pts[j+3]=.64+.41*Math.max(0,-.4*n.x+.74*n.y+.54*n.z)+.13*n.y+.45*Math.pow(Math.max(0,-.24*n.x+.56*n.y+.79*n.z),48)}
for(let i=0;i<count;i+=3){
let a=4*(idx?idx[i]:i),b=4*(idx?idx[i+1]:i+1),d=4*(idx?idx[i+2]:i+2),x=pts[a],y=pts[a+1],u=pts[b]-x,l=pts[b+1]-y,e=pts[d]-x,j=pts[d+1]-y,det=u*j-e*l
if(det>=0)continue
let x0=Math.max(0,Math.ceil(x+Math.min(0,u,e))),x1=Math.min(w-1,x+Math.max(0,u,e)),y1=Math.min(h-1,y+Math.max(0,l,j))
for(let py=Math.max(0,Math.ceil(y+Math.min(0,l,j)));py<=y1;py++)for(let px=x0;px<=x1;px++){
let B=((px-x)*j-(py-y)*e)/det,D=((py-y)*u-(px-x)*l)/det,A=1-B-D
if(A<-.00001||B<-.00001||D<-.00001)continue
let z=A*pts[a+2]+B*pts[b+2]+D*pts[d+2],q=py*w+px
if(z>=zbuf[q])continue
zbuf[q]=z;q*=4;let F=A*pts[a+3]+B*pts[b+3]+D*pts[d+3],spec=Math.max(0,F-1.1)*270
pixels[q]=rr*F+spec;pixels[q+1]=gg*F+spec;pixels[q+2]=bb*F+spec;pixels[q+3]=255
}
}
}
});ctx.putImageData(img,0,0)
}}
}
