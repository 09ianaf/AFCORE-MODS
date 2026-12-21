# AFCORE Zonas — especificación

## Bloque de protección
Colocar un bloque especial crea una zona vinculada al jugador propietario. Al interactuar con el bloque, el propietario o un administrador autorizado abre una interfaz tipo hoja.

## Ajustes por zona
- PvP: permitir o denegar daño entre jugadores dentro de la zona.
- Construir: permitir o denegar colocar bloques.
- Romper: permitir o denegar destruir bloques.
- Explosiones: permitir o denegar daños por explosiones.
- Mobs hostiles: permitir o denegar la entrada de criaturas hostiles.
- Cofres: impedir o permitir que jugadores no autorizados abran cofres y otros contenedores.

## Propiedad y persistencia
- El jugador que coloca el bloque es el propietario.
- Solo propietario y administradores autorizados pueden cambiar ajustes.
- Las reglas se validan en el servidor, no solo en el cliente.
- Los datos sobreviven a desconexiones y reinicios.
- Romper el bloque no permite a cualquiera desactivar la protección: retirarlo exige autorización.
- Evitar solapamientos que permitan eludir las reglas.

## Pruebas obligatorias
Probar cada ajuste por separado y combinado, jugadores autorizados/no autorizados, reinicio de Aternos, mobs, explosiones, cofres, límites y zonas solapadas.

La implementación depende de fijar la versión exacta de Bedrock y Script API y comprobar los eventos disponibles en el software del servidor.
