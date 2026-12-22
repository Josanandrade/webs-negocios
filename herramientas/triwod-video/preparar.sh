#!/bin/bash
# Prepara lo necesario para grabar: PostgreSQL local con el esquema de Triwod (sin calendario ni jugadores),
# dependencias de Node y supabase-js empaquetado para servirlo en lugar del CDN. Se puede repetir sin problema.
set -e
cd "$(dirname "$0")"
command -v psql >/dev/null || { apt-get update -qq && apt-get install -y -qq postgresql >/dev/null; }
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg >/dev/null; }
V=$(ls /usr/lib/postgresql | sort -n | tail -1)
pg_lsclusters | grep -q online || { rm -f /var/lib/postgresql/$V/main/postmaster.pid; pg_ctlcluster $V main start; }
sleep 1
su postgres -c "psql -qc \"alter user postgres password 'pruebas'\"" >/dev/null
export PGPASSWORD=pruebas
psql -h 127.0.0.1 -U postgres -d postgres -qc "drop database if exists esc" -c "create database esc"
for r in anon authenticated; do psql -h 127.0.0.1 -U postgres -d postgres -qc "do \$\$ begin create role $r; exception when others then null; end \$\$"; done
gunzip -c base.sql.gz | psql -h 127.0.0.1 -U postgres -d esc -q -v ON_ERROR_STOP=1 >/dev/null
psql -h 127.0.0.1 -U postgres -d esc -Atc "select 'palabras: ' || count(*) from public.palabras"
[ -d node_modules ] || npm ci --silent
[ -f sb.mjs ] || npx esbuild entry.js --bundle --format=esm --outfile=sb.mjs --log-level=warning
echo "Listo."
