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

function graphicTests(E,V,BOARD){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B","C","D"],7);s.players.forEach(p=>p.position=1);
 const rects=BOARD.map(f=>V.boardRect(f.id));check(rects.length===40,"40 graphic hit areas");
 for(const [x,y,w,h] of rects)check(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,"valid rectangle");
 for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const [x,y,w,h]=rects[i],[a,b,c,d]=rects[j];if(Math.min(x+w,a+c)-Math.max(x,a)>1e-8&&Math.min(y+h,b+d)-Math.max(y,b)>1e-8)throw Error("Overlap "+(i+1)+" "+(j+1))}
 check(V.renderBoard(s,1).includes("assets/watis/board.webp"),"board asset");
 for(const token of ["service","dispenser","tanker","udt"])check(V.renderBoard(s,1).includes("tokens/"+token+".webp"),"token "+token);
 for(const f of BOARD.filter(f=>s.assets[f.id]))check(V.renderGame(s,f.id).includes("properties/"+String(f.id).padStart(2,"0")+".webp"),"property "+f.id);
 const drawA={type:"draw",seq:++s.eventSeq,id:0,card:"A01"};s.events.push(drawA);check(V.renderGame(s,1,null,"",null,{draws:[drawA]}).includes("events/A01.webp"),"failure card");
 const drawK={type:"draw",seq:++s.eventSeq,id:0,card:"K16"};s.events.push(drawK);check(V.renderGame(s,1,null,"",null,{draws:[drawK]}).includes("events/K16.webp"),"control card");
 s.assets[2].owner=0;s.assets[2].level=5;check(V.renderBoard(s,2).includes("★ PREMIUM"),"premium marker");
 s.assets[2].level=0;s.assets[2].mortgaged=true;check(V.renderBoard(s,2).includes(">HIP<"),"mortgage marker");
 return n;
}
console.log("PASS",graphicTests(E,V,BOARD),"graphic assertions");

function uxTests(E,V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B"],11),prev=s.eventSeq;
 const push=(type,rest)=>{const e={type,seq:++s.eventSeq,...rest};s.events.push(e);return e};
 const a=push("draw",{id:0,card:"K02"});push("payment",{from:0,to:null,amount:100});
 check(V.freshDraws(s,prev).length===1,"new draw");
 check(V.freshDraws(s,s.eventSeq).length===0,"old draw excluded");
 const html=(ui={})=>V.renderGame(s,2,null,"",null,ui);
 check(!html().includes("events/K02.webp"),"historical card not visible by default");
 check(html({draws:[a]}).includes("events/K02.webp"),"new card visible");
 check(html({draws:[a]}).includes("data-action=\"dismissEvent\""),"dismiss action");
 check(html({draws:[a]}).includes("100 W"),"actual payment shown");
 const b=push("draw",{id:0,card:"K07"});check(V.freshDraws(s,prev).length===2,"chain draws");
 check(html({draws:[a,b]}).includes("events/K02.webp")&&html({draws:[a,b]}).includes("events/K07.webp"),"both chain cards");
 check(!html({draws:[b]}).includes("events/K02.webp"),"dismiss individual");
 push("roll",{id:0,dice:[4,6]});check(V.visibleDice(s).join(",")==="4,6","current dice");
 push("turn",{id:1,round:2});check(V.visibleDice(s).join(",")==="0,0","dice reset after next turn");
 check(html().includes('class="panel selection" hidden'),"field hidden by default");
 check(!html({tab:"field"}).includes('class="panel selection" hidden'),"field on request");
 check(html({tab:"assets"}).includes('data-tab="assets"'),"assets accessible");
 check(html({tab:"log"}).includes('class="panel log-panel">'),"log accessible");
 check(html({zoom:true}).includes("board-scroll zoomed"),"board zoom");
 check(html().includes("data-action=\"roll\""),"decision available");
 s.phase="debt";s.pending={from:0,to:null,amount:2000};check(html({tab:"assets"}).includes("Przejdź do majątku"),"debt shortcut");
 check(html({tab:"assets"}).includes('data-action="settle"'),"debt action remains available");
 return n;
}
console.log("PASS",uxTests(E,V),"UX lifecycle assertions");

