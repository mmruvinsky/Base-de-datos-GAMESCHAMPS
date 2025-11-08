#!/usr/bin/env bash
set -euo pipefail

DB_NAME="${DB_NAME:-test}"
URI="${URI:-mongodb://localhost:27017}"

mkdir -p schema

# 1) Índices por colección
mongosh --quiet "${URI}/${DB_NAME}" --eval '
const out = {};
db.getCollectionNames().forEach(c => { out[c] = db.getCollection(c).getIndexes(); });
print(EJSON.stringify(out, null, 2));
' > schema/indexes.json

# 2) Info completa de colecciones (incluye opciones, timeseries, etc.)
mongosh --quiet "${URI}/${DB_NAME}" --eval '
const infos = db.getCollectionInfos({}, true);
print(EJSON.stringify(infos, null, 2));
' > schema/collections_info.json

# 3) Validadores (si existen)
mongosh --quiet "${URI}/${DB_NAME}" --eval '
const infos = db.getCollectionInfos({}, true);
const vals = {};
infos.forEach(ci => { if (ci.options && ci.options.validator) vals[ci.name] = ci.options.validator; });
print(EJSON.stringify(vals, null, 2));
' > schema/validators.json

echo "✅ Schema exportado en schema/indexes.json, schema/collections_info.json y schema/validators.json"
