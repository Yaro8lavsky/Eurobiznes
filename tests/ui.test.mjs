import {BOARD} from "../src/data.mjs";
import * as R from "../src/rules.mjs";
import * as E from "../src/engine.mjs";
import * as V from "../web/view.mjs";
function uiTests(E,R,V,BOARD){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const pos=BOARD.map(f=>V.boardPosition(f.id));check(new Set(pos.map(x=>x.join(","))).size===40,"40 unique positions");check(pos.every(([r,c])=>r===1||r===11||c===1||c===11),"perimeter");
 for(const [id,r,c] of [[1,11,11],[11,11,1],[21,1,1],[31,1,11],[40,10,11]])check(V.boardPosition(id).join(",")===[r,c].join(","),"corner "+id);
 for(const count of [2,3,4]){check((V.renderSetup(count).match(/name="name\d+"/g)||[]).length===count,"setup "+count)}
 const s=E.start(["<img src=x onerror=alert(1)>","B","C","D"],7);
 check(!V.renderGame(s).includes("<img src=x"),"escaped player names");
 check((V.renderBoard(s,1).match(/data-action="inspect"/g)||[]).length===40,"all tiles");
 const id=s.turn,other=s.players.find(p=>p.id!==id).id;
 const phases={
 roll:null,manage:null,purchase:{id,field:2},auction:{actor:other,field:2,bid:10,leader:id,eligible:[other,id]},target:{id,card:"A13",plan:{eligible:[other]}},shield:{from:id,to:null,amount:75,shield:"A16"},debt:{from:id,to:other,amount:1600},trade:{from:id,to:other,give:{cash:10,fields:[2],cards:[]},take:{cash:0,fields:[],cards:[]}},finished:null};
 const expected={roll:"roll",manage:"end",purchase:"purchase",auction:"pass",target:"target",shield:"shieldYes",debt:"settle",trade:"acceptTrade",finished:"reset"};
 for(const [phase,pending] of Object.entries(phases)){const t=JSON.parse(JSON.stringify(s));t.phase=phase;t.pending=pending;t.winners=phase==="finished"?[id]:[];t.assets[2].owner=id;const h=V.renderGame(t,2);check(h.includes('data-action="'+expected[phase]+'"'),"phase "+phase);check(!h.includes("undefined"),"no undefined "+phase)}
 for(const a of ["roll","leaveService","pass","settle","bankrupt","end","upgrade","sell","mortgage","redeem","liquidateGroup","leaveCard","purchase","auction","target","shieldYes","shieldNo","acceptTrade","rejectTrade"])check(typeof V.commandFrom(a,{field:2,target:1}).type==="string","command "+a);
 return n;
}
console.log("PASS",uiTests(E,R,V,BOARD),"UI assertions");

function groupTests(E,V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B"],11);check(V.groupProgress(s,0).length===0,"empty groups");
 s.assets[2].owner=0;let g=V.groupProgress(s,0)[0];check(g.owned===1&&g.size===2&&g.missing[0].id===4,"missing station");check(g.missing[0].owner===null,"free property");
 s.assets[4].owner=1;g=V.groupProgress(s,0)[0];check(g.missing[0].owner===1&&g.missing[0].tradable,"negotiable property");
 s.assets[4].owner=0;g=V.groupProgress(s,0)[0];check(g.complete&&g.buildCost===300,"complete group cost");
 s.assets[4].mortgaged=true;g=V.groupProgress(s,0)[0];check(!g.complete&&g.blocked.length===1,"mortgaged group");
 s.assets[4].mortgaged=false;s.assets[2].level=1;s.assets[4].level=1;g=V.groupProgress(s,0)[0];check(g.buildCost===200,"remaining construction cost");
 s.turn=0;s.phase="manage";check(V.renderGame(s).includes("Grupy stacji i możliwości negocjacji"),"panel rendered");
 return n;
}
console.log('PASS',groupTests(E,V),'group progress assertions');
