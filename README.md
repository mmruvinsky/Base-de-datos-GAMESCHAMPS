# 🏆 GamesChamps DB — Esports Demo (MongoDB)

> Base de datos ficticia para practicar **modelado documental**, **consultas reales** y **rendimiento** en MongoDB. Incluye **juegos, equipos, jugadores, torneos, partidos, destacados y usuarios** con estructuras anidadas (plantillas, brackets, favoritos) y métricas.

---

## 📌 Objetivos del proyecto

* Demostrar un **modelo documental** para una app de esports (home, listados, rankings, brackets, favoritos).
* Practicar **consultas** con `find` y `aggregate` (pipelines con `$unwind`, `$group`, `$project`, `$sort`, etc.).
* Diseñar y validar **índices** (simples, compuestos, multiclave, parciales) con `explain("executionStats")`.
* Medir **performance** (tiempo del servidor vs. cliente) y estrategias de ordenamientos **cubiertos por índice**.
* Incluir **utilidades de backup/restore** y **sembrado** para usar en demos y portfolio.

---

## 🧱 Colecciones y esquema (resumen funcional)

> Los ejemplos están **simplificados** (los documentos reales tienen más campos).

### `juegos`

Catálogo de juegos y su configuración (solo hicimos 8 juegos conocidos en el mundo de los Esports.)

```json
{
  "_id": ObjectId("68ff07b9223c449121491585"),
  "nombreJuego": "Counter-Strike 2",
  "genero": "Acción",
  "plataforma": "PC",
  "popularidad": { "jugadoresEstimados": 35000000, "tendencia": "Alta" },
  "configuracion": { "tamañoEquipo": 5, "rolesDisponibles": ["Entry","AWPer","IGL","Support","Anchor"] },
  "estadisticasGlobales": { "torneosActivos": 32, "equiposRegistrados": 980 },
  "activo": true,
  "creado": ISODate(...), "actualizado": ISODate(...)
}
```

### `equipos`

Equipo, plantilla (array), estadísticas y logros.

```json
{
  "nombreEquipo": "Esports Blaze-00059",
  "tag": "NZV",
  "pais": "SE",
  "juego": { "id": ObjectId("68ff07b9223c449121491585"), "nombre": "Counter-Strike 2", "tamañoEquipo": 5 },
  "plantilla": [{
    "jugadorId": ObjectId("68ff07e8223c449121565f80"),
    "nick": "IonAlpha258", "rol": "AWPer", "titular": true,
    "estadisticas": { "partidosJugados": 138, "victorias": 288, "winrate": 84.1, "mvps": 84, "kda": 4.8 }
  }],
  "estadisticas": { "partidosJugados": 141, "ganados": 79, "perdidos": 62, "winrate": 56 },
  "logros": [{ "torneo": "CS2 Championship 2025", "posicion": 1, "premio": 187083, "fecha": ISODate(...) }],
  "creado": ISODate(...), "actualizado": ISODate(...)
}
```

### `jugadores`

Perfil del jugador con stats por juego.

```json
{
  "_id": ObjectId("68ff07ba223c4491214915b5"),
  "nick": "TigerFox994_41",
  "nombreReal": "Juan Pérez",
  "pais": "TR",
  "equipoActual": { "id": null, "nombre": "Esports Keen", "rol": "Jugador", "numero": 51 },
  "estadisticasPorJuego": [{
    "juego": "Clash Royale",
    "partidosTotales": 714, "victorias": 410, "derrotas": 304,
    "winrate": 57.4, "kda": 7.5
  }],
  "popularidad": { "ranking": 112966, "indicePopularidad": 28.4 },
  "redesSociales": { "twitter": "@zenking655", "twitch": "roguegod575" },
  "creado": ISODate(...), "actualizado": ISODate(...)
}
```

### `torneos`

Torneo con inscripciones, seeds, **bracket** y premios.