function focusTests(E,V,BOARD){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B"],11),p=s.players[s.turn];p.position=35;s.phase="manage";
 const html=(ui={})=>V.renderGame(s,2,null,"",null,ui);
 check(V.locationContext(s).field.id===35,"actual position not inspected");
 check(html().includes("AKTUALNA POZYCJA • 35"),"position displayed");
 check(!html().includes("Ostatnie ruchy"),"no recent moves pane");
 check(html({tab:"log"}).includes("Dziennik zdarzeń"),"history preserved");
 check(/graphic-current[^>]*data-field="35"/.test(html()),"current highlight independent of inspection");
 for(const f of BOARD){p.position=f.id;check(V.locationContext(s).field.id===f.id,"location "+f.id);check(html().includes("AKTUALNA POZYCJA • "+f.id),"all field types "+f.id)}
 p.position=35;s.phase="purchase";s.pending={id:p.id,field:35};
 check(html().includes('class="landing-art" src="./assets/watis/properties/35.webp"'),"automatic purchase card");
 check(html().includes("Po zakupie:"),"cash preview");
 s.phase="manage";s.pending=null;
 const events=[{type:"land",id:p.id,field:35},{type:"payment",from:p.id,to:null,amount:100},{type:"gain",id:p.id,amount:200}];
 check(V.locationContext(s,{events}).cash.map(x=>x.amount).join(",")==="-100,200","actual cash effects");
 check(html({events}).includes("AKTUALNE POLE PO RUCHU"),"landing displayed");
 check(html({events}).includes("cash-out"),"expense shown");
 check(!html().includes("cash-out"),"old effect absent");
 s.phase="auction";s.pending={actor:1-p.id,field:35,bid:1,leader:null,eligible:[0,1]};
 check(html().includes("LICYTOWANE POLE • 35"),"auction context");
 s.phase="finished";s.pending=null;s.winners=[p.id];check(V.locationContext(s)===null,"finished no location");
 return n;
}
console.log("PASS",focusTests(E,V,BOARD),"gameplay focus assertions");

function replayTests(E,V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const b=E.start(["A","B"],11),p=b.players[b.turn];p.position=39;
 const make=events=>V.replayFrames(b,{...b,events:[...b.events,...events.map((e,i)=>({...e,id:p.id,seq:b.eventSeq+i+1}))]});
 let f=make([{type:"roll",dice:[2,3]},{type:"move",position:4},{type:"land",field:4}]);
 check(f.map(x=>x.kind).join(",")==="rolling,dice,move,move,move,move,move,land","ordered ordinary roll");
 check(f.filter(x=>x.kind==="move").map(x=>x.positions[p.id]).join(",")==="40,1,2,3,4","wrap around start");
 check(f[1].dice.join(",")==="2,3","real dice");
 check(p.position===39,"unchanged source");
 f=make([{type:"draw",card:"A08"},{type:"move",position:36},{type:"land",field:36}]);
 check(f.map(x=>x.kind).join(",")==="cardBack,cardFront,move,move,move,land","backwards card");
 check(f.filter(x=>x.kind==="move").map(x=>x.positions[p.id]).join(",")==="38,37,36","backwards path");
 check(V.renderReplay(b,f[0]).includes("backs/A.webp"),"actual back");
 check(V.renderReplayFrame(b,f[1]).includes("events/A08.webp"),"actual front");
 check(V.renderReplay(b,f[0]).includes("skipReplay"),"skip available");
 check(!V.renderReplay(b,f[0]).includes('data-action="roll"'),"no duplicate roll action");
 f=make([{type:"draw",card:"K12"},{type:"move",position:3},{type:"land",field:3},{type:"draw",card:"K02"}]);
 check(f.filter(x=>x.kind==="move").map(x=>x.positions[p.id]).join(",")==="40,1,2,3","next control across start");
 check(f.at(-1).card==="K02","chain draws");
 f=make([{type:"draw",card:"A09"},{type:"service"}]);
 check(f.at(-1).kind==="service"&&f.at(-1).positions[p.id]===11,"service transfer");
 f=make([{type:"draw",card:"A07"},{type:"move",position:26}]);check(f.at(-1).kind==="transfer","direct card transfer");
 f=make([{type:"roll",dice:[1,3]}]);check(f.length===2,"failed service attempt no false movement");
 check(make([{type:"payment",from:p.id,to:null,amount:50}]).length===0,"payment no replay");
 check(V.replayFrames(b,b).length===0,"no historical replay");
 for(let seed=1;seed<=60;seed++){
  const start=E.start(["A","B","C"],seed),end=E.act(start,start.turn,{type:"roll"}),frames=V.replayFrames(start,end);
  check(frames[1].dice.join(",")===end.dice.join(","),"real roll "+seed);
  check(frames.at(-1).positions.every((pos,i)=>pos===end.players[i].position),"real final position "+seed);
 }
 return n;
}
console.log("PASS",replayTests(E,V),"replay assertions");

