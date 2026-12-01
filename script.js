(() => {
"use strict";
const $=id=>document.getElementById(id);
const cars=[
{id:"starter",name:"Starter Coupe",emoji:"🏎️",base:120,price:0,wins:0},
{id:"street",name:"Street Racer",emoji:"🚗",base:190,price:450,wins:2},
{id:"muscle",name:"Muscle Beast",emoji:"🚙",base:310,price:1000,wins:5},
{id:"rally",name:"Rally Rocket",emoji:"🚕",base:470,price:2200,wins:9},
{id:"super",name:"Supercar X",emoji:"🏎️",base:700,price:4200,wins:14},
{id:"hyper",name:"Hyper Nova",emoji:"🚓",base:1050,price:7500,wins:20},
{id:"legend",name:"Legend GT",emoji:"🚘",base:1550,price:12000,wins:28},
{id:"phantom",name:"Phantom V12",emoji:"🚀",base:2300,price:20000,wins:38}
];
const KEY="carPowerRush_v1";
const fresh=()=>({coins:250,wins:0,owned:["starter"],selected:"starter",levels:{starter:0},sound:true,motion:false});
let state=(()=>{try{return {...fresh(),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return fresh()}})();
if(!Array.isArray(state.owned)||!state.owned.includes("starter"))state.owned=["starter"];
state.levels=state.levels||{};
let busy=false,ctx=null,toastTimer;
const car=id=>cars.find(c=>c.id===id)||cars[0];
const power=c=>Math.round(c.base*(1+(state.levels[c.id]||0)*.22));
const cost=c=>Math.round(50*Math.pow(1.55,state.levels[c.id]||0)*(c.base/120));
const best=()=>Math.max(...state.owned.map(id=>power(car(id))));
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2100)}
function beep(f=440,d=.08){if(!state.sound)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.07,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+d);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+d)}catch{}}
function renderHome(){$("coins").textContent=state.coins.toLocaleString();$("wins").textContent=state.wins;$("owned").textContent=state.owned.length;$("best").textContent=best().toLocaleString()}
function renderGarage(){
 const c=car(state.selected),lvl=state.levels[c.id]||0,price=cost(c);
 $("car-emoji").textContent=c.emoji;$("car-name").textContent=c.name;$("car-power").textContent=power(c).toLocaleString()+" HP";$("cost").textContent=price.toLocaleString();
 $("upgrade").disabled=state.coins<price;$("upgrade").style.opacity=state.coins<price?".5":"1";
 $("upgrade-note").textContent=state.coins<price?`You need ${(price-state.coins).toLocaleString()} more coins.`:`Engine level ${lvl} · +22% power per upgrade`;
 $("collection").textContent=`${state.owned.length} / ${cars.length} OWNED`;$("car-list").innerHTML="";
 cars.forEach(c=>{
  const own=state.owned.includes(c.id),b=document.createElement("button");
  b.className="car-item"+(state.selected===c.id?" selected":"")+(own?"":" locked");
  b.innerHTML=`<span>${c.emoji}</span><b>${c.name}</b><small>${own?power(c)+" HP":`Unlock: ${c.wins} wins · 🪙 ${c.price}`}</small>`;
  b.addEventListener("click",()=>{
   if(own){state.selected=c.id;save();renderGarage();beep(540)}
   else if(state.wins>=c.wins&&state.coins>=c.price){state.coins-=c.price;state.owned.push(c.id);state.levels[c.id]=0;state.selected=c.id;save();renderAll();toast(c.name+" unlocked!");beep(720,.13)}
   else toast(state.wins<c.wins?`Win ${c.wins-state.wins} more race(s) first.`:`You need ${c.price-state.coins} more coins.`);
  });$("car-list").appendChild(b);
 });
}
function renderAll(){renderHome();renderGarage()}
function screen(id){
 document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.go===id));
 if(id==="garage")renderGarage();if(id==="race")setupRace();if(id==="home")renderHome();
}
function rivalPower(){return Math.max(80,Math.round(100+state.wins*35+Math.floor(state.wins/5)*25))}
function setupRace(){
 busy=false;let c=car(state.selected),p=power(c),r=rivalPower();
 $("your-power").textContent=p.toLocaleString()+" HP";$("enemy-power").textContent=r.toLocaleString()+" HP";
 $("race-status").textContent="WAITING AT THE LINE";$("result").textContent="Pick a race and prove your power.";
 $("player").style.left="43%";$("rival").style.left="31%";$("countdown").textContent="";$("countdown").className="countdown";
 document.querySelectorAll(".light").forEach(l=>l.classList.remove("lit"));$("race-btn").disabled=false;$("race-btn").textContent="START RACE 🏁";
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function startRace(){
 if(busy)return;busy=true;
 const p=power(car(state.selected)),r=rivalPower();
 $("race-btn").disabled=true;$("race-status").textContent="LIGHTS OUT TO GO";$("result").textContent="Hold it... lights are coming on.";
 const display=$("countdown"),lights=[1,2,3,4,5].map(i=>$("light-"+i));
 // The number changes once each second while five lamps illuminate one by one.
 display.textContent="3";display.className="countdown show";beep(275,.09);lights[0].classList.add("lit");
 await wait(500);lights[1].classList.add("lit");beep(365,.07);
 await wait(500);display.textContent="2";display.className="countdown show";lights[2].classList.add("lit");beep(325,.08);
 await wait(500);lights[3].classList.add("lit");beep(425,.07);
 await wait(500);display.textContent="1";display.className="countdown show";lights[4].classList.add("lit");beep(280,.08);
 await wait(1000);
 lights.forEach(l=>l.classList.remove("lit"));display.textContent="GO!";display.className="countdown show go";$("race-status").textContent="GO! GO! GO!";$("result").textContent="Launch! Get to the finish!";beep(880,.2);await wait(600);display.className="countdown";
 const win=Math.random()<Math.min(.95,Math.max(.08,p/(p+r)));
 $("race-status").textContent="SPRINT TO THE FINISH";
 $("player").style.left=win?"76%":"57%";$("rival").style.left=win?"57%":"76%";
 await wait(2050);$("race-status").textContent="FINISH!";
 if(win){const reward=100+Math.floor(r/3);state.wins++;state.coins+=reward;$("result").textContent=`🏆 YOU WIN! +${reward} coins`;beep(720,.16);setTimeout(()=>beep(920,.2),130)}
 else{$("result").textContent="SO CLOSE! Upgrade your engine and try again.";beep(180,.2)}
 save();renderHome();$("race-btn").disabled=false;$("race-btn").textContent="RACE AGAIN ↻";busy=false;
}
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{screen(b.dataset.go);beep(400)}));
$("race-btn").addEventListener("click",startRace);
$("upgrade").addEventListener("click",()=>{
 const c=car(state.selected),price=cost(c);if(state.coins<price)return toast("Not enough coins!");
 state.coins-=price;state.levels[c.id]=(state.levels[c.id]||0)+1;save();renderAll();beep(650,.13);toast("Engine upgraded! +22% power");
});
$("sound").checked=state.sound;$("motion").checked=state.motion;
$("sound").addEventListener("change",e=>{state.sound=e.target.checked;save();beep(550)});
$("motion").addEventListener("change",e=>{state.motion=e.target.checked;document.body.classList.toggle("reduce",state.motion);save()});
$("reset").addEventListener("click",()=>{if(confirm("Delete all your cars, coins and race wins?")){state=fresh();save();renderAll();screen("home");toast("Save reset.")}});
document.body.classList.toggle("reduce",!!state.motion);
renderAll();
})();
