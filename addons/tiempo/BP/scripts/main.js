import { world, system } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
const DAILY=7200, ADMIN="af_admin";
const day=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
function reset(p){if(p.getDynamicProperty("afcore:day")!==day()){p.setDynamicProperty("afcore:day",day());p.setDynamicProperty("afcore:left",DAILY);for(const n of [30,15,5])p.setDynamicProperty("afcore:w"+n,false);}}
world.afterEvents.playerSpawn.subscribe(e=>{if(e.initialSpawn){reset(e.player);e.player.sendMessage("§eTu tiempo diario es de 2 horas.");}});
system.runInterval(()=>{
 for(const p of world.getPlayers()){
  if(p.hasTag(ADMIN))continue;reset(p);
  const left=Math.max(0,Number(p.getDynamicProperty("afcore:left")??DAILY)-1);p.setDynamicProperty("afcore:left",left);
  for(const n of [30,15,5]){const k="afcore:w"+n;if(left<=n*60&&!p.getDynamicProperty(k)){p.setDynamicProperty(k,true);p.sendMessage("§eTe quedan "+n+" minutos.");}}
  if(left===0){p.sendMessage("§cHas agotado tu tiempo de hoy. Vuelve mañana.");try{p.runCommand("kick @s Tiempo diario agotado");}catch{}}
 }
},20);
async function panel(p){
 const f=new ActionFormData().title("AFCORE Tiempo · Admin").body("Añadir minutos a todos los jugadores conectados.").button("+15 minutos").button("+30 minutos").button("+1 hora").button("+2 horas").button("Personalizado");
 const r=await f.show(p);if(r.canceled)return;let seconds=[900,1800,3600,7200][r.selection];
 if(r.selection===4){const m=new ModalFormData().title("Tiempo personalizado").textField("Minutos","45");const a=await m.show(p);if(a.canceled)return;seconds=Math.max(0,Math.floor(Number(a.formValues[0])*60));}
 if(!seconds)return;
 for(const t of world.getPlayers()){if(t.hasTag(ADMIN))continue;reset(t);t.setDynamicProperty("afcore:left",Number(t.getDynamicProperty("afcore:left")??DAILY)+seconds);t.sendMessage("§aSe te han añadido "+Math.round(seconds/60)+" minutos.");}
 p.sendMessage("§aTiempo añadido a los conectados. Tag admin: af_admin.");
}
world.afterEvents.itemUse.subscribe(e=>{if(e.itemStack.typeId==="minecraft:clock"&&e.source.hasTag(ADMIN))panel(e.source);});
