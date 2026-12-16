import {BOARD} from "../src/data.mjs";
import * as R from "../src/rules.mjs";
import * as E from "../src/engine.mjs";
function scenarios(E,R,BOARD){
 let count=0;const check=(x,m)=>{if(!x)throw Error(m);count++};const rejected=(fn,m)=>{let ok=false;try{fn()}catch{ok=true}check(ok,m)};
 const base=()=>{const s=E.start(["A","B","C"],42);s.turn=0;s.phase="manage";return s};
 const side=(cash=0,fields=[],cards=[])=>({cash,fields,cards});
 let s=base();s.assets[2].owner=0;s.assets[4].owner=1;
 const offer={type:"offer",to:1,give:side(20,[2]),take:side(100,[4])};
 let t=E.act(s,0,offer);offer.give.fields.push(6);
 check(t.phase==="trade"&&t.pending.give.fields.length===1,"trade command isolation");
 rejected(()=>E.act(t,2,{type:"respond",accept:true}),"only recipient accepts");
 const declined=E.act(t,1,{type:"respond",accept:false});check(declined.assets[2].owner===0&&declined.players[0].cash===1500,"decline atomic");
 t=E.act(t,1,{type:"respond",accept:true});
 check(t.assets[2].owner===1&&t.assets[4].owner===0,"property trade");
 check(t.players[0].cash===1580&&t.players[1].cash===1420,"cash trade");
 check(s.assets[2].owner===0,"previous state immutable");
 rejected(()=>E.act(s,0,{type:"offer",to:1,give:side(0,[2,2]),take:side()}),"duplicate item rejected");
 s=base();s.assets[2].owner=0;s.assets[4].owner=0;s.assets[2].level=1;
 rejected(()=>E.act(s,0,{type:"offer",to:1,give:side(0,[4]),take:side(100)}),"improved group trade rejected");
 s=base();s.phase="debt";s.players[0].cash=0;s.pending={kind:"charge",from:0,to:1,amount:50};s.assets[2].owner=0;
 t=E.act(s,0,{type:"offer",to:2,give:side(0,[2]),take:side(50)});t=E.act(t,2,{type:"respond",accept:true});
 check(t.phase==="debt"&&t.players[0].cash===50,"trade resumes debt");t=E.act(t,0,{type:"settle"});
 check(t.players[1].cash===1550&&t.players[0].cash===0&&t.phase==="manage","debt paid");
 s=base();s.phase="debt";s.players[0].cash=0;s.pending={kind:"charge",from:0,to:null,amount:100};s.assets[2].owner=0;s.assets[4].owner=0;s.assets[2].level=5;s.assets[4].level=5;
 // Fill all 32 markers: 24 + 6 + 2.
 for(const g of ["lightblue","pink","orange","red"]){for(const f of BOARD.filter(f=>f.group===g)){s.assets[f.id].owner=1;s.assets[f.id].level=g==="red"?(f.id===25?0:1):g==="orange"?2:4}}
 check(R.supply(s).modernizations===0,"stock fixture");
 E.assertState(s);
 rejected(()=>E.act(s,0,{type:"sell",field:2}),"premium downgrade requires markers");
 rejected(()=>E.act(s,0,{type:"bankrupt"}),"solvent player cannot declare bankruptcy");
 t=E.act(s,0,{type:"liquidateGroup",field:2});
 check(t.players[0].cash===250&&t.assets[2].level===0&&t.assets[4].level===0,"emergency liquidation");
 t=E.act(t,0,{type:"settle"});check(t.players[0].cash===150,"emergency debt resolved");
 s=base();s.phase="debt";s.pending={kind:"charge",from:0,to:1,amount:100};s.players[0].cash=10;s.assets[2].owner=0;s.assets[2].mortgaged=true;
 t=E.act(s,0,{type:"bankrupt"});check(t.players[0].bankrupt&&t.assets[2].owner===1&&t.assets[2].mortgaged,"creditor transfer");
 check(t.players[1].cash===1510,"creditor receives residual cash");
 s=base();s.phase="purchase";s.pending={id:0,field:2};t=E.act(s,0,{type:"purchase",buy:false});
 const first=t.pending.actor;rejected(()=>E.act(t,first,{type:"bid",amount:29}),"half-price minimum");t=E.act(t,first,{type:"bid",amount:30});
 while(t.phase==="auction")t=E.act(t,t.pending.actor,{type:"pass"});
 check(t.assets[2].owner===first&&t.players[first].cash===1470,"auction settles winning price");
 s=base();s.turn=s.order.at(-1);t=E.requestTimeEnd(s);t=E.act(t,t.turn,{type:"end"});
 check(t.phase==="finished"&&t.winners.length===3,"time end at round boundary, shared ties");
 s=base();s.phase="shield";s.pending={kind:"charge",from:0,to:null,amount:125,shield:"K16"};s.decks.K=s.decks.K.filter(c=>c!=="K16");s.players[0].held=["K16"];
 t=E.act(s,0,{type:"shield",use:true});check(t.players[0].cash===1500&&t.decks.K.at(-1)==="K16","protection used and returned");
 // New reference-aligned rules.
 s=base();s.assets[2].owner=0;s.assets[4].owner=0;
 for(const f of [2,4,2])s=E.act(s,0,{type:"upgrade",field:f});
 rejected(()=>E.act(s,0,{type:"upgrade",field:4}),"three builds per turn");
 check(s.builds===3,"build limit counter");
 s=base();s.phase="debt";s.players[0].cash=0;s.pending={kind:"charge",from:0,to:1,amount:60};s.assets[2].owner=0;
 t=E.act(s,0,{type:"offer",to:1,give:side(0,[2]),take:side(),credit:60});t=E.act(t,1,{type:"respond",accept:true});
 check(t.phase==="manage"&&t.assets[2].owner===1&&t.players[0].cash===0,"property settles debt without fictitious cash");
 s=base();s.assets[2].owner=0;s.assets[2].mortgaged=true;
 t=E.act(s,0,{type:"offer",to:1,give:side(0,[2]),take:side(40)});t=E.act(t,1,{type:"respond",accept:true});
 check(t.players[1].cash===1457&&t.assets[2].mortgaged,"mortgage transfer fee");
 s=base();s.phase="debt";s.pending={kind:"charge",from:0,to:null,amount:500};s.players[0].cash=0;s.assets[2].owner=0;s.assets[4].owner=0;
 t=E.act(s,0,{type:"bankrupt"});check(t.phase==="auction"&&t.pending.field===2,"bank insolvency auction");
 while(t.phase==="auction")t=E.act(t,t.pending.actor,{type:"pass"});
 check(t.assets[2].owner===null&&t.assets[4].owner===null&&!t.players[t.turn].bankrupt,"both seized properties auctioned; no stuck turn");
 s=E.start(["A","B","C","D"],42,{quickStart:true});
 check(s.players.every(p=>BOARD.filter(f=>s.assets[f.id]?.owner===p.id).length===2),"quick start two assets each");
 check(s.players.every(p=>p.cash===1500-BOARD.filter(f=>s.assets[f.id]?.owner===p.id).reduce((a,f)=>a+f.price,0)),"quick start paid");
 return count;
}
console.log("PASS",scenarios(E,R,BOARD),"scenario assertions");

