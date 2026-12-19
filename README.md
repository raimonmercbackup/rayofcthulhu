# Ray of Cthulhu

Base de aplicación web para **Ray of Cthulhu**, preparada para Cloudflare Workers.

## Stack

- Next.js con vinext, TypeScript y Tailwind CSS
- shadcn/ui para componentes
- Cloudflare Workers y D1
- Drizzle ORM para el esquema y las consultas
- Zod para validar datos

## Desarrollo local

Usa Node.js 22.23+ o 24.22+.

```bash
npm install
npm run dev
```

## Datos de juego

El modelo incluye campañas, capítulos, partidas, personajes y sus participantes.
El selector de idioma guarda la preferencia en el navegador. La traducción al catalán
y al inglés todavía es parcial: incluye la portada, Datos y las listas principales.
Las campañas pueden guardar hasta 10 imágenes; se pueden añadir y eliminar al crear
o editar una campaña, y consultar desde Media en la vista de partida.
La fecha de juego se asigna automáticamente al crear la partida. El master puede
retirar jugadores antes de iniciarla, consultar sus fichas durante la partida y
marcarla como finalizada. También puede devolver una partida en curso a la sala de
espera sin perder participantes ni notas. El ID y el enlace para unirse solo aparecen
en su vista mientras la partida espera a comenzar.
En la partida se pueden guardar notas con fecha: cada jugador ve sus propias notas
cuando empieza la sesión y el master ve todas, junto con avisos de nuevas notas mientras
tiene la partida abierta. La página general de la partida muestra todas las notas en
orden cronológico. No hay autenticación, así que no guardes información privada.
Los retratos se redimensionan y se guardan en D1 como imágenes comprimidas.
Desde Datos se pueden eliminar personajes, partidas, campañas, habilidades y
profesiones. Al eliminar una campaña se eliminan también sus capítulos, partidas,
notas e imágenes, pero no los personajes. Al eliminar un personaje se elimina su
retrato y se conserva el historial de sus notas en las partidas.
Para conectar una base D1:

1. Crea una base con `npx cf d1 create --name ray-of-cthulhu-db` y copia el ID.
2. Sustituye el ID local de ejemplo en `cloudflare.config.ts` por el ID de tu base
   antes de desplegar. El ID de ejemplo permite usar D1 localmente sin credenciales.
3. Genera nuevas migraciones después de modificar el esquema:

   ```bash
   npm run db:generate
   ```

4. Aplica las migraciones a D1 local con:

   ```bash
   npm run db:migrate -- TU_DATABASE_ID --dir ./drizzle/migrations --local
   ```

   Sustituye `TU_DATABASE_ID` por el ID configurado en `cloudflare.config.ts`.
   Omite `--local` para aplicar las migraciones a la base remota.

## Rutas principales

- `/` — Crear partida o unirse con un ID.
- `/new-game` y `/new-campaign` — Preparar sesiones y campañas.
- `/campaigns` — Consultar campañas, capítulos y partidas.
- `/games` — Consultar todas las partidas.
- `/games/<id>` — Sala opcional de la partida.
- `/games/<id>/choose-player` — Entrar como master o elegir/crear personaje.
- `/games/<id>/master` — Vista del master; las partidas nuevas abren aquí y muestran quién se ha unido.
- `/games/<id>/<character-id>` — Vista del jugador.
- `/characters` y `/characters/<id>` — Consultar personajes y sus partidas.

No hay autenticación: cualquier persona con el ID de una partida puede entrar.

## Compilar y desplegar

```bash
npm run build
npm run start
npm run deploy
```

