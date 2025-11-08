// Ejecutar:
// DB_NAME=test mongosh "mongodb://localhost:27017" scripts/export_schema.js

const dbName = process.env.DB_NAME || "test";
const conn = connect(`mongodb://localhost:27017/${dbName}`);

function write(path, content) {
  const tmp = "/tmp/_schema.json";
  const json = JSON.stringify(content, null, 2).replace(/"/g, '\\"');
  run(`bash -lc 'echo "${json}" > ${tmp} && mkdir -p $(dirname ${path}) && mv ${tmp} ${path}'`);
}

// Índices por colección
const indexes = {};
db.getCollectionNames().forEach(c => {
  indexes[c] = db.getCollection(c).getIndexes();
});
write("schema/indexes.json", indexes);

// Metadata colecciones (por si tenés validadores o timeseries)
const collInfo = db.getCollectionInfos({}, true);
write("schema/collections_info.json", collInfo);

print("✅ Esquema exportado en schema/indexes.json y schema/collections_info.json");
