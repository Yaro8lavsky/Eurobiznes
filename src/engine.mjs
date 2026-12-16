import {BOARD,DECKS,CONFIG} from "./data.mjs";
import * as R from "./rules.mjs";
function makeEngine(BOARD,DECKS,CONFIG,R){
 const {field,groupFields,createGame,move,rent,supply,upgradeAllowed,mortgageAllowed,redemption,netWorth,cardPlan}=R;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const fail=m=>{throw Error(m)};
 const require=(v,m)=>{if(!v)fail(m)};
 const live=s=>s.players.filter(p=>!p.bankrupt);
 const player=(s,id)=>s.players.find(p=>p.id===id);
 const current=s=>player(s,s.turn);
 const integer=x=>Number.isSafeInteger(x);
 const log=(s,type,details={})=>{s.events.push({seq:++s.eventSeq,type,...details});if(s.events.length>300)s.events.shift()};
 function random(s){let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296}
 const die=s=>1+Math.floor(random(s)*6);
 function shuffled(s,values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function start(names,seed=1,options={}){
  require(integer(seed),"Invalid seed");const s={...createGame(names),version:1,rng:(seed>>>0)||1,order:[],turn:0,round:1,phase:"roll",pending:null,queue:[],decks:{},watch:[],events:[],eventSeq:0,dice:[0,0],doubles:0,extra:false,builds:0,roundLimit:options.roundLimit??null,stopAfterRound:false,winners:[]};
  require(s.roundLimit===null||(integer(s.roundLimit)&&s.roundLimit>0),"Invalid round limit");
  for(const p of s.players)p.attempts=0;
  s.order=shuffled(s,s.players.map(p=>p.id));s.turn=s.order[0];
  for(const d of ["A","K"])s.decks[d]=shuffled(s,DECKS[d].map(c=>c.id));
  if(options.quickStart===true){const ids=shuffled(s,BOARD.filter(f=>f.price).map(f=>f.id));for(let i=0;i<2;i++)for(const id of s.order){const f=ids.shift();buy(s,id,f,field(f).price)}}
  log(s,"start",{order:s.order});return s;
 }
 function phase(s,name,pending=null){s.phase=name;s.pending=pending}
 function gain(s,id,amount){if(amount>0&&!player(s,id).bankrupt){player(s,id).cash+=amount;log(s,"gain",{id,amount})}}
 function transfer(s,from,to,amount){require(amount>=0&&player(s,from).cash>=amount,"Insufficient cash");player(s,from).cash-=amount;if(to!==null&&!player(s,to).bankrupt)player(s,to).cash+=amount;log(s,"payment",{from,to,amount})}
 function returnCard(s,id){s.decks[id[0]].push(id)}
 function useHeld(s,id,card){const p=player(s,id),i=p.held.indexOf(card);require(i>=0,"Missing protection card");p.held.splice(i,1);returnCard(s,card);log(s,"useCard",{id,card})}
 function sendWait(s,id){const p=player(s,id);p.position=11;p.waiting=true;p.attempts=0;s.extra=false;s.doubles=0;log(s,"service",{id})}
 function travel(s,id,position,bonus){const p=player(s,id);p.position=position;gain(s,id,bonus);log(s,"move",{id,position,bonus})}
 function finish(s,reason){s.winners=reason==="last"?live(s).map(p=>p.id):live(s).filter(p=>netWorth(s,p.id)===Math.max(...live(s).map(q=>netWorth(s,q.id)))).map(p=>p.id);phase(s,"finished");s.queue=[];log(s,"finished",{reason,winners:s.winners})}
 function checkLast(s){if(live(s).length<=1){ // return all in-flight cards before clearing
   for(const t of s.queue)if(t.kind==="return")returnCard(s,t.card);
   finish(s,"last");return true
  }return false}
 function payWatch(s,watch,amount){if(!watch?.length||amount<=0)return;const targets=new Set(watch.map(w=>w.target));s.watch=s.watch.filter(w=>!targets.has(w.target));for(const w of watch)if(!player(s,w.owner).bankrupt)gain(s,w.owner,Math.min(75,Math.floor(amount/2)))}
 function charge(s,t){
  if(player(s,t.from).bankrupt)return;
  if(t.to!==null&&player(s,t.to).bankrupt)t={...t,to:null};
  if(t.shield&&player(s,t.from).held.includes(t.shield)){phase(s,"shield",t);return}
  if(player(s,t.from).cash<t.amount){phase(s,"debt",t);return}
  transfer(s,t.from,t.to,t.amount);payWatch(s,t.watch,t.amount)
 }
 function queue(s,...tasks){s.queue.unshift(...tasks)}
 function draw(s,id,deck){
  const card=s.decks[deck].shift();require(card,"Deck exhausted");
  log(s,"draw",{id,card});const p=cardPlan(s,id,card,["A04","K15"].includes(card)?die(s):1);
  // A14 waits for the next actually paid direct AWARIA charge, not a reward or a cancelled charge.
  const watch=deck==="A"&&p.kind==="pay"?s.watch.filter(w=>w.target===id):[];
  if(p.kind==="hold"){player(s,id).held.push(card);return}
  queue(s,{kind:"return",card});
  switch(p.kind){
   case "none":break;
   case "pay":queue(s,{kind:"charge",from:id,to:null,amount:p.amount,watch,shield:deck==="K"?"K16":p.amount<=150?"A16":null});break;
   case "gain":gain(s,id,p.amount);if(p.extra)s.extra=true;break;
   case "move":travel(s,id,p.position,p.bonus);queue(s,{kind:"land",id});break;
   case "wait":sendWait(s,id);break;
   case "watch":case "target":if(p.eligible.length)phase(s,"target",{id,card,plan:p});break;
   case "allPay":gain(s,id,p.bankBonus);queue(s,...p.eligible.map(from=>({kind:"charge",from,to:null,amount:p.amount})));break;
   default:fail("Unknown card effect");
  }
 }
 function land(s,id){
  const p=player(s,id),f=field(p.position),a=s.assets[f.id];log(s,"land",{id,field:f.id});
  if(a){if(a.owner===null){phase(s,"purchase",{id,field:f.id});return}if(a.owner!==id&&!a.mortgaged)queue(s,{kind:"charge",from:id,to:a.owner,amount:rent(s,f.id,s.dice[0]+s.dice[1])});return}
  if(f.type==="tax")queue(s,{kind:"charge",from:id,to:null,amount:f.amount});
  if(f.type==="goWait")sendWait(s,id);
  if(f.type==="failure"||f.type==="control")draw(s,id,f.type==="failure"?"A":"K");
 }
 function drain(s){
  if(s.phase==="finished")return;
  phase(s,"resolve");let limit=100;
  while(s.phase==="resolve"&&s.queue.length){require(--limit>0,"Resolution loop");const t=s.queue.shift();
   if(t.kind==="return"){returnCard(s,t.card);continue}
   if(t.kind==="charge"){charge(s,t);continue}
   if(t.kind==="auction"){openAuction(s,t.field,t.after);continue}
   if(player(s,t.id).bankrupt)continue;
   if(t.kind==="land")land(s,t.id);
   else if(t.kind==="serviceMove"){const p=player(s,t.id);p.waiting=false;p.attempts=0;const m=move(p.position,t.steps);travel(s,t.id,m.position,m.bonus);queue(s,{kind:"land",id:t.id})}
   else fail("Unknown task");
  }
  if(s.phase==="resolve")phase(s,"manage")
 }
 function buy(s,id,f,amount){require(s.assets[f].owner===null,"Already owned");transfer(s,id,null,amount);s.assets[f].owner=id;log(s,"buy",{id,field:f,amount})}
 function nextAuction(s,a,after){
  a.eligible=a.eligible.filter(id=>!player(s,id).bankrupt&&(id===a.leader||player(s,id).cash>=Math.max(a.minimum,a.bid+1)));
  const others=a.eligible.filter(id=>id!==a.leader);
  if(!others.length){if(a.leader!==null)buy(s,a.leader,a.field,a.bid);drain(s);return}
  const index=s.order.indexOf(after);
  for(let i=1;i<=s.order.length;i++){const id=s.order[(index+i)%s.order.length];if(others.includes(id)){a.actor=id;phase(s,"auction",a);return}}
  fail("Auction stuck")
 }
 function openAuction(s,f,id){nextAuction(s,{field:f,bid:0,minimum:Math.ceil(field(f).price/2),leader:null,eligible:live(s).filter(p=>p.cash>=Math.ceil(field(f).price/2)).map(p=>p.id)},id)}
 function nextTurn(s){
  if(checkLast(s))return;const i=s.order.indexOf(s.turn);let j=i+1;while(j<s.order.length&&player(s,s.order[j]).bankrupt)j++;
  if(j===s.order.length){if(s.stopAfterRound||(s.roundLimit!==null&&s.round>=s.roundLimit)){finish(s,"time");return}s.round++;j=0;while(player(s,s.order[j]).bankrupt)j++}
  s.turn=s.order[j];s.doubles=0;s.extra=false;s.builds=0;phase(s,"roll");log(s,"turn",{id:s.turn,round:s.round})
 }
 function roll(s,id){
  const p=player(s,id);s.dice=[die(s),die(s)];const total=s.dice[0]+s.dice[1],double=s.dice[0]===s.dice[1];s.extra=false;log(s,"roll",{id,dice:s.dice});
  if(p.waiting){
   p.attempts++;if(double){p.waiting=false;p.attempts=0;const m=move(p.position,total);travel(s,id,m.position,m.bonus);queue(s,{kind:"land",id});drain(s)}
   else if(p.attempts===3){queue(s,{kind:"charge",from:id,to:null,amount:50},{kind:"serviceMove",id,steps:total});drain(s)}
   else phase(s,"manage");
   return
  }
  s.doubles=double?s.doubles+1:0;
  if(s.doubles===3){sendWait(s,id);phase(s,"manage");return}
  s.extra=double;const m=move(p.position,total);travel(s,id,m.position,m.bonus);queue(s,{kind:"land",id});drain(s)
 }
 function liquidation(s,id,action,f){
  const p=player(s,id),a=s.assets[f],b=field(f);require(a&&a.owner===id,"Not owner");
  if(action==="mortgage"){require(mortgageAllowed(s,f,id),"Mortgage forbidden");a.mortgaged=true;gain(s,id,b.mortgage)}
  else if(action==="redeem"){require(a.mortgaged&&p.cash>=redemption(f),"Redemption forbidden");transfer(s,id,null,redemption(f));a.mortgaged=false}
  else {const delta=action==="upgrade"?1:-1;require(upgradeAllowed(s,f,id,delta),"Construction forbidden");if(delta===1){transfer(s,id,null,b.upgrade);s.builds++}else gain(s,id,b.upgrade/2);a.level+=delta}
  log(s,action,{id,field:f})
 }
 function tradeSide(s,id,x){
  require(x&&integer(x.cash)&&x.cash>=0&&Array.isArray(x.fields)&&Array.isArray(x.cards),"Invalid trade");
  require(new Set(x.fields).size===x.fields.length&&new Set(x.cards).size===x.cards.length,"Duplicate trade items");
  const p=player(s,id);require(p.cash>=x.cash,"Insufficient trade cash");
  for(const f of x.fields){require(s.assets[f]?.owner===id&&s.assets[f].level===0&&groupFields(f).every(g=>s.assets[g.id].level===0),"Invalid trade property")}
  for(const c of x.cards)require(p.held.includes(c),"Invalid trade card");
 }
 function mortgageFee(s,fields){return fields.reduce((n,f)=>n+(s.assets[f].mortgaged?Math.ceil(field(f).mortgage/10):0),0)}
 function validateTrade(s,t){const {from,to,give,take}=t;tradeSide(s,from,give);tradeSide(s,to,take);const credit=t.credit??0;require(integer(credit)&&credit>=0,"Invalid debt credit");if(credit){const d=t.resume?.pending;require(t.resume?.phase==="debt"&&d.from===from&&d.to===to&&credit<=d.amount&&give.fields.length>0,"Invalid debt settlement")};require(player(s,from).cash-give.cash+take.cash>=mortgageFee(s,take.fields)&&player(s,to).cash-take.cash+give.cash>=mortgageFee(s,give.fields),"Mortgage transfer fee not affordable")}
 function applyTrade(s,t){
  const {from,to,give,take}=t;validateTrade(s,t);
  const feeFrom=mortgageFee(s,take.fields),feeTo=mortgageFee(s,give.fields);
  transfer(s,from,to,give.cash);transfer(s,to,from,take.cash);if(feeFrom)transfer(s,from,null,feeFrom);if(feeTo)transfer(s,to,null,feeTo);
  for(const [a,b,x] of [[from,to,give],[to,from,take]]){
   for(const f of x.fields)s.assets[f].owner=b;
   for(const c of x.cards){const p=player(s,a);p.held.splice(p.held.indexOf(c),1);player(s,b).held.push(c)}
  }log(s,"trade",{from,to,give,take})
 }
 function bankrupt(s,t){
  const id=t.from,p=player(s,id),to=t.to!==null&&!player(s,t.to).bankrupt?t.to:null;
  // No voluntary bankruptcy while ordinary liquidation can cover debt.
  const possible=p.cash+BOARD.filter(f=>s.assets[f.id]?.owner===id).reduce((n,f)=>{const a=s.assets[f.id];return n+(a.mortgaged?0:f.mortgage)+(a.level?f.upgrade*a.level/2:0)},0);
  require(possible<t.amount,"Liquidate assets before bankruptcy");
  for(const f of BOARD){const a=s.assets[f.id];if(a?.owner===id&&a.level){gain(s,id,f.upgrade*a.level/2);a.level=0}}
  const paid=Math.min(p.cash,t.amount);transfer(s,id,to,p.cash);payWatch(s,t.watch,paid);
  const seized=[];for(const [f,a] of Object.entries(s.assets))if(a.owner===id){a.owner=to;if(to===null){a.mortgaged=false;seized.push(Number(f))}}
  for(const c of p.held)returnCard(s,c);p.held=[];p.bankrupt=true;p.waiting=false;s.watch=s.watch.filter(w=>w.owner!==id&&w.target!==id);log(s,"bankruptcy",{id,to});
  if(checkLast(s))return;
  if(seized.length)queue(s,...seized.map(field=>({kind:"auction",field,after:id})));
  drain(s);if(current(s).bankrupt&&s.phase==="manage")nextTurn(s)
 }
 function act(state,actor,cmd){
  require(cmd&&typeof cmd.type==="string","Invalid command");cmd=copy(cmd);const s=copy(state),p=player(s,actor);require(p&&!p.bankrupt&&s.phase!=="finished","Inactive actor");
  const t=s.pending;
  const allowed=s.phase==="auction"?t.actor:s.phase==="debt"||s.phase==="shield"?t.from:s.phase==="trade"?t.to:s.phase==="target"||s.phase==="purchase"?t.id:s.turn;
  require(actor===allowed,"Not your action");
  switch(cmd.type){
   case "roll":require(s.phase==="roll","Wrong phase");roll(s,actor);break;
   case "leaveService":require(s.phase==="roll"&&p.waiting,"Not waiting");if(cmd.card)useHeld(s,actor,"A16");else transfer(s,actor,null,50);p.waiting=false;p.attempts=0;break;
   case "purchase":require(s.phase==="purchase"&&typeof cmd.buy==="boolean","Wrong phase or invalid choice");if(cmd.buy){buy(s,actor,t.field,field(t.field).price);drain(s)}else openAuction(s,t.field,actor);break;
   case "bid":case "pass":require(s.phase==="auction","Wrong phase");if(cmd.type==="bid"){require(integer(cmd.amount)&&cmd.amount>=Math.max(t.minimum,t.bid+1)&&cmd.amount<=p.cash,"Invalid bid");t.bid=cmd.amount;t.leader=actor;log(s,"bid",{id:actor,amount:cmd.amount})}else t.eligible=t.eligible.filter(x=>x!==actor);nextAuction(s,t,actor);break;
   case "target":require(s.phase==="target"&&t.plan.eligible.includes(cmd.target),"Invalid target");if(t.plan.kind==="watch")s.watch.push({owner:actor,target:cmd.target});else {if(t.plan.bankBonus)gain(s,actor,t.plan.bankBonus);queue(s,{kind:"charge",from:cmd.target,to:t.plan.recipient,amount:t.plan.amount})}drain(s);break;
   case "shield":require(s.phase==="shield"&&typeof cmd.use==="boolean","Wrong phase or invalid choice");if(cmd.use)useHeld(s,actor,t.shield);else queue(s,{...t,shield:null});drain(s);break;
   case "upgrade":case "sell":case "mortgage":case "redeem":
    require(s.phase==="manage"||(s.phase==="debt"&&["sell","mortgage"].includes(cmd.type)),"Wrong phase");liquidation(s,actor,cmd.type,cmd.field);break;
   case "liquidateGroup":{
    require(s.phase==="debt"&&p.cash<t.amount,"Not in unpaid debt");
    const g=groupFields(cmd.field);
    require(g.length&&g.every(f=>s.assets[f.id].owner===actor)&&g.some(f=>s.assets[f.id].level===5)&&supply(s).modernizations<4,"Emergency liquidation forbidden");
    let amount=0;for(const f of g){const a=s.assets[f.id];amount+=a.level*f.upgrade/2;a.level=0}gain(s,actor,amount);log(s,"liquidateGroup",{id:actor,group:g[0].group,amount});break;
   }
   case "settle":require(s.phase==="debt"&&p.cash>=t.amount,"Cannot settle");transfer(s,actor,t.to,t.amount);payWatch(s,t.watch,t.amount);drain(s);break;
   case "bankrupt":require(s.phase==="debt","Wrong phase");bankrupt(s,t);break;
   case "offer":{require(["manage","debt"].includes(s.phase)&&cmd.to!==actor&&player(s,cmd.to)&&!player(s,cmd.to).bankrupt,"Invalid offer");tradeSide(s,actor,cmd.give);tradeSide(s,cmd.to,cmd.take);require(cmd.give.cash+cmd.take.cash+cmd.give.fields.length+cmd.take.fields.length+cmd.give.cards.length+cmd.take.cards.length>0,"Empty trade");const proposal={from:actor,to:cmd.to,give:cmd.give,take:cmd.take,credit:cmd.credit??0,resume:{phase:s.phase,pending:t}};validateTrade(s,proposal);phase(s,"trade",proposal);break}
   case "respond":require(s.phase==="trade"&&typeof cmd.accept==="boolean","Wrong phase or invalid choice");if(cmd.accept)applyTrade(s,t);phase(s,t.resume.phase,t.resume.pending);if(cmd.accept&&t.credit){s.pending.amount-=t.credit;log(s,"debtCredit",{from:t.from,to:t.to,amount:t.credit});if(s.pending.amount===0)drain(s)}break;
   case "end":require(s.phase==="manage","Wrong phase");if(s.extra&&!p.waiting){s.extra=false;phase(s,"roll")}else nextTurn(s);break;
   default:fail("Unknown command")
  }
  if(s.phase==="manage"&&current(s).bankrupt)nextTurn(s);
  s.version++;assertState(s);return s
 }
 function requestTimeEnd(state){const s=copy(state);if(s.phase!=="finished"){s.stopAfterRound=true;s.version++}return s}
 function assertState(s){
  require(s.players.every(p=>integer(p.cash)&&p.cash>=0&&integer(p.position)&&p.position>=1&&p.position<=40),"Invalid player state");
  require(integer(s.builds)&&s.builds>=0&&s.builds<=CONFIG.buildLimit,"Invalid build counter");
  require(supply(s).modernizations>=0&&supply(s).premium>=0,"Negative stock");
  for(const [id,a] of Object.entries(s.assets)){
   require(integer(a.level)&&a.level>=0&&a.level<=5,"Invalid level");require(a.owner===null?(!a.mortgaged&&!a.level):!!player(s,a.owner)&&!player(s,a.owner).bankrupt,"Invalid owner");
   if(a.level){const g=groupFields(Number(id));require(g.length&&g.every(f=>s.assets[f.id].owner===a.owner&&!s.assets[f.id].mortgaged),"Broken improved group");const levels=g.map(f=>s.assets[f.id].level);require(Math.max(...levels)-Math.min(...levels)<=1,"Uneven group")}
  }
  const cards=[...s.decks.A,...s.decks.K,...s.players.flatMap(p=>p.held),...s.queue.filter(t=>t.kind==="return").map(t=>t.card)];
  require(cards.length===32&&new Set(cards).size===32&&cards.every(c=>Object.values(DECKS).flat().some(d=>d.id===c)),"Card conservation");
  return true
 }
 return {start,act,requestTimeEnd,assertState};
}
export const {start,act,requestTimeEnd,assertState}=makeEngine(BOARD,DECKS,CONFIG,R);