function cameraFlowTests(E,V,BOARD){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B"],11),p=s.players[s.turn];
 for(const f of BOARD){
  const c=V.cameraFor(f.id,2.1);check(Math.abs(c.x)<=55.00001&&Math.abs(c.y)<=55.00001,"bounded camera "+f.id);
  const [x,y,w,h]=V.boardRect(f.id),cx=(x+w/2-50)*c.scale+50+c.x,cy=(y+h/2-50)*c.scale+50+c.y;
  check(cx>=0&&cx<=100&&cy>=0&&cy<=100,"field center visible "+f.id);
  p.position=f.id;s.phase="manage";
  const html=V.renderGame(s,1);
  if(s.assets[f.id])check(html.includes('class="landing-art" src="./assets/watis/properties/'+String(f.id).padStart(2,"0")+'.webp"'),"card stays visible "+f.id);
 }
 p.position=15;s.phase="purchase";s.pending={id:p.id,field:15};
 let h=V.renderGame(s,15,null,"",null,{focus:15,reveal:true});
 check(h.indexOf('class="panel board-panel')<h.indexOf('class="panel decision'),"board before card");
 check(h.includes("camera-active")&&h.includes("--cam-scale:2"),"focused board");
 check(h.includes("card-arrival"),"arrival transition");
 check(h.indexOf('class="landing-art"')<h.indexOf('data-action="purchase"'),"original card before purchase");
 check(h.includes("Cała plansza"),"reset camera");
 s.phase="roll";s.pending=null;
 const frame={kind:"rolling",id:p.id,positions:s.players.map(q=>q.position)};
 h=V.renderGame(s,15,null,"",null,{replaying:true,frame});
 check(h.includes('data-replaying="true"')&&h.includes("inline-replay-status"),"inline playback");
 check(h.includes('data-action="skipReplay"')&&!h.includes('class="replay-screen"'),"no modal replay");
 check(h.includes('class="ux-side" inert'),"decision blocked during playback");
 check(V.boardFrame(s,frame).includes('data-field="15"'),"inline board frame");
 const draw={type:"draw",seq:++s.eventSeq,id:p.id,card:"A01"};s.events.push(draw);s.phase="manage";
 h=V.renderGame(s,15,null,"",null,{draws:[draw]});
 check(h.indexOf("events/A01.webp")<h.indexOf('data-action="end"'),"event card before decision");
 return n;
}
console.log("PASS",cameraFlowTests(E,V,BOARD),"board-first camera assertions");

