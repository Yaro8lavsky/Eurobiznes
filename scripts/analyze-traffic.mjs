import {BOARD} from "../src/data.mjs";
import * as R from "../src/rules.mjs";
import * as E from "../src/engine.mjs";
function analyzeTraffic(E,R,BOARD,n=4,seeds=40,rounds=150){
 const counts=Array(41).fill(0);let rolls=0,landings=0,service=0;
 for(let seed=1;seed<=seeds;seed++){
 let s=E.start(Array.from({length:n},(_,i)=>"P"+i),seed,{roundLimit:rounds});
 // Neutral traffic fixture: nobody purchases; bank cash transfers do not cause elimination.
 while(s.phase!=="finished"){
 const t=s.pending,id=s.phase==="auction"?t.actor:["debt","shield"].includes(s.phase)?t.from:s.phase==="target"||s.phase==="purchase"?t.id:s.turn;
 const p=s.players[id];if(p.cash<1000)p.cash=10000;
 let c;
 switch(s.phase){
 case "roll":c=p.waiting&&p.held.includes("A16")?{type:"leaveService",card:true}:{type:"roll"};break;
 case "manage":c={type:"end"};break;
 case "purchase":c={type:"purchase",buy:false};break;
 case "auction":c={type:"pass"};break;
 case "shield":c={type:"shield",use:true};break;
 case "target":c={type:"target",target:t.plan.eligible[0]};break;
 case "debt":p.cash=Math.max(p.cash,t.amount);c={type:"settle"};break;
 default:throw Error(s.phase)}
 const last=s.eventSeq;s=E.act(s,id,c);
 for(const e of s.events.filter(e=>e.seq>last)){if(e.type==="land"){counts[e.field]++;landings++}if(e.type==="roll")rolls++;if(e.type==="service")service++}
 }
 }
 const traffic=BOARD.map(f=>({id:f.id,name:f.name,type:f.type,visits:counts[f.id],pct:+(100*counts[f.id]/landings).toFixed(4)}));
 const groups=[...new Set(BOARD.filter(f=>f.group).map(f=>f.group))].map(group=>{
 const fs=BOARD.filter(f=>f.group===group),price=fs.reduce((a,f)=>a+f.price,0),visits=fs.reduce((a,f)=>a+counts[f.id],0);
 const levels=Array.from({length:6},(_,level)=>{const capex=price+fs.reduce((a,f)=>a+f.upgrade*level,0);const expected=fs.reduce((a,f)=>a+counts[f.id]*(level===0?f.groupRent:f.rents[level]),0)/rolls;return {level,capex,expectedRentPerOpponentRoll:+expected.toFixed(3),paybackOpponentRolls:+(capex/expected).toFixed(1),yieldPer100Rolls:+(10000*expected/capex).toFixed(1)}});
 return {group,stations:fs.map(f=>f.name),visits,share:+(100*visits/landings).toFixed(3),levels};
 });
 return {n,seeds,rounds,rolls,landings,service,traffic,groups};
}
console.log(JSON.stringify(analyzeTraffic(E,R,BOARD),null,2));
