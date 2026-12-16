import {BOARD,DECKS,CONFIG} from "../src/data.mjs";
import {field,groupFields,active,createGame,move,rent,supply,upgradeAllowed,mortgageAllowed,redemption,netWorth,cardPlan} from "../src/rules.mjs";
function runTests(){
 const tests=[];function check(name,condition){if(!condition)throw Error(name);tests.push(name)}
 const s=createGame(["A","B"]);
 check("40 consecutive fields",BOARD.length===40&&BOARD.every((x,i)=>x.id===i+1));
 check("28 properties",Object.keys(s.assets).length===28);
 check("2-4 players",createGame(["A","B","C","D"]).players.length===4);
 check("starting cash",s.players.every(p=>p.cash===1500));
 check("start crossing",move(40,1).position===1&&move(40,1).bonus===200);
 check("backwards no start",move(2,-3).position===39&&move(2,-3).bonus===0);
 check("no bonus on forced movement",move(39,5,false).bonus===0);
 for(const id of [2,4])s.assets[id].owner=0;
 check("complete group rent",rent(s,2,7)===4);
 check("upgrade allowed",upgradeAllowed(s,2,0));
 s.assets[2].level=1;
 check("improved rent",rent(s,2,7)===10);
 check("uneven upgrade rejected",!upgradeAllowed(s,2,0));
 check("mortgage improved group rejected",!mortgageAllowed(s,4,0));
 s.assets[2].level=0;s.assets[4].mortgaged=true;
 check("mortgage suppresses rent",rent(s,4,7)===0);
 check("mortgage suppresses group bonus",rent(s,2,7)===2);
 check("mortgage blocks construction",!upgradeAllowed(s,2,0));
 check("mortgage redemption",redemption(38)===193);
 s.assets[6].owner=0;s.assets[16].owner=0;
 check("support rent",rent(s,6,7)===50);
 s.assets[13].owner=0;s.assets[29].owner=0;
 check("utility rent",rent(s,13,7)===70);
 check("A03 discount",cardPlan(s,0,"A03").amount===25);
 check("A06 discount",cardPlan(s,0,"A06").amount===75);
 check("A11 bonus",cardPlan(s,0,"A11").amount===150);
 s.players[0].position=34;
 check("K12 crosses START",cardPlan(s,0,"K12").position===3&&cardPlan(s,0,"K12").bonus===200);
 s.players[1].waiting=true;
 check("K14 empty candidates",cardPlan(s,0,"K14").eligible.length===0);
 for(const c of Object.values(DECKS).flat())for(let d=1;d<=6;d++)check(c.id+" die "+d,typeof cardPlan(s,0,c.id,d).kind==="string");
 return tests;
}
console.log("PASS",runTests().length,"assertions");
