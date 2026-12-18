#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
