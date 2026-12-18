#!/usr/bin/env python3
"""Python runner and input validator for sql-relational-schema-normalization."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "051",
  "slug": "sql-relational-schema-normalization",
  "title": "Relational Data Modeling, Normalization, and Foreign Key Integrity",
  "description": "Designs normalized relational schemas up to BCNF with explicit primary keys, foreign key cascades, and controlled denormalization boundaries for OLTP workloads.",
  "category": "Database & SQL Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Domain Entities & Cardinality",
      "detail": "Entity list with 1:1, 1:N, and M:N relationships plus lifecycle ownership."
    },
    {
      "field": "Access Patterns & Read/Write Ratio",
      "detail": "Top 10 queries, write frequency, and latency targets (p95/p99)."
    },
    {
      "field": "Deletion & Retention Rules",
      "detail": "Whether child records cascade, restrict, or soft-archive on parent removal."
    },
    {
      "field": "Target RDBMS Engine",
      "detail": "PostgreSQL, MySQL/InnoDB, or SQLite version and extension constraints."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Extract Entities, Keys, and Functional Dependencies",
      "actions": [
        "List every domain noun, candidate natural keys, and functional dependencies between attributes.",
        "Identify repeating groups, multi-valued fields, and transitive dependencies that violate 1NF, 2NF, or 3NF."
      ]
    },
    {
      "stepTitle": "Resolve Many-to-Many and Polymorphic Associations",
      "actions": [
        "Replace comma-separated lists or array FKs with explicit junction tables carrying composite primary keys.",
        "Avoid untyped polymorphic (entity_type, entity_id) pairs; use exclusive-arc nullable FKs with CHECK constraints or class-table inheritance."
      ]
    },
    {
      "stepTitle": "Define Primary Keys and Foreign Key Actions",
      "actions": [
        "Select BIGINT GENERATED ALWAYS AS IDENTITY or time-ordered UUIDv7 for clustered/B-tree insert locality.",
        "Assign ON DELETE RESTRICT/NO ACTION by default, reserving CASCADE for owned sub-entities and SET NULL for optional references."
      ]
    },
    {
      "stepTitle": "Index Foreign Keys and Unique Natural Keys",
      "actions": [
        "Create explicit B-tree indexes on every child foreign key column (PostgreSQL does not auto-index FKs).",
        "Add UNIQUE constraints on business identifiers (email, SKU, external_id) to prevent duplicate ingestion."
      ]
    },
    {
      "stepTitle": "Audit Controlled Denormalization Boundaries",
      "actions": [
        "Document any derived counters or snapshot columns (e.g., order_item unit_price_cents) and specify whether they are immutable snapshots or trigger/async-maintained.",
        "Verify that denormalized columns cannot cause silent financial or inventory drift."
      ]
    }
  ],
  "rules": [
    "3NF rule: No non-prime attribute may be transitively dependent on a candidate key via another non-prime attribute.",
    "FK Indexing Rule: Every FOREIGN KEY column on a table > 1,000 rows must have a supporting index to prevent parent DELETE/UPDATE full table scans.",
    "Use BIGINT (8 bytes) or UUIDv7 (16 bytes, monotonic) instead of random UUIDv4 on high-insert tables to avoid B-tree page splits."
  ],
  "pitfalls": [
    "Using random UUIDv4 as a clustered primary key in InnoDB or high-churn PostgreSQL tables, causing severe buffer pool thrashing and index bloat.",
    "Relying on ORM-level cascade deletes without database FOREIGN KEY constraints, leaving orphaned rows when scripts or raw SQL run.",
    "Over-normalizing historical snapshots (e.g., linking invoice line items to mutable product prices instead of snapshotting price at purchase time)."
  ],
  "checklist": [
    "Normalized DDL migration script with explicit PKs, FKs, NOT NULL, and UNIQUE constraints.",
    "Entity-Relationship Diagram (ERD) documenting cardinality and ownership boundaries.",
    "Foreign key index coverage audit confirming zero unindexed FK columns.",
    "Denormalization justification log for any intentional 3NF exceptions."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
