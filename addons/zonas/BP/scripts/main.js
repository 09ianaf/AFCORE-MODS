import { world, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
const BLOCK="afcore:protector";
const zones=new Map();
const id=(b)=>b.dimension.id+"|"+b.x+"|"+b.y+"|"+b.z;
const inZone=(z,dim,loc)=>z.dim===dim.id&&Math.abs(z.x-loc.x)<=8&&Math.abs(z.y-loc.y)<=8&&Math.abs(z.z-loc.z)<=8;
world.afterEvents.playerPlaceBlock.subscribe(e=>{
 if(e.block.typeId!==BLOCK)return;
 const b=e.block;zones.set(id(b),{dim:b.dimension.id,x:b.x,y:b.y,z:b.z,owner:e.player.id,ownerName:e.player.name,pvp:false,build:false,break:false,containers:false});
 e.player.sendMessage("§aBloque AFCORE colocado. La zona queda registrada durante esta sesión.");
});
async function settings(p,b){
 const z=zones.get(id(b));if(!z){p.sendMessage("§cZona no registrada. Coloca de nuevo el bloque en una versión posterior.");return;}
 if(p.id!==z.owner&&!p.hasTag("af_admin")){p.sendMessage("§cSolo el propietario o un admin puede configurarla.");return;}
 const props=["pvp","build","break","containers"],names=["Permitir PvP","Permitir construir","Permitir romper bloques","Permitir abrir cofres"];
 const f=new ActionFormData().title("AFCORE · Protección").body("Propietario: "+z.ownerName+"\nEstado actual:");
 for(let i=0;i<props.length;i++)f.button(names[i]+": "+(z[props[i]]?"§aSÍ":"§cNO"));
 const r=await f.show(p);if(r.canceled)return;z[props[r.selection]]=!z[props[r.selection]];settings(p,b);
}
world.afterEvents.playerInteractWithBlock.subscribe(e=>{if(e.block.typeId===BLOCK)system.run(()=>settings(e.player,e.block));});
world.beforeEvents.playerBreakBlock.subscribe(e=>{
 for(const z of zones.values()){if(inZone(z,e.block.dimension,e.block.location)&&e.player.id!==z.owner&&!e.player.hasTag("af_admin")&&!z.break)e.cancel=true;}
});
world.beforeEvents.playerPlaceBlock.subscribe(e=>{
 for(const z of zones.values()){if(inZone(z,e.block.dimension,e.block.location)&&e.player.id!==z.owner&&!e.player.hasTag("af_admin")&&!z.build)e.cancel=true;}
});
