# LAJO COMMERCE OS — ENTERPRISE DATABASE FOUNDATION v2
## Production Ready, Multi-Tenant SaaS Relational Schema

This document outlines the authoritative database architecture for **Lajo Store OS**. The foundation has been designed from first principles to be fully multi-tenant, configuration-driven, extensible via plugin-hooks, and highly optimized for performance under extreme B2C retail and B2B wholesale transaction loads.

---

## 1. Database Naming Standards & Conventions

To maintain a clean schema footprint across 17 modules and arbitrary future plugin additions, we strictly adhere to the following standards:

- **Case Style**: Lowercase `snake_case` only.
- **Pluralization**: Table names are strictly plural (e.g., `lajo_identity_users`, `lajo_org_branches`).
- **Module Prefixing**:
  - `lajo_identity_` : Identity & Authentication
  - `lajo_org_`      : Organization & Branch Hierarchy
  - `lajo_cat_`      : Catalog Management
  - `lajo_inv_`      : Warehouses & Inventory material ledger
  - `lajo_price_`    : Multi-channel Price rules
  - `lajo_ord_`      : Orders, Carts, and RMA Returns
  - `lajo_bill_`     : Invoices & Credit Khata
  - `lajo_reward_`   : Promotional Reward funds
  - `lajo_sub_`      : Customer Subscriptions
  - `lajo_log_`      : Delivery zones and assignments
  - `lajo_crm_`      : Customer Relationship Management
  - `lajo_comm_`     : Template-driven Notification Broadcasting
  - `lajo_acc_`      : Light Business Accounting summaries
  - `lajo_rep_`      : Aggregated Custom Reporting
  - `lajo_aud_`      : Compliance Audit logging
  - `lajo_set_`      : System & Overrides configuration
  - `lajo_plg_`      : Core App Plugins & webhooks registry

### Mandatory Audit Columns (The Baseline Tuple)
Every table includes:
- `id` UUID PRIMARY KEY DEFAULT `uuid_generate_v4()`
- `tenant_id` VARCHAR(50) NOT NULL (SaaS separation context)
- `branch_id` UUID / VARCHAR(50) (applicable in multi-outlet modules)
- `created_by` VARCHAR(100) NOT NULL DEFAULT 'system'
- `updated_by` VARCHAR(100) NOT NULL DEFAULT 'system'
- `created_at` TIMESTAMP WITH TIME ZONE DEFAULT `CURRENT_TIMESTAMP`
- `updated_at` TIMESTAMP WITH TIME ZONE DEFAULT `CURRENT_TIMESTAMP`
- `deleted_at` TIMESTAMP WITH TIME ZONE (Soft delete support)
- `version` INT NOT NULL DEFAULT 1 (Optimistic concurrency locking)
- `status` VARCHAR(50) NOT NULL DEFAULT 'Active'
- `metadata` JSONB NOT NULL DEFAULT `'{}'::jsonb` (Plugin extensibility points)

---

## 2. Mermaid Entity Relationship (ER) Diagram

```mermaid
erDiagram
    lajo_org_tenants ||--o{ lajo_org_branches : "hosts"
    lajo_org_branches ||--o{ lajo_org_stores : "hosts"
    lajo_org_branches ||--o{ lajo_inv_warehouses : "owns"

    lajo_identity_roles ||--o{ lajo_identity_role_permissions : "granted"
    lajo_identity_permissions ||--o{ lajo_identity_role_permissions : "linked"
    lajo_identity_users ||--o{ lajo_identity_user_roles : "occupies"
    lajo_identity_roles ||--o{ lajo_identity_user_roles : "defines"
    lajo_identity_users ||--o{ lajo_identity_sessions : "authenticates"
    lajo_identity_users ||--o{ lajo_identity_devices : "registers"

    lajo_cat_categories ||--o{ lajo_cat_products : "classifies"
    lajo_cat_brands ||--o{ lajo_cat_products : "produces"
    lajo_cat_products ||--o{ lajo_cat_product_variants : "has"
    lajo_cat_product_variants ||--o{ lajo_inv_stock : "tracks"
    lajo_inv_warehouses ||--o{ lajo_inv_stock : "contains"
    lajo_cat_product_variants ||--o{ lajo_price_pricing_rules : "priced_by"

    lajo_ord_orders ||--o{ lajo_ord_items : "contains"
    lajo_cat_product_variants ||--o{ lajo_ord_items : "ordered_by"
    lajo_ord_orders ||--o{ lajo_ord_timeline : "logs"
    lajo_ord_orders ||--o{ lajo_bill_invoices : "bills"
    lajo_ord_orders ||--o{ lajo_ord_returns : "refunded"

    lajo_reward_budgets ||--o{ lajo_reward_ledger : "provisions"
    lajo_reward_wallets ||--o{ lajo_reward_ledger : "mutates"
    lajo_reward_budgets ||--o{ lajo_reward_settlements : "clears_marketing_expense"

    lajo_sub_plans ||--o{ lajo_sub_enrollments : "subscribes_to"
    lajo_log_drivers ||--o{ lajo_log_assignments : "delivers"
    lajo_ord_orders ||--o{ lajo_log_assignments : "dispatched_by"
    lajo_log_drivers ||--o{ lajo_log_cod_settlements : "reconciles"

    lajo_crm_leads ||--o{ lajo_crm_opportunities : "qualified_to"
    lajo_plg_plugins ||--o{ lajo_plg_hooks : "triggers"
```

---

## 3. Database Indexing & Constraint Strategy

- **Partial Indexes**: Built on active data blocks where `deleted_at IS NULL` to minimize index scan costs.
- **Multi-Tenant Composite Keys**: Indices group `(tenant_id, code)` or `(tenant_id, status)` to ensure immediate query targeting.
- **GIN Inverted Search**: Configured for Full Text Search vectors in catalogs and JSONB metadata blocks.
- **Constraints**: Proper Cascade behaviors combined with Check rules (e.g. `rating >= 1 AND rating <= 5`) enforce strict domain sanitization on write.

---

## 4. Frozen Reward Fund Rules Implemented

The architecture adheres to the frozen financial rules of the **Lajo OS Reward Fund**:
1. **Allocation ≠ Expense**: Allocating reward budgets to branches is strictly an internal credit provisioning step.
2. **Transfer ≠ Expense**: Distributing reward credits to customer wallets is not a taxable business loss.
3. **Wallet Movement ≠ Expense**: Order discounts using points are simply digital settlements.
4. **Final Admin Settlement = Marketing Expense**: Operational and Marketing Expenses are recorded **ONLY** upon physical settlement and reconciliation committed in `lajo_acc_expense_records` using code `SETTLED_MARKETING_EXPENSE`.

---

## 5. Complete DDL Migrations & Rollback Scripts

*(Refer to /src/application/databaseFoundationSdk.ts for the live string variables used in-app for database verification and visualization panels).*
