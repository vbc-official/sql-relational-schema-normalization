#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="051"
SKILL_SLUG="sql-relational-schema-normalization"
REPO_URL="https://github.com/vbc-official/sql-relational-schema-normalization.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Domain Entities & Cardinality" "Entity list with 1:1, 1:N, and M:N relationships plus lifecycle ownership."
  printf '  - %s: %s\n' "Access Patterns & Read/Write Ratio" "Top 10 queries, write frequency, and latency targets (p95/p99)."
  printf '  - %s: %s\n' "Deletion & Retention Rules" "Whether child records cascade, restrict, or soft-archive on parent removal."
  printf '  - %s: %s\n' "Target RDBMS Engine" "PostgreSQL, MySQL/InnoDB, or SQLite version and extension constraints."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Normalized DDL migration script with explicit PKs, FKs, NOT NULL, and UNIQUE constraints."
  printf '%s\n' "2. [ ] Entity-Relationship Diagram (ERD) documenting cardinality and ownership boundaries."
  printf '%s\n' "3. [ ] Foreign key index coverage audit confirming zero unindexed FK columns."
  printf '%s\n' "4. [ ] Denormalization justification log for any intentional 3NF exceptions."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
