import {BOARD,DECKS} from "../src/data.mjs";
import * as R from "../src/rules.mjs";
import * as E from "../src/engine.mjs";

export const COLORS=["#3978b6","#b64b3b","#6d8b36","#ae7b29"];
const GROUPS={brown:"#965d39",lightblue:"#79bfdc",pink:"#ce75a2",orange:"#da9140",red:"#c34436",yellow:"#e2c34d",green:"#8aab50",navy:"#365a8a"};
const CARDS=Object.fromEntries(Object.values(DECKS).flat().map(c=>[c.id,c]));
const LABELS={roll:"Rzut kostkami",purchase:"Zakup nieruchomości",auction:"Licytacja",target:"Wybór przeciwnika",shield:"Karta ochronna",debt:"Spłata długu",trade:"Oferta handlowa",manage:"Zarządzanie majątkiem",finished:"Koniec gry"};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=x=>Number(x).toLocaleString("pl-PL")+" W";
const name=(s,id)=>id===null?"Bank":s.players[id]?.name??"—";
const button=(label,type,attrs="",disabled=false,cls="")=>`<button type="button" class="${cls}" data-action="${type}" ${attrs} ${disabled?"disabled":""}>${esc(label)}</button>`;
export function actor(s){return s.phase==="finished"?null:s.phase==="auction"?s.pending.actor:["debt","shield"].includes(s.phase)?s.pending.from:s.phase==="trade"?s.pending.to:["purchase","target"].includes(s.phase)?s.pending.id:s.turn}
export function boardPosition(id){
 if(!Number.isInteger(id)||id<1||id>40)throw Error("Nieprawidłowe pole");
 const i=id-1;
 return i<=10?[11,11-i]:i<=20?[21-i,1]:i<=30?[1,i-19]:[i-29,11];
}
function eventText(s,e){
 const who=name(s,e.id),f=e.field?R.field(e.field).name:"";
 switch(e.type){
 case "start":return "Rozpoczęto grę. Kolejność: "+e.order.map(id=>name(s,id)).join(", ");
 case "turn":return "Runda "+e.round+": "+who;
 case "roll":return who+" rzuca "+e.dice.join(" + ");
 case "move":return who+" → "+R.field(e.position).name;
 case "land":return who+" na polu "+f;
 case "gain":return who+" otrzymuje "+money(e.amount);
 case "payment":return name(s,e.from)+" płaci "+money(e.amount)+" → "+name(s,e.to);
 case "draw":return who+": "+(CARDS[e.card]?.title??e.card);
 case "buy":return who+" kupuje "+f+" za "+money(e.amount);
 case "bid":return who+" licytuje "+money(e.amount);
 case "service":return who+" czeka na serwis.";
 case "useCard":return who+" wykorzystuje "+CARDS[e.card]?.title;
 case "upgrade":return who+" modernizuje "+f;
 case "sell":return who+" sprzedaje modernizację "+f;
 case "mortgage":return who+" ustanawia hipotekę: "+f;
 case "redeem":return who+" wykupuje hipotekę: "+f;
 case "liquidateGroup":return who+" likwiduje modernizacje grupy: "+money(e.amount);
 case "trade":return name(s,e.from)+" zawiera transakcję z "+name(s,e.to);
 case "debtCredit":return name(s,e.to)+" uznaje spłatę długu majątkiem: "+money(e.amount);
 case "bankruptcy":return who+" ogłasza bankructwo.";
 case "finished":return "Koniec gry. Wygrywa: "+e.winners.map(id=>name(s,id)).join(", ");
 default:return e.type;
 }
}
// Rectangles calibrated against the approved 1248px board preview; percentages scale to all displays.
const BOARD_RECTS=Object.freeze([[1055,1085,1235,1237],[962,1085,1055,1237],[874,1085,962,1237],[778,1085,874,1237],[673,1085,778,1237],[562,1085,673,1237],[472,1085,562,1237],[375,1085,472,1237],[287,1085,375,1237],[194,1085,287,1237],[12,950,194,1237],[12,886,218,950],[12,805,218,886],[12,745,218,805],[12,670,218,745],[12,577,218,670],[12,505,218,577],[12,400,218,505],[12,324,218,400],[12,245,218,324],[12,12,184,245],[184,12,284,235],[284,12,374,235],[374,12,461,235],[461,12,549,235],[549,12,660,235],[660,12,749,235],[749,12,838,235],[838,12,947,235],[947,12,1057,235],[1057,12,1235,245],[1030,245,1235,324],[1030,324,1235,405],[1030,405,1235,510],[1030,510,1235,590],[1030,590,1235,680],[1030,680,1235,778],[1030,778,1235,875],[1030,875,1235,970],[1055,970,1235,1085]]);
export function boardRect(id){
 if(!Number.isInteger(id)||id<1||id>40)throw Error("Nieprawidłowe pole");
 const [x,y,r,b]=BOARD_RECTS[id-1];
 return [x,y,r-x,b-y].map(v=>v/1248*100);
}
const ASSET="./assets/watis/";
const TOKEN_NAMES=["service","dispenser","tanker","udt"];
const TOKEN_LABELS=["Serwis mobilny","Dystrybutor","Cysterna","Segregator UDT"];
const tokenImage=p=>`<img src="${ASSET}tokens/${TOKEN_NAMES[p.id]}.webp" alt="${TOKEN_LABELS[p.id]}" draggable="false">`;
const propertyImage=id=>ASSET+"properties/"+String(id).padStart(2,"0")+".webp";
export function renderBoard(s,selected){
 return '<div class="board graphic-board" aria-label="Plansza 40 pól"><img class="board-art" src="'+ASSET+'board.webp" alt="WATIS – Gra o przetrwanie na stacji" draggable="false">'+BOARD.map(f=>{
 const [x,y,w,h]=boardRect(f.id),a=s.assets[f.id],owner=a?.owner;
 const tokens=s.players.filter(p=>!p.bankrupt&&p.position===f.id).map(p=>`<span class="graphic-token" style="--player:${COLORS[p.id]}" title="${esc(p.name)}">${tokenImage(p)}</span>`).join("");
 const status=a?.mortgaged?"HIP":a?.level===5?"★ PREMIUM":a?.level?"+"+a.level:"";
 return `<button class="graphic-field ${owner!=null?"graphic-owned":""} ${selected===f.id?"graphic-selected":""} ${s.phase!=="finished"&&s.players[s.turn].position===f.id?"graphic-current":""}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--owner:${COLORS[owner]??"#888"}" data-action="inspect" data-field="${f.id}" title="${esc(f.name)}" aria-label="${esc(f.id+". "+f.name+(owner!=null?", właściciel: "+name(s,owner):"")+(status?", "+status:""))}">${owner!=null?`<span class="graphic-owner" title="${esc(name(s,owner))}">${owner+1}</span>`:""}${status?`<span class="graphic-status">${status}</span>`:""}<span class="graphic-tokens">${tokens}</span></button>`
 }).join("")+'</div>';
}
export function visibleDice(s){
 const turn=s.events.findLast(e=>e.type==="turn"),roll=s.events.findLast(e=>e.type==="roll");
 return roll&&(!turn||roll.seq>turn.seq)?roll.dice:[0,0];
}
export function freshDraws(s,before){return s.events.filter(e=>e.seq>before&&e.type==="draw");}
// Presentation only: replay the authoritative engine event stream.
export function replayFrames(before,after,ordered=false){
 const frames=[],positions=before.players.map(p=>p.position);
 let dice=null,card=null,startNotice=null;
 const notices=ordered?new Map(financialNotices(before,after).map(n=>[n.seq,n])):new Map();
 const add=(kind,id,ms,extra={})=>frames.push({kind,id,ms,positions:[...positions],...extra});
 for(const e of after.events.filter(e=>e.seq>before.eventSeq)){
  const notice=notices.get(e.seq);
  if(notice){if(notice.kind==="start")startNotice=notice;else add("notice",notice.id,0,{seq:e.seq,notice});}
  if(e.type==="roll"){dice=e.dice;card=null;add("rolling",e.id,360);add("dice",e.id,480,{dice:[...dice]});}
  else if(e.type==="draw"){card=CARDS[e.card];add("cardBack",e.id,280,{card:e.card});add(ordered?"cardAck":"cardFront",e.id,ordered?0:850,{card:e.card,seq:e.seq,held:after.players[e.id].held.includes(e.card)});}
  else if(e.type==="move"){
   const from=positions[e.id],to=e.position,forward=(to-from+40)%40;
   let steps=card?.effect==="back"?-card.args[0]:card?.effect==="nextControl"?forward:!card&&dice&&forward===dice[0]+dice[1]?forward:0;
   if(steps&&((from-1+steps+40)%40)+1===to){
    const ms=Math.max(65,Math.min(135,Math.floor(1600/Math.abs(steps))));
    for(let i=1;i<=Math.abs(steps);i++){positions[e.id]=((from-1+i*Math.sign(steps)+40)%40)+1;add("move",e.id,ms,{step:i,total:Math.abs(steps),back:steps<0});if(startNotice&&positions[e.id]===1){add("notice",e.id,0,{seq:startNotice.seq,notice:startNotice});startNotice=null;}}
   }else{positions[e.id]=to;add("transfer",e.id,380);}
   if(startNotice){add("notice",e.id,0,{seq:startNotice.seq,notice:startNotice});startNotice=null;}
   dice=null;card=null;
  }else if(e.type==="service"){positions[e.id]=11;add("service",e.id,650);dice=null;card=null;}
  else if(e.type==="land"){add("land",e.id,350);}
 }
 if(startNotice)add("notice",startNotice.id,0,{seq:startNotice.seq,notice:startNotice});
 return frames;
}
export const isCheckpoint=f=>f?.kind==="notice"||f?.kind==="cardAck";
const diceFace=n=>["⚀","⚁","⚂","⚃","⚄","⚅"][n-1]??"?";
export function renderReplayFrame(before,frame){
 const p=before.players[frame.id],id=frame.positions[frame.id],f=R.field(id);
 const board={...before,turn:frame.id,players:before.players.map(q=>({...q,position:frame.positions[q.id]}))};
 const card=CARDS[frame.card],isCard=frame.kind==="cardBack"||frame.kind==="cardFront";
 const headline=frame.kind==="rolling"?"Rzut kostkami…":frame.kind==="dice"?"Wynik rzutu":frame.kind==="cardBack"?(frame.card[0]==="A"?"AWARIA":"KONTROLA"):frame.kind==="cardFront"?card.title:frame.kind==="service"?"Czekasz na serwis":frame.kind==="land"?"Pole "+id+" • "+f.name:frame.kind==="transfer"?"Przeniesienie na pole "+id:frame.back?"Cofasz się":"Ruch pionka";
 const body=frame.kind==="rolling"?'<div class="replay-dice rolling" aria-label="Rzut kostkami"><span>⚄</span><span>⚂</span></div>':frame.kind==="dice"?'<div class="replay-dice" aria-label="Wynik '+frame.dice.join(" i ")+'">'+frame.dice.map(n=>'<span>'+diceFace(n)+'</span>').join("")+'</div><strong class="replay-result">'+frame.dice.join(" + ")+' = '+(frame.dice[0]+frame.dice[1])+'</strong>':isCard?'<img class="replay-card '+(frame.kind==="cardFront"?"card-reveal":"")+'" src="'+ASSET+(frame.kind==="cardBack"?"backs/"+frame.card[0]:"events/"+frame.card)+'.webp" alt="'+esc(frame.kind==="cardBack"?"Rewers talii":card.title)+'">':tokenImage(p)+'<p class="replay-position">Pole '+id+' • '+esc(f.name)+'</p>'+(frame.kind==="move"?'<p>Krok '+frame.step+' / '+frame.total+'</p>':"");
 return '<div class="replay-board" inert>'+renderBoard(board,id)+'</div><div class="replay-info"><p class="replay-player">'+esc(p.name)+'</p><h2>'+esc(headline)+'</h2>'+body+'</div>';
}
export function renderReplay(before,frame){
 return '<section class="replay-screen" role="dialog" aria-modal="true" aria-label="Przebieg ruchu"><div class="replay-top"><strong>Przebieg ruchu</strong>'+button("Pomiń animację","skipReplay")+'</div><div class="replay-content" data-replay-content>'+renderReplayFrame(before,frame)+'</div></section>';
}
export function cameraFor(field,scale=2){
 const [x,y,w,h]=boardRect(field),lim=(scale-1)*50;
 const clamp=n=>Math.max(-lim,Math.min(lim,n));
 return {scale,x:clamp((50-x-w/2)*scale),y:clamp((50-y-h/2)*scale)};
}
function cameraAttrs(field){
 const c=field?cameraFor(field):{scale:1,x:0,y:0};
 return "--cam-scale:"+c.scale+";--cam-x:"+c.x+"%;--cam-y:"+c.y+"%";
}
export function boardFrame(before,frame){
 const board={...before,turn:frame.id,players:before.players.map(p=>({...p,position:frame.positions[p.id]}))};
 return renderBoard(board,frame.positions[frame.id]);
}
export function inlineReplayStatus(before,frame){
 const f=R.field(frame.positions[frame.id]),dice=frame.dice;
 const msg=frame.kind==="rolling"?"Rzut kostkami…":frame.kind==="dice"?dice.join(" + ")+" = "+(dice[0]+dice[1]):frame.kind==="cardBack"?(frame.card[0]==="A"?"Dobierasz AWARIĘ":"Dobierasz KONTROLĘ"):frame.kind==="cardFront"?CARDS[frame.card].title:frame.kind==="service"?"Czekasz na serwis":frame.kind==="move"?"Ruch "+frame.step+"/"+frame.total:"Pole "+f.id+" • "+f.name;
 return '<div class="inline-replay-status"><div>'+ (frame.kind==="rolling"?'<span class="inline-dice rolling"><span>⚄</span><span>⚂</span></span>':dice?'<span class="inline-dice">'+dice.map(diceFace).join(" ")+'</span>':"")+'<strong>'+esc(msg)+'</strong><small>'+esc(before.players[frame.id].name)+' • '+esc(f.name)+'</small></div>'+button("Pomiń","skipReplay","",false,"small-button")+'</div>';
}
function boardHud(s){
 return `<div class="board-hud"><div class="dice" aria-label="Wynik kostek">${visibleDice(s).map(d=>`<span class="die">${d||"?"}</span>`).join("")}</div></div>`;
}
function details(s,id){
 const f=R.field(id),a=s.assets[id];
 const rows=a?[["Cena zakupu",money(f.price)],["Właściciel",a.owner===null?"Bank / wolna":name(s,a.owner)],["Hipoteka",a.mortgaged?"Aktywna":"Brak"],["Wartość hipoteki",money(f.mortgage)],["Wykup hipoteki",money(R.redemption(id))]]:[["Rodzaj",({start:"START: +200 W",tax:"Opłata do banku",wait:"Odwiedziny / oczekiwanie",parking:"Bez efektu",goWait:"Przejście na pole 11",control:"Dobierz KONTROLĘ",failure:"Dobierz AWARIĘ"})[f.type]],...(f.amount?[["Opłata",money(f.amount)]]:[])];
 if(f.type==="station"){rows.push(["Modernizacje",a.level===5?"Premium":a.level],["Koszt modernizacji",money(f.upgrade)],["Utarg podstawowy",money(f.rents[0])],["Komplet grupy",money(f.groupRent)]);f.rents.slice(1).forEach((v,i)=>rows.push([i===4?"Premium":(i+1)+" modernizacji",money(v)]))}
 if(f.type==="support")rows.push(["Utarg za 1 / 2 / 3 / 4 aktywne obiekty","25 / 50 / 100 / 200 W"]);
 if(f.type==="utility")rows.push(["Opłata","4× lub 10× suma kostek"]);
 return `<h2>${esc(f.id+". "+f.name)}</h2>${a?`<img class="property-art" src="${propertyImage(f.id)}" alt="Karta własności: ${esc(f.name)}" loading="lazy">`:""}<div class="summary">${rows.map(([k,v])=>`<span>${esc(k)}</span><strong>${esc(v)}</strong>`).join("")}</div>`;
}
function canBankrupt(s,id,amount){return s.players[id].cash+BOARD.filter(f=>s.assets[f.id]?.owner===id).reduce((n,f)=>{const a=s.assets[f.id];return n+(a.mortgaged?0:f.mortgage)+(a.level?f.upgrade*a.level/2:0)},0)<amount}
// Finance feedback is derived from completed transactions, never from estimated rent.
export function financialNotices(before,after){
 const events=after.events.filter(e=>e.seq>before.eventSeq),out=[];
 const landed=new Map();
 for(let i=0;i<events.length;i++){
  const e=events[i],next=events[i+1];
  if(e.type==="land")landed.set(e.id,e.field);
  if(["draw","move","service"].includes(e.type))landed.delete(e.id);
  if(e.type==="gain"&&e.amount>0){
   const start=next?.type==="move"&&next.id===e.id&&next.bonus===e.amount;
   out.push({seq:e.seq,kind:start?"start":"gain",id:e.id,amount:e.amount,to:e.id});
  }
  if(e.type==="payment"&&e.amount>0){
   // Purchase is an explicit decision already showing the price; no duplicate confirmation.
   if(next?.type==="buy"&&next.id===e.from&&next.amount===e.amount&&e.to===null)continue;
   const field=landed.get(e.from),asset=before.assets[field];
   const rent=field&&e.to!==null&&asset?.owner===e.to&&e.to!==e.from;
   out.push({seq:e.seq,kind:rent?"rent":"payment",id:e.from,amount:-e.amount,to:e.to,...(rent?{field}: {})});
  }
 }
 return out;
}
export function renderFinancePopup(s,notices=[]){
 if(!notices.length)return "";
 return '<div class="finance-overlay"><section class="finance-dialog" role="dialog" aria-modal="true" aria-labelledby="finance-heading"><h2 id="finance-heading">Rozliczenie ruchu</h2>'+notices.map(n=>{
  const positive=n.amount>0,heading=n.kind==="start"?"Przejście przez START":n.kind==="rent"?"Opłata za "+R.field(n.field).name:n.kind==="gain"?"Wpłata z banku":n.to===null?"Opłata do banku":"Opłata dla "+name(s,n.to);
  const detail=positive?"Otrzymuje: "+name(s,n.id):name(s,n.id)+" płaci: "+name(s,n.to);
  return '<div class="finance-line '+(positive?"positive":"negative")+'"><strong>'+esc(heading)+'</strong><div class="finance-amount">'+(positive?"+":"−")+money(Math.abs(n.amount))+'</div><small>'+esc(detail)+'</small></div>';
 }).join("")+button("OK","ackFinance","",false,"primary finance-ok")+'</section></div>';
}
export function effectForFrame(frame,available=false){
 return available&&frame?.kind==="cardBack"&&frame.card?.startsWith("A")?{src:ASSET+"effects/awaria.mp4",ms:1800}:null;
}
export function renderTurnEffect(frame,available=false){
 const effect=effectForFrame(frame,available);
 return effect?'<div class="turn-effect" aria-hidden="true"><video src="'+effect.src+'" muted autoplay playsinline preload="auto" disablepictureinpicture></video></div>':"";
}
export function renderTurnCheckpoint(s,frame){
 if(!isCheckpoint(frame))return "";
 if(frame.kind==="notice")return renderFinancePopup(s,[frame.notice]).replace('data-action="ackFinance"','data-action="ackStep"');
 const ev=CARDS[frame.card];if(!ev)return "";
 return '<div class="finance-overlay"><section class="finance-dialog turn-card-dialog" role="dialog" aria-modal="true" aria-label="'+esc(ev.title)+'"><img class="turn-event-art" src="'+ASSET+'events/'+esc(frame.card)+'.webp" alt="'+esc(ev.title)+'">'+(frame.held?'<p>Karta zachowana automatycznie.</p>':"")+button(frame.held?"Zachowaj i dalej":"OK, dalej","ackStep","",false,"primary finance-ok")+'</section></div>';
}
export function locationContext(s,ui={}){
 const p=s.players[s.turn];if(!p||s.phase==="finished")return null;
 const f=R.field(p.position),pending=["purchase","auction"].includes(s.phase)?R.field(s.pending.field):null;
 const fresh=(ui.events??[]).filter(e=>e.id===p.id||e.from===p.id||e.to===p.id);
 const landed=fresh.some(e=>["land","service","move"].includes(e.type));
 const cash=fresh.filter(e=>["gain","payment"].includes(e.type)).map(e=>({amount:e.type==="gain"?e.amount:e.from===p.id?-e.amount:e.amount,text:e.type==="gain"?"Wpłata z banku":e.from===p.id?"Dla: "+name(s,e.to):"Od: "+name(s,e.from)}));
 return {id:p.id,field:f,landed,cash,pending};
}
function locationPanel(s,ui){
 const c=locationContext(s,ui);if(!c||s.phase==="roll")return "";
 const f=c.pending??c.field,a=s.assets[f.id];
 if(!a&&["failure","control"].includes(f.type)&&ui.draws?.length)return "";
 const status=a?(a.owner===null?"Wolna nieruchomość":a.owner===c.id?"Twoja nieruchomość":"Właściciel: "+name(s,a.owner))+(a.mortgaged?" • hipoteka":""):({start:"START",wait:s.players[c.id].waiting?"Oczekujesz na serwis":"Tylko odwiedziny",parking:"Darmowy postój",failure:"AWARIA",control:"KONTROLA",tax:"Opłata do banku",goWait:"Przejście na Czekaj na Serwis"})[f.type]??"Pole specjalne";
 const caption=(s.phase==="auction"?"LICYTOWANE POLE":c.landed?"AKTUALNE POLE PO RUCHU":"AKTUALNA POZYCJA")+" • "+f.id;
 const art=a?'<img class="landing-art" src="'+propertyImage(f.id)+'" alt="Karta: '+esc(f.name)+'">':'<h3>'+esc(f.name)+'</h3>';
 const balance=s.phase==="purchase"&&a&&s.players[c.id].cash>=f.price?'Po zakupie: '+money(s.players[c.id].cash-f.price):s.phase==="purchase"?"Brak wystarczających środków":"";
 return '<div class="location-panel" aria-label="'+esc(caption)+'" style="--location-color:'+(GROUPS[f.group]??"#4c6542")+'">'+art+
 '<div class="landing-summary"><strong>'+esc(status)+'</strong>'+(balance?'<span>'+esc(balance)+'</span>':"")+
 (c.field.id!==f.id?'<span>Pozycja: '+esc(c.field.name)+'</span>':"")+
 (c.cash.length?'<div class="location-cash">'+c.cash.map(x=>'<div><strong class="'+(x.amount<0?"cash-out":"cash-in")+'">'+(x.amount<0?"−":"+")+money(Math.abs(x.amount))+'</strong> <span>'+esc(x.text)+'</span></div>').join("")+'</div>':"")+
 '</div></div>';
}
function decision(s){
 const id=actor(s),p=s.players[id],t=s.pending;
 let prompt="",actions="";
 switch(s.phase){
 case "roll":prompt=p.waiting?"Czekasz na serwis. Próba "+(p.attempts+1)+" z 3.":"";
 actions=button(p.waiting?"Spróbuj wyrzucić dublet":"Rzuć kostkami","roll","",false,"primary");
 if(p.waiting)actions+=button("Zapłać 50 W i wyjdź","leaveService","",p.cash<50)+(p.held.includes("A16")?button("Użyj karty A16","leaveCard"):"");break;
 case "purchase":{const f=R.field(t.field);prompt="";actions=button("Kup "+money(f.price),"purchase","",p.cash<f.price,"primary")+button("Licytuj","auction");break}
 case "auction":prompt=R.field(t.field).name+" • minimum: "+money(t.minimum??1)+" • aktualna oferta: "+money(t.bid)+" • prowadzi: "+(t.leader===null?"nikt":name(s,t.leader));actions=`<form data-form="bid"><input aria-label="Kwota oferty" name="amount" type="number" min="${Math.max(t.minimum??1,t.bid+1)}" max="${p.cash}" step="1" value="${Math.max(t.minimum??1,t.bid+1)}" required><button class="primary" ${p.cash<=t.bid?"disabled":""}>Licytuj</button></form>`+button("Pas","pass");break;
 case "target":prompt=CARDS[t.card].title+": wybierz przeciwnika.";actions=t.plan.eligible.map(q=>button(name(s,q),"target",'data-target="'+q+'"')).join("");break;
 case "shield":prompt="Do zapłaty "+money(t.amount)+". Możesz wykorzystać "+CARDS[t.shield].title+".";actions=button("Użyj karty","shieldYes","",false,"primary")+button("Zapłać","shieldNo");break;
 case "debt":prompt="Dług: "+money(t.amount)+" wobec "+name(s,t.to)+". Dostępne środki: "+money(p.cash)+". Sprzedaj modernizacje, obciąż hipoteką lub handluj.";actions=button("Spłać dług","settle","",p.cash<t.amount,"primary")+button("Bankructwo","bankrupt","",!canBankrupt(s,id,t.amount),"danger");break;
 case "trade":prompt=name(s,t.from)+" proponuje wymianę. Otrzymujesz: "+describeSide(t.give)+". Oddajesz: "+describeSide(t.take)+"."+(t.credit?" Umorzenie uzgodnionej części długu: "+money(t.credit)+".":"")+" Przy nabyciu obciążonej nieruchomości bank pobierze 10% hipoteki (w górę do pełnego W).";actions=button("Akceptuję","acceptTrade","",false,"primary")+button("Odrzucam","rejectTrade");break;
 case "manage":prompt=s.extra&&!p.waiting?"Dublet: dodatkowy rzut.":"";actions=button(s.extra&&!p.waiting?"Przejdź do dodatkowego rzutu":"Zakończ turę","end","",false,"primary");break;
 case "finished":prompt="Wygrywa: "+s.winners.map(q=>name(s,q)).join(", ")+". Wynik wg majątku netto.";actions=button("Nowa gra","reset");break;
 }
 if(["roll","purchase","manage"].includes(s.phase))return (prompt?`<p>${esc(prompt)}</p>`:"")+`<div class="actions ${s.phase==="roll"?"roll-actions":"compact-actions"}">${actions}</div>`;
 return `<p class="decision-prompt">${esc(prompt)}</p><div class="actions">${actions}</div>`;
}
function describeSide(x){return [x.cash?money(x.cash):"",...x.fields.map(f=>R.field(f).name),...x.cards.map(c=>CARDS[c].title)].filter(Boolean).join(", ")||"nic"}
function upgradeHint(s,f,id){
 const a=s.assets[f.id],g=R.groupFields(f.id);
 if(a.level===5)return "Osiągnięto poziom Premium.";
 if(!g.every(q=>s.assets[q.id].owner===id))return "Do modernizacji potrzebujesz całej grupy kolorystycznej.";
 if(g.some(q=>s.assets[q.id].mortgaged))return "Najpierw wykup hipoteki w całej grupie.";
 if(g.some(q=>s.assets[q.id].level<a.level))return "Najpierw rozbuduj pozostałe stacje do tego poziomu.";
 if(s.players[id].cash<f.upgrade)return "Brakuje gotówki na modernizację.";
 if((s.builds??0)>=3)return "Wykorzystano limit modernizacji w tej turze.";
 return "Brak dostępnych znaczników rozwoju.";
}
function assets(s,id){
 if(id===null)return "";
 const p=s.players[id],manage=s.phase==="manage",debt=s.phase==="debt";
 const owned=BOARD.filter(f=>s.assets[f.id]?.owner===id);
 return `<h2>Majątek: ${esc(p.name)}</h2><p class="muted">Netto ${money(R.netWorth(s,id))} • Wolne modernizacje: ${R.supply(s).modernizations} • Premium: ${R.supply(s).premium} • Budowy w turze: ${s.builds??0}/3</p>`+owned.map(f=>{
 const a=s.assets[f.id],g=R.groupFields(f.id);
 const controls=manage||debt?button("Modernizuj "+money(f.upgrade??0),"upgrade",'data-field="'+f.id+'"',!manage||!R.upgradeAllowed(s,f.id,id))+
 button("Sprzedaj modernizację","sell",'data-field="'+f.id+'"',!R.upgradeAllowed(s,f.id,id,-1))+
 (a.mortgaged?button("Wykup "+money(R.redemption(f.id)),"redeem",'data-field="'+f.id+'"',!manage||p.cash<R.redemption(f.id)):button("Hipoteka +"+money(f.mortgage),"mortgage",'data-field="'+f.id+'"',!R.mortgageAllowed(s,f.id,id)))+
 (debt&&p.cash<s.pending.amount&&g.some(q=>s.assets[q.id].level===5)&&R.supply(s).modernizations<4?button("Awaryjna likwidacja grupy","liquidateGroup",'data-field="'+f.id+'"',false,"danger"):""):"";
 return `<div class="asset"><strong>${esc(f.name)}</strong> <span class="muted">${a.mortgaged?"HIPOTEKA":a.level===5?"Premium":"Poziom "+a.level}</span><div class="actions">${controls}</div>${manage&&f.type==="station"&&!R.upgradeAllowed(s,f.id,id)?`<p class="muted">${esc(upgradeHint(s,f,id))}</p>`:""}</div>`
 }).join("")+(owned.length?"":"<p>Brak nieruchomości.</p>")+`<p class="muted">Karty zachowane: ${esc(p.held.map(c=>CARDS[c].title).join(", ")||"brak")}</p>`;
}
const GROUP_NAMES={brown:"Małopolska",lightblue:"Kujawy",pink:"Poznań",orange:"Dolny Śląsk",red:"Konin",yellow:"Włocławek",green:"Golina i okolice",navy:"Wielkopolska Premium"};
export function groupProgress(s,id){
 return Object.keys(GROUP_NAMES).map(group=>{
  const fields=BOARD.filter(f=>f.group===group);
  const own=fields.filter(f=>s.assets[f.id].owner===id);
  const missing=fields.filter(f=>s.assets[f.id].owner!==id).map(f=>({id:f.id,name:f.name,owner:s.assets[f.id].owner,price:f.price,tradable:!R.groupFields(f.id).some(q=>s.assets[q.id].level>0)}));
  const blocked=own.filter(f=>s.assets[f.id].mortgaged).map(f=>f.name);
  return {group,name:GROUP_NAMES[group],size:fields.length,owned:own.length,missing,blocked,complete:own.length===fields.length&&!blocked.length,buildCost:fields.reduce((n,f)=>n+Math.max(0,3-s.assets[f.id].level)*f.upgrade,0)};
 }).filter(g=>g.owned>0).sort((a,b)=>Number(b.complete)-Number(a.complete)||(a.size-a.owned)-(b.size-b.owned));
}
function groupPanel(s,id){
 const groups=groupProgress(s,id);
 if(!groups.length)return '<p class="muted">Kup pierwszą stację, aby śledzić postęp kompletowania grup.</p>';
 return '<details><summary>Grupy stacji i możliwości negocjacji</summary>'+groups.map(g=>`<div class="asset"><strong>${esc(g.name)} • ${g.owned}/${g.size}</strong><p class="muted">${g.complete?"Komplet aktywny: możliwa równomierna rozbudowa.":g.missing.length===0?"Komplet obciążony hipoteką.":"Brakuje "+g.missing.length+" stacji."}</p>${g.blocked.length?'<p class="muted">Hipoteki: '+esc(g.blocked.join(", "))+'</p>':""}${g.missing.map(f=>'<p class="muted">'+esc(f.name)+' — '+esc(f.owner===null?"wolna, cena "+money(f.price):name(s,f.owner)+(f.tradable?" (można negocjować)":" (grupa zabudowana)"))+'</p>').join("")}${g.complete?'<p class="muted">Nakłady do poziomu 3 na wszystkich stacjach: '+money(g.buildCost)+'</p>':""}</div>`).join("")+'</details>';
}
function tradeForm(s,id,partner){
 if(!["manage","debt"].includes(s.phase))return "";
 const rivals=s.players.filter(p=>p.id!==id&&!p.bankrupt);
 if(!rivals.length)return "";
 if(!rivals.some(p=>p.id===partner))partner=rivals[0].id;
 const side=(who,key)=>`<fieldset><legend>${esc(name(s,who))}</legend><label>Gotówka W<input name="${key}Cash" type="number" min="0" max="${s.players[who].cash}" value="0" step="1" required></label>${BOARD.filter(f=>s.assets[f.id]?.owner===who&&R.groupFields(f.id).every(g=>!s.assets[g.id].level)).map(f=>`<label class="check"><input type="checkbox" name="${key}Field" value="${f.id}">${esc(f.name)}${s.assets[f.id].mortgaged?" (hipoteka)":""}</label>`).join("")}${s.players[who].held.map(c=>`<label class="check"><input type="checkbox" name="${key}Card" value="${c}">${esc(CARDS[c].title)}</label>`).join("")}</fieldset>`;
 return `<details class="trade"><summary>Handel z innym graczem</summary><label>Partner<select data-change="partner">${rivals.map(q=>`<option value="${q.id}" ${q.id===partner?"selected":""}>${esc(q.name)}</option>`).join("")}</select></label><form data-form="trade" data-partner="${partner}"><div class="trade-columns">${side(id,"give")}${side(partner,"take")}</div>${s.phase==="debt"&&s.pending.to===partner?`<label>Uzgodniona spłata długu majątkiem (W)<input name="credit" type="number" min="0" max="${s.pending.amount}" value="0" step="1"></label>`:""}<p class="muted">Nabycie obciążonego pola: opłata 10% hipoteki do banku.</p><button class="primary">Złóż ofertę</button></form></details>`;
}
const heldHint=id=>id==="A16"?"Wyjście z serwisu lub ochrona przed kwalifikującą się opłatą AWARIA do 150 W.":id==="K16"?"Ochrona przed kwalifikującą się opłatą KONTROLA.":"";
function eventNotice(s,draws){
 if(!draws.length)return "";
 return '<div class="event-stack" aria-label="Nowe zdarzenia">'+draws.map((last,i)=>{
 const ev=CARDS[last.card];if(!ev)return "";
 const until=draws[i+1]?.seq??Infinity,held=s.players[last.id]?.held.includes(last.card);
 const effects=s.events.filter(e=>e.seq>last.seq&&e.seq<until&&["gain","payment","service","useCard","land"].includes(e.type)).map(e=>eventText(s,e));
 return '<article class="event '+(last.card[0]==="A"?"failure":"control")+'"><img class="event-art" src="'+ASSET+'events/'+esc(last.card)+'.webp" alt="'+esc(ev.title)+'">'+(held?'<p class="held-confirm">Karta automatycznie zachowana przez '+esc(name(s,last.id))+'. Dostępna w zakładce Karty.</p>':"")+(effects.length?'<p class="event-effects">'+esc(effects.join(" • "))+'</p>':"")+button(held?"Zachowaj i zamknij":"OK","dismissEvent",'data-seq="'+last.seq+'"',false,"small-button")+'</article>';
 }).join("")+'</div>';
}
export function heldCards(s,id){
 if(id===null)return "<p>Gra zakończona.</p>";
 const p=s.players[id];
 return '<h2>Karty: '+esc(p.name)+'</h2>'+(p.held.length?p.held.map(c=>'<article class="held-card"><img class="event-art" src="'+ASSET+'events/'+esc(c)+'.webp" alt="'+esc(CARDS[c].title)+'"><p>'+esc(heldHint(c))+'</p>'+ (s.phase==="roll"&&p.waiting&&c==="A16"?button("Użyj: wyjdź z serwisu","leaveCard","",false,"primary"):s.phase==="shield"&&s.pending.shield===c?button("Użyj karty teraz","shieldYes","",false,"primary"):'<p class="muted">Gra zaproponuje użycie w odpowiednim momencie.</p>')+'</article>').join(""):'<p>Nie masz zachowanych kart.</p>') ;
}
export function renderGame(s,selected=1,partner=null,error="",remaining=null,ui={}){
 const id=actor(s),tab=["turn","field","assets","cards","log"].includes(ui.tab)?ui.tab:"turn",draws=Array.isArray(ui.draws)?ui.draws:[];
 const ordered=s.phase==="finished"?[...s.players].sort((a,b)=>Number(a.bankrupt)-Number(b.bankrupt)||R.netWorth(s,b.id)-R.netWorth(s,a.id)):s.players;
 const f=R.field(selected);
 const tabs=[["turn","Plansza"],["assets","Majątek"],["cards","Karty ("+(id===null?0:s.players[id].held.length)+")"],["log","Dziennik"]];
 const nav=tabs.map(([key,label])=>`<button type="button" class="ux-tab ${key===tab?"chosen":""}" data-action="tab" data-tab="${key}" aria-pressed="${key===tab}">${label}</button>`).join("");
 const history=n=>s.events.slice(-n).reverse().map(e=>`<li>${esc(eventText(s,e))}</li>`).join("");
 const hide=key=>tab===key?"":" hidden";
 return `${error?`<p class="error" role="alert">${esc(error)}</p>`:""}<section class="panel players-panel ux-players" aria-label="Gracze"><div class="players">${ordered.map(p=>`<div class="player ${p.id===id?"active":""} ${p.bankrupt?"out":""}" style="--player:${COLORS[p.id]}"><div class="player-name">${tokenImage(p)}<strong>${esc(p.name)}</strong></div><div class="money">${money(p.cash)}</div><div class="muted">Netto ${money(R.netWorth(s,p.id))} • ${p.bankrupt?"Bankrut":p.waiting?"Serwis":esc(R.field(p.position).name)}</div></div>`).join("")}</div></section><div class="layout ux-layout" data-tab="${tab}" data-replaying="${!!ui.replaying}"><section class="panel board-panel ux-board"><div class="board-scroll ${ui.zoom?"zoomed":""} ${ui.focus&&!ui.zoom||ui.replaying?"camera-active":""}"${ui.replaying?" inert":""}><div class="camera-stage" style="${cameraAttrs(ui.zoom?null:ui.focus)}">${renderBoard(s,selected)}</div></div><div class="board-tools"><small>Runda ${s.round}</small>${button(ui.focus?"Cała plansza":ui.zoom?"Dopasuj":"Powiększ","zoom","",!!ui.replaying,"small-button")}</div><div class="live-board-hud">${ui.replaying?inlineReplayStatus(s,ui.frame):s.phase==="roll"?"":boardHud(s)}</div><label class="mobile-fields"${ui.replaying?" hidden":""}>Podgląd dowolnego pola<select data-change="field">${BOARD.map(f=>`<option value="${f.id}" ${f.id===selected?"selected":""}>${esc(f.id+". "+f.name)}</option>`).join("")}</select></label></section><div class="ux-side"${ui.replaying?" inert":""}><section class="panel decision${ui.reveal?" card-arrival":""}" aria-live="polite">${eventNotice(s,draws)}${locationPanel(s,ui)}${decision(s)}${s.phase==="debt"?button("Przejdź do majątku","tab",'data-tab="assets"',false,""):""}</section><nav class="ux-tabs" aria-label="Widoki gry">${nav}</nav><section class="panel selection"${hide("field")}>${details(s,selected)}${button("Wróć do tury","tab",'data-tab="turn"')}</section><section class="panel assets-panel"${hide("assets")}>${assets(s,id)}${id===null?"":groupPanel(s,id)+tradeForm(s,id,partner)}</section><section class="panel cards-panel"${hide("cards")}>${heldCards(s,id)}</section><section class="panel log-panel"${hide("log")}><h2>Dziennik zdarzeń</h2><ol class="log">${history(100)}</ol></section></div></div><div class="toolbar ux-toolbar"><strong>Runda ${s.round} • Tura: ${esc(name(s,s.turn))}</strong><span class="ticker">${remaining===null?"Tryb klasyczny":remaining<=0?"Kończymy rundę":Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")}</span><details class="game-menu"><summary>Opcje • v0.7.7</summary><div class="actions">${button("Zakończ po rundzie","timeEnd","",s.stopAfterRound||s.phase==="finished")}${button("Nowa gra","reset")}</div></details></div>${ui.replaying?'<div class="checkpoint-host"></div>':ui.queue?.length?renderTurnCheckpoint(s,ui.queue[0]):renderFinancePopup(s,ui.finance??[])}`;
}
export function renderSetup(count=2,error="",saved=false){
 return `<section class="panel setup"><h1>Gra o przetrwanie na stacji</h1><p>Buduj sieć, kompletuj grupy i przeżyj kolejną kontrolę. Gra lokalna: gracze przekazują sobie urządzenie.</p>${error?`<p role="alert" class="error">${esc(error)}</p>`:""}${saved?button("Wznów zapisaną grę","resume","",false,"primary"):""}<form data-form="start"><label>Liczba graczy<select data-change="count">${[2,3,4].map(n=>`<option value="${n}" ${count===n?"selected":""}>${n}</option>`).join("")}</select></label>${Array.from({length:count},(_,i)=>`<label>Gracz ${i+1}<input name="name${i}" value="Gracz ${i+1}" required maxlength="30"></label>`).join("")}<label>Tryb<select name="mode"><option value="classic">Klasyczny (do bankructwa)</option><option value="time">90 minut + dokończenie rundy</option><option value="short">Testowy (20 rund)</option></select></label><label class="check"><span><input type="checkbox" name="quickStart"> Szybki start: 2 losowe nieruchomości kupione po cenie katalogowej przez każdego</span></label><button class="primary">Rozpocznij grę</button></form></section>`;
}
export function commandFrom(action,data={}){
 const field=Number(data.field);
 if(["roll","leaveService","pass","settle","bankrupt","end"].includes(action))return {type:action};
 if(["upgrade","sell","mortgage","redeem","liquidateGroup"].includes(action))return {type:action,field};
 if(action==="leaveCard")return {type:"leaveService",card:true};
 if(action==="purchase"||action==="auction")return {type:"purchase",buy:action==="purchase"};
 if(action==="target")return {type:"target",target:Number(data.target)};
 if(action==="shieldYes"||action==="shieldNo")return {type:"shield",use:action==="shieldYes"};
 if(action==="acceptTrade"||action==="rejectTrade")return {type:"respond",accept:action==="acceptTrade"};
 throw Error("Nieznane działanie");
}
