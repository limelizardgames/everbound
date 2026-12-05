#!/usr/bin/env bash
# Runs the end-to-end database tests against a throwaway local Postgres 15+.
# Usage: PGURL=postgres://postgres@localhost:5432 ./supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
PGURL="${PGURL:-postgres://postgres@localhost:5432}"
psql "$PGURL/postgres" -q -c "drop database if exists everbound_test" -c "create database everbound_test"
DB="$PGURL/everbound_test"
psql "$DB" -q -v ON_ERROR_STOP=1 -f supabase/tests/local_supabase_shim.sql
for f in supabase/migrations/*.sql supabase/seed.sql supabase/content_professions.sql supabase/content_crafting_v1.sql supabase/content_pvp.sql; do psql "$DB" -q -v ON_ERROR_STOP=1 -f "$f"; done
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/flow_test.sql | grep -E '^(---|ALL TESTS)'
# The v0.2 rule set replaces the placeholder one; the flow tests above still use the placeholder.
psql "$DB" -q -v ON_ERROR_STOP=1 -f supabase/content_rules_v02.sql
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/builder_test.sql | grep -E '^(---|BUILDER TESTS)'
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/gm_table_test.sql | grep -E '^(---|GM TABLE TESTS)'
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/crafting_test.sql | grep -E '^(---|CRAFTING TESTS)'
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/crafting_v2_test.sql | grep -E '^(---|CRAFTING V2 TESTS)'
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/cogm_test.sql | grep -E '^(---|CO-GM TESTS)'
psql "$DB" -v ON_ERROR_STOP=1 -f supabase/tests/session_ledger_test.sql | grep -E '^(---|SESSION LEDGER TESTS)'
