# Relational Data Modeling, Normalization, and Foreign Key Integrity (Mô hình hóa Dữ liệu Quan hệ, Chuẩn hóa và Toàn vẹn Khóa ngoại)

> **Category / Danh mục:** Database & SQL Engineering | **Repository:** `vbc-official/sql-relational-schema-normalization` | **License:** MIT

- **EN:** Designs normalized relational schemas up to BCNF with explicit primary keys, foreign key cascades, and controlled denormalization boundaries for OLTP workloads.
- **VI:** **Mô hình hóa Dữ liệu Quan hệ, Chuẩn hóa và Toàn vẹn Khóa ngoại** - Thiết kế schema quan hệ chuẩn hóa tới BCNF với khóa chính tường minh, ràng buộc khóa ngoại cascade và ranh giới phi chuẩn hóa có kiểm soát cho tải OLTP.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Relational Data Modeling, Normalization, and Foreign Key Integrity** (**Mô hình hóa Dữ liệu Quan hệ, Chuẩn hóa và Toàn vẹn Khóa ngoại**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Designing a new transactional database schema from domain entities and business invariants.
- Refactoring legacy tables plagued by update anomalies, redundant columns, or orphaned child rows.
- Evaluating where selective denormalization or materialized views are justified for read latency.

**Sample Prompts (EN / VI):**
- *"Use `sql-relational-schema-normalization` to execute Relational Data Modeling, Normalization, and Foreign Key Integrity for my current project."*
- *"Áp dụng skill `sql-relational-schema-normalization` (Mô hình hóa Dữ liệu Quan hệ, Chuẩn hóa và Toàn vẹn Khóa ngoại) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Relational Data Modeling, Normalization, and Foreign Key Integrity."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Model entities around Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF) first so every non-key attribute depends only on the key, the whole key, and nothing but the key.
- Enforce referential integrity inside the database with explicit FOREIGN KEY constraints rather than relying solely on application-layer checks.
- Choose surrogate keys (UUIDv7 or BIGINT identity) for stability and natural/composite unique keys for business uniqueness.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Domain Entities & Cardinality** | Entity list with 1:1, 1:N, and M:N relationships plus lifecycle ownership. |
| **Access Patterns & Read/Write Ratio** | Top 10 queries, write frequency, and latency targets (p95/p99). |
| **Deletion & Retention Rules** | Whether child records cascade, restrict, or soft-archive on parent removal. |
| **Target RDBMS Engine** | PostgreSQL, MySQL/InnoDB, or SQLite version and extension constraints. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Domain Entities & Cardinality": "<Entity list with 1:1, 1:N, and M:N relationships>",
  "Access Patterns & Read/Write Ratio": "<Top 10 queries, write frequency, and latency tar>",
  "Deletion & Retention Rules": "<Whether child records cascade, restrict, or soft>",
  "Target RDBMS Engine": "<PostgreSQL, MySQL/InnoDB, or SQLite version and >"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Extract Entities, Keys, and Functional Dependencies
  - List every domain noun, candidate natural keys, and functional dependencies between attributes.
  - Identify repeating groups, multi-valued fields, and transitive dependencies that violate 1NF, 2NF, or 3NF.

### Step 2: Resolve Many-to-Many and Polymorphic Associations
  - Replace comma-separated lists or array FKs with explicit junction tables carrying composite primary keys.
  - Avoid untyped polymorphic (entity_type, entity_id) pairs; use exclusive-arc nullable FKs with CHECK constraints or class-table inheritance.

### Step 3: Define Primary Keys and Foreign Key Actions
  - Select BIGINT GENERATED ALWAYS AS IDENTITY or time-ordered UUIDv7 for clustered/B-tree insert locality.
  - Assign ON DELETE RESTRICT/NO ACTION by default, reserving CASCADE for owned sub-entities and SET NULL for optional references.

### Step 4: Index Foreign Keys and Unique Natural Keys
  - Create explicit B-tree indexes on every child foreign key column (PostgreSQL does not auto-index FKs).
  - Add UNIQUE constraints on business identifiers (email, SKU, external_id) to prevent duplicate ingestion.

### Step 5: Audit Controlled Denormalization Boundaries
  - Document any derived counters or snapshot columns (e.g., order_item unit_price_cents) and specify whether they are immutable snapshots or trigger/async-maintained.
  - Verify that denormalized columns cannot cause silent financial or inventory drift.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- 3NF rule: No non-prime attribute may be transitively dependent on a candidate key via another non-prime attribute.
- FK Indexing Rule: Every FOREIGN KEY column on a table > 1,000 rows must have a supporting index to prevent parent DELETE/UPDATE full table scans.
- Use BIGINT (8 bytes) or UUIDv7 (16 bytes, monotonic) instead of random UUIDv4 on high-insert tables to avoid B-tree page splits.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Using random UUIDv4 as a clustered primary key in InnoDB or high-churn PostgreSQL tables, causing severe buffer pool thrashing and index bloat.
- [!] Relying on ORM-level cascade deletes without database FOREIGN KEY constraints, leaving orphaned rows when scripts or raw SQL run.
- [!] Over-normalizing historical snapshots (e.g., linking invoice line items to mutable product prices instead of snapshotting price at purchase time).

### Verification Checklist
- [ ] Normalized DDL migration script with explicit PKs, FKs, NOT NULL, and UNIQUE constraints.
- [ ] Entity-Relationship Diagram (ERD) documenting cardinality and ownership boundaries.
- [ ] Foreign key index coverage audit confirming zero unindexed FK columns.
- [ ] Denormalization justification log for any intentional 3NF exceptions.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/sql-relational-schema-normalization.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\sql-relational-schema-normalization` (Windows) or `~/.gemini/config/plugins/sql-relational-schema-normalization` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/sql-relational-schema-normalization/` into `.agents/skills/sql-relational-schema-normalization` or `.claude/skills/sql-relational-schema-normalization`.

### Repository Layout / Cấu trúc tệp
```text
sql-relational-schema-normalization/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/sql-relational-schema-normalization/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
