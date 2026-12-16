import * as E from "../src/engine.mjs";
import {actor,renderGame,renderSetup,commandFrom,freshDraws} from "./view.mjs";
const app=document.querySelector("#app");
const KEY="watisbiznes.local.v04";
let state=null,selected=1,partner=null,count=2,error="",deadline=null,storageWarning="";
let ui={tab:"turn",draws:[],zoom:false};
function readSaved(){
 try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(!x||x.schema!==1)return null;E.assertState(x.state);return x}catch{return null}
}
function save(){try{if(state)localStorage.setItem(KEY,JSON.stringify({schema:1,state,deadline,selected}));storageWarning=""}catch{storageWarning="Nie można zapisać gry w tej przeglądarce."}}
function removeSave(){try{localStorage.removeItem(KEY)}catch{}}
function remaining(){return deadline===null?null:Math.max(0,Math.ceil((deadline-Date.now())/1000))}
function tick(){
 if(!state||deadline===null||state.phase==="finished")return;
 if(remaining()===0&&!state.stopAfterRound){state=E.requestTimeEnd(state);save();render();return}
 const el=app.querySelector(".ticker");
 if(el){const n=remaining();el.textContent=n===0?"Kończymy rundę":Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
}
function render(){
 app.innerHTML=state?renderGame(state,selected,partner,error||storageWarning,remaining(),ui):renderSetup(count,error,!!readSaved());
}
function dispatch(cmd){
 const before=state.eventSeq;
 state=E.act(state,actor(state),cmd);error="";
 ui.draws=freshDraws(state,before);
 ui.events=state.events.filter(e=>e.seq>before);
 if(state.phase==="debt")ui.tab="assets";else if(["upgrade","sell","mortgage","redeem","liquidateGroup"].includes(cmd.type)&&state.phase==="manage")ui.tab="assets";else ui.tab="turn";
 const moved=state.events.filter(e=>e.seq>before&&e.type==="land").at(-1);
 if(moved)selected=moved.field;
 else if(state.phase==="purchase"||state.phase==="auction")selected=state.pending.field;
 if(state.phase==="roll"||ui.events.some(e=>e.type==="service"))selected=state.players[state.turn].position;
 partner=null;save();render();tick();
}
function reset(){if(state&&state.phase!=="finished"&&!window.confirm("Rozpocząć nową grę? Aktualny zapis zostanie usunięty."))return;state=null;deadline=null;selected=1;partner=null;error="";ui={tab:"turn",draws:[],zoom:false};removeSave();render()}
app.addEventListener("click",ev=>{
 const el=ev.target.closest("[data-action]");if(!el||el.disabled)return;
 try{
  const action=el.dataset.action;
  if(action==="reset"){reset();return}
  if(action==="resume"){const saved=readSaved();if(!saved)throw Error("Brak poprawnego zapisu.");state=saved.state;deadline=saved.deadline;selected=saved.selected??1;error="";ui={tab:state.phase==="debt"?"assets":"turn",draws:[],zoom:false};render();tick();return}
  if(!state)return;
  if(action==="inspect"){selected=Number(el.dataset.field);error="";ui.tab="field";render();return}
  if(action==="tab"){if(["turn","field","assets","log"].includes(el.dataset.tab)){ui.tab=el.dataset.tab;render()}return}
  if(action==="zoom"){ui.zoom=!ui.zoom;render();return}
  if(action==="dismissEvent"){ui.draws=ui.draws.filter(e=>e.seq!==Number(el.dataset.seq));render();return}
  if(action==="timeEnd"){if(window.confirm("Zakończyć rozgrywkę po obecnej rundzie?")){state=E.requestTimeEnd(state);save();render()}return}
  if(action==="bankrupt"&&!window.confirm("Ogłosić bankructwo? Tej decyzji nie można cofnąć."))return;
  dispatch(commandFrom(action,el.dataset))
 }catch(e){error=e.message;render()}
});
app.addEventListener("change",ev=>{
 const el=ev.target;
 if(el.dataset.change==="count"){const old=new FormData(el.form);count=Number(el.value);render();for(let i=0;i<count;i++){const f=app.querySelector('[name="name'+i+'"]');if(old.has("name"+i))f.value=old.get("name"+i)}app.querySelector('[name="mode"]').value=old.get("mode");app.querySelector('[name="quickStart"]').checked=old.has("quickStart")}
 if(el.dataset.change==="field"){selected=Number(el.value);ui.tab="field";render()}
 if(el.dataset.change==="partner"){partner=Number(el.value);render();const details=app.querySelector(".trade");if(details)details.open=true}
});
app.addEventListener("submit",ev=>{
 const form=ev.target;if(!form.dataset.form)return;ev.preventDefault();
 try{
  const fd=new FormData(form);
  if(form.dataset.form==="start"){
   const names=Array.from({length:count},(_,i)=>String(fd.get("name"+i)).trim());
   if(names.some(n=>!n)||new Set(names.map(n=>n.toLocaleLowerCase("pl-PL"))).size!==names.length)throw Error("Wpisz różne, niepuste nazwy graczy.");
   const mode=fd.get("mode"),seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
   state=E.start(names,seed,{roundLimit:mode==="short"?20:null,quickStart:fd.has("quickStart")});deadline=mode==="time"?Date.now()+90*60*1000:null;selected=1;partner=null;error="";ui={tab:"turn",draws:[],zoom:false};save();render();return
  }
  if(form.dataset.form==="bid"){dispatch({type:"bid",amount:Number(fd.get("amount"))});return}
  if(form.dataset.form==="trade"){const side=k=>({cash:Number(fd.get(k+"Cash")),fields:fd.getAll(k+"Field").map(Number),cards:fd.getAll(k+"Card")});dispatch({type:"offer",to:Number(form.dataset.partner),give:side("give"),take:side("take"),credit:Number(fd.get("credit")||0)})}
 }catch(e){error=e.message;render()}
});
render();setInterval(tick,1000);
