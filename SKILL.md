---
name: sql-relational-schema-normalization
description: >-
  Use when: Designing a new transactional database schema from domain entities and business invariants. Designs normalized relational schemas up to BCNF with explicit primary keys, foreign key cascades, and controlled denormalization boundaries for OLTP workloads. Produces: Normalized DDL migration script with explicit PKs, FKs, NOT NULL, and UNIQUE constraints. | Kích hoạt khi cần: Mô hình hóa Dữ liệu Quan hệ, Chuẩn hóa và Toàn vẹn Khóa ngoại - Thiết kế schema quan hệ chuẩn hóa tới BCNF với khóa chính tường minh, ràng buộc khóa ngoại cascade và ranh giới phi chuẩn hóa có kiểm soát cho tải OLTP..
---

# Relational Data Modeling, Normalization, and Foreign Key Integrity (Mô hình hóa Dữ liệu Quan hệ, Chuẩn hóa và Toàn vẹn Khóa ngoại)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Database & SQL Engineering | **Repository:** `vbc-official/sql-relational-schema-normalization`
> **VI Summary:** Thiết kế schema quan hệ chuẩn hóa tới BCNF với khóa chính tường minh, ràng buộc khóa ngoại cascade và ranh giới phi chuẩn hóa có kiểm soát cho tải OLTP.

## 1. When to Use / Khi nào kích hoạt
- Designing a new transactional database schema from domain entities and business invariants.
- Refactoring legacy tables plagued by update anomalies, redundant columns, or orphaned child rows.
- Evaluating where selective denormalization or materialized views are justified for read latency.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Model entities around Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF) first so every non-key attribute depends only on the key, the whole key, and nothing but the key.
- Enforce referential integrity inside the database with explicit FOREIGN KEY constraints rather than relying solely on application-layer checks.
- Choose surrogate keys (UUIDv7 or BIGINT identity) for stability and natural/composite unique keys for business uniqueness.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Domain Entities & Cardinality** | Entity list with 1:1, 1:N, and M:N relationships plus lifecycle ownership. |
| **Access Patterns & Read/Write Ratio** | Top 10 queries, write frequency, and latency targets (p95/p99). |
| **Deletion & Retention Rules** | Whether child records cascade, restrict, or soft-archive on parent removal. |
| **Target RDBMS Engine** | PostgreSQL, MySQL/InnoDB, or SQLite version and extension constraints. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- 3NF rule: No non-prime attribute may be transitively dependent on a candidate key via another non-prime attribute.
- FK Indexing Rule: Every FOREIGN KEY column on a table > 1,000 rows must have a supporting index to prevent parent DELETE/UPDATE full table scans.
- Use BIGINT (8 bytes) or UUIDv7 (16 bytes, monotonic) instead of random UUIDv4 on high-insert tables to avoid B-tree page splits.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Using random UUIDv4 as a clustered primary key in InnoDB or high-churn PostgreSQL tables, causing severe buffer pool thrashing and index bloat.
- [!] Relying on ORM-level cascade deletes without database FOREIGN KEY constraints, leaving orphaned rows when scripts or raw SQL run.
- [!] Over-normalizing historical snapshots (e.g., linking invoice line items to mutable product prices instead of snapshotting price at purchase time).

### Verification Checklist
- [ ] Normalized DDL migration script with explicit PKs, FKs, NOT NULL, and UNIQUE constraints.
- [ ] Entity-Relationship Diagram (ERD) documenting cardinality and ownership boundaries.
- [ ] Foreign key index coverage audit confirming zero unindexed FK columns.
- [ ] Denormalization justification log for any intentional 3NF exceptions.
