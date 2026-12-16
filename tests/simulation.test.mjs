import * as V from "../web/view.mjs";
import {BOARD} from "../src/data.mjs";
import * as R from "../src/rules.mjs";
import * as E from "../src/engine.mjs";
function simulate(E,R,BOARD,n,seed,roundLimit=80){
 let s=E.start(Array.from({length:n},(_,i)=>"Bot "+i),seed,{roundLimit});let steps=0;let counts={};let cards=new Set();
 const pick=(xs)=>xs[(seed+s.version)%xs.length];
 while(s.phase!=="finished"&&steps<12000){
  const t=s.pending;const id=s.phase==="auction"?t.actor:["debt","shield"].includes(s.phase)?t.from:s.phase==="trade"?t.to:["purchase","target"].includes(s.phase)?t.id:s.turn;const p=s.players[id];
  let cmd;const owns=BOARD.filter(f=>s.assets[f.id]?.owner===id);
  if(s.phase==="roll")cmd=p.waiting&&p.held.includes("A16")?{type:"leaveService",card:true}:p.waiting&&p.cash>350?{type:"leaveService"}:{type:"roll"};
  if(s.phase==="purchase")cmd={type:"purchase",buy:p.cash>=R.field(t.field).price+100};
  if(s.phase==="auction"){const max=Math.min(p.cash-75,Math.floor(R.field(t.field).price*.85));const offer=Math.max(t.minimum,t.bid+20);cmd=offer<=max?{type:"bid",amount:offer}:{type:"pass"}}
  if(s.phase==="target")cmd={type:"target",target:pick(t.plan.eligible)};
  if(s.phase==="shield")cmd={type:"shield",use:true};
  if(s.phase==="debt"){
   const sell=owns.find(f=>R.upgradeAllowed(s,f.id,id,-1)),mort=owns.find(f=>R.mortgageAllowed(s,f.id,id)),emergency=owns.find(f=>s.assets[f.id].level===5&&R.supply(s).modernizations<4);
   cmd=p.cash>=t.amount?{type:"settle"}:sell?{type:"sell",field:sell.id}:mort?{type:"mortgage",field:mort.id}:emergency?{type:"liquidateGroup",field:emergency.id}:{type:"bankrupt"};
  }
  if(s.phase==="manage"){
   const up=owns.find(f=>f.type==="station"&&p.cash>=f.upgrade+250&&R.upgradeAllowed(s,f.id,id));
   const redeem=owns.find(f=>s.assets[f.id].mortgaged&&p.cash>R.redemption(f.id)+250);
   cmd=up?{type:"upgrade",field:up.id}:redeem?{type:"redeem",field:redeem.id}:{type:"end"};
  }
  if(s.phase==="trade")cmd={type:"respond",accept:true};
  if(!cmd)throw Error("No command "+s.phase);
  counts[cmd.type]=(counts[cmd.type]??0)+1;
  try{s=E.act(s,id,cmd)}catch(e){return {error:String(e),seed,n,steps,phase:s.phase,cmd,round:s.round,pending:s.pending,players:s.players,assets:s.assets}}
  for(const ev of s.events.slice(-10))if(ev.type==="draw")cards.add(ev.card);
  steps++;
 }
 return {seed,n,steps,round:s.round,finished:s.phase==="finished",reason:s.events.at(-1)?.reason,winners:s.winners,counts,cards:[...cards],cash:s.players.map(p=>p.cash)}
}
const results=[];for(let n=2;n<=4;n++)for(let seed=1;seed<=60;seed++){const r=simulate(E,R,BOARD,n,seed);if(r.error||!r.finished)throw Error(JSON.stringify(r));results.push(r)}
console.log(JSON.stringify({games:results.length,commands:results.reduce((a,x)=>a+x.steps,0),cards:new Set(results.flatMap(x=>x.cards)).size},null,2));

// Integration: render every actionable state before executing its command.
let rendered=0;const phases={};
const wrapper={...E,act(s,id,cmd){const h=V.renderGame(s,s.players[s.turn].position);if(h.includes("undefined")||!h.includes('class="board graphic-board"')||V.actor(s)!==id)throw Error("Bad UI "+s.phase);phases[s.phase]=(phases[s.phase]??0)+1;rendered++;return E.act(s,id,cmd)}};
for(let n=2;n<=4;n++)for(let seed=1;seed<=5;seed++){const r=simulate(wrapper,R,BOARD,n,seed,20);if(r.error||!r.finished)throw Error(JSON.stringify(r))}
console.log(JSON.stringify({uiGames:15,rendered,phases}));