function playtestCleanup(E,V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B"],11),p=s.players[s.turn];
 let h=V.renderGame(s,1);
 check(!h.includes("AKTUALNA POZYCJA"),"no duplicate start before roll");
 check(!h.includes("Rzuć dwiema kostkami"),"no duplicate roll instruction");
 check(h.includes('data-action="roll"'),"roll accessible");
 check(!h.includes('>Szczegóły</button>'),"no redundant details action");
 check(h.includes("Karty (0)"),"inventory count");
 p.position=15;s.phase="purchase";s.pending={id:p.id,field:15};h=V.renderGame(s,15);
 check(h.includes("properties/15.webp"),"purchase art");
 check(h.includes('data-action="purchase"'),"purchase action");
 p.held=["A16","K16"];s.phase="manage";s.pending=null;
 const draw={type:"draw",seq:++s.eventSeq,id:p.id,card:"A16"};s.events.push(draw);
 h=V.renderGame(s,15,null,"",null,{draws:[draw],tab:"cards"});
 check(h.includes("Karta automatycznie zachowana"),"held notice");
 check(h.includes("Zachowaj i zamknij"),"clear hold acknowledgement");
 check(h.includes("Karty (2)"),"inventory count updated");
 check(h.includes('class="panel cards-panel">'),"inventory visible");
 check(V.heldCards(s,p.id).includes("events/A16.webp")&&V.heldCards(s,p.id).includes("events/K16.webp"),"both actual held cards");
 check(!V.heldCards(s,p.id).includes('data-action="leaveCard"'),"no invalid use");
 s.phase="roll";p.waiting=true;
 check(V.heldCards(s,p.id).includes('data-action="leaveCard"'),"valid service use");
 s.phase="shield";s.pending={from:p.id,to:null,amount:75,shield:"K16"};
 check(V.heldCards(s,p.id).includes('data-action="shieldYes"'),"valid shield use");
 s.phase="manage";s.pending=null;p.position=3;
 h=V.renderGame(s,3,null,"",null,{draws:[draw]});
 check(!h.includes('class="location-panel"'),"no duplicate event location");
 check(!h.includes("Pokaż / ukryj kartę"),"event always visible");
 check(V.renderGame(s,3,null,"",null,{tab:"field"}).includes("Wróć do tury"),"field inspect return");
 return n;
}
console.log("PASS",playtestCleanup(E,V),"playtest cleanup assertions");

function cardFirstTests(E,V,BOARD){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const s=E.start(["A","B"],11),p=s.players[s.turn];
 let h=V.renderGame(s,1);
 check(h.indexOf('class="panel players-panel')<h.indexOf('class="panel board-panel'),"players then board");
 check(h.indexOf('class="panel board-panel')<h.indexOf('class="toolbar ux-toolbar'),"options at bottom");
 check(!h.includes("AKTUALNA POZYCJA"),"no start panel");
 for(const f of BOARD.filter(f=>s.assets[f.id])){
  p.position=f.id;s.phase="purchase";s.pending={id:p.id,field:f.id};
  h=V.renderGame(s,f.id);
  const art=h.indexOf('class="landing-art"'),status=h.indexOf('class="landing-summary"');
  check(art>=0&&art<status&&status<h.indexOf('data-action="purchase"'),"card first "+f.id);
  check(!h.includes("Odmowa rozpoczyna aukcję"),"no duplicate purchase prompt "+f.id);
 }
 s.phase="manage";s.pending=null;
 h=V.renderGame(s,p.position);
 check(!h.includes("Zarządzaj majątkiem albo zakończ turę"),"no redundant manage prompt");
 check(h.includes('data-action="end"'),"end available");
 return n;
}
console.log("PASS",cardFirstTests(E,V,BOARD),"card-first assertions");

function financeTests(E,V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const b=E.start(["A","B"],11),p=b.players[b.turn],other=1-p.id;
 b.assets[17].owner=other;
 const after=events=>({...b,events:[...b.events,...events.map((e,i)=>({...e,seq:b.eventSeq+i+1}))]});
 const result=events=>V.financialNotices(b,after(events));
 let f=result([{type:"gain",id:p.id,amount:200},{type:"move",id:p.id,position:2,bonus:200},{type:"land",id:p.id,field:17},{type:"payment",from:p.id,to:other,amount:14}]);
 check(f.length===2&&f[0].kind==="start"&&f[0].amount===200,"real START");
 check(f[1].kind==="rent"&&f[1].field===17&&f[1].amount===-14,"real rent");
 let h=V.renderFinancePopup(b,f);check(h.includes("Przejście przez START")&&h.includes("+200 W")&&h.includes("Opłata za Legnica")&&h.includes("−14 W"),"both actual messages");
 check(h.includes('data-action="ackFinance"')&&!h.includes('data-action="settle"'),"ack only");
 check(V.renderGame(b,1,null,"",null,{finance:f}).includes("finance-overlay"),"popup in game");
 check(!V.renderGame(b).includes("finance-overlay"),"no old popup");
 check(result([{type:"gain",id:p.id,amount:200},{type:"draw",id:p.id,card:"K02"}])[0].kind==="gain","200 other reward not START");
 check(result([{type:"land",id:p.id,field:17},{type:"draw",id:p.id,card:"A01"},{type:"payment",from:p.id,to:other,amount:14}])[0].kind==="payment","card payment not rent");
 check(result([{type:"payment",from:p.id,to:null,amount:180},{type:"buy",id:p.id,field:17,amount:180}]).length===0,"no duplicate purchase notice");
 check(result([{type:"payment",from:p.id,to:null,amount:0}]).length===0,"zero excluded");
 check(result([{type:"land",id:p.id,field:17}]).length===0,"no claim unpaid debt paid");
 check(V.financialNotices(b,b).length===0,"no historical finance");
 for(let seed=1;seed<=60;seed++){
  const start=E.start(["A","B"],seed);start.players[start.turn].position=39;
  const end=E.act(start,start.turn,{type:"roll"}),notices=V.financialNotices(start,end);
  const move=end.events.find(e=>e.seq>start.eventSeq&&e.type==="move"&&e.bonus>0);
  if(move)check(notices.some(x=>x.kind==="start"&&x.amount===move.bonus),"actual start "+seed);
 }
 return n;
}
console.log("PASS",financeTests(E,V),"finance feedback assertions");

