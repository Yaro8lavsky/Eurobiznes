import {BOARD} from "../src/data.mjs";
import * as R from "../src/rules.mjs";
import * as E from "../src/engine.mjs";
function runStrategic(E,R,BOARD,n,seed,{trade=true,style="balanced",roundLimit=80}={}){
 let s=E.start(Array.from({length:n},(_,i)=>"Bot "+i),seed,{roundLimit});
 let steps=0,trades=0,proposals=0,rejected=0,builds=0,firstGroup=null,firstBuild=null,offered=new Set(),lastTurn="",maxGroups=0;
 const groups=[...new Set(BOARD.filter(f=>f.group).map(f=>f.group))];
 const profile=id=>style==="mixed"?["aggressive","balanced","cautious"][id%3]:style;
 const reserve=id=>({aggressive:100,balanced:250,cautious:450})[profile(id)];
 const complete=(s,id,g)=>BOARD.filter(f=>f.group===g).every(f=>s.assets[f.id].owner===id&&!s.assets[f.id].mortgaged);
 const activeGroups=(s,id)=>groups.filter(g=>complete(s,id,g));
 const side=(cash=0,fields=[])=>({cash,fields,cards:[]});
 const transferable=(s,f)=>s.assets[f.id].level===0&&!s.assets[f.id].mortgaged&&R.groupFields(f.id).every(q=>s.assets[q.id].level===0);
 function value(s,id,fields,cash){let score=cash;for(const f of fields)score+=R.field(f).price;return score}
 function proposal(s,id){
  const me=s.players[id];if(me.cash<reserve(id))return null;
  const mine=BOARD.filter(f=>f.group&&s.assets[f.id].owner===id&&transferable(s,f));
  for(const other of s.players.filter(p=>p.id!==id&&!p.bankrupt&&p.cash>=reserve(p.id))){
   const theirs=BOARD.filter(f=>f.group&&s.assets[f.id].owner===other.id&&transferable(s,f));
   for(const g of groups){
    const missing=BOARD.filter(f=>f.group===g&&s.assets[f.id].owner!==id);
    if(missing.length!==1||!theirs.some(f=>f.id===missing[0].id)||!mine.some(f=>f.group===g))continue;
    for(const h of groups.filter(h=>h!==g)){
     const rivalMissing=BOARD.filter(f=>f.group===h&&s.assets[f.id].owner!==other.id);
     if(rivalMissing.length!==1||!mine.some(f=>f.id===rivalMissing[0].id)||!theirs.some(f=>f.group===h))continue;
     const give=rivalMissing[0],take=missing[0];
     const diff=take.price-give.price;
     if(me.cash-Math.max(0,diff)<reserve(id)||other.cash-Math.max(0,-diff)<reserve(other.id))continue;
     return {type:"offer",to:other.id,give:side(Math.max(0,diff),[give.id]),take:side(Math.max(0,-diff),[take.id])}
    }
    // Sale of an isolated station, without breaking the rival's complete group.
    const f=missing[0],ownedInGroup=BOARD.filter(q=>q.group===g&&s.assets[q.id].owner===other.id).length;
    if(ownedInGroup!==1||complete(s,other.id,g))continue;
    const price=Math.ceil(f.price*1.6);
    if(me.cash-price>=reserve(id)+f.upgrade*2&&other.cash<900)return {type:"offer",to:other.id,give:side(price),take:side(0,[f.id])};
   }
  }
  return null;
 }
 function accept(s,t){
  const before=activeGroups(s,t.to).length;
  const trial=JSON.parse(JSON.stringify(s));for(const f of t.give.fields)trial.assets[f].owner=t.to;for(const f of t.take.fields)trial.assets[f].owner=t.from;
  const after=activeGroups(trial,t.to).length;
  const diff=value(s,t.to,t.give.fields,t.give.cash)-value(s,t.to,t.take.fields,t.take.cash);
  const completedForBuyer=activeGroups(trial,t.from).length>activeGroups(s,t.from).length;
  if(after>before&&diff>=-20)return true;
  if(after<before)return false;
  return !completedForBuyer?diff>=0:diff>=Math.ceil(t.take.fields.reduce((a,f)=>a+R.field(f).price,0)*.6)&&s.players[t.to].cash<900;
 }
 while(s.phase!=="finished"&&steps<14000){
 const t=s.pending,id=s.phase==="auction"?t.actor:["debt","shield"].includes(s.phase)?t.from:s.phase==="trade"?t.to:["purchase","target"].includes(s.phase)?t.id:s.turn,p=s.players[id];
 const turn=s.round+":"+s.turn;if(turn!==lastTurn){lastTurn=turn;offered.clear()}
 const own=BOARD.filter(f=>s.assets[f.id]?.owner===id);
 let c;
 switch(s.phase){
 case "roll":c=p.waiting&&p.held.includes("A16")?{type:"leaveService",card:true}:p.waiting&&p.cash>reserve(id)+100?{type:"leaveService"}:{type:"roll"};break;
 case "purchase":{const f=R.field(t.field),completeSoon=f.group&&R.groupFields(f.id).filter(q=>s.assets[q.id].owner===id).length===R.groupFields(f.id).length-1;c={type:"purchase",buy:p.cash>=f.price+(completeSoon?50:Math.floor(reserve(id)/2))};break}
 case "auction":{const f=R.field(t.field),bonus=f.group&&R.groupFields(f.id).some(q=>s.assets[q.id].owner===id)?1.35:1;const max=Math.min(p.cash-Math.floor(reserve(id)/2),Math.floor(f.price*bonus));const offer=Math.max(t.minimum,t.bid+20);c=offer<=max?{type:"bid",amount:offer}:{type:"pass"};break}
 case "target":c={type:"target",target:t.plan.eligible.slice().sort((a,b)=>s.players[b].cash-s.players[a].cash)[0]};break;
 case "shield":c={type:"shield",use:true};break;
 case "debt":{const sell=own.find(f=>R.upgradeAllowed(s,f.id,id,-1)),mort=own.find(f=>R.mortgageAllowed(s,f.id,id)),emergency=own.find(f=>s.assets[f.id].level===5&&R.supply(s).modernizations<4);c=p.cash>=t.amount?{type:"settle"}:sell?{type:"sell",field:sell.id}:mort?{type:"mortgage",field:mort.id}:emergency?{type:"liquidateGroup",field:emergency.id}:{type:"bankrupt"};break}
 case "manage":{
  const up=own.filter(f=>f.type==="station"&&p.cash>=f.upgrade+reserve(id)&&R.upgradeAllowed(s,f.id,id)).sort((a,b)=>(b.rents[s.assets[b.id].level+1]-b.rents[s.assets[b.id].level])/b.upgrade-(a.rents[s.assets[a.id].level+1]-a.rents[s.assets[a.id].level])/a.upgrade)[0];
  const redeem=own.find(f=>s.assets[f.id].mortgaged&&p.cash>R.redemption(f.id)+reserve(id));
  if(up)c={type:"upgrade",field:up.id};else if(redeem)c={type:"redeem",field:redeem.id};else if(trade&&!offered.has(id)){offered.add(id);c=proposal(s,id);if(c)proposals++}
  c??={type:"end"};break}
 case "trade":{const yes=accept(s,t);c={type:"respond",accept:yes};if(yes)trades++;else rejected++;break}
 default:throw Error(s.phase)
 }
 try{s=E.act(s,id,c)}catch(e){return {error:String(e),seed,n,phase:s.phase,cmd:c,round:s.round,pending:s.pending}}
 if(c.type==="upgrade"){builds++;firstBuild??=s.round}
 const g=s.players.reduce((a,p)=>a+activeGroups(s,p.id).length,0);maxGroups=Math.max(maxGroups,g);if(g)firstGroup??=s.round;
 steps++;
 }
 return {seed,n,trade,style,steps,round:s.round,finished:s.phase==="finished",reason:s.events.at(-1)?.reason,winners:s.winners,trades,proposals,rejected,builds,firstGroup,firstBuild,maxGroups};
}
const results=[];for(const n of [2,3,4])for(const trade of [false,true])for(let seed=1;seed<=20;seed++){const x=runStrategic(E,R,BOARD,n,seed,{trade,style:"balanced"});if(x.error||!x.finished)throw Error(JSON.stringify(x));results.push(x)}
for(const n of [2,3,4])for(let seed=1;seed<=20;seed++){const x=runStrategic(E,R,BOARD,n,seed,{trade:true,style:"mixed"});if(x.error||!x.finished)throw Error(JSON.stringify(x));results.push(x)}
console.log(JSON.stringify(results,null,2));
