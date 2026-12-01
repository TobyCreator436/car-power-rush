import * as THREE from 'three';

(() => {
"use strict";
const $=id=>document.getElementById(id);
const cars=[
{id:"starter",name:"Starter Coupe",emoji:"🏎️",base:120,price:0,wins:0,color:0xff713b},
{id:"street",name:"Street Racer",emoji:"🚗",base:190,price:450,wins:2,color:0x21a7ff},
{id:"muscle",name:"Muscle Beast",emoji:"🚙",base:310,price:1000,wins:5,color:0x9b59ff},
{id:"rally",name:"Rally Rocket",emoji:"🚕",base:470,price:2200,wins:9,color:0xffd166},
{id:"super",name:"Supercar X",emoji:"🏎️",base:700,price:4200,wins:14,color:0xeeeeee},
{id:"hyper",name:"Hyper Nova",emoji:"🚓",base:1050,price:7500,wins:20,color:0x21d6a5},
{id:"legend",name:"Legend GT",emoji:"🚘",base:1550,price:12000,wins:28,color:0xff3158},
{id:"phantom",name:"Phantom V12",emoji:"🚀",base:2300,price:20000,wins:38,color:0x8c9aaa}
];
const KEY="carPowerRush_v1";
const fresh=()=>({coins:250,wins:0,owned:["starter"],selected:"starter",levels:{starter:0},sound:true,motion:false});
let state=(()=>{try{return {...fresh(),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return fresh()}})();
if(!Array.isArray(state.owned)||!state.owned.includes("starter"))state.owned=["starter"];
state.levels=state.levels||{};
let busy=false,toastTimer,audioCtx=null;
const car=id=>cars.find(c=>c.id===id)||cars[0];
const power=c=>Math.round(c.base*(1+(state.levels[c.id]||0)*.22));
const cost=c=>Math.round(50*Math.pow(1.55,state.levels[c.id]||0)*(c.base/120));
const best=()=>Math.max(...state.owned.map(id=>power(car(id))));
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200)}
function tone(freq=440,dur=.1,type="sine",vol=.06){if(!state.sound)return;try{audioCtx=audioCtx||new AudioContext();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur)}catch{}}
function noise(dur=.35,vol=.08){if(!state.sound)return;try{audioCtx=audioCtx||new AudioContext();const n=Math.floor(audioCtx.sampleRate*dur),b=audioCtx.createBuffer(1,n,audioCtx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.4);const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(audioCtx.destination);s.start()}catch{}}
function renderHome(){$("coins").textContent=state.coins.toLocaleString();$("wins").textContent=state.wins;$("owned").textContent=state.owned.length;$("best").textContent=best().toLocaleString()}
function renderGarage(){
 const c=car(state.selected),own=state.owned.includes(c.id),lvl=state.levels[c.id]||0,price=cost(c);
 const specs=$("spec-grid"),actions=$("upgrade");
 $("car-emoji").textContent=own?c.emoji:"❔";
 $("car-status").textContent=own?"YOUR ACTIVE VEHICLE":"VEHICLE LOCKED";
 $("car-name").textContent=own?c.name:"???";
 $("car-power").textContent=own?power(c).toLocaleString()+" HP":"???";
 $("car-speed").textContent=own?Math.round(180+(c.base-120)*.075)+" KM/H":"???";
 $("car-handling").textContent=own?Math.max(45,Math.min(99,Math.round(72+(c.base-120)*.012)))+" / 100":"???";
 $("car-accel").textContent=own?Math.max(2.8,(8.4-c.base/380)).toFixed(1)+" SEC":"???";
 specs.classList.toggle("specs-hidden",!own);
 $("cost").textContent=price.toLocaleString();
 $("collection").textContent=`${state.owned.length} / ${cars.length} OWNED`;
 $("upgrade-note").textContent=own
  ? (state.coins<price?`You need ${(price-state.coins).toLocaleString()} more coins.`:`Engine level ${lvl} · +22% power per upgrade`)
  : `🔒 ${c.wins} WINS  ·  🪙 ${c.price.toLocaleString()}  ·  ${state.wins<c.wins?"MORE WINS REQUIRED":state.coins<c.price?"NOT ENOUGH COINS":"READY TO UNLOCK"}`;
 if(own){
  actions.disabled=state.coins<price;
  actions.innerHTML=`UPGRADE · 🪙 <span id="cost">${price.toLocaleString()}</span>`;
  actions.dataset.action="upgrade";
 }else{
  const ready=state.wins>=c.wins&&state.coins>=c.price;
  actions.disabled=!ready;
  actions.textContent=ready?`UNLOCK CAR · 🪙 ${c.price.toLocaleString()}`:`LOCKED · 🪙 ${c.price.toLocaleString()}`;
  actions.dataset.action="unlock";
 }
 $("car-list").innerHTML="";
 cars.forEach(item=>{
  const isOwned=state.owned.includes(item.id),selected=state.selected===item.id;
  const b=document.createElement("button");
  b.className="car-item"+(selected?" selected":"")+(isOwned?"":" locked");
  b.setAttribute("aria-label",isOwned?item.name:`Locked car, ${item.price} coins`);
  b.innerHTML=`<span class="car-thumb">${isOwned?item.emoji:"🔒"}</span><b>${isOwned?item.name:"???"}</b><small>${isOwned?power(item).toLocaleString()+" HP":`🪙 ${item.price.toLocaleString()} · ${item.wins} WINS`}</small>`;
  b.addEventListener("click",()=>{
   state.selected=item.id;save();renderGarage();tone(isOwned?540:260,.09);
  });
  $("car-list").appendChild(b);
 });
}
function renderAll(){renderHome();renderGarage()}
function screen(id){document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.go===id));if(id==="garage")renderGarage();if(id==="race")initWorld();if(id==="home")renderHome()}
function rivalPower(){return Math.max(80,Math.round(100+state.wins*35+Math.floor(state.wins/5)*25))}
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{screen(b.dataset.go);tone(400)}));
$("upgrade").addEventListener("click",()=>{
 const c=car(state.selected);
 if(!state.owned.includes(c.id)){
  if(state.wins<c.wins)return toast(`Win ${c.wins-state.wins} more race(s) first.`);
  if(state.coins<c.price)return toast(`You need ${(c.price-state.coins).toLocaleString()} more coins.`);
  state.coins-=c.price;state.owned.push(c.id);state.levels[c.id]=0;save();renderAll();tone(720,.13);toast(c.name+" unlocked!");return;
 }
 const price=cost(c);if(state.coins<price)return toast("Not enough coins!");
 state.coins-=price;state.levels[c.id]=(state.levels[c.id]||0)+1;save();renderAll();tone(650,.13);toast("Engine upgraded! +22% power");
});
$("sound").checked=state.sound;$("motion").checked=state.motion;
$("sound").addEventListener("change",e=>{state.sound=e.target.checked;save();tone(550)});
$("motion").addEventListener("change",e=>{state.motion=e.target.checked;save()});
$("reset").addEventListener("click",()=>{if(confirm("Delete all your cars, coins and race wins?")){state=fresh();save();renderAll();screen("home");toast("Save reset.")}});
renderAll();

