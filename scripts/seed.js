// Ejecutar:
// DB_NAME=test mongosh "mongodb://localhost:27017" scripts/seed.js

const dbName = process.env.DB_NAME || "test";
const dbh = connect(`mongodb://localhost:27017/${dbName}`);

function importJson(coll) {
  const path = `dataset/${coll}.json`;
  const docs = JSON.parse(cat(path));
  dbh.getCollection(coll).deleteMany({});
  if (docs.length) {
    dbh.getCollection(coll).insertMany(docs);
  }
  print(`✅ ${coll}: ${docs.length} documentos importados.`);
}

const collections = [
  "destacados",
  "equipos",
  "juegos",
  "jugadores",
  "partidos",
  "torneos",
  "usuarios"
];

collections.forEach(importJson);

print("Base resembrada exitosamente");
