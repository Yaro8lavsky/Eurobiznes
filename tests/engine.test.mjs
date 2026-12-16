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
 // Fill 40 ordinary markers on complete groups of another player.
 for(const g of ["lightblue","pink","orange","red"]){for(const f of BOARD.filter(f=>f.group===g)){s.assets[f.id].owner=1;s.assets[f.id].level=g==="red"?1:4}}
 // 39 markers; use two in a separate complete group (one would exceed stock).
 for(const f of BOARD.filter(f=>f.group==="yellow"))s.assets[f.id].owner=2;
 s.assets[27].level=1;
 // 40 total ordinary markers? 9*4+3+1=40.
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
 const first=t.pending.actor;t=E.act(t,first,{type:"bid",amount:25});
 while(t.phase==="auction")t=E.act(t,t.pending.actor,{type:"pass"});
 check(t.assets[2].owner===first&&t.players[first].cash===1475,"auction settles winning price");
 s=base();s.turn=s.order.at(-1);t=E.requestTimeEnd(s);t=E.act(t,t.turn,{type:"end"});
 check(t.phase==="finished"&&t.winners.length===3,"time end at round boundary, shared ties");
 s=base();s.phase="shield";s.pending={kind:"charge",from:0,to:null,amount:125,shield:"K16"};s.decks.K=s.decks.K.filter(c=>c!=="K16");s.players[0].held=["K16"];
 t=E.act(s,0,{type:"shield",use:true});check(t.players[0].cash===1500&&t.decks.K.at(-1)==="K16","protection used and returned");
 return count;
}
console.log("PASS",scenarios(E,R,BOARD),"scenario assertions");