```json
{
  "_id": ObjectId("68ff07fa223c44912159fdac"),
  "nombreTorneo": "Free Fire Championship 2024",
  "juego": { "id": ObjectId("68ff07b9223c44912149158b"), "nombre": "Free Fire" },
  "estado": "inscripciones abiertas",
  "fechas": { "inscripcionInicio": ISODate(...), "torneoInicio": ISODate(...), "torneoFin": ISODate(...) },
  "premios": { "bolsaTotal": 1276089, "distribucion": [{ "posicion": 1, "monto": 103006, "porcentaje": 20 }] },
  "equipos": [{ "id": ObjectId("..."), "nombre": "Team Neo-54266", "seed": 1, "region": "LATAM" }],
  "bracket": { "octavos": [{ "match": 1, "equipoA": { "seed": 1 }, "equipoB": { "seed": 16 }, "resultado": { "ganador": "A" }, "fecha": ISODate(...)}]},
  "estadisticas": { "partidosTotales": 63, "partidosJugados": 5 },
  "organizadores": { "principal": "Garena", "sede": { "ciudad": "Seúl", "pais": "SE", "estadio": "Arena 2" } },
  "creado": ISODate(...), "actualizado": ISODate(...)
}
```

### `partidos`

Partidos con referencia a torneo y equipos + resultado/MVP. (todo partido debe pertenecer a un torneo)

```json
{
  "_id": ObjectId("68ff07fe223c4491215b3dfc"),
  "torneo": { "id": ObjectId("68ff07fd223c4491215af653"), "nombre": "Rocket League Championship 2023", "juego": "Rocket League" },
  "equipoA": { "id": ObjectId("68ff07f1223c449121589715"), "nombre": "Squad Neo-16201", "pais": "AR" },
  "equipoB": { "id": ObjectId("68ff07f3223c44912158e37c"), "nombre": "Esports Ion-35760", "pais": "CO" },
  "resultado": { "scoreA": 3, "scoreB": 1, "ganador": "A", "duracionTotal": 63, "estado": "en vivo" },
  "mvpPartido": { "nick": "KeenKing596", "equipo": "Squad Neo-16201", "estadisticas": { "kdaPromedio": 4.5 } },
  "fecha": ISODate(...),
  "creado": ISODate(...), "actualizado": ISODate(...)
}
```

### `destacados`

Carrusel de **partidos destacados** para home. (prioridad en torneos y partidos depende de viewers, y en usuarios deénde de followers)

```json
{
  "tipo": "partido_destacado",
  "prioridad": 4,
  "activo": true,
  "contenido": {
    "titulo": "Partido Épico: Squad Neo-72590 vs Squad Tiger-05064",
    "partido": { "id": ObjectId("68ff0802223c4491215d4d54"), "fecha": ISODate(...), "estado": "programado" },
    "tags": ["league of legends", "destacado", "octavos"]
  },
  "creado": ISODate(...), "actualizado": ISODate(...)
}
```

### `usuarios`

Cuenta, perfil y **favoritos** (jugadores/equipos/torneos).

```json
{
  "_id": ObjectId("68ff0846223c44912176b53d"),
  "email": "user2@mail.com",
  "contraseña": "<hash bcrypt>",
  "nombreUsuario": "User_0000002",
  "perfil": { "nombre": "Kim", "apellido": "Kim", "pais": "MX", "fechaNacimiento": ISODate(...) },
  "favoritos": {
    "jugadores": [{ "id": ObjectId("68ff07ca223c4491214dd270"), "nick": "DragonPro911", "juego": "Fortnite", "notificaciones": true }],
    "equipos":   [{ "id": ObjectId("68ff07f2223c44912158ba4f"), "nombre": "Team Ion-25219", "juego": "Fortnite" }],
    "torneos":   [{ "id": ObjectId("68ff07fc223c4491215aaf78"), "nombre": "VALORANT Championship 2023", "recordatorios": ["inicio","final"] }]
  },
  "estadisticas": { "partidosVistos": 186, "horasVisualizacion": 957, "tasaAcierto": 92, "diasActivo": 196 }
}
```

---

## 🔗 Relaciones (alto nivel)

