# AFCORE-MODS

Repositorio central de complementos para Minecraft Bedrock y Aternos.

## Complementos
- **AFCORE Comercios** — NPC personalizados persistentes, diálogos y tiendas separadas de compra y venta.
- **AFCORE Tiempo** — límite diario de 2 horas por jugador, ampliaciones administrativas y registro de cambios.
- **AFCORE Zonas** — bloque de protección con ajustes de PvP, construcción, destrucción, explosiones, mobs hostiles y cofres.

## Estructura
Cada complemento tendrá su propio Behavior Pack (BP) y Resource Pack (RP) dentro de addons/<nombre>/.

```
addons/
  comercios/BP/
  comercios/RP/
  tiempo/BP/
  tiempo/RP/
  zonas/BP/
  zonas/RP/
.github/workflows/build-addons.yml
scripts/build-addons.mjs
```

Cada cambio en main ejecuta la validación y empaqueta los complementos que ya tengan sus dos packs y manifiestos válidos. Los archivos .mcaddon aparecerán como artefactos descargables en GitHub Actions.

Un complemento no se considera terminado solo porque compile: hay que probarlo dentro de Minecraft Bedrock y después en Aternos. La versión objetivo de Bedrock y Script API se fijará antes de implementar los scripts definitivos.
