import {BOARD,DECKS,CONFIG} from "./data.mjs";

export function field(id){if(!Number.isInteger(id)||id<1||id>40)throw Error("Invalid field");return BOARD[id-1]}

export function groupFields(id){const f=field(id);return f.type==="station"?BOARD.filter(x=>x.type==="station"&&x.group===f.group):[]}

export function active(s,id,player){const a=s.assets[id];return a?.owner===player&&!a.mortgaged}

export function createGame(names){
 if(!Array.isArray(names)||names.length<CONFIG.minPlayers||names.length>CONFIG.maxPlayers||names.some(n=>typeof n!=="string"||!n.trim()))throw Error("Invalid players");
 return {players:names.map((name,i)=>({id:i,name:name.trim(),cash:CONFIG.initialCash,position:1,waiting:false,bankrupt:false,held:[]})),assets:Object.fromEntries(BOARD.filter(f=>f.price).map(f=>[f.id,{owner:null,mortgaged:false,level:0}]))};
}

export function move(position,steps,awardStart=true){
 field(position);if(!Number.isInteger(steps)||Math.abs(steps)>40)throw Error("Invalid movement");
 const n=position-1+steps;
 return {position:((n%40+40)%40)+1,bonus:awardStart&&steps>0&&n>=40?CONFIG.startBonus:0};
}

export function rent(s,id,dice){
 const f=field(id),a=s.assets[id];
 if(!a||a.owner===null||a.mortgaged)return 0;
 if(f.type==="station"){if(a.level)return f.rents[a.level];return groupFields(id).every(x=>active(s,x.id,a.owner))?f.groupRent:f.rents[0]}
 const count=BOARD.filter(x=>x.type===f.type&&active(s,x.id,a.owner)).length;
 if(f.type==="support")return 25*2**(count-1);
 if(!Number.isInteger(dice)||dice<2||dice>12)throw Error("Invalid movement dice");
 return dice*(count===2?10:4);
}

export function supply(s){const a=Object.values(s.assets);return {modernizations:CONFIG.modernizations-a.reduce((n,x)=>n+(x.level<5?x.level:0),0),premium:CONFIG.premium-a.filter(x=>x.level===5).length}}

export function upgradeAllowed(s,id,player,delta=1){
 const f=field(id),a=s.assets[id],p=s.players.find(x=>x.id===player);
 if(!p||p.bankrupt||f.type!=="station"||!active(s,id,player)||![1,-1].includes(delta))return false;
 const g=groupFields(id);if(!g.every(x=>active(s,x.id,player)))return false;
 const next=a.level+delta;if(next<0||next>5)return false;
 const levels=g.map(x=>x.id===id?next:s.assets[x.id].level);
 if(Math.max(...levels)-Math.min(...levels)>1)return false;
 const stock=supply(s);
 if(delta===1)return (s.builds??0)<CONFIG.buildLimit&&p.cash>=f.upgrade&&(next===5?stock.premium>0:stock.modernizations>0);
 return a.level!==5||stock.modernizations>=4;
}

export function mortgageAllowed(s,id,player){
 const a=s.assets[id];return !!a&&active(s,id,player)&&a.level===0&&groupFields(id).every(x=>s.assets[x.id].level===0);
}

export function redemption(id){const f=field(id);if(!f.mortgage)throw Error("Not property");return Math.ceil(f.mortgage*110/100)}

export function netWorth(s,player){const p=s.players.find(x=>x.id===player);return p.cash+BOARD.filter(f=>s.assets[f.id]?.owner===player).reduce((n,f)=>{const a=s.assets[f.id];return n+f.price-(a.mortgaged?redemption(f.id):0)+(a.level?f.upgrade*a.level/2:0)},0)}

export function cardPlan(s,player,cardId,die=1){
 const c=Object.values(DECKS).flat().find(x=>x.id===cardId);if(!c)throw Error("Unknown card");const p=s.players.find(x=>x.id===player);if(!p||p.bankrupt)throw Error("Invalid player");
 const [a,b,d]=c.args;const rivals=s.players.filter(x=>x.id!==player&&!x.bankrupt);
 switch(c.effect){
 case "pay":return {kind:"pay",amount:a};
 case "gain":return {kind:"gain",amount:a};
 case "discount":return {kind:"pay",amount:active(s,b,player)?d:a};
 case "bonus":return {kind:"gain",amount:active(s,b,player)?d:a};
 case "dieFailure":case "dieControl":
 if(!Number.isInteger(die)||die<1||die>6)throw Error("Invalid event die");
 return c.effect==="dieFailure"?{kind:"pay",amount:die<=3?25:75}:die===6?{kind:"gain",amount:75}:die===5?{kind:"none"}:{kind:"pay",amount:die<=2?150:75};
 case "move":return {kind:"move",position:a,bonus:0,resolve:true};
 case "back":return {kind:"move",...move(p.position,-a,false),resolve:true};
 case "goWait":return {kind:"wait",position:11,bonus:0};
 case "extra":return {kind:"gain",amount:a,extra:true};
 case "targetTransfer":return {kind:"target",eligible:rivals.map(x=>x.id),amount:a,bankBonus:b,recipient:player};
 case "watch":return {kind:"watch",eligible:rivals.map(x=>x.id),max:75};
 case "hold":return {kind:"hold",cardId};
 case "nextControl":{let steps=1;while(field(move(p.position,steps).position).type!=="control")steps++;return {kind:"move",...move(p.position,steps),resolve:true}}
 case "allPay":return {kind:"allPay",eligible:rivals.map(x=>x.id),amount:a,bankBonus:b};
 case "targetPay":return {kind:"target",eligible:rivals.filter(x=>!x.waiting).map(x=>x.id),amount:a,recipient:null};
 default:throw Error("Unsupported card");
 }
}
