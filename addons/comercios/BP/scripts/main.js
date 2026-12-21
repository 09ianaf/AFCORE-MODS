import { world, system, ItemStack, EquipmentSlot } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const WAND="afcore:varita_edicion";
const DELETE_WAND="afcore:varita_eliminacion";
const COIN="afcore:moneda";
const NPC_EGG="afcore:huevo_npc";
const goods=[
 {id:"minecraft:bread",label:"Pan",buy:5,sell:2},
 {id:"minecraft:apple",label:"Manzana",buy:4,sell:1},
 {id:"minecraft:torch",label:"Antorcha",buy:3,sell:1},
 {id:"minecraft:iron_ingot",label:"Lingote de hierro",buy:20,sell:10},
 {id:"minecraft:gold_ingot",label:"Lingote de oro",buy:30,sell:15}
];
function heldItem(p){
 try{return p.getComponent("equippable")?.getEquipment(EquipmentSlot.Mainhand);}
 catch{return undefined;}
}
function countCoins(p){
 const inv=p.getComponent("inventory")?.container;if(!inv)return 0;
 let n=0;for(let i=0;i<inv.size;i++){const it=inv.getItem(i);if(it?.typeId===COIN)n+=it.amount;}return n;
}
function changeCoins(p,delta){
 const inv=p.getComponent("inventory")?.container;if(!inv)return false;
 if(delta<0){
  let need=-delta;if(countCoins(p)<need)return false;
  for(let i=0;i<inv.size&&need>0;i++){
   const it=inv.getItem(i);if(it?.typeId!==COIN)continue;
   const take=Math.min(need,it.amount);need-=take;
   if(take===it.amount)inv.setItem(i,undefined);else{it.amount-=take;inv.setItem(i,it);}
  }
  return true;
 }
 let left=delta;
 while(left>0){const n=Math.min(left,64);const rem=inv.addItem(new ItemStack(COIN,n));if(rem){p.sendMessage("§eNo tienes espacio para todas las monedas.");return false;}left-=n;}
 return true;
}
async function trade(p,npc){
 const name=npc.nameTag||"Comerciante",dialogue=npc.getDynamicProperty("afcore:dialogue")||"¡Bienvenido! ¿Qué necesitas?";
 const menu=new ActionFormData().title(name).body(dialogue+"\n\nMonedas: "+countCoins(p)).button("Comprar").button("Vender").button("Salir");
 const choice=await menu.show(p);if(choice.canceled||choice.selection===2)return;
 const selling=choice.selection===1;
 const form=new ActionFormData().title((selling?"Vender a ":"Comprar en ")+name).body("Elige un artículo:");
 for(const g of goods)form.button(g.label+" — "+(selling?g.sell:g.buy)+" monedas");
 const r=await form.show(p);if(r.canceled||r.selection===undefined)return;
 const g=goods[r.selection],inv=p.getComponent("inventory")?.container;if(!inv)return;
 if(selling){
  let slot=-1;for(let i=0;i<inv.size;i++)if(inv.getItem(i)?.typeId===g.id){slot=i;break;}
  if(slot<0){p.sendMessage("§cNo tienes ese artículo.");return;}
  const item=inv.getItem(slot);if(item.amount===1)inv.setItem(slot,undefined);else{item.amount--;inv.setItem(slot,item);}
  if(changeCoins(p,g.sell))p.sendMessage("§aVenta realizada: +"+g.sell+" monedas.");
 }else{
  if(countCoins(p)<g.buy){p.sendMessage("§cNo tienes monedas suficientes.");return;}
  try{const rem=inv.addItem(new ItemStack(g.id,1));if(rem){p.sendMessage("§cNo tienes espacio.");return;}changeCoins(p,-g.buy);p.sendMessage("§aCompra realizada.");}
  catch{p.sendMessage("§cNo se pudo completar la compra.");}
 }
}
async function editNpc(p,npc){
 if(!p.hasTag("af_admin")){p.sendMessage("§cSolo administradores pueden editar comerciantes.");return;}
 const f=new ModalFormData().title("AFCORE · Editor de NPC")
  .textField("Nombre del comerciante","Nombre",npc.nameTag||"Comerciante")
  .textField("Diálogo de bienvenida","Texto que verá el jugador",String(npc.getDynamicProperty("afcore:dialogue")||"¡Bienvenido! ¿Qué necesitas?"));
 const r=await f.show(p);if(r.canceled)return;
 const name=String(r.formValues[0]||"Comerciante").slice(0,40),dialogue=String(r.formValues[1]||"").slice(0,250);
 npc.nameTag=name;npc.setDynamicProperty("afcore:dialogue",dialogue);if(!npc.hasTag("af_shop"))npc.addTag("af_shop");
 p.sendMessage("§aComerciante actualizado y protegido.");
}
world.afterEvents.itemUse.subscribe(e=>{
 if(e.itemStack?.typeId!==NPC_EGG)return;
 const p=e.source;
 system.run(()=>{
  try{
   const npc=p.dimension.spawnEntity("minecraft:npc",p.location);
   npc.nameTag="Nuevo comerciante";npc.addTag("af_shop");
   npc.setDynamicProperty("afcore:dialogue","¡Bienvenido! ¿Qué necesitas?");
   p.sendMessage("§aNPC AFCORE creado. Usa la varita de edición para personalizarlo.");
  }catch(err){p.sendMessage("§cNo se pudo crear el NPC en esta versión de Bedrock.");}
 });
});
world.afterEvents.entitySpawn.subscribe(e=>{
 if(e.entity.typeId==="minecraft:npc"&&!e.entity.hasTag("af_shop")){
  try{e.entity.addTag("af_shop");}catch{}
 }
});
world.afterEvents.playerInteractWithEntity.subscribe(e=>{
 const p=e.player,t=e.target,held=heldItem(p);
 if(held?.typeId===DELETE_WAND){
  system.run(()=>{
   if(!p.hasTag("af_admin")){p.sendMessage("§cSolo un administrador puede eliminar NPC.");return;}
   if(t.typeId!=="minecraft:npc"&&!t.hasTag("af_shop")){p.sendMessage("§cLa varita de eliminación solo funciona con NPC.");return;}
   try{t.remove();p.sendMessage("§aNPC eliminado correctamente.");}
   catch{p.sendMessage("§cNo se pudo eliminar este NPC.");}
  });
  return;
 }
 if(held?.typeId===WAND){
  system.run(()=>editNpc(p,t).catch(()=>p.sendMessage("§cNo se pudo abrir el editor.")));
  return;
 }
 if(!t.hasTag("af_shop"))return;
 system.run(()=>trade(p,t).catch(()=>p.sendMessage("§cNo se pudo abrir la tienda.")));
});
world.beforeEvents.entityHurt.subscribe(e=>{
 if(e.hurtEntity.typeId==="minecraft:npc"||e.hurtEntity.hasTag("af_shop"))e.cancel=true;
});
world.afterEvents.playerSpawn.subscribe(e=>{
 if(e.initialSpawn)e.player.sendMessage("§eAFCORE Comercios: las monedas físicas son tu dinero. Consíguelas en creativo o comerciando.");
});