// ----- Procedural 3D neon city -----
const canvas=$("game-canvas");
let renderer,scene,camera,player,worldReady=false,raf=0,last=0,lightCount=0;
let speed=0,heading=0,sideVelocity=0,forwardVelocity=0,drifting=false,driveActive=false,driveSeconds=0,driftScore=0;
const keys=new Set(),particles=[],skidMarks=[];
const skidGeo=new THREE.BoxGeometry(.13,.025,1.4),skidMat=mat(0x090b10);
const citySize=720,block=72,roadWidth=22;
const mat=(color,rough=.8,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,emissive,emissiveIntensity:intensity});
const windowGeo=new THREE.PlaneGeometry(1.5,2.2);
const mats={road:mat(0x171d2a),sidewalk:mat(0x42495b),lane:mat(0xe4d8a7,.5,0xe4a95c,.15),window:mat(0x8acbff,.35,0x2979bd,.9),dark:mat(0x101827),white:mat(0xe9f1ff),red:mat(0xff3d6e,.4,0xff174f,1),cyan:mat(0x38dfff,.4,0x00bfff,1)};
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m}
function addLight(x,z,color=0xffbd70){if(lightCount>=8)return;const l=new THREE.PointLight(color,1.25,25,2);l.position.set(x,5,z);scene.add(l);lightCount++}
function building(x,z,w,d,h,seed){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const base=box(g,w,h,d,mat(seed%3===0?0x26344a:0x1b273b),0,h/2,0);
 const rows=Math.min(5,Math.max(2,Math.floor(h/16))),cols=Math.min(4,Math.max(2,Math.floor(w/7)));
 for(let yy=0;yy<rows;yy++)for(let xx=0;xx<cols;xx++){
  if(Math.random()<.32)continue;
  const wm=new THREE.Mesh(windowGeo,Math.random()<.1?mats.red:(Math.random()<.5?mats.window:mats.cyan));
  wm.position.set(-w/2+(xx+.5)*w/cols,h*.18+yy*4,-d/2-.02);g.add(wm);
 }
 // glowing roof trim
 const trim=box(g,w+.5,.35,d+.5,seed%2?mats.cyan:mats.red,0,h,0);
 if(h>38){const antenna=box(g,.7,Math.min(15,h*.18),.7,mats.white,0,h+7,0)}
 // Building glow is emissive; avoid a point light on every building.
}
function makeRoads(){
 const ground=box(scene,citySize,1,citySize,mat(0x0b1421),0,-.8,0);
 for(let i=-5;i<=5;i++){
  const p=i*block;
  box(scene,roadWidth,.08,citySize,mats.road,p,-.25,0);
  box(scene,citySize,.08,roadWidth,mats.road,0,-.24,p);
  // dashed lane lines
  for(let z=-citySize/2;z<citySize/2;z+=18)box(scene,.22,.1,6,mats.lane,p,-.17,z+3);
  for(let x=-citySize/2;x<citySize/2;x+=18)box(scene,6,.1,.22,mats.lane,x+3,-.16,p);
  // sidewalks
  box(scene,4,.35,citySize,mat(0x3c4658),p-roadWidth/2-2,-.12,0);
  box(scene,4,.35,citySize,mat(0x3c4658),p+roadWidth/2+2,-.12,0);
  box(scene,citySize,.35,4,mat(0x3c4658),0,-.12,p-roadWidth/2-2);
  box(scene,citySize,.35,4,mat(0x3c4658),0,-.12,p+roadWidth/2+2);
 }
 let seed=1;
 for(let gx=-5;gx<5;gx++)for(let gz=-5;gz<5;gz++){
  const cx=(gx+.5)*block,cz=(gz+.5)*block;
  const count=1;
  for(let n=0;n<count;n++){
   const x=cx+(Math.random()-.5)*35,z=cz+(Math.random()-.5)*35;
   const w=10+Math.random()*17,d=10+Math.random()*17,h=16+Math.random()*115;
   building(x,z,w,d,h,seed++);
  }
 }
 // streetlights along major avenues
 for(let i=-9;i<=9;i++){
  for(const z of [-citySize/2+20,citySize/2-20]){
   const x=i*block+roadWidth/2+5;box(scene,.35,8,.35,mats.dark,x,4,z);box(scene,3,.18,.3,mats.lane,x+1.3,8,z);addLight(x+1.3,z,0xffd39b);
  }
 }
}
function createCar(){
 const group=new THREE.Group();
 const bodyMat=mat(car(state.selected).color,.35,car(state.selected).color,.12);
 box(group,3.2,.8,5.6,bodyMat,0,1.1,0);
 box(group,2.35,.8,2.5,mat(0x152d45,.2),0,1.85,-.35);
 for(const x of [-1.65,1.65])for(const z of [-1.75,1.8]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.35,16),mat(0x090b10));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.62,z);group.add(wheel);
 }
 for(const x of [-1,1]){const lamp=box(group,.65,.25,.12,mat(0xfff0b0,.3,0xffd36b,2),x,1.05,2.83)}
 scene.add(group);return group;
}
function makeParticle(pos,kind="smoke"){
 const color=kind==="spark"?0xffbd62:0xb8c5d5;
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(kind==="spark"?.12:.35,6,6),mat(color,.8,kind==="spark"?0xff7b21:0x333333,.2));
 mesh.position.copy(pos);scene.add(mesh);particles.push({mesh,life:1,kind,vel:new THREE.Vector3((Math.random()-.5)*2,.5+Math.random(),(Math.random()-.5)*2)});
}
function addSkid(){
 if(!player)return;
 const pos=new THREE.Vector3(-1.25,.04,-1.7).applyQuaternion(player.quaternion).add(player.position);
 const mesh=new THREE.Mesh(skidGeo,skidMat);
 mesh.position.copy(pos);mesh.quaternion.copy(player.quaternion);scene.add(mesh);skidMarks.push(mesh);
 if(skidMarks.length>55){scene.remove(skidMarks.shift())}
}
function initWorld(){
 if(worldReady){resize();return}
 try{
 renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x071225);scene.fog=new THREE.FogExp2(0x071225,.0017);
 camera=new THREE.PerspectiveCamera(65,1,.1,1100);
 scene.add(new THREE.HemisphereLight(0x9fcaff,0x111827,1.4));
 const moon=new THREE.DirectionalLight(0x9bbdff,1.2);moon.position.set(-100,180,60);scene.add(moon);
 makeRoads();player=createCar();player.position.set(0,0,0);
 resize();window.addEventListener("resize",resize);worldReady=true;last=performance.now();raf=requestAnimationFrame(loop);
 }catch(e){$("result").textContent="3D graphics could not start in this browser. Try enabling hardware acceleration.";console.error(e)}
}
function resize(){if(!renderer||!camera)return;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function updateCar(dt){
 if(!player)return;
 const accelerating=keys.has("KeyW"),braking=keys.has("KeyS"),left=keys.has("KeyA"),right=keys.has("KeyD"),hand=keys.has("Space");
 const steer=(right?1:0)-(left?1:0);
 if(driveActive){
  if(accelerating)forwardVelocity=Math.min(62,forwardVelocity+30*dt);
  else forwardVelocity*=Math.pow(.985,dt*60);
  if(braking)forwardVelocity=Math.max(0,forwardVelocity-55*dt);
  if(hand)forwardVelocity*=Math.pow(.992,dt*60);
  const grip=hand?.94:.82;
  sideVelocity+=(steer*(hand?30:14)*dt)-sideVelocity*(1-grip);
  if(Math.abs(forwardVelocity)>.8)heading+=steer*dt*(hand?1.55:.85)*Math.min(1,Math.abs(forwardVelocity)/16);
  drifting=hand&&Math.abs(steer)>0&&Math.abs(forwardVelocity)>5;
  if(drifting){sideVelocity+=steer*17*dt;driftScore+=Math.abs(forwardVelocity)*dt;addSkid();if(Math.random()<.28){const p=new THREE.Vector3((Math.random()-.5)*2,.4,-2).applyQuaternion(player.quaternion).add(player.position);makeParticle(p,Math.random()<.1?"spark":"smoke")}if(Math.random()<.07)noise(.18,.025)}
  else if(Math.abs(sideVelocity)>1.5&&Math.random()<.08)makeParticle(new THREE.Vector3(0,.3,-2).applyQuaternion(player.quaternion).add(player.position));
  player.position.x+=(-Math.sin(heading)*forwardVelocity+Math.cos(heading)*sideVelocity)*dt;
  player.position.z+=(-Math.cos(heading)*forwardVelocity-Math.sin(heading)*sideVelocity)*dt;
  player.rotation.y=heading;player.rotation.z=THREE.MathUtils.clamp(-sideVelocity*.012,-.22,.22);
  if(Math.abs(player.position.x)>citySize/2-12||Math.abs(player.position.z)>citySize/2-12){forwardVelocity*=.96;sideVelocity*=.92}
  driveSeconds+=dt;
 }else{forwardVelocity*=.92;sideVelocity*=.92;drifting=false}
 speed=Math.round(Math.abs(forwardVelocity)*3.6);
 $("speed").textContent=speed;$("drift-status").textContent=drifting?"DRIFTING":(Math.abs(sideVelocity)>1?"SLIDING":"READY");
 $("drift-status").style.color=drifting?"#ff9b67":"#fff";
 const target=new THREE.Vector3(player.position.x+Math.sin(heading)*14,8.5,player.position.z+Math.cos(heading)*14);
 camera.position.lerp(target,.09);
 const look=new THREE.Vector3(player.position.x-Math.sin(heading)*8,1.4,player.position.z-Math.cos(heading)*8);
 camera.lookAt(look);
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt*1.35;p.mesh.position.addScaledVector(p.vel,dt);p.mesh.scale.setScalar(Math.max(.05,p.life)*(p.kind==="spark"?.7:1.8));p.mesh.material.transparent=true;p.mesh.material.opacity=Math.max(0,p.life);if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();particles.splice(i,1)}}
}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(t-last)/1000||.016);last=t;
 const active=$("race").classList.contains("active");
 if(active){updateCar(dt);if(renderer)renderer.render(scene,camera)}
 if(driveActive&&active){const m=Math.floor(driveSeconds/60),s=Math.floor(driveSeconds%60);$("race-clock").textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")}}
async function startLights(){
 if(busy)return;busy=true;initWorld();const overlay=$("start-overlay"),display=$("countdown"),lights=[1,2,3,4,5].map(i=>$("light-"+i));
 overlay.classList.remove("hidden");$("race-btn").disabled=true;$("race-status").textContent="LIGHTS ON";$("start-message").textContent="GET READY";driveActive=false;forwardVelocity=0;sideVelocity=0;driveSeconds=0;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 display.textContent="3";tone(280,.1);lights[0].classList.add("lit");await wait(450);lights[1].classList.add("lit");tone(360,.08);await wait(450);
 display.textContent="2";tone(320,.1);lights[2].classList.add("lit");await wait(450);lights[3].classList.add("lit");tone(420,.08);await wait(450);
 display.textContent="1";tone(280,.1);lights[4].classList.add("lit");await wait(950);
 lights.forEach(l=>l.classList.remove("lit"));display.textContent="GO!";display.classList.add("go");$("start-message").textContent="LIGHTS OUT — GO!";tone(880,.22);driveActive=true;$("race-status").textContent="DRIVE!";$("result").textContent="Explore the city. Drift through corners and find your line.";await wait(650);overlay.classList.add("hidden");display.classList.remove("go");busy=false;$("race-btn").disabled=false;$("race-btn").textContent="RESTART LIGHTS ↻";
}
$("race-btn").addEventListener("click",startLights);
window.addEventListener("keydown",e=>{if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==="Space"&&!e.repeat&&driveActive)noise(.22,.04)});
window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
document.querySelectorAll(".mobile-controls [data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();keys.add(k);b.setPointerCapture(e.pointerId)});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)))});
document.addEventListener("visibilitychange",()=>{if(document.hidden)keys.clear()});
})();