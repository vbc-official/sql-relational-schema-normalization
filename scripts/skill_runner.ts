import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