function watchScenarios(E){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const base=()=>E.start(["A","B","C"],42);
 function draw(s,id,card){
  // Arrange a deterministic landing on AWARIA 23, then use the real public roll command.
  s=JSON.parse(JSON.stringify(s));s.turn=id;s.phase="roll";s.pending=null;s.queue=[];s.doubles=0;s.extra=false;s.players[id].waiting=false;
  let x=s.rng>>>0;function die(){x^=x<<13;x^=x>>>17;x^=x<<5;return 1+Math.floor((x>>>0)/4294967296*6)}
  s.players[id].position=23-die()-die();s.decks.A=[card,...s.decks.A.filter(c=>c!==card)];
  return E.act(s,id,{type:"roll"});
 }
 let s=draw(base(),0,"A14");
 check(s.phase==="target","A14 target prompt");
 s=E.act(s,0,{type:"target",target:1});
 check(s.watch.length===1,"watch registered");
 s=draw(s,1,"A10");check(s.watch.length===1&&s.players[0].cash===1500,"reward does not consume watch");
 s=draw(s,1,"A12");check(s.watch.length===1,"second reward does not consume watch");
 s=draw(s,2,"A01");check(s.watch.length===1&&s.players[0].cash===1500,"different rival does not consume watch");
 s=draw(s,1,"A06");check(s.watch.length===0&&s.players[0].cash===1575,"paid event consumes and caps reward");
 s=draw(s,1,"A01");check(s.players[0].cash===1575,"no repeat reward");
 s=base();s.watch=[{owner:0,target:1}];s.assets[13].owner=1;
 s=draw(s,1,"A03");check(s.players[0].cash===1512&&s.players[1].cash===1475,"discounted actual amount rounded down");
 s=base();s.watch=[{owner:0,target:1}];s.decks.A=s.decks.A.filter(c=>c!=="A16");s.players[1].held=["A16"];
 s=draw(s,1,"A01");check(s.phase==="shield"&&s.watch.length===1,"shield pending");
 s=E.act(s,1,{type:"shield",use:true});check(s.watch.length===1&&s.players[0].cash===1500,"cancelled payment preserves watch");
 s=draw(s,1,"A02");check(s.watch.length===0&&s.players[0].cash===1525,"next actual payment rewards");
 s=base();s.watch=[{owner:0,target:1}];s.players[1].cash=0;s.assets[2].owner=1;
 s=draw(s,1,"A02");check(s.phase==="debt"&&s.watch.length===1,"unpaid debt pending");
 s=E.act(s,1,{type:"mortgage",field:2});s.assets[4].owner=1;s=E.act(s,1,{type:"mortgage",field:4});
 s=E.act(s,1,{type:"settle"});check(s.watch.length===0&&s.players[0].cash===1525,"settlement triggers reward");
 return n;
}
console.log("PASS",watchScenarios(E),"A14 regression assertions");