```
juegos ← equipos ← torneos ← partidos → destacados
                ↘ usuarios.favoritos (equipos/torneos/jugadores)
```

* `equipos.juego.id` → `juegos._id`
* `torneos.equipos[].id` → `equipos._id`
* `partidos.torneo.id` → `torneos._id`
* `partidos.equipoA.id` / `equipoB.id` → `equipos._id`
* `destacados.contenido.partido.id` → `partidos._id` (snapshot embebido)
* `usuarios.favoritos.*.id` → ids de jugadores/equipos/torneos

---

## ⚙️ Requisitos y puesta en marcha

1. **MongoDB** ≥ 6.0 y **MongoDB Database Tools** instaladas.
2. Crear BD `test` (o la que prefieras) y colecciones.
3. Sembrar datos (ver [Sembrado](#🌱-sembrado-rápido)) o importar desde JSON.

### Variables útiles en `mongosh`

```js
use test
const JUEGO_CS2 = ObjectId("68ff07b9223c449121491585");
```

---

## 🧭 Índices (sugeridos/clave)

```js
// destacados (home)
db.destacados.createIndex({ tipo: 1, activo: 1, prioridad: -1, _id: -1 });

// juegos
db.juegos.createIndex({ nombreJuego: 1 }, { unique: true });
db.juegos.createIndex({ activo: 1 });

// equipos
db.equipos.createIndex({ "juego.id": 1 });
db.equipos.createIndex({ nombreEquipo: 1 });
db.equipos.createIndex({ tag: 1 });
db.equipos.createIndex({ "estadisticas.winrate": -1 });

// jugadores
db.jugadores.createIndex({ nick: 1 });
db.jugadores.createIndex({ pais: 1 });
db.jugadores.createIndex({ "estadisticasPorJuego.winrate": -1 }); // multiclave

// torneos
db.torneos.createIndex({ "juego.id": 1, estado: 1, "fechas.torneoInicio": 1 });

// partidos
db.partidos.createIndex({ "torneo.id": 1, fecha: 1 });
db.partidos.createIndex({ "equipoA.id": 1, fecha: -1 });
db.partidos.createIndex({ "equipoB.id": 1, fecha: -1 });
db.partidos.createIndex({ "resultado.estado": 1 });

// usuarios
db.usuarios.createIndex({ email: 1 }, { unique: true });
db.usuarios.createIndex({ nombreUsuario: 1 }, { unique: true });
```

> **Tips**: orden del índice compuesto → `igualdad → rango → sort`.
> Evitá `SORT` en RAM si el índice ya cubre el orden.

---

## 🔎 Consultas útiles (copy/paste)

### 1) Home — últimos destacados activos

```js
db.destacados.find(
  { tipo: "partido_destacado", activo: true },
  { _id: 0, "contenido.titulo": 1, "contenido.partido.fecha": 1 }
).sort({ "contenido.partido.fecha": -1 }).limit(5)
```

### 2) Equipos por juego (listado)

```js
db.equipos.find(
  { "juego.id": JUEGO_CS2 },
  { nombreEquipo: 1, tag: 1, pais: 1 }
)
```

### 3) Ranking de equipos por winrate

```js
db.equipos.find({}, { nombreEquipo: 1, tag: 1, "estadisticas.winrate": 1 })
  .sort({ "estadisticas.winrate": -1 }).limit(20)
```

### 4) Top 50 jugadores de Clash Royale (winrate/kda)

```js
db.jugadores.aggregate([
  { $unwind: "$estadisticasPorJuego" },
  { $match: { "estadisticasPorJuego.juego": "Clash Royale" } },
  { $project: { _id: 0, nick: 1, winrate: "$estadisticasPorJuego.winrate", kda: "$estadisticasPorJuego.kda" } },
  { $sort: { winrate: -1, kda: -1 } },
  { $limit: 50 }
])
```

### 5) Torneos activos/inscripción por inicio

```js
db.torneos.find(
  { "juego.id": ObjectId("68ff07b9223c44912149158b"), estado: { $in: ["inscripciones abiertas","activo"] } },
  { nombreTorneo: 1, estado: 1, "fechas.torneoInicio": 1 }
).sort({ "fechas.torneoInicio": 1 })
```

### 6) Próximos partidos de un torneo

```js
const TID = ObjectId("68ff07fd223c4491215af653");
db.partidos.find({ "torneo.id": TID, fecha: { $gte: new Date() } })
  .sort({ fecha: 1 }).limit(20)
```

### 7) Historial reciente de un equipo (A y B)

```js
const TEAM = ObjectId("68ff07f1223c449121589715");
db.partidos.find({ "equipoA.id": TEAM }, { fecha: 1, "equipoB.nombre": 1, resultado: 1 })
  .sort({ fecha: -1 }).limit(30)
db.partidos.find({ "equipoB.id": TEAM }, { fecha: 1, "equipoA.nombre": 1, resultado: 1 })
  .sort({ fecha: -1 }).limit(30)
```

### 8) Auditoría — winrate guardado vs. calculado

```js
db.equipos.aggregate([
  { $project: {
      nombreEquipo: 1,
      winrateGuardado: "$estadisticas.winrate",
      winrateCalculado: {
        $round: [{ $multiply: [{ $divide: ["$estadisticas.ganados", "$estadisticas.partidosJugados"] }, 100] }, 1]
      }
  }},
  { $match: { $expr: { $ne: ["$winrateGuardado", "$winrateCalculado"] } } }
])
```

### 9) Segmentación de usuarios muy activos

```js
db.usuarios.find(
  { "estadisticas.horasVisualizacion": { $gte: 500 }, "estadisticas.diasActivo": { $gte: 150 } },
  { _id: 0, email: 1, nombreUsuario: 1, "estadisticas.horasVisualizacion": 1, "estadisticas.diasActivo": 1 }
).sort({ "estadisticas.horasVisualizacion": -1 }).limit(100)
```

---

## ⏱️ Medición de rendimiento

**Servidor** (engine):

```js
db.partidos.find({ "torneo.id": TID }).sort({ fecha: 1 }).explain("executionStats")
```

Claves a observar:

* `winningPlan` (IXSCAN vs COLLSCAN)
* `totalKeysExamined`, `totalDocsExamined` (mientras más bajo, mejor)
* `executionTimeMillis`
* si aparece etapa `SORT` (falta de índice que cubra el orden)

**Cliente** (round trip `mongosh`):

```js
const t0 = Date.now();
const r = db.partidos.find({ "resultado.estado": "en vivo" }).sort({ fecha: -1 }).toArray();
const t1 = Date.now();
print(`Cliente: ${t1 - t0} ms — Documentos: ${r.length}`);
```

---

## 🧰 Backup & Restore

**Carpeta en Escritorio**

```bash
mongodump --db test --out ~/Escritorio/backup_esports
```

**Comprimido en un archivo**

```bash
mongodump --db test --archive=~/Escritorio/backup_esports_$(date +%F).gz --gzip
```

**Restaurar**

```bash
mongorestore --gzip --archive=~/Escritorio/backup_esports_YYYY-MM-DD.gz --drop
```

---

## 🌱 Sembrado rápido

Importar JSONs (si los tenés exportados):

```bash
mongoimport --db test --collection juegos --file ./data/juegos.json --jsonArray
mongoimport --db test --collection equipos --file ./data/equipos.json --jsonArray
mongoimport --db test --collection jugadores --file ./data/jugadores.json --jsonArray
mongoimport --db test --collection torneos --file ./data/torneos.json --jsonArray
mongoimport --db test --collection partidos --file ./data/partidos.json --jsonArray
mongoimport --db test --collection destacados --file ./data/destacados.json --jsonArray
mongoimport --db test --collection usuarios --file ./data/usuarios.json --jsonArray
```

---

## 📄 Licencia

Dataset **ficticio** con fines educativos y de demostración. Úsalo y adáptalo libremente en proyectos y portfolio.
© 2025 — GamesChamps DB (demo).
GITHUB: @mmruvinsky
Miguel José Martín
