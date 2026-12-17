import * as E from "../src/engine.mjs";
import {actor,renderGame,renderSetup,commandFrom,freshDraws,replayFrames,cameraFor,boardFrame,inlineReplayStatus,financialNotices,isCheckpoint,renderTurnCheckpoint,effectForFrame,renderTurnEffect} from "./view.mjs?v=077";
const app=document.querySelector("#app");
const KEY="watisbiznes.local.v04";
let state=null,selected=1,partner=null,count=2,error="",deadline=null,storageWarning="";
let ui={tab:"turn",draws:[],zoom:false};
let playback=null,timer=null;
function readSaved(){
 try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(!x||x.schema!==1)return null;E.assertState(x.state);return x}catch{return null}
}
function save(){try{if(state)localStorage.setItem(KEY,JSON.stringify({schema:1,state,deadline,selected,finance:ui.finance??[],queue:ui.queue??[]}));storageWarning=""}catch{storageWarning="Nie można zapisać gry w tej przeglądarce."}}
function removeSave(){try{localStorage.removeItem(KEY)}catch{}}
function remaining(){return deadline===null?null:Math.max(0,Math.ceil((deadline-Date.now())/1000))}
function tick(){
 if(playback||ui.queue?.length||ui.finance?.length||!state||deadline===null||state.phase==="finished")return;
 if(remaining()===0&&!state.stopAfterRound){state=E.requestTimeEnd(state);save();render();return}
 const el=app.querySelector(".ticker");
 if(el){const n=remaining();el.textContent=n===0?"Kończymy rundę":Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
}
function render(){
 app.classList.toggle("game-running",!!state);
 const header=document.querySelector("body > header");if(header)header.hidden=!!state;
 app.innerHTML=state?renderGame(state,selected,partner,error||storageWarning,remaining(),ui):renderSetup(count,error,!!readSaved());
 if(state&&(ui.finance?.length||ui.queue?.length)){for(const child of app.children)if(!child.classList.contains("finance-overlay"))child.inert=true;app.querySelector(".finance-ok")?.focus({preventScroll:true});}
}
function scrollToPart(selector,smooth=true){
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 if(window.matchMedia?.("(max-width: 850px)")?.matches)app.querySelector(selector)?.scrollIntoView?.({block:"start",behavior:smooth&&!reduced?"smooth":"auto"});
}
function showResult(){
 const current=state.players[state.turn];
 ui.replaying=false;ui.zoom=false;ui.reveal=true;
 ui.focus=state.phase==="finished"?null:current.position;
 if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)ui.focus=null;
 render();tick();scrollToPart(".decision");
}
function finishReplay(){
 if(timer!==null)clearTimeout(timer);timer=null;playback=null;showResult();
}
function play(before,frames){
 if(!frames.length){render();tick();if(state.phase==="roll")scrollToPart(".ux-players");return;}
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 playback={before,frames,index:-1,paused:false};
 app.innerHTML=renderGame(before,before.players[before.turn].position,null,"",remaining(),{tab:"turn",replaying:true,frame:frames[0]});
 scrollToPart(".ux-board",false);
 const update=frame=>{
  const stage=app.querySelector(".camera-stage"),hud=app.querySelector(".live-board-hud"),host=app.querySelector(".checkpoint-host");
  if(!stage||!hud||!host){finishReplay();return false;}
  stage.innerHTML=boardFrame(before,frame);
  const c=reduced||["rolling","dice"].includes(frame.kind)?{scale:1,x:0,y:0}:cameraFor(frame.positions[frame.id],frame.kind==="move"?1.5:2.1);
  stage.style.setProperty("--cam-scale",c.scale);stage.style.setProperty("--cam-x",c.x+"%");stage.style.setProperty("--cam-y",c.y+"%");
  hud.innerHTML=inlineReplayStatus(before,frame);
  host.innerHTML=isCheckpoint(frame)?renderTurnCheckpoint(state,frame):renderTurnEffect(frame,app.dataset.awariaEffect==="1"&&!reduced);
  const video=host.querySelector("video");if(video){video.addEventListener("error",()=>{video.closest(".turn-effect")?.remove()},{once:true});}
  for(const child of app.children)if(child!==host)child.inert=isCheckpoint(frame);
  if(isCheckpoint(frame))host.querySelector(".finance-ok")?.focus({preventScroll:true});
  return true;
 };
 const delay=f=>effectForFrame(f,app.dataset.awariaEffect==="1"&&!reduced)?.ms??(f.kind==="cardBack"?180:f.kind==="move"?Math.min(f.ms,95):f.kind==="land"?350:Math.min(f.ms,380));
 const advance=(skip=false)=>{
  if(!playback||playback.paused)return;
  if(timer!==null)clearTimeout(timer);timer=null;
  let next=++playback.index;
  if(skip||reduced){while(next<frames.length&&!isCheckpoint(frames[next]))next++;playback.index=next;}
  if(next>=frames.length){finishReplay();return;}
  const f=frames[next];if(!update(f))return;
  playback.paused=isCheckpoint(f);
  if(!playback.paused)timer=setTimeout(advance,delay(f));
 };
 playback.advance=advance;advance();
}
function acknowledgeStep(){
 if(!ui.queue?.length)return;
 const step=ui.queue[0];
 if(playback&&(!playback.paused||playback.frames[playback.index].seq!==step.seq))return;
 ui.queue.shift();save();
 if(playback){playback.paused=false;playback.advance();}
 else{render();tick();scrollToPart(".decision");}
}
function dispatch(cmd){
 if(playback||ui.finance?.length||ui.queue?.length)return;
 const previous=state,before=state.eventSeq;
 state=E.act(state,actor(state),cmd);error="";
 ui.reveal=false;
 const frames=replayFrames(previous,state,true);
 ui.draws=[];
 ui.finance=[];
 ui.queue=frames.filter(isCheckpoint);
 const shown=new Set(ui.queue.filter(f=>f.kind==="notice").map(f=>f.seq));
 ui.events=state.events.filter(e=>e.seq>before&&!shown.has(e.seq));
 if(state.phase==="debt")ui.tab="assets";else if(["upgrade","sell","mortgage","redeem","liquidateGroup"].includes(cmd.type)&&state.phase==="manage")ui.tab="assets";else ui.tab="turn";
 const moved=state.events.filter(e=>e.seq>before&&e.type==="land").at(-1);
 if(moved)selected=moved.field;
 else if(state.phase==="purchase"||state.phase==="auction")selected=state.pending.field;
 if(state.phase==="roll"||ui.events.some(e=>e.type==="service"))selected=state.players[state.turn].position;
 if(state.phase==="roll"||state.phase==="finished"){ui.focus=null;ui.zoom=false;}
 partner=null;save();play(previous,frames);
}
function reset(){if(state&&state.phase!=="finished"&&!window.confirm("Rozpocząć nową grę? Aktualny zapis zostanie usunięty."))return;state=null;deadline=null;selected=1;partner=null;error="";ui={tab:"turn",draws:[],zoom:false};removeSave();render()}
app.addEventListener("click",ev=>{
 const el=ev.target.closest("[data-action]");if(!el||el.disabled)return;
 try{
  const action=el.dataset.action;
  if(action==="skipReplay"){if(playback&&!playback.paused)playback.advance(true);return}
  if(action==="ackStep"){acknowledgeStep();return}
  if(playback||ui.queue?.length)return;
  if(action==="ackFinance"){if(ui.finance?.length){ui.finance=[];save();render();scrollToPart(".decision");}return}
  if(ui.finance?.length)return;
  if(action==="reset"){reset();return}
  if(action==="resume"){const saved=readSaved();if(!saved)throw Error("Brak poprawnego zapisu.");state=saved.state;deadline=saved.deadline;selected=saved.selected??1;error="";ui={tab:state.phase==="debt"?"assets":"turn",draws:[],zoom:false,finance:Array.isArray(saved.finance)?saved.finance:[],queue:Array.isArray(saved.queue)?saved.queue.filter(isCheckpoint):[]};render();tick();scrollToPart(ui.finance.length||ui.queue.length?".decision":".ux-players",false);return}
  if(!state)return;
  if(action==="inspect"){selected=Number(el.dataset.field);error="";ui.tab="field";render();scrollToPart(".selection");return}
  if(action==="tab"){if(["turn","field","assets","cards","log"].includes(el.dataset.tab)){ui.tab=el.dataset.tab;render();scrollToPart(ui.tab==="turn"?".ux-players":ui.tab==="field"?".selection":ui.tab==="assets"?".assets-panel":ui.tab==="cards"?".cards-panel":".log-panel")}return}
  if(action==="zoom"){if(ui.focus){ui.focus=null;ui.zoom=false;}else ui.zoom=!ui.zoom;render();return}
  if(action==="dismissEvent"){ui.draws=ui.draws.filter(e=>e.seq!==Number(el.dataset.seq));render();return}
  if(action==="timeEnd"){if(window.confirm("Zakończyć rozgrywkę po obecnej rundzie?")){state=E.requestTimeEnd(state);save();render()}return}
  if(action==="bankrupt"&&!window.confirm("Ogłosić bankructwo? Tej decyzji nie można cofnąć."))return;
  dispatch(commandFrom(action,el.dataset))
 }catch(e){error=e.message;render()}
});
app.addEventListener("change",ev=>{
 if(playback||ui.finance?.length||ui.queue?.length)return;
 const el=ev.target;
 if(el.dataset.change==="count"){const old=new FormData(el.form);count=Number(el.value);render();for(let i=0;i<count;i++){const f=app.querySelector('[name="name'+i+'"]');if(old.has("name"+i))f.value=old.get("name"+i)}app.querySelector('[name="mode"]').value=old.get("mode");app.querySelector('[name="quickStart"]').checked=old.has("quickStart")}
 if(el.dataset.change==="field"){selected=Number(el.value);ui.tab="field";render();scrollToPart(".selection")}
 if(el.dataset.change==="partner"){partner=Number(el.value);render();const details=app.querySelector(".trade");if(details)details.open=true}
});
app.addEventListener("submit",ev=>{
 const form=ev.target;if(!form.dataset.form)return;ev.preventDefault();if(playback||ui.finance?.length||ui.queue?.length)return;
 try{
  const fd=new FormData(form);
  if(form.dataset.form==="start"){
   const names=Array.from({length:count},(_,i)=>String(fd.get("name"+i)).trim());
   if(names.some(n=>!n)||new Set(names.map(n=>n.toLocaleLowerCase("pl-PL"))).size!==names.length)throw Error("Wpisz różne, niepuste nazwy graczy.");
   const mode=fd.get("mode"),seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
   state=E.start(names,seed,{roundLimit:mode==="short"?20:null,quickStart:fd.has("quickStart")});deadline=mode==="time"?Date.now()+90*60*1000:null;selected=1;partner=null;error="";ui={tab:"turn",draws:[],zoom:false};save();render();scrollToPart(".ux-players",false);return
  }
  if(form.dataset.form==="bid"){dispatch({type:"bid",amount:Number(fd.get("amount"))});return}
  if(form.dataset.form==="trade"){const side=k=>({cash:Number(fd.get(k+"Cash")),fields:fd.getAll(k+"Field").map(Number),cards:fd.getAll(k+"Card")});dispatch({type:"offer",to:Number(form.dataset.partner),give:side("give"),take:side("take"),credit:Number(fd.get("credit")||0)})}
 }catch(e){error=e.message;render()}
});
app.addEventListener("keydown",ev=>{if(playback&&!playback.paused&&ev.key==="Escape"){ev.preventDefault();playback.advance(true)}});
render();setInterval(tick,1000);
