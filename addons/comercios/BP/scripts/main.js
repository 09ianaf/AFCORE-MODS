import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

// Tienda inicial: se abre al interactuar con aldeanos o NPC etiquetados "af_shop".
// Cada NPC puede tener su texto mediante el nombre visible; los catálogos se afinan en siguientes versiones.
const goods=[
 {id:"minecraft:bread",label:"Pan",buy:5,sell:2},
 {id:"minecraft:apple",label:"Manzana",buy:4,sell:1},
 {id:"minecraft:torch",label:"Antorcha",buy:3,sell:1},
 {id:"minecraft:iron_ingot",label:"Lingote de hierro",buy:20,sell:10},
 {id:"minecraft:gold_ingot",label:"Lingote de oro",buy:30,sell:15}
];
function balance(p){return Number(p.getDynamicProperty("afcore:coins")??0);}
function setBalance(p,n){p.setDynamicProperty("afcore:coins",Math.max(0,n));}
async function trade(p,npc){
 const name=npc.nameTag||"Comerciante";
 const menu=new ActionFormData().title(name).body("¡Bienvenido!\nMonedas: "+balance(p)).button("Comprar").button("Vender").button("Salir");
 const choice=await menu.show(p);if(choice.canceled||choice.selection===2)return;
 const selling=choice.selection===1;
 const form=new ActionFormData().title((selling?"Vender a ":"Comprar en ")+name).body("Elige un artículo:");
 for(const g of goods)form.button(g.label+" — "+(selling?g.sell:g.buy)+" monedas");
 const r=await form.show(p);if(r.canceled||r.selection===undefined)return;
 const g=goods[r.selection],inv=p.getComponent("inventory").container;
 if(selling){
  let slot=-1;for(let i=0;i<inv.size;i++)if(inv.getItem(i)?.typeId===g.id){slot=i;break;}
  if(slot<0){p.sendMessage("§cNo tienes ese artículo.");return;}
  const item=inv.getItem(slot);if(item.amount===1)inv.setItem(slot,undefined);else{item.amount--;inv.setItem(slot,item);}
  setBalance(p,balance(p)+g.sell);p.sendMessage("§aVenta realizada: +"+g.sell+" monedas.");
 }else{
  if(balance(p)<g.buy){p.sendMessage("§cNo tienes monedas suficientes.");return;}
  try{inv.addItem(new ItemStack(g.id,1));setBalance(p,balance(p)-g.buy);p.sendMessage("§aCompra realizada.");}
  catch{p.sendMessage("§cNo tienes espacio en el inventario.");}
 }
}
world.afterEvents.playerInteractWithEntity.subscribe(e=>{
 const t=e.target;if(t.typeId!=="minecraft:npc"&&t.typeId!=="minecraft:villager"&&!t.hasTag("af_shop"))return;
 system.run(()=>trade(e.player,t).catch(()=>e.player.sendMessage("§cNo se pudo abrir la tienda.")));
});
world.afterEvents.playerSpawn.subscribe(e=>{if(e.initialSpawn&&e.player.getDynamicProperty("afcore:coins")===undefined)e.player.setDynamicProperty("afcore:coins",0);});
