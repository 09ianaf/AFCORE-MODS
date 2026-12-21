import { world, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
const BLOCK="afcore:protector", STORE="afcore:zones_v2", R=8;
let zones=[];
function save(){try{world.setDynamicProperty(STORE,JSON.stringify(zones));}catch{}}
function load(){try{const raw=world.getDynamicProperty(STORE);zones=raw?JSON.parse(raw):[];}catch{zones=[];}}
function key(b){return b.dimension.id+"|"+b.x+"|"+b.y+"|"+b.z;}
function inside(z,dim,loc){return z.dim===dim.id&&Math.abs(z.x-loc.x)<=R&&Math.abs(z.z-loc.z)<=R&&Math.abs(z.y-loc.y)<=6;}
function find(dim,loc){return zones.find(z=>inside(z,dim,loc));}
function admin(p){return p.hasTag("af_admin");}
function owner(p,z){return p.id===z.owner||admin(p);}
function allowed(p,z,rule){return owner(p,z)||z[rule]===true;}
load();
world.afterEvents.playerPlaceBlock.subscribe(e=>{if(e.block.typeId!==BLOCK)return;const b=e.block,z={dim:b.dimension.id,x:b.x,y:b.y,z:b.z,owner:e.player.id,ownerName:e.player.name,pvp:false,build:false,break:false,containers:false,explosions:false,mobs:false};if(zones.some(a=>inside(a,b.dimension,b.location))){e.player.sendMessage("§cNo puedes colocar una protección dentro de otra zona.");system.run(()=>{try{b.setType("minecraft:air");}catch{}});return;}zones.push(z);save();e.player.sendMessage("§aZona AFCORE creada (radio 8). Solo tú y los admins podéis modificarla.");});
async function settings(p,b){const z=zones.find(a=>a.dim===b.dimension.id&&a.x===b.x&&a.y===b.y&&a.z===b.z);if(!z){p.sendMessage("§cEsta protección no está registrada.");return;}if(!owner(p,z)){p.sendMessage("§cSolo el propietario o un admin puede configurarla.");return;}const rules=[["pvp","Permitir PvP"],["build","Permitir construir"],["break","Permitir romper bloques"],["containers","Permitir abrir cofres"],["explosions","Permitir explosiones"],["mobs","Permitir entrada de mobs hostiles"]];const f=new ActionFormData().title("AFCORE · Protección").body("Propietario: "+z.ownerName+"\nÁrea: 17 × 17 × 13 bloques\nPulsa una regla para alternarla.");for(const [k,n] of rules)f.button(n+": "+(z[k]?"§aPERMITIDO":"§cBLOQUEADO"));f.button("Eliminar protección");const r=await f.show(p);if(r.canceled)return;if(r.selection===rules.length){if(!owner(p,z))return;zones=zones.filter(a=>a!==z);save();try{b.setType("minecraft:air");}catch{}p.sendMessage("§aProtección eliminada.");return;}const k=rules[r.selection][0];z[k]=!z[k];save();p.sendMessage("§aRegla actualizada: "+rules[r.selection][1]);system.run(()=>settings(p,b));}
world.afterEvents.playerInteractWithBlock.subscribe(e=>{if(e.block.typeId===BLOCK)system.run(()=>settings(e.player,e.block).catch(()=>{}));});
world.beforeEvents.playerBreakBlock.subscribe(e=>{const z=find(e.block.dimension,e.block.location);if(e.block.typeId===BLOCK){const own=zones.find(a=>a.dim===e.block.dimension.id&&a.x===e.block.x&&a.y===e.block.y&&a.z===e.block.z);if(own&&!owner(e.player,own)){e.cancel=true;return;}if(own)system.run(()=>{zones=zones.filter(a=>a!==own);save();});}if(z&&!allowed(e.player,z,"break"))e.cancel=true;});
world.beforeEvents.playerPlaceBlock.subscribe(e=>{const z=find(e.block.dimension,e.block.location);if(z&&!allowed(e.player,z,"build"))e.cancel=true;});
world.beforeEvents.entityHurt.subscribe(e=>{const victim=e.hurtEntity;if(victim.typeId!=="minecraft:player")return;const z=find(victim.dimension,victim.location);if(!z||z.pvp)return;const src=e.damageSource?.damagingEntity;if(src?.typeId==="minecraft:player"&&!owner(src,z))e.cancel=true;});
world.beforeEvents.playerInteractWithBlock.subscribe(e=>{const z=find(e.block.dimension,e.block.location);if(!z||e.block.typeId===BLOCK)return;const id=e.block.typeId;if(/chest|barrel|shulker_box|furnace|hopper|dispenser|dropper|brewing_stand|smoker|blast_furnace/.test(id)&&!allowed(e.player,z,"containers"))e.cancel=true;});