function chronologyTests(E,V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 let seedFound=false;
 for(let seed=1;seed<100;seed++){
  const b=E.start(["A","B"],seed),id=b.turn,d=E.act(b,id,{type:"roll"}).dice,total=d[0]+d[1];
  if(total<8)continue;
  seedFound=true;
  for(const landing of [8,23]){
   const s=E.start(["A","B"],seed);s.players[id].position=(landing-total-1+40)%40+1;
   s.decks.A=["A07",...s.decks.A.filter(x=>x!=="A07")];
   const end=E.act(s,id,{type:"roll"}),frames=V.replayFrames(s,end,true),q=frames.filter(V.isCheckpoint);
   check(end.players[id].position===26&&end.phase==="purchase","real A07 destination");
   check(q.map(f=>f.kind).join(",")===(landing===8?"notice,cardAck":"cardAck"),"correct chronology");
   const card=frames.findIndex(f=>f.kind==="cardAck"),move=frames.findIndex(f=>f.kind==="transfer");
   check(card<move,"card before transfer");
   check(end.players[id].cash-s.players[id].cash===(landing===8?200:0),"actual start only");
   if(landing===8)check(q[0].positions[id]===1&&q[0].notice.kind==="start","popup at START");
   check(V.renderTurnCheckpoint(end,q.at(-1)).includes("events/A07.webp"),"actual card");
   check(V.renderTurnCheckpoint(end,q.at(-1)).includes('data-action="ackStep"'),"acknowledgement only");
   check(!V.renderTurnCheckpoint(end,q.at(-1)).includes("properties/26.webp"),"no destination card in popup");
   check(V.renderGame(end,26,null,"",null,{queue:q}).includes("finance-overlay"),"resume checkpoint");
   check(V.renderGame(end,26).includes("properties/26.webp"),"final property");
  }
  break;
 }
 check(seedFound,"real deterministic fixture");
 const b=E.start(["A","B"],42),id=b.turn;
 b.players[id].position=39;for(const f of Object.keys(b.assets))b.assets[f].owner=1-id;
 const end=E.act(b,id,{type:"roll"}),frames=V.replayFrames(b,end,true);
 check(frames.filter(V.isCheckpoint).filter(f=>f.kind==="notice").length===V.financialNotices(b,end).length,"all real finance once");
 return n;
}
console.log("PASS",chronologyTests(E,V),"chronological checkpoint assertions");

function effectTests(V){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const f={kind:"cardBack",card:"A07"};
 check(V.effectForFrame(f)===null,"absent asset fallback");
 check(V.effectForFrame(f,true).ms===1800,"short effect");
 check(V.renderTurnEffect(f,true).includes("effects/awaria.mp4"),"canonical asset path");
 check(V.renderTurnEffect(f,true).includes("muted autoplay playsinline"),"mobile muted playback");
 check(V.renderTurnEffect(f,false)==="","no missing asset request");
 check(V.effectForFrame({kind:"cardBack",card:"K02"},true)===null,"no wrong deck effect");
 check(V.effectForFrame({kind:"cardAck",card:"A07"},true)===null,"card remains independent");
 return n;
}
console.log("PASS",effectTests(V),"optional animation assertions");
